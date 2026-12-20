/* TRIAD — English course: Instancing and performance (pro) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "instancing",
    title: "Instancing and performance",
    subtitle: "Thousands of objects without a thousand draw calls: shared attributes, batching and culling.",
    level: "Advanced",
    hours: 4,
    palette: ["#0d9488","#7c3aed"],
    motif: "instancing",
    icon: "grid",
    description: "A course on scale. You will learn to draw multiple instances with one call, combine geometry in batches, discard objects outside frustum, and read vertex data from a texture.",
    outcomes: [
      "You configure the attributes per instance and use draw*Instance.",
      "You design batching based on material and mesh.",
      "You are implementing frustum culling on spheres."
    ],
    modules: [
        {
          title: "Multiple copies",
          lessons: [
          l("g8-01", "Instancing: one draw, thousands of objects", 60, 75, "vertexAttribDivisor, instance arrays, and a WebGL1 variant.", [
            lead("Instancing allows you to draw the same grid multiple times with one draw call, changing the data per instance. This is a basic technique for grass, forests, tiles and particles."),
            p("In WebGL2 you have drawArraysInstanced and drawElementsInstanced and vertexAttribDivisor. An attribute with a divisor of 1 changes once per instance, not once per vertex. A 4x4 matrix occupies four vec4 attributes — each with a divisor of 1. In WebGL1, these functions are available through the ANGLE_instanced_arrays extension and have the ANGLE suffix."),
            p("The instance does not have to be identical. You can pass model matrix, color, texture index and animation parameters. Be careful with the attribute limit: a 4×4 matrix uses four slots, so with MAX_VERTEX_ATTRIBS = 16 you won't be able to fit much extra data. In WebGL2, a better solution is UBO with an instance array or a data texture."),
            code("GLSL ES 3.00", "instance attributes", `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in mat4 aInstanceMatrix;
in vec4 aInstanceColor;

uniform mat4 uViewProjection;

out vec3 vNormal;
out vec4 vColor;

void main() {
  vec4 world = aInstanceMatrix * vec4(aPosition, 1.0);
  vNormal = mat3(aInstanceMatrix) * aNormal;
  vColor = aInstanceColor;
  gl_Position = uViewProjection * world;
}`),
            code("JavaScript", "matrix configuration per instance", `const instanceCount = 5000;
const matrices = new Float32Array(instanceCount * 16);
const colors = new Float32Array(instanceCount * 4);

// ... fill in the matrices and colors

const matrixBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, matrixBuffer);
gl.bufferData(gl.ARRAY_BUFFER, matrices, gl.STATIC_DRAW);

const baseLoc = gl.getAttribLocation(program, "aInstanceMatrix");
for (let i = 0; i < 4; i++) {
  gl.enableVertexAttribArray(baseLoc + i);
  gl.vertexAttribPointer(
    baseLoc + i, 4, gl.FLOAT, false, 64, i * 16
  );
  gl.vertexAttribDivisor(baseLoc + i, 1);
}

gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, instanceCount);`),
            h("WebGL1 variant"),
            code("JavaScript", "instancing by extension", `const inst = gl.getExtension("ANGLE_instanced_arrays");
if (!inst) throw new Error("No ANGLE_instanced_arrays");

inst.vertexAttribDivisorANGLE(location, 1);
inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 36, count);
inst.drawElementsInstancedANGLE(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0, count);`),
            h("Instance functions"),
            api("WebGL2RenderingContext.drawArraysInstanced()", "gl.drawArraysInstanced(mode, first, count, instanceCount)", "Draws the vertex count for the instanceCount instance. Each instance can have different attributes with a divisor. It's one command, so the CPU cost doesn't increase linearly with the number of objects — GPU work and fill rate do increase.", []),
            api("WebGL2RenderingContext.vertexAttribDivisor()", "gl.vertexAttribDivisor(index, divisor)", "Sets how many instances the attribute changes. 0 — per vertex, 1 — per instance, 2 — every two instances. The divisor is stored in VAO. After use, set it back to 0 if the same VAO is to be used for regular drawing.", []),
            api("WebGLRenderingContext.drawElementsInstanced()", "gl.drawElementsInstanced(mode, count, type, offset, instanceCount)", "Indexed instanced variant. In WebGL1 available via ANGLE_instanced_arrays with the ANGLE suffix. The indexes are common to all instances, so the geometry must be identical.", []),
            api("ANGLE_instanced_arrays", "gl.getExtension(\"ANGLE_instanced_arrays\")", "WebGL1 extension adding instancing. It is widely supported, but still check for null. In WebGL2 it is not needed — functions are in the core and have no suffix.", []),
            note("Instancing doesn't always win", "If objects have different meshes or materials, instancing will not help. With a very small number of instances, the setup overhead may outweigh the gain. Measure your draw calls and GPU time before you call it a bottleneck."),
            warn("Instance attributes must be enabled and have a divisor set before the draw call. If you forget, all instances will get the first vertex data or a zero vector — the image will look like one object or disappear."),
            exercise("Instance Forest", "Outside the platform, draw 2000 straight tree trunks and crowns with one draw call. Pass the matrix and color per instance, then check the number of draw calls and GPU time in the profiler.", "The number of draw calls does not increase with instances", "Each tree has a different position and color", "Divisors are stored in VAO")
          ]),
          l("g8-02", "Batching and sorting materials", 60, 70, "Geometry Combining, State Grouping, and Viability Frontiers.", [
            lead("Batching is replacing many small draw calls with several larger ones. It is not about drawing \"everything at once\", but about grouping what divides the state."),
            p("The driver processes each draw call anyway, and JavaScript has the cost of preparing uniforms and bindings. Batching static geometry involves copying it to one VBO and indexes with offsets. Instancing or dynamic buffers are better for moving objects. Grouping by program, material and textures is key — changing textures is often the most expensive part of the state."),
            code("JavaScript", "simple combining of meshes into one batch", `function mergeMeshes(meshes) {
  let vertexCount = 0;
  let indexCount = 0;

  meshes.forEach((m) => {
    vertexCount += m.vertices.length;
    indexCount += m.indices.length;
  });

  const vertices = new Float32Array(vertexCount);
  const indices = new Uint32Array(indexCount);
  let vo = 0;
  let io = 0;
  let vertexOffset = 0;

  meshes.forEach((m) => {
    vertices.set(m.vertices, vo);
    for (let i = 0; i < m.indices.length; i++) {
      indices[io++] = m.indices[i] + vertexOffset;
    }
    vo += m.vertices.length;
    vertexOffset += m.vertices.length / m.strideFloats;
  });

  return { vertices, indices };
}`),
            h("Grouping by state"),
            p("A good renderer builds a list of draw calls and sorts it by key: program → textures → VAO → state. It then merges adjacent calls if possible. This is not micromanagement — with thousands of objects, every program and texture change is a potential synchronization."),
            table(
              ["Grouping level", "Profit", "Cost"],
              [
              ["Static geometry", "Big", "Lack of flexibility, greater VBO."],
              ["Instancing", "Big", "Requires an identical mesh."],
              ["Sorting by material", "Medium", "Sorting cost per CPU."],
              ["UBO with transformations", "Medium", "Requires WebGL2 and std140 layout."],
              ["Merge everything", "Apparent", "Loss of culling and elasticity."]
              ]
            ),
            h("Batching functions"),
            api("WebGLRenderingContext.bufferData() — large batches", "gl.bufferData(gl.ARRAY_BUFFER, mergedVertices, gl.STATIC_DRAW)", "Uploading combined geometry is one upload. Remember the memory limit and the fact that one large VBO makes frustum culling difficult — you lose the ability to discard the invisible part. Divide the batch into spatial pieces.", []),
            api("WebGL2RenderingContext.drawElements() — offset", "gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, byteOffset)", "Allows you to draw a fragment of the common index buffer. This allows you to keep multiple meshes in one VBO and call them separately while maintaining culling. The offset is in bytes.", []),
            api("WebGL2RenderingContext.uniformBlockBinding()", "gl.uniformBlockBinding(program, blockIndex, bindingPoint)", "Binds a uniform block to a binding point. UBO allows you to update data common to many draw calls with one bufferSubData, instead of hundreds of uniform* — a big gain when batching.", []),
            note("Batching and transparency", "Combining transparent objects into one batch makes sorting more difficult. Most often, opaque ones are batched, and transparent ones are sorted per object. Not everything can be connected without losing correctness."),
            warn("Do not combine geometry with different materials into one draw call if the shader does not support multiple textures. The benefit of fewer draw calls will disappear when the shader starts doing heavy branching and sampling unused textures."),
            exercise("How many draw calls?", "Generate 500 identical cubes outside the platform. First, draw them separately, then by instancing, and finally combine them into one static batch. Measure the number of draw calls and frame time in three variants.", "You can time draw calls", "You understand when batch loses culling", "Instancing wins for an identical mesh")
          ])
          ]
        },
        {
          title: "Discard and data",
          lessons: [
          l("g8-03", "Frustum culling on spheres", 65, 70, "Extracting planes from the matrix and quick visibility test.", [
            lead("There is no point in sending objects to the GPU that the camera cannot see. Frustum culling does this on the CPU before draw calls are made."),
            p("Frustum is a shape of vision: six planes (left, right, bottom, top, near, far). Planes can be drawn from the view-projection matrix. For each object, you count the surrounding sphere and check whether it lies on the invisible side of any plane. If so, you reject it. The test is cheap and conservative: it can leave an object that is not visible anyway, but it cannot reject a visible one."),
            code("JavaScript", "planes from view-projection matrix (column-major)", `function extractPlanes(m, out) {
  // m: Float32Array(16), column-major
  const p = out || [];

  // left, right, bottom, top, near, far
  p[0] = [m[3] + m[0], m[7] + m[4], m[11] + m[8], m[15] + m[12]];
  p[1] = [m[3] - m[0], m[7] - m[4], m[11] - m[8], m[15] - m[12]];
  p[2] = [m[3] + m[1], m[7] + m[5], m[11] + m[9], m[15] + m[13]];
  p[3] = [m[3] - m[1], m[7] - m[5], m[11] - m[9], m[15] - m[13]];
  p[4] = [m[3] + m[2], m[7] + m[6], m[11] + m[10], m[15] + m[14]];
  p[5] = [m[3] - m[2], m[7] - m[6], m[11] - m[10], m[15] - m[14]];

  for (let i = 0; i < 6; i++) {
    const len = Math.hypot(p[i][0], p[i][1], p[i][2]);
    p[i][0] /= len; p[i][1] /= len; p[i][2] /= len; p[i][3] /= len;
  }

  return p;
}

function sphereVisible(planes, center, radius) {
  for (let i = 0; i < 6; i++) {
    const pl = planes[i];
    const dist = pl[0] * center[0] + pl[1] * center[1] + pl[2] * center[2] + pl[3];
    if (dist < -radius) return false;
  }
  return true;
}`),
            h("Cost and pitfalls"),
            p("The sphere test is cheap, but with tens of thousands of objects, every operation counts. Use hierarchy: first discard entire groups (e.g. terrain tiles), then single objects. The spheres should be well-aligned — too large a sphere will not reject anything, too small will cause objects to disappear at the edge of the screen."),
            h("Culling functions"),
            api("frustum planes", "plane = [a, b, c, d]", "A plane of the form ax + by + cz + d = 0. A positive value indicates the direction the normal points. Frustum lies on the positive side of each plane, so the center of the sphere on the negative side with a distance greater than the radius is out of view.", []),
            api("WebGL2RenderingContext.drawElementsInstanced() — with culling", "gl.drawElementsInstanced(..., visibleCount)", "Culling on CPU usually builds a list of visible instances and draws only a subset of them. There is no indirect draw in WebGL2, so you can't filter out instances on the GPU without transform feedback or an intermediate texture.", []),
            api("mat4.multiply() — viewProjection", "mat4.multiply(out, projection, view)", "You count frustum from the view-projection matrix, not from the projection itself. The multiplication order must be projection * view. When you change cameras or projections, recalculate the planes — don't do this every frame if the camera isn't moving.", []),
            note("Culling is not just frustum", "Occlusion, distance culling and LOD also reduce work. Frustum is the simplest and most predictable. Start with it, measure it, and only then add more complex techniques."),
            warn("Don't reject objects based on center without radius. An object whose center is off-screen may still have parts visible. The surrounding sphere must encompass all geometry, including animation and skinning."),
            exercise("Count visible", "Outside the platform, build a stage with 1000 spheres and an orbit camera. Implement frustum culling and display the number of visible objects. Check if the number changes smoothly when you rotate the camera and there are no \"flickers\" at the edges.", "Planes are normalized", "The sphere on the edge does not disappear", "The number of draw calls is decreasing")
          ]),
          l("g8-04", "Vertex pulling and data layouts", 65, 70, "When to read vertices from a texture and how to arrange data for the GPU.", [
            lead("Vertex pulling is reading vertex data from a texture using texelFetch, instead of classic attributes. It gives you flexibility, but shifts the cost to the shader."),
            p("In WebGL2 you can store positions, normals and UVs in a texture (e.g. RGBA32F) and retrieve them by index. This is useful when data is generated on the GPU, when you need a custom layout, or when you want to bypass the attribute limit. However, the classic VBO pipeline is usually faster because the hardware has dedicated vertex retrieval paths."),
            code("GLSL ES 3.00", "vertex pulling from texture data", `#version 300 es
precision highp float;

uniform sampler2D uVertexData; // RGBA32F: position.xyz + pad
uniform int uVertexWidth;

in float aVertexId;

void main() {
  int id = int(aVertexId);
  ivec2 coord = ivec2(id % uVertexWidth, id / uVertexWidth);
  vec3 position = texelFetch(uVertexData, coord, 0).xyz;
  gl_Position = vec4(position, 1.0);
}`),
            h("Interleaved or separate"),
            table(
              ["Layout", "Advantages", "Disadvantages"],
              [
              ["Interleaved", "One cache fetch, fewer buffers", "Changing one attribute requires rewriting the entire vertex."],
              ["Separate (SoA)", "Independent updates, good for compute", "More bindings and streams."],
              ["Packed", "Less memory traffic", "Unpacking cost in shader, alignment."],
              ["Vertex pulling", "Flexibility, GPU data", "No dedicated track, more instructions."]
              ]
            ),
            p("Regardless of the layout, take care of alignment and vertex size. The GPU likes data aligned to 4 bytes, and for large structures, 16. Avoid vertex sizes that are not multiples of 4, as the driver may add padding you didn't expect."),
            h("Download Features"),
            api("texelFetch()", "texelFetch(sampler, ivec2 coord, int lod) → vec4", "Reads exact texel without filtering and normalization. In the vertex shader, WebGL2 is available for 2D textures. The integer coordinates must be within the texture size — outside the range the result is undefined.", []),
            api("WebGL2RenderingContext.texStorage2D() — RGBA32F", "gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height)", "Creates a float texture for given vertices. Requires EXT_color_buffer_float only for rendering, not for sampling. Remember the NEAREST filter — data should not be interpolated.", []),
            api("gl_VertexID", "gl_VertexID (GLSL ES 3.00)", "Built-in vertex identifier in draw call. In WebGL2, available in the vertex shader, which allows you to omit the index attribute when vertex pulling. Does not take into account base vertex in drawElements — be careful with offsets.", []),
            api("WebGL2RenderingContext.drawArrays() — without attributes", "gl.drawArrays(gl.TRIANGLES, 0, vertexCount)", "Vertex pulling still requires a draw call. Draw call does not need position attributes enabled if the shader is drawing data from a texture. This sometimes helps simplify the VAO, but does not eliminate the overhead of the draw call.", []),
            note("Don't blindly optimize", "Vertex pulling is fashionable, but in a typical renderer it loses to VBO. Reach for it when you have a specific reason: GPU-generated data, Morph targets, custom indexing, or attribute limit."),
            warn("The data texture must have a NEAREST filter and an appropriate format. A linear filter will destroy values ​​and a normalized format (UNORM) will reduce precision. Use float for positions and integer for indexes."),
            exercise("Two layouts", "Outside the platform, prepare the same grid in an interleaved and separate arrangement. Measure upload time and number of bindBuffer calls while drawing. Then implement vertex pulling for the position and compare the frame time.", "Both layouts produce the same image", "Can you indicate the cost of bindings?", "Vertex pulling does not spoil precision")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: instancing and performance",
      questions: [
        {
          q: "What does vertexAttribDivisor(index, 1) do?",
          options: ["Repeats an attribute every vertex", "Changes an attribute once per instance", "Disables the attribute", "Sets the texture filter"],
          answer: 1,
          explain: "A divisor of 1 means that the next attribute value is retrieved for each instance, not for each vertex."
        },
        {
          q: "When is instancing best?",
          options: ["When each object has a different mesh", "When multiple objects share the same mesh", "When the scene has one object", "When not using shaders"],
          answer: 1,
          explain: "Instancing draws the same geometry multiple times. Different grids require separate draw calls or batching."
        },
        {
          q: "How does the sphere test work in frustum culling?",
          options: ["Only checks the middle", "Discards when the center is further than the radius on the invisible side of the plane", "Counts all vertices", "Uses the depth buffer"],
          answer: 1,
          explain: "For each plane, it calculates the center distance and compares it with the radius. If the entire sphere is outside, the object is invisible."
        },
        {
          q: "Why isn't vertex pulling always faster?",
          options: ["Because WebGL doesn't support it", "Because it bypasses the dedicated vertex fetch path", "Because it requires more textures", "Because it doesn't work with indexes"],
          answer: 1,
          explain: "Classic attributes have hardware support. Vertex pulling moves the download to the shader and adds instructions."
        }
      ]
    }
  });
})();
