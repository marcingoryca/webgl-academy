[Polski](README.md) | **English**

# TRIAD — WebGL academy

A Polish-language platform for learning WebGL **with a PL / EN language switch**: **theory only, no in-browser code execution**.
You copy code from lessons into your own project and run it in your own editor — the platform provides
explanations, examples, quizzes, notes and an API reference. Content and interface are available in Polish and English.

Landing: `index.html` · Platform: `platform.html`

## What's inside

| Element | Count |
| --- | --- |
| Paths | 2 (`core`, `pro`) |
| Courses | 11 |
| Lessons | 44 |
| Quiz questions | 44 (4 per course) |
| API reference functions | 108 |
| Badges | 12 |

**`core` path — foundations**

1. Getting started with WebGL
2. Buffers and attributes
3. Shaders and GLSL
4. Transformations and matrices
5. Textures
6. Light and material

**`pro` path — practice**

7. Framebuffers and render targets
8. Instancing and batching
9. Post-processing
10. WebGL2
11. Debugging and architecture

Every lesson has: an introduction, concept explanations, `api(...)` blocks describing functions
(signature, parameters, consequences), sample code to copy, warnings,
an “Outside the platform” task and a notebook. After each course there is a quiz with answer explanations.

## Running

Any static server is enough (the files need no backend):

```powershell
cd webgl-academy
php -S 127.0.0.1:8099
# or
python -m http.server 8099
```

Open `http://127.0.0.1:8099/index.html`.

You can also open `index.html` directly from disk — the scripts do not use `fetch`,
so `file://` works. A server is more convenient for testing, though.

## Structure

```
webgl-academy/
├── index.html              # landing (marketing + curriculum)
├── platform.html           # platform SPA (hash routing)
├── README.md
├── README.en.md
├── assets/
│   ├── css/style.css       # design system + light theme + reference + API blocks
│   └── js/
│       ├── data.js         # paths, glossary, badges, reference categories, helpers
│       ├── courses-01-start.js … courses-11-debug.js
│       ├── reference.js    # API reference entries
│       ├── data/
│       │   └── en/
│       │       ├── data.en.js         # paths, badges, glossary, categories (EN)
│       │       ├── courses-*.en.js    # 11 courses (EN)
│       │       └── reference.en.js    # API reference (EN)
│       ├── i18n.js         # PL / EN: language switcher, UI dictionary, WL()
│       ├── icons.js        # SVG icon set (window.WI)
│       ├── platform.js     # routing, views, progress, quizzes, notes, search
│       └── landing.js      # landing page logic
└── scripts/validate.mjs    # content validation (Node)
```

Script order in HTML matters: `data.js` → PL courses → `reference.js` → `data/en/*` →
`i18n.js` → `icons.js` → `platform.js` (or `landing.js`).

## Language (PL / EN)

- The `PL | EN` switcher is in the landing header and in the platform's top bar.
- The language choice is saved in `localStorage` under **`triad-lang`**; you can also force it with the `?lang=en` or `?lang=pl` query parameter.
- EN course content lives in `assets/js/data/en/` and loads with `window.WIZJA_LANG = "en"`; `data.js` routes it to `WEBGL_DATA.enCourses` / `enPaths` / `enAchievements` / `enGlossary` / `enReferenceCategories` / `enReference`, and `i18n.js` swaps the active data sets and translates the static interface.

## Data model

Everything is plain JavaScript, without modules and without building. Global namespaces:

- `window.WEBGL_DATA` — platform data (`paths`, `courses`, `glossary`, `achievements`,
  `referenceCategories`, `reference`),
- `window.WD` — helpers for building content,
- `window.WI` — icons.

Helpers (`window.WD`):

