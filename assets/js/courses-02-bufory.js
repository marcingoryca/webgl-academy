/* TRIAD — kurs 02: Bufory i atrybuty */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "bufory",
    title: "Bufory i atrybuty",
    subtitle: "Jak dane z JavaScriptu trafiają do vertex shadera — VBO, VAO, layout i indeksy.",
    level: "Podstawy",
    hours: 3,
    palette: ["#0f766e", "#38bdf8"],
    motif: "buffer",
    icon: "layers",
    description: "Bufory to pamięć GPU, a atrybuty to sposób jej czytania. Kurs tłumaczy różnicę między VBO i VAO, uczy projektować interleaved layout i pokazuje, kiedy indeksy zmniejszają ruch o połowę.",
    outcomes: [
      "Tworzysz i aktualizujesz bufory bez wycieków pamięci.",
      "Projektujesz layout wierzchołka i rozumiesz stride oraz offset.",
      "Używasz VAO oraz drawElements świadomie, z poprawnym typem indeksu."
    ],
    modules: [
      {
        title: "Pamięć wierzchołków",
        lessons: [
          l("g2-01", "VBO: bufor danych wierzchołków", 55, 60, "createBuffer, bufferData, usage i aktualizacje bez realokacji.", [
            lead("Vertex Buffer Object to surowy fragment pamięci GPU. Nie zna typów, atrybutów ani semantyki — jest tylko tablicą bajtów, którą opisujesz przy rysowaniu."),
            p("Bufor tworzysz przez createBuffer, a następnie bindujesz do celu. Target mówi, do czego bufor będzie używany: ARRAY_BUFFER dla danych wierzchołków, ELEMENT_ARRAY_BUFFER dla indeksów, a w WebGL2 także COPY_READ_BUFFER, PIXEL_PACK_BUFFER czy UNIFORM_BUFFER. Jeden bufor może w danym momencie być zbindowany tylko do jednego celu."),
            p("bufferData alokuje pamięć i opcjonalnie kopiuje dane. Rozmiar w bajtach wynika z rozmiaru tablicy typowanej: Float32Array o 6 elementach to 24 bajty. Po wywołaniu możesz odczytać rozmiar przez getBufferParameter. Jeśli później zmieniasz dane, bufferSubData podmienia fragment bez realokacji — pod warunkiem że nowe dane mieszczą się w istniejącym rozmiarze."),
            code("JavaScript", "interleaved VBO: pozycja i kolor w jednym buforze", `// x, y, r, g, b  — 5 floatów na wierzchołek = 20 bajtów
const data = new Float32Array([
  -0.7, -0.6,  1.0, 0.25, 0.2,
   0.7, -0.6,  0.2, 0.9, 0.5,
   0.0,  0.7,  0.2, 0.5, 1.0
]);

const vbo = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

// późniejsza aktualizacja fragmentu — bez zmiany rozmiaru
const offsetBytes = 5 * 4; // drugi wierzchołek
gl.bufferSubData(gl.ARRAY_BUFFER, offsetBytes, new Float32Array([0.6, -0.6, 1.0, 0.8, 0.1]));`),
            h("STATIC, DYNAMIC czy STREAM"),
            table(["Usage", "Kiedy używać", "Co robi sterownik"], [
              ["STATIC_DRAW", "Siatka, która się nie zmienia", "Optymalizuje pod jednorazowy upload i częste czytanie."],
              ["DYNAMIC_DRAW", "Dane zmieniane co klatkę lub co kilka klatek", "Preferuje pamięć dostępną dla CPU, może użyć shadow copy."],
              ["STREAM_DRAW", "Jednorazowe dane, często nadpisywane", "Wskazówka dla strumieniowania; w praktyce rzadko potrzebna."]
            ]),
            p("Usage to tylko wskazówka. Sterownik może ją zignorować, a rzeczywisty koszt zależy od wzorca dostępu. Aktualizacja całego bufora co klatkę przez bufferSubData bywa wolniejsza niż podwójne buforowanie i podmiana bindingu. Zmierz, zanim uznasz, że „DYNAMIC jest szybkie”."),
            h("Funkcje bufora"),
            api("WebGLRenderingContext.createBuffer()", "gl.createBuffer() → WebGLBuffer", "Tworzy nowy obiekt bufora i zwraca jego uchwyt. Nie alokuje jeszcze pamięci — robi to dopiero bufferData. Bufor trzeba usunąć przez deleteBuffer, gdy przestaje być potrzebny; usunięcie obiektu nie zwalnia pamięci natychmiast, jeśli GPU nadal go używa."),
            api("WebGLRenderingContext.bindBuffer()", "gl.bindBuffer(target, buffer)", "Wiąże bufor z celem w aktualnym kontekście. Dla ARRAY_BUFFER binding jest częścią globalnego stanu i zapisuje się w VAO razem z pointerami. Dla ELEMENT_ARRAY_BUFFER binding jest zapisywany w VAO, co jest częstym źródłem błędów przy przełączaniu siatek. null odłącza bufor."),
            api("WebGLRenderingContext.bufferData()", "gl.bufferData(target, sizeOrData, usage)", "Alokuje pamięć o rozmiarze wynikającym z tablicy lub liczby bajtów i kopiuje dane. Ponowne wywołanie na tym samym buforze realokuje magazyn i unieważnia wcześniejszą zawartość — nie jest to tania aktualizacja. Do podmiany fragmentu używaj bufferSubData."),
            api("WebGLRenderingContext.bufferSubData()", "gl.bufferSubData(target, offset, data)", "Kopiuje dane do istniejącego bufora od podanego offsetu w bajtach. Nie zmienia rozmiaru bufora; przekroczenie zakresu kończy się INVALID_VALUE. To dobre narzędzie do animacji pozycji, aktualizacji macierzy instancji czy podmiany jednego wierzchołka."),
            api("WebGLRenderingContext.getBufferParameter()", "gl.getBufferParameter(target, pname)", "Odczytuje parametr zbindowanego bufora, np. BUFFER_SIZE w bajtach lub BUFFER_USAGE. Przydaje się w diagnostyce i przy dynamicznych alokacjach, ale w pętli klatki może wymuszać synchronizację."),
            note("Bufory nie są typowane", "GPU widzi bajty. To vertexAttribPointer decyduje, czy czytać float, a getBufferParameter nie zna „typu” danych. Możesz w jednym buforze trzymać pozycje, kolory i indeksy, ale rzadko ma to sens — różne wzorce dostępu i alignment."),
            warn("Usuwanie bufora, do którego odwołuje się VAO, nie jest błędem automatycznie. Jeśli VAO nadal wskazuje usunięty bufor, draw call może rysować śmieci albo zgłosić INVALID_OPERATION. Usuwaj zasoby w odwrotnej kolejności do tworzenia."),
            exercise("Aktualizacja wierzchołka", "Poza platformą zbuduj trójkąt z interleaved VBO, a następnie animuj jeden wierzchołek przez bufferSubData co klatkę. Porównaj płynność z wersją, która co klatkę wywołuje bufferData z nową tablicą.", "Layout ma poprawny stride 20 B", "bufferSubData nie zmienia rozmiaru bufora", "Rozumiesz różnicę kosztu między realokacją a podmianą")
          ]),
          l("g2-02", "VAO: zapisany layout atrybutów", 50, 60, "Dlaczego konfiguracja atrybutów jest stanem i jak zamknąć ją w obiekcie.", [
            lead("Bez VAO każdy draw call wymaga ponownego bindowania buforów, włączania atrybutów i ustawiania pointerów. VAO pakuje całą tę konfigurację w jeden obiekt."),
            p("W WebGL1 konfiguracja atrybutów jest globalna. Gdy rysujesz dwie siatki o różnym layoucie, musisz przełączyć bufor i wywołać vertexAttribPointer przed każdym draw callem. VAO (Vertex Array Object) zapisuje komplet: które atrybuty są włączone, jakie bufory i offsety opisują, a także binding ELEMENT_ARRAY_BUFFER. Po powrocie do VAO wystarczy bindVertexArray."),
            p("WebGL2 ma VAO w rdzeniu: createVertexArray, bindVertexArray, deleteVertexArray. WebGL1 wymaga rozszerzenia OES_vertex_array_object i funkcji z sufiksem OES. W obu przypadkach semantyka jest ta sama, a domyślne VAO (null) istnieje zawsze i nie da się go usunąć."),
            code("JavaScript", "mesh jako VAO + VBO + liczba indeksów", `function createMesh(gl, vertices, indices) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  // layout: position vec3, normal vec3, uv vec2 = 8 floatów
  const stride = 8 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);

  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  return { vao, vbo, ibo, count: indices.length };
}

function drawMesh(gl, mesh) {
  gl.bindVertexArray(mesh.vao);
  gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  gl.bindVertexArray(null);
}`),
            h("Co dokładnie zapisuje VAO"),
            list(
              "Włączone i wyłączone atrybuty wraz z ich typem, rozmiarem, stride, offsetem i normalizacją.",
              "Binding ARRAY_BUFFER w momencie wywołania vertexAttribPointer — nie późniejszy.",
              "Binding ELEMENT_ARRAY_BUFFER, czyli bufor indeksów używany przez drawElements.",
              "Dzielnik instancjonowania (vertexAttribDivisor), jeśli został ustawiony."
            ),
            h("Funkcje VAO"),
            api("WebGL2RenderingContext.createVertexArray()", "gl.createVertexArray() → WebGLVertexArrayObject", "Tworzy nowy obiekt VAO. Sam obiekt jest pusty — konfiguracja pojawia się, gdy zbindowany VAO jest aktywny podczas enableVertexAttribArray, vertexAttribPointer i bindBuffer(ELEMENT_ARRAY_BUFFER). W WebGL1 odpowiednikiem jest ext.createVertexArrayOES()."),
            api("WebGL2RenderingContext.bindVertexArray()", "gl.bindVertexArray(vao | null)", "Ustawia aktywne VAO. Wszystkie operacje na atrybutach i ELEMENT_ARRAY_BUFFER trafiają do niego. null przywraca domyślne VAO. Bindowanie VAO nie zmienia aktywnego programu ani uniformów — to osobne części stanu."),
            api("WebGL2RenderingContext.deleteVertexArray()", "gl.deleteVertexArray(vao)", "Usuwa obiekt VAO. Nie usuwa automatycznie buforów, do których VAO się odwołuje — to osobne zasoby. Po usunięciu uchwyt staje się nieaktualny; dalsze użycie może dać INVALID_OPERATION."),
            api("OES_vertex_array_object", "const ext = gl.getExtension(\"OES_vertex_array_object\")", "Rozszerzenie WebGL1 dodające createVertexArrayOES, bindVertexArrayOES, deleteVertexArrayOES i isVertexArrayOES. Jeśli go brak, musisz konfigurować atrybuty ręcznie przed każdym draw callem albo użyć własnej warstwy cache."),
            note("VAO nie zawiera programu ani uniformów", "Program, uniformy, tekstury i stany testów są poza VAO. VAO opisuje wyłącznie wejście wierzchołków. To częste nieporozumienie przy projektowaniu abstrakcji „mesh”."),
            warn("Nie zostawiaj przypadkowego VAO zbindowanego podczas tworzenia kolejnego. Jeśli zapomnisz bindVertexArray(null), konfiguracja następnej siatki dopisze się do poprzedniego VAO i zobaczysz chaos w draw callach."),
            exercise("Dwie siatki, dwa VAO", "Poza platformą zbuduj dwa trójkąty o różnych layoutach (jeden z kolorem, drugi z UV) i narysuj je naprzemiennie w jednej klatce. Upewnij się, że przełączasz tylko VAO i program, bez ponownego ustawiania pointerów.", "Każda siatka ma własne VAO", "Draw calle nie mieszają layoutów", "Po usunięciu siatki zwalniasz też bufory")
          ])
        ]
      },
      {
        title: "Adresowanie danych",
        lessons: [
          l("g2-03", "vertexAttribPointer: stride, offset i typy", 60, 65, "Jak GPU czyta pojedynczy atrybut i gdzie popełnia się błędy alignmentu.", [
            lead("vertexAttribPointer to kontrakt między bajtami w buforze a wektorem w shaderze. Jeden błąd w stride albo offset daje przesunięte, poszarpane lub losowe wierzchołki."),
            p("Sygnatura ma sześć argumentów: indeks atrybutu, liczbę komponentów (1–4), typ danych, flagę normalizacji, stride w bajtach i offset w bajtach. GPU dla wierzchołka n czyta od adresu base + offset + n × stride. Jeśli atrybuty są przeplatane, stride jest wspólny i wynosi rozmiar całego wierzchołka."),
            code("JavaScript", "dwa układy: interleaved i separate buffers", `// INTERLEAVED: position(3f) + uv(2f) = 20 B
const stride = 20;
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
gl.vertexAttribPointer(uvLoc,  2, gl.FLOAT, false, stride, 12);

// SEPARATE: osobny bufor pozycji i osobny UV
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 12, 0);

gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 8, 0);`),
            h("Stride i offset w praktyce"),
            table(["Sytuacja", "stride", "offset"], [
              ["Tylko pozycje vec3", "12", "0"],
              ["Pozycja vec3 + UV vec2", "20", "0 i 12"],
              ["Pozycja vec3 + normalna vec3 + UV vec2", "32", "0, 12, 24"],
              ["Kolor jako 4 bajty unsigned normalized", "—", "na końcu wierzchołka, size 4, type UNSIGNED_BYTE, normalized true"]
            ]),
            p("Stride 0 ma specjalne znaczenie: oznacza „tightly packed”, czyli rozmiar wynikający z size i typu. To wygodne, ale nie zadziała dla przeplotu. Zawsze licz w bajtach, nie w elementach tablicy — Float32Array ma 4 bajty na element."),
            h("Normalizacja i integery"),
            p("Dla typu UNSIGNED_BYTE, BYTE, SHORT i UNSIGNED_SHORT flaga normalized mówi, czy GPU ma przeskalować wartość do zakresu 0–1 lub -1–1. Bez niej shader dostaje surowe liczby całkowite rzutowane na float. W WebGL2 istnieje vertexAttribIPointer, który przekazuje integer bez konwersji do atrybutu ivec/uvec — przydatne dla ID, indeksów kości i masek."),
            code("GLSL ES 3.00", "atrybuty integer wymagają in i flat", `#version 300 es
in vec3 aPosition;
in vec4 aColor;       // normalized UNSIGNED_BYTE -> vec4 0..1
in uvec2 aMaterialId; // vertexAttribIPointer + flat
flat out uvec2 vMaterialId;

void main() {
  vMaterialId = aMaterialId;
  gl_Position = vec4(aPosition, 1.0);
}`),
            h("Funkcje i ich rola"),
            api("WebGLRenderingContext.vertexAttribPointer()", "gl.vertexAttribPointer(index, size, type, normalized, stride, offset)", "Definiuje odczyt atrybutu z aktualnie zbindowanego ARRAY_BUFFER. size określa liczbę komponentów (1–4), type musi być zgodny z danymi (FLOAT, UNSIGNED_BYTE, SHORT itd.), normalized włącza skalowanie typów całkowitych, stride to odstęp między wierzchołkami, offset początek atrybutu. Konfiguracja zapisuje się w aktywnym VAO."),
            api("WebGLRenderingContext.enableVertexAttribArray()", "gl.enableVertexAttribArray(index)", "Włącza atrybut o podanym indeksie. Bez tego draw call zignoruje dane, nawet jeśli pointer jest ustawiony. Indeks musi mieścić się w limicie MAX_VERTEX_ATTRIBS (minimum 16 w WebGL1, 16 w WebGL2). Wyłączenie atrybutu pozwala shaderowi użyć wartości stałej ustawionej przez vertexAttrib*."),
            api("WebGL2RenderingContext.vertexAttribIPointer()", "gl.vertexAttribIPointer(index, size, type, stride, offset)", "Wariant dla danych całkowitych. Nie wykonuje konwersji na float i nie przyjmuje flagi normalized; shader musi zadeklarować atrybut jako int, ivec, uint lub uvec. Użycie zwykłego vertexAttribPointer z typem integer daje konwersję, która często nie jest tym, czego chcesz."),
            api("WebGL2RenderingContext.vertexAttribDivisor()", "gl.vertexAttribDivisor(index, divisor)", "Określa, co ile instancji zmienia się atrybut. 0 oznacza zwykły atrybut per wierzchołek; 1 — jedną wartość na instancję. Działa tylko z drawArraysInstanced i drawElementsInstanced. Dzielnik jest zapisany w VAO, więc pamiętaj o jego wyzerowaniu przy ponownym użyciu."),
            tip("Licz offset przez offsetof", "W kodzie C/C++ używaj offsetof(struct, field). W JavaScript zbuduj layout raz i wyprowadzaj offsety z listy pól, zamiast wpisywać 12, 24, 36 ręcznie. Jeden błąd w magicznej liczbie kosztuje godziny debugowania."),
            warn("Alignment bywa wymagany. Niektóre sterowniki wymagają, aby offset był wielokrotnością rozmiaru typu (np. 4 bajty dla float). Trzymanie pól w kolejności rosnącego rozmiaru i dopełnienie do 4 B jest bezpieczne i poprawia wydajność pamięci."),
            exercise("Czytelny layout", "Poza platformą zdefiniuj sześcian z pozycją, normalną i UV w jednym interleaved VBO. Zamiast liczyć offsety ręcznie, zbuduj tablicę pól i wygeneruj konfigurację atrybutów w pętli. Sprawdź, czy shader widzi poprawne wartości.", "Stride odpowiada sumie pól", "Offsety są liczone w bajtach", "Zmiana kolejności pól nie psuje rysowania")
          ]),
          l("g2-04", "Indeksy i drawElements", 55, 60, "Współdzielone wierzchołki, typy indeksów i tryby prymitywów.", [
            lead("Siatka rzadko składa się z niepowiązanych trójkątów. Indeksy pozwalają opisać współdzielone wierzchołki raz i odwoływać się do nich liczbami, oszczędzając pamięć oraz pasmo."),
            p("drawElements czyta indeksy z ELEMENT_ARRAY_BUFFER i dla każdego z nich pobiera wierzchołek z aktywnych buforów atrybutów. Liczba wywołań vertex shadera zależy od unikalnych wierzchołków w cache, nie od liczby indeksów — dlatego kolejność indeksów ma znaczenie dla wydajności. GPU ma mały cache wierzchołków i najlepiej działa, gdy indeksy odwołują się do niedawno użytych danych."),
            code("JavaScript", "indeksowany kwadrat i drawElements", `const vertices = new Float32Array([
  -0.5, -0.5,   0.0, 0.0,
   0.5, -0.5,   1.0, 0.0,
   0.5,  0.5,   1.0, 1.0,
  -0.5,  0.5,   0.0, 1.0
]);

const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);`),
            h("Typy indeksów"),
            table(["Typ", "Zakres", "Kiedy"], [
              ["UNSIGNED_BYTE", "0–255", "Małe siatki, np. pojedyncze kafle UI."],
              ["UNSIGNED_SHORT", "0–65535", "Standard dla większości siatek. Dobry kompromis pamięci."],
              ["UNSIGNED_INT", "0–4 mld", "Tylko WebGL2; wymaga rozszerzenia OES_element_index_uint w WebGL1."]
            ]),
            p("Rozmiar indeksu wpływa na pamięć i pasmo. Dla 10 tysięcy wierzchołków UNSIGNED_SHORT wystarcza i zajmuje połowę tego co UNSIGNED_INT. Nie sięgaj po 32 bity „na zapas” — najpierw sprawdź, czy siatka naprawdę przekracza 65 535 wierzchołków."),
            h("Kolejność i winding"),
            p("Kierunek nawijania trójkąta (clockwise / counter-clockwise) decyduje, czy jest on przedni, czy tylny. Domyślnie WebGL uznaje CCW za przedni, a cullFace może odrzucać tylne. Źle ułożone indeksy powodują, że połowa siatki znika po włączeniu cullingu — nie jest to błąd bufora, tylko kolejności."),
            code("JavaScript", "WebGL2: zakres indeksów i restart", `// rysuj tylko fragment bufora indeksów
gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 24);

// WebGL2: stały restart prymitywu przerywa pasek bez dodatkowego indeksu
gl.enable(gl.PRIMITIVE_RESTART_FIXED_INDEX);
gl.drawElements(gl.TRIANGLE_STRIP, count, gl.UNSIGNED_SHORT, 0);
gl.disable(gl.PRIMITIVE_RESTART_FIXED_INDEX);`),
            h("Funkcje rysowania indeksowanego"),
            api("WebGLRenderingContext.drawElements()", "gl.drawElements(mode, count, type, offset)", "Rysuje count indeksów z aktualnie zbindowanego ELEMENT_ARRAY_BUFFER. offset jest w bajtach, nie w indeksach — dla Uint16Array trzeci indeks ma offset 6. type musi odpowiadać typowi tablicy indeksów. Tryb i liczba wierzchołków muszą być zgodne z topologią."),
            api("WebGL2RenderingContext.drawRangeElements()", "gl.drawRangeElements(mode, start, end, count, type, offset)", "Rysuje podzbiór indeksów i przekazuje sterownikowi zakres start–end, co pozwala mu ograniczyć walidację i cache. W praktyce przydaje się przy dużych współdzielonych buforach i rysowaniu fragmentów siatki."),
            api("WebGLRenderingContext.bindBuffer() — ELEMENT_ARRAY_BUFFER", "gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)", "Wiąże bufor indeksów. W przeciwieństwie do ARRAY_BUFFER ten binding jest częścią VAO, więc zmiana VAO przywraca właściwy bufor indeksów. Nie zostawiaj go ustawionego „globalnie” — to złudzenie, które znika przy pierwszym bindVertexArray."),
            api("OES_element_index_uint", "gl.getExtension(\"OES_element_index_uint\")", "W WebGL1 umożliwia UNSIGNED_INT w drawElements i buforach indeksów. Bez rozszerzenia 32-bitowe indeksy są odrzucane. W WebGL2 są dostępne bez rozszerzenia, ale nadal warto sprawdzić limit pamięci."),
            note("Indeksy a vertex shader", "Liczba wywołań vertex shadera nie musi równać się liczbie indeksów. Sterownik buforuje przekształcone wierzchołki, więc współdzielenie ich między trójkątami realnie zmniejsza pracę. To główny powód, dla którego siatki z indeksami są standardem."),
            warn("Offset w drawElements jest w bajtach. Podanie 3 zamiast 6 dla trzeciego indeksu Uint16 da przesunięcie o półtora indeksu i losowe trójkąty. Zawsze mnóż przez rozmiar typu."),
            exercise("Porównaj siatki", "Poza platformą wygeneruj siatkę sześcianu w dwóch wersjach: bez indeksów (36 wierzchołków) i z indeksami (8 wierzchołków, 36 indeksów). Porównaj zużycie pamięci i liczbę wywołań vertex shadera w profilerze przeglądarki.", "Obie wersje wyglądają identycznie", "Wersja z indeksami ma 8 unikalnych wierzchołków", "Rozumiesz, dlaczego offset jest w bajtach")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: bufory i atrybuty",
      questions: [
        {
          q: "Co robi bufferSubData w odróżnieniu od bufferData?",
          options: ["Realokuje cały bufor", "Podmienia fragment istniejącego bufora bez zmiany rozmiaru", "Tworzy nowy VAO", "Kompiluje shader"],
          answer: 1,
          explain: "bufferSubData kopiuje dane pod offset do istniejącego magazynu. bufferData alokuje nowy magazyn i unieważnia poprzednią zawartość."
        },
        {
          q: "Który element NIE jest zapisywany w VAO?",
          options: ["Włączone atrybuty", "Stride i offset atrybutów", "Binding ELEMENT_ARRAY_BUFFER", "Aktywny program"],
          answer: 3,
          explain: "VAO opisuje wejście wierzchołków. Program, uniformy i tekstury to osobne części stanu."
        },
        {
          q: "Dla interleaved danych position vec3 + uv vec2, jaki jest stride?",
          options: ["8 bajtów", "12 bajtów", "20 bajtów", "32 bajty"],
          answer: 2,
          explain: "3 floaty pozycji plus 2 floaty UV to 5 floatów, czyli 20 bajtów na wierzchołek."
        },
        {
          q: "Dlaczego offset w drawElements jest podawany w bajtach?",
          options: ["Bo WebGL nie zna typów indeksów", "Bo offset dotyczy adresu w buforze, a nie numeru indeksu", "Bo indeksy są zawsze 32-bitowe", "To błąd specyfikacji"],
          answer: 1,
          explain: "drawElements operuje na bajtowym offsecie do bufora. Dla Uint16Array trzeci indeks zaczyna się pod offsetem 6."
        }
      ]
    }
  });
})();
