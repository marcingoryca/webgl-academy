# TRIAD — akademia WebGL

Polskojęzyczna platforma do nauki WebGL **z przełącznikiem języka PL / EN**: **tylko teoria, bez uruchamiania kodu w przeglądarce**.
Kod z lekcji kopiujesz do własnego projektu i uruchamiasz we własnym edytorze — platforma daje
wyjaśnienia, przykłady, quizy, notatki i referencję API. Treści i interfejs są dostępne po polsku i po angielsku.

Strona główna: `index.html` · Platforma: `platform.html`

## Co jest w środku

| Element | Ile |
| --- | --- |
| Ścieżki | 2 (`core`, `pro`) |
| Kursy | 11 |
| Lekcje | 44 |
| Pytania quizowe | 44 (4 na kurs) |
| Funkcje w referencji API | 108 |
| Odznaki | 12 |

**Ścieżka `core` — fundamenty**

1. Start z WebGL
2. Bufory i atrybuty
3. Shadery i GLSL
4. Transformacje i macierze
5. Tekstury
6. Światło i materiał

**Ścieżka `pro` — praktyka**

7. Framebuffery i render targety
8. Instancing i batchowanie
9. Post-processing
10. WebGL2
11. Debugowanie i architektura

Każda lekcja ma: wprowadzenie, wyjaśnienia pojęć, bloki `api(...)` z opisem funkcji
(sygnatura, parametry, konsekwencje), przykładowy kod do skopiowania, ostrzeżenia,
zadanie „Poza platformą” oraz notatnik. Po kursie jest quiz z wyjaśnieniami odpowiedzi.

## Uruchomienie

Wystarczy dowolny serwer statyczny (pliki nie wymagają backendu):

```powershell
cd webgl-academy
php -S 127.0.0.1:8099
**Polski** | [English](README.en.md)

# albo
python -m http.server 8099
```

Otwórz `http://127.0.0.1:8099/index.html`.

Można też otworzyć `index.html` bezpośrednio z dysku — skrypty nie używają `fetch`,
więc `file://` działa. Serwer jest jednak wygodniejszy przy testowaniu.

## Struktura

```
webgl-academy/
├── index.html              # strona główna (marketing + program)
├── platform.html           # SPA platformy (hash routing)
├── README.md
├── assets/
│   ├── css/style.css       # design system + motyw jasny + referencja + bloki API
│   └── js/
│       ├── data.js         # ścieżki, słownik, odznaki, kategorie referencji, helpery
│       ├── courses-01-start.js … courses-11-debug.js
│       ├── reference.js    # wpisy referencji API
│       ├── data/
│       │   └── en/
│       │       ├── data.en.js         # ścieżki, odznaki, słownik, kategorie (EN)
│       │       ├── courses-*.en.js    # 11 kursów (EN)
│       │       └── reference.en.js    # referencja API (EN)
│       ├── i18n.js         # PL / EN: przełącznik języka, słownik UI, WL()
│       ├── icons.js        # zestaw ikon SVG (window.WI)
│       ├── platform.js     # routing, widoki, postęp, quizy, notatki, wyszukiwarka
│       └── landing.js      # logika strony głównej
└── scripts/validate.mjs    # walidacja treści (Node)
```

Kolejność skryptów w HTML ma znaczenie: `data.js` → kursy PL → `reference.js` → `data/en/*` →
`i18n.js` → `icons.js` → `platform.js` (lub `landing.js`).

## Język (PL / EN)

- Przełącznik `PL | EN` znajduje się w nagłówku strony głównej i na górnym pasku platformy.
- Wybór języka zapisuje się w `localStorage` pod kluczem **`triad-lang`**; można też wymusić język parametrem `?lang=en` lub `?lang=pl`.
- Treści kursów EN są w `assets/js/data/en/` i ładują się z `window.WIZJA_LANG = "en"`; `data.js` kieruje je do `WEBGL_DATA.enCourses` / `enPaths` / `enAchievements` / `enGlossary` / `enReferenceCategories` / `enReference`, a `i18n.js` podmienia aktywne zestawy danych i tłumaczy statyczny interfejs.

## Model danych

Wszystko jest zwykłym JavaScriptem, bez modułów i bez budowania. Globalne przestrzenie nazw:

- `window.WEBGL_DATA` — dane platformy (`paths`, `courses`, `glossary`, `achievements`,
  `referenceCategories`, `reference`),
- `window.WD` — helpery do budowania treści,
- `window.WI` — ikony.

Helpery (`window.WD`):

