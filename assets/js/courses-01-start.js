/* TRIAD — kurs 01: Start z WebGL */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "start",
    title: "Start z WebGL",
    subtitle: "Czym jest WebGL, jak działa GPU i jak narysować pierwszy trójkąt bez biblioteki.",
    level: "Podstawy",
    hours: 3,
    palette: ["#0d9488", "#22d3ee"],
    motif: "start",
    icon: "compass",
    description: "Model mentalny WebGL, kontekst na canvasie, kompilacja pierwszego programu i pętla klatek. Ten kurs buduje fundament, na którym opierają się wszystkie pozostałe: rozumiesz, co robi GPU, zanim sięgniesz po macierze i tekstury.",
    outcomes: [
      "Rozumiesz, czym WebGL różni się od OpenGL, Canvas 2D i WebGPU.",
      "Tworzysz kontekst, reagujesz na resize i utratę kontekstu.",
      "Rysujesz trójkąt własnym programem shaderów i rozumiesz każdy etap."
    ],
    modules: [
      {
        title: "Model mentalny",
        lessons: [
          l("g1-01", "Czym jest WebGL i jak myśli GPU", 50, 60, "API rasteryzacji, maszyna stanów i miejsce WebGL w przeglądarce.", [
            lead("WebGL to API rasteryzacji w przeglądarce. Nie tworzy sceny, nie zna pojęcia kamery ani materiału — udostępnia GPU jako maszynę stanów, do której wysyłasz bufory, shadery i polecenia rysowania."),
            p("Specyfikacja WebGL 1.0 opiera się na OpenGL ES 2.0, a WebGL 2.0 na OpenGL ES 3.0. Przeglądarka nie rozmawia jednak bezpośrednio ze sterownikiem karty: implementacja (często ANGLE na Windowsie) tłumaczy wywołania na Direct3D, Metal albo Vulkan. Dla Ciebie liczy się kontrakt API — te same wywołania działają na każdej platformie, choć sterownik może narzucać własne ograniczenia i wydajność."),
            p("Najważniejsza różnica względem Canvas 2D: nie mówisz „narysuj prostokąt”. Mówisz „użyj tego programu, zbinduj te bufory, ustaw te uniformy i przetwórz N wierzchołków”. GPU sam złoży trójkąty, wykona rasteryzację i uruchomi fragment shader dla każdego piksela, który przejdzie testy."),
            h("Potok graficzny w pięciu krokach"),
            list(
              "<strong>Vertex shader</strong> — dla każdego wierzchołka liczy pozycję w clip space i dowolne dane wyjściowe (UV, normalną, kolor).",
              "<strong>Primitive assembly</strong> — składa wierzchołki w trójkąty, linie lub punkty zgodnie z trybem draw calla.",
              "<strong>Rasteryzacja</strong> — zamienia trójkąty na fragmenty, interpolując varyingi i wybierając piksele.",
              "<strong>Fragment shader</strong> — oblicza kolor fragmentu; może odrzucić piksel przez discard.",
              "<strong>Testy i blending</strong> — scissor, stencil, depth, blending i zapis do framebuffera."
            ),
            p("W WebGL 2 dochodzą opcjonalne rzeczy, których nie ma w wersji pierwszej: tekstury 3D i array, uniform buffer objects, transform feedback, wiele render targets, zapytania o czas GPU. Nie zmieniają jednak modelu pracy — nadal nagrywasz stan i wywołujesz draw calle z JavaScriptu."),
            h("Maszyna stanów, nie biblioteka scen"),
            p("Prawie każde wywołanie WebGL zmienia globalny stan kontekstu: aktywny program, bindowany bufor, włączony test głębi, viewport. Draw call korzysta z aktualnego stanu, więc kolejność wywołań jest częścią logiki. To dlatego renderer trzyma własny cache stanu i stara się nie powtarzać tych samych ustawień."),
            code("JavaScript", "minimalny kontekst i czyszczenie — punkt startowy każdego projektu", `const canvas = document.querySelector("#gl");
const gl = canvas.getContext("webgl2", {
  alpha: false,          // brak kanału alfa w buforze prezentacji
  antialias: true,       // MSAA, jeśli sterownik pozwoli
  depth: true,           // bufor głębi potrzebny do 3D
  stencil: false,
  powerPreference: "high-performance"
});

if (!gl) {
  throw new Error("Ta przeglądarka nie udostępnia WebGL2");
}

gl.clearColor(0.04, 0.06, 0.09, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
gl.viewport(0, 0, canvas.width, canvas.height);`),
            h("Co robią te wywołania"),
            api("HTMLCanvasElement.getContext()", "canvas.getContext(\"webgl2\", opcje) → WebGL2RenderingContext | null", "Tworzy lub zwraca istniejący kontekst rysowania dla canvasu. Typ \"webgl2\" daje WebGL 2, \"webgl\" — WebGL 1. Jeśli GPU, sterownik lub polityka przeglądarki nie pozwalają na kontekst, funkcja zwraca null; nie rzuca wyjątku. Opcje są wskazówkami dla implementacji, a część z nich można później odczytać przez getContextAttributes().", [["type", "\"webgl\" albo \"webgl2\""], ["opcje", "alpha, depth, stencil, antialias, premultipliedAlpha, preserveDrawingBuffer, powerPreference, failIfMajorPerformanceCaveat"]]),
            api("WebGLRenderingContext.clearColor()", "gl.clearColor(r, g, b, a)", "Ustawia kolor, którym zostanie wypełniony bufor koloru podczas gl.clear. Wartości są w zakresie 0–1 i dotyczą przestrzeni koloru bufora — bez automatycznej korekcji gamma. Samo wywołanie nic nie rysuje; zmienia stan, który zostanie użyty dopiero przez clear."),
            api("WebGLRenderingContext.clear()", "gl.clear(mask)", "Czyści wskazane bufory ramki: COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT i/lub STENCIL_BUFFER_BIT. Maskę łączy się operatorem bitowym OR. Czyszczenie dotyczy aktualnie zbindowanego framebuffera — domyślnego (canvas) albo własnego render targetu."),
            api("WebGLRenderingContext.viewport()", "gl.viewport(x, y, width, height)", "Określa prostokąt w pikselach, w który mapowany jest clip space po podziale przez w. x i y liczone są od lewego dolnego rogu bufora, nie od góry strony. Zły viewport po resize objawia się rozciągniętym obrazem albo rysowaniem tylko w rogu."),
            note("WebGL nie jest 3D", "API nie zawiera kamer, świateł ani siatek. Trójwymiarowość to umowa: vertex shader rzutuje wierzchołki macierzami, a ty sortujesz obiekty i zarządzasz głębią. Biblioteki typu three.js to warstwy nad dokładnie tym samym API."),
            warn("Nie zakładaj, że kontekst jest wieczny. Karta może zostać zresetowana, a przeglądarka odbierze kontekst bez pytania. Kod produkcyjny musi nasłuchiwać webglcontextlost i odtworzyć zasoby po webglcontextrestored."),
            exercise("Rozpoznaj potok", "Otwórz edytor poza platformą i napisz stronę, która tworzy kontekst WebGL2 oraz czyści canvas na kolor tła. Następnie wypisz w komentarzu, które etapy potoku wykonały się dla pustej klatki, a które nie.", "Kontekst powstaje i nie jest null", "Canvas ma poprawny rozmiar w pikselach", "Rozumiesz, dlaczego clear nie uruchamia shaderów")
          ]),
          l("g1-02", "Canvas, kontekst i możliwości przeglądarki", 55, 60, "Atrybuty kontekstu, DPI, rozszerzenia, limity i diagnostyka startowa.", [
            lead("Canvas to powierzchnia, a kontekst to API. Rozmiar CSS i rozmiar bufora rysowania to dwie różne rzeczy — większość błędów „rozmytego obrazu” wynika właśnie z tej pomyłki."),
            p("Element canvas ma atrybuty width i height, które określają liczbę pikseli bufora. CSS decyduje, jak duży element widzi użytkownik. Jeśli ustawisz canvas na 800×600 przez CSS, ale atrybuty pozostaną 300×150, przeglądarka rozciągnie obraz. Przy ekranach o gęstości 2× musisz pomnożyć rozmiar CSS przez devicePixelRatio, żeby uzyskać ostry obraz."),
            code("HTML", "canvas z rozmiarem logicznym i danymi dla WebGL", `<canvas id="gl" width="1280" height="720" aria-label="Widok 3D"></canvas>

<style>
  #gl {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
    background: #070b12;
  }
</style>`),
            h("Atrybuty kontekstu mają znaczenie"),
            table(["Opcja", "Domyślnie", "Konsekwencja"], [
              ["alpha", "true", "Bufor prezentacji ma kanał alfa; strona może prześwitywać. Dla pełnoekranowej sceny ustaw false."],
              ["depth", "true", "Przydziela bufor głębi. Wyłącz, jeśli rysujesz wyłącznie 2D."],
              ["stencil", "false", "Bufor stencilu do masek i efektów. Włączaj tylko, gdy naprawdę używasz."],
              ["antialias", "true", "MSAA wygładza krawędzie, ale zwiększa koszt pamięci. Sterownik może zignorować."],
              ["premultipliedAlpha", "true", "Kanały RGB są już pomnożone przez alfa w buforze prezentacji."],
              ["preserveDrawingBuffer", "false", "Bufor jest kasowany po prezentacji. true pozwala robić zrzuty ekranu, ale bywa wolniejsze."],
              ["powerPreference", "\"default\"", "Wskazówka dla laptopów z dwoma GPU: \"high-performance\" albo \"low-power\"."]
            ]),
            p("Po utworzeniu kontekstu warto zebrać diagnozę: wersję, dostawcę, limity i dostępne rozszerzenia. Nie traktuj jednak rozszerzeń jako gwarancji — użytkownik może mieć starszy sterownik albo zablokowane funkcje przez politykę przeglądarki."),
            code("JavaScript", "diagnostyka kontekstu i bezpieczny resize", `const gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
if (!gl) throw new Error("Brak WebGL2");

console.log("Wersja:", gl.getParameter(gl.VERSION));
console.log("GLSL:", gl.getParameter(gl.SHADING_LANGUAGE_VERSION));
console.log("Dostawca:", gl.getParameter(gl.VENDOR));
console.log("Renderer:", gl.getParameter(gl.RENDERER));
console.log("Max tekstura:", gl.getParameter(gl.MAX_TEXTURE_SIZE));

// rozszerzenia opcjonalne — sprawdzaj przed użyciem
const ext = gl.getExtension("EXT_color_buffer_float");
if (ext) console.log("Float render targets dostępne");

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
}`),
            h("Co robią te funkcje"),
            api("WebGLRenderingContext.getParameter()", "gl.getParameter(pname)", "Odczytuje wartość z maszyny stanów lub limit implementacji. Dla wartości zespolonych (np. MAX_VIEWPORT_DIMS) zwraca tablicę typowaną. Zapytania są tanie na starcie, ale w pętli renderowania mogą wymuszać synchronizację z GPU — nie używaj ich do sprawdzania stanu w każdej klatce."),
            api("WebGLRenderingContext.getExtension()", "gl.getExtension(name) → object | null", "Zwraca obiekt rozszerzenia albo null. Rozszerzenia dodają funkcje spoza podstawowego profilu (np. OES_texture_float, EXT_color_buffer_float, WEBGL_debug_renderer_info). Zawsze sprawdzaj null i miej fallback; nazwy rozszerzeń są wrażliwe na wielkość liter."),
            api("WebGLRenderingContext.getError()", "gl.getError() → GLenum", "Zwraca i czyści pierwszy zakolejkowany błąd: NO_ERROR, INVALID_ENUM, INVALID_VALUE, INVALID_OPERATION, INVALID_FRAMEBUFFER_OPERATION, OUT_OF_MEMORY, CONTEXT_LOST_WEBGL. Wołaj po grupach operacji, najlepiej w buildzie diagnostycznym — każde wywołanie jest tanie, ale nie zastąpi logów shaderów."),
            api("WebGLRenderingContext.isContextLost()", "gl.isContextLost() → boolean", "Mówi, czy kontekst został odebrany przez sterownik lub system. Po utracie wszystkie zasoby GPU są nieważne, a wywołania API stają się ignorowane. Nie próbuj ich „naprawiać” — poczekaj na webglcontextrestored i odbuduj scenę."),
            tip("Ustaw canvas raz, a potem używaj ResizeObserver", "Nasłuchiwanie window.resize nie wystarczy, gdy canvas zmienia rozmiar w layoucie flex/grid. ResizeObserver reaguje na rzeczywisty rozmiar elementu i pozwala uniknąć rysowania w nieaktualnym buforze."),
            warn("devicePixelRatio większy niż 2 rzadko daje zauważalną poprawę, a czterokrotnie zwiększa liczbę pikseli. Ogranicz DPR i mierz koszt fill rate, zanim uznasz, że „za mało ostro”."),
            exercise("Zestaw startowy", "Poza platformą zbuduj stronę z canvasem 16:9, kontekstem WebGL2 i logiem limitów GPU. Dodaj przycisk przełączający DPR między 1 i 2 i sprawdź, czy obraz pozostaje ostry, a viewport zgadza się z rozmiarem bufora.", "Canvas nie jest rozciągnięty przez CSS", "Viewport aktualizuje się po resize", "Log pokazuje limity bez błędów WebGL")
          ])
        ]
      },
      {
        title: "Pierwszy obraz",
        lessons: [
          l("g1-03", "Pierwszy trójkąt w WebGL2", 65, 70, "Shadery, program, bufor i draw call — pełny minimalny pipeline.", [
            lead("Najkrótsza działająca scena WebGL to dwa shadery, jeden bufor i jedno wywołanie rysowania. Wszystko inne jest optymalizacją albo wygodą."),
            p("Vertex shader otrzymuje pozycję wierzchołka przez atrybut i zwraca gl_Position w clip space. Fragment shader zwraca kolor. Trójkąt w NDC o współrzędnych (-0.6,-0.5), (0.6,-0.5), (0,0.6) wypełni większość ekranu niezależnie od proporcji, bo NDC jest znormalizowane do sześcianu."),
            code("GLSL ES 3.00", "vertex shader — WebGL2", `#version 300 es
in vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`),
            code("GLSL ES 3.00", "fragment shader — WebGL2", `#version 300 es
precision highp float;

out vec4 outColor;

void main() {
  outColor = vec4(0.12, 0.78, 0.68, 1.0);
}`),
            h("Program: kompilacja i linkowanie"),
            p("Shader to kod źródłowy. Program to połączona para etapów, gotowa do użycia. Kompilacja i linkowanie mogą się nie udać, a WebGL nie rzuca wyjątku — trzeba sprawdzić status i odczytać log. Dopiero useProgram ustawia program jako aktywny."),
            code("JavaScript", "pełny minimalny trójkąt", `const vsSource = \`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}\`;

const fsSource = \`#version 300 es
precision highp float;
out vec4 outColor;
void main() {
  outColor = vec4(0.12, 0.78, 0.68, 1.0);
}\`;

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error("Shader: " + log);
  }
  return shader;
}

const vs = compile(gl.VERTEX_SHADER, vsSource);
const fs = compile(gl.FRAGMENT_SHADER, fsSource);

const program = gl.createProgram();
gl.attachShader(program, vs);
gl.attachShader(program, fs);
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  throw new Error("Link: " + gl.getProgramInfoLog(program));
}
gl.useProgram(program);

// bufor z dwiema współrzędnymi na wierzchołek
const vertices = new Float32Array([
  -0.6, -0.5,
   0.6, -0.5,
   0.0,  0.6
]);

const vbo = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

const location = gl.getAttribLocation(program, "aPosition");
gl.enableVertexAttribArray(location);
gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);

gl.clearColor(0.03, 0.05, 0.08, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.drawArrays(gl.TRIANGLES, 0, 3);`),
            h("Kolejność ma znaczenie"),
            steps(
              "Utwórz program i ustaw go przez useProgram.",
              "Zbinduj bufor i wgraj dane.",
              "Włącz atrybut i opisz layout przez vertexAttribPointer.",
              "Wyczyść framebuffer i ustaw viewport.",
              "Wywołaj drawArrays z liczbą wierzchołków."
            ),
            h("Co robią poszczególne funkcje"),
            api("WebGLRenderingContext.createShader()", "gl.createShader(type) → WebGLShader", "Tworzy pusty obiekt shadera dla typu VERTEX_SHADER lub FRAGMENT_SHADER. Nie kompiluje kodu — tylko rezerwuje uchwyt. Shader trzeba później usunąć przez deleteShader, gdy program został zlinkowany."),
            api("WebGLRenderingContext.shaderSource()", "gl.shaderSource(shader, source)", "Podłącza kod źródłowy GLSL ES do obiektu shadera. Źródło jest kopiowane, więc możesz je modyfikować po wywołaniu. W WebGL2 shader musi zaczynać się od #version 300 es, a w WebGL1 wersji nie podaje się wcale."),
            api("WebGLRenderingContext.compileShader()", "gl.compileShader(shader)", "Kompiluje źródło do postaci zrozumiałej dla sterownika. Błędy nie są rzucane — sprawdź COMPILE_STATUS przez getShaderParameter i odczytaj getShaderInfoLog. Log zawiera numery linii, ale nie zawsze dokładną kolumnę."),
            api("WebGLRenderingContext.linkProgram()", "gl.linkProgram(program)", "Łączy vertex i fragment shader w jeden program, dopasowuje varyingi i przypisuje lokalizacje. Linkowanie może się nie udać nawet przy poprawnie skompilowanych shaderach — np. gdy varyingi mają niezgodne typy lub brakuje wyjścia. Sprawdź LINK_STATUS."),
            api("WebGLRenderingContext.bufferData()", "gl.bufferData(target, sizeOrData, usage)", "Alokuje pamięć bufora i opcjonalnie kopiuje dane. usage to wskazówka: STATIC_DRAW dla danych stałych, DYNAMIC_DRAW dla często aktualizowanych, STREAM_DRAW dla jednorazowych. Sterownik może ją zignorować, ale zwykle poprawia rozmieszczenie pamięci."),
            api("WebGLRenderingContext.vertexAttribPointer()", "gl.vertexAttribPointer(index, size, type, normalized, stride, offset)", "Opisuje, jak czytać dane wierzchołka z aktualnie zbindowanego bufora ARRAY_BUFFER. size to liczba komponentów (1–4), stride odstęp między wierzchołkami w bajtach, offset początek atrybutu. Wywołanie wiąże bufor z atrybutem w kontekście lub VAO."),
            api("WebGLRenderingContext.drawArrays()", "gl.drawArrays(mode, first, count)", "Uruchamia potok dla count wierzchołków zaczynając od first. mode to TRIANGLES, TRIANGLE_STRIP, LINES, POINTS itd. Nie ma indeksów — wierzchołki są brane po kolei z aktywnych atrybutów. To najprostsze, ale często najmniej wydajne polecenie rysowania."),
            warn("Brak wywołania useProgram, wyłączony atrybut albo pusty bufor dają pusty ekran bez błędu. WebGL nie powie „zapomniałeś o useProgram”. Do debugowania czyść na jaskrawy kolor i sprawdzaj getError po każdej grupie wywołań."),
            note("Atrybut 0 bywa wyjątkowy", "W niektórych sterownikach i w WebGL1 atrybut o lokalizacji 0 musi być aktywny, inaczej draw call nic nie robi. getAttribLocation może zwrócić -1, gdy kompilator usunął nieużywany atrybut — wtedy nie wywołuj enableVertexAttribArray."),
            exercise("Trójkąt po swojemu", "Poza platformą odtwórz powyższy przykład w czystym HTML i JavaScript. Zmień kolor w fragment shaderze, a następnie przesuń jeden wierzchołek. Sprawdź, czy rozumiesz, dlaczego zmiana danych wymaga bufferSubData albo bufora z DYNAMIC_DRAW.", "Program kompiluje się bez logów", "Trójkąt jest widoczny na całym canvasie", "Potrafisz wskazać, które wywołanie odpowiada za który etap")
          ]),
          l("g1-04", "Pętla klatek, czas i rozmiar", 55, 60, "requestAnimationFrame, delta time, resize i utrata kontekstu.", [
            lead("WebGL nie ma własnej pętli. Klatki napędza requestAnimationFrame, a Ty decydujesz, co dzieje się między nimi — łącznie z obsługą pauzy, resize i utraty kontekstu."),
            p("requestAnimationFrame wywołuje callback przed następnym odświeżeniem ekranu i przekazuje znacznik czasu w milisekundach. To nie jest gwarancja 60 FPS: przeglądarka może zwolnić do 30, wstrzymać klatki w tle albo oddać sterowanie rzadziej, gdy karta jest zajęta. Nie zakładaj stałego kroku czasowego."),
            code("JavaScript", "pętla z delta time i pauzą po ukryciu karty", `let last = 0;
let running = true;

function frame(now) {
  if (!running) return;

  const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
  last = now;

  update(dt);          // logika: kamera, animacje, fizyka
  render();            // stan WebGL + draw calls

  requestAnimationFrame(frame);
}

function render() {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.03, 0.05, 0.08, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // ... draw calls
}

requestAnimationFrame((t) => {
  last = t;
  requestAnimationFrame(frame);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    running = false;
  } else if (!running) {
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }
});`),
            h("Resize bez rozmycia"),
            p("Po zmianie rozmiaru elementu musisz zaktualizować atrybuty width i height canvasu oraz viewport. Zmiana width/height czyści bufor i resetuje niektóre stany, więc rób to przed rysowaniem klatki, nie w środku. Najlepiej użyj ResizeObserver i ogranicz częstotliwość aktualizacji."),
            code("JavaScript", "ResizeObserver + DPR", `const observer = new ResizeObserver(() => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
});

observer.observe(canvas);`),
            h("Utrata kontekstu"),
            p("Zdarzenie webglcontextlost może przyjść w każdej chwili: sterownik się zresetował, karta została przełączona, system zasnął. Domyślnie przeglądarka próbuje przywrócić kontekst i wysyła webglcontextrestored. W handlerze lost wywołaj preventDefault(), zatrzymaj pętlę i oznacz zasoby jako nieważne. Po restored utwórz wszystko od nowa — bufory, tekstury, programy, framebuffery."),
            code("JavaScript", "szkielet odpornego cyklu życia", `let resources = null;

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  running = false;
  resources = null;
  console.warn("Kontekst WebGL utracony");
});

canvas.addEventListener("webglcontextrestored", () => {
  console.info("Kontekst przywrócony — odbudowa zasobów");
  resources = createResources(gl);
  running = true;
  last = 0;
  requestAnimationFrame(frame);
});`),
            h("Funkcje pętli i prezentacji"),
            api("window.requestAnimationFrame()", "requestAnimationFrame(callback) → id", "Planuje wywołanie callbacku przed następnym odświeżeniem ekranu. Callback dostaje DOMHighResTimeStamp. Zwrócony identyfikator można anulować przez cancelAnimationFrame. W kartach w tle przeglądarka może wstrzymać lub mocno ograniczyć wywołania."),
            api("WebGLRenderingContext.flush()", "gl.flush()", "Opróżnia kolejkę poleceń do momentu, w którym sterownik może je wykonać, ale nie czeka na zakończenie GPU. W praktyce rzadko potrzebne — przeglądarka sama synchronizuje prezentację. Nie myl z finish()."),
            api("WebGLRenderingContext.finish()", "gl.finish()", "Blokuje JavaScript do czasu zakończenia wszystkich wcześniejszych poleceń GPU. Przydaje się w pomiarach i przy odczycie wyników, ale w pętli klatek zabija wydajność. Do profilowania używaj rozszerzenia EXT_disjoint_timer_query."),
            tip("Mierz czas klatki, nie FPS", "Licznik FPS uśrednia i maskuje spike'i. Zbieraj czasy poszczególnych klatek, licz medianę i 95. percentyl. Dopiero to pokazuje, czy problemem jest CPU (draw calle, JS), czy GPU (fill rate, shadery)."),
            warn("Nie aktualizuj canvas.width w każdej klatce. Nawet jeśli wartość się nie zmienia, przypisanie może alokować nowy bufor i czyścić zawartość. Porównuj z aktualnym rozmiarem."),
            exercise("Odporna pętla", "Poza platformą dodaj do swojego trójkąta animację opartą na delta time, ResizeObserver i obsługę utraty kontekstu. Wymuś utratę przez rozszerzenie WEBGL_lose_context i sprawdź, czy scena wraca bez błędów w konsoli.", "Animacja nie przyspiesza po powrocie z innej karty", "Resize nie rozmywa obrazu", "Po wymuszonej utracie kontekst i zasoby wracają")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: start z WebGL",
      questions: [
        {
          q: "Co zwraca canvas.getContext(\"webgl2\") w przeglądarce bez wsparcia WebGL2?",
          options: ["Rzuca wyjątek", "Zwraca null", "Zwraca kontekst WebGL1", "Zwraca obiekt zastępczy"],
          answer: 1,
          explain: "getContext zwraca null, gdy kontekst nie może powstać. Dlatego po wywołaniu trzeba sprawdzić wynik i pokazać komunikat użytkownikowi."
        },
        {
          q: "Który etap potoku uruchamia się raz na wierzchołek?",
          options: ["Fragment shader", "Vertex shader", "Blending", "Test stencilu"],
          answer: 1,
          explain: "Vertex shader wykonuje się dla każdego wierzchołka. Fragment shader — dla każdego fragmentu, a testy i blending — per piksel po rasteryzacji."
        },
        {
          q: "Po co wywołuje się gl.viewport?",
          options: ["Aby ustawić kamerę", "Aby wskazać prostokąt mapowania NDC na piksele", "Aby włączyć test głębi", "Aby wyczyścić bufor"],
          answer: 1,
          explain: "Viewport określa, w którym prostokącie bufora rysowany jest clip space. Nie ma nic wspólnego z kamerą ani czyszczeniem."
        },
        {
          q: "Co należy zrobić po zdarzeniu webglcontextlost?",
          options: ["Natychmiast wywołać drawArrays", "Zatrzymać pętlę i odbudować zasoby po restored", "Zmienić rozmiar canvasu", "Wyłączyć antialias"],
          answer: 1,
          explain: "Po utracie kontekstu wszystkie zasoby GPU są nieważne. Próbujesz wznowić dopiero po webglcontextrestored, tworząc zasoby od nowa."
        }
      ]
    }
  });
})();
