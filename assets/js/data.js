/* ============================================================
   TRIAD — dane platformy (WebGL 1.0 / 2.0 / GLSL ES)
   ============================================================ */
window.WEBGL_DATA = {
  paths: [
    {
      id: "core",
      label: "Ścieżka 01",
      title: "WebGL — fundamenty",
      accent: "teal",
      description: "Od pierwszego kontekstu na canvasie do świateł i tekstur. Poznasz stan maszyny stanów, bufory, shadery i macierze — bez frameworka, który ukrywa szczegóły.",
      courses: ["start", "bufory", "shadery", "transformacje", "tekstury", "swiatlo"]
    },
    {
      id: "pro",
      label: "Ścieżka 02",
      title: "WebGL w praktyce",
      accent: "blue",
      description: "Framebuffery, instancing, post-processing i WebGL2. Na końcu debugowanie, utrata kontekstu i architektura renderera, którą można rozwijać.",
      courses: ["ramy", "instancing", "post", "webgl2", "debug"]
    }
  ],
  courses: [],
  enCourses: [],
  glossary: [
    ["Kontekst", "Obiekt WebGLRenderingContext (WebGL1) lub WebGL2RenderingContext — cała maszyna stanów i jedyny punkt wejścia do GPU."],
    ["Program", "Połączone shadery vertex i fragment. Od momentu useProgram wszystkie uniformy i atrybuty odnoszą się do tego programu."],
    ["VAO", "Vertex Array Object — zapis konfiguracji atrybutów: który bufor, jaki stride, jaki offset. W WebGL2 natywny, w WebGL1 przez OES_vertex_array_object."],
    ["VBO", "Vertex Buffer Object — bufor z danymi wierzchołków w pamięci GPU. Sam w sobie nie wie, co oznacza jego zawartość."],
    ["Atrybut", "Wejście vertex shadera (in / attribute) zasilane z VBO przez vertexAttribPointer."],
    ["Uniform", "Zmienna shadera stała dla całego draw calla. Ustawiana z CPU przez uniform* i wspólna dla wszystkich wierzchołków."],
    ["Varying", "Wartość przekazywana z vertex do fragment shadera i interpolowana po powierzchni trójkąta (out / in)."],
    ["Framebuffer", "Zestaw załączników (kolor, głębia, stencil), do których trafia rasteryzacja. Domyślny framebuffer to canvas."],
    ["Renderbuffer", "Załącznik bez próbkowania — najczęściej bufor głębi i stencilu. Nie da się go odczytać jako tekstury."],
    ["Texture unit", "Slot tekstury (TEXTURE0…), do którego bindujesz teksturę i którego numer przekazujesz do sampler2D."],
    ["NDC", "Normalized Device Coordinates — sześcian od -1 do 1 po podziale przez w. Vertex shader musi tam trafić przez gl_Position."],
    ["Draw call", "Pojedyncze polecenie drawArrays lub drawElements. Najdroższy element, gdy jest ich tysiące — stąd instancing i batchowanie."],
    ["Premultiplied alpha", "Kolor pomnożony przez alfa. Pozwala na poprawne blendowanie i kompozycję warstw bez ciemnych obwódek."],
    ["Context lost", "Sterownik lub system może odebrać kontekst. Obsługiwany przez zdarzenia webglcontextlost i webglcontextrestored."]
  ],
  achievements: [
    { id: "first-triangle", title: "Pierwszy trójkąt", desc: "Ukończ pierwszą lekcję.", icon: "play" },
    { id: "warm-up", title: "Rozgrzewka", desc: "Ukończ 5 lekcji.", icon: "zap" },
    { id: "half-way", title: "Połowa drogi", desc: "Ukończ 22 lekcje.", icon: "target" },
    { id: "course-clear", title: "Zaliczone", desc: "Ukończ cały dowolny kurs.", icon: "award" },
    { id: "perfect", title: "Bezbłędnie", desc: "Zdobądź 100% w quizie.", icon: "star" },
    { id: "buffers", title: "Dane w GPU", desc: "Ukończ kurs buforów i atrybutów.", icon: "layers" },
    { id: "lights", title: "Światło i cień", desc: "Ukończ kurs oświetlenia.", icon: "sun" },
    { id: "post", title: "Po klatce", desc: "Ukończ kurs post-processingu.", icon: "image" },
    { id: "webgl2", title: "Nowa generacja", desc: "Ukończ kurs WebGL2.", icon: "spark" },
    { id: "streak", title: "Rytm", desc: "Ucz się 3 dni z rzędu.", icon: "flame" },
    { id: "collector", title: "Kolekcjoner", desc: "Ukończ dwa kursy.", icon: "book" },
    { id: "master", title: "Mistrz TRIAD", desc: "Ukończ wszystkie lekcje na platformie.", icon: "trophy" }
  ],
  referenceCategories: [
    { id: "context", title: "Kontekst i canvas", desc: "Tworzenie kontekstu, rozszerzenia, zapytania o możliwości i utrata kontekstu." },
    { id: "shaders", title: "Shadery i programy", desc: "Kompilacja GLSL ES, linkowanie, diagnostyka i przełączanie programu." },
    { id: "attributes", title: "Bufory i atrybuty", desc: "VBO, VAO, layout wierzchołków, indeksy i dzielenie atrybutów." },
    { id: "uniforms", title: "Uniformy", desc: "Lokalizacje, skalary, wektory, macierze i tablice uniformów." },
    { id: "drawing", title: "Rysowanie", desc: "drawArrays, drawElements i warianty instanced oraz zakresy indeksów." },
    { id: "textures", title: "Tekstury", desc: "Alokacja, upload, filtry, wrap, mipmapy, jednostki i formaty." },
    { id: "framebuffers", title: "Framebuffery", desc: "Render targets, załączniki głębi, kompletność i odczyt pikseli." },
    { id: "state", title: "Stan i blending", desc: "Test głębi, culling, blending, viewport, scissor i czyszczenie." },
    { id: "webgl2", title: "WebGL2", desc: "UBO, tekstury 3D i array, transform feedback, MRT, zapytania i synchronizacja." },
    { id: "debug", title: "Diagnostyka", desc: "Błędy, logi, limity, flush/finish i pomiar czasu GPU." }
  ],
  reference: [],
  enReference: []
};