```js
p(text)                 // akapit (HTML dozwolony)
h(text)                 // nagłówek H2 w treści lekcji
lead(text)              // akapit wprowadzający
list(...items)          // lista punktowana
steps(...items)         // lista numerowana
tip(title, text)        // callout „pro tip”
note(title, text)       // callout informacyjny
warn(text)              // callout „częsty błąd”
keys(...combos)         // tabela skrótów klawiszowych
quote(text, author)     // cytat
code(lang, label, src)  // blok kodu (czysty tekst, escapowany)
table(head, rows)       // tabela: head = string[], rows = string[][]
api(name, signature, text, params) // karta funkcji: params = [[nazwa, opis], …]
exercise(title, text, ...checklist) // zadanie praktyczne
l(id, title, min, xp, summary, blocks) // lekcja
c(course)               // rejestracja kursu (liczy lessonOrder, ścieżkę)
ref(...)                // wpis referencji API
```

`api(...)` to najważniejszy element tej platformy — renderuje kartę z sygnaturą,
pełnym opisem „co ta funkcja naprawdę robi” i listą parametrów.

### Dodawanie kursu

1. Utwórz `assets/js/courses-12-temat.js`:

```js
(function () {
  const { p, h, code, api, exercise, l, c } = window.WD;

  c({
    id: "temat",
    title: "Nowy temat",
    subtitle: "Krótki podtytuł.",
    level: "Średni",
    hours: 2,
    palette: ["#0d9488", "#22d3ee"],
    motif: "start",
    icon: "spark",
    description: "Akapit opisu kursu.",
    outcomes: ["Efekt pierwszy.", "Efekt drugi."],
    modules: [
      {
        title: "Moduł pierwszy",
        lessons: [
          l("g12-01", "Tytuł lekcji", 45, 60, "Streszczenie lekcji.", [
            p("Treść…"),
            api("Funkcja()", "fn(a, b)", "Co robi…", [["a", "opis"]]),
            code("JavaScript", "przykład", "const x = 1;"),
            exercise("Zadanie", "Opis zadania.", "Punkt checklisty")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: nowy temat",
      questions: [
        { q: "Pytanie?", options: ["A", "B", "C", "D"], answer: 1, explain: "Dlaczego B." }
      ]
    }
  });
})();
```

2. Dopisz kurs do odpowiedniej ścieżki w `assets/js/data.js` (`paths[].courses`).
3. Dodaj `<script>` w `index.html` i `platform.html` (przed `platform.js` / `landing.js`).
4. Uruchom walidację: `node scripts/validate.mjs`.

### Dodawanie referencji API

W `assets/js/reference.js`:

```js
ref(
  "textures",                 // id kategorii z data.js
  "texsubimage2d-nazwa-id",   // unikalne id wpisu
  "texSubImage2D()",          // nazwa wyświetlana
  "gl.texSubImage2D(target, level, x, y, w, h, format, type, pixels)", // sygnatura
  "Krótkie zdanie o celu funkcji.",
  ["Akapit 1 — szczegóły.", "Akapit 2 — konsekwencje.", "Akapit 3 — typowe użycie."],
  [["target", "TEXTURE_2D"], ["level", "poziom mipmapy"]],
  ["Pułapka 1.", "Pułapka 2."],
  ["teximage2d", "pixelstorei"], // id powiązanych wpisów
  "WebGL 1.0"
);
```

## Postęp i dane lokalne

Postęp (ukończone lekcje, wyniki quizów, notatki, ostatnia lekcja, dni nauki) zapisuje się
w `localStorage` pod kluczem **`triad.v1`**. Nic nie jest wysyłane na serwer.
Aby zresetować stan: wyczyść dane witryny lub usuń klucz `triad.v1` w DevTools.

## Walidacja

```powershell
node scripts/validate.mjs
```

Skrypt ładuje pliki danych w sandboxie Node (`vm`), a następnie sprawdza m.in.:

- spójność ścieżek i kursów (każdy kurs w dokładnie jednej ścieżce),
- unikalność id kursów i lekcji,
- 4 pytania quizowe na kurs i poprawność indeksów odpowiedzi,
- obecność bloków kodu, API i zadania w każdej lekcji,
- kompletność referencji (opis, parametry, pułapki, wersja),
- istnienie powiązanych funkcji,
- zgodność odznak z testami w `platform.js`.

Ostrzeżenia nie blokują walidacji; błędy kończą się kodem wyjścia `1`.

## Uwagi projektowe

- **Dwa języki (PL / EN).** Każdy nowy kurs lub wpis referencji dodawaj w wersji polskiej i angielskiej (`assets/js/data/en/`); kod i nazwy API pozostają po angielsku.
- **Bez edytora i bez kompilatora.** Platforma nie uruchamia GLSL ani JavaScriptu użytkownika.
  Przykłady są tekstem do skopiowania, a zadania opisują, co zrobić poza platformą.
- **Bez zależności.** Brak frameworka, build stepu i CDN poza Google Fonts. Routing to hash
  (`#/lesson/id`), więc strona działa także z `file://`.
- **Dostępność.** Semantyczne nagłówki, widoczne focusy, `aria-label` w nawigacji,
  obsługa `prefers-reduced-motion`, skróty `Ctrl+K` / `/` do wyszukiwarki i `Esc` do zamknięcia.
