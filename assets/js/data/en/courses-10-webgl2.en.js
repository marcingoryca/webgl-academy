/* TRIAD — English course: WebGL2 and modern techniques (pro) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "webgl2",
    title: "WebGL2 and modern techniques",
    subtitle: "UBO, array textures, transform feedback and multiple rendering targets.",
    level: "Advanced",
    hours: 4,
    palette: ["#0f766e","#3b82f6"],
    motif: "webgl2",
    icon: "spark",
    description: "WebGL2 is not only about larger limits. The course shows functions that change the architecture of the renderer: uniform buffer objects, 3D and array textures, transform feedback and MRT.",
    outcomes: [
      "You pack the data in UBO according to the std140 layout.",
      "You use array and 3D textures for atlases and volumes.",
      "You write the vertex shader output via transform feedback."
    ],
    modules: [
        {
          title: "Data and textures",
          lessons: [
          l("g10-01", "Uniform Buffer Objects and std140", 65, 75, "Common data for multiple draw calls without hundreds of uniforms*.", [
            lead("UBO allows you to send an entire block of uniforms with one bufferSubData. This is especially important when many objects share the same arrays, lights and parameters."),
            p("In WebGL2 you declare a uniform block with layout(std140) in the shader. The block has one binding point to which you connect the buffer. Field sizes and offsets are determined by std140 rules, not your idea of ​​structure. vec3 is 16 bytes, a 4×4 matrix is ​​four vectors, and the arrays are aligned to 16 bytes."),
            code("GLSL ES 3.00", "uniform block with std140 layout", `#version 300 es

layout(std140) uniform Scene {
  mat4 uViewProjection;
  vec4 uCameraPosition;
  vec4 uLightDirection;
  vec4 uFogColor;
  float uTime;
  float uExposure;
  vec2 uPadding;
};

in vec3 aPosition;
out vec3 vWorldPosition;

void main() {
  vWorldPosition = aPosition;
  gl_Position = uViewProjection * vec4(aPosition, 1.0);
}`),
            code("JavaScript", "block mapping and buffer update", `const blockIndex = gl.getUniformBlockIndex(program, "Scene");
gl.uniformBlockBinding(program, blockIndex, 0);

const ubo = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferData(gl.UNIFORM_BUFFER, 256, gl.DYNAMIC_DRAW);
gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);

const data = new Float32Array(64);
// mat4: 16 floats
data.set(viewProjection, 0);
// cameraPosition: offset 16 floats
data.set([0, 2, 6, 1], 16);
// lightDirection: offset 20
data.set([-0.4, -0.8, -0.2, 0], 20);
// fogColor: offset 24
data.set([0.7, 0.8, 0.9, 1], 24);
// time: offset 28
data[28] = performance.now() * 0.001;

gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferSubData(gl.UNIFORM_BUFFER, 0, data);`),
            h("std140 rules in practice"),
            table(
              ["Type", "Alignment", "Size"],
              [
              ["float / int / bool", "4B", "4B"],
              ["vec2", "8 B", "8 B"],
              ["vec3 / vec4", "16 B", "16 B"],
              ["mat4", "16 B", "64 B"],
              ["float[4]", "16 B (element)", "16 B"],
              ["struct", "16 B", "multiple of 16"]
              ]
            ),
            p("Most common error: assuming vec3 is 12 bytes. In std140, vec3 is aligned to 16 and occupies the same amount as vec4. Therefore, when designing a block, arrange the fields from largest to smallest and add padding explicitly. Instead of three floats, use vec4 with one empty channel — it will be more readable and faster."),
            code("GLSL ES 3.00", "safe block layout", `layout(std140) uniform Lights {
  vec4 uLightPosition[8];  // xyz + range
  vec4 uLightColor[8];     // rgb + intensity
  vec4 uLightParams;       // count, ambient, exposure, unused
};`),
            h("UBO functions"),
            api("WebGL2RenderingContext.getUniformBlockIndex()", "gl.getUniformBlockIndex(program, name) → GLuint", "Returns the index of the uniform block in the program. The name must match the declaration in the shader. INVALID_INDEX means the block does not exist or has been deleted. The index is local to the program — it is not a binding point.", []),
            api("WebGL2RenderingContext.uniformBlockBinding()", "gl.uniformBlockBinding(program, blockIndex, bindingPoint)", "Assigns a binding point to a program block. Multiple programs can use the same point, so one buffer supports different shaders. Binding point is a number in the range 0…MAX_UNIFORM_BUFFER_BINDINGS-1.", []),
            api("WebGL2RenderingContext.bindBufferBase()", "gl.bindBufferBase(gl.UNIFORM_BUFFER, index, buffer)", "Connects a buffer to a binding point. From this point on, draw calls using this point read data from the buffer. bindBufferRange allows you to additionally indicate offset and size — useful when many blocks share one large buffer.", []),
            api("WebGL2RenderingContext.getActiveUniformBlockParameter()", "gl.getActiveUniformBlockParameter(program, index, pname)", "Reads block information: UNIFORM_BLOCK_DATA_SIZE, UNIFORM_BLOCK_ACTIVE_UNIFORMS, UNIFORM_BLOCK_BINDING. It allows you to check the actual size after std140 padding. It is worth logging it in diagnostics.", []),
            note("UBO and classic uniforms", "Do not mix them unnecessarily. If you have one object and several matrices, classic uniforms are simpler. UBO wins on multiple draw calls with the same data set and on large tables."),
            warn("Don't assume that the block size equals the sum of the fields. std140 adds padding, and the driver can add its own alignment. Check UNIFORM_BLOCK_DATA_SIZE and allocate the buffer with headroom. Too small a buffer is a silent error."),
            exercise("Common block", "Off the platform, move the view-projection and lighting array to UBO. Draw multiple objects with different matrix models but the same Scene block. Change the light with one bufferSubData and check if all objects respond.", "The block is the correct size", "One update affects all objects", "There are no INVALID_OPERATION errors")
          ]),
          l("g10-02", "Array and 3D textures", 60, 70, "Layers instead of atlas, volumes and sampling without bleeding.", [
            lead("TEXTURE_2D_ARRAY is a stack of textures of the same size. TEXTURE_3D is volume. Both allow sampling of the third coordinate and eliminate atlas problems."),
            p("In the atlas you have to keep an eye on UV and padding. In an array texture, you select a layer with an integer index — the filter does not mix adjacent layers. This is perfect for terrain, lids, material variants and channels. Requires texStorage3D with a depth equal to the number of layers and a shader with sampler2DArray."),
            code("JavaScript", "allocation and upload of layers", `const layers = 4;
const size = 256;

const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, size, size, layers);

for (let layer = 0; layer < layers; layer++) {
  gl.texSubImage3D(
    gl.TEXTURE_2D_ARRAY,
    0,
    0, 0, layer,
    size, size, 1,
    gl.RGBA, gl.UNSIGNED_BYTE,
    images[layer]
  );
}

gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);`),
            code("GLSL ES 3.00", "sampling layer", `#version 300 es
precision highp float;

uniform sampler2DArray uLayers;

in vec3 vUvLayer;
out vec4 outColor;

void main() {
  outColor = texture(uLayers, vUvLayer);
}`),
            h("3D texture"),
            p("A 3D texture has three dimensions and is sampled by sampler3D. Works for volumes (smoke, clouds, CT scan), noise and data tables. Memory grows cubically — 256³ RGBA8 is 64 MB. Use smaller sizes and single-channel formats whenever possible."),
            code("GLSL ES 3.00", "volume density", `uniform sampler3D uVolume;
in vec3 vVolumeUv;
out vec4 outColor;

void main() {
  float density = texture(uVolume, vVolumeUv).r;
  outColor = vec4(vec3(density), density);
}`),
            h("Array and 3D texture functions"),
            api("WebGL2RenderingContext.texStorage3D()", "gl.texStorage3D(target, levels, internalFormat, width, height, depth)", "Allocates immutable storage for TEXTURE_3D or TEXTURE_2D_ARRAY. For array depth it is the number of layers, for 3D it is the number of sections. All layers have the same format and dimensions, simplifying management.", []),
            api("WebGL2RenderingContext.texSubImage3D()", "gl.texSubImage3D(target, level, x, y, z, w, h, d, format, type, pixels)", "Loads cuboid data into a 3D texture or array. For a single layer, set d = 1 and z = layer index. Remember UNPACK_ALIGNMENT and flipY.", []),
            api("texelFetch() — 3D/array", "texelFetch(sampler, ivec3 coord, int lod) → vec4", "Read exact texel from a 3D texture or array. For array coord.z ​​it's a layer. No filtering or normalization — perfect for data, masks and IDs.", []),
            api("textureSize() — array", "textureSize(sampler, level) → ivec3", "Returns the x, y dimensions and number of layers. It is useful in shaders that need to know the size of the data without additional uniforms. Not available in WebGL1.", []),
            note("Array and atlas", "Atlas is cheaper in terms of memory because it allows you to pack different sizes. Array is simpler and safer, but requires equal layer sizes. The choice depends on whether flexibility or predictability of filtering is more important."),
            warn("Do not use REPEAT in the third dimension of an array texture without understanding the consequences. The layers should not mix; for array set the layer filter to NEAREST or use an integer index. In practice, the shader selects the layer anyway, rather than interpolating it."),
            exercise("Array instead of atlas", "Off the platform, transfer the four textures from the atlas to TEXTURE_2D_ARRAY and draw four objects with different layers. Compare edge quality and uniform number.", "The layers do not mix", "The code is shorter than the atlas", "Filters are working properly")
          ])
          ]
        },
        {
          title: "GPU writes data",
          lessons: [
          l("g10-03", "Transform feedback", 70, 80, "Writing vertex shader output to a non-CPU buffer and particle.", [
            lead("Transform feedback allows you to write the vertex shader result back to the buffer. This is the easiest way to compute on GPU in WebGL2 without compute shaders."),
            p("Instead of rasterizing, the GPU runs a vertex shader for a given range and writes the selected varyings to a buffer. You enable RASTERIZER_DISCARD, bind the transform feedback buffer and call beginTransformFeedback, draw, endTransformFeedback. You can then use the buffer as a vertex source in the next pass or read it via getBufferSubData."),
            code("GLSL ES 3.00", "vertex shader updating particles", `#version 300 es

in vec3 aPosition;
in vec3 aVelocity;
in float aLife;

uniform float uDelta;

out vec3 vPosition;
out vec3 vVelocity;
out float vLife;

void main() {
  vVelocity = aVelocity + vec3(0.0, -9.81, 0.0) * uDelta;
  vPosition = aPosition + vVelocity * uDelta;
  vLife = aLife - uDelta;

  gl_Position = vec4(vPosition, 1.0);
  gl_PointSize = 2.0;
}`),
            code("JavaScript", "transform feedback course", `const tf = gl.createTransformFeedback();
gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf);

gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, positionBuffer);
gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, velocityBuffer);
gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 2, lifeBuffer);

gl.enable(gl.RASTERIZER_DISCARD);
gl.beginTransformFeedback(gl.POINTS);
gl.drawArrays(gl.POINTS, 0, particleCount);
gl.endTransformFeedback();
gl.disable(gl.RASTERIZER_DISCARD);

gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);`),
            h("Varyings and order"),
            p("Before linking, you must declare which outputs should go to the buffers: gl.transformFeedbackVaryings(program, [\"vPosition\", \"vVelocity\", \"vLife\"], gl.INTERLEAVED_ATTRIBS) or SEPARATE_ATTRIBS. The order in the array corresponds to the binding indexes. If you don't set it, transform feedback won't save anything."),
            code("JavaScript", "declaration of outputs before linking", `gl.transformFeedbackVaryings(
  program,
  ["vPosition", "vVelocity", "vLife"],
  gl.SEPARATE_ATTRIBS
);
gl.linkProgram(program);`),
            h("Transform feedback functions"),
            api("WebGL2RenderingContext.transformFeedbackVaryings()", "gl.transformFeedbackVaryings(program, varyings, bufferMode)", "Determines which outs from the vertex shader go to the buffers. Must be called before linkProgram. bufferMode is INTERLEAVED_ATTRIBS (all to one buffer) or SEPARATE_ATTRIBS (separate buffer for each output).", []),
            api("WebGL2RenderingContext.beginTransformFeedback()", "gl.beginTransformFeedback(primitiveMode)", "Starts recording. primitiveMode must be compatible with the draw call mode: POINTS, LINES or TRIANGLES. You cannot start during another transform feedback. Remember RASTERIZER_DISCARD if you don't want to draw.", []),
            api("WebGL2RenderingContext.bindBufferBase() — TF", "gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, index, buffer)", "Connects the buffer to the transform feedback slot. The number of slots depends on MAX_TRANSFORM_FEEDBACK_SEPARATE_ATTRIBS. The buffer must be large enough for all stored vertices; exceeding results in an error.", []),
            api("WebGL2RenderingContext.getBufferSubData()", "gl.getBufferSubData(target, srcByteOffset, dstBuffer)", "Reads data from the GPU buffer into an array on the CPU side. Useful for debugging transform feedback and reading results. Causes synchronization — don't call every frame in a hot loop.", []),
            note("Transform feedback and compute", "WebGL2 does not have compute shaders. Transform feedback is the closest equivalent to particle, skinning and simple simulations. It is limited to the vertex shader and has no random memory access, but it is sufficient in many cases."),
            warn("Do not read the buffer you are currently writing to in the same pass. Feedback is prohibited. Use two buffers and swap them (ping-pong) as in post-processing."),
            exercise("Particles on the GPU", "Off-platform, implement 1000 particles updated by transform feedback. Swap the input and output buffers after each frame. Check that the CPU is not updating the position and that the particles are reacting to gravity.", "Transform feedback records items", "The buffers are double-buffered", "The CPU doesn't calculate physics")
          ]),
          l("g10-04", "MRT, depth textures and blit", 70, 75, "Multiple color targets and copying between framebuffers.", [
            lead("WebGL2 allows you to write to several color textures in one pass. This is the foundation of deferred shading, G-buffer and effects that need normals and depth."),
            p("In the shader you declare several out vec4 with layout(location = N). Framebuffer attaches textures to COLOR_ATTACHMENT0…N, and drawBuffers indicates which textures are allowed to be written to. All attachments must be the same size. The number of targets is limited by MAX_DRAW_BUFFERS (minimum 4 in WebGL2)."),
            code("GLSL ES 3.00", "G-buffer: color, normal, position", `#version 300 es
precision highp float;

layout(location = 0) out vec4 gAlbedo;
layout(location = 1) out vec4 gNormal;
layout(location = 2) out vec4 gPosition;

in vec3 vWorldPosition;
in vec3 vNormal;
in vec2 vUv;

uniform sampler2D uAlbedo;

void main() {
  gAlbedo = texture(uAlbedo, vUv);
  gNormal = vec4(normalize(vNormal) * 0.5 + 0.5, 1.0);
  gPosition = vec4(vWorldPosition, 1.0);
}`),
            code("JavaScript", "framebuffer with three targets", `const fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

const targets = [albedoTexture, normalTexture, positionTexture];
targets.forEach((texture, i) => {
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0 + i,
    gl.TEXTURE_2D,
    texture,
    0
  );
});

gl.drawBuffers([
  gl.COLOR_ATTACHMENT0,
  gl.COLOR_ATTACHMENT1,
  gl.COLOR_ATTACHMENT2
]);

if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
  throw new Error("G-buffer incomplete");
}`),
            h("Reading and blit"),
            p("readPixels reads from the active framebuffer into an array. It is slow and forces synchronization. blitFramebuffer copies a rectangle between framebuffers, also with a resolution different from the source — useful for downsampling and copying depth. copyTexSubImage2D copies from framebuffer to texture without creating a new target."),
            code("JavaScript", "blit from offscreen target to screen", `gl.bindFramebuffer(gl.READ_FRAMEBUFFER, gBufferFbo);
gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);

gl.blitFramebuffer(
  0, 0, width, height,
  0, 0, canvas.width, canvas.height,
  gl.COLOR_BUFFER_BIT,
  gl.NEAREST
);

gl.bindFramebuffer(gl.FRAMEBUFFER, null);`),
            h("MRT and read functions"),
            api("WebGL2RenderingContext.drawBuffers()", "gl.drawBuffers([gl.COLOR_ATTACHMENT0, ...])", "Indicates which color attachments the shader goes to. By default only COLOR_ATTACHMENT0. If the shader has more outs and drawBuffers does not list them, writing to them is discarded. For a framebuffer without color, use [gl.NONE].", []),
            api("WebGL2RenderingContext.readPixels()", "gl.readPixels(x, y, width, height, format, type, pixels)", "Reads pixels from the current framebuffer into the array. Requires a valid READ_BUFFER. It's synchronous and slow — use for dumps, tests and previews, not per-frame logic.", []),
            api("WebGL2RenderingContext.blitFramebuffer()", "gl.blitFramebuffer(srcX0, srcY0, srcX1, srcY1, dstX0, dstY0, dstX1, dstY1, mask, filter)", "Copies a rectangle between framebuffers. mask is COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT, or STENCIL_BUFFER_BIT. filter NEAREST or LINEAR (LINEAR for color only). Requires complete framebuffers and compatible formats.", []),
            api("WebGL2RenderingContext.framebufferTextureLayer()", "gl.framebufferTextureLayer(target, attachment, texture, level, layer)", "Attaches a single array or 3D texture layer as an attachment. Allows you to render to the selected layer without copying. Useful in render target atlases and G-buffer arrays.", []),
            note("Deferred or forward", "G-buffer allows multiple lights to be illuminated in one screen pass, but uses a lot of memory and bandwidth. Forward+ with light clusters is sometimes better on mobile. The choice depends on the scenes, not on fashion."),
            warn("MRT requires consistent formats and sizes. If one texture is RGBA8 and another is RGBA16F, the framebuffer may be incomplete. Check the status and number of active targets before each run."),
            exercise("Mini G-buffer", "Outside the platform, build a framebuffer with albedo, normal and depth. Render the scene and then recreate the lighting from the G-buffer in a second pass. Check that the normals are correct and that the depth reproduces the position.", "Framebuffer has three complete purposes", "Lighting does not depend on the order of objects", "Depth is read correctly")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: WebGL2",
      questions: [
        {
          q: "How many bytes does vec3 occupy in the std140 block?",
          options: ["12", "8", "16", "4"],
          answer: 2,
          explain: "In std140, vec3 is aligned to 16 bytes and takes up the same amount as vec4. This is a common source of UBO sizing errors."
        },
        {
          q: "What does transformFeedbackVaryings do?",
          options: ["Changes varyings in fragment shader", "Selects vertex shader outputs written to buffers", "Creates a VAO", "Sets the viewport"],
          answer: 1,
          explain: "The function declares which outs from the vertex shader will go to transform feedback, and must be called before linking."
        },
        {
          q: "What is the advantage of TEXTURE_2D_ARRAY over atlas?",
          options: ["Less memory usage", "No bleeding between layers and simpler UV", "Works in WebGL1", "No shaders required"],
          answer: 1,
          explain: "Layers are separated so the filter does not mix adjacent images. Atlas still wins with size flexibility."
        },
        {
          q: "What is drawBuffers used for?",
          options: ["For drawing multiple meshes", "To indicate active color targets in MRT", "To change the program", "For copying textures"],
          answer: 1,
          explain: "drawBuffers specifies which COLOR_ATTACHMENT shader can write to in a given framebuffer."
        }
      ]
    }
  });
})();
