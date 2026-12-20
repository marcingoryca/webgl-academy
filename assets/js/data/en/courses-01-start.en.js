/* TRIAD — English course: Start with WebGL (core) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "start",
    title: "Start with WebGL",
    subtitle: "What is WebGL, how does GPU work and how to draw the first triangle without a library.",
    level: "Basics",
    hours: 3,
    palette: ["#0d9488","#22d3ee"],
    motif: "start",
    icon: "compass",
    description: "WebGL mental model, context on canvas, first program compilation and frame looping. This course builds the foundation on which all the others are built: you understand what the GPU does before you reach for arrays and textures.",
    outcomes: [
      "Understand how WebGL differs from OpenGL, Canvas 2D, and WebGPU.",
      "You create context, react to resize and context loss.",
      "You draw a triangle with your own shader program and understand each step."
    ],
    modules: [
        {
          title: "Mental model",
          lessons: [
          l("g1-01", "What is WebGL and how does the GPU think?", 50, 60, "Rasterization API, state machine and WebGL place in the browser.", [
            lead("WebGL is the browser's rasterization API. It doesn't create a scene, doesn't know the concept of camera or material — it provides the GPU as a state machine to which you send buffers, shaders and drawing commands."),
            p("The WebGL 1.0 specification is based on OpenGL ES 2.0, and WebGL 2.0 is based on OpenGL ES 3.0. However, the browser does not talk directly to the card driver: the implementation (often ANGLE on Windows) translates the calls to Direct3D, Metal or Vulkan. What matters to you is the API contract — the same calls work on every platform, although the driver may impose its own limitations and performance."),
            p("The most important difference from Canvas 2D: you don't say \"draw a rectangle\". You say \"use this program, bind these buffers, set these uniforms and process N vertices\". The GPU itself will assemble the triangles, perform rasterization and run a fragment shader for each pixel that passes the tests."),
            h("Graphics pipeline in five steps"),
            list(
              "<strong>Vertex shader</strong> — for each vertex it counts the position in clip space and any output data (UV, normal, color).",
              "<strong>Primitive assembly</strong> — assembles vertices into triangles, lines or points according to draw call mode.",
              "<strong>Rasterization</strong> — converts triangles into fragments by interpolating varyings and selecting pixels.",
              "<strong>Fragment shader</strong> — calculates the color of a fragment; can discard pixel via discard.",
              "<strong>Tests and blending</strong> — scissor, stencil, depth, blending and writing to framebuffer."
            ),
            p("WebGL 2 adds optional things that are not available in the first version: 3D and array textures, uniform buffer objects, transform feedback, multiple render targets, GPU time queries. However, they do not change the working model — you still record the state and invoke draw calls from JavaScript."),
            h("A state machine, not a scene library"),
            p("Almost every WebGL call changes the global context state: active program, bound buffer, depth test enabled, viewport. Draw call uses the current state, so the order of calls is part of the logic. This is why the renderer keeps its own state cache and tries not to repeat the same settings."),
            code("JavaScript", "minimal context and cleanup — the starting point for any project", `const canvas = document.querySelector("#gl");
const gl = canvas.getContext("webgl2", {
  alpha: false,          // alpha channel missing in presentation buffer
  antialias: true,       // MSAA if driver allows
  depth: true,           // depth buffer needed for 3D
  stencil: false,
  powerPreference: "high-performance"
});

if (!gl) {
  throw new Error("This browser does not provide WebGL2");
}

gl.clearColor(0.04, 0.06, 0.09, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
gl.viewport(0, 0, canvas.width, canvas.height);`),
            h("What these calls do"),
            api("HTMLCanvasElement.getContext()", "canvas.getContext(\"webgl2\", options) → WebGL2RenderingContext | null", "Creates or returns an existing drawing context for the canvas. Type \"webgl2\" yields WebGL 2, \"webgl\" yields WebGL 1. If the GPU, driver, or browser policy does not allow the context, the function returns null; doesn't throw an exception. Options are implementation hints, and some of them can later be read by getContextAttributes().", [["type", "\"webgl\" or \"webgl2\""], ["opcje", "alpha, depth, stencil, antialias, premultipliedAlpha, preserveDrawingBuffer, powerPreference, failIfMajorPerformanceCaveat"]]),
            api("WebGLRenderingContext.clearColor()", "gl.clearColor(r, g, b, a)", "Sets the color with which the color buffer will be filled during gl.clear. Values ​​are in the range 0-1 and apply to the buffer color space — no automatic gamma correction. The call itself does not draw anything; changes the state that will only be used by clear.", []),
            api("WebGLRenderingContext.clear()", "gl.clear(mask)", "Clears the specified frame buffers: COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT and/or STENCIL_BUFFER_BIT. The mask is combined with the bitwise OR operator. The cleaning applies to the currently bound framebuffer — the default one (canvas) or your own render target.", []),
            api("WebGLRenderingContext.viewport()", "gl.viewport(x, y, width, height)", "Specifies the rectangle in pixels into which clip space is mapped after division by w. x and y are counted from the bottom left corner of the buffer, not from the top of the page. A bad viewport after resize results in a stretched image or drawing only in the corner.", []),
            note("WebGL is not 3D", "The API does not include cameras, lights, or meshes. Three-dimensionality is a deal: the vertex shader projects the vertices with matrices, and you sort the objects and manage the depth. Libraries like three.js are layers on top of exactly the same API."),
            warn("Don't assume the context is eternal. The tab can be reset and the browser will pick up the context without asking. Production code must listen for webglcontextlost and restore the resources after webglcontextrestored."),
            exercise("Recognize the stream", "Open an off-platform editor and write a page that creates a WebGL2 context and clears the canvas to the background color. Then write in a comment which stages of the pipeline were executed for an empty frame and which were not.", "Context arises and is not null", "Canvas is the correct size in pixels", "You understand why clear doesn't run shaders")
          ]),
          l("g1-02", "Canvas, context and browser capabilities", 55, 60, "Context attributes, DPI, extensions, limits and startup diagnostics.", [
            lead("Canvas is the surface and context is the API. CSS size and draw buffer size are two different things — most \"blurry image\" errors result from this confusion."),
            p("The canvas element has width and height attributes that specify the number of pixels in the buffer. CSS determines how large an element the user sees. If you set the canvas to 800×600 via CSS but the attributes remain 300×150, the browser will stretch the image. For 2× screens, you need to multiply the CSS size by devicePixelRatio to get a sharp image."),
            code("HTML", "canvas with logical size and data for WebGL", `<canvas id="gl" width="1280" height="720" aria-label="3D view"></canvas>

<style>
  #gl {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
    background: #070b12;
  }
</style>`),
            h("Context attributes matter"),
            table(
              ["Option", "Default", "Consistency"],
              [
              ["alpha", "true", "The presentation buffer has an alpha channel; the page may be visible. For a full screen scene, set to false."],
              ["depth", "true", "Allocates a depth buffer. Turn off if you draw only 2D."],
              ["stencil", "false", "Stencil buffer for masks and effects. Only turn it on when you really use it."],
              ["antialias", "true", "MSAA smoothes edges, but increases memory cost. The driver may ignore it."],
              ["premultipliedAlpha", "true", "The RGB channels are already multiplied by alpha in the presentation buffer."],
              ["preserveDrawingBuffer", "false", "The buffer is cleared after presentation. true allows you to take screenshots, but may be slower."],
              ["powerPreference", "\"default\"", "Tip for laptops with two GPUs: \"high-performance\" or \"low-power\"."]
              ]
            ),
            p("After creating the context, it is worth collecting the diagnosis: version, provider, limits and available extensions. However, don't use extensions as a guarantee — the user may have an older driver or features blocked by browser policy."),
            code("JavaScript", "context diagnostics and safe resize", `const gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
if (!gl) throw new Error("No WebGL2");

console.log("Version:", gl.getParameter(gl.VERSION));
console.log("GLSL:", gl.getParameter(gl.SHADING_LANGUAGE_VERSION));
console.log("Vendor:", gl.getParameter(gl.VENDOR));
console.log("Renderer:", gl.getParameter(gl.RENDERER));
console.log("Max texture:", gl.getParameter(gl.MAX_TEXTURE_SIZE));

// optional extensions — check before use
const ext = gl.getExtension("EXT_color_buffer_float");
if (ext) console.log("Float render targets available");

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
}`),
            h("What these functions do"),
            api("WebGLRenderingContext.getParameter()", "gl.getParameter(pname)", "Reads a value from the state machine or implementation limit. For complex values ​​(e.g. MAX_VIEWPORT_DIMS) returns a typed array. Queries are cheap to start with, but can force GPU synchronization in the render loop — don't use them to check state on every frame.", []),
            api("WebGLRenderingContext.getExtension()", "gl.getExtension(name) → object | null", "Returns an extension object or null. Extensions add features outside the basic profile (e.g. OES_texture_float, EXT_color_buffer_float, WEBGL_debug_renderer_info). Always check for null and have fallback; extension names are case sensitive.", []),
            api("WebGLRenderingContext.getError()", "gl.getError() → GLenum", "Returns and clears the first queued error: NO_ERROR, INVALID_ENUM, INVALID_VALUE, INVALID_OPERATION, INVALID_FRAMEBUFFER_OPERATION, OUT_OF_MEMORY, CONTEXT_LOST_WEBGL. Call by group of operations, preferably in a diagnostic build — each call is cheap, but won't replace shader logs.", []),
            api("WebGLRenderingContext.isContextLost()", "gl.isContextLost() → boolean", "Tells whether the context was lost by the driver or system. Once lost, all GPU resources are invalid and API calls become ignored. Don't try to \"fix\" them — wait for webglcontextrestored and rebuild the scene.", []),
            tip("Set the canvas once, then use ResizeObserver", "Listening to window.resize is not enough when canvas resizes in a flex/grid layout. ResizeObserver reacts to the actual size of the element and avoids drawing in an outdated buffer."),
            warn("devicePixelRatio greater than 2 rarely produces noticeable improvement, and quadruples the number of pixels. Limit your DPR and measure your fill rate before you decide it's \"not sharp enough\"."),
            exercise("Starter set", "Outside the platform, build a page with a 16:9 canvas, WebGL2 context and a GPU limit log. Add a button to toggle DPR between 1 and 2 and check that the image stays sharp and the viewport matches the buffer size.", "Canvas is not stretched by CSS", "Viewport updates after resize", "Log shows limits without WebGL errors")
          ])
          ]
        },
        {
          title: "First image",
          lessons: [
          l("g1-03", "First triangle in WebGL2", 65, 70, "Shaders, program, buffer and draw call — full minimal pipeline.", [
            lead("The shortest working WebGL scene is two shaders, one buffer, and one draw call. Everything else is optimization or convenience."),
            p("The vertex shader receives the vertex position via the attribute and returns gl_Position in clip space. The fragment shader returns the color. The triangle in NDC with coordinates (-0.6,-0.5), (0.6,-0.5), (0,0.6) will fill most of the screen regardless of aspect ratio, because NDC is normalized to a cube."),
            code("GLSL ES 3.00", "vertex shader — WebGL2", `#version 300 es
in vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`),
            code("GLSL ES 3.00", "fragment shader — WebGL2", `#version 300 es
precision highp float;

out vec4 outColor;

void main() {
  outColor = vec4(0.12, 0.78, 0.68, 1.0);
}`),
            h("Program: compilation and linking"),
            p("Shader is source code. The program is a connected pair of steps, ready to use. Compilation and linking may fail, and WebGL does not throw an exception — you need to check the status and read the log. Only useProgram sets the program as active."),
            code("JavaScript", "full minimal triangle", `const vsSource = \`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}\`;

const fsSource = \`#version 300 es
precision highp float;
out vec4 outColor;
void main() {
  outColor = vec4(0.12, 0.78, 0.68, 1.0);
}\`;

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error("Shader: " + log);
  }
  return shader;
}

const vs = compile(gl.VERTEX_SHADER, vsSource);
const fs = compile(gl.FRAGMENT_SHADER, fsSource);

const program = gl.createProgram();
gl.attachShader(program, vs);
gl.attachShader(program, fs);
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  throw new Error("Link: " + gl.getProgramInfoLog(program));
}
gl.useProgram(program);

// buffer with two coordinates per vertex
const vertices = new Float32Array([
  -0.6, -0.5,
   0.6, -0.5,
   0.0,  0.6
]);

const vbo = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

const location = gl.getAttribLocation(program, "aPosition");
gl.enableVertexAttribArray(location);
gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);

gl.clearColor(0.03, 0.05, 0.08, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.drawArrays(gl.TRIANGLES, 0, 3);`),
            h("The order matters"),
            steps(
              "Create a program and set it via useProgram.",
              "Bind the buffer and upload the data.",
              "Enable the attribute and describe the layout with vertexAttribPointer.",
              "Clear framebuffer and set viewport.",
              "Call drawArrays with the number of vertices."
            ),
            h("What each function does"),
            api("WebGLRenderingContext.createShader()", "gl.createShader(type) → WebGLShader", "Creates an empty shader object of type VERTEX_SHADER or FRAGMENT_SHADER. It doesn't compile the code — it just reserves a handle. The shader must later be removed via deleteShader once the program has been linked.", []),
            api("WebGLRenderingContext.shaderSource()", "gl.shaderSource(shader, source)", "Plugs GLSL ES source code into a shader object. The source is copied, so you can modify it after calling it. In WebGL2 the shader must start with #version 300 es, and in WebGL1 the version is not specified at all.", []),
            api("WebGLRenderingContext.compileShader()", "gl.compileShader(shader)", "Compiles the source into a form understandable by the driver. Errors are not thrown — check COMPILE_STATUS via getShaderParameter and read getShaderInfoLog. The log contains line numbers, but not always the exact column.", []),
            api("WebGLRenderingContext.linkProgram()", "gl.linkProgram(program)", "Combines vertex and fragment shader into one program, adjusts varyings and assigns locations. Linking may fail even with correctly compiled shaders — e.g. when varyings have incompatible types or output is missing. Check LINK_STATUS.", []),
            api("WebGLRenderingContext.bufferData()", "gl.bufferData(target, sizeOrData, usage)", "Allocates buffer memory and optionally copies data. usage is a hint: STATIC_DRAW for persistent data, DYNAMIC_DRAW for frequently updated data, STREAM_DRAW for one-time data. The driver may ignore it, but will usually correct the memory layout.", []),
            api("WebGLRenderingContext.vertexAttribPointer()", "gl.vertexAttribPointer(index, size, type, normalized, stride, offset)", "Describes how to read vertex data from the currently bound ARRAY_BUFFER buffer. size is the number of components (1-4), stride vertex spacing in bytes, offset start of the attribute. The call binds the buffer to an attribute in the context or VAO.", []),
            api("WebGLRenderingContext.drawArrays()", "gl.drawArrays(mode, first, count)", "Starts a pipeline for count vertices starting from first. mode is TRIANGLES, TRIANGLE_STRIP, LINES, POINTS, etc. There are no indexes — vertices are taken sequentially from the active attributes. This is the simplest, but often least efficient drawing command.", []),
            warn("No call to useProgram, disabled attribute, or empty buffer results in a blank screen without error. WebGL won't say \"you forgot useProgram\". For debugging, clear in bright color and check for getError after each group of calls."),
            note("Attribute 0 tends to be special", "In some drivers and in WebGL1, the attribute with location 0 must be active, otherwise the draw call does nothing. getAttribLocation may return -1 when the compiler has removed an unused attribute — then do not call enableVertexAttribArray."),
            exercise("Threesome my way", "Off-platform, reproduce the above example in pure HTML and JavaScript. Change the color in the fragment shader and then move one vertex. Check that you understand why changing data requires bufferSubData or a buffer from DYNAMIC_DRAW.", "The program compiles without logs", "The triangle is visible on the entire canvas", "You can indicate which call corresponds to which stage")
          ]),
          l("g1-04", "Frame loop, time and size", 55, 60, "requestAnimationFrame, delta time, resize and context loss.", [
            lead("WebGL does not have its own loop. The frames are driven by the requestAnimationFrame, and you decide what happens between them — including handling pauses, resizes, and context loss."),
            p("requestAnimationFrame invokes a callback before the next screen refresh and passes a timestamp in milliseconds. This is not a 60 FPS guarantee: the browser may slow down to 30, freeze frames in the background, or release control less frequently when the tab is busy. Don't assume a fixed time step."),
            code("JavaScript", "loop with delta time and pause after hiding the card", `let last = 0;
let running = true;

function frame(now) {
  if (!running) return;

  const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
  last = now;

  update(dt);          // logic: camera, animations, physics
  render();            // stan WebGL + draw calls

  requestAnimationFrame(frame);
}

function render() {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.03, 0.05, 0.08, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // ... draw calls
}

requestAnimationFrame((t) => {
  last = t;
  requestAnimationFrame(frame);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    running = false;
  } else if (!running) {
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }
});`),
            h("Resize without blurring"),
            p("After resizing the element, you need to update the width, height and viewport attributes of the canvas. Changing width/height clears the buffer and resets some states, so do it before drawing the frame, not in the middle. It's best to use ResizeObserver and limit the update frequency."),
            code("JavaScript", "ResizeObserver + DPR", `const observer = new ResizeObserver(() => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
});

observer.observe(canvas);`),
            h("Loss of context"),
            p("The webglcontextlost event can occur at any time: the driver has reset, the card has been switched, the system has gone to sleep. By default, the browser tries to restore the context and sends webglcontextrestored. In the lost handler, call preventDefault(), stop the loop and mark the resources as invalid. After restoration, create everything from scratch — buffers, textures, programs, framebuffers."),
            code("JavaScript", "skeleton for a resilient lifecycle", `let resources = null;

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  running = false;
  resources = null;
  console.warn("WebGL context lost");
});

canvas.addEventListener("webglcontextrestored", () => {
  console.info("Context restored — rebuilding resources");
  resources = createResources(gl);
  running = true;
  last = 0;
  requestAnimationFrame(frame);
});`),
            h("Loop and presentation functions"),
            api("window.requestAnimationFrame()", "requestAnimationFrame(callback) → id", "Schedules the callback before the next screen refresh. The callback gets DOMHighResTimeStamp. The returned ID can be canceled by cancelAnimationFrame. In background tabs, the browser can pause or severely limit calls.", []),
            api("WebGLRenderingContext.flush()", "gl.flush()", "Emptyes the command queue until the driver can execute them, but does not wait for the GPU to finish. In practice, it is rarely needed — the browser synchronizes the presentation itself. Don't confuse with finish().", []),
            api("WebGLRenderingContext.finish()", "gl.finish()", "Blocks JavaScript until all previous GPU commands have completed. It is useful in measurements and reading results, but in frame loops it kills performance. Use the EXT_disjoint_timer_query extension for profiling.", []),
            tip("Measure frame time, not FPS", "The FPS counter averages and masks spikes. Collect individual frame times, calculate the median and the 95th percentile. Only this shows whether the problem is the CPU (draw call, JS) or the GPU (fill rate, shaders)."),
            warn("Don't update canvas.width on every frame. Even if the value does not change, the assignment may allocate a new buffer and clear the contents. Compare with your current size."),
            exercise("Resistant loop", "Off-platform, add delta time based animation, ResizeObserver, and context loss support to your triangle. Force loss via WEBGL_lose_context extension and see if the scene returns without errors in the console.", "Animation no longer speeds up when returning from another tab", "Resize does not blur the image", "After forced loss, context and resources return")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: getting started with WebGL",
      questions: [
        {
          q: "What does canvas.getContext(\"webgl2\") return in a browser without WebGL2 support?",
          options: ["Throws an exception", "Returns null", "Returns a WebGL1 context", "Returns a placeholder"],
          answer: 1,
          explain: "getContext returns null when the context cannot be created. Therefore, after the call, you need to check the result and show the message to the user."
        },
        {
          q: "Which stage of the pipeline runs once per vertex?",
          options: ["Fragment shader", "Vertex shader", "Blending", "Stencil test"],
          answer: 1,
          explain: "The vertex shader is executed for each vertex. Fragment shader — for each fragment, and tests and blending — per pixel after rasterization."
        },
        {
          q: "Why is gl.viewport called?",
          options: ["To position the camera", "To indicate the NDC-to-pixel mapping rectangle", "To enable depth test", "To clear the buffer"],
          answer: 1,
          explain: "Viewport specifies in which buffer rectangle the clip space is drawn. It has nothing to do with the camera or cleaning."
        },
        {
          q: "What should I do after the webglcontextlost event?",
          options: ["Call drawArrays immediately", "Stop the loop and rebuild the resources after restored", "Change the canvas size", "Disable antialias"],
          answer: 1,
          explain: "After context loss, all GPU resources are invalid. You try to resume only after webglcontextrestored, creating the resources from scratch."
        }
      ]
    }
  });
})();
