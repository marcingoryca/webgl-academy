/* TRIAD — English course: Debug and architecture (pro) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "debug",
    title: "Debug and architecture",
    subtitle: "Shader diagnostics, context loss, performance and renderer design.",
    level: "Advanced",
    hours: 4,
    palette: ["#0f766e","#e11d48"],
    motif: "debug",
    icon: "flask",
    description: "The last course organizes the workshop: how to read WebGL errors, how to survive loss of context, how to measure bottlenecks and how to put together a renderer that can be developed.",
    outcomes: [
      "You diagnose shader and state errors without guessing.",
      "You are building an application that is resistant to context loss.",
      "You measure whether the bottleneck is the CPU, GPU or fill rate."
    ],
    modules: [
        {
          title: "Diagnostics",
          lessons: [
          l("g11-01", "Shader and state debugging", 60, 70, "Logs, getError, inspectors and visualization techniques.", [
            lead("WebGL rarely tells you directly what's wrong. A good diagnostic toolkit is not a magic function, just a few habits that narrow down the problem."),
            p("Start by checking build and linking statuses. Then check getError after groups of calls — not after each one, because that slows you down, but after initialization, after configuring the framebuffer, and after a draw call that does not produce an image. If the error does not occur, the problem is logical: wrong uniform, empty buffer, disabled attribute, or invalid matrix."),
            code("JavaScript", "state assertions in diagnostic mode", `const DEBUG = true;

function check(label) {
  if (!DEBUG) return;
  let err;
  while ((err = gl.getError()) !== gl.NO_ERROR) {
    console.error("[WebGL]", label, "0x" + err.toString(16));
  }
}

function drawScene() {
  gl.useProgram(program);
  check("useProgram");

  gl.bindVertexArray(vao);
  gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  check("drawElements");
}`),
            h("Visualization instead of guessing"),
            p("When the image is black, don't randomly change code. Display a solid color in the fragment shader — if you can see it, the pipeline works and the problem is in the data. Then display normals, UVs, world position and depth. Debug colors should be bright and unambiguous. This is the fastest way to answer whether the problem is in geometry, text or lighting."),
            code("GLSL ES 3.00", "debug shader with switch", `#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
in vec3 vWorldPosition;

uniform int uDebugMode;
out vec4 outColor;

void main() {
  if (uDebugMode == 0) {
    outColor = vec4(1.0, 0.0, 1.0, 1.0);       // is the stream alive?
  } else if (uDebugMode == 1) {
    outColor = vec4(normalize(vNormal) * 0.5 + 0.5, 1.0);
  } else if (uDebugMode == 2) {
    outColor = vec4(fract(vUv), 0.0, 1.0);
  } else {
    outColor = vec4(fract(vWorldPosition), 1.0);
  }
}`),
            h("Tools"),
            list(
              "<strong>Spector.js</strong> — captures a frame, shows draw calls, state, shaders and textures.",
              "<strong>WebGL Inspector</strong> — preview of buffers and framebuffers, although less current.",
              "<strong>RenderDoc</strong> — Works with native apps and via ANGLE, great for deep analysis.",
              "<strong>Browser Console</strong> — Warnings about incomplete textures and oversized buffers."
            ),
            h("Diagnostic functions"),
            api("WebGLRenderingContext.getError()", "gl.getError() → GLenum", "Returns and clears the first error. The next call returns another one. Errors are queued, so one problem may \"cover\" the next one. Check in a loop until NO_ERROR, but not in every frame of production.", []),
            api("WebGLRenderingContext.getShaderInfoLog()", "gl.getShaderInfoLog(shader)", "Build log with line numbers. If it is empty and the status is false, check the source: BOM, wrong GLSL version, lack of precision. Save the source with line numbers to quickly locate the error.", []),
            api("WebGLRenderingContext.getProgramInfoLog()", "gl.getProgramInfoLog(program)", "Linking log. It often indicates inconsistent varyings or missing fragment output. Don't assume that compiled shaders will always link — linking has its own rules.", []),
            api("WebGLRenderingContext.getExtension(\"WEBGL_debug_renderer_info\")", "gl.getExtension(\"WEBGL_debug_renderer_info\")", "Provides UNMASKED_VENDOR_WEBGL and UNMASKED_RENDERER_WEBGL. Allows you to recognize the GPU and driver in diagnostics. It is not guaranteed and may be blocked by privacy.", []),
            api("WebGLRenderingContext.isEnabled()", "gl.isEnabled(cap)", "Checks whether a given feature is enabled. Useful for testing and state debugging, but in production code it's better to keep your own cache rather than querying the context.", []),
            note("A black screen is not just one mistake", "Most common causes: no clear, bad viewport, disabled attribute, empty buffer, incomplete texture, shader rejecting everything, null matrix. Instead of changing everything at once, eliminate them one at a time, starting with a solid color."),
            warn("Don't leave detailed logs and getError in the production loop. Each call has a cost, and logs can flood the console. Use the DEBUG flag and disable diagnostics in the build."),
            exercise("Find five mistakes", "Off the platform, prepare a deliberately broken scene: missing useProgram, bad stride, empty buffer, incomplete texture and bad matrix. Fix them one at a time, writing down which symptom corresponds to which cause.", "You can distinguish between a state error and a data error", "You are using debug colors", "getError does not clutter production")
          ]),
          l("g11-02", "Context loss and resource recovery", 55, 65, "webglcontextlost, restored and idempotent initialization.", [
            lead("The WebGL context may disappear at any time. An application that doesn't support this simply stops working — often without a message."),
            p("There are various reasons: driver reset, GPU switching, system sleep, too much memory, driver update. The browser sends webglcontextlost, and if you call preventDefault, it tries to restore the context and sends webglcontextrestored. All GPU resources — buffers, textures, programs, framebuffers — must then be created from scratch."),
            code("JavaScript", "full life cycle with reconstruction", `let renderer = null;

function createRenderer(gl) {
  return {
    program: createProgram(gl, vs, fs),
    mesh: createMesh(gl, geometry),
    targets: createTargets(gl, canvas.width, canvas.height)
  };
}

function start() {
  renderer = createRenderer(gl);
  running = true;
  requestAnimationFrame(frame);
}

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  running = false;
  renderer = null;
});

canvas.addEventListener("webglcontextrestored", () => {
  start();
});

start();`),
            h("Project for reconstruction"),
            list(
              "Keep source data (geometry, material descriptions) on the CPU side, not just GPU objects.",
              "Do not store WebGL handles in places that cannot be reproduced.",
              "Enclose resource initialization in a function that can be called multiple times.",
              "Upon loss, stop loop and cancel timers; don't draw on dead context.",
              "Once restored, restore the assets and only then resume frames."
            ),
            p("Testing is simple: the WEBGL_lose_context extension allows you to force loss and recovery. It is worth adding a button in debug mode to check whether the application recovers after a failure. It's cheaper than debugging in production."),
            code("JavaScript", "forced context loss", `const lose = gl.getExtension("WEBGL_lose_context");
if (lose) {
  lose.loseContext();
  setTimeout(() => lose.restoreContext(), 1500);
}`),
            h("Functions and events"),
            api("webglcontextlost", "canvas.addEventListener(\"webglcontextlost\", handler)", "The event informs about the loss of context. Calling event.preventDefault() allows the browser to attempt to restore the context. Without this, restoration may never come. In the handler, stop the loop and free the resource references.", []),
            api("webglcontextrestored", "canvas.addEventListener(\"webglcontextrestored\", handler)", "Event after context is restored. The context is new, but the gl object remains the same — you need to recreate all the resources. Don't assume that old resolutions are valid; are invalidated.", []),
            api("WebGLRenderingContext.isContextLost()", "gl.isContextLost() → boolean", "Checks whether the context is currently lost. You can use it in a loop to get out early. Don't try to make draw calls on a lost context — they will be ignored and errors may not be reported.", []),
            api("WEBGL_lose_context", "gl.getExtension(\"WEBGL_lose_context\")", "Extension for testing for context loss. loseContext() simulates a crash, restoreContext() restores. Only works if the context has not been otherwise lost. Great for integration testing.", []),
            note("Loss of context is not an exception", "Don't wrap everything in try/catch and don't rely on a message. Events are the only reliable signal. The application should have a \"lost\" state and explicitly handle it."),
            warn("Do not rebuild resources in the webglcontextlost handler. The context is then dead. Wait for restored. Rebuilding at the wrong time can create resources that are immediately invalidated."),
            exercise("Crash test", "Off-platform, add support for context loss and a button to enforce it via WEBGL_lose_context. Check that the scene returns, that the loop is not duplicated, and that there are no timer leaks.", "After restoration, the scene works", "Loop does not multiply frames", "Resources are recreated once")
          ])
          ]
        },
        {
          title: "Performance and architecture",
          lessons: [
          l("g11-03", "Bottlenecks: CPU, GPU and fill rate", 65, 75, "How to measure and what really limits the frame.", [
            lead("Optimization without measurement is guesswork. In WebGL, the bottleneck can be in JavaScript, in draw calls, in the shader, or in memory — and each of these requires a different fix."),
            p("Start by measuring frame time and separating CPU and GPU work. If the CPU spends time in WebGL calls, draw calls, uniforms, and state changes are a problem. If the GPU is busy, check shaders, overdraw and resolution. EXT_disjoint_timer_query allows you to measure GPU time, but is not available everywhere and requires caution."),
            code("JavaScript", "simple frame time measurement", `let last = performance.now();
const samples = [];

function frame(now) {
  const dt = now - last;
  last = now;
  samples.push(dt);
  if (samples.length > 120) samples.shift();

  const sorted = samples.slice().sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;

  // update UI once per second, not every frame
  requestAnimationFrame(frame);
}`),
            h("Typical bottlenecks"),
            table(
              ["Symptom", "Probable cause", "Repair"],
              [
              ["High CPU, low GPU", "Too many draw calls and state changes", "Instancing, batching, caching."],
              ["High GPU, low CPU", "Heavy shaders or overdraw", "Simplify shader, reduce resolution, sorting."],
              ["Decrease at high resolution", "Fill rate", "Smaller render target, LOD, reduce blending."],
              ["Allocation jams", "Creating resources in a cage", "Pre-allocate, use pool."],
              ["Slow start", "Shader compilation and texture upload", "Asynchronous loading, cache, KHR_parallel_shader_compile."]
              ]
            ),
            p("Overdraw is the number of pieces that were counted but covered. Drawing from front to back can reduce work with an early depth test. Transparency and discard make optimization difficult. Measure before you assume the problem is the shader."),
            code("JavaScript", "GPU measurement via EXT_disjoint_timer_query (WebGL2)", `const timer = gl.getExtension("EXT_disjoint_timer_query_webgl2");
if (timer) {
  const query = gl.createQuery();
  gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
  renderScene();
  gl.endQuery(timer.TIME_ELAPSED_EXT);

  // receive the result in the next frame
  gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE);
}`),
            h("Features and techniques"),
            api("EXT_disjoint_timer_query", "gl.getExtension(\"EXT_disjoint_timer_query_webgl2\")", "Allows you to measure GPU time. Queries are asynchronous — you receive the result after a few frames. Check GPU_DISJOINT_EXT as the result may be invalid after reset. Don't leave queries enabled in production unnecessarily.", []),
            api("requestAnimationFrame() — measurement", "requestAnimationFrame(callback)", "The timestamp allows you to count delta time, but it does not tell you how long the GPU takes. For CPU measurement, use performance.now() around code snippets, and for GPU, use timer query or external tools.", []),
            api("WebGLRenderingContext.flush() / finish()", "gl.flush() / gl.finish()", "flush clears the queue, finish waits for the GPU. finish in a loop kills performance and distorts the measurement. Use only for one-time diagnostics, never for daily rendering.", []),
            note("Measure percentiles", "Average FPS hides stuttering. The median and 95th percentile of frame time show whether the user experiences drops. Collect data from real scenes, not just a blank canvas."),
            warn("Don't optimize at the expense of correctness. Turning off the depth test, culling or reducing the precision may speed up the image, but it will spoil the scene. First measure, then change one parameter and check the effect."),
            exercise("Find the bottleneck", "Outside the platform, build a scene with 2000 objects and time the frame. Then add instancing, then reduce the resolution of the render target, and finally simplify the shader. Record which change resulted in the greatest gain.", "You measure the median and p95", "You distinguish between CPU and GPU", "Optimization does not spoil the image")
          ]),
          l("g11-04", "Renderer architecture and WebGL vs WebGPU", 70, 80, "Modules, frame cycle and migration direction.", [
            lead("A good renderer is not one big file. It's a set of boundaries: context, resources, scene, runs and debug. WebGL doesn't dictate the architecture, so you have to design it."),
            p("The simplest division is the platform layer (context, extensions, context loss), resource manager (buffers, textures, programs, their life cycle), scene (transformations, materials, lights), renderer (pass order, state, draw calls) and tools (statistics, debug, profiling). Each layer should have a clear interface and not extend into the interior of the others."),
            code("JavaScript", "architecture skeleton", `class GLContext {
  constructor(canvas) { /* context, extensions, resize */ }
  resize() { /* DPR, viewport, targets */ }
}

