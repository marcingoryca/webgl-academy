/* TRIAD — kurs 06: Oświetlenie */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "swiatlo",
    title: "Oświetlenie",
    subtitle: "Model Phonga, wiele świateł, gamma, HDR i pierwsze mapy cieni.",
    level: "Średni",
    hours: 4,
    palette: ["#ca8a04", "#0d9488"],
    motif: "light",
    icon: "sun",
    description: "Kurs o tym, jak z normalnych, kierunków i materiałów powstaje obraz. Od klasycznego Phonga przez wiele świateł i liniową przestrzeń koloru aż do mapy cieni z PCF.",
    outcomes: [
      "Liczysz oświetlenie Phonga i Blinn-Phonga we fragment shaderze.",
      "Obsługujesz wiele świateł bez rekompilacji shaderów.",
      "Pracujesz w liniowej przestrzeni i wiesz, po co HDR oraz mapy cieni."
    ],
    modules: [
      {
        title: "Model oświetlenia",
        lessons: [
          l("g6-01", "Phong i Blinn-Phong krok po kroku", 60, 70, "Ambient, diffuse, specular i wektor połówkowy.", [
            lead("Oświetlenie w WebGL to równanie w shaderze, nie funkcja API. Masz normalną, kierunek światła, kierunek do kamery i materiał — reszta to matematyka."),
            p("Model Phonga dzieli światło na trzy składniki. Ambient to stała podstawa, która udaje odbicia globalne. Diffuse zależy od kąta między normalną a kierunkiem światła (dot). Specular zależy od kąta między normalną a wektorem połówkowym (Blinn-Phong) lub odbitym promieniem (klasyczny Phong). Sumę mnożysz przez kolor materiału."),
            code("GLSL ES 3.00", "Blinn-Phong dla jednego światła kierunkowego", `#version 300 es
precision highp float;

in vec3 vWorldPosition;
in vec3 vNormal;

uniform vec3 uCameraPosition;
uniform vec3 uLightDirection; // kierunek, w którym świeci światło
uniform vec3 uLightColor;
uniform vec3 uBaseColor;
uniform float uShininess;

out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 l = normalize(-uLightDirection);
  vec3 v = normalize(uCameraPosition - vWorldPosition);
  vec3 h = normalize(l + v);

  float ndotl = max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, h), 0.0), uShininess);

  vec3 ambient = uBaseColor * 0.08;
  vec3 diffuse = uBaseColor * uLightColor * ndotl;
  vec3 specular = uLightColor * spec * 0.35;

  outColor = vec4(ambient + diffuse + specular, 1.0);
}`),
            h("Kierunek światła kontra pozycja"),
            p("Światło kierunkowe (słońce) ma tylko kierunek. Światło punktowe ma pozycję, więc dla każdego fragmentu liczysz wektor do światła i tłumienie z odległości. Światło spot dokłada stożek i dwa kąty. Mieszanie tych typów w jednym shaderze wymaga jednolitej struktury danych albo osobnych gałęzi."),
            code("GLSL ES 3.00", "światło punktowe z tłumieniem", `vec3 lightVector = uLightPosition - vWorldPosition;
float distance = length(lightVector);
vec3 l = lightVector / max(distance, 0.0001);

float attenuation = 1.0 / (1.0 + 0.09 * distance + 0.032 * distance * distance);
vec3 diffuse = uBaseColor * uLightColor * max(dot(n, l), 0.0) * attenuation;`),
            h("Wektory i funkcje matematyczne"),
            api("dot() (GLSL)", "dot(a, b) → float", "Iloczyn skalarny. Dla znormalizowanych wektorów daje cosinus kąta: 1 gdy zgodne, 0 gdy prostopadłe, -1 gdy przeciwne. W oświetleniu diffuse używa się max(dot(n, l), 0.0), żeby odciąć światło z tyłu."),
            api("reflect() (GLSL)", "reflect(I, N) → vecN", "Odbija wektor padający I względem normalnej N. Używane w klasycznym Phongu i odbiciach environment. W Blinn-Phongu zastępuje je wektor połówkowy, co jest tańsze i daje szerszy highlight."),
            api("pow() (GLSL)", "pow(x, y) → float", "Potęgowanie. W specular wykładnik shininess kontroluje rozmiar refleksu: większa wartość — mniejszy, ostrzejszy. Dla x < 0 wynik jest nieokreślony, dlatego najpierw max(dot, 0.0)."),
            api("normalize() (GLSL)", "normalize(v) → vecN", "Normalizuje wektor. Normalna po interpolacji nie ma długości 1, a wektor do kamery i światła trzeba znormalizować po odjęciu pozycji. Brak normalizacji daje zbyt ciemne lub zbyt jasne oświetlenie."),
            table(["Składnik", "Wzór", "Co udaje"], [
              ["Ambient", "base * ambientColor", "Światło otoczenia, brak kierunku."],
              ["Diffuse", "base * light * max(dot(n,l),0)", "Rozproszone odbicie od matowej powierzchni."],
              ["Specular", "light * pow(max(dot(n,h),0), shininess)", "Połysk, refleks od źródła."],
              ["Attenuation", "1 / (1 + a·d + b·d²)", "Spadek światła z odległością."]
            ]),
            note("Fizyka czy wrażenie?", "Phong nie jest fizycznie poprawny, ale szybki i przewidywalny. PBR (GGX, Fresnel) daje lepsze materiały, jednak wymaga więcej obliczeń i danych. Na start Phong wystarcza, żeby zrozumieć kierunki i normalne."),
            warn("Kolor światła i materiału mnoży się w przestrzeni liniowej. Jeśli tekstura jest sRGB, a nie konwertujesz jej na linear, highlighty i cienie będą wyglądać „przepalone”. To temat następnej lekcji, ale już teraz warto o tym pamiętać."),
            exercise("Wizualizuj normalne", "Poza platformą wyświetl normalne jako kolor (n * 0.5 + 0.5) i porównaj z oświetleniem Phonga. Sprawdź, czy wektory są znormalizowane i czy światło nie świeci „od środka” modelu.", "Normalne mają długość 1", "Kierunek światła jest spójny", "Highlight przesuwa się z kamerą lub światłem zgodnie z oczekiwaniem")
          ]),
          l("g6-02", "Wiele świateł bez rekompilacji", 60, 65, "Tablica struktur, pętle o stałym limicie i typy świateł.", [
            lead("Scena potrzebuje więcej niż jednego światła: słońce, lampa, podświetlenie. Shader powinien obsłużyć ich zmienną liczbę bez rekompilacji przy każdej zmianie."),
            p("Najprostsze rozwiązanie to tablica uniformów o stałym rozmiarze, np. 8 świateł, plus licznik aktywnych. Pętla w GLSL ES 1.00 musi mieć stały limit, więc iterujesz do MAX_LIGHTS i przerywasz przy uLightCount. W WebGL2 możesz użyć dynamicznego warunku, ale nadal obowiązuje limit uniformów i wydajność."),
            code("GLSL ES 3.00", "wiele świateł punktowych w jednej pętli", `const int MAX_LIGHTS = 8;

struct Light {
  vec3 position;
  vec3 color;
  float intensity;
  float range;
};

uniform Light uLights[MAX_LIGHTS];
uniform int uLightCount;

vec3 shade(vec3 n, vec3 worldPos, vec3 base) {
  vec3 result = base * 0.06;

  for (int i = 0; i < MAX_LIGHTS; i++) {
    if (i >= uLightCount) break;

    vec3 toLight = uLights[i].position - worldPos;
    float dist = length(toLight);
    vec3 l = toLight / max(dist, 0.0001);

    float ndotl = max(dot(n, l), 0.0);
    float falloff = clamp(1.0 - dist / uLights[i].range, 0.0, 1.0);
    result += base * uLights[i].color * uLights[i].intensity * ndotl * falloff * falloff;
  }

  return result;
}`),
            h("Struktura danych po stronie JS"),
            p("Lokalizacje tablicy struktur mają nazwy typu uLights[0].position. Możesz pobrać je raz i aktualizować tylko aktywne elementy. Pamiętaj, że kompilator może usunąć nieużywane pola lub całe elementy tablicy — getUniformLocation zwróci wtedy null. Nie traktuj tego jako błędu, ale zapisz w logu, jeśli spodziewałeś się czegoś innego."),
            code("JavaScript", "aktualizacja tablicy świateł", `const lightLocations = [];
for (let i = 0; i < MAX_LIGHTS; i++) {
  lightLocations.push({
    position: gl.getUniformLocation(program, "uLights[" + i + "].position"),
    color: gl.getUniformLocation(program, "uLights[" + i + "].color"),
    intensity: gl.getUniformLocation(program, "uLights[" + i + "].intensity"),
    range: gl.getUniformLocation(program, "uLights[" + i + "].range")
  });
}

function uploadLights(lights) {
  gl.uniform1i(uLightCount, Math.min(lights.length, MAX_LIGHTS));
  lights.slice(0, MAX_LIGHTS).forEach((light, i) => {
    const loc = lightLocations[i];
    gl.uniform3fv(loc.position, light.position);
    gl.uniform3fv(loc.color, light.color);
    gl.uniform1f(loc.intensity, light.intensity);
    gl.uniform1f(loc.range, light.range);
  });
}`),
            h("Typy świateł w jednym shaderze"),
            list(
              "<strong>Kierunkowe</strong> — pozycja nie ma znaczenia, liczy się kierunek. Dobre dla słońca i księżyca.",
              "<strong>Punktowe</strong> — pozycja, kolor, intensywność i zasięg. Tłumienie z odległości.",
              "<strong>Spot</strong> — jak punktowe plus kierunek, kąt wewnętrzny i zewnętrzny. Użyj smoothstep dla miękkiego stożka.",
              "<strong>Emisyjne</strong> — nie oświetlają innych obiektów, tylko dodają kolor. Nie wymagają pętli."
            ),
            api("WebGLRenderingContext.getUniformLocation() — tablice", "gl.getUniformLocation(program, \"uLights[0].position\")", "Dla tablicy struktur nazwa zawiera indeks. Lokalizacje poszczególnych pól mogą się różnić od siebie, a kompilator może usunąć nieużywane. Pobieraj je raz i przechowuj w strukturze odpowiadającej danym."),
            api("WebGLRenderingContext.uniform1i() — licznik", "gl.uniform1i(location, count)", "Liczba aktywnych świateł to zwykły uniform int. Aktualizujesz go przy zmianie sceny, nie co klatkę. Shader musi zabezpieczyć pętlę przed przekroczeniem limitu — count spoza zakresu daje niezdefiniowane zachowanie."),
            api("WebGLRenderingContext.uniform3fv()", "gl.uniform3fv(location, array)", "Wgrywa trzy liczby. Dla pojedynczego światła możesz użyć uniform3f, ale przy tablicy świateł wariant v z Float32Array jest wygodniejszy i szybszy. Uważaj na kolejność: position, color, intensity, range."),
            note("Limit uniformów jest realny", "Każde światło zużywa kilka wektorów. Przy 16 światłach i rozbudowanym materiale możesz przekroczyć MAX_FRAGMENT_UNIFORM_VECTORS. Wtedy albo zmniejsz liczbę świateł, albo przenieś dane do UBO (WebGL2) lub tekstury danych."),
            warn("Pętla po ośmiu światłach nie oznacza ośmiu świateł w scenie. Jeśli uLightCount = 0, i tak wykonujesz iteracje do momentu break — a na niektórych GPU rozgałęzienie w shaderze jest kosztowne. Rozważ osobne warianty shaderów dla liczby świateł lub ubo z licznikiem."),
            exercise("Dwa typy światła", "Poza platformą dodaj do sceny słońce kierunkowe i lampę punktową. Zaimplementuj osobne funkcje shadeDirectional i shadePoint, a następnie połącz wyniki. Sprawdź, czy tłumienie nie powoduje nagłego odcięcia na granicy zasięgu.", "Oba światła sumują się poprawnie", "Zasięg lampy wygasa gładko", "Liczba świateł nie wymaga rekompilacji")
          ])
        ]
      },
      {
        title: "Kolor i cienie",
        lessons: [
          l("g6-03", "Gamma, liniowa przestrzeń i HDR", 65, 70, "Dlaczego mieszanie sRGB psuje obraz i jak wdrożyć tonemapping.", [
            lead("Kolor w teksturze i kolor w świetle to dwie różne przestrzenie. Jeśli pomylisz je, cienie staną się zbyt ciemne, a highlighty „plastikowe”."),
            p("Tekstury albedo są zwykle zapisane w sRGB: wartości 0–255 opisują percepcję, nie proporcjonalną energię. Oświetlenie liczy się w przestrzeni liniowej. Poprawny pipeline: wczytaj sRGB, zamień na linear, wykonaj wszystkie obliczenia, a na końcu zakoduj wynik do sRGB. W WebGL2 możesz użyć formatów SRGB8_ALPHA8, które robią konwersję przy próbkowaniu — wtedy shader dostaje już linear."),
            code("GLSL ES 3.00", "ręczna konwersja sRGB i tonemapping", `vec3 srgbToLinear(vec3 c) {
  return mix(
    c / 12.92,
    pow((c + 0.055) / 1.055, vec3(2.4)),
    step(vec3(0.04045), c)
  );
}

vec3 linearToSrgb(vec3 c) {
  return mix(
    c * 12.92,
    pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055,
    step(vec3(0.0031308), c)
  );
}

vec3 aces(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}`),
            h("HDR: wartości większe niż 1"),
            p("W prawdziwym świecie światło może być znacznie jaśniejsze niż biel ekranu. HDR polega na tym, że shader zapisuje wartości > 1 do bufora zmiennoprzecinkowego, a dopiero potem tonemapping mapuje je do 0–1. W WebGL2 wymaga to rozszerzenia EXT_color_buffer_float dla render targetów float i tekstury RGBA16F/RGBA32F. Na końcu obraz jest kodowany do sRGB, bo canvas oczekuje składowych w tej przestrzeni."),
            code("JavaScript", "render target HDR w WebGL2", `const ext = gl.getExtension("EXT_color_buffer_float");
if (!ext) throw new Error("Brak render targetów float");

const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

const fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
gl.framebufferTexture2D(
  gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0
);`),
            table(["Etap", "Przestrzeń", "Uwaga"], [
              ["Tekstura albedo", "sRGB", "Konwertuj przy próbkowaniu lub przez format SRGB8."],
              ["Obliczenia światła", "liniowa", "Dodawaj, mnóż, nie koduj do sRGB w środku."],
              ["Render target HDR", "liniowa, float", "Wartości > 1 są dozwolone."],
              ["Tonemapping", "liniowa → 0–1", "ACES, Reinhard, filmic."],
              ["Prezentacja", "sRGB", "Kodowanie końcowe lub format SRGB8 canvasu."]
            ]),
            h("Funkcje koloru"),
            api("WebGL2RenderingContext.texStorage2D() — SRGB8_ALPHA8", "gl.texStorage2D(gl.TEXTURE_2D, levels, gl.SRGB8_ALPHA8, w, h)", "Format wewnętrzny sRGB powoduje, że próbkowanie zwraca wartości liniowe, a zapis z shadera jest kodowany do sRGB. To najwygodniejszy sposób zachowania poprawnej przestrzeni bez ręcznych konwersji. W WebGL1 odpowiednikiem jest EXT_sRGB."),
            api("EXT_color_buffer_float", "gl.getExtension(\"EXT_color_buffer_float\")", "Umożliwia renderowanie do tekstur zmiennoprzecinkowych (RGBA16F, RGBA32F, R11F_G11F_B10F). Bez niego framebuffer z floatem może być niekompletny. Sprawdź też EXT_float_blend, jeśli chcesz blendować do floatów."),
            api("pow() i mix()", "mix(a, b, t) → vecN", "mix interpoluje między a i b współczynnikiem t. W konwersji sRGB łączy dwa warianty krzywej zależnie od progu. Uważaj na ujemne wartości — po tonemappingu powinny być przycięte do 0."),
            note("Canvas też ma przestrzeń", "Przeglądarka traktuje zawartość canvasu jako sRGB. Jeśli zapiszesz do niego wartości liniowe bez kodowania, obraz będzie zbyt ciemny. Domyślny framebuffer nie robi automatycznej konwersji z wyjątkiem sytuacji, gdy użyjesz formatu sRGB — a i to zależy od implementacji."),
            warn("Tonemapping nie naprawi złego oświetlenia. Jeśli diffuse jest liczone w sRGB, ACES tylko „wypłaszczy” błędy. Najpierw popraw pipeline koloru, potem dobieraj krzywą."),
            exercise("Przełącz pipeline", "Poza platformą wyrenderuj scenę z teksturą i światłem w dwóch wariantach: naiwnym (bez konwersji) i liniowym z ACES. Porównaj cienie, nasycenie i highlighty. Zapisz różnice w notatce.", "Wersja liniowa ma naturalniejsze przejścia", "Highlighty nie są przepalone", "Tonemapping działa przed kodowaniem sRGB")
          ]),
          l("g6-04", "Mapy cieni: światło widziane z góry", 75, 80, "Render głębi z perspektywy światła, bias i filtrowanie PCF.", [
            lead("Cień to pytanie „czy światło widzi ten punkt?”. Odpowiedź liczymy, renderując scenę z pozycji światła do tekstury głębi, a potem porównując głębokości."),
            p("Mapa cieni wymaga dwóch przebiegów. Najpierw renderujesz scenę z kamery światła, zapisując tylko głębię do tekstury. Potem renderujesz z kamery gracza: dla każdego fragmentu przekształcasz jego pozycję do przestrzeni światła, porównujesz głębokość z zapisaną i decydujesz, czy jest w cieniu. W WebGL2 tekstury głębi są w rdzeniu; w WebGL1 wymagają WEBGL_depth_texture."),
            code("JavaScript", "framebuffer z teksturą głębi (WebGL2)", `const size = 2048;
const shadowTexture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, shadowTexture);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

const shadowFbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
gl.framebufferTexture2D(
  gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTexture, 0
);

// w WebGL2 musimy jawnie powiedzieć, że nie ma bufora koloru
gl.drawBuffers([gl.NONE]);
gl.readBuffer(gl.NONE);

if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
  throw new Error("Shadow framebuffer niekompletny");
}`),
            code("GLSL ES 3.00", "porównanie głębi i PCF 3×3", `#version 300 es
precision highp float;

uniform sampler2D uShadowMap;
uniform mat4 uLightViewProjection;
uniform vec3 uLightDirection;

in vec3 vWorldPosition;
in vec3 vNormal;
out vec4 outColor;

float shadowFactor(vec3 worldPos, vec3 n) {
  vec3 offsetPos = worldPos + n * 0.03; // normal bias
  vec4 lightClip = uLightViewProjection * vec4(offsetPos, 1.0);
  vec3 proj = lightClip.xyz / lightClip.w;
  proj = proj * 0.5 + 0.5;

  if (proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0) {
    return 1.0;
  }

  float current = proj.z;
  float bias = max(0.0015 * (1.0 - dot(n, -uLightDirection)), 0.0005);
  vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0));

  float sum = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float stored = texture(uShadowMap, proj.xy + vec2(x, y) * texel).r;
      sum += current - bias > stored ? 0.0 : 1.0;
    }
  }

  return sum / 9.0;
}`),
            h("Bias, peter-panning i acne"),
            p("Porównanie głębi zawsze ma błąd precyzji. Bez biasu pojawia się shadow acne — prążki na oświetlonych powierzchniach. Zbyt duży bias powoduje peter-panning: cień odkleja się od obiektu. Rozwiązania: normal offset, slope-scaled bias, większa rozdzielczość mapy, cascade shadow maps dla dużych scen."),
            h("Funkcje mapy cieni"),
            api("WebGLRenderingContext.framebufferTexture2D()", "gl.framebufferTexture2D(target, attachment, textarget, texture, level)", "Podłącza teksturę jako załącznik framebuffera. Dla cieni używamy DEPTH_ATTACHMENT i tekstury głębi. Tekstura musi mieć poprawny format i poziom 0. Po zmianie załączników sprawdź kompletność framebuffera."),
            api("WebGL2RenderingContext.drawBuffers()", "gl.drawBuffers([gl.NONE])", "Określa, do których załączników koloru trafia fragment shader. Dla framebuffera bez koloru trzeba wskazać NONE, inaczej kompletność może się nie zgadzać. W WebGL1 nie ma tej funkcji — używa się framebuffera z samą głębią i rozszerzenia depth texture."),
            api("sampler2DShadow", "uniform sampler2DShadow uShadowMap; texture(uShadowMap, vec3(uv, z))", "W WebGL2 sampler cieni porównuje trzecią współrzędną z głębokością zapisaną w teksturze, zwracając 0 lub 1 (z filtrowaniem). Wymaga TEXTURE_COMPARE_MODE = COMPARE_REF_TO_TEXTURE. Upraszcza PCF, ale wymaga tekstury głębi z odpowiednim filtrem."),
            api("WebGL2RenderingContext.textureSize()", "textureSize(sampler, level) → ivec2", "Zwraca wymiary tekstury na danym poziomie. W shadow mappingu pozwala policzyć rozmiar texela do PCF bez przekazywania go uniformem. W WebGL1 nie istnieje — rozmiar trzeba przekazać z JS."),
            warn("Cień zależy od near/far kamery światła. Zbyt duży zakres obniża precyzję głębi i zwiększa acne. Dobierz ortho do rzeczywistego obszaru sceny, a dla dużych światłach użyj kaskad."),
            note("Cień to nie tylko mnożenie", "Cień powinien wpływać na diffuse i specular, ale nie na ambient. W praktyce często liczysz oświetlenie bez cienia, a potem mnożysz składniki zależne od światła przez shadowFactor. To uproszczenie, ale daje przewidywalny wynik."),
            exercise("Mapa cieni 1024", "Poza platformą wyrenderuj scenę z jednym światłem kierunkowym i mapą cieni 1024×1024. Dodaj normal offset, bias i PCF 3×3. Sprawdź, czy acne znika, a cień nie odkleja się od podłogi.", "Framebuffer głębi jest kompletny", "Cień reaguje na ruch światła", "Bias nie powoduje peter-panningu")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: oświetlenie",
      questions: [
        {
          q: "Który składnik Phonga nie zależy od kierunku światła?",
          options: ["Diffuse", "Specular", "Ambient", "Attenuation"],
          answer: 2,
          explain: "Ambient to stała podstawa udająca światło otoczenia. Diffuse i specular zależą od kierunku."
        },
        {
          q: "Po co używa się wektora połówkowego w Blinn-Phongu?",
          options: ["Aby tanio przybliżyć odbicie i uzyskać highlight", "Aby odwrócić normalną", "Aby obliczyć cień", "Aby zmienić viewport"],
          answer: 0,
          explain: "Wektor połówkowy między światłem a kamerą pozwala policzyć specular bez reflect, dając szerszy i tańszy highlight."
        },
        {
          q: "W jakiej przestrzeni należy liczyć oświetlenie?",
          options: ["sRGB", "Liniowej", "W przestrzeni tekstury", "W NDC"],
          answer: 1,
          explain: "Dodawanie i mnożenie światła ma sens tylko w przestrzeni liniowej. sRGB to kodowanie prezentacji."
        },
        {
          q: "Co powoduje zbyt duży bias w shadow mappingu?",
          options: ["Shadow acne", "Peter-panning, czyli odklejony cień", "Brak cienia", "Błędny viewport"],
          answer: 1,
          explain: "Zbyt duży bias odsuwa porównanie głębi, przez co cień przestaje dotykać obiektu."
        }
      ]
    }
  });
})();