```js
p(text)                 // paragraph (HTML allowed)
h(text)                 // H2 heading in lesson content
lead(text)              // lead paragraph
list(...items)          // bullet list
steps(...items)         // numbered list
tip(title, text)        // "pro tip" callout
note(title, text)       // informational callout
warn(text)              // "common mistake" callout
keys(...combos)         // keyboard shortcut table
quote(text, author)     // quote
code(lang, label, src)  // code block (plain text, escaped)
table(head, rows)       // table: head = string[], rows = string[][]
api(name, signature, text, params) // function card: params = [[name, description], …]
exercise(title, text, ...checklist) // practical task
l(id, title, min, xp, summary, blocks) // lesson
c(course)               // course registration (counts lessonOrder, path)
ref(...)                // API reference entry
```

`api(...)` is the most important element of this platform — it renders a card with the signature,
full description of “what this function really does” and a parameter list.

### Adding a course

1. Create `assets/js/courses-12-topic.js`:

```js
(function () {
  const { p, h, code, api, exercise, l, c } = window.WD;

  c({
    id: "temat",
    title: "New topic",
    subtitle: "Short subtitle.",
    level: "Intermediate",
    hours: 2,
    palette: ["#0d9488", "#22d3ee"],
    motif: "start",
    icon: "spark",
    description: "Course description paragraph.",
    outcomes: ["First outcome.", "Second outcome."],
    modules: [
      {
        title: "First module",
        lessons: [
          l("g12-01", "Lesson title", 45, 60, "Lesson summary.", [
            p("Content…"),
            api("Function()", "fn(a, b)", "What it does…", [["a", "description"]]),
            code("JavaScript", "example", "const x = 1;"),
            exercise("Task", "Task description.", "Checklist point")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz: new topic",
      questions: [
        { q: "Question?", options: ["A", "B", "C", "D"], answer: 1, explain: "Why B." }
      ]
    }
  });
})();
```

2. Add the course to the right path in `assets/js/data.js` (`paths[].courses`).
3. Add `<script>` tags in `index.html` and `platform.html` (before `platform.js` / `landing.js`).
4. Run validation: `node scripts/validate.mjs`.

### Adding an API reference entry

In `assets/js/reference.js`:

```js
ref(
  "textures",                 // category id from data.js
  "texsubimage2d-nazwa-id",   // unique entry id
  "texSubImage2D()",          // display name
  "gl.texSubImage2D(target, level, x, y, w, h, format, type, pixels)", // signature
  "Short sentence about the function's purpose.",
  ["Paragraph 1 — details.", "Paragraph 2 — consequences.", "Paragraph 3 — typical usage."],
  [["target", "TEXTURE_2D"], ["level", "mipmap level"]],
  ["Pitfall 1.", "Pitfall 2."],
  ["teximage2d", "pixelstorei"], // related entry ids
  "WebGL 1.0"
);
```

## Progress and local data

Progress (completed lessons, quiz results, notes, last lesson, study days) is saved
in `localStorage` under **`triad.v1`**. Nothing is sent to a server.
To reset the state: clear site data or remove the `triad.v1` key in DevTools.

## Validation

```powershell
node scripts/validate.mjs
```

The script loads data files in a Node sandbox (`vm`) and then checks, among other things:

- consistency of paths and courses (each course in exactly one path),
- uniqueness of course and lesson ids,
- 4 quiz questions per course and correct answer indices,
- presence of code, API and exercise blocks in every lesson,
- completeness of the reference (description, parameters, pitfalls, version),
- existence of related functions,
- badge consistency with tests in `platform.js`.

Warnings do not block validation; errors exit with code `1`.

## Design notes

- **Two languages (PL / EN).** Every new course or reference entry must be added in both Polish and English (`assets/js/data/en/`); code and API names stay in English.
- **No editor and no compiler.** The platform does not run user GLSL or JavaScript.
  Examples are text to copy, and tasks describe what to do outside the platform.
- **No dependencies.** No framework, build step or CDN apart from Google Fonts. Routing is hash-based
  (`#/lesson/id`), so the site also works from `file://`.
- **Accessibility.** Semantic headings, visible focus rings, `aria-label` in navigation,
  `prefers-reduced-motion` support, `Ctrl+K` / `/` for search and `Esc` to close.
