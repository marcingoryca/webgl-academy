/* TRIAD — kurs 03: Shadery GLSL ES */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "shadery",
    title: "Shadery GLSL ES",
    subtitle: "Dwa programowalne etapy potoku, precyzja liczb i komunikacja z JavaScriptem.",
    level: "Podstawy+",
    hours: 3,
    palette: ["#0e7490", "#2dd4bf"],
    motif: "shader",
    icon: "spark",
    description: "GLSL ES to nie JavaScript na GPU. Kurs tłumaczy rolę vertex i fragment shadera, precyzję, interpolację, uniformy oraz cały cykl kompilacji i linkowania z czytelną diagnostyką.",
    outcomes: [
      "Piszesz shadery zgodne z WebGL1 (GLSL ES 1.00) i WebGL2 (3.00).",
      "Rozumiesz różnicę między atrybutem, varyingiem i uniformem.",
      "Kompilujesz, linkujesz i diagnozujesz programy bez zgadywania."
    ],
    modules: [
      {
        title: "Dwa etapy",
        lessons: [
          l("g3-01", "Vertex shader: pozycja i dane wyjściowe", 55, 65, "gl_Position, clip space i przekazywanie varyingów do rasteryzacji.", [
            lead("Vertex shader uruchamia się raz na wierzchołek i ma jedno obowiązkowe zadanie: zapisać pozycję w gl_Position. Wszystko inne jest opcjonalne."),
            p("Dane wejściowe pochodzą z atrybutów (in w GLSL ES 3.00, attribute w 1.00) oraz uniformów. Wyjście pozycji musi być typu vec4 i trafić do wbudowanej zmiennej gl_Position. GPU dzieli ją przez składową w, przechodzi do współrzędnych znormalizowanych i rasteryzuje trójkąt."),
            p("Poza pozycją vertex shader może przekazać do fragment shadera dowolne wartości: UV, normalną, kolor, wektor do kamery. Te wyjścia (out) są interpolowane liniowo po powierzchni trójkąta i trafiają do odpowiadających wejść (in) fragment shadera. To właśnie dzięki interpolacji możesz policzyć oświetlenie per piksel, mimo że liczba wierzchołków jest mała."),
            code("GLSL ES 3.00", "typowy vertex shader 3D", `#version 300 es

in vec3 aPosition;
in vec3 aNormal;
in vec2 aUv;

uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform mat3 uNormalMatrix;

out vec3 vWorldPosition;
out vec3 vNormal;
out vec2 vUv;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPosition = world.xyz;

  // normalna wymaga macierzy bez translacji i z odwróconym skalowaniem
  vNormal = normalize(uNormalMatrix * aNormal);
  vUv = aUv;

  gl_Position = uViewProjection * world;
}`),
            code("GLSL ES 1.00", "ten sam shader w wersji dla WebGL1", `precision highp float;

attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;

uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform mat3 uNormalMatrix;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec2 vUv;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPosition = world.xyz;
  vNormal = normalize(uNormalMatrix * aNormal);
  vUv = aUv;
  gl_Position = uViewProjection * world;
}`),
            h("Clip space i współrzędna w"),
            p("gl_Position jest w clip space: x, y i z w zakresie -w…w, a w służy do podziału perspektywicznego. Po podziale x/w i y/w trafiają do NDC (-1…1), a z/w do zakresu głębi. Wartość w mniejsza od zera oznacza wierzchołek za kamerą — trójkąt może zostać obcięty. Jeśli zapomnisz o w = 1, macierz perspektywy i tak je ustawi, ale ręczne konstrukcje często kończą się obrazem znikającym przy krawędziach."),
            h("Precyzja"),
            p("W GLSL ES musisz zadeklarować domyślną precyzję float (i int) w fragment shaderze; vertex shader ma highp domyślnie. highp daje 32-bitowe floaty na większości GPU, mediump bywa 16-bitowe i szybsze na mobile. Precyzja wpływa na jakość UV, współrzędnych świata i oświetlenia — na dużych scenach mediump potrafi „pływać”."),
            table(["Kwalifikator", "Zakres (orientacyjnie)", "Zastosowanie"], [
              ["lowp", "8 bitów", "Kolory, maski, proste efekty."],
              ["mediump", "10–16 bitów", "UV i oświetlenie na mobile; uważaj na duże współrzędne."],
              ["highp", "32 bity", "Pozycje świata, macierze, precyzyjne UV."]
            ]),
            h("Funkcje i wbudowane zmienne"),
            api("gl_Position", "out vec4 gl_Position", "Obowiązkowe wyjście vertex shadera. Określa pozycję wierzchołka w clip space. Jeśli nie zostanie zapisane, wartość jest niezdefiniowana, a prymityw może zniknąć. W GLSL ES 1.00 jest to wbudowana zmienna, w 3.00 nadal dostępna bez deklaracji."),
            api("gl_PointSize", "gl_PointSize = float", "Rozmiar punktu w pikselach, używany tylko przy rysowaniu POINTS. W WebGL1 wymaga włączenia i bywa ograniczony przez sterownik; w WebGL2 jest dostępny w rdzeniu. Dla trójkątów i linii jest ignorowany."),
            api("normalize()", "normalize(v) → vecN", "Skaluje wektor do długości 1. Niezbędne dla normalnych i kierunków świateł, bo interpolacja i transformacje mogą zmienić długość. normalize(0) daje wektor zerowy lub NaN zależnie od implementacji — chroń się przed zerowymi wektorami."),
            api("in / out (GLSL ES 3.00)", "in vec3 aPosition; out vec3 vNormal;", "Kwalifikatory kierunku przepływu danych. Atrybuty vertex shadera to in, wyjścia do rasteryzacji to out. We fragment shaderze in odbiera interpolowane wartości. W GLSL ES 1.00 odpowiednikami są attribute i varying."),
            tip("Licz wszystko w jednej przestrzeni", "Najczęstszy błąd oświetlenia to mieszanie pozycji w świecie, w przestrzeni widoku i w modelu. Wybierz jedną przestrzeń (najczęściej world space), nazwij zmienne jednoznacznie i konsekwentnie transformuj światła oraz normalne."),
            warn("Nie licz oświetlenia per wierzchołek, jeśli chcesz gładkich refleksów. Interpolacja koloru daje efekt Gourauda, który na dużych trójkątach wygląda plastikowo. Przekaż normalną i pozycję, a Phonga licz we fragment shaderze."),
            exercise("Shader bez macierzy", "Poza platformą napisz vertex shader, który przesuwa trójkąt sinusoidalnie w czasie bez użycia macierzy — tylko uniform czasu i gl_Position. Następnie dodaj macierz modelu i porównaj czytelność kodu.", "Shader kompiluje się w WebGL2", "Animacja zależy od uniformu czasu", "Potrafisz wyjaśnić rolę w w gl_Position")
          ]),
          l("g3-02", "Fragment shader: kolor i odrzucanie pikseli", 55, 65, "out vec4, precyzja, discard, pochodne i interpolacja flat.", [
            lead("Fragment shader decyduje o kolorze piksela. Ma dostęp do interpolowanych varyingów, tekstur i uniformów, ale nie do sąsiednich fragmentów ani do całej sceny."),
            p("W GLSL ES 3.00 wynik zapisujesz do zmiennej out zadeklarowanej na poziomie globalnym. W WebGL1 używasz wbudowanego gl_FragColor. Kanały powinny być w zakresie 0–1, choć przy render targetach float możesz wyjść poza ten przedział — to podstawa HDR."),
            code("GLSL ES 3.00", "fragment shader z teksturą, światłem i discard", `#version 300 es
precision highp float;

in vec3 vWorldPosition;
in vec3 vNormal;
in vec2 vUv;

uniform sampler2D uAlbedo;
uniform vec3 uLightDirection;
uniform vec3 uCameraPosition;

out vec4 outColor;

void main() {
  vec4 albedo = texture(uAlbedo, vUv);
  if (albedo.a < 0.5) discard;

  vec3 n = normalize(vNormal);
  vec3 l = normalize(-uLightDirection);
  float ndotl = max(dot(n, l), 0.0);

  vec3 color = albedo.rgb * (0.15 + 0.85 * ndotl);
  outColor = vec4(color, albedo.a);
}`),
            h("discard i wczesne wyjście"),
            p("discard odrzuca fragment i przerywa dalsze testy dla tego piksela. Jest przydatny dla masek alfa, ale kosztuje: GPU nie może wtedy zastosować optymalizacji wczesnego testu głębi, a na mobile discard potrafi wyłączyć hierarchiczne Z. Preferuj alpha test w shaderze tylko tam, gdzie naprawdę potrzebny, i rozważ osobną geometrię dla liści czy trawy."),
            h("Pochodne i fwidth"),
            p("W WebGL1 pochodne wymagają rozszerzenia OES_standard_derivatives; w WebGL2 są w rdzeniu. dFdx, dFdy i fwidth pozwalają wykrywać krawędzie, liczyć antyaliasing proceduralnych wzorów i normalne z mapy wysokości. Działają na grupach 2×2 fragmentów, więc w rozwidleniach shadera wynik bywa przybliżony."),
            code("GLSL ES 3.00", "antyaliasing proceduralnej kratki", `float grid(vec2 uv) {
  vec2 g = abs(fract(uv) - 0.5);
  float line = min(g.x, g.y);
  float w = fwidth(line) * 1.5;
  return 1.0 - smoothstep(0.0, w, line);
}`),
            h("Interpolacja i flat"),
            p("Domyślnie każdy varying jest interpolowany perspektywicznie. Kwalifikator flat sprawia, że fragment dostaje wartość z wierzchołka prowokującego (provoking vertex), bez interpolacji — niezbędne dla identyfikatorów, indeksów materiałów i liczb całkowitych. centroid wymusza próbkowanie wewnątrz obszaru pokrycia, co pomaga przy multisamplingu i maskach."),
            h("Funkcje fragmentu"),
            api("gl_FragColor", "gl_FragColor = vec4(r, g, b, a)", "Wbudowane wyjście koloru w GLSL ES 1.00. W WebGL2 (GLSL ES 3.00) jest niedostępne — zamiast niego deklarujesz out vec4. Kanały są przycinane do zakresu bufora, chyba że render target ma format zmiennoprzecinkowy."),
            api("texture() / texture2D()", "texture(sampler, uv) → vec4", "Próbkuje teksturę. W GLSL ES 3.00 nazywa się texture, w 1.00 texture2D. Współrzędne są znormalizowane 0–1, a tryb wrap i filtry wynikają ze stanu tekstury. Dla tablic tekstur i tekstur 3D dostępne są warianty z warstwą lub współrzędną z."),
            api("discard", "discard;", "Odrzuca bieżący fragment. Fragment nie trafia do bufora koloru, głębi ani stencilu. Używaj oszczędnie — zwiększa koszt i komplikuje wczesne testy. W shaderze, który ma discard w jednej gałęzi, cały program może stracić optymalizację wczesnego Z."),
            api("dFdx(), dFdy(), fwidth()", "dFdx(v) → vecN, fwidth(v) → vecN", "Pochodne wartości po ekranie, liczone z różnic między sąsiednimi fragmentami w kwadracie 2×2. fwidth to abs(dFdx) + abs(dFdy). Służą do wygładzania wzorów i detekcji krawędzi. W WebGL1 wymagają OES_standard_derivatives."),
            api("smoothstep()", "smoothstep(edge0, edge1, x) → float", "Gładka interpolacja od 0 do 1 z zerową pochodną na krańcach. Klasyczne narzędzie do miękkich krawędzi, masek i antyaliasingu. Uwaga na edge0 == edge1 — wynik jest niezdefiniowany; dodaj epsilon."),
            note("Kolor nie jest liniowy sam z siebie", "Wartości w shaderze są liniowe, ale tekstury i bufor canvasu często są sRGB. Jeśli nie robisz konwersji, mieszanie świateł i alfa wygląda „brudno”. Osobny kurs poświęca temu całą lekcję — na razie zapamiętaj, że gamma to nie kosmetyka."),
            warn("discard nie zwalnia miejsca w buforze głębi w sposób, którego oczekujesz. Odrzucony fragment nie zapisuje głębi, ale może zostawić po sobie ślad w hierarchii. Przy przezroczystych liściach sortowanie i alpha-to-coverage bywają lepsze."),
            exercise("Maska proceduralna", "Poza platformą napisz fragment shader rysujący okrąg z miękką krawędzią bez tekstury, używając długości UV i smoothstep. Następnie dodaj discard dla wnętrza okręgu i sprawdź, czy rozumiesz różnicę między alfa a odrzuceniem.", "Okrąg jest wyśrodkowany i nie zależy od proporcji", "Krawędź jest gładka dzięki fwidth", "discard usuwa fragmenty, a nie tylko przezroczystość")
          ])
        ]
      },
      {
        title: "Programy i dane",
        lessons: [
          l("g3-03", "Kompilacja, linkowanie i diagnostyka", 60, 70, "Cykl życia shadera, logi błędów i walidacja programu.", [
            lead("Kompilacja shaderów w WebGL jest cicha. Bez sprawdzania statusów dowiesz się o błędzie dopiero po pustym ekranie — albo wcale."),
            p("Każdy shader przechodzi przez createShader → shaderSource → compileShader. Wynik kompilacji sprawdzasz przez getShaderParameter(shader, COMPILE_STATUS). Jeśli jest false, getShaderInfoLog zwraca tekst z numerami linii. Po linkowaniu analogicznie sprawdzasz LINK_STATUS i getProgramInfoLog. Dopiero validateProgram sprawdza, czy program jest gotowy do użycia w aktualnym stanie — to dodatkowa diagnostyka, nie wymóg."),
            p("Po zlinkowaniu shadery można odłączyć i usunąć. Program zachowuje skompilowany kod, a obiekty shaderów nie są już potrzebne. To standardowa praktyka: mniej uchwytów, mniej pamięci, czystszy cykl życia. Nie usuwaj programu, dopóki jest używany."),
            code("JavaScript", "kompletny loader z czytelnymi błędami", `function createProgram(gl, vsSource, fsSource) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource);

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);

  // opcjonalnie: wymuś lokalizacje atrybutów przed linkowaniem
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.bindAttribLocation(program, 1, "aNormal");
  gl.bindAttribLocation(program, 2, "aUv");

  gl.linkProgram(program);
  gl.detachShader(program, vs);
  gl.detachShader(program, fs);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || "(brak logu)";
    gl.deleteProgram(program);
    throw new Error("Linkowanie nie powiodło się:\\n" + log);
  }

  return program;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "(brak logu)";
    gl.deleteShader(shader);
    const stage = type === gl.VERTEX_SHADER ? "vertex" : "fragment";
    throw new Error("Kompilacja " + stage + " nie powiodła się:\\n" + log);
  }
  return shader;
}`),
            h("Najczęstsze błędy GLSL"),
            table(["Komunikat", "Prawdziwa przyczyna", "Naprawa"], [
              ["undeclared identifier", "Brak precyzji, literówka, zła wersja GLSL", "Dodaj precision, sprawdź nazwę i #version."],
              ["cannot convert", "Niezgodne typy, np. float → int", "Użyj rzutowania int(x) albo popraw typ."],
              ["varying mismatch", "Różne typy lub nazwy między etapami", "Ujednolić deklaracje in/out."],
              ["no precision specified", "Brak precision w fragment shaderze", "Dodaj precision mediump float;."],
              ["#version 300 es required", "WebGL2 z GLSL 1.00 albo odwrotnie", "Dopasuj wersję do kontekstu."]
            ]),
            h("Funkcje cyklu życia"),
            api("WebGLRenderingContext.getShaderParameter()", "gl.getShaderParameter(shader, pname)", "Odczytuje parametr shadera. Najważniejsze to COMPILE_STATUS (bool) i SHADER_TYPE. Sprawdzaj natychmiast po compileShader, zanim usuniesz obiekt. Wartość false oznacza, że dalsze użycie shadera nie ma sensu."),
            api("WebGLRenderingContext.getShaderInfoLog()", "gl.getShaderInfoLog(shader) → string", "Zwraca log kompilacji, często z numerem linii i opisem. Log może być pusty mimo błędu — wtedy sprawdź, czy źródło na pewno zostało ustawione i czy nie ma BOM na początku. Zachowaj źródło w zmiennej, żeby móc je wyświetlić obok logu."),
            api("WebGLRenderingContext.getProgramParameter()", "gl.getProgramParameter(program, pname)", "Odczytuje informacje o programie: LINK_STATUS, VALIDATE_STATUS, ATTACHED_SHADERS, ACTIVE_UNIFORMS, ACTIVE_ATTRIBUTES. Liczniki aktywnych uniformów przydają się do automatycznego wiązania ich po nazwach."),
            api("WebGLRenderingContext.bindAttribLocation()", "gl.bindAttribLocation(program, index, name)", "Wymusza lokalizację atrybutu przed linkowaniem. Dzięki temu layout VAO jest stały niezależnie od optymalizacji kompilatora. Musi być wywołane przed linkProgram; po linkowaniu lokalizacja jest zamrożona."),
            api("WebGLRenderingContext.validateProgram()", "gl.validateProgram(program)", "Sprawdza, czy program jest poprawny w aktualnym stanie kontekstu (np. czy tekstury mają kompletne mipmapy). Wynik przez VALIDATE_STATUS i getProgramInfoLog. Nie zastępuje sprawdzenia LINK_STATUS i nie gwarantuje, że draw call da oczekiwany obraz."),
            api("WebGLRenderingContext.detachShader()", "gl.detachShader(program, shader)", "Odpina shader od programu. Po linkowaniu nie jest potrzebny. Detach i delete porządkują zasoby, ale nie zmieniają już działającego programu. Nie odpinaj shaderów przed linkowaniem."),
            tip("Nazwij shadery w WebGL2", "W WebGL2 możesz ustawić etykietę przez KHR_debug lub po prostu trzymać mapę nazw w JS. Nowoczesne narzędzia (Spector.js, RenderDoc przez ANGLE) pokazują źródła i uniformy — warto nazywać obiekty, zanim zabierzesz się za debugowanie.", ),
            warn("Nie używaj validateProgram jako testu jednostkowego. Niektóre sterowniki zwracają sukces nawet przy błędnym stanie tekstur, a inne robią kosztowną walidację przy każdym wywołaniu. Waliduj w trybie diagnostycznym, nie w pętli."),
            exercise("Celowy błąd", "Poza platformą skompiluj shader z literówką w nazwie zmiennej, odczytaj log i popraw kod. Następnie usuń precision z fragment shadera i porównaj komunikat. Zapisz oba logi — to wzorce, które będziesz rozpoznawać.", "Log wskazuje linię i nazwę", "Program nie jest używany po błędzie", "Po poprawce shader linkuje się bez ostrzeżeń")
          ]),
          l("g3-04", "Uniformy: dane z CPU do shaderów", 60, 65, "Lokalizacje, typy, tablice i cache uniformów.", [
            lead("Uniform to wartość stała dla całego draw calla: macierz kamery, kolor światła, numer tekstury. Ustawiasz ją z JavaScriptu, a shader widzi ją identycznie dla wszystkich wierzchołków i fragmentów."),
            p("Każdy uniform ma lokalizację (WebGLUniformLocation) unikalną dla programu. Pobierasz ją przez getUniformLocation(program, \"nazwa\") i przekazujesz do jednej z funkcji uniform*. Lokalizacja może być null, gdy kompilator usunął nieużywany uniform — wtedy wywołanie uniform* z null jest ignorowane, ale nie jest błędem. Warto cache'ować lokalizacje, bo zapytanie o nie w każdej klatce niepotrzebnie obciąża most JS–GPU."),
            code("JavaScript", "cache uniformów i aktualizacja macierzy", `const uniforms = {};
["uModel", "uViewProjection", "uNormalMatrix", "uLightDirection", "uAlbedo"]
  .forEach((name) => {
    uniforms[name] = gl.getUniformLocation(program, name);
  });

gl.useProgram(program);

// macierz 4x4 w column-major, bez transpozycji
gl.uniformMatrix4fv(uniforms.uModel, false, modelMatrix);
gl.uniformMatrix4fv(uniforms.uViewProjection, false, viewProjection);
gl.uniformMatrix3fv(uniforms.uNormalMatrix, false, normalMatrix);
gl.uniform3f(uniforms.uLightDirection, -0.4, -0.8, -0.2);

// sampler to numer jednostki tekstury, nie obiekt tekstury
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, albedoTexture);
gl.uniform1i(uniforms.uAlbedo, 0);`),
            h("Typy i funkcje"),
            table(["Typ GLSL", "Funkcja JS", "Argumenty"], [
              ["float", "uniform1f", "1 liczba"],
              ["vec2 / vec3 / vec4", "uniform2f / 3f / 4f", "2–4 liczby"],
              ["ivec / uvec", "uniform2i / 3i / 4i, uniform2ui…", "liczby całkowite"],
              ["mat4", "uniformMatrix4fv", "false, Float32Array(16)"],
              ["sampler2D", "uniform1i", "numer jednostki tekstury"],
              ["tablica float[4]", "uniform1fv", "Float32Array(4)"]
            ]),
            p("Warianty z literą v przyjmują tablice typowane i są szybsze przy większych zestawach danych. uniformMatrix*fv wymagają flagi transpose. W WebGL1 transpozycja musi być false; w WebGL2 można ustawić true, ale i tak najczęściej dane są już w column-major."),
            h("Uniformy w strukturach i tablicach"),
            p("Nazwy uniformów w strukturach mają kropki: uLight.color, uLight.intensity. Tablice elementów struktury wymagają indeksu: uLights[0].color. Kompilator może usunąć nieużywane elementy, więc nie zakładaj, że wszystkie lokalizacje będą różne od null. W GLSL ES 1.00 pętle muszą mieć stałe ograniczenie, a indeksowanie tablicy uniformów zmienną bywa ograniczone — w WebGL2 jest znacznie swobodniej."),
            code("GLSL ES 3.00", "tablica świateł punktowych", `#version 300 es
precision highp float;

struct PointLight {
  vec3 position;
  vec3 color;
  float intensity;
};

uniform PointLight uLights[4];
uniform int uLightCount;

in vec3 vWorldPosition;
in vec3 vNormal;
out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 sum = vec3(0.0);

  for (int i = 0; i < 4; i++) {
    if (i >= uLightCount) break;
    vec3 toLight = uLights[i].position - vWorldPosition;
    float dist = length(toLight);
    vec3 l = toLight / max(dist, 0.0001);
    float atten = 1.0 / (1.0 + 0.1 * dist + 0.01 * dist * dist);
    sum += uLights[i].color * uLights[i].intensity * max(dot(n, l), 0.0) * atten;
  }

  outColor = vec4(sum, 1.0);
}`),
            h("Funkcje uniformów"),
            api("WebGLRenderingContext.getUniformLocation()", "gl.getUniformLocation(program, name) → WebGLUniformLocation | null", "Zwraca uchwyt do uniformu w danym programie. Lokalizacje są specyficzne dla programu — nie używaj lokalizacji z jednego programu w innym. Zwraca null, gdy nazwa nie istnieje lub została wyeliminowana przez kompilator; samo wywołanie uniform* z null jest bezpieczne, ale zwykle oznacza błąd w nazwie."),
            api("WebGLRenderingContext.uniform1f()", "gl.uniform1f(location, x)", "Ustawia uniform typu float. Analogiczne warianty istnieją dla int, uint, bool i wektorów. Wartość jest kopiowana do stanu programu natychmiast; draw call użyje ostatnio ustawionej. Nie ma potrzeby ustawiać uniformu co klatkę, jeśli się nie zmienia."),
            api("WebGLRenderingContext.uniform3fv()", "gl.uniform3fv(location, data)", "Ustawia wektor vec3 z tablicy lub Float32Array. Wariant v pozwala przekazać całą tablicę dla uniformu tablicowego. Dla pojedynczego vec3 wygodniejsze bywa uniform3f, ale uniform3fv unika alokacji przy dużych aktualizacjach."),
            api("WebGLRenderingContext.uniformMatrix4fv()", "gl.uniformMatrix4fv(location, transpose, value)", "Wgrywa macierz 4×4. value musi mieć 16 elementów w column-major (tak jak gl-matrix). transpose w WebGL1 musi być false; w WebGL2 true jest dozwolone, ale rzadko potrzebne. Pomylenie row-major z column-major daje pozornie „losowe” przekształcenia."),
            api("WebGLRenderingContext.uniform1i()", "gl.uniform1i(location, unit)", "Ustawia sampler na numer jednostki tekstury (0, 1, 2…), a nie na obiekt tekstury. Najpierw activeTexture(TEXTURE0 + unit), potem bindTexture, a na końcu uniform1i. Kolejność bindowania i ustawiania uniformu nie ma znaczenia, ale jednostka musi być aktywna w momencie draw calla."),
            note("Uniformy są per program, nie per draw call globalnie", "Po useProgram(innyProgram) uniformy poprzedniego programu pozostają w nim zapisane. Jeśli wracasz do programu, nie musisz ustawiać wszystkiego od nowa — tylko to, co się zmieniło. To podstawa cache'owania materiałów."),
            warn("Nie pobieraj lokalizacji w pętli renderowania. getUniformLocation wykonuje wyszukiwanie po nazwie i może synchronizować się ze sterownikiem. Zbuduj mapę raz po linkowaniu, a przy zmianie programu korzystaj z gotowych uchwytów."),
            exercise("Panel uniformów", "Poza platformą dodaj do sceny trzy światła punktowe sterowane suwakami HTML. Ustawiaj uniformy tylko wtedy, gdy wartość się zmieniła, i sprawdź w profilerze, że nie wywołujesz getUniformLocation w każdej klatce.", "Lokalizacje są pobierane raz", "ZmLiczba świateł działa bez rekompilacji", "Kolor i intensywność aktualizują się płynnie")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: shadery GLSL ES",
      questions: [
        {
          q: "Co musi zapisać vertex shader, żeby wierzchołek został poprawnie umieszczony?",
          options: ["gl_FragColor", "gl_Position", "gl_PointSize", "outColor"],
          answer: 1,
          explain: "gl_Position to obowiązkowe wyjście pozycji w clip space. gl_FragColor należy do fragment shadera."
        },
        {
          q: "Czym różni się uniform od atrybutu?",
          options: ["Uniform jest interpolowany, atrybut nie", "Atrybut jest stały dla draw calla, uniform per wierzchołek", "Uniform jest stały dla draw calla, atrybut per wierzchołek", "Nie ma różnicy"],
          answer: 2,
          explain: "Atrybuty dostarczają dane per wierzchołek z buforów. Uniformy są wspólne dla całego draw calla."
        },
        {
          q: "Co oznacza lokalizacja uniformu równa null?",
          options: ["Uniform ma wartość zero", "Uniform został usunięty przez kompilator lub nazwa jest błędna", "Program nie jest aktywny", "Brak pamięci GPU"],
          answer: 1,
          explain: "Kompilator eliminuje nieużywane uniformy, a literówka w nazwie również daje null. Wywołanie uniform* z null jest ignorowane."
        },
        {
          q: "Dlaczego discard bywa kosztowny?",
          options: ["Zawsze uruchamia compute shader", "Może wyłączyć wczesne testy głębi i hierarchiczne Z", "Wymaga kopii tekstury", "Zmienia viewport"],
          answer: 1,
          explain: "Obecność discard w shaderze utrudnia optymalizacje wczesnego odrzucania i hierarchii głębi, zwłaszcza na mobile."
        }
      ]
    }
  });
})();
