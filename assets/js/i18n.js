/* ============================================================
   TRIAD — i18n: PL / EN
   - resolves language from ?lang=en|pl or localStorage("triad-lang")
   - swaps WEBGL_DATA PL / EN bundles (Polish canonical vs English bundle)
   - translates static DOM strings (exact text nodes + attributes)
   - exposes WL(pl, en) for dynamic UI strings in platform.js / landing.js
   ============================================================ */
(function () {
  "use strict";

  var KEY = "triad-lang";
  var query = "";
  try { query = new URLSearchParams(location.search).get("lang") || ""; } catch (e) {}
  var saved = "";
  try { saved = localStorage.getItem(KEY) || ""; } catch (e) {}
  var lang = query === "en" || query === "pl" ? query : (saved === "en" ? "en" : "pl");
  var en = lang === "en";

  window.WIZJA_LANG = lang;
  window.TRIAD_I18N = { lang: lang, en: en };
  window.WL = function (pl, enText) { return en ? enText : pl; };

  /* ---------- swap data bundles ---------- */
  var D = window.WEBGL_DATA;
  if (D) {
    if (en) {
      if (Array.isArray(D.enCourses)) D.courses = D.enCourses;
      if (Array.isArray(D.enPaths)) D.paths = D.enPaths;
      if (Array.isArray(D.enAchievements)) D.achievements = D.enAchievements;
      if (Array.isArray(D.enGlossary)) D.glossary = D.enGlossary;
      if (Array.isArray(D.enReferenceCategories)) D.referenceCategories = D.enReferenceCategories;
      if (Array.isArray(D.enReference)) D.reference = D.enReference;
    }
  }

  document.documentElement.setAttribute("lang", lang);

  var TITLE = {
    landing: { pl: "TRIAD — akademia WebGL", en: "TRIAD — WebGL academy" },
    platform: { pl: "Platforma — TRIAD", en: "Platform — TRIAD" }
  };
  var DESC = {
    landing: {
      pl: "Naucz się WebGL od pierwszego kontekstu do własnego renderera: bufory, shadery, macierze, tekstury, światło, framebuffery, instancing, post-processing i WebGL2. Czysta teoria po polsku - bez kompilatora w przeglądarce.",
      en: "Learn WebGL from the first context to your own renderer: buffers, shaders, matrices, textures, lighting, framebuffers, instancing, post-processing and WebGL2. Pure theory in English — no compiler in the browser."
    },
    platform: {
      pl: "Platforma nauki WebGL: kontekst, bufory, shadery, macierze, tekstury, światło, framebuffery, instancing, post-processing i WebGL2. Czysta teoria i opisy funkcji po polsku - kod uruchamiasz poza platformą.",
      en: "A WebGL learning platform: context, buffers, shaders, matrices, textures, lighting, framebuffers, instancing, post-processing and WebGL2. Pure theory and function descriptions in English — you run the code outside the platform."
    }
  };

  /* ---------- PL -> EN dictionary (static DOM) ---------- */
  var DICT = {
  "TRIAD — akademia WebGL": "TRIAD — WebGL academy",
  "akademia WebGL": "WebGL academy",
  "Ścieżki": "Paths",
  "Referencja": "Reference",
  "Metoda": "Method",
  "Wejdź do platformy": "Enter the platform",
  "Zacznij naukę": "Start learning",
  "Akademia WebGL · po polsku": "WebGL academy · in English",
  "Od pierwszego trójkąta do": "From the first triangle to",
  "własnego renderera.": "your own renderer.",
  "WebGL od absolutnych podstaw po post-processing i WebGL2. Kontekst, bufory, shadery, macierze, tekstury, światło i ramy — bez frameworka, który ukrywa szczegóły. Teoria, którą naprawdę da się wykorzystać.": "WebGL from the absolute basics to post-processing and WebGL2. Context, buffers, shaders, matrices, textures, lighting and frames — without a framework that hides the details. A theory you can actually use.",
  "Zacznij za darmo": "Start for free",
  "Zobacz program": "See the program",
  "kursów": "courses",
  "lekcje": "lessons",
  "ścieżki": "paths",
  "po polsku": "in English",
  "5 zdarzeń": "5 events",
  "44 lekcje": "44 lessons",
  "· od kontekstu do WebGL2": "· from context to WebGL2",
  "· Kontekst · VBO · VAO · Shader · GLSL ES · Uniform · Varying · MVP · Tekstura · Mipmapa · Phong · Framebuffer · Blending · Instancing · Frustum · Bloom · WebGL2 · UBO · Transform Feedback ·": "· Context · VBO · VAO · Shader · GLSL ES · Uniform · Varying · MVP · Texture · Mipmap · Phong · Framebuffer · Blending · Instancing · Frustum · Bloom · WebGL2 · UBO · Transform Feedback ·",
  "Dwie ścieżki": "Two paths",
  "Jeden kontekst. Dwie": "One context. Two",
  "drogi.": "paths.",
  "Fundamenty prowadzą od pierwszego": "The foundations lead from the first",
  "do świateł i tekstur. Praktyka wchodzi tam, gdzie liczą się ramy, instancing, post-processing i architektura renderera.": "to lights and textures. Practice comes in where frames, instancing, post-processing and renderer architecture matter.",
  "Jedenaście kursów.": "Eleven courses.",
  "Zero lania wody.": "Zero fluff.",
  "Każda lekcja to konkretny krok pracy GPU. Kod uruchamiasz poza platformą — we własnym edytorze i przeglądarce. Tutaj dostajesz teorię i szczegółowe opisy funkcji.": "Each lesson is a specific step of GPU work. You run the code outside the platform — in your own editor and browser. Here you get the theory and detailed descriptions of functions.",
  "Uczysz się": "You learn by",
  "rozumieniem,": "understanding,",
  "nie kopiowaniem.": "not copying.",
  "Zamiast godzin teorii dostajesz krótką dawkę wiedzy, quiz i zadanie do wykonania poza platformą. Nie ma tu edytora ani kompilatora — masz pełną kontrolę nad własnym środowiskiem.": "Instead of hours of theory, you get a short dose of knowledge, a quiz and a task to complete outside the platform. There is no editor or compiler — you have complete control over your own environment.",
  "Czytasz zwięźle": "Read concisely",
  "Każda lekcja to jedna konkretna umiejętność, fragment kodu i typowe błędy. Bez zbędnej teorii i bez ukrywania szczegółów API.": "Each lesson includes one specific skill, a piece of code and common mistakes. Without unnecessary theory and without hiding API details.",
  "Piszesz poza platformą": "You write outside the platform",
  "Kod przenosisz do własnego projektu. Uruchamiasz w przeglądarce, debugujesz po swojemu i eksperymentujesz bez ograniczeń.": "You move the code to your own project. You run it in your browser, debug in your own way and experiment without limits.",
  "Utrwalasz quizem": "Reinforce with a quiz",
  "Krótki test sprawdza, czy rozumiesz pojęcia. Postęp, notatki i wyniki zapisują się lokalnie w przeglądarce.": "A short test checks your understanding of the concepts. Progress, notes and results are saved locally in your browser.",
  "WebGL · jedna klatka": "WebGL · one frame",
  "Kontekst": "Context",
  "Bufory": "Buffers",
  "VBO, VAO, atrybuty": "VBO, VAO, attributes",
  "Shadery": "Shaders",
  "macierze i kamera": "matrices and camera",
  "tekstury, światło, stan": "textures, lighting, state",
  "framebuffery i efekty": "framebuffers and effects",
  "CPU ustawia stan": "CPU sets state",
  "GPU rasteryzuje": "GPU rasterizes",
  "Canvas pokazuje": "Canvas shows",
  "Referencja API": "API reference",
  "Każda funkcja.": "Every function.",
  "Wyjaśniona po ludzku.": "Explained in human terms.",
  "Nie szukaj po dokumentacji angielskiej, gdy potrzebujesz zrozumieć, co robi": "Don't dig through English docs when you need to understand what",
  "albo dlaczego": "does, or why",
  "wymaga column-major. Referencja zbiera sygnatury, parametry, zastosowania i pułapki.": "requires column-major. The reference collects signatures, parameters, uses and pitfalls.",
  "Otwórz referencję": "Open reference",
  "// alokuje magazyn i kopiuje dane": "// allocates storage and copies data",
  "// sprawdź flipY i alignment": "// check flipY and alignment",
  "// obraz musi być wczytany": "// image must be loaded",
  "Paleta": "Palette",
  "Zanim": "Before",
  "I": "And",
  "zaczniemy.": "we begin.",
  "Najczęstsze pytania osób, które chcą nauczyć się WebGL świadomie, a nie kolekcjonować tutoriale.": "Frequently asked questions by people who want to learn WebGL consciously and not collect tutorials.",
  "Czy kurs jest dla zupełnie początkujących?": "Is the course for complete beginners?",
  "W grafice — tak. Zaczynamy od kontekstu i pierwszego trójkąta. Zakładamy jednak podstawy JavaScriptu: zmienne, funkcje, tablice i obiekty. Jeśli je masz, WebGL będzie znacznie prostszy.": "In graphics — yes. We start with the context and the first triangle. However, we assume the basics of JavaScript: variables, functions, arrays and objects. If you have them, WebGL will be much simpler.",
  "Czy platforma uruchamia mój kod?": "Does the platform run my code?",
  "Nie i to celowe. Nie ma tu edytora, sandboxu ani kompilatora. Kod z lekcji przenosisz do własnego projektu i uruchamiasz w przeglądarce. Platforma daje teorię, fragmenty kodu, quizy i notatki.": "No, and that's on purpose. There is no editor, sandbox or compiler. You transfer the code from the lesson to your own project and run it in the browser. The platform gives you theory, code snippets, quizzes and notes.",
  "Czego potrzebuję do nauki?": "What do I need to learn?",
  "Przeglądarki z WebGL (niemal każda współczesna), edytora tekstu i lokalnego serwera statycznego. Do tekstur przyda się kilka obrazów, a do WebGL2 — karta i sterownik wspierające tę wersję. Reszta to JavaScript i GLSL ES.": "Browsers with WebGL (almost every modern one), text editor and local static server. For textures, you'll need some images, and for WebGL2, you'll need a card and driver that supports that version. The rest is JavaScript and GLSL ES.",
  "Ile czasu zajmie cała ścieżka?": "How long will the entire path take?",
  "Łącznie to około 44 godzin lekcji i drugie tyle praktyki poza platformą. W tempie jednej lekcji dziennie — półtora miesiąca do solidnych podstaw, trzy do świadomego renderu i WebGL2. Tempo zależy od Ciebie; platforma pamięta postęp.": "In total, it's about 44 hours of lessons and the same amount of practice outside the platform. At the rate of one lesson per day — a month and a half to solid foundations, three to conscious rendering and WebGL2. The pace is up to you; the platform remembers progress.",
  "Czy dostanę certyfikat?": "Will I get a certificate?",
  "Platforma zapisuje ukończone lekcje, wyniki quizów, poziom XP i odznaki. To wersja demonstracyjna — generowanie certyfikatów PDF nie jest częścią tego wydania.": "The platform records completed lessons, quiz scores, XP level, and badges. This is a demo version — generating PDF certificates is not part of this release.",
  "Otwórz edytor.": "Open the editor.",
  "zacznij.": "begin.",
  "Bez rejestracji, bez karty. Postęp zapisuje się w Twojej przeglądarce, a każdą lekcję możesz wrócić w dowolnym momencie.": "No registration, no card. Your progress is saved in your browser, and you can return to each lesson at any time.",
  "Przejdź do platformy": "Go to the platform",
  "Najpierw program": "First the program",
  "Niezbędnik warsztatowy dla osób, które chcą zrozumieć grafikę. WebGL, shadery i render bez zbędnych ozdobników.": "A workshop essential for people who want to understand graphics. WebGL, shaders and render without unnecessary decorations.",
  "Platforma": "Platform",
  "Panel nauki": "Learning panel",
  "Katalog kursów": "Course catalog",
  "Ściągawka": "Cheat sheet",
  "Odznaki": "Badges",
  "WebGL — fundamenty": "WebGL — foundations",
  "WebGL — praktyka": "WebGL — practice",
  "Start z WebGL": "Start with WebGL",
  "Shadery i GLSL": "Shaders and GLSL",
  "Informacje": "Information",
  "Dokumentacja": "Documentation",
  "© 2026 TRIAD · akademia WebGL": "© 2026 TRIAD · WebGL academy",
  "Wersja demonstracyjna — postęp zapisuje się lokalnie w przeglądarce": "Demo version — progress saved locally in the browser",
  "Platforma — TRIAD": "Platform — TRIAD",
  "Strona główna": "Home",
  "Szukaj…": "Search…",
  "Platforma wymaga włączonego JavaScriptu. Włącz go w przeglądarce, aby korzystać z lekcji i zapisu postępów.": "The platform requires JavaScript to be enabled. Enable it in your browser to use the lessons and record your progress."
};

  var ATTR_DICT = {
  "Paleta kolorów": "Color palette",
  "Kopiuj #0d9488": "Copy #0d9488",
  "Kopiuj #14b8a6": "Copy #14b8a6",
  "Kopiuj #2563eb": "Copy #2563eb",
  "Kopiuj #38bdf8": "Copy #38bdf8",
  "Kopiuj #0f172a": "Copy #0f172a",
  "Nawigacja platformy": "Platform navigation",
  "Otwórz menu": "Open menu",
  "Szukaj. Ctrl K": "Search. Ctrl K",
  "Wyszukiwarka platformy": "Platform search",
  "Szukaj kursu, lekcji, funkcji…": "Search courses, lessons, functions…",
  "Szukaj": "Search",
  "Zamknij wyszukiwarkę": "Close search"
};

  function normKey(s) {
    return String(s).replace(/\s+/g, " ").trim();
  }

  function translateTextValue(raw) {
    if (!raw) return raw;
    var trimmed = raw.trim();
    if (!trimmed) return raw;
    var key = normKey(trimmed);
    if (!Object.prototype.hasOwnProperty.call(DICT, key)) return raw;
    var trans = DICT[key];
    if (trimmed === raw) return trans;
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    return lead + trans + trail;
  }

  function translateDom(root) {
    if (!en || !root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentNode;
      if (!parent) continue;
      var tag = parent.nodeName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "NOSCRIPT") continue;
      var next = translateTextValue(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    var attrs = ["placeholder", "aria-label", "title", "alt"];
    Array.prototype.forEach.call(root.querySelectorAll("[placeholder],[aria-label],[title],[alt]"), function (el) {
      attrs.forEach(function (a) {
        var val = el.getAttribute(a);
        if (!val) return;
        var key = normKey(val);
        if (ATTR_DICT[key]) el.setAttribute(a, ATTR_DICT[key]);
      });
    });
  }

  /* ---------- meta / title ---------- */
  function applyMeta() {
    var isPlatform = !!document.getElementById("view");
    var t = TITLE[isPlatform ? "platform" : "landing"];
    document.title = t[lang];
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", DESC[isPlatform ? "platform" : "landing"][lang]);
  }

  /* ---------- lang switch ---------- */
  function syncSwitch() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang-btn]"), function (btn) {
      var active = btn.getAttribute("data-lang-btn") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setLang(next) {
    var target = next === "en" ? "en" : "pl";
    try { localStorage.setItem(KEY, target); } catch (e) {}
    try {
      var url = new URL(location.href);
      url.searchParams.set("lang", target);
      location.href = url.toString();
    } catch (e) {
      location.reload();
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-lang-btn]") : null;
    if (!btn) return;
    var next = btn.getAttribute("data-lang-btn");
    if (next && next !== lang) setLang(next);
  });

  /* ---------- run ---------- */
  if (en) {
    translateDom(document.body);
    applyMeta();
  }
  syncSwitch();

  window.TRIAD_TRANSLATE = translateDom;
  window.TRIAD_SYNC_LANG = syncSwitch;
})();