class ResourceManager {
  constructor(gl) { this.gl = gl; this.cache = new Map(); }
  texture(key, loader) { /* cache + upload */ }
  program(key, vs, fs) { /* cache + compilation */ }
  dispose() { /* release resources */ }
}

class Renderer {
  constructor(gl, resources) { /* programs, targets, queue */ }
  render(scene, camera) {
    this.beginFrame();
    this.shadowPass(scene);
    this.mainPass(scene, camera);
    this.postProcess();
    this.endFrame();
  }
}

class Scene {
  constructor() { this.nodes = []; this.lights = []; }
  update(dt) { /* animations, transformations */ }
}`),
            h("Frame cycle"),
            steps(
              "Collect input and update scene (delta time).",
              "Update cameras and arrays.",
              "Build a list of visible objects (culling, sorting by state).",
              "Perform offscreen passes (shadows, G-buffer).",
              "Perform main pass and post-processing.",
              "Update stats and schedule next frame."
            ),
            h("WebGL or WebGPU?"),
            table(
              ["Aspect", "WebGL2", "WebGPU"],
              [
              ["Model", "State machine, draw call", "Pipelines, commands, bind groups"],
              ["Compute", "None (transform feedback)", "Compute shaders in the core"],
              ["Synchronization", "Hidden, driver", "Explicit, queues and barriers"],
              ["Shader", "GLSL ES 3.00", "WGSL"],
              ["Support", "Very wide", "Modern browsers and systems"],
              ["Migration", "Easier for 2D/3D", "More control, more complexity"]
              ]
            ),
            p("WebGPU is not \"WebGL 3\". It's a completely different model: explicit pipelines, bind groups, queues and compute. If your application runs fine in WebGL2, migrating may not be worth the cost. If you need compute, multiple render targets, and predictable synchronization, WebGPU is the natural direction. Many of the concepts from this course (buffers, textures, framebuffers, shaders) will translate directly, but the API and execution model need to be learned from scratch."),
            h("Policies that scale"),
            list(
              "Keep data separate from GPU resources — easier to rebuild context.",
              "Don't create WebGL objects in a frame loop; use pools and caches.",
              "Group draw calls by state and material.",
              "Measure, don't guess. Statistics are part of the renderer, not an add-on.",
              "Design for tests: ability to force context loss, debug shaders, frame dumps."
            ),
            api("WebGL2RenderingContext.getParameter() — limity", "gl.getParameter(gl.MAX_TEXTURE_SIZE)", "Platform limits are part of the architecture. Check MAX_TEXTURE_SIZE, MAX_VERTEX_ATTRIBS, MAX_UNIFORM_BUFFER_BINDINGS and MAX_DRAW_BUFFERS before you design your material system. Don't assume the user is high-end.", []),
            api("KHR_parallel_shader_compile", "gl.getExtension(\"KHR_parallel_shader_compile\")", "Allows you to check compilation readiness without blocking the thread. Speeds up the startup of applications with many programs. You still need to check the status and logs once completed.", []),
            api("WebGL2RenderingContext.clientWaitSync()", "gl.clientWaitSync(sync, flags, timeout)", "Waiting for GPU on CPU side. In WebGL2 it is used to synchronize with transform feedback and timer query. Don't use a frame in the loop — it blocks the thread and ruins the flow.", []),
            note("Don't rewrite WebGL to WebGPU for no reason", "WebGPU gives you more control, but also more responsibility. If you don't need compute and advanced synchronization, WebGL2 is still faster to deploy and more widely supported."),
            warn("The all-in-one-file architecture works until your first major project. Separate the layers early, but don't create abstractions in advance. Each layer should solve a real problem, not just \"organize\" the code."),
            exercise("Renderer blueprint", "Beyond the platform, sketch out the architecture of your application: layers, frame cycle, and resource spaces. Implement a minimal framework with context, resource manager, and renderer. Add draw call stats and frame time.", "Layers have clear boundaries", "Resources have a life cycle", "The renderer can be extended with a new waveform")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: debug and architecture",
      questions: [
        {
          q: "What should you do before attempting to rebuild resources after a context loss?",
          options: ["Call drawArrays", "Wait for webglcontextrestored", "Change the canvas size", "Remove canvas"],
          answer: 1,
          explain: "During loss, the context is dead. You restore resources only after the restored event."
        },
        {
          q: "What does overdraw mean?",
          options: ["Too many draw calls", "Fragments counted multiple times for the same pixel", "Too much texture", "No mipmaps"],
          answer: 1,
          explain: "Overdraw is the overlapping of geometry, which causes the GPU to count fragments that will be covered anyway."
        },
        {
          q: "Which symptom indicates a CPU bottleneck?",
          options: ["High GPU usage with low CPU", "High time on WebGL calls and many draw calls", "Decrease only at high resolution", "No errors in the console"],
          answer: 1,
          explain: "Many draw calls and state changes are CPU intensive. Instancing and batching reduce this cost."
        },
        {
          q: "What is the biggest difference between WebGPU and WebGL?",
          options: ["No shaders", "Explicit model of pipelines, queues and synchronization", "No textures", "2D only"],
          answer: 1,
          explain: "WebGPU requires an explicit pipeline, bind groups, and synchronization, which provides control but increases complexity."
        }
      ]
    }
  });
})();
