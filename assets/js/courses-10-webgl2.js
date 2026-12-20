/* TRIAD — kurs 10: WebGL2 i nowoczesne techniki */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "webgl2",
    title: "WebGL2 i nowoczesne techniki",
    subtitle: "UBO, tekstury array, transform feedback i wiele celów renderowania.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#0f766e", "#3b82f6"],
    motif: "webgl2",
    icon: "spark",
    description: "WebGL2 to nie tylko większe limity. Kurs pokazuje funkcje, które zmieniają architekturę renderera: uniform buffer objects, tekstury 3D i array, transform feedback oraz MRT.",
    outcomes: [
      "Pakujesz dane w UBO zgodnie z layoutem std140.",
      "Używasz tekstur array i 3D do atlasów i wolumenów.",
      "Zapisujesz wynik vertex shadera przez transform feedback."
    ],
    modules: [
      {
        title: "Dane i tekstury",
        lessons: [
          l("g10-01", "Uniform Buffer Objects i std140", 65, 75, "Wspólne dane dla wielu draw calli bez setek uniform*.", [
            lead("UBO pozwala przesłać cały blok uniformów jednym bufferSubData. To szczególnie ważne, gdy wiele obiektów dzieli te same macierze, światła i parametry."),
            p("W WebGL2 deklarujesz w shaderze blok uniformów z layout(std140). Blok ma jeden binding point, do którego podłączasz bufor. Rozmiar i offsety pól wynikają z reguł std140, a nie z twojego wyobrażenia o strukturze. vec3 zajmuje 16 bajtów, macierz 4×4 to cztery wektory, a tablice mają wyrównanie do 16 bajtów."),
            code("GLSL ES 3.00", "blok uniformów z layoutem std140", `#version 300 es

layout(std140) uniform Scene {
  mat4 uViewProjection;
  vec4 uCameraPosition;
  vec4 uLightDirection;
  vec4 uFogColor;
  float uTime;
  float uExposure;
  vec2 uPadding;
};

in vec3 aPosition;
out vec3 vWorldPosition;

void main() {
  vWorldPosition = aPosition;
  gl_Position = uViewProjection * vec4(aPosition, 1.0);
}`),
            code("JavaScript", "mapowanie bloku i aktualizacja bufora", `const blockIndex = gl.getUniformBlockIndex(program, "Scene");
gl.uniformBlockBinding(program, blockIndex, 0);

const ubo = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferData(gl.UNIFORM_BUFFER, 256, gl.DYNAMIC_DRAW);
gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);

const data = new Float32Array(64);
// mat4: 16 floatów
data.set(viewProjection, 0);
// cameraPosition: offset 16 floatów
data.set([0, 2, 6, 1], 16);
// lightDirection: offset 20
data.set([-0.4, -0.8, -0.2, 0], 20);
// fogColor: offset 24
data.set([0.7, 0.8, 0.9, 1], 24);
// time: offset 28
data[28] = performance.now() * 0.001;

gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferSubData(gl.UNIFORM_BUFFER, 0, data);`),
            h("Reguły std140 w praktyce"),
            table(["Typ", "Wyrównanie", "Rozmiar"], [
              ["float / int / bool", "4 B", "4 B"],
              ["vec2", "8 B", "8 B"],
              ["vec3 / vec4", "16 B", "16 B"],
              ["mat4", "16 B", "64 B"],
              ["float[4]", "16 B (element)", "16 B"],
              ["struct", "16 B", "wielokrotność 16"]
            ]),
            p("Najczęstszy błąd: założenie, że vec3 ma 12 bajtów. W std140 vec3 jest wyrównany do 16 i zajmuje tyle samo co vec4. Dlatego projektując blok, układaj pola od największych do najmniejszych i dodawaj padding jawnie. Zamiast trzech floatów użyj vec4 z jednym pustym kanałem — będzie czytelniej i szybciej."),
            code("GLSL ES 3.00", "bezpieczny układ bloku", `layout(std140) uniform Lights {
  vec4 uLightPosition[8];  // xyz + zasięg
  vec4 uLightColor[8];     // rgb + intensywność
  vec4 uLightParams;       // count, ambient, exposure, unused
};`),
            h("Funkcje UBO"),
            api("WebGL2RenderingContext.getUniformBlockIndex()", "gl.getUniformBlockIndex(program, name) → GLuint", "Zwraca indeks bloku uniformów w programie. Nazwa musi odpowiadać deklaracji w shaderze. INVALID_INDEX oznacza, że blok nie istnieje lub został usunięty. Indeks jest lokalny dla programu — nie jest to binding point."),
            api("WebGL2RenderingContext.uniformBlockBinding()", "gl.uniformBlockBinding(program, blockIndex, bindingPoint)", "Przypisuje blokowi programu punkt bindingowy. Wiele programów może używać tego samego punktu, dzięki czemu jeden bufor obsługuje różne shadery. Binding point to liczba z zakresu 0…MAX_UNIFORM_BUFFER_BINDINGS-1."),
            api("WebGL2RenderingContext.bindBufferBase()", "gl.bindBufferBase(gl.UNIFORM_BUFFER, index, buffer)", "Podłącza bufor do punktu bindingowego. Od tego momentu draw calle korzystające z tego punktu czytają dane z bufora. bindBufferRange pozwala dodatkowo wskazać offset i rozmiar — przydatne, gdy wiele bloków dzieli jeden duży bufor."),
            api("WebGL2RenderingContext.getActiveUniformBlockParameter()", "gl.getActiveUniformBlockParameter(program, index, pname)", "Odczytuje informacje o bloku: UNIFORM_BLOCK_DATA_SIZE, UNIFORM_BLOCK_ACTIVE_UNIFORMS, UNIFORM_BLOCK_BINDING. Pozwala sprawdzić rzeczywisty rozmiar po paddingu std140. Warto logować go w diagnostyce."),
            note("UBO a uniformy klasyczne", "Nie mieszaj ich bez potrzeby. Jeśli masz jeden obiekt i kilka macierzy, klasyczne uniformy są prostsze. UBO wygrywa przy wielu draw callach z tym samym zestawem danych i przy dużych tablicach."),
            warn("Nie zakładaj, że rozmiar bloku równa się sumie pól. std140 dodaje padding, a sterownik może dodać własne wyrównanie. Sprawdź UNIFORM_BLOCK_DATA_SIZE i alokuj bufor z zapasem. Za mały bufor to cichy błąd."),
            exercise("Wspólny blok", "Poza platformą przenieś macierz view-projection i światła do UBO. Narysuj wiele obiektów z różnymi model matrix, ale tym samym blokiem Scene. Zmień światło jednym bufferSubData i sprawdź, czy wszystkie obiekty reagują.", "Blok ma poprawny rozmiar", "Jedna aktualizacja wpływa na wszystkie obiekty", "Nie ma błędów INVALID_OPERATION")
          ]),
          l("g10-02", "Tekstury array i 3D", 60, 70, "Warstwy zamiast atlasu, wolumeny i próbkowanie bez bleedingu.", [
            lead("TEXTURE_2D_ARRAY to stos tekstur tego samego rozmiaru. TEXTURE_3D to wolumen. Oba pozwalają próbkować trzecią współrzędną i eliminują problemy atlasu."),
            p("W atlasie musisz pilnować UV i paddingu. W teksturze array wybierasz warstwę indeksem całkowitym — filtr nie miesza sąsiednich warstw. To idealne dla terenu, dekli, wariantów materiałów i kanałów. Wymaga texStorage3D z depth równym liczbie warstw oraz shadera z sampler2DArray."),
            code("JavaScript", "alokacja i upload warstw", `const layers = 4;
const size = 256;

const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, size, size, layers);

for (let layer = 0; layer < layers; layer++) {
  gl.texSubImage3D(
    gl.TEXTURE_2D_ARRAY,
    0,
    0, 0, layer,
    size, size, 1,
    gl.RGBA, gl.UNSIGNED_BYTE,
    images[layer]
  );
}

gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);`),
            code("GLSL ES 3.00", "próbkowanie warstwy", `#version 300 es
precision highp float;

uniform sampler2DArray uLayers;

in vec3 vUvLayer;
out vec4 outColor;

void main() {
  outColor = texture(uLayers, vUvLayer);
}`),
            h("Tekstura 3D"),
            p("Tekstura 3D ma trzy wymiary i jest próbkowana przez sampler3D. Sprawdza się dla wolumenów (dym, chmury, skan CT), szumów i tablic danych. Pamięć rośnie sześciennie — 256³ RGBA8 to 64 MB. Używaj mniejszych rozmiarów i formatów jednokanałowych, jeśli to możliwe."),
            code("GLSL ES 3.00", "gęstość wolumenu", `uniform sampler3D uVolume;
in vec3 vVolumeUv;
out vec4 outColor;

void main() {
  float density = texture(uVolume, vVolumeUv).r;
  outColor = vec4(vec3(density), density);
}`),
            h("Funkcje tekstur array i 3D"),
            api("WebGL2RenderingContext.texStorage3D()", "gl.texStorage3D(target, levels, internalFormat, width, height, depth)", "Alokuje niezmienny magazyn dla TEXTURE_3D lub TEXTURE_2D_ARRAY. Dla array depth to liczba warstw, dla 3D — przekrojów. Wszystkie warstwy mają ten sam format i wymiary, co upraszcza zarządzanie."),
            api("WebGL2RenderingContext.texSubImage3D()", "gl.texSubImage3D(target, level, x, y, z, w, h, d, format, type, pixels)", "Wgrywa prostopadłościan danych do tekstury 3D lub array. Dla pojedynczej warstwy ustaw d = 1 i z = indeks warstwy. Pamiętaj o UNPACK_ALIGNMENT i flipY."),
            api("texelFetch() — 3D/array", "texelFetch(sampler, ivec3 coord, int lod) → vec4", "Odczytuje dokładny texel z tekstury 3D lub array. Dla array coord.z to warstwa. Bez filtrowania i normalizacji — idealne do danych, masek i identyfikatorów."),
            api("textureSize() — array", "textureSize(sampler, level) → ivec3", "Zwraca wymiary x, y i liczbę warstw. Przydaje się w shaderach, które muszą znać rozmiar danych bez dodatkowych uniformów. W WebGL1 niedostępne."),
            note("Array a atlas", "Atlas jest tańszy pamięciowo, bo pozwala upakować różne rozmiary. Array jest prostszy i bezpieczniejszy, ale wymaga jednakowego rozmiaru warstw. Wybór zależy od tego, czy ważniejsza jest elastyczność, czy przewidywalność filtrowania."),
            warn("Nie używaj REPEAT w trzecim wymiarze tekstury array bez zrozumienia konsekwencji. Warstwy nie powinny się mieszać; dla array ustaw filtr warstwy na NEAREST albo używaj indeksu całkowitego. W praktyce shader i tak wybiera warstwę, a nie interpoluje."),
            exercise("Array zamiast atlasu", "Poza platformą przenieś cztery tekstury z atlasu do TEXTURE_2D_ARRAY i narysuj cztery obiekty z różnymi warstwami. Porównaj jakość krawędzi i liczbę uniformów.", "Warstwy nie mieszają się", "Kod jest krótszy niż atlas", "Filtry działają poprawnie")
          ])
        ]
      },
      {
        title: "GPU pisze dane",
        lessons: [
          l("g10-03", "Transform feedback", 70, 80, "Zapis wyjścia vertex shadera do bufora i cząstki bez CPU.", [
            lead("Transform feedback pozwala zapisać wynik vertex shadera z powrotem do bufora. To najprostszy sposób na obliczenia na GPU w WebGL2 bez compute shaderów."),
            p("Zamiast rasteryzować, GPU uruchamia vertex shader dla zadanego zakresu i zapisuje wybrane varyingi do bufora. Włączasz RASTERIZER_DISCARD, bindujesz bufor transform feedback i wywołujesz beginTransformFeedback, draw, endTransformFeedback. Potem możesz użyć bufora jako źródła wierzchołków w następnym przebiegu albo odczytać go przez getBufferSubData."),
            code("GLSL ES 3.00", "vertex shader aktualizujący cząstki", `#version 300 es

in vec3 aPosition;
in vec3 aVelocity;
in float aLife;

uniform float uDelta;

out vec3 vPosition;
out vec3 vVelocity;
out float vLife;

void main() {
  vVelocity = aVelocity + vec3(0.0, -9.81, 0.0) * uDelta;
  vPosition = aPosition + vVelocity * uDelta;
  vLife = aLife - uDelta;

  gl_Position = vec4(vPosition, 1.0);
  gl_PointSize = 2.0;
}`),
            code("JavaScript", "przebieg transform feedback", `const tf = gl.createTransformFeedback();
gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf);

gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, positionBuffer);
gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, velocityBuffer);
gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 2, lifeBuffer);

gl.enable(gl.RASTERIZER_DISCARD);
gl.beginTransformFeedback(gl.POINTS);
gl.drawArrays(gl.POINTS, 0, particleCount);
gl.endTransformFeedback();
gl.disable(gl.RASTERIZER_DISCARD);

gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);`),
            h("Varyings i kolejność"),
            p("Przed linkowaniem musisz zadeklarować, które wyjścia mają trafić do buforów: gl.transformFeedbackVaryings(program, [\"vPosition\", \"vVelocity\", \"vLife\"], gl.INTERLEAVED_ATTRIBS) albo SEPARATE_ATTRIBS. Kolejność w tablicy odpowiada indeksom bindingów. Jeśli jej nie ustawisz, transform feedback nie zapisze nic."),
            code("JavaScript", "deklaracja wyjść przed linkowaniem", `gl.transformFeedbackVaryings(
  program,
  ["vPosition", "vVelocity", "vLife"],
  gl.SEPARATE_ATTRIBS
);
gl.linkProgram(program);`),
            h("Funkcje transform feedback"),
            api("WebGL2RenderingContext.transformFeedbackVaryings()", "gl.transformFeedbackVaryings(program, varyings, bufferMode)", "Określa, które out z vertex shadera trafiają do buforów. Musi być wywołane przed linkProgram. bufferMode to INTERLEAVED_ATTRIBS (wszystko do jednego bufora) lub SEPARATE_ATTRIBS (osobny bufor na każde wyjście)."),
            api("WebGL2RenderingContext.beginTransformFeedback()", "gl.beginTransformFeedback(primitiveMode)", "Rozpoczyna zapis. primitiveMode musi być zgodny z trybem draw calla: POINTS, LINES lub TRIANGLES. Nie można rozpocząć w trakcie innego transform feedbacku. Pamiętaj o RASTERIZER_DISCARD, jeśli nie chcesz rysować."),
            api("WebGL2RenderingContext.bindBufferBase() — TF", "gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, index, buffer)", "Podłącza bufor do slotu transform feedback. Liczba slotów zależy od MAX_TRANSFORM_FEEDBACK_SEPARATE_ATTRIBS. Bufor musi być duży enough dla wszystkich zapisanych wierzchołków; przekroczenie kończy się błędem."),
            api("WebGL2RenderingContext.getBufferSubData()", "gl.getBufferSubData(target, srcByteOffset, dstBuffer)", "Odczytuje dane z bufora GPU do tablicy po stronie CPU. Przydatne do debugowania transform feedback i odczytu wyników. Powoduje synchronizację — nie wywołuj co klatkę w gorącej pętli."),
            note("Transform feedback a compute", "WebGL2 nie ma compute shaderów. Transform feedback to najbliższy odpowiednik dla cząstek, skinningu i prostych symulacji. Jest ograniczony do vertex shadera i nie ma swobodnego dostępu do pamięci, ale wystarcza w wielu przypadkach."),
            warn("Nie czytaj bufora, do którego właśnie piszesz w tym samym przebiegu. Sprzężenie zwrotne jest zabronione. Używaj dwóch buforów i podmieniaj je (ping-pong), tak jak w post-processingu."),
            exercise("Cząstki na GPU", "Poza platformą zaimplementuj 1000 cząstek aktualizowanych przez transform feedback. Po każdej klatce podmieniaj bufory wejścia i wyjścia. Sprawdź, czy CPU nie aktualizuje pozycji i czy cząstki reagują na grawitację.", "Transform feedback zapisuje pozycje", "Bufory są podwójne", "CPU nie liczy fizyki")
          ]),
          l("g10-04", "MRT, tekstury głębi i blit", 70, 75, "Wiele celów koloru i kopiowanie między framebufferami.", [
            lead("WebGL2 pozwala pisać do kilku tekstur koloru w jednym przebiegu. To fundament deferred shadingu, G-buffera i efektów, które potrzebują normalnych oraz głębi."),
            p("W shaderze deklarujesz kilka out vec4 z layout(location = N). Framebuffer podłącza tekstury do COLOR_ATTACHMENT0…N, a drawBuffers wskazuje, do których z nich wolno pisać. Wszystkie załączniki muszą mieć ten sam rozmiar. Liczbę celów ogranicza MAX_DRAW_BUFFERS (minimum 4 w WebGL2)."),
            code("GLSL ES 3.00", "G-buffer: kolor, normalna, pozycja", `#version 300 es
precision highp float;

layout(location = 0) out vec4 gAlbedo;
layout(location = 1) out vec4 gNormal;
layout(location = 2) out vec4 gPosition;

in vec3 vWorldPosition;
in vec3 vNormal;
in vec2 vUv;

uniform sampler2D uAlbedo;

void main() {
  gAlbedo = texture(uAlbedo, vUv);
  gNormal = vec4(normalize(vNormal) * 0.5 + 0.5, 1.0);
  gPosition = vec4(vWorldPosition, 1.0);
}`),
            code("JavaScript", "framebuffer z trzema celami", `const fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

const targets = [albedoTexture, normalTexture, positionTexture];
targets.forEach((texture, i) => {
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0 + i,
    gl.TEXTURE_2D,
    texture,
    0
  );
});

gl.drawBuffers([
  gl.COLOR_ATTACHMENT0,
  gl.COLOR_ATTACHMENT1,
  gl.COLOR_ATTACHMENT2
]);

if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
  throw new Error("G-buffer niekompletny");
}`),
            h("Odczyt i blit"),
            p("readPixels czyta z aktywnego framebuffera do tablicy. Jest wolny i wymusza synchronizację. blitFramebuffer kopiuje prostokąt między framebufferami, także z rozdzielczością inną niż źródło — przydaje się do downsample'u i kopiowania głębi. copyTexSubImage2D kopiuje z framebuffera do tekstury bez tworzenia nowego celu."),
            code("JavaScript", "blit z celu offscreen na ekran", `gl.bindFramebuffer(gl.READ_FRAMEBUFFER, gBufferFbo);
gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);

gl.blitFramebuffer(
  0, 0, width, height,
  0, 0, canvas.width, canvas.height,
  gl.COLOR_BUFFER_BIT,
  gl.NEAREST
);

gl.bindFramebuffer(gl.FRAMEBUFFER, null);`),
            h("Funkcje MRT i odczytu"),
            api("WebGL2RenderingContext.drawBuffers()", "gl.drawBuffers([gl.COLOR_ATTACHMENT0, ...])", "Wskazuje, do których załączników koloru trafia shader. Domyślnie tylko COLOR_ATTACHMENT0. Jeśli shader ma więcej out, a drawBuffers ich nie wymienia, zapis do nich jest odrzucany. Dla framebuffera bez koloru użyj [gl.NONE]."),
            api("WebGL2RenderingContext.readPixels()", "gl.readPixels(x, y, width, height, format, type, pixels)", "Czyta piksele z aktualnego framebuffera do tablicy. Wymaga poprawnego READ_BUFFER. Jest synchroniczne i wolne — używaj do zrzutów, testów i podglądu, nie do logiki co klatkę."),
            api("WebGL2RenderingContext.blitFramebuffer()", "gl.blitFramebuffer(srcX0, srcY0, srcX1, srcY1, dstX0, dstY0, dstX1, dstY1, mask, filter)", "Kopiuje prostokąt między framebufferami. mask to COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT lub STENCIL_BUFFER_BIT. filter NEAREST lub LINEAR (LINEAR tylko dla koloru). Wymaga kompletnych framebufferów i zgodnych formatów."),
            api("WebGL2RenderingContext.framebufferTextureLayer()", "gl.framebufferTextureLayer(target, attachment, texture, level, layer)", "Podłącza pojedynczą warstwę tekstury array lub 3D jako załącznik. Umożliwia renderowanie do wybranej warstwy bez kopiowania. Przydatne w atlasach render targetów i G-bufferach array."),
            note("Deferred czy forward", "G-buffer pozwala oświetlać wiele świateł w jednym przebiegu ekranowym, ale zużywa dużo pamięci i pasma. Forward+ z klastrami świateł bywa lepszy na mobile. Wybór zależy od scen, nie od mody."),
            warn("MRT wymaga spójnych formatów i rozmiarów. Jeśli jedna tekstura jest RGBA8, a inna RGBA16F, framebuffer może być niekompletny. Sprawdzaj status i liczbę aktywnych celów przed każdym przebiegiem."),
            exercise("Mini G-buffer", "Poza platformą zbuduj framebuffer z albedo, normalną i głębią. Wyrenderuj scenę, a następnie w drugim przebiegu odtwórz oświetlenie z G-buffera. Sprawdź, czy normalne są poprawne i czy głębia pozwala odtworzyć pozycję.", "Framebuffer ma trzy kompletne cele", "Oświetlenie nie zależy od kolejności obiektów", "Głębia jest poprawnie odczytywana")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: WebGL2",
      questions: [
        {
          q: "Ile bajtów zajmuje vec3 w bloku std140?",
          options: ["12", "8", "16", "4"],
          answer: 2,
          explain: "W std140 vec3 jest wyrównany do 16 bajtów i zajmuje tyle samo co vec4. To częste źródło błędów w rozmiarze UBO."
        },
        {
          q: "Co robi transformFeedbackVaryings?",
          options: ["Zmienia varyingi w fragment shaderze", "Wybiera wyjścia vertex shadera zapisywane do buforów", "Tworzy VAO", "Ustawia viewport"],
          answer: 1,
          explain: "Funkcja deklaruje, które out z vertex shadera trafią do transform feedback, i musi być wywołana przed linkowaniem."
        },
        {
          q: "Jaka jest zaleta TEXTURE_2D_ARRAY nad atlasem?",
          options: ["Mniejsze zużycie pamięci", "Brak bleedingu między warstwami i prostsze UV", "Działa w WebGL1", "Nie wymaga shaderów"],
          answer: 1,
          explain: "Warstwy są rozdzielone, więc filtr nie miesza sąsiednich obrazów. Atlas nadal wygrywa elastycznością rozmiarów."
        },
        {
          q: "Do czego służy drawBuffers?",
          options: ["Do rysowania wielu siatek", "Do wskazania aktywnych celów koloru w MRT", "Do zmiany programu", "Do kopiowania tekstur"],
          answer: 1,
          explain: "drawBuffers określa, do których COLOR_ATTACHMENT shader może pisać w danym framebufferze."
        }
      ]
    }
  });
})();
