/* TRIAD — kurs 04: Transformacje i kamera */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "transformacje",
    title: "Transformacje i kamera",
    subtitle: "Macierze column-major, MVP, rzut perspektywiczny i macierz normalnych.",
    level: "Średni",
    hours: 4,
    palette: ["#0d9488", "#2563eb"],
    motif: "matrix",
    icon: "move",
    description: "Bez macierzy WebGL rysuje tylko płaskie trójkąty. Kurs prowadzi od składania transformacji przez MVP i kamerę orbit aż do poprawnego przekształcania normalnych, z naciskiem na to, co naprawdę dzieje się z wierzchołkiem.",
    outcomes: [
      "Składasz macierze modelu, widoku i projekcji w poprawnej kolejności.",
      "Rozumiesz clip space, podział przez w i zakres głębi.",
      "Budujesz kamerę orbit i liczysz macierz normalnych odporną na skalowanie."
    ],
    modules: [
      {
        title: "Algebra w praktyce",
        lessons: [
          l("g4-01", "Macierze 4×4 i kolejność mnożenia", 60, 65, "Column-major, translacja, rotacja, skalowanie i uniformMatrix4fv.", [
            lead("Macierz 4×4 to umowa na przekształcenie punktu. W WebGL dane są w układzie column-major, a kolejność mnożenia decyduje, czy obiekt najpierw się skaluje, czy przesuwa."),
            p("Punkt w 3D reprezentujemy jako vec4 z w = 1. Mnożenie macierzy przez wektor daje nowy wektor. Translacja siedzi w ostatniej kolumnie (indeksy 12, 13, 14 w tablicy), a nie w ostatnim wierszu — to najczęstsze źródło błędów przy przepisywaniu macierzy z podręcznika. Jeśli twoja macierz „przesuwa w złą stronę”, sprawdź layout."),
            p("Transformacje składamy mnożeniem. Kolejność jest odwrotna do intuicji: zapis M = T * R * S oznacza, że do punktu najpierw stosuje się S, potem R, a na końcu T. W kodzie gl-matrix wygląda to jak mat4.translate(out, out, t) po mat4.rotate, ale wynik zależy od tego, czy modyfikujesz istniejącą macierz, czy tworzysz nową."),
            code("JavaScript", "składanie model matrix z gl-matrix", `import { mat4 } from "gl-matrix";

const model = mat4.create();

// M = T * R * S  — skalowanie, potem obrót, potem translacja
mat4.identity(model);
mat4.translate(model, model, [1.5, 0.0, -2.0]);
mat4.rotateY(model, model, performance.now() * 0.001);
mat4.scale(model, model, [0.8, 0.8, 0.8]);

// macierz jest w column-major i gotowa dla WebGL
gl.uniformMatrix4fv(uModel, false, model);`),
            h("Column-major w praktyce"),
            table(["Indeks", "Znaczenie", "Przykład"], [
              ["0, 1, 2, 3", "pierwsza kolumna", "oś X po przekształceniu"],
              ["4, 5, 6, 7", "druga kolumna", "oś Y po przekształceniu"],
              ["8, 9, 10, 11", "trzecia kolumna", "oś Z po przekształceniu"],
              ["12, 13, 14, 15", "czwarta kolumna", "translacja x, y, z, 1"]
            ]),
            p("Jeśli tworzysz macierz ręcznie, pamiętaj, że pierwsze cztery liczby to kolumna, nie wiersz. Wierszowy zapis z podręcznika trzeba transponować. W WebGL1 flaga transpose w uniformMatrix4fv musi być false, więc transpozycję robisz w JS. W WebGL2 można przekazać true, ale mieszanie konwencji w projekcie to prosta droga do błędów."),
            code("JavaScript", "ręczna translacja i rotacja w column-major", `function translation(x, y, z) {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    x, y, z, 1
  ]);
}

function rotationY(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new Float32Array([
     c, 0, -s, 0,
     0, 1,  0, 0,
     s, 0,  c, 0,
     0, 0,  0, 1
  ]);
}`),
            h("Funkcje macierzowe"),
            api("WebGLRenderingContext.uniformMatrix4fv()", "gl.uniformMatrix4fv(location, transpose, value)", "Wgrywa macierz 4×4 do uniformu. value to 16 liczb w column-major, najczęściej Float32Array. transpose musi być false w WebGL1. Ustawienie macierzy nie zmienia stanu poza programem — dotyczy aktywnego programu i konkretnej lokalizacji."),
            api("mat4.multiply()", "mat4.multiply(out, a, b)", "Mnoży macierze a × b i zapisuje wynik w out. Kolejność ma znaczenie: a * b oznacza, że najpierw działa b, potem a, gdy patrzysz od strony wektora. out może być tym samym obiektem co a lub b, ale nie zakładaj tego bez sprawdzenia implementacji."),
            api("mat4.translate()", "mat4.translate(out, a, v)", "Mnoży macierz a przez translację o wektor v i zapisuje w out. Translacja jest w przestrzeni lokalnej macierzy a — jeśli a zawiera obrót, przesunięcie też się obróci. Aby przesunąć w świecie, użyj translacji jako pierwszej macierzy po lewej stronie."),
            api("mat4.rotateY()", "mat4.rotateY(out, a, radians)", "Dokłada obrót wokół osi Y do macierzy a. Analogiczne rotateX i rotateZ. Kąty w radianach; stopnie trzeba przeliczyć. Obrót wokół osi lokalnej różni się od obrotu wokół osi świata — kolejność wywołań to definiuje."),
            api("mat4.scale()", "mat4.scale(out, a, v)", "Skaluje macierz a przez wektor v. Nieuniformowe skalowanie psuje normalne, dlatego do oświetlenia potrzebna jest osobna macierz normalnych. Skalowanie zerowe lub ujemne może odwrócić winding i sprawić, że culling zniknie."),
            note("Macierze to nie tylko transformacje", "Ta sama matematyka opisuje kamery, rzuty, kości szkieletu i ruch cząstek. Dobrze zrozumiana macierz 4×4 oszczędza tygodnie zmagań z każdą z tych dziedzin."),
            warn("Nie modyfikuj tej samej macierzy jednocześnie w dwóch miejscach. Jeśli model jest współdzielony między obiektami, skopiuj go przed zmianą. W JS mutowalność gl-matrix jest wygodna, ale łatwo o przypadkowe nadpisanie."),
            exercise("Kolejność ma znaczenie", "Poza platformą narysuj trójkąt i złóż macierz modelu na cztery sposoby: T*R, R*T, T*S i S*T. Zaobserwuj, jak zmienia się wynik, i zapisz własnymi słowami, kiedy translacja jest obracana razem z obiektem.", "Rozumiesz różnicę T*R i R*T", "Umiesz wskazać translację w tablicy 16 liczb", "Nie używasz transpose w WebGL1")
          ]),
          l("g4-02", "MVP: model, widok i projekcja", 65, 70, "Droga wierzchołka od lokalnej przestrzeni do NDC.", [
            lead("MVP to trzy macierze i jedna idea: przenieść wierzchołek z przestrzeni lokalnej do clip space, w którym GPU potrafi go rasteryzować."),
            p("Model matrix przekształca z przestrzeni obiektu do świata. View matrix przenosi świat do przestrzeni kamery — to odwrotność transformacji kamery. Projection matrix mapuje widok na clip space, uwzględniając pole widzenia, proporcje i zakres głębi. W shaderze najczęściej łączysz view i projection w jedną macierz, żeby zaoszczędzić mnożenie na wierzchołek."),
            code("GLSL ES 3.00", "vertex shader z pełnym MVP", `#version 300 es
in vec3 aPosition;

uniform mat4 uModel;
uniform mat4 uViewProjection;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  gl_Position = uViewProjection * world;
}`),
            code("JavaScript", "perspektywa, widok i uniformy", `import { mat4, vec3 } from "gl-matrix";

const projection = mat4.create();
const view = mat4.create();
const viewProjection = mat4.create();
const model = mat4.create();

function updateCamera(aspect) {
  const fov = Math.PI / 4;              // 45°
  const near = 0.1;
  const far = 100.0;

  mat4.perspective(projection, fov, aspect, near, far);

  const eye = [0, 2, 6];
  const target = [0, 0, 0];
  const up = [0, 1, 0];
  mat4.lookAt(view, eye, target, up);

  mat4.multiply(viewProjection, projection, view);
  gl.uniformMatrix4fv(uViewProjection, false, viewProjection);
}`),
            h("Po co podział przez w"),
            p("Po pomnożeniu przez macierz projekcji wierzchołek ma współrzędną w równą (ujemnej) odległości od kamery. GPU dzieli x, y i z przez w, dzięki czemu dalsze obiekty maleją. Jeśli sam napiszesz macierz projekcji i zapomnisz o w, perspektywa zniknie — obiekty pozostaną tej samej wielkości niezależnie od odległości."),
            table(["Przestrzeń", "Zakres", "Co oznacza"], [
              ["Lokalna", "dowolny", "Współrzędne z pliku modelu."],
              ["Świat", "dowolny", "Pozycje obiektów w scenie."],
              ["Widok", "dowolny", "Kamera w początku, patrzy w -Z."],
              ["Clip", "-w…w", "Po MVP, przed podziałem przez w."],
              ["NDC", "-1…1", "Po podziale; tu trafia rasteryzacja."],
              ["Okno", "piksele", "Po viewport i depth range."]
            ]),
            h("Perspektywa i ortonormalność"),
            p("mat4.perspective tworzy rzut perspektywiczny z polem widzenia pionowym. aspect to szerokość/wysokość. near i far muszą być dodatnie, a near nie może być zerem. Dla UI i cieni kierunkowych częściej używa się mat4.ortho, które nie zmienia rozmiaru wraz z odległością i mapuje prostopadłościan na NDC."),
            code("JavaScript", "ortograficzny rzut dla cienia kierunkowego", `const lightProjection = mat4.create();
mat4.ortho(lightProjection, -10, 10, -10, 10, 0.1, 50);

const lightView = mat4.create();
mat4.lookAt(lightView, [8, 12, 8], [0, 0, 0], [0, 1, 0]);

const lightViewProjection = mat4.create();
mat4.multiply(lightViewProjection, lightProjection, lightView);`),
            h("Funkcje projekcji"),
            api("mat4.perspective()", "mat4.perspective(out, fovy, aspect, near, far)", "Buduje macierz rzutu perspektywicznego. fovy to pełny kąt pionowy w radianach, aspect stosunek szerokości do wysokości, near i far dodatnie odległości. Zbyt duży stosunek far/near pogarsza precyzję bufora głębi i powoduje z-fighting."),
            api("mat4.ortho()", "mat4.ortho(out, left, right, bottom, top, near, far)", "Buduje rzut ortograficzny bez perspektywy. Doskonały do 2D, UI, cieni kierunkowych i debugowania. Zakres near/far mapuje się na -1…1 (lub 0…1 w niektórych konwencjach), więc dobierz go do sceny."),
            api("mat4.lookAt()", "mat4.lookAt(out, eye, center, up)", "Tworzy macierz widoku dla kamery w eye patrzącej na center, z wektorem up. Jeśli eye == center lub up jest równoległe do kierunku patrzenia, macierz jest zdegenerowana i obraz znika. Normalizuj up i nie ustawiaj go w osi patrzenia."),
            api("gl.viewport()", "gl.viewport(x, y, width, height)", "Mapuje NDC na prostokąt w buforze. To nie jest część MVP, ale bez zgodności viewportu z aspect ratio obraz będzie rozciągnięty. Po resize ustawiaj oba: aspect w macierzy projekcji i viewport w pikselach."),
            note("Kolejność projekcji i widoku", "viewProjection = projection * view. Odwrotna kolejność daje nonsens. Możesz też przekazać do shadera osobno modelView i projection, ale łączenie ich zmniejsza liczbę uniformów i mnożeń."),
            warn("Z-fighting to nie „bug tekstur”. Gdy near jest bardzo mały, a far duży, precyzja głębi skupia się blisko kamery. Zwiększ near, zmniejsz far albo użyj odwróconej głębi z float bufferem — ale to już temat zaawansowany."),
            exercise("Trzy rzuty", "Poza platformą narysuj sześcian i przełączaj projekcję między perspective a ortho. Dodaj suwak near/far i sprawdź, kiedy pojawia się z-fighting na dwóch bliskich ścianach.", "Perspektywa maleje z odległością", "Orto nie zmienia rozmiaru", "Zbyt mały near pogarsza głębię")
          ])
        ]
      },
      {
        title: "Kamera i normalne",
        lessons: [
          l("g4-03", "Kamera orbit i macierz widoku", 60, 65, "Yaw, pitch, dystans i budowa view matrix bez biblioteki.", [
            lead("Kamera to nie obiekt w scenie — to odwrotność transformacji, która przenosi świat do układu oka. Najprostsza kamera orbit krąży wokół celu po sferze."),
            p("Pozycję kamery wyznacza kąt poziomy (yaw), pionowy (pitch) i dystans. Ogranicz pitch do przedziału bliskiego -90…90°, inaczej kamera przechodzi przez biegun i „przewraca się”. Z pozycji i celu budujesz macierz lookAt. Alternatywnie utrzymujesz kwaternion orientacji i liczysz wektory bazowe — to lepsze dla swobodnego latania."),
            code("JavaScript", "kamera orbit bez zewnętrznej biblioteki", `const camera = {
  target: [0, 0, 0],
  yaw: Math.PI * 0.25,
  pitch: Math.PI * 0.15,
  distance: 6
};

function cameraPosition(c) {
  const cp = Math.cos(c.pitch);
  return [
    c.target[0] + c.distance * cp * Math.sin(c.yaw),
    c.target[1] + c.distance * Math.sin(c.pitch),
    c.target[2] + c.distance * cp * Math.cos(c.yaw)
  ];
}

function updateView(c) {
  const eye = cameraPosition(c);
  mat4.lookAt(view, eye, c.target, [0, 1, 0]);
  mat4.multiply(viewProjection, projection, view);
}

canvas.addEventListener("pointermove", (e) => {
  if (e.buttons !== 1) return;
  camera.yaw -= e.movementX * 0.005;
  camera.pitch = Math.max(-1.45, Math.min(1.45,
    camera.pitch - e.movementY * 0.005
  ));
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  camera.distance = Math.max(1.5, Math.min(30,
    camera.distance * (1 + Math.sign(e.deltaY) * 0.1)
  ));
}, { passive: false });`),
            h("View matrix jako odwrotność"),
            p("Macierz widoku to odwrotność macierzy transformacji kamery. Jeśli kamera ma pozycję p i orientację R, to view = inverse(T(p) * R). lookAt robi to samo bezpośrednio: buduje trzy osie (right, up, forward) i wpisuje je w kolumny macierzy. Dzięki temu obiekty są transformowane do układu, w którym kamera jest w początku i patrzy w -Z."),
            h("Funkcje kamery"),
            api("mat4.lookAt()", "mat4.lookAt(out, eye, center, up)", "Buduje macierz widoku. Wektor up nie musi być prostopadły do kierunku patrzenia, ale nie może być równoległy. Wynik jest macierzą 4×4 z rotacją i translacją, gotową do pomnożenia przez projekcję."),
            api("mat4.invert()", "mat4.invert(out, a) → mat4 | null", "Odwraca macierz. Zwraca null, jeśli macierz jest osobliwa (np. zerowa skala). Do odwrócenia transformacji kamery używaj raczej lookAt lub jawnego inverse, bo invert bywa kosztowny i mniej stabilny numerycznie."),
            api("vec3.normalize()", "vec3.normalize(out, a)", "Normalizuje wektor. Przydatne do kierunku patrzenia, osi kamery i wektorów świateł. Dla wektora zerowego wynik jest nieokreślony — zabezpiecz przypadek, gdy eye == target."),
            api("vec3.cross()", "vec3.cross(out, a, b)", "Iloczyn wektorowy. Używany do budowy prawej osi kamery (forward × up) i układu TBN. Kolejność argumentów decyduje o znaku — w prawoskrętnym układzie right = normalize(cross(forward, up))."),
            note("Stopnie czy radiany?", "GLSL i funkcje trygonometryczne używają radianów. Twoje UI może pokazywać stopnie, ale przed przekazaniem do macierzy przeliczone jest radians = degrees * Math.PI / 180."),
            warn("Nie aktualizuj kamery w handlerze zdarzeń, jeśli możesz zebrać dane i przetworzyć je w klatce. Zdarzenia pointermove mogą przychodzić częściej niż klatki, a każda zmiana macierzy i uniformu to dodatkowa praca. Zbieraj delty, stosuj w update()."),
            exercise("Orbita z ograniczeniami", "Poza platformą dodaj kamerę orbit do sceny z sześcianem. Zablokuj pitch, dodaj zoom i przycisk reset. Sprawdź, czy obraz nie „przeskakuje” przy przejściu przez biegun.", "Pitch jest ograniczony", "Zoom nie pozwala wejść w obiekt", "Reset przywraca domyślny widok")
          ]),
          l("g4-04", "Normalne i macierz normalnych", 55, 65, "Dlaczego nie wystarczy pomnożyć normalnej przez model matrix.", [
            lead("Normalna to kierunek prostopadły do powierzchni. Gdy model jest skalowany nieuniformowo, zwykłe przekształcenie przestaje ją zachowywać — potrzebna jest macierz normalnych."),
            p("Przy skalowaniu (2, 1, 1) normalna skierowana po skosie zostanie „ściągnięta” w złym kierunku, jeśli pomnożysz ją przez tę samą macierz co pozycję. Poprawna transformacja normalnej używa odwrotności transpozycji górnego lewego bloku 3×3 macierzy modelu. Dla czystego obrotu i jednorodnego skalowania wystarczy sama rotacja, ale jednolita formuła jest bezpieczniejsza."),
            code("JavaScript", "normalMatrix 3×3 z model matrix", `import { mat3, mat4 } from "gl-matrix";

const normalMatrix = mat3.create();

function updateModel(model) {
  // wyciągnij górny lewy blok 3x3
  mat3.fromMat4(normalMatrix, model);
  // odwróć i transponuj
  mat3.invert(normalMatrix, normalMatrix);
  mat3.transpose(normalMatrix, normalMatrix);

  gl.uniformMatrix3fv(uNormalMatrix, false, normalMatrix);
}`),
            h("Kierunek, nie punkt"),
            p("Normalną przekształcasz jak wektor kierunkowy (w = 0), a nie punkt (w = 1). W shaderze używaj macierzy 3×3, żeby nie przypadkowo dodać translacji. Po transformacji zawsze normalizuj — interpolacja i skalowanie zmieniają długość, a dot() z niejednostkową normalną daje błędne oświetlenie."),
            code("GLSL ES 3.00", "normalna w przestrzeni świata", `in vec3 aNormal;
uniform mat3 uNormalMatrix;
out vec3 vNormal;

void main() {
  vNormal = normalize(uNormalMatrix * aNormal);
  // ...
}`),
            h("Dwie strony i winding"),
            p("Normalna ma znak. Jeśli model jest odbity przez ujemną skalę, winding trójkątów się odwraca, a normalne mogą wskazywać w środek. Wtedy albo poprawiasz dane, albo używasz gl.frontFace(gl.CW) i odwracasz normalne w shaderze. Nie ukrywaj tego przez wyłączenie cullingu — to maskuje problem i psuje oświetlenie."),
            table(["Transformacja", "Co z normalną", "Uwagi"], [
              ["Translacja", "Bez zmian", "Normalna to kierunek, translacja jej nie dotyczy."],
              ["Obrót", "Obróć tak samo", "Zachowuje prostopadłość."],
              ["Jednolite skalowanie", "Obróć i znormalizuj", "Kierunek bez zmian."],
              ["Nieuniformowe skalowanie", "Odwrotność transpozycji", "Inaczej normalna przestaje być prostopadła."],
              ["Odbicie (ujemna skala)", "Odwróć znak / winding", "Uważaj na culling i strony materiału."]
            ]),
            h("Funkcje normalnych"),
            api("mat3.normalFromMat4()", "mat3.normalFromMat4(out, a) → mat3 | null", "Oblicza macierz normalnych bezpośrednio z macierzy 4×4: bierze górny blok 3×3, odwraca i transponuje. Zwraca null dla macierzy osobliwej. To wygodniejszy odpowiednik ręcznego fromMat4 + invert + transpose."),
            api("mat3.transpose()", "mat3.transpose(out, a)", "Transponuje macierz 3×3. W połączeniu z inverse daje macierz normalnych. Transpozycja sama w sobie nie odwraca — kolejność inverse, potem transpose, jest istotna."),
            api("normalize() (GLSL)", "normalize(v) → vecN", "Sprowadza wektor do długości 1. Normalizuj normalne po interpolacji we fragment shaderze, bo interpolacja między wierzchołkami nie zachowuje długości. Dla wektora zerowego wynik jest nieokreślony."),
            api("dot() (GLSL)", "dot(a, b) → float", "Iloczyn skalarny. W oświetleniu daje cosinus kąta między normalną a kierunkiem światła. Wartości ujemne oznaczają światło z tyłu — usually odcinasz je przez max(dot, 0.0)."),
            note("Normalne z mapy", "W normal mappingu normalna z tekstury jest w przestrzeni stycznej (TBN), a nie świata. Musisz zbudować bazę z position, UV i normalnej, a następnie przekształcić wektor. To temat osobny, ale macierz normalnych jest jego fundamentem."),
            warn("Nie normalizuj normalnej w vertex shaderze i nie zostawiaj tego tak we fragment shaderze. Interpolacja zmienia długość, więc normalize musi być po interpolacji — inaczej dostaniesz ciemniejsze lub jaśniejsze plamy na dużych trójkątach."),
            exercise("Zepsuj i napraw", "Poza platformą narysuj rozciągnięty sześcian z nieuniformowym skalowaniem i oświetleniem. Najpierw użyj model matrix do normalnych, a potem macierzy normalnych. Zapisz różnicę w wyglądzie ścian.", "Widać błąd przy skalowaniu nieuniformowym", "Normalna macierz przywraca poprawne światło", "Winding pozostaje poprawny")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: transformacje i kamera",
      questions: [
        {
          q: "Gdzie w tablicy 16 liczb column-major znajduje się translacja?",
          options: ["Indeksy 3, 7, 11", "Indeksy 12, 13, 14", "Indeksy 0, 1, 2", "Indeks 15"],
          answer: 1,
          explain: "Translacja zajmuje czwartą kolumnę, czyli indeksy 12–14. W layoutcie row-major byłaby w 3, 7, 11."
        },
        {
          q: "Co robi podział przez w po projekcji?",
          options: ["Obraca kamerę", "Daje efekt perspektywy i mapuje do NDC", "Usuwa trójkąty z tyłu", "Ustawia viewport"],
          answer: 1,
          explain: "Podział przez w zmniejsza dalsze obiekty i przenosi współrzędne do NDC. Bez niego rzut perspektywiczny nie działa."
        },
        {
          q: "Dlaczego do normalnych używamy odwrotności transpozycji?",
          options: ["Bo normalne są krótsze", "Aby zachować prostopadłość przy nieuniformowym skalowaniu", "Bo WebGL wymaga transpozycji", "Aby przyspieszyć shader"],
          answer: 1,
          explain: "Przy nieuniformowym skalowaniu zwykła transformacja zaburza prostopadłość. Odwrotność transpozycji ją zachowuje."
        },
        {
          q: "Jaki wektor up jest niedozwolony w lookAt?",
          options: ["[0, 1, 0]", "Równoległy do kierunku patrzenia", "Znormalizowany", "Prostopadły do kierunku patrzenia"],
          answer: 1,
          explain: "Gdy up jest równoległe do kierunku patrzenia, iloczyn wektorowy daje zero i macierz jest zdegenerowana."
        }
      ]
    }
  });
})();
