/* ============================================================
   TRIAD — walidacja treści (bez przeglądarki)
   Uruchomienie:  node scripts/validate.mjs
   ============================================================ */
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const jsDir = join(root, "assets", "js");

const courseFiles = readdirSync(jsDir)
  .filter((f) => /^courses-\d+-.+\.js$/.test(f))
  .sort();

const files = ["data.js", ...courseFiles, "reference.js"];

const sandbox = { window: {}, console };
vm.createContext(sandbox);

for (const f of files) {
  const src = readFileSync(join(jsDir, f), "utf8");
  vm.runInContext(src, sandbox, { filename: f });
}

const D = sandbox.window.WEBGL_DATA;
const WD = sandbox.window.WD;

const errors = [];
const warnings = [];
const notes = [];

function fail(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

if (!D) {
  console.error("Brak window.WEBGL_DATA — data.js nie wykonał się poprawnie.");
  process.exit(1);
}

/* ---------- struktura kursów ---------- */

const courseIds = new Set();
const lessonIds = new Set();
let lessonTotal = 0;
let questionTotal = 0;

for (const course of D.courses) {
  const tag = "kurs " + course.id;

  if (courseIds.has(course.id)) fail(tag + ": zduplikowane id kursu");
  courseIds.add(course.id);

  if (!course.path) fail(tag + ": brak przypisanej ścieżki");
  if (!Array.isArray(course.modules) || !course.modules.length) fail(tag + ": brak modułów");
  if (!Array.isArray(course.outcomes) || course.outcomes.length < 2) warn(tag + ": mniej niż 2 efekty uczenia");
  if (!Array.isArray(course.palette) || course.palette.length !== 2) fail(tag + ": palette musi mieć 2 kolory");
  if (!course.hours || course.hours <= 0) fail(tag + ": brak godzin");
  if (!course.level) fail(tag + ": brak poziomu");
  if (!course.motif) fail(tag + ": brak motywu graficznego");

  const moduleLessons = [];
  for (const mod of course.modules) {
    if (!mod.title) fail(tag + ": moduł bez tytułu");
    if (!Array.isArray(mod.lessons) || !mod.lessons.length) fail(tag + ": moduł „" + mod.title + "” bez lekcji");
    moduleLessons.push(...(mod.lessons || []));
  }

  if (moduleLessons.length !== course.lessonOrder.length) {
    fail(tag + ": lessonOrder (" + course.lessonOrder.length + ") ≠ lekcje w modułach (" + moduleLessons.length + ")");
  }

  for (const lesson of course.lessonOrder) {
    lessonTotal++;
    if (lessonIds.has(lesson.id)) fail(tag + ": zduplikowane id lekcji „" + lesson.id + "”");
    lessonIds.add(lesson.id);

    if (!lesson.title) fail(tag + "/" + lesson.id + ": brak tytułu");
    if (!lesson.summary) fail(tag + "/" + lesson.id + ": brak summary");
    if (!lesson.minutes) fail(tag + "/" + lesson.id + ": brak minut");
    if (!lesson.xp) fail(tag + "/" + lesson.id + ": brak XP");
    if (!Array.isArray(lesson.blocks) || lesson.blocks.length < 8) {
      warn(tag + "/" + lesson.id + ": tylko " + (lesson.blocks || []).length + " bloków treści");
    }

    const types = new Set((lesson.blocks || []).map((b) => b.type));
    for (const required of ["p", "code", "api", "exercise"]) {
      if (!types.has(required)) warn(tag + "/" + lesson.id + ": brak bloku typu „" + required + "”");
    }
    if (!types.has("exercise")) fail(tag + "/" + lesson.id + ": brak zadania praktycznego");
    if (!types.has("code")) fail(tag + "/" + lesson.id + ": brak przykładu kodu");

    for (const block of lesson.blocks || []) {
      if (!block || !block.type) fail(tag + "/" + lesson.id + ": blok bez typu");
      if (block.type === "code" && (!block.lang || !block.text)) {
        fail(tag + "/" + lesson.id + ": blok kodu bez języka lub treści");
      }
      if (block.type === "api" && (!block.name || !block.signature || !block.text)) {
        fail(tag + "/" + lesson.id + ": blok api bez nazwy, sygnatury lub opisu");
      }
      if (block.type === "exercise" && (!Array.isArray(block.checklist) || !block.checklist.length)) {
        fail(tag + "/" + lesson.id + ": ćwiczenie bez checklisty");
      }
      if (block.type === "list" && !Array.isArray(block.items)) fail(tag + "/" + lesson.id + ": lista bez elementów");
      if (block.type === "table" && (!Array.isArray(block.rows) || !block.rows.length)) {
        fail(tag + "/" + lesson.id + ": tabela bez wierszy");
      }
    }
  }

  /* quiz */
  if (!course.quiz || !Array.isArray(course.quiz.questions)) {
    fail(tag + ": brak quizu");
  } else {
    if (course.quiz.questions.length !== 4) {
      fail(tag + ": quiz ma " + course.quiz.questions.length + " pytań (oczekiwane 4)");
    }
    course.quiz.questions.forEach((q, i) => {
      questionTotal++;
      if (!q.q) fail(tag + ": pytanie " + (i + 1) + " bez treści");
      if (!Array.isArray(q.options) || q.options.length < 2) fail(tag + ": pytanie " + (i + 1) + " bez opcji");
      if (typeof q.answer !== "number" || q.answer < 0 || q.answer >= (q.options || []).length) {
        fail(tag + ": pytanie " + (i + 1) + " ma nieprawidłowy indeks odpowiedzi");
      }
      if (!q.explain) fail(tag + ": pytanie " + (i + 1) + " bez wyjaśnienia");
    });
  }

  /* achievements */
  if (course.achievement && !D.achievements.some((a) => a.id === course.achievement)) {
    fail(tag + ": nieznana odznaka „" + course.achievement + "”");
  }
}

/* ---------- ścieżki ---------- */

if (D.paths.length !== 2) fail("oczekiwano 2 ścieżek, jest " + D.paths.length);

const inPaths = new Set();
for (const path of D.paths) {
  if (!path.id || !path.title || !path.description) fail("ścieżka bez id/tytułu/opisu");
  for (const id of path.courses) {
    if (!courseIds.has(id)) fail("ścieżka „" + path.id + "” wskazuje nieistniejący kurs „" + id + "”");
    if (inPaths.has(id)) fail("kurs „" + id + "” występuje w więcej niż jednej ścieżce");
    inPaths.add(id);
  }
}
for (const id of courseIds) {
  if (!inPaths.has(id)) fail("kurs „" + id + "” nie należy do żadnej ścieżki");
}

/* ---------- referencja API ---------- */

const refIds = new Map();
const catIds = new Set(D.referenceCategories.map((c) => c.id));

for (const r of D.reference) {
  const tag = "API " + r.category + "/" + r.id;
  if (!catIds.has(r.category)) fail(tag + ": nieznana kategoria");
  if (refIds.has(r.id)) warn(tag + ": powtórzone id funkcji („" + refIds.get(r.id) + "”)");
  refIds.set(r.id, r.category);

  if (!r.name) fail(tag + ": brak nazwy");
  if (!r.signature) fail(tag + ": brak sygnatury");
  if (!r.summary) fail(tag + ": brak krótkiego opisu");
  if (!Array.isArray(r.details) || r.details.length < 2) fail(tag + ": mniej niż 2 akapity opisu");
  if (!Array.isArray(r.notes) || !r.notes.length) fail(tag + ": brak sekcji „na co uważać”");
  if (!r.version) fail(tag + ": brak wersji WebGL");
}

for (const cat of D.referenceCategories) {
  const count = D.reference.filter((r) => r.category === cat.id).length;
  if (!count) fail("kategoria „" + cat.id + "” jest pusta");
  notes.push("  " + String(count).padStart(3) + "  " + cat.id + " — " + cat.title);
}

for (const r of D.reference) {
  for (const rel of r.related || []) {
    if (!refIds.has(rel)) warn("API " + r.id + ": powiązana funkcja „" + rel + "” nie istnieje w referencji");
  }
}

/* ---------- słownik i odznaki ---------- */

if (!Array.isArray(D.glossary) || D.glossary.length < 10) fail("słownik ma mniej niż 10 haseł");
for (const entry of D.glossary) {
  if (!Array.isArray(entry) || entry.length !== 2) fail("błędny wpis słownika: " + JSON.stringify(entry));
}

if (D.achievements.length !== 12) fail("oczekiwano 12 odznak, jest " + D.achievements.length);

/* testy odznak z platform.js */
const platformSrc = readFileSync(join(jsDir, "platform.js"), "utf8");
const testsBlock = platformSrc.match(/ACHIEVEMENT_TESTS\s*=\s*\{([\s\S]*?)\n  \};/);
if (!testsBlock) {
  fail("nie znaleziono ACHIEVEMENT_TESTS w platform.js");
} else {
  const testKeys = [...testsBlock[1].matchAll(/"([a-z0-9-]+)"\s*:/g)].map((m) => m[1]);
  const achIds = D.achievements.map((a) => a.id);
  for (const id of achIds) {
    if (!testKeys.includes(id)) fail("odznaka „" + id + "” nie ma testu w platform.js");
  }
  for (const key of testKeys) {
    if (!achIds.includes(key)) fail("test odznaki „" + key + "” nie odpowiada żadnej odznace");
  }
}

/* ---------- liczby ---------- */

notes.unshift(
  "  " + D.paths.length + " ścieżki · " + D.courses.length + " kursów · " + lessonTotal +
  " lekcji · " + questionTotal + " pytań quizowych · " + D.reference.length + " funkcji w referencji"
);

/* ---------- wynik ---------- */

console.log("TRIAD — walidacja treści");
console.log("");
for (const n of notes) console.log(n);
console.log("");

if (warnings.length) {
  console.log("Ostrzeżenia (" + warnings.length + "):");
  for (const w of warnings) console.log("  ! " + w);
  console.log("");
}

if (errors.length) {
  console.log("Błędy (" + errors.length + "):");
  for (const e of errors) console.log("  x " + e);
  process.exit(1);
}

console.log("OK — treść spójna.");
