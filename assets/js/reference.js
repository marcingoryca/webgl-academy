/* TRIAD — referencja API WebGL (opisy funkcji) */
(function () {
  const { ref } = window.WD;

  /* ---------------- KONTEKST ---------------- */
  ref("context", "getcontext", "HTMLCanvasElement.getContext()", "canvas.getContext(\"webgl2\", options) → WebGL2RenderingContext | null",
    "Tworzy lub zwraca kontekst rysowania przypisany do canvasu.",
    [
      "Dla typu \"webgl2\" zwraca WebGL2RenderingContext, dla \"webgl\" — WebGLRenderingContext. Kontekst jest tworzony raz i współdzielony przy kolejnych wywołaniach z tym samym typem.",
      "Jeśli GPU, sterownik lub polityka przeglądarki nie pozwalają utworzyć kontekstu, funkcja zwraca null. Nie rzuca wyjątku, więc zawsze sprawdzaj wynik.",
      "Opcje są wskazówkami: przeglądarka może zignorować antialias albo wybrać inne GPU. Rzeczywiste wartości odczytasz przez getContextAttributes()."
    ],
    [
      ["type", "\"webgl\" lub \"webgl2\""],
      ["options.alpha", "kanał alfa w buforze prezentacji (domyślnie true)"],
      ["options.depth", "bufor głębi (domyślnie true)"],
      ["options.antialias", "wskazówka MSAA (domyślnie true)"],
      ["options.powerPreference", "\"default\", \"low-power\" lub \"high-performance\""],
      ["options.preserveDrawingBuffer", "zachowanie bufora po prezentacji (domyślnie false)"]
    ],
    ["Nie twórz wielu kontekstów na jednej stronie bez potrzeby — każdy zajmuje pamięć i zasoby GPU.", "Typ kontekstu jest niezmienny: nie zmienisz WebGL1 na WebGL2 bez nowego canvasu."],
    ["getcontextattributes", "getextension", "iscontextlost"], "WebGL 1.0 / 2.0");

  ref("context", "getcontextattributes", "getContextAttributes()", "gl.getContextAttributes() → WebGLContextAttributes",
    "Zwraca rzeczywiste atrybuty kontekstu, a nie wartości, o które prosiłeś.",
    [
      "Odpowiada na pytania: czy jest alfa, czy włączono antialias, jaki jest depth i stencil, czy bufor jest premultiplied.",
      "Przydatne w diagnostyce, gdy obraz wygląda inaczej niż oczekiwano — np. antialias został wyłączony przez sterownik.",
      "Wynik jest migawką; nie zmienia konfiguracji kontekstu."
    ],
    [],
    ["Nie zakładaj, że antialias: true oznacza włączone MSAA. Sprawdź atrybut i dostosuj oczekiwania."],
    ["getcontext", "getparameter"], "WebGL 1.0");

  ref("context", "getextension", "getExtension()", "gl.getExtension(name) → object | null",
    "Zwraca obiekt rozszerzenia albo null, jeśli nie jest wspierane.",
    [
      "Rozszerzenia dodają funkcje spoza podstawowego profilu: tekstury float, depth textures, instancing w WebGL1, anizotropię, kompresję.",
      "Nazwy są wrażliwe na wielkość liter. Po uzyskaniu obiektu funkcje wywołujesz przez ext.functionName(), a stałe przez ext.CONSTANT.",
      "Nie zakładaj dostępności nawet popularnych rozszerzeń — użytkownik może mieć zablokowane funkcje lub starszy sterownik."
    ],
    [["name", "nazwa rozszerzenia, np. \"OES_element_index_uint\""]],
    ["Sprawdzaj null i miej fallback. Brak rozszerzenia nie powinien wywalić całej aplikacji.", "Po utracie kontekstu obiekty rozszerzeń też trzeba pobrać ponownie."],
    ["getsupportedextensions", "getparameter"], "WebGL 1.0");

  ref("context", "getsupportedextensions", "getSupportedExtensions()", "gl.getSupportedExtensions() → string[]",
    "Zwraca listę nazw rozszerzeń dostępnych w tym kontekście.",
    [
      "Lista obejmuje rozszerzenia, które przeglądarka i sterownik udostępniają. To nie to samo co „wszystkie możliwe” — zależy od platformy.",
      "Przydaje się do diagnostyki i wyboru ścieżki renderowania, ale nie zastępuje sprawdzania getExtension przed użyciem."
    ],
    [],
    ["Nie buduj logiki wyłącznie na tej liście — niektóre rozszerzenia mogą być obecne, ale nieaktywne dla danego formatu."],
    ["getextension"], "WebGL 1.0");

  ref("context", "getparameter", "getParameter()", "gl.getParameter(pname) → any",
    "Odczytuje wartość z maszyny stanów lub limit implementacji.",
    [
      "Dla limitów zwraca liczby (MAX_TEXTURE_SIZE, MAX_VERTEX_ATTRIBS), dla stanu — wartości logiczne lub liczby, a dla tablic — obiekty typowane.",
      "Zapytania w pętli renderowania mogą wymuszać synchronizację z GPU. Używaj ich przy starcie i w diagnostyce, nie do sterowania stanem.",
      "Najważniejsze limity: MAX_TEXTURE_SIZE, MAX_CUBE_MAP_TEXTURE_SIZE, MAX_VERTEX_ATTRIBS, MAX_TEXTURE_IMAGE_UNITS, MAX_UNIFORM_VECTORS."
    ],
    [["pname", "stała, np. gl.VERSION, gl.MAX_TEXTURE_SIZE, gl.DEPTH_TEST"]],
    ["Do sprawdzania własnego stanu lepiej używać cache niż getParameter.", "Wartości limitów mogą się różnić między GPU i trybami oszczędzania energii."],
    ["getcontextattributes", "geterror"], "WebGL 1.0");

  ref("context", "geterror", "getError()", "gl.getError() → GLenum",
    "Zwraca i czyści pierwszy zakolejkowany błąd WebGL.",
    [
      "Możliwe wartości: NO_ERROR, INVALID_ENUM, INVALID_VALUE, INVALID_OPERATION, INVALID_FRAMEBUFFER_OPERATION, OUT_OF_MEMORY, CONTEXT_LOST_WEBGL.",
      "Błędy są kolejkowane. Jeden błąd może przykryć kolejny, więc w diagnostyce wywołuj funkcję w pętli aż do NO_ERROR.",
      "Brak błędu nie oznacza poprawnego obrazu. Wiele problemów — pusty bufor, zły uniform, czarny shader — nie generuje żadnego kodu błędu."
    ],
    [],
    ["Wywołuj po grupach operacji, nie po każdym pojedynczym wywołaniu w produkcji.", "Nie zostawiaj pętli getError w gorącej ścieżce — obciąża CPU."],
    ["getparameter", "getshaderinfolog"], "WebGL 1.0");

  ref("context", "iscontextlost", "isContextLost()", "gl.isContextLost() → boolean",
    "Sprawdza, czy kontekst został odebrany przez sterownik lub system.",
    [
      "Po utracie kontekstu wszystkie zasoby GPU są nieważne, a wywołania WebGL są ignorowane.",
      "Nie próbuj odbudowywać zasobów, dopóki kontekst nie zostanie przywrócony przez zdarzenie webglcontextrestored.",
      "Możesz użyć tej funkcji, żeby wcześnie wyjść z pętli i uniknąć zbędnych wywołań."
    ],
    [],
    ["Utrata kontekstu to normalne zdarzenie, nie wyjątek. Aplikacja powinna mieć stan „utracony”."],
    ["getcontext", "getextension"], "WebGL 1.0");

  ref("context", "viewport", "viewport()", "gl.viewport(x, y, width, height)",
    "Określa prostokąt w buforze, w który mapowany jest clip space.",
    [
      "współrzędne x i y są liczone od lewego dolnego rogu bufora, nie od góry strony.",
      "viewport nie ogranicza zapisu poza prostokąt — do tego służy scissor. Nie czyści też bufora.",
      "Po resize canvasu ustaw viewport zgodnie z nowymi wymiarami, inaczej obraz będzie rozciągnięty lub przycięty."
    ],
    [
      ["x, y", "początek prostokąta w pikselach"],
      ["width, height", "rozmiar w pikselach"]
    ],
    ["Viewport dotyczy aktualnie zbindowanego framebuffera, także render targetu.", "Nie myl viewportu z kamerą — to tylko mapowanie NDC na piksele."],
    ["scissor", "clear"], "WebGL 1.0");

  ref("context", "clearcolor", "clearColor()", "gl.clearColor(r, g, b, a)",
    "Ustawia kolor używany przez gl.clear do wypełnienia bufora koloru.",
    [
      "Wartości są w zakresie 0–1 i odnoszą się do przestrzeni bufora, bez automatycznej korekcji gamma.",
      "Samo wywołanie nie czyści — tylko zmienia stan. Czyszczenie wykonuje clear(COLOR_BUFFER_BIT).",
      "Kolor jest przycinany do zakresu 0–1 przy zapisie do zwykłego bufora; render targety float mogą przyjąć większe wartości."
    ],
    [["r, g, b, a", "składowe 0–1"]],
    ["Dla przezroczystego tła pamiętaj o alpha w kontekście i premultipliedAlpha."],
    ["clear", "cleardepth"], "WebGL 1.0");

  ref("context", "clear", "clear()", "gl.clear(mask)",
    "Czyści wskazane bufory aktualnie zbindowanego framebuffera.",
    [
      "Maskę łączy się operatorem OR: COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT, STENCIL_BUFFER_BIT.",
      "Czyszczenie dotyczy framebuffera, nie „ekranu” — jeśli bindowałeś render target, wyczyścisz jego bufory.",
      "Wartości używane do czyszczenia ustawiają clearColor, clearDepth i clearStencil."
    ],
    [["mask", "bitmask buforów do wyczyszczenia"]],
    ["Nie czyść buforów, których framebuffer nie ma — to strata czasu i potencjalny błąd.", "Czyszczenie głębi jest konieczne, jeśli nie nadpisujesz całej sceny."],
    ["clearcolor", "cleardepth"], "WebGL 1.0");

  ref("context", "flush", "flush()", "gl.flush()",
    "Opróżnia kolejkę poleceń do momentu, w którym sterownik może je wykonać.",
    [
      "Nie czeka na zakończenie pracy GPU. To subtelna różnica względem finish().",
      "W praktyce rzadko potrzebne — przeglądarka sama synchronizuje prezentację.",
      "Może pomóc w pomiarach lub przy debugowaniu, ale nie jest narzędziem do „przyspieszania”."
    ],
    [],
    ["Nie używaj flush w każdej klatce bez powodu.", "Do pomiaru czasu GPU używaj timer query, nie flush."],
    ["finish", "geterror"], "WebGL 1.0");

  ref("context", "finish", "finish()", "gl.finish()",
    "Blokuje JavaScript do zakończenia wszystkich wcześniejszych poleceń GPU.",
    [
      "Przydaje się w jednorazowych pomiarach i przy odczycie wyników, ale w pętli klatek zabija wydajność.",
      "Nie gwarantuje, że obraz jest już widoczny na ekranie — prezentacja to osobny etap.",
      "W nowoczesnych aplikacjach prawie nigdy nie jest potrzebne."
    ],
    [],
    ["Nie myl finish z flush: flush tylko opróżnia kolejkę, finish czeka.", "Do profilowania używaj EXT_disjoint_timer_query."],
    ["flush"], "WebGL 1.0");

  /* ---------------- SHADERY ---------------- */
  ref("shaders", "createshader", "createShader()", "gl.createShader(type) → WebGLShader",
    "Tworzy pusty obiekt shadera dla wybranego etapu.",
    [
      "type to VERTEX_SHADER lub FRAGMENT_SHADER. Funkcja nie kompiluje kodu — tylko rezerwuje uchwyt.",
      "Shader trzeba później usunąć przez deleteShader, najlepiej po zlinkowaniu programu.",
      "Brak shaderów geometrycznych i compute w WebGL1/2 — dostępne są tylko te dwa etapy."
    ],
    [["type", "gl.VERTEX_SHADER lub gl.FRAGMENT_SHADER"]],
    ["Nie twórz shaderów w pętli klatki.", "Po błędzie kompilacji usuń obiekt, żeby nie zostawić śmieci."],
    ["shadersource", "compileshader"], "WebGL 1.0");

  ref("shaders", "shadersource", "shaderSource()", "gl.shaderSource(shader, source)",
    "Podłącza kod źródłowy GLSL ES do obiektu shadera.",
    [
      "Źródło jest kopiowane, więc możesz je modyfikować po wywołaniu.",
      "W WebGL2 źródło musi zaczynać się od #version 300 es; w WebGL1 wersji nie podaje się wcale.",
      "BOM na początku pliku potrafi zepsuć kompilację — usuwaj go przed uploadem."
    ],
    [["shader", "obiekt shadera"], ["source", "string z kodem GLSL"]],
    ["Nie mieszaj składni GLSL 1.00 i 3.00 w jednym źródle.", "Zachowaj źródło w zmiennej, żeby pokazać je razem z logiem błędu."],
    ["compileshader", "getshaderinfolog"], "WebGL 1.0");

  ref("shaders", "compileshader", "compileShader()", "gl.compileShader(shader)",
    "Kompiluje źródło shadera do postaci zrozumiałej dla sterownika.",
    [
      "Błędy nie są rzucane. Sprawdź COMPILE_STATUS przez getShaderParameter i odczytaj getShaderInfoLog.",
      "Kompilacja może być asynchroniczna w tle, ale status jest dostępny po zakończeniu — w praktyce wywołanie blokuje do czasu wyniku, chyba że użyjesz KHR_parallel_shader_compile.",
      "Log zawiera numery linii, ale nie zawsze dokładną kolumnę."
    ],
    [["shader", "obiekt shadera z ustawionym źródłem"]],
    ["Traktuj każde ostrzeżenie jako potencjalny błąd.", "Nie kompiluj tego samego źródła wielokrotnie — cache'uj programy."],
    ["getshaderparameter", "getshaderinfolog"], "WebGL 1.0");

  ref("shaders", "getshaderparameter", "getShaderParameter()", "gl.getShaderParameter(shader, pname) → any",
    "Odczytuje parametr shadera, najczęściej status kompilacji.",
    [
      "COMPILE_STATUS zwraca true/false. SHADER_TYPE zwraca typ etapu.",
      "Sprawdzaj natychmiast po compileShader, zanim usuniesz obiekt.",
      "Wartość false oznacza, że dalsze użycie shadera nie ma sensu."
    ],
    [["shader", "obiekt shadera"], ["pname", "COMPILE_STATUS lub SHADER_TYPE"]],
    ["Nie zakładaj, że pusty log oznacza sukces — sprawdzaj status.", "DELETED zwraca informację, czy shader został usunięty."],
    ["compileshader", "getshaderinfolog"], "WebGL 1.0");

  ref("shaders", "getshaderinfolog", "getShaderInfoLog()", "gl.getShaderInfoLog(shader) → string",
    "Zwraca log kompilacji shadera z opisem błędów i ostrzeżeń.",
    [
      "Format zależy od sterownika: może zawierać numery linii, nazwy zmiennych i sugerowaną poprawkę.",
      "Log może być pusty mimo błędu — wtedy sprawdź źródło, wersję GLSL i precision.",
      "Wyświetlaj log razem z numerowaną listą linii, żeby szybko zlokalizować problem."
    ],
    [["shader", "obiekt shadera"]],
    ["Nie polegaj na dokładnym formacie logu w testach automatycznych.", "Nie loguj całego źródła w produkcji — może zawierać dane wrażliwe."],
    ["compileshader", "getshaderparameter"], "WebGL 1.0");

  ref("shaders", "createprogram", "createProgram()", "gl.createProgram() → WebGLProgram",
    "Tworzy pusty obiekt programu, do którego podłącza się shadery.",
    [
      "Program to połączone etapy vertex i fragment, gotowe do użycia przez useProgram.",
      "Po zakończeniu usuń program przez deleteProgram; shadery można usunąć wcześniej po linkowaniu.",
      "Program przechowuje uniformy, atrybuty i stan linkowania."
    ],
    [],
    ["Jeden program może obsługiwać wiele materiałów, jeśli różnią się tylko uniformami.", "Nie twórz nowego programu dla każdego obiektu."],
    ["attachshader", "linkprogram"], "WebGL 1.0");

  ref("shaders", "attachshader", "attachShader()", "gl.attachShader(program, shader)",
    "Podłącza skompilowany shader do programu.",
    [
      "Program musi mieć dokładnie jeden shader vertex i jeden fragment.",
      "Kolejność podłączania nie ma znaczenia, ale linkowanie wymaga obu etapów.",
      "Po linkowaniu możesz odłączyć shadery przez detachShader i usunąć je przez deleteShader."
    ],
    [["program", "obiekt programu"], ["shader", "skompilowany shader"]],
    ["Nie podłączaj tego samego shadera do wielu programów jednocześnie bez zrozumienia cyklu życia.", "Sprawdź błędy po linkowaniu, nie po attach."],
    ["linkprogram", "detachshader"], "WebGL 1.0");

  ref("shaders", "detachshader", "detachShader()", "gl.detachShader(program, shader)",
    "Odpina shader od programu po linkowaniu.",
    [
      "Po udanym linkowaniu program nie potrzebuje już obiektów shaderów — można je odpiąć i usunąć.",
      "Odpięcie nie zmienia skompilowanego programu; linkowanie zostaje zachowane do momentu ponownego linkProgram.",
      "Jeśli shader jest jeszcze podłączony w chwili deleteShader, obiekt zostanie zwolniony dopiero po odpięciu od wszystkich programów."
    ],
    [["program", "obiekt programu"], ["shader", "shader podłączony do programu"]],
    ["Nie odpinaj shaderów przed udanym linkowaniem.", "Nie zakładaj, że detachShader cofa efekt linkowania."],
    ["attachshader", "deleteshader"], "WebGL 1.0");

  ref("shaders", "bindattriblocation", "bindAttribLocation()", "gl.bindAttribLocation(program, index, name)",
    "Wymusza lokalizację atrybutu w programie przed linkowaniem.",
    [
      "Dzięki temu layout VAO jest stały niezależnie od optymalizacji kompilatora.",
      "Musi być wywołane przed linkProgram. Po linkowaniu lokalizacja jest zamrożona.",
      "Indeks musi mieścić się w limicie MAX_VERTEX_ATTRIBS."
    ],
    [["program", "obiekt programu"], ["index", "numer slotu atrybutu"], ["name", "nazwa atrybutu w GLSL"]],
    ["Nie używaj tego do „naprawiania” błędów — to kontrakt, nie obejście.", "W WebGL2 możesz też użyć layout(location = N) w GLSL ES 3.00."],
    ["getattriblocation", "linkprogram"], "WebGL 1.0");

  ref("shaders", "linkprogram", "linkProgram()", "gl.linkProgram(program)",
    "Łączy etapy shaderów w gotowy program.",
    [
      "Linkowanie dopasowuje varyingi, przypisuje lokalizacje i może się nie udać nawet przy poprawnie skompilowanych shaderach.",
      "Sprawdź LINK_STATUS i odczytaj getProgramInfoLog.",
      "Po linkowaniu program jest gotowy do useProgram; shadery nie są już potrzebne."
    ],
    [["program", "program z podłączonymi shaderami"]],
    ["Niezgodne typy varyingów to najczęstsza przyczyna błędu linkowania.", "Nie linkuj programu w każdej klatce — to kosztowne."],
    ["getprogramparameter", "getprograminfolog"], "WebGL 1.0");

  ref("shaders", "getprogramparameter", "getProgramParameter()", "gl.getProgramParameter(program, pname) → any",
    "Odczytuje informacje o programie.",
    [
      "LINK_STATUS i VALIDATE_STATUS to wartości logiczne. ACTIVE_UNIFORMS i ACTIVE_ATTRIBUTES zwracają liczby.",
      "Na podstawie liczby aktywnych uniformów możesz automatycznie zbudować mapę lokalizacji.",
      "Sprawdzaj linkowanie natychmiast po linkProgram."
    ],
    [["program", "obiekt programu"], ["pname", "np. LINK_STATUS, ACTIVE_UNIFORMS"]],
    ["Liczba aktywnych uniformów nie obejmuje tych usuniętych przez kompilator.", "VALIDATE_STATUS nie gwarantuje poprawności obrazu."],
    ["linkprogram", "getprograminfolog"], "WebGL 1.0");

  ref("shaders", "getprograminfolog", "getProgramInfoLog()", "gl.getProgramInfoLog(program) → string",
    "Zwraca log linkowania programu.",
    [
      "Wskazuje problemy z varyingami, brak wyjścia fragmentu, niezgodne typy i inne błędy etapu linkowania.",
      "Może być pusty mimo niepowodzenia — wtedy sprawdź shadery osobno.",
      "Zapisuj log razem z nazwami programów, żeby wiedzieć, który zawiódł."
    ],
    [["program", "obiekt programu"]],
    ["Nie zakładaj, że log jest tak samo czytelny na każdej platformie.", "Po błędzie usuń program, żeby nie zostawić zasobów."],
    ["linkprogram", "getprogramparameter"], "WebGL 1.0");

  ref("shaders", "useprogram", "useProgram()", "gl.useProgram(program)",
    "Ustawia program jako aktywny dla kolejnych draw calli.",
    [
      "Od tego momentu uniformy i atrybuty odnoszą się do tego programu. Program null odłącza aktywny program.",
      "Nie resetuje stanu VAO, tekstur ani testów — zmienia tylko aktywny program.",
      "Zmiana programu to jedna z droższych operacji stanu; grupuj draw calle po programie."
    ],
    [["program", "obiekt programu lub null"]],
    ["Nie zakładaj, że uniformy programu są ustawione po jego utworzeniu — ustaw je jawnie.", "Po useProgram pobieraj lokalizacje z tego programu, nie z innego."],
    ["createprogram", "getuniformlocation"], "WebGL 1.0");

  ref("shaders", "validateshader", "validateProgram()", "gl.validateProgram(program)",
    "Sprawdza, czy program jest poprawny w aktualnym stanie kontekstu.",
    [
      "Wynik odczytasz przez VALIDATE_STATUS i getProgramInfoLog.",
      "Może wykryć np. niekompletne tekstury lub brakujące uniformy, ale nie gwarantuje oczekiwanego obrazu.",
      "Nie zastępuje sprawdzenia LINK_STATUS."
    ],
    [["program", "obiekt programu"]],
    ["Walidacja bywa kosztowna — używaj w trybie diagnostycznym.", "Niektóre sterowniki zwracają sukces mimo błędów stanu."],
    ["linkprogram", "getprograminfolog"], "WebGL 1.0");

  ref("shaders", "deleteshader", "deleteShader()", "gl.deleteShader(shader)",
    "Usuwa obiekt shadera i zwalnia związane z nim zasoby.",
    [
      "Bezpiecznie usuwać po zlinkowaniu programu — program zachowuje skompilowany kod.",
      "Jeśli shader jest podłączony do programu, usunięcie jest odraczane do odłączenia.",
      "Uchwyt staje się nieaktualny; dalsze użycie może dać błąd."
    ],
    [["shader", "obiekt shadera"]],
    ["Nie usuwaj shadera przed linkowaniem.", "Porządkuj zasoby w odwrotnej kolejności do tworzenia."],
    ["createprogram", "deleteprogram"], "WebGL 1.0");

  ref("shaders", "deleteprogram", "deleteProgram()", "gl.deleteProgram(program)",
    "Usuwa program i jego zasoby.",
    [
      "Jeśli program jest aktualnie używany, usunięcie jest odraczane do momentu, gdy przestanie być aktywny.",
      "Po usunięciu nie można używać jego lokalizacji uniformów.",
      "Usuwaj programy, których już nie potrzebujesz — szczególnie przy hot reloadzie shaderów."
    ],
    [["program", "obiekt programu"]],
    ["Przy gorącym przeładowaniu twórz nowy program i usuwaj stary dopiero po podmianie.", "Nie usuwaj programu w trakcie draw calla."],
    ["useprogram", "deleteshader"], "WebGL 1.0");

  /* ---------------- ATRYBUTY ---------------- */
  ref("attributes", "createbuffer", "createBuffer()", "gl.createBuffer() → WebGLBuffer",
    "Tworzy obiekt bufora bez alokacji pamięci.",
    [
      "Pamięć rezerwuje dopiero bufferData, a zawartość ustawia bufferSubData.",
      "Bufory służą do danych wierzchołków, indeksów, uniformów i innych celów w WebGL2.",
      "Usuwaj przez deleteBuffer, gdy bufor nie jest już potrzebny."
    ],
    [],
    ["Bufor nie ma typu — semantykę nadaje target i konfiguracja atrybutów.", "Nie twórz buforów w pętli klatki."],
    ["bindbuffer", "bufferdata"], "WebGL 1.0");

  ref("attributes", "bindbuffer", "bindBuffer()", "gl.bindBuffer(target, buffer)",
    "Wiąże bufor z celem w aktualnym kontekście.",
    [
      "target to ARRAY_BUFFER dla wierzchołków, ELEMENT_ARRAY_BUFFER dla indeksów, a w WebGL2 także UNIFORM_BUFFER, COPY_READ_BUFFER itd.",
      "Binding ARRAY_BUFFER jest częścią VAO w momencie wywołania vertexAttribPointer. Binding ELEMENT_ARRAY_BUFFER jest zapisany w VAO.",
      "null odłącza bufor od celu."
    ],
    [["target", "cel bufora"], ["buffer", "obiekt bufora lub null"]],
    ["Nie zakładaj, że binding jest globalny dla wszystkich VAO.", "Po zakończeniu konfiguracji odłącz ARRAY_BUFFER, żeby uniknąć przypadkowych zmian."],
    ["bufferdata", "createvertexarray"], "WebGL 1.0");

  ref("attributes", "bufferdata", "bufferData()", "gl.bufferData(target, sizeOrData, usage)",
    "Alokuje pamięć bufora i opcjonalnie kopiuje dane.",
    [
      "sizeOrData może być liczbą bajtów lub tablicą typowaną. usage to wskazówka: STATIC_DRAW, DYNAMIC_DRAW, STREAM_DRAW.",
      "Ponowne wywołanie na tym samym buforze realokuje magazyn i unieważnia poprzednią zawartość.",
      "Do podmiany fragmentu używaj bufferSubData, nie bufferData."
    ],
    [["target", "ARRAY_BUFFER lub ELEMENT_ARRAY_BUFFER"], ["sizeOrData", "rozmiar w bajtach albo dane"], ["usage", "wskazówka dla sterownika"]],
    ["Usage nie gwarantuje wydajności — mierz rzeczywisty wzorzec dostępu.", "Nie alokuj ogromnych buforów bez sprawdzenia limitów pamięci."],
    ["buffersubdata", "bindbuffer"], "WebGL 1.0");

  ref("attributes", "buffersubdata", "bufferSubData()", "gl.bufferSubData(target, offset, data)",
    "Kopiuje dane do istniejącego bufora od podanego offsetu.",
    [
      "Offset jest w bajtach, a rozmiar danych nie może przekroczyć pozostałego miejsca w buforze.",
      "Nie zmienia rozmiaru bufora — do tego służy bufferData.",
      "Przydaje się do animacji, aktualizacji macierzy instancji i podmiany pojedynczych wierzchołków."
    ],
    [["target", "cel bufora"], ["offset", "offset w bajtach"], ["data", "tablica typowana"]],
    ["Przekroczenie zakresu daje INVALID_VALUE.", "Przy częstych aktualizacjach rozważ podwójne buforowanie."],
    ["bufferdata", "bindbuffer"], "WebGL 1.0");

  ref("attributes", "createvertexarray", "createVertexArray()", "gl.createVertexArray() → WebGLVertexArrayObject",
    "Tworzy VAO, czyli zapis konfiguracji atrybutów.",
    [
      "Dostępne w WebGL2. W WebGL1 użyj OES_vertex_array_object.",
      "VAO zapisuje włączone atrybuty, pointery, dzielniki i binding ELEMENT_ARRAY_BUFFER.",
      "Nie zawiera programu, uniformów ani tekstur."
    ],
    [],
    ["Po skonfigurowaniu odłącz VAO przez bindVertexArray(null).", "Usuwaj VAO przez deleteVertexArray, ale pamiętaj o osobnych buforach."],
    ["bindvertexarray", "vertexattribpointer"], "WebGL 2.0");

  ref("attributes", "bindvertexarray", "bindVertexArray()", "gl.bindVertexArray(vao | null)",
    "Ustawia aktywne VAO.",
    [
      "Wszystkie operacje na atrybutach i ELEMENT_ARRAY_BUFFER trafiają do aktywnego VAO.",
      "null przywraca domyślne VAO. W WebGL2 draw call wymaga jakiegoś VAO, nawet pustego.",
      "Zmiana VAO nie zmienia aktywnego programu ani uniformów."
    ],
    [["vao", "obiekt VAO lub null"]],
    ["Nie zostawiaj VAO zbindowanego podczas konfiguracji innej siatki.", "VAO nie zawiera danych — tylko opis, gdzie ich szukać."],
    ["createvertexarray", "deletevertexarray"], "WebGL 2.0");

  ref("attributes", "deletevertexarray", "deleteVertexArray()", "gl.deleteVertexArray(vao)",
    "Usuwa obiekt VAO.",
    [
      "Nie usuwa automatycznie buforów, do których VAO się odwołuje.",
      "Po usunięciu uchwyt jest nieaktualny; dalsze użycie może dać INVALID_OPERATION.",
      "Usuwaj VAO razem z siatką, ale osobno zwalniaj bufory."
    ],
    [["vao", "obiekt VAO"]],
    ["Kolejność zwalniania: najpierw VAO, potem bufory.", "Nie usuwaj VAO w trakcie rysowania."],
    ["createvertexarray", "bindvertexarray"], "WebGL 2.0");

  ref("attributes", "getattriblocation", "getAttribLocation()", "gl.getAttribLocation(program, name) → GLint",
    "Zwraca lokalizację atrybutu w programie lub -1.",
    [
      "-1 oznacza, że atrybut nie istnieje lub został usunięty przez kompilator.",
      "Lokalizacja jest specyficzna dla programu; nie używaj jej w innym programie.",
      "W WebGL2 możesz wymusić lokalizację przez layout(location = N) w GLSL ES 3.00."
    ],
    [["program", "obiekt programu"], ["name", "nazwa atrybutu"]],
    ["Nie wywołuj enableVertexAttribArray dla -1.", "Pobieraj lokalizacje raz po linkowaniu."],
    ["bindattriblocation", "enablevertexattribarray"], "WebGL 1.0");

  ref("attributes", "enablevertexattribarray", "enableVertexAttribArray()", "gl.enableVertexAttribArray(index)",
    "Włącza atrybut o podanym indeksie.",
    [
      "Bez włączenia draw call zignoruje dane, nawet jeśli pointer jest ustawiony.",
      "Indeks musi mieścić się w limicie MAX_VERTEX_ATTRIBS.",
      "Stan jest zapisany w VAO; wyłączenie pozwala shaderowi użyć stałej wartości atrybutu."
    ],
    [["index", "numer slotu atrybutu"]],
    ["Nie włączaj atrybutów, których shader nie używa.", "Po zmianie VAO stan włączenia może się różnić."],
    ["disablevertexattribarray", "vertexattribpointer"], "WebGL 1.0");

  ref("attributes", "disablevertexattribarray", "disableVertexAttribArray()", "gl.disableVertexAttribArray(index)",
    "Wyłącza atrybut o podanym indeksie.",
    [
      "Po wyłączeniu shader czyta stałą wartość atrybutu ustawioną przez vertexAttrib* — nie dane z bufora.",
      "Stan włączenia jest częścią VAO, więc przełączenie VAO może przywrócić atrybut.",
      "Wyłączaj tylko te sloty, których naprawdę chcesz pozbawić danych; w typowym rendererze wszystkie aktywne atrybuty pozostają włączone."
    ],
    [["index", "numer slotu atrybutu"]],
    ["Zapomniane wyłączenie rzadko jest błędem, ale może marnować pasmo i pamięć cache.", "Nie wyłączaj atrybutu w trakcie rysowania tej samej siatki."],
    ["enablevertexattribarray", "vertexattribpointer"], "WebGL 1.0");

  ref("attributes", "vertexattribpointer", "vertexAttribPointer()", "gl.vertexAttribPointer(index, size, type, normalized, stride, offset)",
    "Opisuje, jak czytać atrybut z aktualnie zbindowanego ARRAY_BUFFER.",
    [
      "size to liczba komponentów (1–4), type musi być zgodny z danymi, normalized skaluje typy całkowite do 0–1 lub -1–1.",
      "stride to odstęp między wierzchołkami w bajtach, offset — początek atrybutu w wierzchołku.",
      "Konfiguracja zapisuje się w aktywnym VAO i wiąże aktualny binding ARRAY_BUFFER."
    ],
    [
      ["index", "slot atrybutu"],
      ["size", "1–4 komponenty"],
      ["type", "FLOAT, UNSIGNED_BYTE, SHORT…"],
      ["normalized", "czy normalizować typy całkowite"],
      ["stride", "odstęp w bajtach (0 = tightly packed)"],
      ["offset", "offset w bajtach"]
    ],
    ["Offset licz w bajtach, nie w elementach tablicy.", "Dla danych integer w WebGL2 użyj vertexAttribIPointer."],
    ["vertexattribipointer", "vertexattribdivisor"], "WebGL 1.0");

  ref("attributes", "vertexattribipointer", "vertexAttribIPointer()", "gl.vertexAttribIPointer(index, size, type, stride, offset)",
    "Definiuje atrybut całkowity bez konwersji na float.",
    [
      "Shader musi zadeklarować atrybut jako int, ivec, uint lub uvec.",
      "Nie przyjmuje flagi normalized — wartości są przekazywane bez skalowania.",
      "Dostępne w WebGL2; w WebGL1 nie ma odpowiednika."
    ],
    [["index", "slot atrybutu"], ["size", "1–4"], ["type", "BYTE, UNSIGNED_BYTE, SHORT, UNSIGNED_SHORT, INT, UNSIGNED_INT"], ["stride, offset", "w bajtach"]],
    ["Użycie zwykłego vertexAttribPointer z integerem daje konwersję, która często nie jest tym, czego chcesz.", "Atrybuty integer muszą być flat w fragment shaderze."],
    ["vertexattribpointer", "vertexattribdivisor"], "WebGL 2.0");

  ref("attributes", "vertexattribdivisor", "vertexAttribDivisor()", "gl.vertexAttribDivisor(index, divisor)",
    "Określa, co ile instancji zmienia się atrybut.",
    [
      "0 oznacza atrybut per wierzchołek, 1 — per instancja, 2 — co dwie instancje.",
      "Działa z drawArraysInstanced i drawElementsInstanced.",
      "Dzielnik jest zapisany w VAO; pamiętaj o jego wyzerowaniu przy ponownym użyciu."
    ],
    [["index", "slot atrybutu"], ["divisor", "liczba instancji między zmianami"]],
    ["Nie ustawiaj dzielnika na atrybucie pozycji, jeśli chcesz rysować zwykłą siatkę.", "Dla macierzy instancji użyj czterech atrybutów vec4."],
    ["drawarraysinstanced", "vertexattribpointer"], "WebGL 2.0");

  ref("attributes", "deletebuffer", "deleteBuffer()", "gl.deleteBuffer(buffer)",
    "Usuwa bufor i zwalnia jego pamięć GPU.",
    [
      "Obiekt jest oznaczany do usunięcia; jeśli jest jeszcze zbindowany, WebGL odpina go automatycznie.",
      "Usunięcie nie wpływa na VAO, które nadal wskazuje numer slotu — dlatego najpierw usuwaj VAO lub czyść jego konfigurację.",
      "Wielokrotne wywołanie z tym samym obiektem lub z null jest bezpieczne."
    ],
    [["buffer", "obiekt bufora zwrócony przez createBuffer"]],
    ["Nie usuwaj bufora, którego używasz w kolejnej klatce.", "Trzymaj własny licznik zasobów — WebGL nie zgłosi błędu przy wycieku."],
    ["createbuffer", "deletevertexarray"], "WebGL 1.0");

  /* ---------------- UNIFORMY ---------------- */
  ref("uniforms", "getuniformlocation", "getUniformLocation()", "gl.getUniformLocation(program, name) → WebGLUniformLocation | null",
    "Zwraca uchwyt do uniformu w programie.",
    [
      "Lokalizacje są specyficzne dla programu. null oznacza, że uniform nie istnieje lub został wyeliminowany przez kompilator.",
      "Dla tablic i struktur nazwa zawiera indeks lub kropkę, np. uLights[0].color.",
      "Pobieraj lokalizacje raz po linkowaniu i przechowuj w mapie."
    ],
    [["program", "obiekt programu"], ["name", "nazwa uniformu"]],
    ["Nie wywołuj w pętli klatki — to kosztowne wyszukiwanie.", "Uniform* z null jest ignorowane, ale zwykle oznacza literówkę."],
    ["uniform1f", "uniformmatrix4fv"], "WebGL 1.0");

  ref("uniforms", "uniform1f", "uniform1f()", "gl.uniform1f(location, x)",
    "Ustawia uniform typu float.",
    [
      "Analogiczne warianty istnieją dla int, uint, bool i wektorów.",
      "Wartość jest kopiowana do stanu programu natychmiast; draw call użyje ostatniej ustawionej.",
      "Nie ma potrzeby ustawiać uniformu co klatkę, jeśli się nie zmienia."
    ],
    [["location", "lokalizacja uniformu"], ["x", "wartość"]],
    ["Dla tablic używaj wariantu v z Float32Array.", "Nie mieszaj typów: uniform1i jest dla int i samplerów."],
    ["uniform1i", "uniform3fv"], "WebGL 1.0");

  ref("uniforms", "uniform3fv", "uniform3fv()", "gl.uniform3fv(location, data)",
    "Ustawia wektor vec3 lub tablicę vec3 z danych typowanych.",
    [
      "Przyjmuje Float32Array lub zwykłą tablicę. Dla pojedynczego wektora wygodniejsze bywa uniform3f.",
      "Wariant v unika alokacji i jest szybszy przy dużych zestawach danych.",
      "Dla tablicy vec3 długość danych musi być wielokrotnością 3."
    ],
    [["location", "lokalizacja"], ["data", "Float32Array lub tablica"]],
    ["Nie przekazuj zbyt krótkiej tablicy — reszta zostanie wypełniona zerami lub błąd.", "Sprawdź, czy uniform nie został usunięty przez kompilator."],
    ["uniform1f", "uniformmatrix4fv"], "WebGL 1.0");

  ref("uniforms", "uniformmatrix4fv", "uniformMatrix4fv()", "gl.uniformMatrix4fv(location, transpose, value)",
    "Wgrywa macierz 4×4 do uniformu.",
    [
      "value musi mieć 16 elementów w column-major, tak jak gl-matrix.",
      "transpose musi być false w WebGL1; w WebGL2 true jest dozwolone, ale rzadko potrzebne.",
      "Pomylenie row-major z column-major daje pozornie losowe przekształcenia."
    ],
    [["location", "lokalizacja"], ["transpose", "false w WebGL1"], ["value", "Float32Array(16)"]],
    ["Nie transponuj macierzy w shaderze — zrób to raz na CPU.", "Sprawdź, czy macierz nie jest zerowa lub osobliwa."],
    ["uniform3fv", "uniform1i"], "WebGL 1.0");

  ref("uniforms", "uniform1i", "uniform1i()", "gl.uniform1i(location, value)",
    "Ustawia uniform int lub numer jednostki tekstury dla samplera.",
    [
      "Dla sampler2D wartość to indeks jednostki (0, 1, 2…), a nie obiekt tekstury.",
      "Najpierw activeTexture(TEXTURE0 + unit) i bindTexture, potem uniform1i.",
      "Dla tablic samplerów użyj uniform1iv."
    ],
    [["location", "lokalizacja"], ["value", "liczba całkowita lub numer jednostki"]],
    ["Sampler bez tekstury na wskazanej jednostce daje czarny obraz lub błąd kompletności.", "Nie ustawiaj samplerowi numeru tekstury — to nie zadziała."],
    ["activetexture", "bindtexture"], "WebGL 1.0");

  ref("uniforms", "getactiveuniform", "getActiveUniform()", "gl.getActiveUniform(program, index) → WebGLActiveInfo",
    "Zwraca informacje o aktywnym uniformie programu.",
    [
      "WebGLActiveInfo zawiera name, size i type. Dla tablic nazwa kończy się [0].",
      "Przydatne do automatycznego wiązania uniformów po nazwie i do diagnostyki.",
      "Liczba aktywnych uniformów jest dostępna przez ACTIVE_UNIFORMS."
    ],
    [["program", "obiekt programu"], ["index", "indeks 0…ACTIVE_UNIFORMS-1"]],
    ["Kompilator usuwa nieużywane uniformy — liczba może być mniejsza niż w kodzie.", "Nie buduj na tym API publicznego — to narzędzie wewnętrzne."],
    ["getuniformlocation", "getprogramparameter"], "WebGL 1.0");

  ref("uniforms", "uniformblockbinding", "uniformBlockBinding()", "gl.uniformBlockBinding(program, blockIndex, bindingPoint)",
    "Przypisuje blok uniformów do punktu bindingowego.",
    [
      "Wiele programów może współdzielić ten sam punkt i bufor.",
      "blockIndex pochodzi z getUniformBlockIndex, a bindingPoint mieści się w limicie MAX_UNIFORM_BUFFER_BINDINGS.",
      "Po przypisaniu podłącz bufor przez bindBufferBase lub bindBufferRange."
    ],
    [["program", "obiekt programu"], ["blockIndex", "indeks bloku"], ["bindingPoint", "numer punktu bindingowego"]],
    ["Nie myl indeksu bloku z punktem bindingowym.", "Sprawdź, czy blok nie został usunięty przez kompilator."],
    ["bindbufferbase", "getuniformblockindex"], "WebGL 2.0");

  ref("uniforms", "getuniformblockindex", "getUniformBlockIndex()", "gl.getUniformBlockIndex(program, name) → GLuint",
    "Zwraca indeks bloku uniformów w programie.",
    [
      "INVALID_INDEX oznacza, że blok nie istnieje lub został usunięty.",
      "Indeks jest lokalny dla programu, a nie globalny dla kontekstu.",
      "Nazwa musi odpowiadać deklaracji layout(std140) w shaderze."
    ],
    [["program", "obiekt programu"], ["name", "nazwa bloku"]],
    ["Nie zakładaj, że kolejność bloków jest stała między programami.", "Sprawdź indeks przed wywołaniem uniformBlockBinding."],
    ["uniformblockbinding", "bindbufferbase"], "WebGL 2.0");

  /* ---------------- RYSOWANIE ---------------- */
  ref("drawing", "drawarrays", "drawArrays()", "gl.drawArrays(mode, first, count)",
    "Rysuje count wierzchołków zaczynając od first.",
    [
      "mode to TRIANGLES, TRIANGLE_STRIP, TRIANGLE_FAN, LINES, LINE_STRIP, POINTS.",
      "Nie używa indeksów — wierzchołki są brane po kolei z aktywnych atrybutów.",
      "Liczba wierzchołków musi być zgodna z topologią: dla TRIANGLES count powinno być wielokrotnością 3."
    ],
    [["mode", "tryb prymitywu"], ["first", "pierwszy wierzchołek"], ["count", "liczba wierzchołków"]],
    ["Brak danych w buforze daje pusty obraz bez błędu.", "Dla siatek z indeksami używaj drawElements."],
    ["drawelements", "drawarraysinstanced"], "WebGL 1.0");

  ref("drawing", "drawelements", "drawElements()", "gl.drawElements(mode, count, type, offset)",
    "Rysuje count indeksów z aktualnie zbindowanego ELEMENT_ARRAY_BUFFER.",
    [
      "offset jest w bajtach, nie w indeksach. Dla Uint16Array trzeci indeks ma offset 6.",
      "type musi odpowiadać typowi tablicy indeksów: UNSIGNED_BYTE, UNSIGNED_SHORT lub UNSIGNED_INT (WebGL2).",
      "Liczba indeksów musi być zgodna z topologią."
    ],
    [["mode", "tryb prymitywu"], ["count", "liczba indeksów"], ["type", "typ indeksu"], ["offset", "offset w bajtach"]],
    ["Bind ELEMENT_ARRAY_BUFFER jest częścią VAO.", "Zły offset daje losowe trójkąty, nie błąd."],
    ["drawarrays", "drawelementsinstanced"], "WebGL 1.0");

  ref("drawing", "drawarraysinstanced", "drawArraysInstanced()", "gl.drawArraysInstanced(mode, first, count, instanceCount)",
    "Rysuje wiele instancji tej samej geometrii jednym wywołaniem.",
    [
      "Atrybuty z dzielnikiem zmieniają się per instancja.",
      "W WebGL1 użyj ANGLE_instanced_arrays z sufiksem ANGLE.",
      "Koszt CPU nie rośnie liniowo z liczbą instancji, ale fill rate i praca shaderów tak."
    ],
    [["mode", "tryb"], ["first", "pierwszy wierzchołek"], ["count", "wierzchołki na instancję"], ["instanceCount", "liczba instancji"]],
    ["Sprawdź, czy wszystkie atrybuty instancji mają ustawiony divisor.", "Nie używaj instancingu dla różnych siatek."],
    ["vertexattribdivisor", "drawelementsinstanced"], "WebGL 2.0");

  ref("drawing", "drawelementsinstanced", "drawElementsInstanced()", "gl.drawElementsInstanced(mode, count, type, offset, instanceCount)",
    "Indeksowany wariant instancjonowania.",
    [
      "Indeksy są wspólne dla wszystkich instancji, więc geometria musi być identyczna.",
      "W WebGL1 dostępne przez ANGLE_instanced_arrays.",
      "Dzielniki atrybutów muszą być ustawione przed draw callem."
    ],
    [["mode", "tryb"], ["count", "liczba indeksów"], ["type", "typ indeksu"], ["offset", "offset w bajtach"], ["instanceCount", "liczba instancji"]],
    ["Nie zmieniaj bindingu ELEMENT_ARRAY_BUFFER w środku instancjonowanego draw calla.", "Dla różnych siatek użyj batchowania."],
    ["drawarraysinstanced", "vertexattribdivisor"], "WebGL 2.0");

  ref("drawing", "drawrangeelements", "drawRangeElements()", "gl.drawRangeElements(mode, start, end, count, type, offset)",
    "Rysuje podzbiór indeksów z podaniem zakresu wierzchołków.",
    [
      "start i end informują sterownik o zakresie indeksów, co pozwala ograniczyć walidację i cache.",
      "count to liczba indeksów do narysowania, offset w bajtach.",
      "Dostępne w WebGL2; w WebGL1 nie ma odpowiednika."
    ],
    [["start, end", "zakres indeksów w buforze"], ["count", "liczba indeksów"], ["type", "typ indeksu"], ["offset", "offset w bajtach"]],
    ["Zakres musi obejmować wszystkie indeksy, które zostaną użyte.", "Nie myl zakresu indeksów z zakresem pamięci."],
    ["drawelements", "drawelementsinstanced"], "WebGL 2.0");

  /* ---------------- TEKSTURY ---------------- */
  ref("textures", "createtexture", "createTexture()", "gl.createTexture() → WebGLTexture",
    "Tworzy obiekt tekstury bez rozmiaru i formatu.",
    [
      "Magazyn alokuje texImage2D, texStorage2D lub ich warianty 3D.",
      "Tekstura musi być zbindowana, żeby ustawić parametry lub wgrać dane.",
      "Usuwaj przez deleteTexture, gdy nie jest używana."
    ],
    [],
    ["Tekstura nie jest związana z jednostką — binding zależy od activeTexture.", "Nie twórz tekstur w pętli klatki."],
    ["bindtexture", "teximage2d"], "WebGL 1.0");

  ref("textures", "bindtexture", "bindTexture()", "gl.bindTexture(target, texture)",
    "Wiąże teksturę z celem na aktywnej jednostce.",
    [
      "target to TEXTURE_2D, a w WebGL2 także TEXTURE_3D, TEXTURE_2D_ARRAY, TEXTURE_CUBE_MAP.",
      "Binding jest częścią stanu jednostki tekstury, nie globalny.",
      "null odłącza teksturę od celu."
    ],
    [["target", "cel tekstury"], ["texture", "obiekt tekstury lub null"]],
    ["Nie zakładaj, że tekstura pozostanie zbindowana po zmianie activeTexture.", "Po uploadzie możesz odłączyć teksturę, ale draw call musi ją mieć zbindowaną."],
    ["activetexture", "teximage2d"], "WebGL 1.0");

  ref("textures", "activetexture", "activeTexture()", "gl.activeTexture(gl.TEXTURE0 + unit)",
    "Wybiera jednostkę tekstury dla kolejnych operacji.",
    [
      "Wszystkie bindTexture, texImage2D i texParameteri dotyczą aktywnej jednostki.",
      "Liczba jednostek to MAX_COMBINED_TEXTURE_IMAGE_UNITS (minimum 8 w WebGL1, 32 w WebGL2).",
      "Bez activeTexture operacje dotyczą jednostki 0."
    ],
    [["unit", "stała TEXTURE0…TEXTUREn"]],
    ["Numer jednostki przekazujesz do uniform1i samplera.", "Nie myl jednostki z numerem tekstury."],
    ["bindtexture", "uniform1i"], "WebGL 1.0");

  ref("textures", "teximage2d", "texImage2D()", "gl.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels)",
    "Alokuje teksturę 2D i wgrywa dane.",
    [
      "Dla obrazów dostępna jest skrócona sygnatura z HTMLImageElement, HTMLCanvasElement lub ImageBitmap.",
      "border musi być 0. internalFormat i format muszą być zgodne w WebGL1; w WebGL2 można podać format wewnętrzny.",
      "Wymiary NPOT są dozwolone, ale w WebGL1 ograniczają mipmapy i wrap."
    ],
    [
      ["target", "TEXTURE_2D lub cel cube mapy"],
      ["level", "poziom mipmapy, zwykle 0"],
      ["internalFormat", "format wewnętrzny"],
      ["width, height", "wymiary w pikselach"],
      ["border", "zawsze 0"],
      ["format, type", "format danych i typ"],
      ["pixels", "dane, obraz lub null"]
    ],
    ["Pamiętaj o UNPACK_FLIP_Y_WEBGL i UNPACK_ALIGNMENT.", "Nie wgrywaj obrazu przed jego załadowaniem."],
    ["texsubimage2d", "texstorage2d"], "WebGL 1.0");

  ref("textures", "texsubimage2d", "texSubImage2D()", "gl.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixels)",
    "Podmienia fragment istniejącej tekstury.",
    [
      "Nie zmienia rozmiaru ani formatu tekstury.",
      "Przydaje się do aktualizacji atlasów, wideo i danych generowanych na CPU.",
      "Dla obrazów dostępna jest wersja bez width/height."
    ],
    [["target", "cel"], ["level", "poziom mipmapy"], ["xoffset, yoffset", "pozycja w tekście"], ["width, height", "rozmiar fragmentu"], ["format, type", "format danych"], ["pixels", "dane lub obraz"]],
    ["Zakres musi mieścić się w wymiarach tekstury.", "Dla tekstur niezmiennych (texStorage) to jedyny sposób aktualizacji."],
    ["teximage2d", "texstorage2d"], "WebGL 1.0");

  ref("textures", "texparameteri", "texParameteri()", "gl.texParameteri(target, pname, param)",
    "Ustawia całkowitoliczbowy parametr tekstury.",
    [
      "Najważniejsze: TEXTURE_MIN_FILTER, TEXTURE_MAG_FILTER, TEXTURE_WRAP_S, TEXTURE_WRAP_T.",
      "Parametry dotyczą aktualnie zbindowanej tekstury na aktywnej jednostce.",
      "Dla wartości zmiennoprzecinkowych, np. anizotropii, użyj texParameterf."
    ],
    [["target", "cel tekstury"], ["pname", "nazwa parametru"], ["param", "wartość"]],
    ["Filtr mipmapowy wymaga kompletu mipmap.", "W WebGL1 REPEAT wymaga wymiarów potęgi dwójki."],
    ["generatemipmap", "bindtexture"], "WebGL 1.0");

  ref("textures", "generatemipmap", "generateMipmap()", "gl.generateMipmap(target)",
    "Generuje łańcuch mipmap dla zbindowanej tekstury.",
    [
      "Wymaga wymiarów potęgi dwójki w WebGL1; w WebGL2 działa też dla NPOT.",
      "Po wygenerowaniu można używać filtrów mipmapowych.",
      "Dla tekstur danych rozważ ręczne przygotowanie poziomów lub NEAREST."
    ],
    [["target", "cel tekstury"]],
    ["Nie generuj mipmap co klatkę.", "Dla tekstur array i 3D generowanie dotyczy całego łańcucha."],
    ["texparameteri", "texstorage2d"], "WebGL 1.0");

  ref("textures", "pixelstorei", "pixelStorei()", "gl.pixelStorei(pname, param)",
    "Ustawia sposób interpretacji danych przy uploadzie i odczycie.",
    [
      "UNPACK_FLIP_Y_WEBGL odwraca wiersze obrazu; UNPACK_PREMULTIPLY_ALPHA_WEBGL mnoży kolor przez alfa.",
      "UNPACK_ALIGNMENT domyślnie wynosi 4 bajty i psuje wąskie tekstury RGB.",
      "Stan jest globalny dla kontekstu i obowiązuje do zmiany."
    ],
    [["pname", "np. UNPACK_FLIP_Y_WEBGL"], ["param", "wartość"]],
    ["Dla wąskich tekstur RGB ustaw UNPACK_ALIGNMENT na 1.", "Nie zmieniaj stanu w środku uploadu wielu tekstur bez przywrócenia."],
    ["teximage2d", "texsubimage2d"], "WebGL 1.0");

  ref("textures", "texstorage2d", "texStorage2D()", "gl.texStorage2D(target, levels, internalFormat, width, height)",
    "Alokuje niezmienny magazyn tekstury 2D.",
    [
      "levels to pełna liczba poziomów łącznie z 0, internalFormat jest formatem bez typu (RGBA8, SRGB8_ALPHA8, R16F).",
      "Po alokacji nie można zmienić wymiarów ani formatu — pozostaje texSubImage2D.",
      "Lepsze dla sterownika niż texImage2D, bo rozmiar jest znany z góry."
    ],
    [["target", "TEXTURE_2D"], ["levels", "liczba poziomów"], ["internalFormat", "format wewnętrzny"], ["width, height", "wymiary"]],
    ["Nie używaj texImage2D na teksturze z texStorage — to błąd.", "Sprawdź EXT_color_buffer_float dla formatów float jako render target."],
    ["texsubimage2d", "texstorage3d"], "WebGL 2.0");

  ref("textures", "texstorage3d", "texStorage3D()", "gl.texStorage3D(target, levels, internalFormat, width, height, depth)",
    "Alokuje niezmienny magazyn tekstury 3D lub array.",
    [
      "Dla TEXTURE_2D_ARRAY depth to liczba warstw, dla TEXTURE_3D — liczba przekrojów.",
      "Wszystkie warstwy mają ten sam format i wymiary.",
      "Wypełniaj dane przez texSubImage3D."
    ],
    [["target", "TEXTURE_3D lub TEXTURE_2D_ARRAY"], ["levels", "liczba poziomów"], ["internalFormat", "format"], ["width, height, depth", "wymiary"]],
    ["Pamięć rośnie szybko — 256³ RGBA8 to 64 MB.", "Sprawdź MAX_ARRAY_TEXTURE_LAYERS lub MAX_3D_TEXTURE_SIZE."],
    ["texstorage2d", "texsubimage3d"], "WebGL 2.0");

  ref("textures", "texsubimage3d", "texSubImage3D()", "gl.texSubImage3D(target, level, x, y, z, width, height, depth, format, type, pixels)",
    "Wgrywa dane do tekstury 3D lub warstwy tekstury array.",
    [
      "Dla pojedynczej warstwy ustaw depth = 1 i z = indeks warstwy.",
      "Nie zmienia rozmiaru ani formatu tekstury.",
      "Pamiętaj o UNPACK_ALIGNMENT i flipY."
    ],
    [["target", "TEXTURE_3D lub TEXTURE_2D_ARRAY"], ["level", "poziom"], ["x, y, z", "pozycja"], ["width, height, depth", "rozmiar"], ["format, type", "format danych"], ["pixels", "dane"]],
    ["Zakres musi mieścić się w wymiarach tekstury.", "Dla array warstwy nie mieszają się dzięki indeksowi całkowitemu."],
    ["texstorage3d", "texsubimage2d"], "WebGL 2.0");

  ref("textures", "deletetexture", "deleteTexture()", "gl.deleteTexture(texture)",
    "Usuwa teksturę i zwalnia jej pamięć.",
    [
      "Jeśli tekstura jest używana przez draw call, usunięcie jest odraczane do zakończenia pracy GPU.",
      "Uchwyt staje się nieaktualny.",
      "Usuwaj też tekstury render targetów, gdy odtwarzasz framebuffer."
    ],
    [["texture", "obiekt tekstury"]],
    ["Nie usuwaj tekstury, do której odwołuje się framebuffer — najpierw odłącz.", "Przy resize targetów usuwaj stare tekstury."],
    ["createtexture", "deletetexture"], "WebGL 1.0");

  /* ---------------- FRAMEBUFFERY ---------------- */
  ref("framebuffers", "createframebuffer", "createFramebuffer()", "gl.createFramebuffer() → WebGLFramebuffer",
    "Tworzy obiekt framebuffera bez załączników.",
    [
      "Framebuffer to kontener referencji do tekstur i renderbufferów. Sam nie ma rozmiaru.",
      "Domyślny framebuffer (null) to canvas.",
      "Usuwaj przez deleteFramebuffer; załączniki zwalniaj osobno."
    ],
    [],
    ["Framebuffer nie jest teksturą — nie można go próbkować.", "Po konfiguracji sprawdź kompletność."],
    ["bindframebuffer", "checkframebufferstatus"], "WebGL 1.0");

  ref("framebuffers", "bindframebuffer", "bindFramebuffer()", "gl.bindFramebuffer(target, framebuffer | null)",
    "Wiąże framebuffer jako cel renderowania.",
    [
      "null oznacza domyślny framebuffer canvasu.",
      "Binding jest częścią stanu kontekstu.",
      "Nie zapomnij przywrócić null przed prezentacją."
    ],
    [["target", "FRAMEBUFFER, READ_FRAMEBUFFER lub DRAW_FRAMEBUFFER"], ["framebuffer", "obiekt lub null"]],
    ["W WebGL2 READ_FRAMEBUFFER i DRAW_FRAMEBUFFER pozwalają osobno ustawić źródło i cel blitu.", "Nie zostawiaj offscreen framebuffera zbindowanego przez pomyłkę."],
    ["framebuffertexture2d", "checkframebufferstatus"], "WebGL 1.0");

  ref("framebuffers", "framebuffertexture2d", "framebufferTexture2D()", "gl.framebufferTexture2D(target, attachment, textarget, texture, level)",
    "Podłącza teksturę jako załącznik framebuffera.",
    [
      "Dla koloru użyj COLOR_ATTACHMENT0, dla głębi DEPTH_ATTACHMENT.",
      "textarget to TEXTURE_2D, a level musi być 0 dla renderowania.",
      "Tekstura nie może być jednocześnie źródłem i celem w tym samym draw callu."
    ],
    [["target", "FRAMEBUFFER"], ["attachment", "COLOR_ATTACHMENT0, DEPTH_ATTACHMENT…"], ["textarget", "typ tekstury"], ["texture", "obiekt tekstury lub null"], ["level", "poziom mipmapy"]],
    ["Sprawdź kompletność po podłączeniu.", "Dla tekstur array użyj framebufferTextureLayer."],
    ["framebufferrenderbuffer", "checkframebufferstatus"], "WebGL 1.0");

  ref("framebuffers", "framebufferrenderbuffer", "framebufferRenderbuffer()", "gl.framebufferRenderbuffer(target, attachment, renderbuffertarget, renderbuffer)",
    "Podłącza renderbuffer jako załącznik framebuffera.",
    [
      "Renderbuffer jest tańszy od tekstury, gdy nie musisz go próbkować.",
      "Idealny dla głębi i stencilu.",
      "Ma stały format i brak filtrowania."
    ],
    [["target", "FRAMEBUFFER"], ["attachment", "DEPTH_ATTACHMENT…"], ["renderbuffertarget", "RENDERBUFFER"], ["renderbuffer", "obiekt lub null"]],
    ["Renderbuffer musi mieć alokację przez renderbufferStorage.", "Wymiary muszą być spójne z resztą załączników."],
    ["renderbufferstorage", "framebuffertexture2d"], "WebGL 1.0");

  ref("framebuffers", "checkframebufferstatus", "checkFramebufferStatus()", "gl.checkFramebufferStatus(target) → GLenum",
    "Sprawdza, czy framebuffer jest kompletny i gotowy do renderowania.",
    [
      "FRAMEBUFFER_COMPLETE oznacza sukces. Inne kody wskazują brakujący lub niezgodny załącznik.",
      "Wywołuj po konfiguracji i po resize.",
      "Niekompletny framebuffer powoduje INVALID_FRAMEBUFFER_OPERATION przy draw callu."
    ],
    [["target", "FRAMEBUFFER"]],
    ["Nie zakładaj kompletności na podstawie braku błędów.", "Loguj kod błędu w formacie szesnastkowym."],
    ["createframebuffer", "framebuffertexture2d"], "WebGL 1.0");

  ref("framebuffers", "createrenderbuffer", "createRenderbuffer()", "gl.createRenderbuffer() → WebGLRenderbuffer",
    "Tworzy obiekt renderbuffera.",
    [
      "Renderbuffer to bufor przeznaczony wyłącznie do renderowania — nie da się go próbkować w shaderze.",
      "Magazyn alokuje renderbufferStorage.",
      "Usuwaj przez deleteRenderbuffer."
    ],
    [],
    ["Dla głębi i stencilu renderbuffer jest zwykle wystarczający.", "Dla koloru, który chcesz później czytać, użyj tekstury."],
    ["renderbufferstorage", "framebufferrenderbuffer"], "WebGL 1.0");

  ref("framebuffers", "renderbufferstorage", "renderbufferStorage()", "gl.renderbufferStorage(target, internalFormat, width, height)",
    "Alokuje magazyn renderbuffera o zadanym formacie i rozmiarze.",
    [
      "Najczęstsze formaty: DEPTH_COMPONENT16/24, DEPTH_STENCIL, RGBA8.",
      "Nie można zmienić rozmiaru bez ponownej alokacji.",
      "Wymiary muszą być zgodne z załącznikami framebuffera."
    ],
    [["target", "RENDERBUFFER"], ["internalFormat", "format"], ["width, height", "wymiary"]],
    ["Po resize odtwórz renderbuffer.", "Sprawdź, czy format jest renderowalny na danej platformie."],
    ["createrenderbuffer", "framebufferrenderbuffer"], "WebGL 1.0");

  ref("framebuffers", "readpixels", "readPixels()", "gl.readPixels(x, y, width, height, format, type, pixels)",
    "Odczytuje piksele z aktualnego framebuffera do tablicy.",
    [
      "Wymaga poprawnego READ_BUFFER (W WebGL2 wybierz COLOR_ATTACHMENT n).",
      "Jest synchroniczne i wolne — wymusza zakończenie pracy GPU.",
      "Używaj do zrzutów, testów i podglądu, nie do logiki co klatkę."
    ],
    [["x, y, width, height", "prostokąt odczytu"], ["format, type", "format danych"], ["pixels", "tablica docelowa"]],
    ["Pamiętaj o PACK_ALIGNMENT.", "Dla dużych odczytów rozważ PBO w WebGL2."],
    ["blitframebuffer", "pixelstorei"], "WebGL 1.0");

  ref("framebuffers", "blitframebuffer", "blitFramebuffer()", "gl.blitFramebuffer(srcX0, srcY0, srcX1, srcY1, dstX0, dstY0, dstX1, dstY1, mask, filter)",
    "Kopiuje prostokąt między framebufferami.",
    [
      "mask to COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT lub STENCIL_BUFFER_BIT.",
      "filter to NEAREST lub LINEAR (LINEAR tylko dla koloru).",
      "Pozwala kopiować z inną rozdzielczością, np. przy downsample."
    ],
    [["src…", "prostokąt źródła"], ["dst…", "prostokąt celu"], ["mask", "co kopiować"], ["filter", "NEAREST lub LINEAR"]],
    ["Framebuffery muszą być kompletne, a formaty zgodne.", "W WebGL2 użyj READ_FRAMEBUFFER i DRAW_FRAMEBUFFER."],
    ["readpixels", "framebuffertexture2d"], "WebGL 2.0");

  ref("framebuffers", "drawbuffers", "drawBuffers()", "gl.drawBuffers([gl.COLOR_ATTACHMENT0, ...])",
    "Wskazuje aktywne cele koloru dla fragment shadera.",
    [
      "Wymagane przy MRT, gdy shader ma więcej niż jedno wyjście.",
      "Dla framebuffera bez koloru użyj [gl.NONE].",
      "Kolejność odpowiada layout(location = N) w shaderze."
    ],
    [["buffers", "tablica stałych COLOR_ATTACHMENT n"]],
    ["Liczba celów nie może przekroczyć MAX_DRAW_BUFFERS.", "Sprawdź kompletność framebuffera po ustawieniu."],
    ["framebuffertexture2d", "checkframebufferstatus"], "WebGL 2.0");

  ref("framebuffers", "framebuffertexturelayer", "framebufferTextureLayer()", "gl.framebufferTextureLayer(target, attachment, texture, level, layer)",
    "Podłącza pojedynczą warstwę tekstury array lub 3D jako załącznik.",
    [
      "Umożliwia renderowanie do wybranej warstwy bez kopiowania.",
      "Przydatne w atlasach render targetów i G-bufferach array.",
      "Tekstura musi mieć odpowiedni format i wymiary."
    ],
    [["target", "FRAMEBUFFER"], ["attachment", "COLOR_ATTACHMENT0…"], ["texture", "tekstura array/3D"], ["level", "poziom"], ["layer", "indeks warstwy"]],
    ["Warstwa musi istnieć w teksturze.", "Nie renderuj do tej samej warstwy, którą próbkujesz."],
    ["texstorage3d", "drawbuffers"], "WebGL 2.0");

  ref("framebuffers", "deleteframebuffer", "deleteFramebuffer()", "gl.deleteFramebuffer(framebuffer)",
    "Usuwa framebuffer wraz z powiązaniami załączników.",
    [
      "Samo usunięcie framebuffera nie zwalnia tekstur ani renderbufferów, które były do niego podłączone.",
      "Jeśli framebuffer jest aktualnie zbindowany, WebGL przełączy się na domyślny framebuffer.",
      "Załączniki zwalniaj osobno przez deleteTexture i deleteRenderbuffer, pamiętając, że mogą być współdzielone."
    ],
    [["framebuffer", "obiekt zwrócony przez createFramebuffer"]],
    ["Nie usuwaj framebuffera, do którego wciąż renderujesz w następnej klatce.", "Kolejność zwalniania: framebuffer, potem załączniki."],
    ["createframebuffer", "deletetexture"], "WebGL 1.0");

  /* ---------------- STAN ---------------- */
  ref("state", "enable", "enable()", "gl.enable(cap)",
    "Włącza funkcję stanu kontekstu.",
    [
      "Najczęstsze: DEPTH_TEST, BLEND, CULL_FACE, SCISSOR_TEST, STENCIL_TEST, POLYGON_OFFSET_FILL.",
      "Stan jest globalny dla kontekstu i obowiązuje do zmiany.",
      "Nie resetuje się po draw callu ani po zmianie programu."
    ],
    [["cap", "stała funkcji"]],
    ["Nie zakładaj stanu domyślnego po inicjalizacji — ustaw explicite.", "Wyłączaj funkcje, których nie potrzebujesz, żeby uniknąć nieoczekiwanych efektów."],
    ["disable", "getparameter"], "WebGL 1.0");

  ref("state", "disable", "disable()", "gl.disable(cap)",
    "Wyłącza funkcję stanu kontekstu.",
    [
      "Odpowiednik enable dla wybranej funkcji.",
      "Wyłączenie DEPTH_TEST sprawia, że kolejność rysowania decyduje o obrazie.",
      "Pamiętaj o przywróceniu stanu po przebiegach specjalnych."
    ],
    [["cap", "stała funkcji"]],
    ["Nie wyłączaj cullingu, żeby ukryć zły winding — to maskuje problem.", "Po post-processingu przywróć stan sceny."],
    ["enable", "getparameter"], "WebGL 1.0");

  ref("state", "depthfunc", "depthFunc()", "gl.depthFunc(func)",
    "Ustawia operator porównania testu głębi.",
    [
      "Domyślnie LESS. LEQUAL przydaje się przy nakładkach o tej samej głębi.",
      "Test głębi musi być włączony przez DEPTH_TEST.",
      "Wynik testu decyduje o zapisie koloru i głębi."
    ],
    [["func", "LESS, LEQUAL, GREATER, ALWAYS…"]],
    ["Nie zmieniaj depthFunc w środku obiektu, jeśli nie rozumiesz konsekwencji.", "Dla przezroczystości częściej wyłącza się zapis głębi niż zmienia operator."],
    ["depthmask", "cleardepth"], "WebGL 1.0");

  ref("state", "depthmask", "depthMask()", "gl.depthMask(flag)",
    "Włącza lub wyłącza zapis do bufora głębi.",
    [
      "Test nadal działa, ale wynik nie jest zapisywany.",
      "Kluczowe dla przezroczystości, cząstek i efektów, które mają nie zasłaniać kolejnych obiektów.",
      "Domyślnie true."
    ],
    [["flag", "true lub false"]],
    ["Po rysowaniu przezroczystości przywróć true.", "Nie wyłączaj zapisu dla całej sceny 3D."],
    ["depthfunc", "enable"], "WebGL 1.0");

  ref("state", "blendfunc", "blendFunc()", "gl.blendFunc(srcFactor, dstFactor)",
    "Ustawia współczynniki blendingu dla źródła i celu.",
    [
      "Klasyczna alfa: SRC_ALPHA i ONE_MINUS_SRC_ALPHA. Additive: SRC_ALPHA i ONE.",
      "Współczynniki mogą zależeć od alfa, koloru źródła lub celu.",
      "Blending musi być włączony przez BLEND."
    ],
    [["srcFactor", "współczynnik źródła"], ["dstFactor", "współczynnik celu"]],
    ["Blending nie jest przemienny — sortuj przezroczyste obiekty.", "Nie mieszaj trybów bez grupowania draw calli."],
    ["blendfuncseparate", "blendequation"], "WebGL 1.0");

  ref("state", "blendfuncseparate", "blendFuncSeparate()", "gl.blendFuncSeparate(srcRGB, dstRGB, srcAlpha, dstAlpha)",
    "Ustawia osobne współczynniki dla koloru i alfa.",
    [
      "Przydatne, gdy chcesz zachować alfa dla dalszej kompozycji, a inaczej mieszać RGB.",
      "Często używane w render targetach z przezroczystością.",
      "Wymaga włączonego BLEND."
    ],
    [["srcRGB, dstRGB", "współczynniki koloru"], ["srcAlpha, dstAlpha", "współczynniki alfa"]],
    ["Domyślne zachowanie alfa może nie odpowiadać temu, czego oczekujesz.", "Sprawdź premultipliedAlpha w kontekście."],
    ["blendfunc", "blendequation"], "WebGL 1.0");

  ref("state", "blendequation", "blendEquation()", "gl.blendEquation(mode)",
    "Wybierze operator blendingu.",
    [
      "FUNC_ADD (domyślnie), FUNC_SUBTRACT, FUNC_REVERSE_SUBTRACT, MIN, MAX.",
      "Dotyczy całego kontekstu, nie pojedynczego draw calla.",
      "W WebGL2 dostępne są warianty Separate."
    ],
    [["mode", "operator blendingu"]],
    ["Nie zmieniaj równania w środku batcha bez przywrócenia.", "MIN i MAX ignorują współczynniki."],
    ["blendfunc", "enable"], "WebGL 1.0");

  ref("state", "cullface", "cullFace()", "gl.cullFace(mode)",
    "Wybierze ściany odrzucane przez culling.",
    [
      "BACK (domyślnie), FRONT lub FRONT_AND_BACK.",
      "Wymaga włączonego CULL_FACE.",
      "Dla siatek z odwróconym windingiem połowa geometrii zniknie."
    ],
    [["mode", "BACK, FRONT lub FRONT_AND_BACK"]],
    ["Nie wyłączaj cullingu, żeby ukryć zły winding.", "Dla materiałów dwustronnych wyłącz culling świadomie."],
    ["frontface", "enable"], "WebGL 1.0");

  ref("state", "frontface", "frontFace()", "gl.frontFace(mode)",
    "Określa kierunek nawijania uznawany za przedni.",
    [
      "CCW (domyślnie) lub CW.",
      "Zmiana przydaje się przy importowanych modelach z odwróconym windingiem.",
      "Wpływa na culling i na to, która strona jest „przód”."
    ],
    [["mode", "CCW lub CW"]],
    ["Spójność windingiem jest ważniejsza niż globalne przełączanie.", "Ujemna skala w macierzy modelu odwraca winding."],
    ["cullface", "enable"], "WebGL 1.0");

  ref("state", "colormask", "colorMask()", "gl.colorMask(r, g, b, a)",
    "Włącza lub wyłącza zapis poszczególnych kanałów koloru.",
    [
      "Przydatne do renderowania tylko głębi (wszystkie false).",
      "Używane w debugowaniu kanałów i efektach.",
      "Domyślnie wszystkie kanały są zapisywane."
    ],
    [["r, g, b, a", "wartości logiczne"]],
    ["Po renderowaniu głębi przywróć maskę koloru.", "Nie myl z blendingiem — maska całkowicie blokuje zapis."],
    ["enable", "depthmask"], "WebGL 1.0");

  ref("state", "scissor", "scissor()", "gl.scissor(x, y, width, height)",
    "Ustawia prostokąt obcinania zapisu i czyszczenia.",
    [
      "Wymaga włączenia SCISSOR_TEST.",
      "Współrzędne liczone od lewego dolnego rogu.",
      "Idealny do minimap, split-screenu i czyszczenia fragmentów."
    ],
    [["x, y", "początek"], ["width, height", "rozmiar"]],
    ["Scissor ogranicza zapis, viewport tylko mapuje NDC.", "Po użyciu wyłącz SCISSOR_TEST."],
    ["viewport", "enable"], "WebGL 1.0");

  ref("state", "cleardepth", "clearDepth()", "gl.clearDepth(depth)",
    "Ustawia wartość wpisywaną do bufora głębi przez clear.",
    [
      "Domyślnie 1.0, czyli najdalej.",
      "Wartość musi być w zakresie 0–1.",
      "Dla odwróconej głębi używa się 0.0, ale wymaga spójnej projekcji."
    ],
    [["depth", "wartość 0–1"]],
    ["Nie zmieniaj konwencji głębi w połowie projektu.", "Pamiętaj, że near/far wpływają na precyzję."],
    ["clear", "depthfunc"], "WebGL 1.0");

  ref("state", "polygonoffset", "polygonOffset()", "gl.polygonOffset(factor, units)",
    "Przesuwa głębię rysowanych trójkątów, aby uniknąć z-fightingu.",
    [
      "Wymaga włączenia POLYGON_OFFSET_FILL.",
      "Przydatne do dekalów, cieni i siatek na powierzchniach.",
      "Wartości dobiera się eksperymentalnie."
    ],
    [["factor", "mnożnik nachylenia"], ["units", "offset w jednostkach głębi"]],
    ["Nie zastępuje poprawnej geometrii — maskuje problem.", "Po użyciu wyłącz POLYGON_OFFSET_FILL."],
    ["depthfunc", "enable"], "WebGL 1.0");

  /* ---------------- WEBGL2 ---------------- */
  ref("webgl2", "bindbufferbase", "bindBufferBase()", "gl.bindBufferBase(target, index, buffer)",
    "Podłącza bufor do punktu bindingowego celu.",
    [
      "Dla UNIFORM_BUFFER wiąże bufor z punktem używanym przez uniformBlockBinding.",
      "Dla TRANSFORM_FEEDBACK_BUFFER wiąże bufor z indeksem wyjścia.",
      "bindBufferRange pozwala dodatkowo wskazać offset i rozmiar."
    ],
    [["target", "UNIFORM_BUFFER lub TRANSFORM_FEEDBACK_BUFFER"], ["index", "punkt bindingowy"], ["buffer", "obiekt bufora lub null"]],
    ["Nie mieszaj bindBufferBase z klasycznym bindBuffer dla tego samego celu bez zrozumienia stanu.", "Sprawdź limity MAX_UNIFORM_BUFFER_BINDINGS."],
    ["uniformblockbinding", "begintransformfeedback"], "WebGL 2.0");

  ref("webgl2", "transformfeedbackvaryings", "transformFeedbackVaryings()", "gl.transformFeedbackVaryings(program, varyings, bufferMode)",
    "Wybiera wyjścia vertex shadera zapisywane przez transform feedback.",
    [
      "Musi być wywołane przed linkProgram.",
      "bufferMode to INTERLEAVED_ATTRIBS lub SEPARATE_ATTRIBS.",
      "Kolejność nazw odpowiada indeksom bindingów."
    ],
    [["program", "obiekt programu"], ["varyings", "tablica nazw out"], ["bufferMode", "tryb zapisu"]],
    ["Bez tego wywołania transform feedback nie zapisze nic.", "Nazwy muszą odpowiadać deklaracjom w shaderze."],
    ["begintransformfeedback", "bindbufferbase"], "WebGL 2.0");

  ref("webgl2", "begintransformfeedback", "beginTransformFeedback()", "gl.beginTransformFeedback(primitiveMode)",
    "Rozpoczyna zapis wyjść vertex shadera do buforów.",
    [
      "primitiveMode musi być zgodny z trybem draw calla: POINTS, LINES lub TRIANGLES.",
      "Nie można rozpocząć w trakcie innego transform feedbacku.",
      "Zakończ przez endTransformFeedback."
    ],
    [["primitiveMode", "tryb prymitywu"]],
    ["Włącz RASTERIZER_DISCARD, jeśli nie chcesz rysować.", "Nie czytaj bufora, do którego piszesz."],
    ["endtransformfeedback", "transformfeedbackvaryings"], "WebGL 2.0");

  ref("webgl2", "endtransformfeedback", "endTransformFeedback()", "gl.endTransformFeedback()",
    "Kończy zapis transform feedback.",
    [
      "Po zakończeniu bufory zawierają wyniki i mogą być użyte jako źródło wierzchołków.",
      "Wyłącz RASTERIZER_DISCARD, jeśli był włączony.",
      "Nie pozostawiaj aktywnego transform feedbacku między klatkami."
    ],
    [],
    ["Sprawdź, czy draw call miał miejsce między begin i end.", "Po zakończeniu odłącz bufory, jeśli nie są potrzebne."],
    ["begintransformfeedback", "bindbufferbase"], "WebGL 2.0");

  ref("webgl2", "createquery", "createQuery()", "gl.createQuery() → WebGLQuery",
    "Tworzy obiekt zapytania do pomiaru lub testów.",
    [
      "Zapytania służą do pomiaru czasu GPU (EXT_disjoint_timer_query) i testów okluzji.",
      "Wynik odczytujesz asynchronicznie przez getQueryParameter.",
      "Usuwaj przez deleteQuery."
    ],
    [],
    ["Nie zostawiaj zapytań w produkcji bez potrzeby.", "Wynik może być niedostępny od razu."],
    ["beginquery", "getqueryparameter"], "WebGL 2.0");

  ref("webgl2", "beginquery", "beginQuery()", "gl.beginQuery(target, query)",
    "Rozpoczyna zapytanie dla wybranego celu.",
    [
      "Dla timer query target to TIME_ELAPSED_EXT.",
      "Nie można rozpocząć dwóch zapytań tego samego celu jednocześnie.",
      "Zakończ przez endQuery."
    ],
    [["target", "cel zapytania"], ["query", "obiekt zapytania"]],
    ["Sprawdź rozszerzenie przed użyciem.", "Nie mierz pustych przebiegów — wynik będzie mylący."],
    ["endquery", "getqueryparameter"], "WebGL 2.0");

  ref("webgl2", "endquery", "endQuery()", "gl.endQuery(target)",
    "Kończy aktywne zapytanie.",
    [
      "Wynik staje się dostępny po zakończeniu pracy GPU.",
      "Sprawdź QUERY_RESULT_AVAILABLE przed odczytem.",
      "Dla timer query sprawdź GPU_DISJOINT_EXT."
    ],
    [["target", "cel zapytania"]],
    ["Nie blokuj wątku oczekiwaniem na wynik.", "Odbieraj wynik w kolejnej klatce."],
    ["beginquery", "getqueryparameter"], "WebGL 2.0");

  ref("webgl2", "getqueryparameter", "getQueryParameter()", "gl.getQueryParameter(query, pname)",
    "Odczytuje parametr zapytania, np. wynik lub dostępność.",
    [
      "QUERY_RESULT zwraca wynik po zakończeniu, QUERY_RESULT_AVAILABLE mówi, czy można go pobrać.",
      "Dla timer query wynik jest w nanosekundach.",
      "Odczyt przed dostępnością może zwrócić zero lub błąd."
    ],
    [["query", "obiekt zapytania"], ["pname", "QUERY_RESULT lub QUERY_RESULT_AVAILABLE"]],
    ["Nie odczytuj co klatkę, jeśli zapytanie trwa dłużej.", "Sprawdź disjoint przed interpretacją."],
    ["beginquery", "endquery"], "WebGL 2.0");

  ref("webgl2", "getbuffersubdata", "getBufferSubData()", "gl.getBufferSubData(target, srcByteOffset, dstBuffer)",
    "Kopiuje dane z bufora GPU do tablicy po stronie CPU.",
    [
      "Przydaje się do debugowania transform feedback i odczytu wyników.",
      "Powoduje synchronizację z GPU — nie wywołuj co klatkę.",
      "Dla dużych odczytów rozważ PBO."
    ],
    [["target", "cel bufora"], ["srcByteOffset", "offset źródła"], ["dstBuffer", "tablica docelowa"]],
    ["Zakres musi mieścić się w buforze.", "Odczyt jest wolny — używaj w diagnostyce."],
    ["readpixels", "endtransformfeedback"], "WebGL 2.0");

  ref("webgl2", "texelfetch", "texelFetch()", "texelFetch(sampler, ivec2 coord, int lod) → vec4",
    "Odczytuje dokładny texel bez filtrowania i normalizacji UV.",
    [
      "Współrzędne są całkowite w zakresie rozmiaru tekstury.",
      "Przydatne do danych, atlasów i vertex pullingu.",
      "Dla tekstur array i 3D użyj ivec3."
    ],
    [["sampler", "tekstura"], ["coord", "współrzędne całkowite"], ["lod", "poziom mipmapy"]],
    ["Poza zakresem wynik jest niezdefiniowany.", "Nie używaj do zwykłego próbkowania z filtrem."],
    ["texturesize", "vertexattribpointer"], "WebGL 2.0");

  ref("webgl2", "texturesize", "textureSize()", "textureSize(sampler, level) → ivec2",
    "Zwraca wymiary tekstury na danym poziomie mipmapy.",
    [
      "Dla tekstur array i 3D zwraca ivec3.",
      "Pozwala liczyć rozmiar texela bez dodatkowych uniformów.",
      "Dostępne w WebGL2; w WebGL1 trzeba przekazać rozmiar z JS."
    ],
    [["sampler", "tekstura"], ["level", "poziom mipmapy"]],
    ["Nie wywołuj w pętli dla każdego fragmentu, jeśli możesz przekazać rozmiar uniformem.", "Nie myl z rozmiarem canvasu."],
    ["texelfetch"], "WebGL 2.0");

  ref("webgl2", "fencesync", "fenceSync()", "gl.fenceSync(condition, flags) → WebGLSync",
    "Tworzy obiekt synchronizacji do oczekiwania na GPU.",
    [
      "condition to SYNC_GPU_COMMANDS_COMPLETE, flags zwykle 0.",
      "Synchronizacja jest używana z clientWaitSync.",
      "Usuwaj przez deleteSync."
    ],
    [["condition", "SYNC_GPU_COMMANDS_COMPLETE"], ["flags", "0"]],
    ["Nie używaj do codziennej synchronizacji klatek.", "Pamiętaj o zwolnieniu obiektu."],
    ["clientwaitsync"], "WebGL 2.0");

  ref("webgl2", "clientwaitsync", "clientWaitSync()", "gl.clientWaitSync(sync, flags, timeout)",
    "Czeka po stronie CPU na zakończenie pracy GPU.",
    [
      "Zwraca ALREADY_SIGNALED, TIMEOUT_EXPIRED, CONDITION_SATISFIED lub WAIT_FAILED.",
      "Blokuje wątek — nie używaj w pętli klatki.",
      "Przydatne w testach i przy odczycie wyników."
    ],
    [["sync", "obiekt synchronizacji"], ["flags", "SYNC_FLUSH_COMMANDS_BIT lub 0"], ["timeout", "w nanosekundach"]],
    ["Nie oczekuj bez limitu.", "Do pomiarów używaj timer query."],
    ["fencesync"], "WebGL 2.0");

  /* ---------------- DEBUG ---------------- */
  ref("debug", "getshaderinfolog-debug", "Shader log — strategia", "gl.getShaderInfoLog(shader)",
    "Jak czytać logi kompilacji, żeby nie zgadywać.",
    [
      "Zawsze loguj numer linii i kilka linii kontekstu. Większość błędów to literówki, niezgodne typy lub brak precision.",
      "Jeśli log jest pusty, sprawdź BOM, wersję GLSL i to, czy źródło zostało w ogóle ustawione.",
      "Nie ufaj dokładnemu formatowi między przeglądarkami — szukaj nazwy zmiennej i numeru linii."
    ],
    [["shader", "obiekt shadera"]],
    ["Zapisuj źródło shadera w mapie z nazwą, żeby móc je wyświetlić.", "Nie kompiluj w pętli — cache'uj programy."],
    ["getshaderinfolog", "getprograminfolog"], "WebGL 1.0");

  ref("debug", "debugrendererinfo", "WEBGL_debug_renderer_info", "gl.getExtension(\"WEBGL_debug_renderer_info\")",
    "Udostępnia nazwę GPU i dostawcy do diagnostyki.",
    [
      "UNMASKED_VENDOR_WEBGL i UNMASKED_RENDERER_WEBGL pozwalają rozpoznać sprzęt.",
      "Może być zablokowane przez politykę prywatności lub przeglądarkę.",
      "Nie używaj do wykrywania funkcji — od tego są limity i rozszerzenia."
    ],
    [],
    ["Nie uzależniaj działania aplikacji od konkretnego GPU.", "Wysyłaj te dane w raportach błędów."],
    ["getextension", "getparameter"], "WebGL 1.0");

  ref("debug", "losecontext", "WEBGL_lose_context", "gl.getExtension(\"WEBGL_lose_context\")",
    "Pozwala wymusić utratę i przywrócenie kontekstu w testach.",
    [
      "loseContext() symuluje awarię, restoreContext() przywraca kontekst.",
      "Świetne do testowania obsługi webglcontextlost/restored.",
      "Nie używaj w produkcji do „resetowania” sceny."
    ],
    [],
    ["Po loseContext wszystkie zasoby są nieważne.", "Nie wywołuj restoreContext bez wcześniejszego loseContext."],
    ["iscontextlost"], "WebGL 1.0");
})();
