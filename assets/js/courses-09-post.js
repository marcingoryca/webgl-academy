/* TRIAD — kurs 09: Post-processing */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "post",
    title: "Post-processing",
    subtitle: "Pełnoekranowe przebiegi, ping-pong, bloom i efekty ekranowe.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#0e7490", "#a855f7"],
    motif: "post",
    icon: "image",
    description: "Po renderze sceny obraz staje się teksturą, na której można pracować. Kurs pokazuje, jak zbudować łańcuch efektów: od pełnoekranowego trójkąta przez render targets po bloom, FXAA i SSAO.",
    outcomes: [
      "Rysujesz pełnoekranowy przebieg bez geometrii sceny.",
      "Budujesz łańcuch render targetów z podwójnym buforowaniem.",
      "Implementujesz bloom, FXAA i rozumiesz ideę SSAO."
    ],
    modules: [
      {
        title: "Ekran jako tekstura",
        lessons: [
          l("g9-01", "Pełnoekranowy trójkąt", 50, 60, "Dlaczego trójkąt, a nie quad, i jak uniknąć macierzy.", [
            lead("Post-processing zaczyna się od jednego draw calla, który wypełnia ekran. Nie potrzebuje kamery ani modelu — wystarczy trójkąt w clip space."),
            p("Najprostszy pełnoekranowy przebieg to quad z dwóch trójkątów albo pojedynczy duży trójkąt. Trójkąt jest lepszy: trzy wierzchołki zamiast sześciu, brak szwu na przekątnej i mniej pracy przy rasteryzacji krawędzi. Wierzchołki umieszczasz w NDC tak, aby obejmowały cały ekran: (-1,-1), (3,-1), (-1,3). Fragment shader i tak oblicza UV z pozycji."),
            code("GLSL ES 3.00", "vertex shader pełnoekranowy", `#version 300 es

out vec2 vUv;

void main() {
  // trójkąt obejmujący NDC: (-1,-1), (3,-1), (-1,3)
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );

  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}`),
            p("W WebGL2 możesz użyć gl_VertexID i nie potrzebujesz żadnego bufora ani VAO. W WebGL1 musisz mieć atrybut z trzema pozycjami albo wygenerować quad. To jeden z niewielu przypadków, gdzie rysowanie bez danych wierzchołkowych jest w pełni poprawne."),
            code("GLSL ES 3.00", "fragment shader z efektem sepii", `#version 300 es
precision highp float;

uniform sampler2D uScene;
uniform float uTime;

in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 color = texture(uScene, vUv);

  vec3 sepia = vec3(
    dot(color.rgb, vec3(0.393, 0.769, 0.189)),
    dot(color.rgb, vec3(0.349, 0.686, 0.168)),
    dot(color.rgb, vec3(0.272, 0.534, 0.131))
  );

  outColor = vec4(mix(color.rgb, sepia, 0.8), 1.0);
}`),
            h("Stan przy pełnoekranowym przebiegu"),
            p("Wyłącz test głębi i culling, ustaw viewport na cały canvas i zbindowuj docelowy framebuffer. Jeśli tego nie zrobisz, trójkąt może zostać odrzucony przez culling albo zasłonięty przez resztki bufora głębi. Po przebiegu przywróć stan, którego oczekuje reszta renderera."),
            code("JavaScript", "bezpieczne rysowanie fullscreen", `gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
gl.disable(gl.DEPTH_TEST);
gl.disable(gl.CULL_FACE);
gl.disable(gl.BLEND);

gl.useProgram(postProgram);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
gl.uniform1i(uScene, 0);

gl.bindVertexArray(emptyVao); // WebGL2: pusty VAO wystarcza
gl.drawArrays(gl.TRIANGLES, 0, 3);
gl.bindVertexArray(null);`),
            h("Funkcje i pojęcia"),
            api("gl_VertexID", "gl_VertexID (GLSL ES 3.00)", "Wbudowany numer wierzchołka w draw callu. W WebGL2 pozwala wygenerować pełnoekranowy trójkąt bez bufora. W WebGL1 niedostępny — trzeba użyć atrybutu albo rozszerzenia."),
            api("WebGL2RenderingContext.bindVertexArray(null)", "gl.bindVertexArray(null)", "W WebGL2 draw call wymaga jakiegoś VAO, nawet jeśli shader nie czyta atrybutów. Pusty VAO jest poprawny. W WebGL1 domyślne VAO istnieje zawsze."),
            api("WebGLRenderingContext.disable()", "gl.disable(gl.DEPTH_TEST)", "Wyłącza test głębi dla przebiegu ekranowego. Pełnoekranowy trójkąt ma stałą głębokość i nie powinien być porównywany z resztkami sceny. Pamiętaj o przywróceniu stanu po zakończeniu."),
            api("texture() w fragment shaderze", "texture(uScene, vUv)", "Próbkuje teksturę sceny. vUv musi być w zakresie 0–1; poza nim zachowanie zależy od wrap. Dla render targetów ustaw CLAMP_TO_EDGE, żeby krawędzie nie powtarzały obrazu."),
            note("UV a orientacja", "Tekstura render targetu ma początek w lewym dolnym rogu, więc vUv = 0 odpowiada dołowi. Jeśli obraz jest odwrócony, albo odwróć UV w shaderze, albo pamiętaj o tym przy uploadzie. Nie mieszaj konwencji w różnych efektach."),
            warn("Nie zostawiaj włączonego scissora ani blendowania po efekcie. Kolejna klatka może odziedziczyć stan i rysować tylko w wycinku albo mieszać kolory w nieoczekiwany sposób."),
            exercise("Pierwszy efekt", "Poza platformą wyrenderuj scenę do tekstury i nałóż na nią efekt sepii. Sprawdź, czy pełnoekranowy trójkąt pokrywa cały canvas i czy po efekcie wracasz do normalnego stanu.", "Obraz wypełnia ekran bez szwów", "Efekt nie zależy od kamery", "Stan jest przywrócony po przebiegu")
          ]),
          l("g9-02", "Ping-pong i łańcuch render targetów", 60, 70, "Dwa bufory, brak sprzężenia zwrotnego i zarządzanie rozmiarem.", [
            lead("Efekty łańcuchowe potrzebują dwóch tekstur. Renderujesz z jednej, zapisujesz do drugiej, podmieniasz i powtarzasz."),
            p("Nie możesz próbkować tekstury, do której jednocześnie renderujesz. Dlatego utrzymujesz parę render targetów A i B. Przebieg 1 czyta scenę i pisze do A. Przebieg 2 czyta A i pisze do B. Przebieg 3 czyta B i pisze do A. Na końcu kompozytujesz wynik na ekran. To ping-pong."),
            code("JavaScript", "klasa pary render targetów", `function createPair(gl, width, height) {
  return {
    a: createRenderTarget(gl, width, height),
    b: createRenderTarget(gl, width, height),
    width,
    height
  };
}

function swap(pair) {
  const tmp = pair.a;
  pair.a = pair.b;
  pair.b = tmp;
}

function resizePair(gl, pair, width, height) {
  if (pair.width === width && pair.height === height) return;
  destroyTarget(gl, pair.a);
  destroyTarget(gl, pair.b);
  pair.a = createRenderTarget(gl, width, height);
  pair.b = createRenderTarget(gl, width, height);
  pair.width = width;
  pair.height = height;
}`),
            h("Łańcuch efektów"),
            steps(
              "Renderuj scenę do targetu sceny.",
              "Przebieg jasności: scena → A.",
              "Rozmycie poziome: A → B.",
              "Rozmycie pionowe: B → A.",
              "Kompozyt: scena + A → ekran, z tonemappingiem."
            ),
            p("Każdy przebieg to pełnoekranowy trójkąt i zmiana programu. Koszt zależy od rozdzielczości i liczby próbek. Warto używać mniejszych tekstur dla rozmyć (half resolution), a pełnej rozdzielczości tylko dla finałnej kompozycji. Pamiętaj o proporcjach UV przy zmianie rozmiaru."),
            code("JavaScript", "łańcuch bloom bez sprzężenia zwrotnego", `renderSceneTo(sceneTarget);

// bright pass
bindTarget(brightTarget);
drawFullscreen(brightProgram, sceneTarget.color);

// blur H
bindTarget(blurTargetA);
drawFullscreen(blurProgram, brightTarget.color, { direction: [1, 0] });

// blur V
bindTarget(blurTargetB);
drawFullscreen(blurProgram, blurTargetA.color, { direction: [0, 1] });

// composite na ekran
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
drawComposite(sceneTarget.color, blurTargetB.color);`),
            h("Funkcje render targetów"),
            api("WebGLRenderingContext.framebufferTexture2D()", "gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)", "Podłącza teksturę jako cel koloru. W łańcuchu efektów każdy target ma własną teksturę. Po zmianie rozmiaru trzeba odłączyć starą teksturę i podłączyć nową albo odtworzyć framebuffer."),
            api("WebGLRenderingContext.clear() — cel offscreen", "gl.clear(gl.COLOR_BUFFER_BIT)", "Czyści aktualnie zbindowany framebuffer. Jeśli zapomnisz wyczyścić target, zobaczysz pozostałości poprzedniej klatki. Dla targetów bez głębi nie ma sensu czyścić DEPTH_BUFFER_BIT."),
            api("WebGLRenderingContext.texParameteri() — CLAMP_TO_EDGE", "gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)", "Dla tekstur ekranowych ustaw CLAMP_TO_EDGE na obu osiach. REPEAT przy próbkowaniu poza zakresem może powtórzyć obraz i stworzyć dziwne pasy na krawędziach."),
            note("Rozdzielczość efektu", "Bloom i SSAO często liczy się w połowie rozdzielczości. To zmniejsza koszt fill rate i wygładza wynik. Kompozyt w pełnej rozdzielczości, żeby nie stracić ostrości sceny."),
            warn("Zmiana rozmiaru canvasu wymaga odtworzenia wszystkich targetów. Jeśli tylko zmienisz viewport, tekstury pozostaną stare i obraz będzie rozciągnięty lub niekompletny. Podłącz resize do łańcucha tak samo jak do sceny."),
            exercise("Dwa efekty", "Poza platformą zbuduj łańcuch: scena → sepia → rozmycie → ekran. Użyj dwóch targetów i podmieniaj je. Sprawdź, czy nie ma błędów INVALID_OPERATION i czy resize nie psuje obrazu.", "Brak sprzężenia zwrotnego", "Łańcuch działa po resize", "Każdy efekt ma własny program")
          ])
        ]
      },
      {
        title: "Efekty",
        lessons: [
          l("g9-03", "Bloom, HDR i tonemapping", 65, 75, "Jasne obszary, rozmycie i kompresja zakresu dynamicznego.", [
            lead("Bloom sprawia, że jasne obszary „świecą”. To nie rozmycie całego obrazu, tylko wyodrębnienie jasnych pikseli, rozmycie ich i dodanie z powrotem."),
            p("W scenie HDR wartości mogą przekraczać 1. Bright pass zostawia tylko te powyżej progu, często z miękkim przejściem. Następnie rozmywa je kilkoma przebiegami (najlepiej separable Gaussian) i dodaje do oryginału. Na końcu tonemapping kompresuje całość do 0–1 i koduje do sRGB."),
            code("GLSL ES 3.00", "bright pass z miękkim progiem", `uniform sampler2D uScene;
uniform float uThreshold;
uniform float uSoftKnee;

in vec2 vUv;
out vec4 outColor;

void main() {
  vec3 c = texture(uScene, vUv).rgb;
  float brightness = max(c.r, max(c.g, c.b));
  float knee = uThreshold * uSoftKnee;
  float soft = clamp(brightness - uThreshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.0001);
  float contribution = max(soft, brightness - uThreshold) / max(brightness, 0.0001);
  outColor = vec4(c * contribution, 1.0);
}`),
            code("GLSL ES 3.00", "separowalne rozmycie Gaussa 9 próbek", `uniform sampler2D uSource;
uniform vec2 uDirection; // (1/w, 0) lub (0, 1/h)

in vec2 vUv;
out vec4 outColor;

void main() {
  float weights[5] = float[](0.227027, 0.194594, 0.121621, 0.054054, 0.016216);
  vec3 sum = texture(uSource, vUv).rgb * weights[0];

  for (int i = 1; i < 5; i++) {
    vec2 offset = uDirection * float(i);
    sum += texture(uSource, vUv + offset).rgb * weights[i];
    sum += texture(uSource, vUv - offset).rgb * weights[i];
  }

  outColor = vec4(sum, 1.0);
}`),
            h("Dlaczego separable"),
            p("Rozmycie 2D o promieniu r wymaga (2r+1)² próbek. Rozdzielenie na dwa przebiegi 1D daje 2(2r+1) próbek — przy r = 4 to 81 kontra 18. Dlatego każdy poważny blur w post-processingu jest separowalny. Możesz też użyć downsamplingu i rozmywać mniejszą teksturę."),
            table(["Etap", "Rozdzielczość", "Uwagi"], [
              ["Scena HDR", "pełna", "RGBA16F, wartości > 1."],
              ["Bright pass", "1/2", "Próg i soft knee."],
              ["Blur H", "1/2", "Kierunek poziomy."],
              ["Blur V", "1/2", "Kierunek pionowy."],
              ["Kompozyt", "pełna", "Scena + bloom, tonemapping, sRGB."]
            ]),
            h("Funkcje bloomu"),
            api("EXT_color_buffer_float", "gl.getExtension(\"EXT_color_buffer_float\")", "Wymagane do renderowania do RGBA16F/RGBA32F w WebGL2. Bez tego framebuffer HDR może być niekompletny. Sprawdź też możliwość blendowania do floatów, jeśli łączysz przebiegi."),
            api("texture() z biasem", "texture(uSource, uv, bias)", "Trzeci argument przesuwa poziom mipmapy. W bloomie rzadko potrzebny, ale przydaje się do rozmycia w oparciu o mipmapy. Wymaga tekstury z mipmapami i filtra mipmapowego."),
            api("smoothstep()", "smoothstep(edge0, edge1, x)", "Miękkie przejście progowe. W bright pass pozwala uniknąć ostrego cięcia jasności, które wygląda jak obwódka. Uważaj na edge0 == edge1."),
            note("Bloom to nie mgła", "Dodawanie rozmycia całego obrazu daje efekt „mgły” i szarzyznę. Bright pass i kompozycja addytywna są kluczowe. Warto też ograniczyć bloom do jasnych źródeł światła, a nie do całej sceny."),
            warn("Tonemapping musi być ostatnim krokiem przed sRGB. Jeśli nałożysz bloom po tonemappingu, jasne obszary stracą zakres i efekt będzie płaski. Kolejność: liniowe światło → bloom → tonemap → sRGB."),
            exercise("Bloom w połowie rozdzielczości", "Poza platformą dodaj do sceny jasny obiekt (np. kulę emisyjną) i zaimplementuj bloom. Porównaj wersję full-res i half-res pod kątem jakości i czasu klatki.", "Jasne obszary świecą", "Ciemne pozostają ciemne", "Tonemapping jest na końcu")
          ]),
          l("g9-04", "FXAA, SSAO i efekty ekranowe", 70, 75, "Tanie wygładzanie krawędzi i przybliżone cienie kontaktowe.", [
            lead("Post-processing nie tylko upiększa. FXAA wygładza krawędzie bez MSAA, a SSAO dodaje cień w załamaniach geometrii, którego nie ma w klasycznym oświetleniu."),
            p("FXAA analizuje luminancję sąsiednich pikseli i przesuwa próbkę wzdłuż krawędzi. Działa w jednym przebiegu, jest tani, ale rozmywa drobne detale i tekst. SSAO próbkuje bufor głębi wokół piksela, porównuje głębokości i szacuje, ile promieni zostało zasłoniętych. Wynik mnoży się przez ambient, rzadko przez całe oświetlenie."),
            code("GLSL ES 3.00", "uproszczone FXAA (luminancja)", `uniform sampler2D uScene;
uniform vec2 uTexel;

in vec2 vUv;
out vec4 outColor;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec3 nw = texture(uScene, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
  vec3 ne = texture(uScene, vUv + vec2( 1.0, -1.0) * uTexel).rgb;
  vec3 sw = texture(uScene, vUv + vec2(-1.0,  1.0) * uTexel).rgb;
  vec3 se = texture(uScene, vUv + vec2( 1.0,  1.0) * uTexel).rgb;
  vec3 m  = texture(uScene, vUv).rgb;

  float lNW = luma(nw), lNE = luma(ne), lSW = luma(sw), lSE = luma(se), lM = luma(m);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  float range = lMax - lMin;

  if (range < 0.08) {
    outColor = vec4(m, 1.0);
    return;
  }

  vec2 dir = vec2(
    -((lNW + lNE) - (lSW + lSE)),
     ((lNW + lSW) - (lNE + lSE))
  );
  float dirReduce = max((lNW + lNE + lSW + lSE) * 0.25 * 0.125, 1.0 / 128.0);
  float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
  dir = clamp(dir * rcpDirMin, -8.0, 8.0) * uTexel;

  vec3 a = 0.5 * (
    texture(uScene, vUv + dir * (1.0 / 3.0 - 0.5)).rgb +
    texture(uScene, vUv + dir * (2.0 / 3.0 - 0.5)).rgb
  );
  vec3 b = a * 0.5 + 0.25 * (
    texture(uScene, vUv - dir * 0.5).rgb +
    texture(uScene, vUv + dir * 0.5).rgb
  );

  float lB = luma(b);
  outColor = vec4((lB < lMin || lB > lMax) ? a : b, 1.0);
}`),
            h("SSAO w skrócie"),
            p("Dla każdego piksela odtwarzasz pozycję w przestrzeni widoku z głębi, budujesz półkule próbek wokół normalnej i sprawdzasz, ile z nich jest zasłoniętych przez geometrię. Wynik rozmywasz, bo surowy SSAO jest ziarnisty. Potrzebujesz bufora normalnych albo rekonstrukcji normalnej z głębi. Koszt rośnie z liczbą próbek — 8–16 to typowy kompromis."),
            code("GLSL ES 3.00", "szkic SSAO z próbkami w półkuli", `uniform sampler2D uDepth;
uniform sampler2D uNoise;
uniform vec3 uKernel[16];
uniform mat4 uProjection;
uniform vec2 uResolution;

float reconstructZ(vec2 uv) {
  float d = texture(uDepth, uv).r;
  vec4 clip = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  vec4 view = inverse(uProjection) * clip;
  return view.z / view.w;
}

float ao(vec3 viewPos, vec3 normal, vec2 uv) {
  float occlusion = 0.0;
  for (int i = 0; i < 16; i++) {
    vec3 samplePos = viewPos + uKernel[i] * 0.5;
    vec4 projected = uProjection * vec4(samplePos, 1.0);
    vec2 sampleUv = projected.xy / projected.w * 0.5 + 0.5;
    float sampleDepth = reconstructZ(sampleUv);
    float rangeCheck = smoothstep(0.0, 1.0, 0.5 / abs(viewPos.z - sampleDepth));
    occlusion += (sampleDepth <= samplePos.z + 0.02 ? 1.0 : 0.0) * rangeCheck;
  }
  return 1.0 - occlusion / 16.0;
}`),
            h("Funkcje efektów"),
            api("sampler2D — odczyt głębi", "uniform sampler2D uDepth; texture(uDepth, uv).r", "Głębia w teksturze jest zapisana w zakresie 0–1. Aby odtworzyć pozycję, trzeba ją zlinearyzować za pomocą near/far albo odwrócić macierz projekcji. SSAO wymaga tekstury głębi, nie zwykłego bufora."),
            api("inverse() (GLSL ES 3.00)", "inverse(mat4) → mat4", "Odwraca macierz w shaderze. Wygodne do rekonstrukcji pozycji, ale kosztowne — lepiej przekazać inverse projection jako uniform, jeśli używasz jej dla każdego piksela."),
            api("textureOffset()", "textureOffset(sampler, uv, ivec2 offset) → vec4", "Próbkuje z całkowitym offsetem w texelach. Przydatne w filtrach i efektach, gdzie chcesz uniknąć błędów zaokrągleń. Wymaga WebGL2."),
            note("Kolejność efektów", "FXAA najlepiej działa na końcu, po tonemappingu, gdy obraz jest już w sRGB. SSAO musi być liczone przed oświetleniem lub jako mnożnik ambientu. Bloom przed tonemappingiem. Zła kolejność potrafi zniszczyć zysk z każdego efektu."),
            warn("Efekty ekranowe nie zastąpią geometrii. SSAO nie tworzy prawdziwych cieni, FXAA nie naprawi brakującego MSAA w scenie o wysokim kontraście, a bloom nie doda źródeł światła. Używaj ich świadomie."),
            exercise("FXAA i SSAO", "Poza platformą dodaj FXAA do sceny z ostrymi krawędziami i porównaj z wersją bez. Następnie zaimplementuj uproszczone SSAO na podstawie głębi i nałóż je tylko na ambient. Zapisz, gdzie pojawiają się artefakty.", "FXAA wygładza krawędzie bez rozmycia całości", "SSAO przyciemnia załamania", "Efekty nie psują się po resize")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: post-processing",
      questions: [
        {
          q: "Dlaczego do pełnoekranowego przebiegu używa się trójkąta, a nie quada?",
          options: ["Jest wymagany przez WebGL", "Mniej wierzchołków i brak szwu na przekątnej", "Daje lepszy kolor", "Pozwala uniknąć tekstur"],
          answer: 1,
          explain: "Trójkąt pokrywa ekran trzema wierzchołkami i nie ma wewnętrznej krawędzi, która mogłaby powodować szew."
        },
        {
          q: "Na czym polega ping-pong?",
          options: ["Na rysowaniu dwóch scen", "Na naprzemiennym używaniu dwóch targetów, aby nie próbkować celu", "Na podwójnym buforze głębi", "Na dwóch shaderach"],
          answer: 1,
          explain: "Nie można czytać i pisać tej samej tekstury w jednym przebiegu. Dwa targety naprzemiennie rozwiązują problem."
        },
        {
          q: "Kiedy wykonuje się tonemapping w pipeline z bloomem?",
          options: ["Przed bright pass", "Po bloomie, przed kodowaniem sRGB", "Po sRGB", "W vertex shaderze"],
          answer: 1,
          explain: "Bloom działa na wartościach HDR. Tonemapping kompresuje całość do 0–1 na końcu, przed prezentacją w sRGB."
        },
        {
          q: "Czym różni się SSAO od mapy cieni?",
          options: ["SSAO używa geometrii, mapa cieni głębi", "SSAO przybliża zasłonięcie ambientu z głębi ekranu, mapa cieni liczy widoczność światła", "Nie ma różnicy", "SSAO działa tylko w 2D"],
          answer: 1,
          explain: "SSAO to ekranowe przybliżenie cieni kontaktowych dla ambientu. Mapa cieni to rzeczywisty przebieg z perspektywy światła."
        }
      ]
    }
  });
})();
