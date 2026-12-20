/* TRIAD — English course: Frames and state (pro) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "ramy",
    title: "Frames and state",
    subtitle: "Framebuffers, depth, blending and full control over the context state.",
    level: "Intermediate",
    hours: 4,
    palette: ["#0f766e","#6366f1"],
    motif: "frame",
    icon: "frame",
    description: "Rendering to texture opens the door to post-processing, shadows and reflections. The course explains framebuffers, depth testing, blending and how not to get lost in the WebGL state machine.",
    outcomes: [
      "You create a complete framebuffer with color and depth.",
      "You understand the depth test and the order in which transparent objects are drawn.",
      "You consciously manage state, culling and viewport."
    ],
    modules: [
        {
          title: "Offscreen",
          lessons: [
          l("g7-01", "Framebuffers and render targets", 65, 75, "Rendering to texture, completeness and resizing.", [
            lead("Framebuffer is a set of attachments that receive rasterization. The default framebuffer is canvas, but you can create your own and render to texture."),
            p("You connect attachments to the framebuffer: color (texture or renderbuffer), depth, stencil, and in WebGL2 multiple colors (MRT). The most common case is one color texture and a depth renderbuffer. After binding the framebuffer, draw calls go to it, not to the screen. To return to the canvas, bindFramebuffer(FRAMEBUFFER, null)."),
            p("Framebuffer is incomplete if attachments have inconsistent dimensions, a required attachment is missing, or the format is not renderable. Check checkFramebufferStatus after each set of attachments. An incomplete framebuffer gives INVALID_FRAMEBUFFER_OPERATION on a draw call, but not always immediately."),
            code("JavaScript", "framebuffer color + depth", `function createRenderTarget(gl, width, height) {
  const color = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, color);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const depth = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("Framebuffer incomplete: 0x" + status.toString(16));
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { fbo, color, depth, width, height };
}`),
            h("Render to texture"),
            code("JavaScript", "offscreen run and return to screen", `gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
gl.viewport(0, 0, target.width, target.height);
gl.clearColor(0.02, 0.04, 0.08, 1);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
renderScene();

gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
gl.clear(gl.COLOR_BUFFER_BIT);

gl.useProgram(postProgram);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, target.color);
gl.uniform1i(uScene, 0);
drawFullscreenTriangle();`),
            h("Resizing"),
            p("After resize the canvas, you need to destroy and recreate the render targets or use texStorage2D with new dimensions. Do not resize a texture via texImage2D on an existing object if it is connected to a framebuffer — disconnect it first. In practice, the easiest way is to delete old resources and create new ones."),
            h("Framebuffer functions"),
            api("WebGLRenderingContext.createFramebuffer()", "gl.createFramebuffer() → WebGLFramebuffer", "Creates a framebuffer object without attachments. The framebuffer itself has no size — it is determined by the attachments. Once done, delete it via deleteFramebuffer; you remove attached textures and renderbuffers separately.", []),
            api("WebGLRenderingContext.framebufferTexture2D()", "gl.framebufferTexture2D(target, attachment, textarget, texture, level)", "Attaches the texture as an attachment. For color use COLOR_ATTACHMENT0, for depth DEPTH_ATTACHMENT. textarget is TEXTURE_2D. Level must be 0 if you want to render. A texture cannot be both source and target in the same draw call.", []),
            api("WebGLRenderingContext.framebufferRenderbuffer()", "gl.framebufferRenderbuffer(target, attachment, renderbuffertarget, renderbuffer)", "Attaches renderbuffer as an attachment. Renderbuffer is cheaper than texture when you don't have to sample it — perfect for depth and stencil. However, it has a fixed format and no filtering.", []),
            api("WebGLRenderingContext.checkFramebufferStatus()", "gl.checkFramebufferStatus(target) → GLenum", "Returns FRAMEBUFFER_COMPLETE or an error code (e.g. FRAMEBUFFER_INCOMPLETE_ATTACHMENT, FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT, FRAMEBUFFER_UNSUPPORTED). Call after configuration and after resize. A value other than COMPLETE means that draw calls will be rejected.", []),
            api("WebGLRenderingContext.bindFramebuffer()", "gl.bindFramebuffer(target, framebuffer | null)", "Binds a framebuffer as a render target. null means the default framebuffer of the canvas. Binding is part of the state. Don't forget to return it to null before presenting, otherwise the image won't make it to the screen.", []),
            note("Framebuffer is not a texture", "Framebuffer is a reference container. A color texture can exist without a framebuffer, and a framebuffer can exist without a texture (with a renderbuffer). Confusing these concepts makes resource management difficult."),
            warn("Don't read from the texture you are currently rendering to. This is a feedback loop and INVALID_OPERATION. In post-processing, use two textures and swap them (ping-pong)."),
            exercise("Render target", "Off the platform, render the scene to a 512×512 texture, then overlay it with a sepia effect on full screen. Check the completeness of the framebuffer and whether the image is inverted.", "Framebuffer is complete", "The textured image appears on the screen", "Resize does not spoil the aspect ratio")
          ]),
          l("g7-02", "Depth and stencil", 60, 65, "depthFunc, depthMask, renderbuffer and z-fighting.", [
            lead("The depth buffer determines which part is closer to the camera. Without it, the drawing order determines the image — and that's almost never what you want."),
            p("When DEPTH_TEST is enabled, the GPU compares the fragment depth with the value in the buffer. depthFunc is set by the operator: LESS (default), LEQUAL, GREATER, ALWAYS. If the test passes, the new depth is saved — unless depthMask(false) is set. The latter is crucial for transparency: you draw it without recording the depth, so that it does not obscure the objects behind it."),
            code("JavaScript", "typical 3D setup", `gl.enable(gl.DEPTH_TEST);
gl.depthFunc(gl.LEQUAL);
gl.depthMask(true);

// opaque objects — from any order, depth decides
renderOpaque();

// transparent — from farthest to nearest, no depth recording
gl.depthMask(false);
gl.enable(gl.BLEND);
renderTransparent();
gl.depthMask(true);
gl.disable(gl.BLEND);`),
            h("Depth precision"),
            p("The depth buffer has finite precision. At near = 0.01 and far = 1000, most of the precision is concentrated right at the camera, and distant surfaces fight for the same bit — this is z-fighting. Increase near, decrease far, and use inverted depth and float format if necessary. Cascades help for shadows and large scenes."),
            code("JavaScript", "depth as renderbuffer", `const depth = gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
gl.renderbufferStorage(
  gl.RENDERBUFFER,
  gl.DEPTH_COMPONENT24,
  width,
  height
);

gl.framebufferRenderbuffer(
  gl.FRAMEBUFFER,
  gl.DEPTH_ATTACHMENT,
  gl.RENDERBUFFER,
  depth
);`),
            h("Stencil"),
            p("Stencil is an additional integer buffer used for masks, portals, and stroke effects. Works after depth test and before blending. You enable STENCIL_TEST, set stencilFunc and stencilOp. In WebGL1 the stencil buffer is part of the depth package (DEPTH_STENCIL), in WebGL2 separate formats can be used."),
            table(
              ["Function", "Meaning", "Typical usage"],
              [
              ["LESS", "New fragment closer", "Default for 3D."],
              ["LEQUAL", "Closer or equal", "Applying decals to the surface."],
              ["ALWAYS", "It always passes", "Drawing without depth test."],
              ["depthMask(false)", "Don't save the depth", "Transparency, particles, sky."]
              ]
            ),
            h("Depth and stencil functions"),
            api("WebGLRenderingContext.enable() / disable()", "gl.enable(gl.DEPTH_TEST) / gl.disable(gl.DEPTH_TEST)", "Enables or disables the depth test. The state is global to the context and remains valid until changed. Note that many functions (DEPTH_TEST, BLEND, CULL_FACE) are independent switches — turning one off does not reset the others.", []),
            api("WebGLRenderingContext.depthFunc()", "gl.depthFunc(func)", "Sets the depth comparison operator: NEVER, LESS, EQUAL, LEQUAL, GREATER, GEQUAL, ALWAYS. Default is LESS. LEQUAL is useful when you want to apply the lid to a surface with the same depth.", []),
            api("WebGLRenderingContext.depthMask()", "gl.depthMask(flag)", "Enables or disables writing to the depth buffer. The test still runs, but the result is not saved. Crucial for transparency and effects that are not to cover subsequent objects.", []),
            api("WebGLRenderingContext.clearDepth()", "gl.clearDepth(depth)", "Sets the value that clear will write to the depth buffer. Default is 1.0 (farthest). Changing to 0.0 is sometimes used in inverted depth, but requires a consistent convention in projection.", []),
            api("WebGLRenderingContext.stencilFunc()", "gl.stencilFunc(func, ref, mask)", "Sets the stencil test: operator, reference value and mask. stencilOp specifies what to do on success/failure. Stencil is less often used than depth, but irreplaceable for masks and portals.", []),
            note("Depth is only saved when the test is passed", "If a fragment is rejected by the depth test, it does not change the color or depth of the buffer. This allows you to draw the scene in any order as long as all objects are opaque."),
            warn("Drawing transparent objects with depth recording produces holes and disappearing layers. Sort them from back to front and turn off depth recording. Sorting at the center of the object is not ideal, but for most scenes it is sufficient."),
            exercise("Z-fighting", "Outside the platform, draw two near planes and set near = 0.001, far = 1000. Observe the flickering, then increase near to 0.1 and compare. Add polygonOffset for decals.", "You know when z-fighting occurs", "LEQUAL helps with overlays", "depthMask is disabled for transparency")
          ])
          ]
        },
        {
          title: "Mixing and order",
          lessons: [
          l("g7-03", "Blending and transparency", 60, 70, "blendFunc, premultiplied alpha, ordering and additive effects.", [
            lead("Blending combines the color of a fragment with the color already stored in the buffer. This is the last stage of the pipeline and one of the most common reasons why an image \"looks bad\"."),
            p("After enabling BLEND, the GPU calculates the result according to the equation: source * srcFactor + destination * dstFactor. By default, SRC_ALPHA and ONE_MINUS_SRC_ALPHA give classic transparency. Additive effects use SRC_ALPHA and ONE — color stacks, which works great for fire, sparks and bloom. blendFuncSeparate allows you to set different coefficients for the alpha channel."),
            code("JavaScript", "three blending modes", `// classic transparency
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

// premultiplied alpha — color already multiplied by alpha
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

// additive — glow
gl.blendFunc(gl.SRC_ALPHA, gl.ONE);`),
            h("Premultiplied alpha"),
            p("In premultiplied alpha, RGB channels are already multiplied by A. This allows you to compose layers correctly and avoid dark borders when filtering textures with transparency. Canvas has a premultipliedAlpha option, and textures can be loaded from UNPACK_PREMULTIPLY_ALPHA_WEBGL. If the data is premultiplied, use blendFunc(ONE, ONE_MINUS_SRC_ALPHA) and do not multiply the color by alpha again."),
            table(
              ["Target", "srcFactor", "dstFactor"],
              [
              ["Regular alpha", "SRC_ALPHA", "ONE_MINUS_SRC_ALPHA"],
              ["Premultiplied", "THEY", "ONE_MINUS_SRC_ALPHA"],
              ["Additive", "SRC_ALPHA", "THEY"],
              ["Multiplication", "DST_COLOR", "ZERO"],
              ["Screen", "THEY", "ONE_MINUS_SRC_COLOR"]
              ]
            ),
            p("The order matters. Transparent objects must be drawn from the farthest to the nearest, because blending is not commutative. Sorting on the center of an object is an approximation — large, intersecting surfaces may result in artifacts. For them, triangle sorting or order-independent transparency techniques are used."),
            h("Blending functions"),
            api("WebGLRenderingContext.enable(BLEND)", "gl.enable(gl.BLEND)", "Enables blending for subsequent draw calls. Without this, the fragment shader overwrites the buffer with color and the alpha channel is ignored (depending on colorMask). Blending doesn't work on depth — it's a separate buffer and separate tests.", []),
            api("WebGLRenderingContext.blendFunc()", "gl.blendFunc(srcFactor, dstFactor)", "Sets the coefficients for the source and target. The coefficients may depend on the alpha, color of the source or target. By default, ONE and ZERO, i.e. no blending. Once set, they are valid until changed.", []),
            api("WebGLRenderingContext.blendFuncSeparate()", "gl.blendFuncSeparate(srcRGB, dstRGB, srcAlpha, dstAlpha)", "Allows you to mix color and alpha differently. Useful when you want to preserve the alpha channel for further composition and otherwise mix RGB. Often used in render targets with transparency.", []),
            api("WebGLRenderingContext.blendEquation()", "gl.blendEquation(mode)", "Select operator: FUNC_ADD (default), FUNC_SUBTRACT, FUNC_REVERSE_SUBTRACT, MIN, MAX. Separate variants are also available in WebGL2. The equation applies to the entire context, not to a single draw call.", []),
            api("WebGLRenderingContext.colorMask()", "gl.colorMask(r, g, b, a)", "Enables or disables recording of individual channels. Used for depth-only rendering (colorMask(false,false,false,false)), debugging channels and effects. Remember to restore the mask before drawing the color.", []),
            note("Alpha in canvas", "If the context has alpha: true and premultipliedAlpha: true, the browser expects the color already multiplied by alpha. Otherwise, the edges may appear lighter or darker than in the scene. Setting alpha: false simplifies matters for a full screen scene."),
            warn("Blending does not replace sorting. Additive effects are commutative, so the order doesn't matter, but simple alpha doesn't. Mixing both modes in one pass without grouping produces an unpredictable image."),
            exercise("Three modes", "Outside the platform, draw three overlapping squares with different colors and switch blending between alpha, premultiplied and additive. Check how the order and brightness changes.", "Alpha requires sorting", "Additive adds light", "Premultiplied does not multiply a color a second time")
          ]),
          l("g7-04", "Culling, viewport, scissor and state cache", 55, 65, "How not to send unnecessary states and not get lost in switches.", [
            lead("WebGL is a state machine. Each enable, bind and uniform setting is a cost. A renderer that repeats the same calls loses performance on the CPU before the GPU even starts working."),
            p("Culling rejects triangles with their backs to the camera. Enable CULL_FACE and set the frontFace according to the mesh winding. For double-sided materials (leaves, cards), turn off culling, but take into account the double cost of the fragments. Viewport determines the NDC mapping, and scissor limits the recording area — useful for minimaps, split-screening and fragment cleaning."),
            code("JavaScript", "culling, viewport and scissor", `gl.enable(gl.CULL_FACE);
gl.cullFace(gl.BACK);
gl.frontFace(gl.CCW);

// minimaps in the upper right corner
const s = 220;
gl.viewport(canvas.width - s, canvas.height - s, s, s);
gl.scissor(canvas.width - s, canvas.height - s, s, s);
gl.enable(gl.SCISSOR_TEST);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
renderMinimap();

// back to full view
gl.disable(gl.SCISSOR_TEST);
gl.viewport(0, 0, canvas.width, canvas.height);`),
            h("State cache"),
            p("The drivers themselves cache some of the state, but the JavaScript-WebGL bridge has a cost. If you know that DEPTH_TEST is already enabled, do not call enable again. Build a simple state object and compare values ​​before sending. However, beware of external state changes — such as a helper function that disables blending and does not restore it."),
            code("JavaScript", "minimum switch cache", `const state = {
  depthTest: null,
  blend: null,
  cull: null,
  program: null,
  vao: null
};

function setDepthTest(on) {
  if (state.depthTest === on) return;
  state.depthTest = on;
  on ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST);
}

function useProgramCached(program) {
  if (state.program === program) return;
  state.program = program;
  gl.useProgram(program);
}`),
            h("State functions"),
            api("WebGLRenderingContext.cullFace()", "gl.cullFace(mode)", "Selects which faces are rejected: BACK (default), FRONT or FRONT_AND_BACK. Only works when CULL_FACE is enabled. For meshes with incorrect winding, half of the geometry will disappear — this is not a culling error, but a data error.", []),
            api("WebGLRenderingContext.frontFace()", "gl.frontFace(mode)", "Specifies which winding direction is considered front: CCW (default) or CW. The change is useful for imported models with inverted winding or reflections through a negative scale.", []),
            api("WebGLRenderingContext.viewport()", "gl.viewport(x, y, width, height)", "Sets the NDC mapping rectangle. Coordinates counted from the lower left corner. It does not limit writing beyond the rectangle — that's what scissor is for. Changing the viewport does not clear the buffer.", []),
            api("WebGLRenderingContext.scissor()", "gl.scissor(x, y, width, height)", "Sets the write and cleanup clipping rectangle. Requires SCISSOR_TEST to be enabled. Perfect for minimaps and split-screen. Coordinates also from the lower left corner.", []),
            api("WebGLRenderingContext.getParameter() — stan", "gl.getParameter(gl.DEPTH_TEST)", "Reads the current switch state or value. Useful for debugging, but not for looping — it forces synchronization and bypasses your cache. Treat getParameter as a diagnostic tool, not a control mechanism.", []),
            tip("Group draw calls by state", "First programs, then textures, then VAO. Sorting by material and mesh reduces the number of state changes. In small scenes the gain is small, but with thousands of objects it is a difference between 60 and 20 FPS."),
            warn("Don't assume the state is \"default\" at the beginning of the frame. Context initialization sets the starting values, but your own functions can change them. Explicitly set what is critical at the beginning of the frame, or use a consistent cache."),
            exercise("Minimap", "Apart from the platform, add a minimap in the corner of the screen with a separate viewport and scissor. Make sure the main scene is not cropped and the minimap has its own background and aspect ratio.", "Scissor does not go beyond the canvas", "Viewport returns to full size", "Culling does not remove valid faces")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: frames and state",
      questions: [
        {
          q: "What does complete framebuffer mean?",
          options: ["Has at least one attachment and consistent dimensions", "Has a color texture", "It is bound", "Has depth test enabled"],
          answer: 0,
          explain: "Complete means that the attachments are correct and consistent and the framebuffer is renderable. It is checked by checkFramebufferStatus."
        },
        {
          q: "Why are transparent objects drawn without depth recording?",
          options: ["To speed up the shader", "So that they don't cover objects behind them", "To enable culling", "To change viewport"],
          answer: 1,
          explain: "Recording depth through the first transparent fragment would cut off subsequent layers. Therefore depthMask(false) and sorting backwards."
        },
        {
          q: "Which blending is additive?",
          options: ["SRC_ALPHA, ONE_MINUS_SRC_ALPHA", "ONE, ONE_MINUS_SRC_ALPHA", "SRC_ALPHA, ONE", "ZERO, ZERO"],
          answer: 2,
          explain: "SRC_ALPHA and ONE add the color of the source to the background, which produces a glowing effect."
        },
        {
          q: "What is a scissor used for?",
          options: ["To truncate recording and clear to a rectangle", "To position the camera", "To change the texture size", "To enable mipmaps"],
          answer: 0,
          explain: "Scissor limits the area where pixels can be written. Viewport only maps NDC."
        }
      ]
    }
  });
})();
