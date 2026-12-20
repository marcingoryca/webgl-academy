/* ============================================================
   TRIAD — English data: paths, achievements, glossary, reference categories
   Loaded after data.js and before i18n.js.
   ============================================================ */
window.WEBGL_DATA = window.WEBGL_DATA || {};

window.WEBGL_DATA.enPaths = [
  {
    "id": "core",
    "label": "Track 01",
    "title": "WebGL — foundations",
    "accent": "teal",
    "description": "From the first context on canvas to lights and textures. You'll learn state machine state, buffers, shaders, and matrices — without a framework that hides the details.",
    "courses": [
      "start",
      "bufory",
      "shadery",
      "transformacje",
      "tekstury",
      "swiatlo"
    ]
  },
  {
    "id": "pro",
    "label": "Track 02",
    "title": "WebGL in practice",
    "accent": "blue",
    "description": "Framebuffers, instancing, post-processing and WebGL2. Finally, debugging, context loss, and a renderer architecture that can be developed.",
    "courses": [
      "ramy",
      "instancing",
      "post",
      "webgl2",
      "debug"
    ]
  }
];

window.WEBGL_DATA.enAchievements = [
  {"id": "first-triangle", "title": "First triangle", "desc": "Complete the first lesson.", "icon": "play"},
  {"id": "warm-up", "title": "Warm-up", "desc": "Complete 5 lessons.", "icon": "zap"},
  {"id": "half-way", "title": "Halfway there", "desc": "Complete 22 lessons.", "icon": "target"},
  {"id": "course-clear", "title": "Passed", "desc": "Complete any course in its entirety.", "icon": "award"},
  {"id": "perfect", "title": "Flawless", "desc": "Get 100% on the quiz.", "icon": "star"},
  {"id": "buffers", "title": "Data in GPU", "desc": "Complete the Buffers and Attributes course.", "icon": "layers"},
  {"id": "lights", "title": "Light and shadow", "desc": "Complete the Lighting course.", "icon": "sun"},
  {"id": "post", "title": "By frame", "desc": "Complete the post-processing course.", "icon": "image"},
  {"id": "webgl2", "title": "The new generation", "desc": "Complete the WebGL2 course.", "icon": "spark"},
  {"id": "streak", "title": "Rhythm", "desc": "Study 3 days in a row.", "icon": "flame"},
  {"id": "collector", "title": "Collector", "desc": "Complete two courses.", "icon": "book"},
  {"id": "master", "title": "TRIAD Master", "desc": "Complete all lessons on the platform.", "icon": "trophy"}
];

window.WEBGL_DATA.enGlossary = [
  [
    "Context",
    "WebGLRenderingContext (WebGL1) or WebGL2RenderingContext object — the entire state machine and the sole entry point to the GPU."
  ],
  [
    "Program",
    "Combined vertex and fragment shaders. From the moment of useProgram, all uniforms and attributes refer to this program."
  ],
  [
    "VAO",
    "Vertex Array Object — record of attribute configuration: which buffer, which stride, which offset. In WebGL2 native, in WebGL1 via OES_vertex_array_object."
  ],
  [
    "VBO",
    "Vertex Buffer Object — A buffer with vertex data in GPU memory. In itself it does not know what its contents mean."
  ],
  [
    "Attribute",
    "Vertex shader input (in/attribute) fed from VBO via vertexAttribPointer."
  ],
  [
    "Uniform",
    "Shader variable constant for the entire draw call. Set from the CPU via uniform* and common to all vertices."
  ],
  [
    "Varying",
    "Value passed from vertex to the fragment shader and interpolated over the triangle's surface (out / in)."
  ],
  [
    "Framebuffer",
    "A set of attachments (color, depth, stencil) to which rasterization goes. The default framebuffer is canvas."
  ],
  [
    "Renderbuffer",
    "Attachment without sampling — most often depth and stencil buffer. It cannot be read as a texture."
  ],
  [
    "Texture unit",
    "Texture slot (TEXTURE0…) to which you bind the texture and whose number you pass to sampler2D."
  ],
  [
    "NDC",
    "Normalized Device Coordinates — a cube from -1 to 1 after division by w. The vertex shader must go there via gl_Position."
  ],
  [
    "Draw call",
    "A single drawArrays or drawElements command. The most expensive element when there are thousands of them — hence instancing and batching."
  ],
  [
    "Premultiplied alpha",
    "Color multiplied by alpha. It allows for proper blending and composition of layers without dark borders."
  ],
  [
    "Context lost",
    "The driver or system may receive the context. Handled by the webglcontextlost and webglcontextrestored events."
  ]
];

window.WEBGL_DATA.enReferenceCategories = [
  {
    "id": "context",
    "title": "Context and canvas",
    "desc": "Context Creation, Extension, Capability Query, and Context Loss."
  },
  {
    "id": "shaders",
    "title": "Shaders and programs",
    "desc": "GLSL ES compilation, linking, diagnostics and program switching."
  },
  {
    "id": "attributes",
    "title": "Buffers and attributes",
    "desc": "VBO, VAO, vertex layout, indexes and attribute sharing."
  },
  {
    "id": "uniforms",
    "title": "Uniforms",
    "desc": "Locations, scalars, vectors, matrices and uniform arrays."
  },
  {
    "id": "drawing",
    "title": "Drawing",
    "desc": "drawArrays, drawElements and instanced variants, and index ranges."
  },
  {
    "id": "textures",
    "title": "Textures",
    "desc": "Allocation, upload, filters, wrap, mipmaps, units and formats."
  },
  {
    "id": "framebuffers",
    "title": "Framebuffers",
    "desc": "Render targets, depth attachments, completeness and pixel reading."
  },
  {
    "id": "state",
    "title": "State and blending",
    "desc": "Depth test, culling, blending, viewport, scissor and cleaning."
  },
  {
    "id": "webgl2",
    "title": "WebGL2",
    "desc": "UBO, 3D and array textures, transform feedback, MRT, queries and synchronization."
  },
  {
    "id": "debug",
    "title": "Diagnostics",
    "desc": "Errors, logs, limits, flush/finish and GPU timing."
  }
];
