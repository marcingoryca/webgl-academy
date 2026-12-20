/* TRIAD — kurs 05: Tekstury */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "tekstury",
    title: "Tekstury",
    subtitle: "Obraz na trójkącie: upload, filtry, mipmapy, jednostki i atlasowanie.",
    level: "Średni",
    hours: 4,
    palette: ["#0f766e", "#60a5fa"],
    motif: "texture",
    icon: "image",
    description: "Tekstura to nie „obrazek przyklejony do modelu”, tylko bufor pamięci próbkowany przez shader. Kurs prowadzi od pierwszego texImage2D przez filtry i mipmapy do atlasów i jednostek tekstur.",
    outcomes: [
      "Wgrywasz obraz, canvas i dane typowane jako teksturę.",
      "Dobierasz filtr, wrap i mipmapy do zastosowania.",
      "Używasz wielu jednostek tekstur oraz atlasu bez artefaktów."
    ],
    modules: [
      {
        title: "Od obrazu do próbki",
        lessons: [
          l("g5-01", "Tworzenie tekstury i texImage2D", 60, 65, "createTexture, upload obrazu, flipY i asynchroniczne ładowanie.", [
            lead("Tekstura w WebGL to prostokątna tablica próbek. Może powstać z obrazka, canvasu, wideo albo surowych bajtów — dla GPU liczy się format i rozmiar."),
            p("Tworzysz obiekt przez createTexture, bindujesz do TEXTURE_2D i wywołujesz texImage2D. To wywołanie alokuje pamięć i kopiuje dane. W WebGL1 rozmiar tekstury nie musi być potęgą dwójki, ale wtedy obowiązują ograniczenia: brak mipmap i tylko CLAMP_TO_EDGE. W WebGL2 ograniczenia NPOT znikają, a texStorage2D pozwala zaalokować niezmienny magazyn."),
            p("Obraz z HTMLImageElement ładuje się asynchronicznie. Nie możesz wywołać texImage2D, zanim obraz nie będzie gotowy. Standardowy wzorzec to Promise lub licznik zasobów: startujesz dopiero, gdy wszystkie tekstury mają dane. W przeciwnym razie dostaniesz czarną teksturę lub INVALID_VALUE."),
            code("JavaScript", "tekstura z obrazka z poprawną obsługą błędów", `function loadTexture(gl, url) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);

  // 1x1 piksel, dopóki obraz się nie wczyta
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0,
    gl.RGBA, gl.UNSIGNED_BYTE,
    new Uint8Array([32, 40, 56, 255])
  );

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
        gl.UNSIGNED_BYTE, image
      );

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      resolve(texture);
    };
    image.onerror = () => reject(new Error("Nie wczytano: " + url));
    image.src = url;
  });
}`),
            h("Flip Y i wyrównanie"),
            p("WebGL ma początek układu współrzędnych tekstury w lewym dolnym rogu, a obrazy w przeglądarce — w lewym górnym. UNPACK_FLIP_Y_WEBGL odwraca wiersze przy uploadzie i ratuje większość przypadków. Druga pułapka to UNPACK_ALIGNMENT: domyślnie 4 bajty, co psuje wąskie tekstury RGB o szerokości niebędącej wielokrotnością 4. Ustaw wtedy 1."),
            code("JavaScript", "wąska tekstura RGB bez artefaktów", `gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
gl.texImage2D(
  gl.TEXTURE_2D, 0, gl.RGB, 3, 2, 0,
  gl.RGB, gl.UNSIGNED_BYTE,
  new Uint8Array([
    255, 0, 0,   0, 255, 0,   0, 0, 255,
    255, 255, 0, 0, 255, 255, 255, 0, 255
  ])
);`),
            h("Funkcje uploadu"),
            api("WebGLRenderingContext.createTexture()", "gl.createTexture() → WebGLTexture", "Tworzy obiekt tekstury bez rozmiaru i formatu. Dopiero texImage2D lub texStorage2D alokują magazyn. Teksturę usuwaj przez deleteTexture; jeśli shader nadal jej używa w draw callu, zachowanie może być niezdefiniowane."),
            api("WebGLRenderingContext.bindTexture()", "gl.bindTexture(target, texture)", "Wiąże teksturę z celem i aktywną jednostką. target to TEXTURE_2D, a w WebGL2 także TEXTURE_3D, TEXTURE_2D_ARRAY i TEXTURE_CUBE_MAP. Binding jest częścią stanu jednostki tekstury, nie globalny — jego zasięg zależy od activeTexture."),
            api("WebGLRenderingContext.texImage2D()", "gl.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels)", "Alokuje teksturę 2D i wgrywa dane. W WebGL1 internalFormat i format muszą być zgodne; w WebGL2 można podać bardziej szczegółowy format wewnętrzny (np. RGBA8, R16F). border musi być 0. Dla obrazów dostępna jest skrócona sygnatura z HTMLImageElement."),
            api("WebGLRenderingContext.texSubImage2D()", "gl.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixels)", "Podmienia prostokątny fragment istniejącej tekstury. Nie zmienia rozmiaru ani formatu. Przydaje się do aktualizacji atlasu, wideo i danych generowanych na CPU. Dla obrazów dostępna jest wersja bez width/height."),
            api("WebGLRenderingContext.pixelStorei()", "gl.pixelStorei(pname, param)", "Ustawia sposób interpretacji danych przy uploadzie i odczycie. Najważniejsze: UNPACK_FLIP_Y_WEBGL, UNPACK_PREMULTIPLY_ALPHA_WEBGL, UNPACK_ALIGNMENT, PACK_ALIGNMENT. Stan jest globalny dla kontekstu i obowiązuje do zmiany."),
            note("Tekstura a sampler", "Tekstura to dane. Sampler w shaderze to „sposób czytania” — filtr, wrap i poziom mipmapy wynikają ze stanu tekstury, nie z deklaracji sampler2D. Ten sam shader może próbkować różne tekstury o różnych ustawieniach."),
            warn("crossOrigin = \"anonymous\" jest wymagane dla obrazów z innej domeny. Bez niego tekstura będzie „skażona” i WebGL odmówi uploadu z błędem bezpieczeństwa. Serwer musi też wysłać nagłówek CORS."),
            exercise("Tekstura z canvasu", "Poza platformą wygeneruj teksturę z offscreen canvasu (np. szachownicę) i wgraj ją przez texImage2D. Następnie zmień jej zawartość i zaktualizuj przez texSubImage2D bez tworzenia nowej tekstury.", "Tekstura z canvasu jest widoczna", "Aktualizacja nie alokuje nowego obiektu", "Rozumiesz rolę flipY")
          ]),
          l("g5-02", "Filtrowanie, wrap i anizotropia", 55, 65, "NEAREST kontra LINEAR, powtarzanie, CLAMP i kompletność tekstury.", [
            lead("Filtr decyduje, jak próbkować teksturę, gdy piksel ekranu nie pokrywa się z pikselem tekstury. To najbardziej widoczna decyzja jakościowa w całym rendererze."),
            p("TEXTURE_MIN_FILTER działa, gdy tekstura jest pomniejszana, a MAG_FILTER — gdy powiększana. NEAREST bierze najbliższy texel i daje ostre, pixel-artowe krawędzie. LINEAR interpoluje cztery texele i wygładza. Dla minifikacji dostępne są też filtry mipmapowe: NEAREST_MIPMAP_NEAREST, LINEAR_MIPMAP_NEAREST, NEAREST_MIPMAP_LINEAR i LINEAR_MIPMAP_LINEAR (trilinear)."),
            p("Wrap określa, co dzieje się poza zakresem 0–1: REPEAT powtarza, CLAMP_TO_EDGE rozciąga skrajny texel, MIRRORED_REPEAT odbija. W WebGL1 REPEAT i MIRRORED_REPEAT wymagają potęgi dwójki; CLAMP_TO_EDGE działa zawsze. W WebGL2 wszystkie tryby działają dla NPOT."),
            code("JavaScript", "kompletna konfiguracja tekstury", `gl.bindTexture(gl.TEXTURE_2D, texture);

gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

// mipmapy muszą istnieć, jeśli MIN_FILTER ich wymaga
gl.generateMipmap(gl.TEXTURE_2D);

// opcjonalnie: anizotropia, jeśli rozszerzenie jest dostępne
const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
if (aniso) {
  const max = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
  gl.texParameterf(
    gl.TEXTURE_2D,
    aniso.TEXTURE_MAX_ANISOTROPY_EXT,
    Math.min(8, max)
  );
}`),
            h("Kompletność tekstury"),
            p("Tekstura jest „kompletna”, gdy ma wszystkie poziomy wymagane przez filtr, spójne wymiary i poprawny format. Jeśli ustawisz LINEAR_MIPMAP_LINEAR bez generateMipmap, draw call może nic nie narysować lub próbkować czerń — zależnie od sterownika. WebGL nie zawsze zgłasza błąd, dlatego konfigurację tekstury traktuj jak kontrakt."),
            table(["Filtr", "Koszt", "Zastosowanie"], [
              ["NEAREST / NEAREST", "Najniższy", "Pixel art, mapy danych, ID."],
              ["LINEAR / LINEAR", "Niski", "UI, tekstury bez mipmap."],
              ["LINEAR_MIPMAP_NEAREST", "Średni", "Szybszy, widoczne przeskoki poziomów."],
              ["LINEAR_MIPMAP_LINEAR", "Wyższy", "Najlepsza jakość, trilinear."],
              ["Anizotropia 8–16×", "Najwyższy", "Podłogi i tekstury pod kątem."]
            ]),
            h("Funkcje stanu tekstury"),
            api("WebGLRenderingContext.texParameteri()", "gl.texParameteri(target, pname, param)", "Ustawia całkowitoliczbowy parametr tekstury: MIN_FILTER, MAG_FILTER, WRAP_S, WRAP_T. Dla wartości zmiennoprzecinkowych istnieje texParameterf. Parametry dotyczą aktualnie zbindowanej tekstury na aktywnej jednostce. Zmiana filtra unieważnia ewentualne cache'owanie stanu."),
            api("WebGLRenderingContext.generateMipmap()", "gl.generateMipmap(target)", "Generuje łańcuch mipmap dla zbindowanej tekstury. Wymaga wymiarów potęgi dwójki w WebGL1 (dla tekstur NPOT wywołanie da błąd). Po wygenerowaniu możesz używać filtrów mipmapowych. W WebGL2 działa też dla NPOT, ale texStorage2D z poziomami bywa wydajniejsze."),
            api("EXT_texture_filter_anisotropic", "gl.getExtension(\"EXT_texture_filter_anisotropic\")", "Dodaje filtrowanie anizotropowe, które poprawia ostrość tekstur widzianych pod kątem. Wartość ustawia się przez texParameterf z TEXTURE_MAX_ANISOTROPY_EXT. Maksimum zależy od GPU; 4–8 to rozsądny kompromis."),
            api("WebGLRenderingContext.getTexParameter()", "gl.getTexParameter(target, pname)", "Odczytuje aktualny parametr tekstury. Przydatne w diagnostyce i przy debugowaniu, dlaczego obraz jest rozmyty albo powtarza się w nieskończoność. Nie jest to funkcja do wywoływania co klatkę."),
            note("Mipmapy to nie tylko jakość", "Zmniejszają też koszt pamięciowego cache'a i eliminują migotanie w oddali. Tekstura bez mipmap na dużym obiekcie potrafi „pływać” podczas ruchu kamery, nawet przy dobrym filtrze liniowym."),
            warn("CLAMP_TO_EDGE nie rozwiązuje problemu atlasu. Jeśli współrzędne UV wychodzą poza kafelek, filtr może próbkować sąsiedni obraz. Osobny temat atlasów wraca w lekcji o jednostkach tekstur."),
            exercise("Porównaj filtry", "Poza platformą wgraj teksturę z drobnym wzorem i przełączaj MIN/MAG między NEAREST i LINEAR oraz mipmapy. Zrób zrzuty ekranu z bliska i z daleka, żeby zobaczyć, kiedy pojawia się aliasing.", "Pixel art pozostaje ostry przy NEAREST", "W oddali mipmapy usuwają migotanie", "Wiesz, kiedy tekstura jest niekompletna")
          ])
        ]
      },
      {
        title: "Skala i organizacja",
        lessons: [
          l("g5-03", "Mipmapy, NPOT i texStorage2D", 55, 65, "Poziomy LOD, ograniczenia WebGL1 i niezmienny magazyn w WebGL2.", [
            lead("Mipmapa to piramida coraz mniejszych kopii tekstury. GPU wybiera poziom na podstawie pochodnych UV, dzięki czemu odległe powierzchnie nie migoczą."),
            p("Poziom 0 to oryginał, poziom 1 ma połowę wymiarów, poziom 2 ćwierć itd., aż do 1×1. generateMipmap tworzy cały łańcuch na podstawie poziomu 0. W WebGL1 tekstura z mipmapami musi mieć wymiary potęgi dwójki; w WebGL2 nie ma tego ograniczenia, ale nadal obowiązują limity MAX_TEXTURE_SIZE i pamięci."),
            p("WebGL2 wprowadza texStorage2D: alokuje niezmienny magazyn o zadanym formacie i liczbie poziomów, a potem wypełniasz go przez texSubImage2D. To lepsze dla sterownika, bo zna rozmiar z góry i nie musi realokować przy każdej zmianie. Wersja niezmienna jest też wymagana dla niektórych formatów i ułatwia korzystanie z tekstur array."),
            code("JavaScript", "WebGL2: niezmienny magazyn i ręczne poziomy", `const levels = Math.floor(Math.log2(Math.max(width, height))) + 1;

gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, width, height);

// poziom 0 — pełny obraz
gl.texSubImage2D(
  gl.TEXTURE_2D, 0, 0, 0, width, height,
  gl.RGBA, gl.UNSIGNED_BYTE, image
);

// pozostałe poziomy mogą zostać wygenerowane
gl.generateMipmap(gl.TEXTURE_2D);`),
            h("Kiedy mipmapy szkodzą"),
            p("Dla tekstur danych — normalnych, masek, lookup table — automatyczne mipmapy mogą mieszać wartości, których nie wolno uśredniać. Normalna po interpolacji wymaga renomalizacji, a maska binarna nie powinna mieć półprzezroczystych pikseli. W takich przypadkach użyj NEAREST, ogranicz liczbę poziomów albo przygotuj mipmapy ręcznie."),
            h("Tekstury skompresowane"),
            p("Rozszerzenia WEBGL_compressed_texture_s3tc, ETC, ASTC czy BPTC pozwalają wgrywać dane skompresowane, oszczędzając pamięć i pasmo. Nie każda przeglądarka i GPU je wspierają, a formaty różnią się między desktopem i mobile. Sprawdzaj getExtension i miej fallback do RGBA. Kompresja to nie „magia” — bloki 4×4 mogą wprowadzać artefakty na krawędziach."),
            h("Funkcje mipmap i magazynu"),
            api("WebGL2RenderingContext.texStorage2D()", "gl.texStorage2D(target, levels, internalFormat, width, height)", "Alokuje niezmienny magazyn tekstury. levels określa pełną liczbę poziomów (łącznie z 0), internalFormat jest formatem bez typu (np. RGBA8, SRGB8_ALPHA8, R16F). Po alokacji nie można zmienić wymiarów ani formatu — pozostaje texSubImage2D."),
            api("WebGL2RenderingContext.texStorage3D()", "gl.texStorage3D(target, levels, internalFormat, width, height, depth)", "Odpowiednik dla TEXTURE_3D i TEXTURE_2D_ARRAY. depth oznacza liczbę warstw lub przekrojów. Wymagany do tekstur array z wieloma warstwami. Pamiętaj, że wszystkie warstwy mają ten sam format i wymiary."),
            api("WebGLRenderingContext.getParameter(MAX_TEXTURE_SIZE)", "gl.getParameter(gl.MAX_TEXTURE_SIZE)", "Maksymalny wymiar tekstury 2D w pikselach. Minimum w WebGL1 to 64, ale nowoczesne GPU dają 8192–16384. Dla tekstur array sprawdź MAX_ARRAY_TEXTURE_LAYERS, a dla 3D — MAX_3D_TEXTURE_SIZE."),
            api("WebGLRenderingContext.activeTexture()", "gl.activeTexture(gl.TEXTURE0 + unit)", "Wybiera jednostkę tekstury, na której będą wykonywane bindTexture, texImage2D i texParameteri. Liczba jednostek to MAX_COMBINED_TEXTURE_IMAGE_UNITS (co najmniej 8 w WebGL1, 32 w WebGL2). Bez activeTexture wszystkie operacje dotyczą jednostki 0."),
            note("Mipmapa a LOD bias", "W GLSL ES 3.00 możesz użyć textureLod lub texture(..., bias), aby przesunąć poziom mipmapy. To przydatne dla rozmycia, ostrości i efektów, ale nie naprawi złego filtrowania ani braku poziomów."),
            warn("Nie generuj mipmap dla tekstur render targetów, które są aktualizowane co klatkę, chyba że naprawdę tego potrzebujesz. generateMipmap to dodatkowy pass i synchronizacja. W post-processingu często wystarczy osobna, mniejsza tekstura."),
            exercise("Piramida ręcznie", "Poza platformą wgraj teksturę 256×256 i sprawdź liczbę poziomów przez log2. Następnie użyj texStorage2D i texSubImage2D dla poziomu 0, a resztę wygeneruj. Porównaj zachowanie z texImage2D + generateMipmap.", "Liczba poziomów jest poprawna", "Filtry mipmapowe działają", "Rozumiesz, czemu magazyn jest niezmienny")
          ]),
          l("g5-04", "Jednostki tekstur i atlas", 60, 70, "Wiele tekstur w jednym shaderze, atlas UV i texture arrays.", [
            lead("Jedna tekstura to rzadkość. Materiał ma albedo, normalną, roughness i AO. Każda z nich zajmuje jednostkę tekstury i własny sampler."),
            p("Jednostka tekstury to slot. Najpierw activeTexture(TEXTURE0 + n), potem bindTexture, a na końcu uniform1i(sampler, n). Numer w uniformie to nie obiekt tekstury, tylko indeks slotu. W jednym draw callu możesz użyć tylu tekstur, ile wynosi MAX_TEXTURE_IMAGE_UNITS (minimum 8 w WebGL1, 16 w WebGL2) — ale każdy sampler zajmuje jednostkę."),
            code("JavaScript", "trzy tekstury materiału w jednym shaderze", `function bindMaterial(material) {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, material.albedo);
  gl.uniform1i(uAlbedo, 0);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, material.normal);
  gl.uniform1i(uNormalMap, 1);

  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, material.roughness);
  gl.uniform1i(uRoughness, 2);
}`),
            h("Atlas: wiele obrazów w jednej teksturze"),
            p("Atlas pakuje kilka tekstur w jeden duży obraz. Zaleta: mniej zmian bindingu i możliwość batchowania. Koszt: współrzędne UV trzeba przesunąć i przeskalować do kafelka, a filtr może „wyciekać” z sąsiednich kafli. Dodaj padding (minimum 1–2 px, więcej przy mipmapach) albo użyj CLAMP i ręcznie ograniczaj UV."),
            code("GLSL ES 3.00", "UV z atlasu przekazane jako offset i scale", `uniform vec4 uUvRect; // x, y, width, height w atlasie

in vec2 vUv;
out vec4 outColor;

void main() {
  vec2 uv = uUvRect.xy + vUv * uUvRect.zw;
  outColor = texture(uAtlas, uv);
}`),
            h("Texture arrays zamiast atlasu"),
            p("W WebGL2 możesz użyć TEXTURE_2D_ARRAY: wiele warstw tego samego rozmiaru i formatu, próbkowanych przez sampler2DArray. Warstwa jest indeksem całkowitym, więc nie ma bleedingu między obrazami. To świetne dla terenu, dekli i wariantów materiałów. Wymaga texStorage3D i shadera z texture(sampler2DArray, vec3(uv, layer))."),
            code("GLSL ES 3.00", "próbkowanie tablicy tekstur", `#version 300 es
precision highp float;

uniform sampler2DArray uLayers;

in vec3 vUvLayer; // uv.xy + warstwa
out vec4 outColor;

void main() {
  outColor = texture(uLayers, vUvLayer);
}`),
            h("Funkcje jednostek i atlasów"),
            api("WebGLRenderingContext.activeTexture()", "gl.activeTexture(unit)", "Ustawia aktywną jednostkę tekstury. Wszystkie kolejne operacje tekstur dotyczą tej jednostki. unit to stała TEXTURE0…TEXTUREn, nie liczba. Po zmianie jednostki binding poprzedniej pozostaje zapisany w kontekście."),
            api("WebGLRenderingContext.uniform1i() — sampler", "gl.uniform1i(location, textureUnit)", "Przypisuje samplerowi numer jednostki. Sampler2D w shaderze odwołuje się do slotu, nie do obiektu. Jeśli ustawisz 0, shader będzie czytał z jednostki 0 — nawet jeśli bindowałeś teksturę na jednostce 1."),
            api("WebGL2RenderingContext.texImage3D()", "gl.texImage3D(target, level, internalFormat, width, height, depth, border, format, type, pixels)", "Wgrywa dane do tekstury 3D lub warstwy tekstury array. depth to liczba warstw. Dla array używaj TEXTURE_2D_ARRAY i texStorage3D — pojedyncze wywołania texImage3D są możliwe, ale mniej wydajne."),
            api("WebGL2RenderingContext.texelFetch()", "texelFetch(sampler, ivec2 coord, int lod) → vec4", "Odczytuje dokładny texel bez filtrowania i bez normalizacji UV. Współrzędne są całkowite w zakresie rozmiaru tekstury. Przydatne do danych, atlasów i technik vertex pulling. W WebGL1 niedostępne."),
            note("Sortuj po teksturach, nie tylko po shaderach", "Każda zmiana tekstury to zmiana stanu, która może wymuszać synchronizację. Renderer powinien grupować obiekty po materiale, a w obrębie materiału po siatce. Atlas i texture arrays redukują liczbę tych zmian."),
            warn("Nie binduj tej samej tekstury jako celu renderowania i źródła próbkowania w tym samym draw callu. To pętla sprzężenia zwrotnego — WebGL zgłosi INVALID_OPERATION albo da niezdefiniowany wynik. Użyj dwóch tekstur i podmieniaj je (ping-pong)."),
            exercise("Atlas bez bleedingu", "Poza platformą połącz cztery obrazy 128×128 w atlas 2×2 z paddingiem 4 px i narysuj cztery kwadraty z różnymi UV. Sprawdź, czy przy filtrze liniowym i mipmapach nie widać sąsiednich kafli.", "UV trafiają w środek kafli", "Padding eliminuje wyciek", "Mipmapy nie mieszają obrazów")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: tekstury",
      questions: [
        {
          q: "Do czego służy UNPACK_FLIP_Y_WEBGL?",
          options: ["Obraca teksturę o 90°", "Odwraca wiersze przy uploadzie, wyrównując układ do WebGL", "Włącza mipmapy", "Zmienia format na sRGB"],
          answer: 1,
          explain: "Obrazy w przeglądarce mają początek u góry, a WebGL w lewym dolnym rogu. Flaga odwraca wiersze podczas uploadu."
        },
        {
          q: "Kiedy tekstura jest niekompletna?",
          options: ["Gdy ma za mało pikseli", "Gdy filtr mipmapowy wymaga poziomów, których nie ma", "Gdy używamy LINEAR", "Gdy ma kanał alfa"],
          answer: 1,
          explain: "Filtr typu LINEAR_MIPMAP_LINEAR wymaga pełnego łańcucha mipmap. Bez niego tekstura nie jest kompletna."
        },
        {
          q: "Co przekazujesz do uniform1i dla sampler2D?",
          options: ["Obiekt WebGLTexture", "Numer jednostki tekstury", "Rozmiar tekstury", "Identyfikator programu"],
          answer: 1,
          explain: "Sampler wskazuje slot tekstury (0, 1, 2…), a nie obiekt. Teksturę bindujesz na tym slocie przez activeTexture + bindTexture."
        },
        {
          q: "Dlaczego atlas może wymagać paddingu?",
          options: ["Aby zwiększyć pamięć", "Aby filtr nie próbkował sąsiedniego kafla", "Aby wymusić mipmapy", "Aby zmienić format"],
          answer: 1,
          explain: "Filtrowanie liniowe i mipmapy sięgają poza kafelek. Padding (lub CLAMP) zapobiega „wyciekaniu” sąsiednich obrazów."
        }
      ]
    }
  });
})();
