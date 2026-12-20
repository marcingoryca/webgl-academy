/* TRIAD — English course: GLSL ES shaders (core) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "shadery",
    title: "GLSL ES shaders",
    subtitle: "Two programmable pipeline stages, number precision and communication with JavaScript.",
    level: "Basics+",
    hours: 3,
    palette: ["#0e7490","#2dd4bf"],
    motif: "shader",
    icon: "spark",
    description: "GLSL ES is not JavaScript on GPU. The course explains the role of vertex and fragment shader, precision, interpolation, uniforms and the entire compilation and linking cycle with clear diagnostics.",
    outcomes: [
      "You write shaders compatible with WebGL1 (GLSL ES 1.00) and WebGL2 (3.00).",
      "You understand the difference between attribute, varying and uniform.",
      "You compile, link and diagnose programs without guessing."
    ],
    modules: [
        {
          title: "Two stages",
          lessons: [
          l("g3-01", "Vertex shader: position and output", 55, 65, "gl_Position, clip space and passing varyings for rasterization.", [
            lead("The vertex shader runs once per vertex and has one mandatory task: saving the position in gl_Position. Everything else is optional."),
            p("Input comes from attributes (in in GLSL ES 3.00, attribute in 1.00) and uniforms. The position output must be of type vec4 and go to the built-in gl_Position variable. The GPU divides it by the w component, goes to normalized coordinates and rasterizes the triangle."),
            p("Apart from the vertex position, the shader can pass any values ​​to the fragment shader: UV, normal, color, vector to the camera. These outputs are linearly interpolated over the triangle's surface and go to the corresponding inputs (in) of the shader fragment. It is thanks to interpolation that you can count the illumination per pixel, even though the number of vertices is small."),
            code("GLSL ES 3.00", "typical 3D vertex shader", `#version 300 es

in vec3 aPosition;
in vec3 aNormal;
in vec2 aUv;

uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform mat3 uNormalMatrix;

out vec3 vWorldPosition;
out vec3 vNormal;
out vec2 vUv;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPosition = world.xyz;

  // normal requires a matrix with no translation and inverted scaling
  vNormal = normalize(uNormalMatrix * aNormal);
  vUv = aUv;

  gl_Position = uViewProjection * world;
}`),
            code("GLSL ES 1.00", "the same shader in the WebGL1 version", `precision highp float;

attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;

uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform mat3 uNormalMatrix;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec2 vUv;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPosition = world.xyz;
  vNormal = normalize(uNormalMatrix * aNormal);
  vUv = aUv;
  gl_Position = uViewProjection * world;
}`),
            h("Clip space and w coordinate"),
            p("gl_Position is in clip space: x, y and z in the range -w…w, and w is used for perspective division. After splitting, x/w and y/w go to the NDC (-1…1) and z/w go to the depth range. A value of w less than zero indicates a vertex behind the camera — the triangle may be truncated. If you forget about w = 1, the perspective matrix will align them anyway, but manual construction often ends with the image disappearing at the edges."),
            h("Precision"),
            p("In GLSL ES you must declare the default precision float (and int) in the fragment shader; vertex shader has highp by default. highp gives 32-bit floats on most GPUs, mediump can be 16-bit and faster on mobile. Precision affects the quality of UV, world coordinates and lighting — mediump can \"swim\" on large stages."),
            table(
              ["Qualifier", "Range (indicative)", "Application"],
              [
              ["lowp", "8 bits", "Colors, masks, simple effects."],
              ["mediump", "10–16 bits", "UV and lighting on mobile; watch out for large coordinates."],
              ["highp", "32 bits", "World positions, matrices, precise UV."]
              ]
            ),
            h("Functions and built-in variables"),
            api("gl_Position", "out vec4 gl_Position", "Mandatory vertex shader output. Specifies the position of a vertex in clip space. If not saved, the value is undefined and the primitive may disappear. In GLSL ES 1.00 it is a built-in variable, in 3.00 it is still available without declaration.", []),
            api("gl_PointSize", "gl_PointSize = float", "The size of the point in pixels, used only when drawing POINTS. In WebGL1, it must be enabled and may be limited by the driver; in WebGL2 it is available in core. For triangles and lines it is ignored.", []),
            api("normalize()", "normalize(v) → vecN", "Scales the vector to length 1. Necessary for normals and light directions, because interpolation and transformations can change the length. normalize(0) gives a zero or NaN vector depending on the implementation — protect yourself from zero vectors.", []),
            api("in / out (GLSL ES 3.00)", "in vec3 aPosition; out vec3 vNormal;", "Data flow direction qualifiers. The vertex shader attributes are in, rasterization outputs are out. In the fragment shader, in receives the interpolated values. In GLSL ES 1.00 the equivalents are attribute and varying.", []),
            tip("Count everything in one space", "The most common lighting error is mixing positions in the world, in the view space and in the model. Choose one space (usually world space), name the variables clearly and transform lights and normals consistently."),
            warn("Don't count lighting per vertex if you want smooth reflections. Color interpolation produces a Gouraud effect that looks plastic on large triangles. Pass the normal and position and count Phong in the fragment shader."),
            exercise("Shader without matrix", "Off-platform, write a vertex shader that shifts the triangle sinusoidally in time without using a matrix — just a time uniform and gl_Position. Then add a model matrix and compare the readability of the code.", "Shader compiles in WebGL2", "Animation depends on time uniform", "Can you explain the role of w gl_Position")
          ]),
          l("g3-02", "Fragment shader: color and pixel rejection", 55, 65, "out vec4, precision, discard, derivatives and flat interpolation.", [
            lead("The fragment shader determines the color of the pixel. It has access to interpolated varyings, textures and uniforms, but not to adjacent fragments or the entire scene."),
            p("In GLSL ES 3.00 you write the result to the out variable declared at the global level. In WebGL1 you use the built-in gl_FragColor. Channels should be in the range 0-1, although with float render targets you can go beyond this range — this is the basis of HDR."),
            code("GLSL ES 3.00", "fragment shader with texture, light and discard", `#version 300 es
precision highp float;

in vec3 vWorldPosition;
in vec3 vNormal;
in vec2 vUv;

uniform sampler2D uAlbedo;
uniform vec3 uLightDirection;
uniform vec3 uCameraPosition;

out vec4 outColor;

void main() {
  vec4 albedo = texture(uAlbedo, vUv);
  if (albedo.a < 0.5) discard;

  vec3 n = normalize(vNormal);
  vec3 l = normalize(-uLightDirection);
  float ndotl = max(dot(n, l), 0.0);

  vec3 color = albedo.rgb * (0.15 + 0.85 * ndotl);
  outColor = vec4(color, albedo.a);
}`),
            h("discard and early exit"),
            p("discard discards the fragment and stops further testing for that pixel. It is useful for alpha masks, but it costs money: the GPU cannot then apply the early depth test optimization, and on mobile discard it can disable hierarchical Z. Prefer the alpha test in the shader only where it is really needed, and consider separate geometry for leaves or grass."),
            h("Derivatives and fwidth"),
            p("In WebGL1, derivatives require the OES_standard_derivatives extension; in WebGL2 they are in the core. dFdx, dFdy and fwidth allow you to detect edges, count anti-aliasing procedural patterns and heightmap normals. They work on groups of 2x2 fragments, so in shader forks the result tends to be approximate."),
            code("GLSL ES 3.00", "procedural grid anti-aliasing", `float grid(vec2 uv) {
  vec2 g = abs(fract(uv) - 0.5);
  float line = min(g.x, g.y);
  float w = fwidth(line) * 1.5;
  return 1.0 - smoothstep(0.0, w, line);
}`),
            h("Interpolation and flat"),
            p("By default, each varying is perspectively interpolated. The flat qualifier causes the fragment to get the value from the provoking vertex, without interpolation — necessary for identifiers, material indexes and integers. centroid forces sampling within the coverage area, which helps with multisampling and masks."),
            h("Fragment functions"),
            api("gl_FragColor", "gl_FragColor = vec4(r, g, b, a)", "Built-in color output in GLSL ES 1.00. In WebGL2 (GLSL ES 3.00) it is unavailable — you declare out vec4 instead. Channels are clipped to the buffer range unless the render target is in floating point format.", []),
            api("texture() / texture2D()", "texture(sampler, uv) → vec4", "Samples a texture. In GLSL ES 3.00 it is called texture, in 1.00 texture2D. The coordinates are normalized 0-1, and the wrap mode and filters are based on the texture state. Layer or z-coordinate variants are available for texture arrays and 3D textures.", []),
            api("discard", "discard;", "Discards the current fragment. The fragment does not go to the color, depth or stencil buffer. Use sparingly — increases cost and complicates early testing. In a shader that has discard in one branch, the entire program may lose early Z optimization.", []),
            api("dFdx(), dFdy(), fwidth()", "dFdx(v) → vecN, fwidth(v) → vecN", "Derived values ​​across the screen, calculated from the differences between adjacent fragments in a 2×2 square. fwidth is abs(dFdx) + abs(dFdy). They are used for smoothing patterns and detecting edges. In WebGL1 they require OES_standard_derivatives.", []),
            api("smoothstep()", "smoothstep(edge0, edge1, x) → float", "Smooth interpolation from 0 to 1 with zero derivative at the ends. The classic tool for soft edges, masks and anti-aliasing. Note edge0 == edge1 — the result is undefined; add epsilon.", []),
            note("Color is not linear in itself", "Values in the shader are linear, but textures and the canvas buffer are often sRGB. If you don't do conversion, mixing highlights and alpha looks \"dirty\". A separate course devotes an entire lesson to this — for now, remember that gamma is not cosmetic."),
            warn("discard does not free space in the depth buffer in the way you expect. A rejected fragment does not record depth, but it can leave a trace in the hierarchy. Sorting and alpha-to-coverage may be better with transparent leaves."),
            exercise("Procedural mask", "Off-platform, write a fragment shader that draws a circle with a soft, untextured edge, using UV length and smoothstep. Then add a discard for the inside of the circle and check if you understand the difference between alpha and discard.", "The circle is centered and does not depend on proportions", "The edge is smooth thanks to fwidth", "discard removes fragments, not just transparency")
          ])
          ]
        },
        {
          title: "Programs and data",
          lessons: [
          l("g3-03", "Compilation, linking and diagnostics", 60, 70, "Shader life cycle, error logs and program validation.", [
            lead("Shader compilation in WebGL is silent. Without checking the statuses, you'll only find out about the error when the screen goes blank — or doesn't happen at all."),
            p("Each shader goes through createShader → shaderSource → compileShader. You check the compilation result by getShaderParameter(shader, COMPILE_STATUS). If false, getShaderInfoLog returns text with line numbers. After linking, you check LINK_STATUS and getProgramInfoLog in the same way. Only validateProgram checks whether the program is ready for use in its current state — this is an additional diagnostic, not a requirement."),
            p("Once linked, shaders can be unlinked and removed. The program preserves the compiled code and shader objects are no longer needed. This is standard practice: fewer handles, less memory, cleaner lifecycle. Do not remove the program while it is in use."),
            code("JavaScript", "complete loader with visible errors", `function createProgram(gl, vsSource, fsSource) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource);

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);

  // optional: force attribute locations before linking
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.bindAttribLocation(program, 1, "aNormal");
  gl.bindAttribLocation(program, 2, "aUv");

  gl.linkProgram(program);
  gl.detachShader(program, vs);
  gl.detachShader(program, fs);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || "(no log)";
    gl.deleteProgram(program);
    throw new Error("Linking failed:\\n" + log);
  }

  return program;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "(no log)";
    gl.deleteShader(shader);
    const stage = type === gl.VERTEX_SHADER ? "vertex" : "fragment";
    throw new Error("Compiling " + stage + " failed:\\n" + log);
  }
  return shader;
}`),
            h("Most common GLSL errors"),
            table(
              ["Message", "The real cause", "Repair"],
              [
              ["undeclared identifier", "Lack of precision, typo, wrong GLSL version", "Add precision, check name and #version."],
              ["cannot convert", "Incompatible types, e.g. float → int", "Use int(x) cast or correct type."],
              ["varying mismatch", "Different types or names between stages", "Unify in/out declarations."],
              ["no precision specified", "Lack of precision in fragment shader", "Add precision mediump float;."],
              ["#version 300 es required", "WebGL2 with GLSL 1.00 or vice versa", "Match the version to the context."]
              ]
            ),
            h("Lifecycle features"),
            api("WebGLRenderingContext.getShaderParameter()", "gl.getShaderParameter(shader, pname)", "Reads the shader parameter. The most important ones are COMPILE_STATUS (bool) and SHADER_TYPE. Check immediately after compileShader before deleting the object. A value of false means that further use of the shader makes no sense.", []),
            api("WebGLRenderingContext.getShaderInfoLog()", "gl.getShaderInfoLog(shader) → string", "Returns a compilation log, often with a line number and a description. The log may be empty despite the error — then check whether the source has been set and whether there is no BOM at the beginning. Keep the source in a variable so you can display it next to the log.", []),
            api("WebGLRenderingContext.getProgramParameter()", "gl.getProgramParameter(program, pname)", "Reads information about the program: LINK_STATUS, VALIDATE_STATUS, ATTACHED_SHADERS, ACTIVE_UNIFORMS, ACTIVE_ATTRIBUTES. Active uniform counters are useful for automatically linking them by name.", []),
            api("WebGLRenderingContext.bindAttribLocation()", "gl.bindAttribLocation(program, index, name)", "Forces the attribute to be located before linking. Thanks to this, the VAO layout is constant regardless of compiler optimization. Must be called before linkProgram; after linking, the location is frozen.", []),
            api("WebGLRenderingContext.validateProgram()", "gl.validateProgram(program)", "Checks whether the program is correct in the current context state (e.g. whether textures have complete mipmaps). Result by VALIDATE_STATUS and getProgramInfoLog. It does not replace the LINK_STATUS check and does not guarantee that the draw call will produce the expected image.", []),
            api("WebGLRenderingContext.detachShader()", "gl.detachShader(program, shader)", "Unlinks the shader from the program. After linking it is not needed. Detach and delete rearrange resources but do not change a program that is already running. Don't unpin shaders before linking.", []),
            tip("Name shaders in WebGL2", "In WebGL2 you can set the label via KHR_debug or just keep the namemap in JS. Modern tools (Spector.js, RenderDoc via ANGLE) show sources and uniforms — it's worth naming objects before you start debugging."),
            warn("Do not use validateProgram as a unit test. Some drivers return success even with incorrect texture states, while others do expensive validation on every call. Validate in diagnostic mode, not in a loop."),
            exercise("Intentional error", "Outside the platform, compile the shader with a typo in the variable name, read the log and correct the code. Then remove precision from the shader fragment and compare the message. Write down both logs — these are patterns you will recognize.", "Log indicates the line and name", "The program is not used after an error", "After the fix, the shader links without warnings")
          ]),
          l("g3-04", "Uniforms: data from CPU to shaders", 60, 65, "Locations, types, arrays and uniform caches.", [
            lead("Uniform is a constant value for the entire draw call: camera matrix, light color, texture number. You set it from JavaScript, and the shader sees it identically for all vertices and fragments."),
            p("Each uniform has a location (WebGLUniformLocation) unique to the program. You get it via getUniformLocation(program, \"name\") and pass it to one of the uniform* functions. The location may be null when the compiler has removed an unused uniform — in which case calling uniform* with null is ignored, but is not an error. It is worth caching locations, because querying them in every frame unnecessarily loads the JS-GPU bridge."),
            code("JavaScript", "uniform cache and matrix update", `const uniforms = {};
["uModel", "uViewProjection", "uNormalMatrix", "uLightDirection", "uAlbedo"]
  .forEach((name) => {
    uniforms[name] = gl.getUniformLocation(program, name);
  });

gl.useProgram(program);

// 4x4 matrix in column-major, no transposition
gl.uniformMatrix4fv(uniforms.uModel, false, modelMatrix);
gl.uniformMatrix4fv(uniforms.uViewProjection, false, viewProjection);
gl.uniformMatrix3fv(uniforms.uNormalMatrix, false, normalMatrix);
gl.uniform3f(uniforms.uLightDirection, -0.4, -0.8, -0.2);

// sampler is a texture unit number, not a texture object
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, albedoTexture);
gl.uniform1i(uniforms.uAlbedo, 0);`),
            h("Types and functions"),
            table(
              ["GLSL type", "JS function", "Arguments"],
              [
              ["float", "uniform1f", "1 number"],
              ["vec2 / vec3 / vec4", "uniform2f / 3f / 4f", "2–4 numbers"],
              ["ivec / uvec", "uniform2i / 3i / 4i, uniform2ui…", "integers"],
              ["mat4", "uniformMatrix4fv", "false, Float32Array(16)"],
              ["sampler2D", "uniform1i", "texture unit number"],
              ["float[4] array", "uniform1fv", "Float32Array(4)"]
              ]
            ),
            p("Variants with v accept typed arrays and are faster for larger data sets. uniformMatrix*fv require the transpose flag. In WebGL1, transpose must be false; in WebGL2 you can set it to true, but most often the data is already in column-major."),
            h("Uniforms in structures and boards"),
            p("Uniform names in structures have dots: uLight.color, uLight.intensity. Arrays of structure elements require the index: uLights[0].color. The compiler may remove unused items, so don't assume all locations will be non-null. In GLSL ES 1.00, loops must have a fixed constraint, and variable indexing of the uniform array is sometimes restricted — in WebGL2 it is much more relaxed."),
            code("GLSL ES 3.00", "spotlight array", `#version 300 es
precision highp float;

struct PointLight {
  vec3 position;
  vec3 color;
  float intensity;
};

uniform PointLight uLights[4];
uniform int uLightCount;

in vec3 vWorldPosition;
in vec3 vNormal;
out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 sum = vec3(0.0);

  for (int i = 0; i < 4; i++) {
    if (i >= uLightCount) break;
    vec3 toLight = uLights[i].position - vWorldPosition;
    float dist = length(toLight);
    vec3 l = toLight / max(dist, 0.0001);
    float atten = 1.0 / (1.0 + 0.1 * dist + 0.01 * dist * dist);
    sum += uLights[i].color * uLights[i].intensity * max(dot(n, l), 0.0) * atten;
  }

  outColor = vec4(sum, 1.0);
}`),
            h("Uniform functions"),
            api("WebGLRenderingContext.getUniformLocation()", "gl.getUniformLocation(program, name) → WebGLUniformLocation | null", "Returns a handle to the uniform in the given program. Locations are program specific — do not use locations from one program in another. Returns null if the name does not exist or has been eliminated by the compiler; just calling uniform* with null is safe, but usually means an error in the name.", []),
            api("WebGLRenderingContext.uniform1f()", "gl.uniform1f(location, x)", "Sets the float uniform. Analogous variants exist for int, uint, bool and vectors. The value is copied to program state immediately; draw call will use the last one set. There is no need to set up a uniform every frame if it doesn't change.", []),
            api("WebGLRenderingContext.uniform3fv()", "gl.uniform3fv(location, data)", "Sets the vec3 vector from an array or Float32Array. The v variant allows you to pass the entire array for the array uniform. For a single vec3, uniform3f may be more convenient, but uniform3fv avoids allocation for large updates.", []),
            api("WebGLRenderingContext.uniformMatrix4fv()", "gl.uniformMatrix4fv(location, transpose, value)", "Loads a 4×4 matrix. value must have 16 elements in column-major (just like gl-matrix). transpose in WebGL1 must be false; in WebGL2 true is allowed but rarely needed. Confusing row-major with column-major gives apparently \"random\" transformations.", []),
            api("WebGLRenderingContext.uniform1i()", "gl.uniform1i(location, unit)", "Sets the sampler to the texture unit number (0, 1, 2…) rather than the texture object. First activeTexture(TEXTURE0 + unit), then bindTexture, and finally uniform1i. The order of binding and setting up the uniform does not matter, but the unit must be active at the time of the draw call.", []),
            note("Uniforms are per program, not per draw call globally", "After useProgram(otherProgram), the uniforms of the previous program remain saved in it. If you go back to the program, you don't have to set everything up again — just what changed. This is the basis for caching materials."),
            warn("Don't get location in render loop. getUniformLocation performs a name search and can synchronize with the driver. Build the map once after linking, and use ready-made handles when changing the program."),
            exercise("Uniform panel", "Outside the platform, add three spotlights to the scene, controlled by HTML sliders. Only set uniforms when the value has changed, and check in the profiler that you are not calling getUniformLocation on every frame.", "Locations are downloaded once", "ZmNumber of lights works without recompilation", "Color and intensity update smoothly")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: GLSL ES shaders",
      questions: [
        {
          q: "What must the vertex shader write so that the vertex is placed correctly?",
          options: ["gl_FragColor", "gl_Position", "gl_PointSize", "outColor"],
          answer: 1,
          explain: "gl_Position is the mandatory position output in clip space. gl_FragColor belongs to the fragment shader."
        },
        {
          q: "What is the difference between a uniform and an attribute?",
          options: ["Uniform is interpolated, attribute is not", "The attribute is constant for draw calls, uniform per vertex", "Uniform is constant for draw call, attribute per vertex", "There is no difference"],
          answer: 2,
          explain: "Attributes provide data per vertex from buffers. Uniforms are common to all draw calls."
        },
        {
          q: "What does a uniform location of null mean?",
          options: ["Uniform has a value of zero", "The uniform was removed by the compiler or the name is invalid", "The program is not active", "Out of GPU memory"],
          answer: 1,
          explain: "The compiler eliminates unused uniforms, and a typo in the name also results in null. A call to uniform* with null is ignored."
        },
        {
          q: "Why is discard expensive?",
          options: ["Always starts compute shader", "May disable early depth and hierarchical Z tests", "Requires a copy of the texture", "Changes the viewport"],
          answer: 1,
          explain: "The presence of discard in the shader makes it difficult to optimize early rejection and depth hierarchy, especially on mobile."
        }
      ]
    }
  });
})();
