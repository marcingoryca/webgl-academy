/* TRIAD — kurs 08: Instancing i wydajność */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "instancing",
    title: "Instancing i wydajność",
    subtitle: "Tysiące obiektów bez tysiąca draw calli: dzielone atrybuty, batchowanie i culling.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#0d9488", "#7c3aed"],
    motif: "instancing",
    icon: "grid",
    description: "Kurs o skali. Nauczysz się rysować wiele instancji jednym wywołaniem, łączyć geometrię w batche, odrzucać obiekty poza frustumem i czytać dane wierzchołków z tekstury.",
    outcomes: [
      "Konfigurujesz atrybuty per instancja i używasz draw*Instanced.",
      "Projektujesz batchowanie po materiale i siatce.",
      "Implementujesz frustum culling na sferach."
    ],
    modules: [
      {
        title: "Wiele kopii",
        lessons: [
          l("g8-01", "Instancing: jeden draw, tysiące obiektów", 60, 75, "vertexAttribDivisor, macierze instancji i wariant WebGL1.", [
            lead("Instancing pozwala narysować tę samą siatkę wiele razy jednym draw callem, zmieniając dane per instancja. To podstawowa technika dla trawy, lasów, kafelków i cząstek."),
            p("W WebGL2 masz drawArraysInstanced i drawElementsInstanced oraz vertexAttribDivisor. Atrybut z dzielnikiem 1 zmienia się raz na instancję, a nie raz na wierzchołek. Macierz 4×4 zajmuje cztery atrybuty vec4 — każdy z dzielnikiem 1. W WebGL1 te funkcje są dostępne przez rozszerzenie ANGLE_instanced_arrays i mają sufiks ANGLE."),
            p("Instancja nie musi być identyczna. Możesz przekazać macierz modelu, kolor, indeks tekstury i parametry animacji. Uważaj na limit atrybutów: macierz 4×4 zużywa cztery sloty, więc przy MAX_VERTEX_ATTRIBS = 16 nie zmieścisz wielu dodatkowych danych. W WebGL2 lepszym rozwiązaniem bywa UBO z tablicą instancji albo tekstura danych."),
            code("GLSL ES 3.00", "atrybuty instancji", `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in mat4 aInstanceMatrix;
in vec4 aInstanceColor;

uniform mat4 uViewProjection;

out vec3 vNormal;
out vec4 vColor;

void main() {
  vec4 world = aInstanceMatrix * vec4(aPosition, 1.0);
  vNormal = mat3(aInstanceMatrix) * aNormal;
  vColor = aInstanceColor;
  gl_Position = uViewProjection * world;
}`),
            code("JavaScript", "konfiguracja macierzy per instancja", `const instanceCount = 5000;
const matrices = new Float32Array(instanceCount * 16);
const colors = new Float32Array(instanceCount * 4);

// ... wypełnij macierze i kolory

const matrixBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, matrixBuffer);
gl.bufferData(gl.ARRAY_BUFFER, matrices, gl.STATIC_DRAW);

const baseLoc = gl.getAttribLocation(program, "aInstanceMatrix");
for (let i = 0; i < 4; i++) {
  gl.enableVertexAttribArray(baseLoc + i);
  gl.vertexAttribPointer(
    baseLoc + i, 4, gl.FLOAT, false, 64, i * 16
  );
  gl.vertexAttribDivisor(baseLoc + i, 1);
}

gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, instanceCount);`),
            h("Wariant WebGL1"),
            code("JavaScript", "instancing przez rozszerzenie", `const inst = gl.getExtension("ANGLE_instanced_arrays");
if (!inst) throw new Error("Brak ANGLE_instanced_arrays");

inst.vertexAttribDivisorANGLE(location, 1);
inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 36, count);
inst.drawElementsInstancedANGLE(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0, count);`),
            h("Funkcje instancjonowania"),
            api("WebGL2RenderingContext.drawArraysInstanced()", "gl.drawArraysInstanced(mode, first, count, instanceCount)", "Rysuje count wierzchołków dla instanceCount instancji. Każda instancja może mieć inne atrybuty z dzielnikiem. To jedno polecenie, więc koszt CPU nie rośnie liniowo z liczbą obiektów — rośnie za to praca GPU i fill rate."),
            api("WebGL2RenderingContext.vertexAttribDivisor()", "gl.vertexAttribDivisor(index, divisor)", "Ustawia, co ile instancji zmienia się atrybut. 0 — per wierzchołek, 1 — per instancja, 2 — co dwie instancje. Dzielnik jest zapisany w VAO. Po użyciu przywróć 0, jeśli ten sam VAO ma służyć do zwykłego rysowania."),
            api("WebGLRenderingContext.drawElementsInstanced()", "gl.drawElementsInstanced(mode, count, type, offset, instanceCount)", "Indeksowany wariant instancjonowania. W WebGL1 dostępny przez ANGLE_instanced_arrays z sufiksem ANGLE. Indeksy są wspólne dla wszystkich instancji, więc geometria musi być identyczna."),
            api("ANGLE_instanced_arrays", "gl.getExtension(\"ANGLE_instanced_arrays\")", "Rozszerzenie WebGL1 dodające instancing. Jest szeroko wspierane, ale nadal sprawdzaj null. W WebGL2 nie jest potrzebne — funkcje są w rdzeniu i nie mają sufiksu."),
            note("Instancing nie zawsze wygrywa", "Jeśli obiekty mają różne siatki lub materiały, instancing nie pomoże. Przy bardzo małej liczbie instancji narzut konfiguracji może przewyższyć zysk. Mierz draw calle i czas GPU, zanim uznasz, że to wąskie gardło."),
            warn("Atrybuty instancji muszą być włączone i mieć divisor ustawiony przed draw callem. Jeśli zapomnisz, wszystkie instancje dostaną dane pierwszego wierzchołka lub zerowy wektor — obraz będzie wyglądał jak jeden obiekt albo zniknie."),
            exercise("Las instancji", "Poza platformą narysuj 2000 prostych pni i koron drzew jednym draw callem. Przekaż macierz i kolor per instancja, a następnie sprawdź w profilerze liczbę draw calli i czas GPU.", "Liczba draw calli nie rośnie z instancjami", "Każde drzewo ma inną pozycję i kolor", "Dzielniki są zapisane w VAO")
          ]),
          l("g8-02", "Batchowanie i sortowanie materiałów", 60, 70, "Łączenie geometrii, grupowanie stanu i granice opłacalności.", [
            lead("Batchowanie to zamiana wielu małych draw calli na kilka większych. Nie polega na rysowaniu „wszystkiego naraz”, ale na grupowaniu tego, co dzieli stan."),
            p("Sterownik i tak przetwarza każdy draw call, a JavaScript ma koszt przygotowania uniformów i bindingów. Batchowanie statycznej geometrii polega na skopiowaniu jej do jednego VBO i indeksów z offsetami. Dla obiektów ruchomych lepszy jest instancing albo dynamiczne bufory. Kluczowe jest grupowanie po programie, materiale i teksturach — zmiana tekstury to często najdroższa część stanu."),
            code("JavaScript", "proste łączenie siatek w jeden batch", `function mergeMeshes(meshes) {
  let vertexCount = 0;
  let indexCount = 0;

  meshes.forEach((m) => {
    vertexCount += m.vertices.length;
    indexCount += m.indices.length;
  });

  const vertices = new Float32Array(vertexCount);
  const indices = new Uint32Array(indexCount);
  let vo = 0;
  let io = 0;
  let vertexOffset = 0;

  meshes.forEach((m) => {
    vertices.set(m.vertices, vo);
    for (let i = 0; i < m.indices.length; i++) {
      indices[io++] = m.indices[i] + vertexOffset;
    }
    vo += m.vertices.length;
    vertexOffset += m.vertices.length / m.strideFloats;
  });

  return { vertices, indices };
}`),
            h("Grupowanie po stanie"),
            p("Dobry renderer buduje listę draw calli i sortuje ją po kluczu: program → tekstury → VAO → stan. Następnie scala sąsiednie wywołania, jeśli się da. To nie jest mikromanagement — przy tysiącach obiektów każda zmiana programu i tekstury to potencjalna synchronizacja."),
            table(["Poziom grupowania", "Zysk", "Koszt"], [
              ["Statyczna geometria", "Duży", "Brak elastyczności, większy VBO."],
              ["Instancing", "Duży", "Wymaga identycznej siatki."],
              ["Sortowanie po materiale", "Średni", "Koszt sortowania na CPU."],
              ["UBO z transformacjami", "Średni", "Wymaga WebGL2 i layoutu std140."],
              ["Merge wszystkiego", "Pozorny", "Utrata cullingu i elastyczności."]
            ]),
            h("Funkcje batchowania"),
            api("WebGLRenderingContext.bufferData() — duże batche", "gl.bufferData(gl.ARRAY_BUFFER, mergedVertices, gl.STATIC_DRAW)", "Wgranie połączonej geometrii to jeden upload. Pamiętaj o limicie pamięci i o tym, że jeden wielki VBO utrudnia frustum culling — tracisz możliwość odrzucenia niewidocznej części. Dziel batch na kawałki przestrzenne."),
            api("WebGL2RenderingContext.drawElements() — offset", "gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, byteOffset)", "Pozwala rysować fragment wspólnego bufora indeksów. Dzięki temu możesz trzymać wiele siatek w jednym VBO i wywoływać je osobno, zachowując culling. Offset jest w bajtach."),
            api("WebGL2RenderingContext.uniformBlockBinding()", "gl.uniformBlockBinding(program, blockIndex, bindingPoint)", "Wiąże blok uniformów z punktem bindingowym. UBO pozwala aktualizować dane wspólne dla wielu draw calli jednym bufferSubData, zamiast setek uniform* — to duży zysk przy batchowaniu."),
            note("Batchowanie a przezroczystość", "Łączenie przezroczystych obiektów w jeden batch utrudnia sortowanie. Najczęściej batchuje się nieprzezroczyste, a przezroczyste sortuje per obiekt. Nie wszystko da się połączyć bez utraty poprawności."),
            warn("Nie łącz geometrii o różnych materiałach w jeden draw call, jeśli shader nie obsługuje wielu tekstur. Zysk z mniejszej liczby draw calli zniknie, gdy shader zacznie wykonywać ciężkie rozgałęzienia i próbkować nieużywane tekstury."),
            exercise("Ile draw calli?", "Poza platformą wygeneruj 500 identycznych sześcianów. Najpierw narysuj je osobno, potem przez instancing, a na końcu połącz w jeden statyczny batch. Zmierz liczbę draw calli i czas klatki w trzech wariantach.", "Potrafisz zmierzyć draw calle", "Rozumiesz, kiedy batch traci culling", "Instancing wygrywa dla identycznej siatki")
          ])
        ]
      },
      {
        title: "Odrzucanie i dane",
        lessons: [
          l("g8-03", "Frustum culling na sferach", 65, 70, "Wyciąganie płaszczyzn z macierzy i szybki test widoczności.", [
            lead("Nie ma sensu wysyłać do GPU obiektów, których kamera nie widzi. Frustum culling robi to na CPU, zanim powstaną draw calle."),
            p("Frustum to bryła widzenia: sześć płaszczyzn (lewa, prawa, dolna, górna, bliska, daleka). Płaszczyzny można wyciągnąć z macierzy view-projection. Dla każdego obiektu liczysz sferę otaczającą i sprawdzasz, czy leży po niewidocznej stronie którejkolwiek płaszczyzny. Jeśli tak — odrzucasz. Test jest tani i konserwatywny: może zostawić obiekt, który i tak nie jest widoczny, ale nie może odrzucić widocznego."),
            code("JavaScript", "płaszczyzny z macierzy view-projection (column-major)", `function extractPlanes(m, out) {
  // m: Float32Array(16), column-major
  const p = out || [];

  // lewa, prawa, dolna, górna, bliska, daleka
  p[0] = [m[3] + m[0], m[7] + m[4], m[11] + m[8], m[15] + m[12]];
  p[1] = [m[3] - m[0], m[7] - m[4], m[11] - m[8], m[15] - m[12]];
  p[2] = [m[3] + m[1], m[7] + m[5], m[11] + m[9], m[15] + m[13]];
  p[3] = [m[3] - m[1], m[7] - m[5], m[11] - m[9], m[15] - m[13]];
  p[4] = [m[3] + m[2], m[7] + m[6], m[11] + m[10], m[15] + m[14]];
  p[5] = [m[3] - m[2], m[7] - m[6], m[11] - m[10], m[15] - m[14]];

  for (let i = 0; i < 6; i++) {
    const len = Math.hypot(p[i][0], p[i][1], p[i][2]);
    p[i][0] /= len; p[i][1] /= len; p[i][2] /= len; p[i][3] /= len;
  }

  return p;
}

function sphereVisible(planes, center, radius) {
  for (let i = 0; i < 6; i++) {
    const pl = planes[i];
    const dist = pl[0] * center[0] + pl[1] * center[1] + pl[2] * center[2] + pl[3];
    if (dist < -radius) return false;
  }
  return true;
}`),
            h("Koszt i pułapki"),
            p("Test sfery jest tani, ale przy dziesiątkach tysięcy obiektów liczy się każda operacja. Stosuj hierarchię: najpierw odrzuć całe grupy (np. kafle terenu), potem pojedyncze obiekty. Sfery powinny być dobrze dopasowane — zbyt duża sfera nie odrzuci niczego, zbyt mała spowoduje znikające obiekty na krawędzi ekranu."),
            h("Funkcje cullingu"),
            api("frustum planes", "plane = [a, b, c, d]", "Płaszczyzna w postaci ax + by + cz + d = 0. Wartość dodatnia oznacza stronę, w którą wskazuje normalna. Frustum leży po dodatniej stronie każdej płaszczyzny, więc środek sfery po stronie ujemnej o odległości większej niż promień jest poza widokiem."),
            api("WebGL2RenderingContext.drawElementsInstanced() — z cullingiem", "gl.drawElementsInstanced(..., visibleCount)", "Culling na CPU zwykle buduje listę widocznych instancji i rysuje tylko ich podzbiór. W WebGL2 nie ma indirect draw, więc nie można odfiltrować instancji na GPU bez transform feedback lub tekstury pośredniej."),
            api("mat4.multiply() — viewProjection", "mat4.multiply(out, projection, view)", "Frustum liczysz z macierzy view-projection, a nie z samej projekcji. Kolejność mnożenia musi być projection * view. Po zmianie kamery lub projekcji przelicz płaszczyzny — nie rób tego co klatkę, jeśli kamera się nie rusza."),
            note("Culling to nie tylko frustum", "Okluzja, distance culling i LOD też zmniejszają pracę. Frustum jest najprostszy i najbardziej przewidywalny. Zacznij od niego, mierz, a dopiero potem dodawaj bardziej złożone techniki."),
            warn("Nie odrzucaj obiektów na podstawie środka bez promienia. Obiekt, którego środek jest poza ekranem, może wciąż mieć widoczne fragmenty. Sfera otaczająca musi obejmować całą geometrię, łącznie z animacją i skinningiem."),
            exercise("Policz widoczne", "Poza platformą zbuduj scenę z 1000 sfer i kamerą orbit. Zaimplementuj frustum culling i wyświetl liczbę widocznych obiektów. Sprawdź, czy przy obrocie kamery liczba zmienia się płynnie i nie ma „mignięć” na krawędziach.", "Płaszczyzny są znormalizowane", "Sfera na krawędzi nie znika", "Liczba draw calli spada")
          ]),
          l("g8-04", "Vertex pulling i layouty danych", 65, 70, "Kiedy czytać wierzchołki z tekstury i jak ułożyć dane pod GPU.", [
            lead("Vertex pulling to odczyt danych wierzchołka z tekstury za pomocą texelFetch, zamiast klasycznych atrybutów. Daje elastyczność, ale przenosi koszt do shadera."),
            p("W WebGL2 możesz trzymać pozycje, normalne i UV w teksturze (np. RGBA32F) i pobierać je po indeksie. To przydatne, gdy dane są generowane na GPU, gdy potrzebujesz niestandardowego layoutu albo gdy chcesz obejść limit atrybutów. Klasyczny pipeline z VBO jest jednak zwykle szybszy, bo sprzęt ma dedykowane ścieżki pobierania wierzchołków."),
            code("GLSL ES 3.00", "vertex pulling z tekstury danych", `#version 300 es
precision highp float;

uniform sampler2D uVertexData; // RGBA32F: position.xyz + pad
uniform int uVertexWidth;

in float aVertexId;

void main() {
  int id = int(aVertexId);
  ivec2 coord = ivec2(id % uVertexWidth, id / uVertexWidth);
  vec3 position = texelFetch(uVertexData, coord, 0).xyz;
  gl_Position = vec4(position, 1.0);
}`),
            h("Interleaved czy separate"),
            table(["Layout", "Zalety", "Wady"], [
              ["Interleaved", "Jedno pobranie cache, mniej buforów", "Zmiana jednego atrybutu wymaga przepisania całego wierzchołka."],
              ["Separate (SoA)", "Niezależne aktualizacje, dobre dla compute", "Więcej bindingów i strumieni."],
              ["Packed", "Mniejszy ruch pamięci", "Koszt rozpakowania w shaderze, alignment."],
              ["Vertex pulling", "Elastyczność, dane z GPU", "Brak dedykowanej ścieżki, więcej instrukcji."]
            ]),
            p("Niezależnie od layoutu dbaj o alignment i rozmiar wierzchołka. GPU lubi dane wyrównane do 4 bajtów, a przy dużych strukturach — do 16. Unikaj wierzchołka o rozmiarze niebędącym wielokrotnością 4, bo sterownik może dodać padding, którego nie przewidziałeś."),
            h("Funkcje pobierania"),
            api("texelFetch()", "texelFetch(sampler, ivec2 coord, int lod) → vec4", "Odczytuje dokładny texel bez filtrowania i normalizacji. W vertex shaderze WebGL2 jest dostępny dla tekstur 2D. Współrzędne całkowite muszą mieścić się w rozmiarze tekstury — poza zakresem wynik jest niezdefiniowany."),
            api("WebGL2RenderingContext.texStorage2D() — RGBA32F", "gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height)", "Tworzy teksturę float do danych wierzchołków. Wymaga EXT_color_buffer_float tylko do renderowania, nie do próbkowania. Pamiętaj o filtrze NEAREST — dane nie powinny być interpolowane."),
            api("gl_VertexID", "gl_VertexID (GLSL ES 3.00)", "Wbudowany identyfikator wierzchołka w draw callu. W WebGL2 dostępny w vertex shaderze, co pozwala zrezygnować z atrybutu indeksu przy vertex pullingu. Nie uwzględnia base vertex w drawElements — uważaj przy offsetach."),
            api("WebGL2RenderingContext.drawArrays() — bez atrybutów", "gl.drawArrays(gl.TRIANGLES, 0, vertexCount)", "Vertex pulling nadal wymaga draw calla. Draw call nie potrzebuje włączonych atrybutów pozycji, jeśli shader pobiera dane z tekstury. To czasem pozwala uprościć VAO, ale nie eliminuje narzutu draw calla."),
            note("Nie optymalizuj na ślepo", "Vertex pulling bywa modny, ale w typowym rendererze przegrywa z VBO. Sięgaj po niego, gdy masz konkretny powód: dane generowane na GPU, Morph targets, niestandardowe indeksowanie lub limit atrybutów."),
            warn("Tekstura danych musi mieć filtr NEAREST i odpowiedni format. Filtr liniowy zniszczy wartości, a format znormalizowany (UNORM) obetnie precyzję. Dla pozycji używaj float, dla indeksów integer."),
            exercise("Dwa layouty", "Poza platformą przygotuj tę samą siatkę w układzie interleaved i separate. Zmierz czas uploadu i liczbę wywołań bindBuffer podczas rysowania. Następnie zaimplementuj vertex pulling dla pozycji i porównaj czas klatki.", "Oba layouty dają ten sam obraz", "Potrafisz wskazać koszt bindingów", "Vertex pulling nie psuje precyzji")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: instancing i wydajność",
      questions: [
        {
          q: "Co robi vertexAttribDivisor(index, 1)?",
          options: ["Powtarza atrybut co wierzchołek", "Zmienia atrybut raz na instancję", "Wyłącza atrybut", "Ustawia filtr tekstury"],
          answer: 1,
          explain: "Dzielnik 1 oznacza, że kolejna wartość atrybutu jest pobierana dla każdej instancji, a nie dla każdego wierzchołka."
        },
        {
          q: "Kiedy instancing jest najlepszy?",
          options: ["Gdy każdy obiekt ma inną siatkę", "Gdy wiele obiektów dzieli tę samą siatkę", "Gdy scena ma jeden obiekt", "Gdy nie używamy shaderów"],
          answer: 1,
          explain: "Instancing rysuje tę samą geometrię wielokrotnie. Różne siatki wymagają osobnych draw calli lub batchowania."
        },
        {
          q: "Jak działa test sfery w frustum cullingu?",
          options: ["Sprawdza tylko środek", "Odrzuca, gdy środek jest dalej niż promień po niewidocznej stronie płaszczyzny", "Liczy wszystkie wierzchołki", "Używa bufora głębi"],
          answer: 1,
          explain: "Dla każdej płaszczyzny liczy odległość środka i porównuje z promieniem. Jeśli cała sfera jest poza, obiekt jest niewidoczny."
        },
        {
          q: "Dlaczego vertex pulling nie zawsze jest szybszy?",
          options: ["Bo WebGL go nie wspiera", "Bo omija dedykowaną ścieżkę pobierania wierzchołków", "Bo wymaga więcej tekstur", "Bo nie działa z indeksami"],
          answer: 1,
          explain: "Klasyczne atrybuty mają sprzętowe wsparcie. Vertex pulling przenosi pobieranie do shadera i dodaje instrukcje."
        }
      ]
    }
  });
})();
