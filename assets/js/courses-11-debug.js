/* TRIAD — kurs 11: Debug i architektura */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "debug",
    title: "Debug i architektura",
    subtitle: "Diagnostyka shaderów, utrata kontekstu, wydajność i projekt renderera.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#0f766e", "#e11d48"],
    motif: "debug",
    icon: "flask",
    description: "Ostatni kurs porządkuje warsztat: jak czytać błędy WebGL, jak przeżyć utratę kontekstu, jak mierzyć wąskie gardła i jak złożyć z tego renderer, który da się rozwijać.",
    outcomes: [
      "Diagnozujesz błędy shaderów i stanu bez zgadywania.",
      "Budujesz aplikację odporną na utratę kontekstu.",
      "Mierzysz, czy wąskim gardłem jest CPU, GPU czy fill rate."
    ],
    modules: [
      {
        title: "Diagnostyka",
        lessons: [
          l("g11-01", "Debugowanie shaderów i stanu", 60, 70, "Logi, getError, inspektory i techniki wizualizacji.", [
            lead("WebGL rzadko mówi wprost, co jest nie tak. Dobry warsztat diagnostyczny to nie magiczna funkcja, tylko kilka nawyków, które zawężają problem."),
            p("Zacznij od sprawdzania statusów kompilacji i linkowania. Następnie sprawdzaj getError po grupach wywołań — nie po każdym, bo to spowalnia, ale po inicjalizacji, po konfiguracji framebuffera i po draw callu, który nie daje obrazu. Jeśli błąd nie występuje, problem jest logiczny: zły uniform, pusty bufor, wyłączony atrybut albo błędna macierz."),
            code("JavaScript", "asercje stanu w trybie diagnostycznym", `const DEBUG = true;

function check(label) {
  if (!DEBUG) return;
  let err;
  while ((err = gl.getError()) !== gl.NO_ERROR) {
    console.error("[WebGL]", label, "0x" + err.toString(16));
  }
}

function drawScene() {
  gl.useProgram(program);
  check("useProgram");

  gl.bindVertexArray(vao);
  gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  check("drawElements");
}`),
            h("Wizualizacja zamiast zgadywania"),
            p("Gdy obraz jest czarny, nie zmieniaj losowo kodu. Wyświetl w fragment shaderze stały kolor — jeśli go widać, potok działa i problem jest w danych. Potem wyświetl normalne, UV, pozycję świata i głębokość. Kolory debugowe powinny być jaskrawe i jednoznaczne. To najszybsza droga do odpowiedzi, czy problem jest w geometrii, tekście czy oświetleniu."),
            code("GLSL ES 3.00", "shader debugowy z przełącznikiem", `#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
in vec3 vWorldPosition;

uniform int uDebugMode;
out vec4 outColor;

void main() {
  if (uDebugMode == 0) {
    outColor = vec4(1.0, 0.0, 1.0, 1.0);       // czy potok żyje?
  } else if (uDebugMode == 1) {
    outColor = vec4(normalize(vNormal) * 0.5 + 0.5, 1.0);
  } else if (uDebugMode == 2) {
    outColor = vec4(fract(vUv), 0.0, 1.0);
  } else {
    outColor = vec4(fract(vWorldPosition), 1.0);
  }
}`),
            h("Narzędzia"),
            list(
              "<strong>Spector.js</strong> — przechwytuje klatkę, pokazuje draw calle, stan, shadery i tekstury.",
              "<strong>WebGL Inspector</strong> — podgląd buforów i framebufferów, choć mniej aktualny.",
              "<strong>RenderDoc</strong> — działa z aplikacjami natywnymi i przez ANGLE, świetny do głębokiej analizy.",
              "<strong>Konsola przeglądarki</strong> — ostrzeżenia o niekompletnych teksturach i zbyt dużych buforach."
            ),
            h("Funkcje diagnostyczne"),
            api("WebGLRenderingContext.getError()", "gl.getError() → GLenum", "Zwraca i czyści pierwszy błąd. Ponowne wywołanie zwraca kolejny. Błędy są kolejkowane, więc jeden problem może „przykryć” następny. Sprawdzaj w pętli do NO_ERROR, ale nie w każdej klatce produkcji."),
            api("WebGLRenderingContext.getShaderInfoLog()", "gl.getShaderInfoLog(shader)", "Log kompilacji z numerami linii. Jeśli jest pusty, a status false, sprawdź źródło: BOM, zła wersja GLSL, brak precision. Zachowaj źródło z numeracją linii, żeby szybko zlokalizować błąd."),
            api("WebGLRenderingContext.getProgramInfoLog()", "gl.getProgramInfoLog(program)", "Log linkowania. Często wskazuje niezgodne varyingi lub brak wyjścia fragmentu. Nie zakładaj, że skompilowane shadery zawsze się połączą — linkowanie ma własne reguły."),
            api("WebGLRenderingContext.getExtension(\"WEBGL_debug_renderer_info\")", "gl.getExtension(\"WEBGL_debug_renderer_info\")", "Udostępnia UNMASKED_VENDOR_WEBGL i UNMASKED_RENDERER_WEBGL. Pozwala rozpoznać GPU i sterownik w diagnostyce. Nie jest gwarantowane i może być zablokowane przez prywatność."),
            api("WebGLRenderingContext.isEnabled()", "gl.isEnabled(cap)", "Sprawdza, czy dana funkcja jest włączona. Przydatne w testach i przy debugowaniu stanu, ale w kodzie produkcyjnym lepiej trzymać własny cache niż odpytywać kontekst."),
            note("Czarny ekran to nie jeden błąd", "Najczęstsze przyczyny: brak clear, zły viewport, wyłączony atrybut, pusty bufor, niekompletna tekstura, shader odrzucający wszystko, macierz zerowa. Zamiast zmieniać wszystko naraz, eliminuj pojedynczo, zaczynając od stałego koloru."),
            warn("Nie zostawiaj szczegółowych logów i getError w pętli produkcyjnej. Każde wywołanie ma koszt, a logi mogą zalewać konsolę. Używaj flagi DEBUG i wyłączaj diagnostykę w buildzie."),
            exercise("Znajdź pięć błędów", "Poza platformą przygotuj celowo zepsutą scenę: brak useProgram, zły stride, pusty bufor, niekompletna tekstura i zła macierz. Naprawiaj je pojedynczo, zapisując, który objaw odpowiadał której przyczynie.", "Umiesz odróżnić błąd stanu od błędu danych", "Korzystasz z kolorów debugowych", "getError nie zaśmieca produkcji")
          ]),
          l("g11-02", "Utrata kontekstu i odbudowa zasobów", 55, 65, "webglcontextlost, restored i idempotentna inicjalizacja.", [
            lead("Kontekst WebGL może zniknąć w każdej chwili. Aplikacja, która tego nie obsługuje, po prostu przestaje działać — często bez komunikatu."),
            p("Przyczyny są różne: reset sterownika, przełączenie GPU, uśpienie systemu, zbyt dużo pamięci, aktualizacja sterownika. Przeglądarka wysyła webglcontextlost, a jeśli wywołasz preventDefault, próbuje przywrócić kontekst i wysyła webglcontextrestored. Wszystkie zasoby GPU — bufory, tekstury, programy, framebuffery — trzeba wtedy utworzyć od nowa."),
            code("JavaScript", "pełny cykl życia z odbudową", `let renderer = null;

function createRenderer(gl) {
  return {
    program: createProgram(gl, vs, fs),
    mesh: createMesh(gl, geometry),
    targets: createTargets(gl, canvas.width, canvas.height)
  };
}

function start() {
  renderer = createRenderer(gl);
  running = true;
  requestAnimationFrame(frame);
}

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  running = false;
  renderer = null;
});

canvas.addEventListener("webglcontextrestored", () => {
  start();
});

start();`),
            h("Projekt pod odbudowę"),
            list(
              "Trzymaj dane źródłowe (geometrię, opisy materiałów) po stronie CPU, nie tylko obiekty GPU.",
              "Nie przechowuj uchwytów WebGL w miejscach, których nie da się odtworzyć.",
              "Inicjalizację zasobów zamknij w funkcji, którą można wywołać wielokrotnie.",
              "Po utracie zatrzymaj pętlę i anuluj timery; nie rysuj na martwym kontekście.",
              "Po restored odtwórz zasoby i dopiero wtedy wznowić klatki."
            ),
            p("Testowanie jest proste: rozszerzenie WEBGL_lose_context pozwala wymusić utratę i przywrócenie. Warto dodać przycisk w trybie debug, żeby sprawdzić, czy aplikacja wstaje po awarii. To tańsze niż debugowanie na produkcji."),
            code("JavaScript", "wymuszona utrata kontekstu", `const lose = gl.getExtension("WEBGL_lose_context");
if (lose) {
  lose.loseContext();
  setTimeout(() => lose.restoreContext(), 1500);
}`),
            h("Funkcje i zdarzenia"),
            api("webglcontextlost", "canvas.addEventListener(\"webglcontextlost\", handler)", "Zdarzenie informuje o utracie kontekstu. Wywołanie event.preventDefault() pozwala przeglądarce spróbować przywrócić kontekst. Bez tego restored może nigdy nie przyjść. W handlerze zatrzymaj pętlę i zwolnij referencje do zasobów."),
            api("webglcontextrestored", "canvas.addEventListener(\"webglcontextrestored\", handler)", "Zdarzenie po przywróceniu kontekstu. Kontekst jest nowy, ale obiekt gl pozostaje ten sam — musisz odtworzyć wszystkie zasoby. Nie zakładaj, że stare uchwały są ważne; są unieważnione."),
            api("WebGLRenderingContext.isContextLost()", "gl.isContextLost() → boolean", "Sprawdza, czy kontekst jest aktualnie utracony. Możesz użyć w pętli, żeby wcześnie wyjść. Nie próbuj wywoływać draw calli na utraconym kontekście — będą ignorowane, a błędy mogą nie być zgłaszane."),
            api("WEBGL_lose_context", "gl.getExtension(\"WEBGL_lose_context\")", "Rozszerzenie do testowania utraty kontekstu. loseContext() symuluje awarię, restoreContext() przywraca. Działa tylko wtedy, gdy kontekst nie został utracony w inny sposób. Świetne do testów integracyjnych."),
            note("Utrata kontekstu to nie wyjątek", "Nie otaczaj wszystkiego try/catch i nie licz na komunikat. Zdarzenia to jedyny wiarygodny sygnał. Aplikacja powinna mieć stan „utracony” i wyraźnie go obsługiwać."),
            warn("Nie odbudowuj zasobów w handlerze webglcontextlost. Kontekst jest wtedy martwy. Poczekaj na restored. Odbudowa w złym momencie może stworzyć zasoby, które natychmiast zostaną unieważnione."),
            exercise("Test awarii", "Poza platformą dodaj obsługę utraty kontekstu i przycisk wymuszający ją przez WEBGL_lose_context. Sprawdź, czy scena wraca, czy pętla się nie dubluje i czy nie ma wycieków timerów.", "Po restored scena działa", "Pętla nie mnoży klatek", "Zasoby są odtwarzane raz")
          ])
        ]
      },
      {
        title: "Wydajność i architektura",
        lessons: [
          l("g11-03", "Wąskie gardła: CPU, GPU i fill rate", 65, 75, "Jak mierzyć i co naprawdę ogranicza klatkę.", [
            lead("Optymalizacja bez pomiaru to zgadywanie. W WebGL wąskie gardło może być w JavaScript, w draw callach, w shaderze albo w pamięci — i każdy z tych przypadków wymaga innej naprawy."),
            p("Zacznij od pomiaru czasu klatki i rozdzielenia pracy CPU od GPU. Jeśli CPU spędza czas w wywołaniach WebGL, problemem są draw calle, uniformy i zmiany stanu. Jeśli GPU jest zajęte, sprawdź shadery, overdraw i rozdzielczość. EXT_disjoint_timer_query pozwala zmierzyć czas GPU, ale nie jest dostępne wszędzie i wymaga ostrożności."),
            code("JavaScript", "prosty pomiar czasu klatki", `let last = performance.now();
const samples = [];

function frame(now) {
  const dt = now - last;
  last = now;
  samples.push(dt);
  if (samples.length > 120) samples.shift();

  const sorted = samples.slice().sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;

  // aktualizuj UI raz na sekundę, nie co klatkę
  requestAnimationFrame(frame);
}`),
            h("Typowe wąskie gardła"),
            table(["Objaw", "Prawdopodobna przyczyna", "Naprawa"], [
              ["Wysokie CPU, niskie GPU", "Zbyt wiele draw calli i zmian stanu", "Instancing, batchowanie, cache."],
              ["Wysokie GPU, niskie CPU", "Ciężkie shadery lub overdraw", "Uprość shader, zmniejsz rozdzielczość, sorting."],
              ["Spadek przy dużej rozdzielczości", "Fill rate", "Mniejszy render target, LOD, ogranicz blending."],
              ["Zacięcia przy alokacji", "Tworzenie zasobów w klatce", "Prealokuj, używaj puli."],
              ["Wolny start", "Kompilacja shaderów i upload tekstur", "Asynchroniczne ładowanie, cache, KHR_parallel_shader_compile."]
            ]),
            p("Overdraw to liczba fragmentów, które zostały policzone, ale zostały zasłonięte. Rysowanie od przodu do tyłu może zmniejszyć pracę dzięki wczesnemu testowi głębi. Przezroczystość i discard utrudniają optymalizacje. Mierz, zanim uznasz, że problemem jest „shader”."),
            code("JavaScript", "pomiar GPU przez EXT_disjoint_timer_query (WebGL2)", `const timer = gl.getExtension("EXT_disjoint_timer_query_webgl2");
if (timer) {
  const query = gl.createQuery();
  gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
  renderScene();
  gl.endQuery(timer.TIME_ELAPSED_EXT);

  // wynik odbierz w kolejnej klatce
  gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE);
}`),
            h("Funkcje i techniki"),
            api("EXT_disjoint_timer_query", "gl.getExtension(\"EXT_disjoint_timer_query_webgl2\")", "Pozwala mierzyć czas GPU. Zapytania są asynchroniczne — wynik odbierasz po kilku klatkach. Sprawdzaj GPU_DISJOINT_EXT, bo wynik może być nieważny po resecie. Nie zostawiaj włączonych zapytań w produkcji bez potrzeby."),
            api("requestAnimationFrame() — pomiar", "requestAnimationFrame(callback)", "Znacznik czasu pozwala liczyć delta time, ale nie mówi, ile trwa GPU. Do pomiaru CPU użyj performance.now() wokół fragmentów kodu, a do GPU — timer query lub narzędzia zewnętrzne."),
            api("WebGLRenderingContext.flush() / finish()", "gl.flush() / gl.finish()", "flush opróżnia kolejkę, finish czeka na GPU. finish w pętli zabija wydajność i zafałszowuje pomiar. Używaj tylko w diagnostyce jednorazowej, nigdy w codziennym renderze."),
            note("Mierz percentyle", "Średnia FPS ukrywa zacinanie. Mediana i 95. percentyl czasu klatki pokazują, czy użytkownik odczuwa spadki. Zbieraj dane z rzeczywistych scen, nie tylko z pustego canvasu."),
            warn("Nie optymalizuj kosztem poprawności. Wyłączenie depth testu, cullingu albo zmniejszenie precyzji może przyspieszyć obraz, ale zepsuje scenę. Najpierw zmierz, potem zmieniaj jeden parametr i sprawdzaj efekt."),
            exercise("Znajdź wąskie gardło", "Poza platformą zbuduj scenę z 2000 obiektów i zmierz czas klatki. Następnie dodaj instancing, potem zmniejsz rozdzielczość render targetu, a na końcu uprość shader. Zapisz, która zmiana dała największy zysk.", "Mierzysz medianę i p95", "Rozróżniasz CPU i GPU", "Optymalizacja nie psuje obrazu")
          ]),
          l("g11-04", "Architektura renderera i WebGL vs WebGPU", 70, 80, "Moduły, cykl klatki i kierunek migracji.", [
            lead("Dobry renderer to nie jeden wielki plik. To zestaw granic: kontekst, zasoby, scena, przebiegi i debug. WebGL nie narzuca architektury, więc musisz ją zaprojektować."),
            p("Najprostszy podział to warstwa platformy (kontekst, rozszerzenia, utrata kontekstu), menedżer zasobów (bufory, tekstury, programy, ich cykl życia), scena (transformacje, materiały, światła), renderer (kolejność przebiegów, stan, draw calle) i narzędzia (statystyki, debug, profilowanie). Każda warstwa powinna mieć jasny interfejs i nie sięgać do wnętrza pozostałych."),
            code("JavaScript", "szkielet architektury", `class GLContext {
  constructor(canvas) { /* kontekst, rozszerzenia, resize */ }
  resize() { /* DPR, viewport, targety */ }
}

class ResourceManager {
  constructor(gl) { this.gl = gl; this.cache = new Map(); }
  texture(key, loader) { /* cache + upload */ }
  program(key, vs, fs) { /* cache + kompilacja */ }
  dispose() { /* zwolnienie zasobów */ }
}

class Renderer {
  constructor(gl, resources) { /* programy, targety, kolejka */ }
  render(scene, camera) {
    this.beginFrame();
    this.shadowPass(scene);
    this.mainPass(scene, camera);
    this.postProcess();
    this.endFrame();
  }
}

class Scene {
  constructor() { this.nodes = []; this.lights = []; }
  update(dt) { /* animacje, transformacje */ }
}`),
            h("Cykl klatki"),
            steps(
              "Zbierz wejście i zaktualizuj scenę (delta time).",
              "Zaktualizuj kamery i macierze.",
              "Zbuduj listę widocznych obiektów (culling, sortowanie po stanie).",
              "Wykonaj przebiegi offscreen (cienie, G-buffer).",
              "Wykonaj główny przebieg i post-processing.",
              "Zaktualizuj statystyki i zaplanuj następną klatkę."
            ),
            h("WebGL czy WebGPU?"),
            table(["Aspekt", "WebGL2", "WebGPU"], [
              ["Model", "Maszyna stanów, draw calle", "Pipelines, komendy, bind groups"],
              ["Compute", "Brak (transform feedback)", "Compute shadery w rdzeniu"],
              ["Synchronizacja", "Ukryta, sterownik", "Jawna, kolejki i bariery"],
              ["Shader", "GLSL ES 3.00", "WGSL"],
              ["Wsparcie", "Bardzo szerokie", "Nowoczesne przeglądarki i systemy"],
              ["Migracja", "Łatwiejsza dla 2D/3D", "Większa kontrola, większa złożoność"]
            ]),
            p("WebGPU nie jest „WebGL 3”. To zupełnie inny model: jawne pipeline'y, bind groups, kolejki i compute. Jeśli twoja aplikacja działa dobrze w WebGL2, migracja może nie być warta kosztu. Jeśli potrzebujesz compute, wielu render targets i przewidywalnej synchronizacji — WebGPU jest naturalnym kierunkiem. Wiele koncepcji z tego kursu (bufory, tekstury, framebuffery, shadery) przełoży się bezpośrednio, ale API i model wykonania trzeba poznać od nowa."),
            h("Zasady, które się skalują"),
            list(
              "Trzymaj dane oddzielnie od zasobów GPU — łatwiej odbudować kontekst.",
              "Nie twórz obiektów WebGL w pętli klatki; używaj pul i cache.",
              "Grupuj draw calle po stanie i materiale.",
              "Mierz, nie zgaduj. Statystyki są częścią renderera, nie dodatkiem.",
              "Projektuj pod testy: możliwość wymuszenia utraty kontekstu, debugowe shadery, zrzuty klatek."
            ),
            api("WebGL2RenderingContext.getParameter() — limity", "gl.getParameter(gl.MAX_TEXTURE_SIZE)", "Limity platformy to część architektury. Sprawdź MAX_TEXTURE_SIZE, MAX_VERTEX_ATTRIBS, MAX_UNIFORM_BUFFER_BINDINGS i MAX_DRAW_BUFFERS, zanim zaprojektujesz system materiałów. Nie zakładaj, że użytkownik ma high-end."),
            api("KHR_parallel_shader_compile", "gl.getExtension(\"KHR_parallel_shader_compile\")", "Pozwala sprawdzać gotowość kompilacji bez blokowania wątku. Przyspiesza start aplikacji z wieloma programami. Nadal musisz sprawdzić status i logi po zakończeniu."),
            api("WebGL2RenderingContext.clientWaitSync()", "gl.clientWaitSync(sync, flags, timeout)", "Oczekiwanie na GPU po stronie CPU. W WebGL2 służy do synchronizacji z transform feedback i timer query. Nie używaj w pętli klatki — blokuje wątek i psuje płynność."),
            note("Nie przepisuj WebGL na WebGPU bez powodu", "WebGPU daje więcej kontroli, ale też więcej odpowiedzialności. Jeśli nie potrzebujesz compute i zaawansowanej synchronizacji, WebGL2 wciąż jest szybszy we wdrożeniu i szerzej wspierany."),
            warn("Architektura „wszystko w jednym pliku” działa do pierwszego większego projektu. Rozdziel warstwy wcześnie, ale nie twórz abstrakcji na zapas. Każda warstwa powinna rozwiązywać realny problem, nie tylko „porządkować” kod."),
            exercise("Plan renderera", "Poza platformą naszkicuj architekturę swojej aplikacji: warstwy, cykl klatki i miejsca na zasoby. Zaimplementuj minimalny szkielet z kontekstem, menedżerem zasobów i rendererem. Dodaj statystyki draw calli i czas klatki.", "Warstwy mają jasne granice", "Zasoby mają cykl życia", "Renderer da się rozszerzyć o nowy przebieg")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: debug i architektura",
      questions: [
        {
          q: "Co należy zrobić przed próbą odbudowy zasobów po utracie kontekstu?",
          options: ["Wywołać drawArrays", "Poczekać na webglcontextrestored", "Zmienić rozmiar canvasu", "Usunąć canvas"],
          answer: 1,
          explain: "W trakcie utraty kontekst jest martwy. Zasoby odtwarzasz dopiero po zdarzeniu restored."
        },
        {
          q: "Co oznacza overdraw?",
          options: ["Zbyt wiele draw calli", "Fragmenty liczone wielokrotnie dla tego samego piksela", "Zbyt duża tekstura", "Brak mipmap"],
          answer: 1,
          explain: "Overdraw to nakładanie się geometrii, przez które GPU liczy fragmenty, które i tak zostaną zasłonięte."
        },
        {
          q: "Który objaw wskazuje na wąskie gardło CPU?",
          options: ["Wysokie zużycie GPU przy niskim CPU", "Wysoki czas w wywołaniach WebGL i wiele draw calli", "Spadek tylko przy dużej rozdzielczości", "Brak błędów w konsoli"],
          answer: 1,
          explain: "Wiele draw calli i zmian stanu obciąża CPU. Instancing i batchowanie zmniejszają ten koszt."
        },
        {
          q: "Czym WebGPU różni się najbardziej od WebGL?",
          options: ["Brak shaderów", "Jawny model pipeline'ów, kolejek i synchronizacji", "Brak tekstur", "Tylko 2D"],
          answer: 1,
          explain: "WebGPU wymaga jawnego pipeline'u, bind groups i synchronizacji, co daje kontrolę, ale zwiększa złożoność."
        }
      ]
    }
  });
})();
