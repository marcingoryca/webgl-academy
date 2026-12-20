/* TRIAD — English course: Buffers and attributes (core) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "bufory",
    title: "Buffers and attributes",
    subtitle: "How JavaScript data gets into the vertex shader — VBO, VAO, layout and indexes.",
    level: "Basics",
    hours: 3,
    palette: ["#0f766e","#38bdf8"],
    motif: "buffer",
    icon: "layers",
    description: "Buffers are GPU memory, and attributes are how it is read. The course explains the difference between VBO and VAO, teaches how to design an interleaved layout, and shows when indexes halve traffic.",
    outcomes: [
      "You create and update buffers without memory leaks.",
      "You design the vertex layout and understand stride and offset.",
      "You are using VAO and drawElements consciously, with the correct index type."
    ],
    modules: [
        {
          title: "Vertex memory",
          lessons: [
          l("g2-01", "VBO: vertex data buffer", 55, 60, "createBuffer, bufferData, usage and updates without reallocation.", [
            lead("Vertex Buffer Object is a raw piece of GPU memory. It knows no types, attributes, or semantics — it's just an array of bytes that you describe as you draw."),
            p("You create a buffer using createBuffer and then bind it to the target. Target says what the buffer will be used for: ARRAY_BUFFER for vertex data, ELEMENT_ARRAY_BUFFER for indexes, and in WebGL2 also COPY_READ_BUFFER, PIXEL_PACK_BUFFER or UNIFORM_BUFFER. One buffer can only be bound to one purpose at a time."),
            p("bufferData allocates memory and optionally copies data. The size in bytes results from the size of the typed array: Float32Array with 6 elements is 24 bytes. Once called, you can read the size via getBufferParameter. If you later change the data, bufferSubData replaces the fragment without reallocation — as long as the new data fits the existing size."),
            code("JavaScript", "interleaved VBO: position and color in one buffer", `// x, y, r, g, b — 5 floats per vertex = 20 bytes
const data = new Float32Array([
  -0.7, -0.6,  1.0, 0.25, 0.2,
   0.7, -0.6,  0.2, 0.9, 0.5,
   0.0,  0.7,  0.2, 0.5, 1.0
]);

const vbo = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

// later fragment update — without resizing
const offsetBytes = 5 * 4; // second vertex
gl.bufferSubData(gl.ARRAY_BUFFER, offsetBytes, new Float32Array([0.6, -0.6, 1.0, 0.8, 0.1]));`),
            h("STATIC, DYNAMIC or STREAM"),
            table(
              ["Usage", "When to use", "What the driver does"],
              [
              ["STATIC_DRAW", "A grid that does not change", "Optimizes for one-time upload and frequent reading."],
              ["DYNAMIC_DRAW", "Data changed every frame or every few frames", "Prefers memory available to the CPU, may use shadow copy."],
              ["STREAM_DRAW", "One-time data, often overwritten", "Streaming tip; in practice it is rarely needed."]
              ]
            ),
            p("Usage is just a guideline. The driver can ignore it and the actual cost depends on the access pattern. Updating the entire buffer every frame via bufferSubData can be slower than double buffering and binding swapping. Measure before you say \"DYNAMIC is fast.\""),
            h("Buffer functions"),
            api("WebGLRenderingContext.createBuffer()", "gl.createBuffer() → WebGLBuffer", "Creates a new buffer object and returns its handle. It doesn't allocate memory yet — only bufferData does. The buffer must be deleted via deleteBuffer when it is no longer needed; Deleting an object does not free memory immediately if the GPU is still using it.", []),
            api("WebGLRenderingContext.bindBuffer()", "gl.bindBuffer(target, buffer)", "Binds a buffer to a target in the current context. For ARRAY_BUFFER binding is part of the global state and is saved in VAO together with pointers. For ELEMENT_ARRAY_BUFFER binding is saved in VAO, which is a common source of errors when switching meshes. null detaches the buffer.", []),
            api("WebGLRenderingContext.bufferData()", "gl.bufferData(target, sizeOrData, usage)", "Allocates memory of the size specified in the array or number of bytes and copies the data. Re-invoking the same buffer reallocates storage and invalidates previous content — not a cheap upgrade. Use bufferSubData to replace a fragment.", []),
            api("WebGLRenderingContext.bufferSubData()", "gl.bufferSubData(target, offset, data)", "Copies data to an existing buffer from the given offset in bytes. Does not change the buffer size; exceeding the range ends in INVALID_VALUE. This is a good tool for animating positions, updating the instance matrix or replacing one vertex.", []),
            api("WebGLRenderingContext.getBufferParameter()", "gl.getBufferParameter(target, pname)", "Reads the parameter of the bound buffer, e.g. BUFFER_SIZE in bytes or BUFFER_USAGE. It is useful for diagnostics and dynamic allocations, but may force synchronization in the frame loop.", []),
            note("Buffers are not typed", "GPU sees bytes. It's vertexAttribPointer that decides whether to read float, and getBufferParameter doesn't know the \"type\" of the data. You can keep positions, colors and indexes in one buffer, but it rarely makes sense — different access patterns and alignment."),
            warn("Deleting a buffer referenced by VAO is not an automatic error. If VAO still points to the deleted buffer, the draw call may draw garbage or report INVALID_OPERATION. Delete resources in the reverse order of creation."),
            exercise("Vertex update", "Off the platform, build a triangle with interleaved VBO, then animate one vertex via bufferSubData every frame. Compare the smoothness with the version that calls bufferData with a new array every frame.", "The layout has the correct stride of 20 B", "bufferSubData does not change the buffer size", "You understand the cost difference between reallocation and substitution")
          ]),
          l("g2-02", "VAO: saved attribute layout", 50, 60, "Why attribute configuration is state and how to encapsulate it in an object.", [
            lead("Without VAO, each draw call requires rebinding buffers, enabling attributes and setting pointers. VAO packages all this configuration into one object."),
            p("In WebGL1, attribute configuration is global. When drawing two meshes with different layouts, you need to switch the buffer and call vertexAttribPointer before each draw call. VAO (Vertex Array Object) saves the complete set: which attributes are enabled, what buffers and offsets they describe, as well as the ELEMENT_ARRAY_BUFFER binding. Back in VAO, all you need is bindVertexArray."),
            p("WebGL2 has VAO in the core: createVertexArray, bindVertexArray, deleteVertexArray. WebGL1 requires the OES_vertex_array_object extension and functions with the OES suffix. In both cases, the semantics are the same, and the default VAO (null) always exists and cannot be removed."),
            code("JavaScript", "mesh as VAO + VBO + number of indexes", `function createMesh(gl, vertices, indices) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  // layout: position vec3, normal vec3, uv vec2 = 8 floats
  const stride = 8 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);

  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  return { vao, vbo, ibo, count: indices.length };
}

function drawMesh(gl, mesh) {
  gl.bindVertexArray(mesh.vao);
  gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  gl.bindVertexArray(null);
}`),
            h("What exactly does VAO record?"),
            list(
              "Enabled and disabled attributes along with their type, size, stride, offset and normalization.",
              "Binding ARRAY_BUFFER at the time of calling vertexAttribPointer — not later.",
              "Binding ELEMENT_ARRAY_BUFFER, i.e. the index buffer used by drawElements.",
              "The instantiation divider (vertexAttribDivisor), if set."
            ),
            h("VAO functions"),
            api("WebGL2RenderingContext.createVertexArray()", "gl.createVertexArray() → WebGLVertexArrayObject", "Creates a new VAO object. The object itself is empty — configuration appears when the bound VAO is active during enableVertexAttribArray, vertexAttribPointer and bindBuffer(ELEMENT_ARRAY_BUFFER). In WebGL1 the equivalent is ext.createVertexArrayOES().", []),
            api("WebGL2RenderingContext.bindVertexArray()", "gl.bindVertexArray(vao | null)", "Sets the active VAO. All attribute operations and ELEMENT_ARRAY_BUFFER go to it. null restores the default VAO. VAO binding does not change the active program or uniforms — they are separate parts of the state.", []),
            api("WebGL2RenderingContext.deleteVertexArray()", "gl.deleteVertexArray(vao)", "Deletes a VAO object. It does not automatically remove buffers referenced by VAO — these are separate resources. Once removed, the handle becomes obsolete; further use may result in INVALID_OPERATION.", []),
            api("OES_vertex_array_object", "const ext = gl.getExtension(\"OES_vertex_array_object\")", "WebGL1 extension adding createVertexArrayOES, bindVertexArrayOES, deleteVertexArrayOES and isVertexArrayOES. If it is missing, you must configure the attributes manually before each draw call or use your own cache layer.", []),
            note("VAO does not include a program or uniforms", "Program, uniforms, textures and test states are outside VAO. VAO only describes vertex input. This is a common misunderstanding when designing mesh abstractions."),
            warn("Don't leave a random VAO bound while you create another one. If you forget bindVertexArray(null), the next grid configuration will be added to the previous VAO and you will see chaos in draw calls."),
            exercise("Two grids, two VAOs", "Outside the platform, build two triangles with different layouts (one with color, the other with UV) and draw them alternately in one frame. Make sure you only switch VAO and program, without re-setting the pointers.", "Each mesh has its own VAO", "Draw calls do not mix layouts", "When you remove the mesh, you also free the buffers")
          ])
          ]
        },
        {
          title: "Data addressing",
          lessons: [
          l("g2-03", "vertexAttribPointer: stride, offset and types", 60, 65, "How the GPU reads a single attribute and where alignment errors occur.", [
            lead("vertexAttribPointer is the contract between the bytes in the buffer and the vector in the shader. One error in stride or offset produces shifted, jagged, or random vertices."),
            p("The signature has six arguments: attribute index, number of components (1-4), data type, normalization flag, stride in bytes, and offset in bytes. GPU for vertex n reads from address base + offset + n × stride. If attributes are interleaved, stride is shared and is the size of the entire vertex."),
            code("JavaScript", "two systems: interleaved and separate buffers", `// INTERLEAVED: position(3f) + uv(2f) = 20 B
const stride = 20;
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
gl.vertexAttribPointer(uvLoc,  2, gl.FLOAT, false, stride, 12);

// SEPARATE: separate position buffer and separate UV
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 12, 0);

gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 8, 0);`),
            h("Stride and offset in practice"),
            table(
              ["Situation", "stride", "offset"],
              [
              ["Vec3 items only", "12", "0"],
              ["Position vec3 + UV vec2", "20", "0 and 12"],
              ["Position vec3 + normal vec3 + UV vec2", "32", "0, 12, 24"],
              ["Color as 4 bytes unsigned normalized", "—", "at end of vertex, size 4, type UNSIGNED_BYTE, normalized true"]
              ]
            ),
            p("Stride 0 has a special meaning: it means \"tightly packed\", i.e. the size resulting from size and type. This is convenient, but it won't work for interleaving. Always count in bytes, not array elements — Float32Array is 4 bytes per element."),
            h("Normalization and integers"),
            p("For UNSIGNED_BYTE, BYTE, SHORT and UNSIGNED_SHORT types, the normalized flag tells whether the GPU should scale the value to the range 0-1 or -1-1. Without it, the shader gets raw integers cast to float. In WebGL2 there is vertexAttribIPointer which passes an integer without converting to the ivec/uvec attribute — useful for IDs, bone indexes and masks."),
            code("GLSL ES 3.00", "integer attributes require in and flat", `#version 300 es
in vec3 aPosition;
in vec4 aColor;       // normalized UNSIGNED_BYTE -> vec4 0..1
in uvec2 aMaterialId; // vertexAttribIPointer + flat
flat out uvec2 vMaterialId;

void main() {
  vMaterialId = aMaterialId;
  gl_Position = vec4(aPosition, 1.0);
}`),
            h("Functions and their role"),
            api("WebGLRenderingContext.vertexAttribPointer()", "gl.vertexAttribPointer(index, size, type, normalized, stride, offset)", "Defines the reading of the attribute from the currently bound ARRAY_BUFFER. size specifies the number of components (1-4), type must be compatible with the data (FLOAT, UNSIGNED_BYTE, SHORT, etc.), normalized enables scaling of integral types, stride is the spacing between vertices, offset is the beginning of the attribute. The configuration is saved in the active VAO.", []),
            api("WebGLRenderingContext.enableVertexAttribArray()", "gl.enableVertexAttribArray(index)", "Enables the attribute at the given index. Without this, the draw call will ignore the data even if the pointer is set. The index must be within the MAX_VERTEX_ATTRIBS limit (minimum 16 in WebGL1, 16 in WebGL2). Disabling the attribute allows the shader to use the constant value set by vertexAttrib*.", []),
            api("WebGL2RenderingContext.vertexAttribIPointer()", "gl.vertexAttribIPointer(index, size, type, stride, offset)", "Variant for integer data. It does not convert to float and does not accept the normalized flag; shader must declare the attribute as int, ivec, uint or uvec. Using plain vertexAttribPointer with an integer type gives a conversion that is often not what you want.", []),
            api("WebGL2RenderingContext.vertexAttribDivisor()", "gl.vertexAttribDivisor(index, divisor)", "Specifies how many instances the attribute changes. 0 means a regular per-vertex attribute; 1 — One value per instance. Only works with drawArraysInstanced and drawElementsInstanced. The divider is stored in VAO, so remember to reset it to zero when using it again.", []),
            tip("Count offset by offsetof", "In C/C++ code, use offsetof(struct, field). In JavaScript, build the layout once and output the offsets from the field list, instead of entering 12, 24, 36 manually. One magic number error costs hours of debugging."),
            warn("Alignment is sometimes required. Some drivers require the offset to be a multiple of the type size (e.g. 4 bytes for float). Keeping fields in order of increasing size and padding to 4B is safe and improves memory efficiency."),
            exercise("Clear layout", "Outside the platform, define a cube with position, normal and UV in one interleaved VBO. Instead of counting offsets manually, build an array of fields and generate the attribute configuration in a loop. Check if the shader sees the correct values.", "Stride corresponds to the sum of the fields", "Offsets are counted in bytes", "Changing the order of fields does not break drawing")
          ]),
          l("g2-04", "Indexes and drawElements", 55, 60, "Shared vertices, index types, and primitive modes.", [
            lead("The mesh rarely consists of unconnected triangles. Indexes allow you to describe shared vertices once and refer to them with numbers, saving memory and bandwidth."),
            p("drawElements reads the indexes from ELEMENT_ARRAY_BUFFER and for each of them retrieves a vertex from the active attribute buffers. The number of vertex shader calls depends on the unique vertices in the cache, not the number of indexes — so the order of the indexes matters to performance. The GPU has a small vertex cache and works best when indexes refer to recently used data."),
            code("JavaScript", "indexed square and drawElements", `const vertices = new Float32Array([
  -0.5, -0.5,   0.0, 0.0,
   0.5, -0.5,   1.0, 0.0,
   0.5,  0.5,   1.0, 1.0,
  -0.5,  0.5,   0.0, 1.0
]);

const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);`),
            h("Index types"),
            table(
              ["Type", "Range", "When"],
              [
              ["UNSIGNED_BYTE", "0–255", "Small grids, e.g. single UI tiles."],
              ["UNSIGNED_SHORT", "0–65535", "Standard for most meshes. Good memory compromise."],
              ["UNSIGNED_INT", "0–4 billion", "WebGL2 only; requires OES_element_index_uint extension in WebGL1."]
              ]
            ),
            p("Index size affects memory and bandwidth. For 10,000 vertices, UNSIGNED_SHORT is enough and takes half as much as UNSIGNED_INT. Don't go for 32 bits \"to spare\" — first check that the mesh really exceeds 65,535 vertices."),
            h("Sequence and winding"),
            p("The winding direction of the triangle (clockwise / counter-clockwise) determines whether it is front or rear. By default, WebGL considers CCW to be front and cullFace may reject back. Misaligned indexes cause half of the grid to disappear when culling is enabled — this is not a buffer error, but an ordering error."),
            code("JavaScript", "WebGL2: index range and restart", `// draw only part of the index buffer
gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 24);

// WebGL2: constant primitive restart breaks the strip without additional index
gl.enable(gl.PRIMITIVE_RESTART_FIXED_INDEX);
gl.drawElements(gl.TRIANGLE_STRIP, count, gl.UNSIGNED_SHORT, 0);
gl.disable(gl.PRIMITIVE_RESTART_FIXED_INDEX);`),
            h("Indexed drawing functions"),
            api("WebGLRenderingContext.drawElements()", "gl.drawElements(mode, count, type, offset)", "Draws the index count from the currently bound ELEMENT_ARRAY_BUFFER. offset is in bytes, not indices — for Uint16Array the third index has offset 6. type must match the type of the index array. The mode and number of vertices must match the topology.", []),
            api("WebGL2RenderingContext.drawRangeElements()", "gl.drawRangeElements(mode, start, end, count, type, offset)", "Draws a subset of the indexes and passes the start-end range to the driver, which allows it to limit validation and cache. In practice, it is useful for large shared buffers and for drawing parts of the grid.", []),
            api("WebGLRenderingContext.bindBuffer() — ELEMENT_ARRAY_BUFFER", "gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)", "Binds the index buffer. Unlike ARRAY_BUFFER, this binding is part of the VAO, so changing the VAO restores the correct index buffer. Don't leave it set \"global\" — this is an illusion that disappears the first time you bindVertexArray.", []),
            api("OES_element_index_uint", "gl.getExtension(\"OES_element_index_uint\")", "In WebGL1, enables UNSIGNED_INT in drawElements and index buffers. Without extension, 32-bit indexes are discarded. In WebGL2 they are available without extension, but it is still worth checking the memory limit.", []),
            note("Indexes and vertex shader", "The number of vertex shader calls does not have to equal the number of indexes. The driver caches the transformed vertices, so sharing them between triangles actually reduces work. This is the main reason why indexed grids are the standard."),
            warn("The offset in drawElements is in bytes. Specifying 3 instead of 6 for the third Uint16 index will give an index-and-a-half offset and random triangles. Always multiply by type size."),
            exercise("Compare meshes", "Outside the platform, generate a cube mesh in two versions: without indexes (36 vertices) and with indexes (8 vertices, 36 indexes). Compare the memory usage and number of vertex shader calls in the browser profiler.", "Both versions look identical", "The indexed version has 8 unique vertices", "You understand why the offset is in bytes")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: Buffers and Attributes",
      questions: [
        {
          q: "What does bufferSubData do differently from bufferData?",
          options: ["Reallocates the entire buffer", "Replaces a portion of an existing buffer without changing its size", "Creates a new VAO", "Compiles the shader"],
          answer: 1,
          explain: "bufferSubData copies data at offset to existing storage. bufferData allocates new storage and invalidates previous contents."
        },
        {
          q: "Which item is NOT saved in VAO?",
          options: ["Attributes enabled", "Stride and offset attributes", "Binding ELEMENT_ARRAY_BUFFER", "Active program"],
          answer: 3,
          explain: "VAO describes vertex input. Program, uniforms and textures are separate parts of the state."
        },
        {
          q: "For interleaved data position vec3 + uv vec2, what is the stride?",
          options: ["8 bytes", "12 bytes", "20 bytes", "32 bytes"],
          answer: 2,
          explain: "3 position floats plus 2 UV floats equals 5 floats, or 20 bytes per vertex."
        },
        {
          q: "Why is the offset in drawElements given in bytes?",
          options: ["Because WebGL doesn't know index types", "Because the offset concerns the address in the buffer, not the index number", "Because indexes are always 32-bit", "This is a specification error"],
          answer: 1,
          explain: "drawElements operates on a byte offset to the buffer. For Uint16Array, the third index starts at offset 6."
        }
      ]
    }
  });
})();
