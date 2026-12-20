/* TRIAD — kurs 07: Ramy i stan */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "ramy",
    title: "Ramy i stan",
    subtitle: "Framebuffery, głębia, blending i pełna kontrola nad stanem kontekstu.",
    level: "Średni",
    hours: 4,
    palette: ["#0f766e", "#6366f1"],
    motif: "frame",
    icon: "frame",
    description: "Renderowanie do tekstury otwiera drzwi do post-processingu, cieni i refleksji. Kurs tłumaczy framebuffery, test głębi, blending oraz to, jak nie zgubić się w maszynie stanów WebGL.",
    outcomes: [
      "Tworzysz kompletny framebuffer z kolorem i głębią.",
      "Rozumiesz depth test i kolejność rysowania przezroczystych obiektów.",
      "Świadomie zarządzasz stanem, cullingiem i viewportem."
    ],
    modules: [
      {
        title: "Poza ekranem",
        lessons: [
          l("g7-01", "Framebuffery i render targets", 65, 75, "Renderowanie do tekstury, kompletność i zmiana rozmiaru.", [
            lead("Framebuffer to zestaw załączników, do których trafia rasteryzacja. Domyślny framebuffer to canvas, ale możesz stworzyć własny i renderować do tekstury."),
            p("Do framebuffera podłączasz załączniki: kolor (tekstura lub renderbuffer), głębię, stencil, a w WebGL2 wiele kolorów (MRT). Najczęstszy przypadek to jedna tekstura koloru i renderbuffer głębi. Po zbindowaniu framebuffera draw calle trafiają do niego, a nie na ekran. Aby wrócić do canvasu, bindFramebuffer(FRAMEBUFFER, null)."),
            p("Framebuffer nie jest kompletny, jeśli załączniki mają niespójne wymiary, brakuje wymaganego załącznika albo format nie jest renderowalny. Sprawdzaj checkFramebufferStatus po każdym zestawie załączników. Niekompletny framebuffer daje INVALID_FRAMEBUFFER_OPERATION przy draw callu, ale nie zawsze od razu."),
            code("JavaScript", "framebuffer kolor + głębia", `function createRenderTarget(gl, width, height) {
  const color = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, color);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const depth = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("Framebuffer niekompletny: 0x" + status.toString(16));
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { fbo, color, depth, width, height };
}`),
            h("Renderowanie do tekstury"),
            code("JavaScript", "przebieg offscreen i powrót na ekran", `gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
gl.viewport(0, 0, target.width, target.height);
gl.clearColor(0.02, 0.04, 0.08, 1);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
renderScene();

gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
gl.clear(gl.COLOR_BUFFER_BIT);

gl.useProgram(postProgram);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, target.color);
gl.uniform1i(uScene, 0);
drawFullscreenTriangle();`),
            h("Zmiana rozmiaru"),
            p("Po resize canvasu musisz zniszczyć i odtworzyć render targety albo użyć texStorage2D z nowymi wymiarami. Nie zmieniaj rozmiaru tekstury przez texImage2D na istniejącym obiekcie, jeśli jest podłączona do framebuffera — najpierw odłącz. W praktyce najprościej usunąć stare zasoby i stworzyć nowe."),
            h("Funkcje framebuffera"),
            api("WebGLRenderingContext.createFramebuffer()", "gl.createFramebuffer() → WebGLFramebuffer", "Tworzy obiekt framebuffera bez załączników. Sam framebuffer nie ma rozmiaru — wynika on z załączników. Po zakończeniu usuń go przez deleteFramebuffer; załączone tekstury i renderbuffery usuwasz osobno."),
            api("WebGLRenderingContext.framebufferTexture2D()", "gl.framebufferTexture2D(target, attachment, textarget, texture, level)", "Podłącza teksturę jako załącznik. Dla koloru użyj COLOR_ATTACHMENT0, dla głębi DEPTH_ATTACHMENT. textarget to TEXTURE_2D. Poziom musi być 0, jeśli chcesz renderować. Tekstura nie może być jednocześnie źródłem i celem w tym samym draw callu."),
            api("WebGLRenderingContext.framebufferRenderbuffer()", "gl.framebufferRenderbuffer(target, attachment, renderbuffertarget, renderbuffer)", "Podłącza renderbuffer jako załącznik. Renderbuffer jest tańszy od tekstury, gdy nie musisz go próbkować — idealny dla głębi i stencilu. Ma jednak stały format i brak filtrowania."),
            api("WebGLRenderingContext.checkFramebufferStatus()", "gl.checkFramebufferStatus(target) → GLenum", "Zwraca FRAMEBUFFER_COMPLETE lub kod błędu (np. FRAMEBUFFER_INCOMPLETE_ATTACHMENT, FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT, FRAMEBUFFER_UNSUPPORTED). Wywołuj po konfiguracji i po resize. Wartość różna od COMPLETE oznacza, że draw calle będą odrzucane."),
            api("WebGLRenderingContext.bindFramebuffer()", "gl.bindFramebuffer(target, framebuffer | null)", "Wiąże framebuffer jako cel renderowania. null oznacza domyślny framebuffer canvasu. Binding jest częścią stanu. Nie zapomnij przywrócić null przed prezentacją, bo inaczej obraz nie trafi na ekran."),
            note("Framebuffer to nie tekstura", "Framebuffer jest kontenerem referencji. Tekstura koloru może istnieć bez framebuffera, a framebuffer może istnieć bez tekstury (z renderbufferem). Mylenie tych pojęć utrudnia zarządzanie zasobami."),
            warn("Nie czytaj z tekstury, do której właśnie renderujesz. To pętla sprzężenia zwrotnego i INVALID_OPERATION. W post-processingu używaj dwóch tekstur i podmieniaj je (ping-pong)."),
            exercise("Render target", "Poza platformą wyrenderuj scenę do tekstury 512×512, a następnie na pełny ekran nałóż ją z efektem sepii. Sprawdź kompletność framebuffera i to, czy obraz nie jest odwrócony.", "Framebuffer jest kompletny", "Obraz z tekstury pojawia się na ekranie", "Resize nie psuje proporcji")
          ]),
          l("g7-02", "Głębia i stencil", 60, 65, "depthFunc, depthMask, renderbuffer i walka z z-fightingiem.", [
            lead("Bufor głębi decyduje, który fragment jest bliżej kamery. Bez niego kolejność rysowania decyduje o obrazie — a to prawie nigdy nie jest to, czego chcesz."),
            p("Po włączeniu DEPTH_TEST GPU porównuje głębokość fragmentu z wartością w buforze. depthFunc ustawia operator: LESS (domyślnie), LEQUAL, GREATER, ALWAYS. Jeśli test przejdzie, nowa głębokość jest zapisywana — chyba że depthMask(false). To drugie jest kluczowe dla przezroczystości: rysujesz ją bez zapisu głębi, żeby nie zasłaniała obiektów za sobą."),
            code("JavaScript", "typowa konfiguracja 3D", `gl.enable(gl.DEPTH_TEST);
gl.depthFunc(gl.LEQUAL);
gl.depthMask(true);

// obiekty nieprzezroczyste — od dowolnej kolejności, głębia rozstrzyga
renderOpaque();

// przezroczyste — od najdalszego do najbliższego, bez zapisu głębi
gl.depthMask(false);
gl.enable(gl.BLEND);
renderTransparent();
gl.depthMask(true);
gl.disable(gl.BLEND);`),
            h("Precyzja głębi"),
            p("Bufor głębi ma skończoną precyzję. Przy near = 0.01 i far = 1000 większość precyzji skupia się tuż przy kamerze, a odległe powierzchnie walczą o ten sam bit — to z-fighting. Zwiększ near, zmniejsz far, a w razie potrzeby użyj odwróconej głębi i formatu float. Dla cieni i dużych scen pomagają kaskady."),
            code("JavaScript", "głębia jako renderbuffer", `const depth = gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
gl.renderbufferStorage(
  gl.RENDERBUFFER,
  gl.DEPTH_COMPONENT24,
  width,
  height
);

gl.framebufferRenderbuffer(
  gl.FRAMEBUFFER,
  gl.DEPTH_ATTACHMENT,
  gl.RENDERBUFFER,
  depth
);`),
            h("Stencil"),
            p("Stencil to dodatkowy bufor całkowitoliczbowy, używany do masek, portali i efektów obrysu. Działa po teście głębi i przed blendingiem. Włączasz STENCIL_TEST, ustawiasz stencilFunc i stencilOp. W WebGL1 bufor stencilu jest częścią pakietu z głębią (DEPTH_STENCIL), w WebGL2 można użyć osobnych formatów."),
            table(["Funkcja", "Znaczenie", "Typowe użycie"], [
              ["LESS", "Nowy fragment bliżej", "Domyślne dla 3D."],
              ["LEQUAL", "Bliżej lub równo", "Nakładanie dekalów na powierzchnię."],
              ["ALWAYS", "Zawsze przechodzi", "Rysowanie bez testu głębi."],
              ["depthMask(false)", "Nie zapisuj głębi", "Przezroczystość, cząstki, niebo."]
            ]),
            h("Funkcje głębi i stencilu"),
            api("WebGLRenderingContext.enable() / disable()", "gl.enable(gl.DEPTH_TEST) / gl.disable(gl.DEPTH_TEST)", "Włącza lub wyłącza test głębi. Stan jest globalny dla kontekstu i obowiązuje do zmiany. Pamiętaj, że wiele funkcji (DEPTH_TEST, BLEND, CULL_FACE) to niezależne przełączniki — wyłączenie jednego nie resetuje pozostałych."),
            api("WebGLRenderingContext.depthFunc()", "gl.depthFunc(func)", "Ustawia operator porównania głębi: NEVER, LESS, EQUAL, LEQUAL, GREATER, GEQUAL, ALWAYS. Domyślnie LESS. LEQUAL jest przydatne, gdy chcesz nałożyć dekiel na powierzchnię o tej samej głębi."),
            api("WebGLRenderingContext.depthMask()", "gl.depthMask(flag)", "Włącza lub wyłącza zapis do bufora głębi. Test nadal działa, ale wynik nie jest zapisywany. Kluczowe dla przezroczystości i efektów, które mają nie zasłaniać kolejnych obiektów."),
            api("WebGLRenderingContext.clearDepth()", "gl.clearDepth(depth)", "Ustawia wartość, którą clear wpisze do bufora głębi. Domyślnie 1.0 (najdalej). Zmiana na 0.0 bywa używana w odwróconej głębi, ale wymaga spójnej konwencji w projekcji."),
            api("WebGLRenderingContext.stencilFunc()", "gl.stencilFunc(func, ref, mask)", "Ustawia test stencilu: operator, wartość odniesienia i maskę. stencilOp określa, co zrobić przy sukcesie/porażce. Stencil jest rzadziej używany niż głębia, ale niezastąpiony przy maskach i portalach."),
            note("Głębia jest zapisywana tylko przy przejściu testu", "Jeśli fragment zostanie odrzucony przez test głębi, nie zmienia bufora ani koloru, ani głębi. To pozwala rysować scenę w dowolnej kolejności, o ile wszystkie obiekty są nieprzezroczyste."),
            warn("Rysowanie przezroczystych obiektów z zapisem głębi daje dziury i znikające warstwy. Sortuj je od tyłu do przodu i wyłącz zapis głębi. Sortowanie po środku obiektu nie jest idealne, ale dla większości scen wystarcza."),
            exercise("Z-fighting", "Poza platformą narysuj dwie bliskie płaszczyzny i ustaw near = 0.001, far = 1000. Zaobserwuj migotanie, a następnie zwiększ near do 0.1 i porównaj. Dodaj polygonOffset dla dekalów.", "Wiesz, kiedy pojawia się z-fighting", "LEQUAL pomaga przy nakładkach", "depthMask jest wyłączony dla przezroczystości")
          ])
        ]
      },
      {
        title: "Mieszanie i porządek",
        lessons: [
          l("g7-03", "Blending i przezroczystość", 60, 70, "blendFunc, premultiplied alpha, kolejność i addytywne efekty.", [
            lead("Blending łączy kolor fragmentu z kolorem już zapisanym w buforze. To ostatni etap potoku i jednocześnie jeden z najczęstszych powodów, dla których obraz „wygląda źle”."),
            p("Po włączeniu BLEND GPU liczy wynik według równania: source * srcFactor + destination * dstFactor. Domyślnie SRC_ALPHA i ONE_MINUS_SRC_ALPHA dają klasyczną przezroczystość. Addytywne efekty używają SRC_ALPHA i ONE — kolor się sumuje, co świetnie działa dla ognia, iskier i bloomu. blendFuncSeparate pozwala ustawić inne współczynniki dla kanału alfa."),
            code("JavaScript", "trzy tryby blendowania", `// klasyczna przezroczystość
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

// premultiplied alpha — kolor już pomnożony przez alfa
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

// additive — świecenie
gl.blendFunc(gl.SRC_ALPHA, gl.ONE);`),
            h("Premultiplied alpha"),
            p("W premultiplied alpha kanały RGB są już pomnożone przez A. To pozwala poprawnie komponować warstwy i unikać ciemnych obwódek przy filtrowaniu tekstur z przezroczystością. Canvas ma opcję premultipliedAlpha, a tekstury można wgrywać z UNPACK_PREMULTIPLY_ALPHA_WEBGL. Jeśli dane są premultiplied, używaj blendFunc(ONE, ONE_MINUS_SRC_ALPHA) i nie mnóż koloru przez alfa ponownie."),
            table(["Cel", "srcFactor", "dstFactor"], [
              ["Zwykła alfa", "SRC_ALPHA", "ONE_MINUS_SRC_ALPHA"],
              ["Premultiplied", "ONE", "ONE_MINUS_SRC_ALPHA"],
              ["Additive", "SRC_ALPHA", "ONE"],
              ["Mnożenie", "DST_COLOR", "ZERO"],
              ["Ekran", "ONE", "ONE_MINUS_SRC_COLOR"]
            ]),
            p("Kolejność ma znaczenie. Przezroczyste obiekty trzeba rysować od najdalszego do najbliższego, bo blending nie jest przemienny. Sortowanie po środku obiektu jest przybliżeniem — przy dużych, przecinających się powierzchniach mogą zostać artefakty. Dla nich stosuje się sortowanie per trójkąt albo techniki order-independent transparency."),
            h("Funkcje blendingu"),
            api("WebGLRenderingContext.enable(BLEND)", "gl.enable(gl.BLEND)", "Włącza blending dla kolejnych draw calli. Bez tego fragment shader nadpisuje bufor kolorem, a kanał alfa jest ignorowany (zależnie od colorMask). Blending nie działa na głębię — to osobny bufor i osobne testy."),
            api("WebGLRenderingContext.blendFunc()", "gl.blendFunc(srcFactor, dstFactor)", "Ustawia współczynniki dla źródła i celu. Współczynniki mogą zależeć od alfa, koloru źródła lub celu. Domyślnie ONE i ZERO, czyli brak blendingu. Po ustawieniu obowiązują do zmiany."),
            api("WebGLRenderingContext.blendFuncSeparate()", "gl.blendFuncSeparate(srcRGB, dstRGB, srcAlpha, dstAlpha)", "Pozwala inaczej mieszać kolor i alfa. Przydatne, gdy chcesz zachować kanał alfa dla dalszej kompozycji, a inaczej mieszać RGB. Często używane w render targetach z przezroczystością."),
            api("WebGLRenderingContext.blendEquation()", "gl.blendEquation(mode)", "Wybierze operator: FUNC_ADD (domyślnie), FUNC_SUBTRACT, FUNC_REVERSE_SUBTRACT, MIN, MAX. W WebGL2 dostępne są też warianty Separate. Równanie dotyczy całego kontekstu, nie pojedynczego draw calla."),
            api("WebGLRenderingContext.colorMask()", "gl.colorMask(r, g, b, a)", "Włącza lub wyłącza zapis poszczególnych kanałów. Używane do renderowania tylko głębi (colorMask(false,false,false,false)), debugowania kanałów i efektów. Pamiętaj o przywróceniu maski przed rysowaniem koloru."),
            note("Alfa w canvasie", "Jeśli kontekst ma alpha: true i premultipliedAlpha: true, przeglądarka oczekuje koloru już pomnożonego przez alfa. W przeciwnym razie krawędzie mogą wyglądać jaśniej lub ciemniej niż w scenie. Ustawienie alpha: false upraszcza sprawę dla pełnoekranowej sceny."),
            warn("Blending nie zastępuje sortowania. Addytywne efekty są przemienne, więc kolejność nie ma znaczenia, ale zwykła alfa już nie. Mieszanie obu trybów w jednym przebiegu bez grupowania daje nieprzewidywalny obraz."),
            exercise("Trzy tryby", "Poza platformą narysuj trzy nakładające się kwadraty z różnymi kolorami i przełączaj blending między alfa, premultiplied i additive. Sprawdź, jak zmienia się kolejność i jasność.", "Alfa wymaga sortowania", "Additive sumuje światło", "Premultiplied nie mnoży koloru drugi raz")
          ]),
          l("g7-04", "Culling, viewport, scissor i cache stanu", 55, 65, "Jak nie wysyłać zbędnych stanów i nie zgubić się w przełącznikach.", [
            lead("WebGL to maszyna stanów. Każde enable, bind i ustawienie uniformu to koszt. Renderer, który powtarza te same wywołania, traci wydajność na CPU, zanim GPU w ogóle zacznie pracę."),
            p("Culling odrzuca trójkąty odwrócone tyłem do kamery. Włącz CULL_FACE i ustaw frontFace zgodnie z windingiem siatki. Dla dwustronnych materiałów (liście, kartki) wyłącz culling, ale licz się z podwójnym kosztem fragmentów. Viewport określa mapowanie NDC, a scissor ogranicza obszar zapisu — przydatny do minimap, split-screenu i czyszczenia fragmentów."),
            code("JavaScript", "culling, viewport i scissor", `gl.enable(gl.CULL_FACE);
gl.cullFace(gl.BACK);
gl.frontFace(gl.CCW);

// minimap w prawym górnym rogu
const s = 220;
gl.viewport(canvas.width - s, canvas.height - s, s, s);
gl.scissor(canvas.width - s, canvas.height - s, s, s);
gl.enable(gl.SCISSOR_TEST);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
renderMinimap();

// powrót do pełnego widoku
gl.disable(gl.SCISSOR_TEST);
gl.viewport(0, 0, canvas.width, canvas.height);`),
            h("Cache stanu"),
            p("Sterowniki same cache'ują część stanu, ale most JavaScript–WebGL ma koszt. Jeśli wiesz, że DEPTH_TEST jest już włączony, nie wywołuj enable ponownie. Zbuduj prosty obiekt stanu i porównuj wartości przed wysłaniem. Uważaj jednak na zewnętrzne zmiany stanu — np. funkcja pomocnicza, która wyłącza blending i nie przywraca go."),
            code("JavaScript", "minimalny cache przełączników", `const state = {
  depthTest: null,
  blend: null,
  cull: null,
  program: null,
  vao: null
};

function setDepthTest(on) {
  if (state.depthTest === on) return;
  state.depthTest = on;
  on ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST);
}

function useProgramCached(program) {
  if (state.program === program) return;
  state.program = program;
  gl.useProgram(program);
}`),
            h("Funkcje stanu"),
            api("WebGLRenderingContext.cullFace()", "gl.cullFace(mode)", "Wybiera, które ściany są odrzucane: BACK (domyślnie), FRONT lub FRONT_AND_BACK. Działa tylko przy włączonym CULL_FACE. Dla siatek z niepoprawnym windingiem połowa geometrii zniknie — to nie błąd cullingu, tylko danych."),
            api("WebGLRenderingContext.frontFace()", "gl.frontFace(mode)", "Określa, który kierunek nawijania uznajemy za przedni: CCW (domyślnie) lub CW. Zmiana jest przydatna przy importowanych modelach z odwróconym windingiem albo odbiciach przez ujemną skalę."),
            api("WebGLRenderingContext.viewport()", "gl.viewport(x, y, width, height)", "Ustawia prostokąt mapowania NDC. Współrzędne liczone od lewego dolnego rogu. Nie ogranicza zapisu poza prostokąt — do tego służy scissor. Zmiana viewportu nie czyści bufora."),
            api("WebGLRenderingContext.scissor()", "gl.scissor(x, y, width, height)", "Ustawia prostokąt obcinania zapisu i czyszczenia. Wymaga włączenia SCISSOR_TEST. Idealny do minimap i split-screenu. Współrzędne również od lewego dolnego rogu."),
            api("WebGLRenderingContext.getParameter() — stan", "gl.getParameter(gl.DEPTH_TEST)", "Odczytuje aktualny stan przełącznika lub wartość. Przydatne w debugowaniu, ale nie w pętli — wymusza synchronizację i omija twój cache. Traktuj getParameter jako narzędzie diagnostyczne, nie mechanizm sterowania."),
            tip("Grupuj draw calle po stanie", "Najpierw programy, potem tekstury, potem VAO. Sortowanie po materiale i siatce zmniejsza liczbę zmian stanu. W małych scenach zysk jest niewielki, ale przy tysiącach obiektów to różnica między 60 a 20 FPS."),
            warn("Nie zakładaj, że stan jest „domyślny” na początku klatki. Inicjalizacja kontekstu ustawia wartości startowe, ale twoje własne funkcje mogą je zmieniać. Na początku klatki ustaw explicite to, co jest krytyczne, albo używaj konsekwentnego cache."),
            exercise("Minimapa", "Poza platformą dodaj minimapę w rogu ekranu z osobnym viewportem i scissor. Upewnij się, że scena główna nie jest przycinana, a minimapa ma własne tło i proporcje.", "Scissor nie wychodzi poza canvas", "Viewport wraca do pełnego rozmiaru", "Culling nie usuwa poprawnych ścian")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: ramy i stan",
      questions: [
        {
          q: "Co oznacza framebuffer kompletny?",
          options: ["Ma co najmniej jeden załącznik i spójne wymiary", "Ma teksturę koloru", "Jest zbindowany", "Ma włączony depth test"],
          answer: 0,
          explain: "Kompletność oznacza, że załączniki są poprawne i spójne, a framebuffer nadaje się do renderowania. Sprawdza się ją przez checkFramebufferStatus."
        },
        {
          q: "Dlaczego przezroczyste obiekty rysuje się bez zapisu głębi?",
          options: ["Aby przyspieszyć shader", "Aby nie zasłaniały obiektów za sobą", "Aby włączyć culling", "Aby zmienić viewport"],
          answer: 1,
          explain: "Zapis głębi przez pierwszy przezroczysty fragment odciąłby kolejne warstwy. Dlatego depthMask(false) i sortowanie od tyłu."
        },
        {
          q: "Który blending jest addytywny?",
          options: ["SRC_ALPHA, ONE_MINUS_SRC_ALPHA", "ONE, ONE_MINUS_SRC_ALPHA", "SRC_ALPHA, ONE", "ZERO, ZERO"],
          answer: 2,
          explain: "SRC_ALPHA i ONE sumują kolor źródła z tłem, co daje efekt świecenia."
        },
        {
          q: "Do czego służy scissor?",
          options: ["Do obcinania zapisu i czyszczenia do prostokąta", "Do ustawiania kamery", "Do zmiany rozmiaru tekstury", "Do włączania mipmap"],
          answer: 0,
          explain: "Scissor ogranicza obszar, w którym wolno zapisywać piksele. Viewport tylko mapuje NDC."
        }
      ]
    }
  });
})();