(function () {
  const D = window.WEBGL_DATA;

  const p = (text) => ({ type: "p", text });
  const h = (text) => ({ type: "h", text });
  const lead = (text) => ({ type: "lead", text });
  const list = (...items) => ({ type: "list", items });
  const steps = (...items) => ({ type: "steps", items });
  const tip = (title, text) => ({ type: "tip", title, text });
  const warn = (text) => ({ type: "warn", text });
  const note = (title, text) => ({ type: "note", title, text });
  const keys = (...items) => ({ type: "keys", items });
  const quote = (text, author) => ({ type: "quote", text, author });
  const code = (lang, label, text) => ({ type: "code", lang, label, text });
  const table = (head, rows) => ({ type: "table", head, rows });
  const api = (name, signature, text, params) => ({ type: "api", name, signature, text, params: params || [] });
  const task = (title, text, ...checklist) => ({ type: "exercise", title, text, checklist });
  const l = (id, title, minutes, xp, summary, blocks) => ({ id, title, minutes, xp, summary, blocks });

  const c = (course) => {
    course.lessonOrder = [];
    const targetPaths = (window.WIZJA_LANG === "en" && D.enPaths) || D.paths;
    targetPaths.forEach((path) => {
      if (path.courses.indexOf(course.id) !== -1) course.path = path.id;
    });
    course.modules.forEach((m) => m.lessons.forEach((lesson) => course.lessonOrder.push(lesson)));
    if (window.WIZJA_LANG === "en") D.enCourses.push(course);
    else D.courses.push(course);
  };

  const ref = (category, id, name, signature, summary, details, params, notes, related, version) => {
    const target = window.WIZJA_LANG === "en" ? D.enReference : D.reference;
    target.push({
      category,
      id,
      name,
      signature,
      summary,
      details: details || [],
      params: params || [],
      notes: notes || [],
      related: related || [],
      version: version || "WebGL 1.0"
    });
  };

  const pl = (n, one, few, many) => {
    const abs = Math.abs(n);
    if (abs === 1) return one;
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
    return many;
  };
  const isEN = () => window.WIZJA_LANG === "en";
  const lessonsLabel = (n) => n + " " + (isEN() ? (n === 1 ? "lesson" : "lessons") : pl(n, "lekcja", "lekcje", "lekcji"));
  const coursesLabel = (n) => n + " " + (isEN() ? (n === 1 ? "course" : "courses") : pl(n, "kurs", "kursy", "kursów"));
  const questionsLabel = (n) => n + " " + (isEN() ? (n === 1 ? "question" : "questions") : pl(n, "pytanie", "pytania", "pytań"));
  const functionsLabel = (n) => n + " " + (isEN() ? (n === 1 ? "function" : "functions") : pl(n, "funkcja", "funkcje", "funkcji"));

  window.WD = {
    p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, task,
    exercise: task, l, c, ref, pl, lessonsLabel, coursesLabel, questionsLabel, functionsLabel
  };
})();
