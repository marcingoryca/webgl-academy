/* TRIAD - English WebGL API reference (function descriptions) */
window.WIZJA_LANG = "en";
(function () {
  const { ref } = window.WD;

  ref("context",
    "getcontext",
    "HTMLCanvasElement.getContext()",
    "canvas.getContext(\"webgl2\", options) → WebGL2RenderingContext | null",
    "Creates or returns the drawing context assigned to the canvas.",
    [
      "For type \"webgl2\" it returns WebGL2RenderingContext, for \"webgl\" — WebGLRenderingContext. The context is created once and shared on subsequent calls with the same type.",
      "If the GPU, driver, or browser policy does not allow the context to be created, the function returns null. It doesn't throw an exception, so always check the result.",
      "Options are guidelines: the browser can ignore antialias or choose a different GPU. You can read the actual values ​​via getContextAttributes()."
    ],
    [
      ["type", "\"webgl\" or \"webgl2\""],
      ["options.alpha", "alpha channel in presentation buffer (default true)"],
      ["options.depth", "depth buffer (default true)"],
      ["options.antialias", "MSAA hint (default true)"],
      ["options.powerPreference", "\"default\", \"low-power\" or \"high-performance\""],
      ["options.preserveDrawingBuffer", "buffer behavior after presentation (default false)"]
    ],
    [
      "Don't create multiple contexts on one page unnecessarily — each one takes up memory and GPU resources.",
      "Context type is immutable: you won't change WebGL1 to WebGL2 without a new canvas."
    ],
    ["getcontextattributes","getextension","iscontextlost"],
    "WebGL 1.0 / 2.0");

  ref("context",
    "getcontextattributes",
    "getContextAttributes()",
    "gl.getContextAttributes() → WebGLContextAttributes",
    "Returns the actual context attributes, not the values you asked for.",
    [
      "Answers the questions: is there alpha, is antialias enabled, what is the depth and stencil, is the buffer premultiplied.",
      "Useful for diagnostics when the image looks different than expected — e.g. antialias has been disabled by the driver.",
      "The result is a snapshot; does not change the context configuration."
    ],
    [

    ],
    [
      "Do not assume that antialias: true means MSAA is enabled. Check the attribute and adjust expectations."
    ],
    ["getcontext","getparameter"],
    "WebGL 1.0");

  ref("context",
    "getextension",
    "getExtension()",
    "gl.getExtension(name) → object | null",
    "Returns an extension object or null if not supported.",
    [
      "Extensions add functions beyond the basic profile: float textures, depth textures, instancing in WebGL1, anisotropy, compression.",
      "Names are case-sensitive. After obtaining the object, you call functions via ext.functionName() and constants via ext.CONSTANT.",
      "Don't assume the availability of even popular extensions — the user may have disabled features or an older driver."
    ],
    [
      ["name", "extension name, e.g. \"OES_element_index_uint\""]
    ],
    [
      "Check for null and have fallback. The lack of an extension should not crash the entire application.",
      "When the context is lost, extension objects also need to be re-downloaded."
    ],
    ["getsupportedextensions","getparameter"],
    "WebGL 1.0");

  ref("context",
    "getsupportedextensions",
    "getSupportedExtensions()",
    "gl.getSupportedExtensions() → string[]",
    "Returns a list of extension names available in this context.",
    [
      "The list includes extensions that the browser and driver provide. This is not the same as \"everything possible\" — it depends on the platform.",
      "Useful for diagnostics and render path selection, but does not replace checking getExtension before use."
    ],
    [

    ],
    [
      "Don't build logic exclusively on this list — some extensions may be present but inactive for a given format."
    ],
    ["getextension"],
    "WebGL 1.0");

  ref("context",
    "getparameter",
    "getParameter()",
    "gl.getParameter(pname) → any",
    "Reads a value from the state machine or implementation limit.",
    [
      "For limits it returns numbers (MAX_TEXTURE_SIZE, MAX_VERTEX_ATTRIBS), for state it returns logical values ​​or numbers, and for arrays it returns typed objects.",
      "Queries in the render loop may force GPU synchronization. Use them at startup and for diagnostics, not for state control.",
      "Most important limits: MAX_TEXTURE_SIZE, MAX_CUBE_MAP_TEXTURE_SIZE, MAX_VERTEX_ATTRIBS, MAX_TEXTURE_IMAGE_UNITS, MAX_UNIFORM_VECTORS."
    ],
    [
      ["pname", "constant, e.g. gl.VERSION, gl.MAX_TEXTURE_SIZE, gl.DEPTH_TEST"]
    ],
    [
      "It is better to use cache than getParameter to check your own state.",
      "Limit values ​​may vary between GPU and power saving modes."
    ],
    ["getcontextattributes","geterror"],
    "WebGL 1.0");

  ref("context",
    "geterror",
    "getError()",
    "gl.getError() → GLenum",
    "Returns and clears the first queued WebGL error.",
    [
      "Possible values: NO_ERROR, INVALID_ENUM, INVALID_VALUE, INVALID_OPERATION, INVALID_FRAMEBUFFER_OPERATION, OUT_OF_MEMORY, CONTEXT_LOST_WEBGL.",
      "Errors are queued. One error may cover another, so in diagnostics, call the function in a loop until NO_ERROR.",
      "The absence of an error does not mean a correct image. Many problems — empty buffer, bad uniform, black shader — do not generate any error code."
    ],
    [

    ],
    [
      "Call after groups of operations, not after every single call in production.",
      "Don't leave a getError loop in a hot path — it's CPU intensive."
    ],
    ["getparameter","getshaderinfolog"],
    "WebGL 1.0");

  ref("context",
    "iscontextlost",
    "isContextLost()",
    "gl.isContextLost() → boolean",
    "Checks whether the context has been lost by the driver or system.",
    [
      "After context loss, all GPU resources are invalid and WebGL calls are ignored.",
      "Do not attempt to rebuild resources until the context is restored by the webglcontextrestored event.",
      "You can use this function to exit the loop early and avoid unnecessary calls."
    ],
    [

    ],
    [
      "Context loss is a normal event, not an exception. The application should have a \"lost\" status."
    ],
    ["getcontext","getextension"],
    "WebGL 1.0");

  ref("context",
    "viewport",
    "viewport()",
    "gl.viewport(x, y, width, height)",
    "Specifies the rectangle in the buffer into which the clip space is mapped.",
    [
      "x and y coordinates are counted from the lower left corner of the buffer, not from the top of the page.",
      "viewport does not limit writing beyond the rectangle — that's what scissor is for. It doesn't clear the buffer either.",
      "After resize the canvas, set the viewport according to the new dimensions, otherwise the image will be stretched or cropped."
    ],
    [
      ["x, y", "origin of the rectangle in pixels"],
      ["width, height", "size in pixels"]
    ],
    [
      "Viewport applies to the currently bound framebuffer, including the render target.",
      "Don't confuse a viewport with a camera — it's just an NDC to pixel mapping."
    ],
    ["scissor","clear"],
    "WebGL 1.0");

  ref("context",
    "clearcolor",
    "clearColor()",
    "gl.clearColor(r, g, b, a)",
    "Sets the color used by gl.clear to fill the color buffer.",
    [
      "Values ​​are in the range 0–1 and refer to buffer space, without automatic gamma correction.",
      "The call itself does not clear — it only changes the state. Cleaning is performed by clear(COLOR_BUFFER_BIT).",
      "Color is clipped to the range 0–1 when writing to a regular buffer; render targets float can take larger values."
    ],
    [
      ["r, g, b, a", "components 0–1"]
    ],
    [
      "For a transparent background, remember alpha in context and premultipliedAlpha."
    ],
    ["clear","cleardepth"],
    "WebGL 1.0");

  ref("context",
    "clear",
    "clear()",
    "gl.clear(mask)",
    "Clears the specified buffers of the currently bound framebuffer.",
    [
      "The mask is combined with the OR operator: COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT, STENCIL_BUFFER_BIT.",
      "The clearing applies to the framebuffer, not the \"screen\" — if you bound a render target, you will clear its buffers.",
      "The values ​​used for clearing set clearColor, clearDepth, and clearStencil."
    ],
    [
      ["mask", "bitmask of buffers to clear"]
    ],
    [
      "Don't clear buffers that the framebuffer doesn't have — it's a waste of time and a potential bug.",
      "Depth clearing is necessary if you are not overwriting the entire scene."
    ],
    ["clearcolor","cleardepth"],
    "WebGL 1.0");

  ref("context",
    "flush",
    "flush()",
    "gl.flush()",
    "Emptyes the queue of commands until the driver can execute them.",
    [
      "Does not wait for the GPU to finish. This is a subtle difference from finish().",
      "In practice, rarely needed — the browser synchronizes the presentation itself.",
      "Can help with measurement or debugging, but is not a \"speed-up\" tool."
    ],
    [

    ],
    [
      "Don't flush every frame for no reason.",
      "For GPU timing, use timer query, not flush."
    ],
    ["finish","geterror"],
    "WebGL 1.0");

  ref("context",
    "finish",
    "finish()",
    "gl.finish()",
    "Blocks JavaScript until all previous GPU commands complete.",
    [
      "It is useful for one-off measurements and reading results, but in a frame loop it kills performance.",
      "Does not guarantee that the image is already visible on the screen — presentation is a separate step.",
      "In modern applications it is almost never needed."
    ],
    [

    ],
    [
      "Don't confuse finish with flush: flush only clears the queue, finish waits.",
      "Use EXT_disjoint_timer_query for profiling."
    ],
    ["flush"],
    "WebGL 1.0");

  ref("shaders",
    "createshader",
    "createShader()",
    "gl.createShader(type) → WebGLShader",
    "Creates an empty shader object for the selected stage.",
    [
      "type is VERTEX_SHADER or FRAGMENT_SHADER. The function doesn't compile the code — it just reserves a handle.",
      "The shader must be removed later using deleteShader, preferably after linking the program.",
      "No geometry or compute shaders in WebGL1/2 — only these two stages are available."
    ],
    [
      ["type", "gl.VERTEX_SHADER or gl.FRAGMENT_SHADER"]
    ],
    [
      "Don't create shaders in a frame loop.",
      "After a compilation error, remove the object to avoid leaving garbage."
    ],
    ["shadersource","compileshader"],
    "WebGL 1.0");

  ref("shaders",
    "shadersource",
    "shaderSource()",
    "gl.shaderSource(shader, source)",
    "Connects GLSL ES source code to a shader object.",
    [
      "The source is copied, so you can modify it after calling it.",
      "In WebGL2, the source must start with #version 300 es; in WebGL1 the version is not given at all.",
      "A BOM at the beginning of the file can break the compilation — remove it before uploading."
    ],
    [
      ["shader", "shader object"],
      ["source", "string with GLSL code"]
    ],
    [
      "Do not mix GLSL 1.00 and 3.00 syntax in one source.",
      "Store the source in a variable to show it along with the error log."
    ],
    ["compileshader","getshaderinfolog"],
    "WebGL 1.0");

  ref("shaders",
    "compileshader",
    "compileShader()",
    "gl.compileShader(shader)",
    "Compiles the shader source into a form understandable by the driver.",
    [
      "Errors are not thrown. Check COMPILE_STATUS via getShaderParameter and read getShaderInfoLog.",
      "Compilation can be asynchronous in the background, but the status is available after completion — in practice the call blocks until the result unless you use KHR_parallel_shader_compile.",
      "The log contains line numbers, but not always the exact column."
    ],
    [
      ["shader", "shader object with source set"]
    ],
    [
      "Treat every warning as a potential error.",
      "Don't compile the same source multiple times — cache your programs."
    ],
    ["getshaderparameter","getshaderinfolog"],
    "WebGL 1.0");

  ref("shaders",
    "getshaderparameter",
    "getShaderParameter()",
    "gl.getShaderParameter(shader, pname) → any",
    "Reads a shader parameter, usually the compilation status.",
    [
      "COMPILE_STATUS returns true/false. SHADER_TYPE returns the stage type.",
      "Check immediately after compileShader before deleting the object.",
      "A value of false means that further use of the shader makes no sense."
    ],
    [
      ["shader", "shader object"],
      ["pname", "COMPILE_STATUS or SHADER_TYPE"]
    ],
    [
      "Don't assume an empty log means success — check the status.",
      "DELETED returns whether the shader has been deleted."
    ],
    ["compileshader","getshaderinfolog"],
    "WebGL 1.0");

  ref("shaders",
    "getshaderinfolog",
    "getShaderInfoLog()",
    "gl.getShaderInfoLog(shader) → string",
    "Returns the shader compilation log with a description of errors and warnings.",
    [
      "The format depends on the driver: it may contain line numbers, variable names, and a suggested fix.",
      "The log may be empty despite the error — then check the source, GLSL version and precision.",
      "View the log with a numbered list of lines to quickly locate the problem."
    ],
    [
      ["shader", "shader object"]
    ],
    [
      "Do not rely on exact log format in automated tests.",
      "Do not log the entire source in production — it may contain sensitive data."
    ],
    ["compileshader","getshaderparameter"],
    "WebGL 1.0");

  ref("shaders",
    "createprogram",
    "createProgram()",
    "gl.createProgram() → WebGLProgram",
    "Creates an empty program object to which shaders are connected.",
    [
      "The program is a combined vertex and fragment stages, ready for use by useProgram.",
      "When finished, delete the program via deleteProgram; shaders can be removed earlier after linking.",
      "The program stores uniforms, attributes and linking state."
    ],
    [

    ],
    [
      "One program can handle multiple materials if they only differ in uniforms.",
      "Do not create a new program for each object."
    ],
    ["attachshader","linkprogram"],
    "WebGL 1.0");

  ref("shaders",
    "attachshader",
    "attachShader()",
    "gl.attachShader(program, shader)",
    "Connects the compiled shader to the program.",
    [
      "The program must have exactly one vertex shader and one fragment.",
      "The order of linking does not matter, but linking requires both steps.",
      "After linking, you can detach shaders with detachShader and remove them with deleteShader."
    ],
    [
      ["program", "program object"],
      ["shader", "compiled shader"]
    ],
    [
      "Don't connect the same shader to multiple programs at the same time without understanding the lifecycle.",
      "Check for errors after linking, not after attaching."
    ],
    ["linkprogram","detachshader"],
    "WebGL 1.0");

  ref("shaders",
    "detachshader",
    "detachShader()",
    "gl.detachShader(program, shader)",
    "Unlinks the shader from the program after linking.",
    [
      "After successful linking, the program no longer needs shader objects — they can be unpinned and deleted.",
      "Unlinking does not change the compiled program; linking is preserved until linkProgram.",
      "If the shader is still attached at the time of deleteShader, the object will be released only after it has been unlinked from all programs."
    ],
    [
      ["program", "program object"],
      ["shader", "shader connected to the program"]
    ],
    [
      "Do not unpin shaders before successfully linking.",
      "Don't assume that detachShader undoes the linking effect."
    ],
    ["attachshader","deleteshader"],
    "WebGL 1.0");

  ref("shaders",
    "bindattriblocation",
    "bindAttribLocation()",
    "gl.bindAttribLocation(program, index, name)",
    "Forces the attribute to be located in the program before linking.",
    [
      "Thanks to this, the VAO layout is constant regardless of compiler optimization.",
      "Must be called before linkProgram. After linking, the location is frozen.",
      "The index must be within the MAX_VERTEX_ATTRIBS limit."
    ],
    [
      ["program", "program object"],
      ["index", "attribute slot number"],
      ["name", "attribute name in GLSL"]
    ],
    [
      "Don't use this to \"fix\" bugs — it's a contract, not a workaround.",
      "In WebGL2 you can also use layout(location = N) in GLSL ES 3.00."
    ],
    ["getattriblocation","linkprogram"],
    "WebGL 1.0");

  ref("shaders",
    "linkprogram",
    "linkProgram()",
    "gl.linkProgram(program)",
    "Combines shader steps into a finished program.",
    [
      "Linking adjusts varyings, assigns locations, and may fail even with correctly compiled shaders.",
      "Check LINK_STATUS and read getProgramInfoLog.",
      "After linking, the program is ready for useProgram; shaders are no longer needed."
    ],
    [
      ["program", "program with shaders connected"]
    ],
    [
      "Incompatible varying types are the most common cause of linking errors.",
      "Don't link the program in every frame — it's expensive."
    ],
    ["getprogramparameter","getprograminfolog"],
    "WebGL 1.0");

  ref("shaders",
    "getprogramparameter",
    "getProgramParameter()",
    "gl.getProgramParameter(program, pname) → any",
    "Reads information about the program.",
    [
      "LINK_STATUS and VALIDATE_STATUS are logical values. ACTIVE_UNIFORMS and ACTIVE_ATTRIBUTES return numbers.",
      "Based on the number of active uniforms, you can automatically build a location map.",
      "Check linking immediately after linkProgram."
    ],
    [
      ["program", "program object"],
      ["pname", "e.g. LINK_STATUS, ACTIVE_UNIFORMS"]
    ],
    [
      "The number of active uniforms does not include those removed by the compiler.",
      "VALIDATE_STATUS does not guarantee the validity of the image."
    ],
    ["linkprogram","getprograminfolog"],
    "WebGL 1.0");

  ref("shaders",
    "getprograminfolog",
    "getProgramInfoLog()",
    "gl.getProgramInfoLog(program) → string",
    "Returns the program's linking log.",
    [
      "Indicates varyings issues, fragment failure, incompatible types, and other linking stage errors.",
      "May be empty despite failure — then check the shaders separately.",
      "Save the log along with the program names so you know which one failed."
    ],
    [
      ["program", "program object"]
    ],
    [
      "Don't assume that the log is equally readable on every platform.",
      "After an error, remove the program so as not to leave any resources behind."
    ],
    ["linkprogram","getprogramparameter"],
    "WebGL 1.0");

  ref("shaders",
    "useprogram",
    "useProgram()",
    "gl.useProgram(program)",
    "Sets the program to be active for subsequent draw calls.",
    [
      "From this point on, uniforms and attributes apply to this program. Program null disconnects the active program.",
      "Does not reset VAO state, textures or tests — only changes the active program.",
      "Changing a program is one of the more expensive state operations; group draw calls by program."
    ],
    [
      ["program", "program object or null"]
    ],
    [
      "Don't assume that a program's uniforms are set after it is created — set them explicitly.",
      "After useProgram, get locations from this program, not another."
    ],
    ["createprogram","getuniformlocation"],
    "WebGL 1.0");

  ref("shaders",
    "validateshader",
    "validateProgram()",
    "gl.validateProgram(program)",
    "Checks whether the program is valid in the current context state.",
    [
      "You can read the result via VALIDATE_STATUS and getProgramInfoLog.",
      "It can detect e.g. incomplete textures or missing uniforms, but does not guarantee the expected image.",
      "Does not replace checking LINK_STATUS."
    ],
    [
      ["program", "program object"]
    ],
    [
      "Validation can be expensive — use in diagnostic mode.",
      "Some drivers return success despite status errors."
    ],
    ["linkprogram","getprograminfolog"],
    "WebGL 1.0");

  ref("shaders",
    "deleteshader",
    "deleteShader()",
    "gl.deleteShader(shader)",
    "Deletes a shader object and frees its resources.",
    [
      "Safely delete after linking the program — the program retains the compiled code.",
      "If a shader is connected to a program, removal is deferred until disconnected.",
      "Handle becomes obsolete; further use may give an error."
    ],
    [
      ["shader", "shader object"]
    ],
    [
      "Don't remove shader before linking.",
      "Organize resources in the reverse order of creation."
    ],
    ["createprogram","deleteprogram"],
    "WebGL 1.0");

  ref("shaders",
    "deleteprogram",
    "deleteProgram()",
    "gl.deleteProgram(program)",
    "Removes the program and its resources.",
    [
      "If the program is currently in use, deletion is postponed until it is no longer active.",
      "Once removed, its uniform locations cannot be used.",
      "Remove programs you no longer need — especially when hot reloading shaders."
    ],
    [
      ["program", "program object"]
    ],
    [
      "When hot reloading, create a new program and delete the old one only after replacing it.",
      "Do not remove the program during a draw call."
    ],
    ["useprogram","deleteshader"],
    "WebGL 1.0");

  ref("attributes",
    "createbuffer",
    "createBuffer()",
    "gl.createBuffer() → WebGLBuffer",
    "Creates a buffer object with no memory allocation.",
    [
      "The memory is reserved only by bufferData, and the content is set by bufferSubData.",
      "Buffers are used for vertex data, indexes, uniforms, and other purposes in WebGL2.",
      "Delete via deleteBuffer when the buffer is no longer needed."
    ],
    [

    ],
    [
      "The buffer has no type — the semantics are provided by the target and the configuration of the attributes.",
      "Do not create buffers in the frame loop."
    ],
    ["bindbuffer","bufferdata"],
    "WebGL 1.0");

  ref("attributes",
    "bindbuffer",
    "bindBuffer()",
    "gl.bindBuffer(target, buffer)",
    "Binds a buffer to a target in the current context.",
    [
      "target is ARRAY_BUFFER for vertices, ELEMENT_ARRAY_BUFFER for indexes, and in WebGL2 also UNIFORM_BUFFER, COPY_READ_BUFFER, etc.",
      "The ARRAY_BUFFER binding is part of the VAO when vertexAttribPointer is called. The ELEMENT_ARRAY_BUFFER binding is stored in VAO.",
      "null detaches the buffer from the target."
    ],
    [
      ["target", "buffer target"],
      ["buffer", "buffer object or null"]
    ],
    [
      "Do not assume that binding is global for all VAOs.",
      "Once configuration is complete, disconnect ARRAY_BUFFER to avoid accidental changes."
    ],
    ["bufferdata","createvertexarray"],
    "WebGL 1.0");

  ref("attributes",
    "bufferdata",
    "bufferData()",
    "gl.bufferData(target, sizeOrData, usage)",
    "Allocates buffer memory and optionally copies data.",
    [
      "sizeOrData can be a number of bytes or a typed array. usage to hint: STATIC_DRAW, DYNAMIC_DRAW, STREAM_DRAW.",
      "Recalling on the same buffer reallocates storage and invalidates previous contents.",
      "Use bufferSubData, not bufferData, to replace a fragment."
    ],
    [
      ["target", "ARRAY_BUFFER or ELEMENT_ARRAY_BUFFER"],
      ["sizeOrData", "size in bytes or data"],
      ["usage", "driver tip"]
    ],
    [
      "Usage does not guarantee performance — measure actual access pattern.",
      "Don't allocate huge buffers without checking memory limits."
    ],
    ["buffersubdata","bindbuffer"],
    "WebGL 1.0");

  ref("attributes",
    "buffersubdata",
    "bufferSubData()",
    "gl.bufferSubData(target, offset, data)",
    "Copies data to an existing buffer from the given offset.",
    [
      "The offset is in bytes and the data size cannot exceed the remaining space in the buffer.",
      "Does not change the buffer size — that's what bufferData is for.",
      "Useful for animations, updating the instance matrix and replacing individual vertices."
    ],
    [
      ["target", "buffer target"],
      ["offset", "offset in bytes"],
      ["data", "typed array"]
    ],
    [
      "Exceeding the range gives INVALID_VALUE.",
      "Consider double buffering for frequent updates."
    ],
    ["bufferdata","bindbuffer"],
    "WebGL 1.0");

  ref("attributes",
    "createvertexarray",
    "createVertexArray()",
    "gl.createVertexArray() → WebGLVertexArrayObject",
    "Creates VAO, i.e. a record of attribute configuration.",
    [
      "Available in WebGL2. In WebGL1 use OES_vertex_array_object.",
      "VAO saves enabled attributes, pointers, dividers and binding ELEMENT_ARRAY_BUFFER.",
      "Does not include program, uniforms or textures."
    ],
    [

    ],
    [
      "Once configured, disconnect VAO via bindVertexArray(null).",
      "Delete VAO via deleteVertexArray, but remember to use separate buffers."
    ],
    ["bindvertexarray","vertexattribpointer"],
    "WebGL 2.0");

  ref("attributes",
    "bindvertexarray",
    "bindVertexArray()",
    "gl.bindVertexArray(vao | null)",
    "Sets the active VAO.",
    [
      "All attribute and ELEMENT_ARRAY_BUFFER operations go to the active VAO.",
      "null restores the default VAO. In WebGL2, a draw call requires some VAO, even an empty one.",
      "Changing VAO does not change the active program or uniforms."
    ],
    [
      ["vao", "VAO object or null"]
    ],
    [
      "Do not leave VAO bound when configuring another mesh.",
      "VAO does not provide data — only a description of where to find it."
    ],
    ["createvertexarray","deletevertexarray"],
    "WebGL 2.0");

  ref("attributes",
    "deletevertexarray",
    "deleteVertexArray()",
    "gl.deleteVertexArray(vao)",
    "Deletes a VAO object.",
    [
      "Does not automatically remove buffers referenced by VAO.",
      "Once removed, the handle is obsolete; further use may result in INVALID_OPERATION.",
      "Delete VAOs with mesh, but free buffers separately."
    ],
    [
      ["vao", "VAO object"]
    ],
    [
      "Freeing order: VAO first, then buffers.",
      "Do not remove VAO while drawing."
    ],
    ["createvertexarray","bindvertexarray"],
    "WebGL 2.0");

  ref("attributes",
    "getattriblocation",
    "getAttribLocation()",
    "gl.getAttribLocation(program, name) → GLint",
    "Returns the location of the attribute in the program or -1.",
    [
      "-1 means the attribute does not exist or has been removed by the compiler.",
      "Location is program specific; do not use it in another program.",
      "In WebGL2 you can force localization via layout(location = N) in GLSL ES 3.00."
    ],
    [
      ["program", "program object"],
      ["name", "attribute name"]
    ],
    [
      "Do not call enableVertexAttribArray for -1.",
      "Download locations once after linking."
    ],
    ["bindattriblocation","enablevertexattribarray"],
    "WebGL 1.0");

  ref("attributes",
    "enablevertexattribarray",
    "enableVertexAttribArray()",
    "gl.enableVertexAttribArray(index)",
    "Enables the attribute at the given index.",
    [
      "Without enabling, draw call will ignore data even if the pointer is set.",
      "The index must be within the MAX_VERTEX_ATTRIBS limit.",
      "Status is saved in VAO; disabling allows the shader to use a fixed attribute value."
    ],
    [
      ["index", "attribute slot number"]
    ],
    [
      "Do not enable attributes that the shader does not use.",
      "After changing the VAO, the enable state may vary."
    ],
    ["disablevertexattribarray","vertexattribpointer"],
    "WebGL 1.0");

  ref("attributes",
    "disablevertexattribarray",
    "disableVertexAttribArray()",
    "gl.disableVertexAttribArray(index)",
    "Disables the attribute at the given index.",
    [
      "When disabled, the shader reads the constant attribute value set by vertexAttrib* — not data from the buffer.",
      "The enable state is part of the VAO, so toggling the VAO can restore the attribute.",
      "Disable only those slots you really want to deprive of data; in a typical renderer all active attributes remain enabled."
    ],
    [
      ["index", "attribute slot number"]
    ],
    [
      "Forgetting to shut down is rarely a mistake, but it can waste bandwidth and cache.",
      "Do not disable the attribute while drawing the same mesh."
    ],
    ["enablevertexattribarray","vertexattribpointer"],
    "WebGL 1.0");

  ref("attributes",
    "vertexattribpointer",
    "vertexAttribPointer()",
    "gl.vertexAttribPointer(index, size, type, normalized, stride, offset)",
    "Describes how to read an attribute from the currently bound ARRAY_BUFFER.",
    [
      "size is the number of components (1-4), type must match the data, normalized scales integer types to 0-1 or -1-1.",
      "stride is the spacing between vertices in bytes, offset is the beginning of the attribute at the vertex.",
      "The configuration is saved in the active VAO and binds the current ARRAY_BUFFER binding."
    ],
    [
      ["index", "attribute slot"],
      ["size", "1–4 components"],
      ["type", "FLOAT, UNSIGNED_BYTE, SHORT…"],
      ["normalized", "whether to normalize integer types"],
      ["stride", "space in bytes (0 = tightly packed)"],
      ["offset", "offset in bytes"]
    ],
    [
      "Count offset in bytes, not array elements.",
      "For integer data in WebGL2, use vertexAttribIPointer."
    ],
    ["vertexattribipointer","vertexattribdivisor"],
    "WebGL 1.0");

  ref("attributes",
    "vertexattribipointer",
    "vertexAttribIPointer()",
    "gl.vertexAttribIPointer(index, size, type, stride, offset)",
    "Defines an integer attribute without conversion to float.",
    [
      "The shader must declare the attribute as int, ivec, uint, or uvec.",
      "Does not accept the normalized flag — values ​​are passed without scaling.",
      "Available in WebGL2; there is no equivalent in WebGL1."
    ],
    [
      ["index", "attribute slot"],
      ["size", "1–4"],
      ["type", "BYTE, UNSIGNED_BYTE, SHORT, UNSIGNED_SHORT, INT, UNSIGNED_INT"],
      ["stride, offset", "in bytes"]
    ],
    [
      "Using plain vertexAttribPointer with an integer gives a conversion that is often not what you want.",
      "Integer attributes must be flat in the fragment shader."
    ],
    ["vertexattribpointer","vertexattribdivisor"],
    "WebGL 2.0");

  ref("attributes",
    "vertexattribdivisor",
    "vertexAttribDivisor()",
    "gl.vertexAttribDivisor(index, divisor)",
    "Specifies how many instances the attribute changes.",
    [
      "0 means the attribute per vertex, 1 — per instance, 2 — every two instances.",
      "Works with drawArraysInstanced and drawElementsInstanced.",
      "The divisor is stored in VAO; remember to reset it when you use it again."
    ],
    [
      ["index", "attribute slot"],
      ["divisor", "number of instances between changes"]
    ],
    [
      "Don't set a divider on the position attribute if you want to draw a regular grid.",
      "For the instance matrix, use the four vec4 attributes."
    ],
    ["drawarraysinstanced","vertexattribpointer"],
    "WebGL 2.0");

  ref("attributes",
    "deletebuffer",
    "deleteBuffer()",
    "gl.deleteBuffer(buffer)",
    "Removes the buffer and frees its GPU memory.",
    [
      "The object is marked for deletion; if it is still bound, WebGL unbinds it automatically.",
      "Removal does not affect the VAO, which still points to the slot number — so remove the VAO or clear its configuration first.",
      "It is safe to call multiple times with the same object or with null."
    ],
    [
      ["buffer", "buffer object returned by createBuffer"]
    ],
    [
      "Do not clear the buffer that is used in the next frame.",
      "Keep your own resource counter — WebGL won't throw an error on a leak."
    ],
    ["createbuffer","deletevertexarray"],
    "WebGL 1.0");

  ref("uniforms",
    "getuniformlocation",
    "getUniformLocation()",
    "gl.getUniformLocation(program, name) → WebGLUniformLocation | null",
    "Returns the handle to the uniform in the program.",
    [
      "Locations are program specific. null means that the uniform does not exist or has been eliminated by the compiler.",
      "For arrays and structures, the name contains an index or a dot, e.g. uLights[0].color.",
      "Download locations once after linking and store in the map."
    ],
    [
      ["program", "program object"],
      ["name", "uniform name"]
    ],
    [
      "Don't loop through a frame — it's an expensive lookup.",
      "Uniform* with null is ignored, but usually indicates a typo."
    ],
    ["uniform1f","uniformmatrix4fv"],
    "WebGL 1.0");

  ref("uniforms",
    "uniform1f",
    "uniform1f()",
    "gl.uniform1f(location, x)",
    "Sets the float uniform.",
    [
      "Analogous variants exist for int, uint, bool and vectors.",
      "The value is copied to the program state immediately; draw call will use the last one set.",
      "There is no need to set the uniform every frame if it does not change."
    ],
    [
      ["location", "uniform location"],
      ["x", "value"]
    ],
    [
      "For arrays, use the v variant of Float32Array.",
      "Don't mix types: uniform1i is for int and samplers."
    ],
    ["uniform1i","uniform3fv"],
    "WebGL 1.0");

  ref("uniforms",
    "uniform3fv",
    "uniform3fv()",
    "gl.uniform3fv(location, data)",
    "Sets a vec3 vector or vec3 array from typed data.",
    [
      "Takes a Float32Array or a regular array. For a single vector, uniform3f may be more convenient.",
      "The v variant avoids allocation and is faster for large data sets.",
      "For a vec3 array, the data length must be a multiple of 3."
    ],
    [
      ["location", "location"],
      ["data", "Float32Array or array"]
    ],
    [
      "Don't pass an array that's too short — the rest will be zero-padded or an error.",
      "Check whether the uniform has not been removed by the compiler."
    ],
    ["uniform1f","uniformmatrix4fv"],
    "WebGL 1.0");

  ref("uniforms",
    "uniformmatrix4fv",
    "uniformMatrix4fv()",
    "gl.uniformMatrix4fv(location, transpose, value)",
    "Uploads a 4×4 matrix to the uniform.",
    [
      "value must have 16 elements in column-major, just like gl-matrix.",
      "transpose must be false in WebGL1; in WebGL2 true is allowed but rarely needed.",
      "Confusing row-major with column-major produces apparently random transformations."
    ],
    [
      ["location", "location"],
      ["transpose", "false in WebGL1"],
      ["value", "Float32Array(16)"]
    ],
    [
      "Don't transpose the matrix in the shader — do it once per CPU.",
      "Check if the matrix is ​​not zero or singular."
    ],
    ["uniform3fv","uniform1i"],
    "WebGL 1.0");

  ref("uniforms",
    "uniform1i",
    "uniform1i()",
    "gl.uniform1i(location, value)",
    "Sets the uniform int or texture unit number for the sampler.",
    [
      "For sampler2D, the value is the unit index (0, 1, 2…), not the texture object.",
      "First activeTexture(TEXTURE0 + unit) and bindTexture, then uniform1i.",
      "For sampler arrays, use uniform1iv."
    ],
    [
      ["location", "location"],
      ["value", "integer or unit number"]
    ],
    [
      "A sampler without a texture on the specified unit produces a black image or a completeness error.",
      "Don't set the sampler to a texture number — it won't work."
    ],
    ["activetexture","bindtexture"],
    "WebGL 1.0");

  ref("uniforms",
    "getactiveuniform",
    "getActiveUniform()",
    "gl.getActiveUniform(program, index) → WebGLActiveInfo",
    "Returns information about the program's active uniform.",
    [
      "WebGLActiveInfo contains name, size and type. For arrays, the name ends with [0].",
      "Useful for automatically binding uniforms by name and for diagnostics.",
      "The number of active uniforms is available via ACTIVE_UNIFORMS."
    ],
    [
      ["program", "program object"],
      ["index", "index 0…ACTIVE_UNIFORMS-1"]
    ],
    [
      "The compiler removes unused uniforms — the number may be less than in the code.",
      "Don't build a public API on top of this — it's an internal tool."
    ],
    ["getuniformlocation","getprogramparameter"],
    "WebGL 1.0");

  ref("uniforms",
    "uniformblockbinding",
    "uniformBlockBinding()",
    "gl.uniformBlockBinding(program, blockIndex, bindingPoint)",
    "Assigns a uniform block to a binding point.",
    [
      "Multiple programs can share the same point and buffer.",
      "blockIndex comes from getUniformBlockIndex and bindingPoint is within the MAX_UNIFORM_BUFFER_BINDINGS limit.",
      "Once assigned, connect the buffer via bindBufferBase or bindBufferRange."
    ],
    [
      ["program", "program object"],
      ["blockIndex", "block index"],
      ["bindingPoint", "binding point number"]
    ],
    [
      "Don't confuse block index with binding point.",
      "Check whether the block has not been removed by the compiler."
    ],
    ["bindbufferbase","getuniformblockindex"],
    "WebGL 2.0");

  ref("uniforms",
    "getuniformblockindex",
    "getUniformBlockIndex()",
    "gl.getUniformBlockIndex(program, name) → GLuint",
    "Returns the index of the uniform block in the program.",
    [
      "INVALID_INDEX means that the block does not exist or has been deleted.",
      "The index is local to the program, not global to the context.",
      "The name must match the layout(std140) declaration in the shader."
    ],
    [
      ["program", "program object"],
      ["name", "block name"]
    ],
    [
      "Do not assume that block order is constant between programs.",
      "Check the index before calling uniformBlockBinding."
    ],
    ["uniformblockbinding","bindbufferbase"],
    "WebGL 2.0");

  ref("drawing",
    "drawarrays",
    "drawArrays()",
    "gl.drawArrays(mode, first, count)",
    "Draws the count of vertices starting from first.",
    [
      "mode to TRIANGLES, TRIANGLE_STRIP, TRIANGLE_FAN, LINES, LINE_STRIP, POINTS.",
      "Does not use indexes — vertices are taken sequentially from active attributes.",
      "The number of vertices must match the topology: for TRIANGLES count should be a multiple of 3."
    ],
    [
      ["mode", "primitive mode"],
      ["first", "first vertex"],
      ["count", "number of vertices"]
    ],
    [
      "No data in the buffer produces an empty image with no error.",
      "For indexed grids, use drawElements."
    ],
    ["drawelements","drawarraysinstanced"],
    "WebGL 1.0");

  ref("drawing",
    "drawelements",
    "drawElements()",
    "gl.drawElements(mode, count, type, offset)",
    "Draws the index count from the currently bound ELEMENT_ARRAY_BUFFER.",
    [
      "offset is in bytes, not indices. For Uint16Array the third index has offset 6.",
      "type must match the type of the index array: UNSIGNED_BYTE, UNSIGNED_SHORT, or UNSIGNED_INT (WebGL2).",
      "The number of indexes must match the topology."
    ],
    [
      ["mode", "primitive mode"],
      ["count", "number of indexes"],
      ["type", "index type"],
      ["offset", "offset in bytes"]
    ],
    [
      "The ELEMENT_ARRAY_BUFFER bind is part of VAO.",
      "Bad offset produces random triangles, not an error."
    ],
    ["drawarrays","drawelementsinstanced"],
    "WebGL 1.0");

  ref("drawing",
    "drawarraysinstanced",
    "drawArraysInstanced()",
    "gl.drawArraysInstanced(mode, first, count, instanceCount)",
    "Draws multiple instances of the same geometry with one call.",
    [
      "Attributes with a divisor change per instance.",
      "In WebGL1, use ANGLE_instanced_arrays with the ANGLE suffix.",
      "CPU cost does not increase linearly with the number of instances, but fill rate and shader work do."
    ],
    [
      ["mode", "mode"],
      ["first", "first vertex"],
      ["count", "vertices per instance"],
      ["instanceCount", "number of instances"]
    ],
    [
      "Check that all instance attributes have a divisor set.",
      "Don't use instancing for different meshes."
    ],
    ["vertexattribdivisor","drawelementsinstanced"],
    "WebGL 2.0");

  ref("drawing",
    "drawelementsinstanced",
    "drawElementsInstanced()",
    "gl.drawElementsInstanced(mode, count, type, offset, instanceCount)",
    "Indexed variant of instancing.",
    [
      "The indexes are common to all instances, so the geometry must be identical.",
      "In WebGL1 available via ANGLE_instanced_arrays.",
      "Attribute divisors must be set before the draw call."
    ],
    [
      ["mode", "mode"],
      ["count", "number of indexes"],
      ["type", "index type"],
      ["offset", "offset in bytes"],
      ["instanceCount", "number of instances"]
    ],
    [
      "Do not change the ELEMENT_ARRAY_BUFFER binding in the middle of an instanced draw call.",
      "For different meshes, use batching."
    ],
    ["drawarraysinstanced","vertexattribdivisor"],
    "WebGL 2.0");

  ref("drawing",
    "drawrangeelements",
    "drawRangeElements()",
    "gl.drawRangeElements(mode, start, end, count, type, offset)",
    "Draws a subset of indexes given a range of vertices.",
    [
      "start and end inform the driver about the index range, which helps reduce validation and cache.",
      "count is the number of indexes to draw, offset in bytes.",
      "Available in WebGL2; there is no equivalent in WebGL1."
    ],
    [
      ["start, end", "range of indexes in the buffer"],
      ["count", "number of indexes"],
      ["type", "index type"],
      ["offset", "offset in bytes"]
    ],
    [
      "The scope must include all indexes that will be used.",
      "Don't confuse index range with memory range."
    ],
    ["drawelements","drawelementsinstanced"],
    "WebGL 2.0");

  ref("textures",
    "createtexture",
    "createTexture()",
    "gl.createTexture() → WebGLTexture",
    "Creates a texture object with no size or format.",
    [
      "Storage allocates texImage2D, texStorage2D, or their 3D variants.",
      "The texture must be bound to set parameters or load data.",
      "Delete via deleteTexture when not in use."
    ],
    [

    ],
    [
      "Texture is not unit bound — binding depends on activeTexture.",
      "Do not create textures in a frame loop."
    ],
    ["bindtexture","teximage2d"],
    "WebGL 1.0");

  ref("textures",
    "bindtexture",
    "bindTexture()",
    "gl.bindTexture(target, texture)",
    "Binds a texture to a target on the active unit.",
    [
      "target is TEXTURE_2D, and in WebGL2 also TEXTURE_3D, TEXTURE_2D_ARRAY, TEXTURE_CUBE_MAP.",
      "Binding is part of the texture unit state, not global.",
      "null detaches the texture from the target."
    ],
    [
      ["target", "texture target"],
      ["texture", "texture object or null"]
    ],
    [
      "Do not assume that the texture will remain bound after changing the activeTexture.",
      "You can detach the texture after upload, but the draw call must have it bound."
    ],
    ["activetexture","teximage2d"],
    "WebGL 1.0");

  ref("textures",
    "activetexture",
    "activeTexture()",
    "gl.activeTexture(gl.TEXTURE0 + unit)",
    "Selects a texture unit for subsequent operations.",
    [
      "All bindTexture, texImage2D and texParameteri apply to the active entity.",
      "The number of units is MAX_COMBINED_TEXTURE_IMAGE_UNITS (minimum 8 in WebGL1, 32 in WebGL2).",
      "Without activeTexture operations apply to unit 0."
    ],
    [
      ["unit", "constant TEXTURE0…TEXTUREn"]
    ],
    [
      "You pass the unit number to uniform1i sampler.",
      "Don't confuse unit with texture number."
    ],
    ["bindtexture","uniform1i"],
    "WebGL 1.0");

  ref("textures",
    "teximage2d",
    "texImage2D()",
    "gl.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels)",
    "Allocates a 2D texture and loads the data.",
    [
      "A short signature with HTMLImageElement, HTMLCanvasElement or ImageBitmap is available for images.",
      "border must be 0. internalFormat and format must match in WebGL1; in WebGL2 you can provide an internal format.",
      "NPOT dimensions are allowed, but in WebGL1 they are limited by mipmaps and wraps."
    ],
    [
      ["target", "TEXTURE_2D or cube map target"],
      ["level", "mipmap level, usually 0"],
      ["internalFormat", "internal format"],
      ["width, height", "dimensions in pixels"],
      ["border", "always 0"],
      ["format, type", "data format and type"],
      ["pixels", "data, image or null"]
    ],
    [
      "Remember UNPACK_FLIP_Y_WEBGL and UNPACK_ALIGNMENT.",
      "Do not upload the image before it is loaded."
    ],
    ["texsubimage2d","texstorage2d"],
    "WebGL 1.0");

  ref("textures",
    "texsubimage2d",
    "texSubImage2D()",
    "gl.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixels)",
    "Replaces a fragment of an existing texture.",
    [
      "Does not change the texture size or format.",
      "Useful for updating atlases, videos and data generated on the CPU.",
      "A version without width/height is available for images."
    ],
    [
      ["target", "target"],
      ["level", "mipmap level"],
      ["xoffset, yoffset", "position in the text"],
      ["width, height", "fragment size"],
      ["format, type", "data format"],
      ["pixels", "data or image"]
    ],
    [
      "The range must be within the texture dimensions.",
      "For immutable textures (texStorage) this is the only way to update."
    ],
    ["teximage2d","texstorage2d"],
    "WebGL 1.0");

  ref("textures",
    "texparameteri",
    "texParameteri()",
    "gl.texParameteri(target, pname, param)",
    "Sets the integer texture parameter.",
    [
      "Most important: TEXTURE_MIN_FILTER, TEXTURE_MAG_FILTER, TEXTURE_WRAP_S, TEXTURE_WRAP_T.",
      "The parameters concern the currently bound texture on the active unit.",
      "For floating point values, e.g. anisotropy, use texParameterf."
    ],
    [
      ["target", "texture target"],
      ["pname", "parameter name"],
      ["param", "value"]
    ],
    [
      "The mipmap filter requires a set of mipmaps.",
      "In WebGL1, REPEAT requires power-of-two dimensions."
    ],
    ["generatemipmap","bindtexture"],
    "WebGL 1.0");

  ref("textures",
    "generatemipmap",
    "generateMipmap()",
    "gl.generateMipmap(target)",
    "Generates a mipmap string for the bound texture.",
    [
      "Requires power-of-two dimensions in WebGL1; in WebGL2 it also works for NPOT.",
      "Once generated, mipmap filters can be used.",
      "For data textures, consider manually preparing levels or NEAREST."
    ],
    [
      ["target", "texture target"]
    ],
    [
      "Don't generate mipmaps every frame.",
      "For array and 3D textures, the generation applies to the entire chain."
    ],
    ["texparameteri","texstorage2d"],
    "WebGL 1.0");

  ref("textures",
    "pixelstorei",
    "pixelStorei()",
    "gl.pixelStorei(pname, param)",
    "Sets the way data is interpreted when uploading and reading.",
    [
      "UNPACK_FLIP_Y_WEBGL flips image lines; UNPACK_PREMULTIPLY_ALPHA_WEBGL multiplies color by alpha.",
      "UNPACK_ALIGNMENT defaults to 4 bytes and breaks narrow RGB textures.",
      "The state is global to the context and remains valid until changed."
    ],
    [
      ["pname", "e.g. UNPACK_FLIP_Y_WEBGL"],
      ["param", "value"]
    ],
    [
      "For narrow RGB textures, set UNPACK_ALIGNMENT to 1.",
      "Do not change state in the middle of uploading multiple textures without restoring."
    ],
    ["teximage2d","texsubimage2d"],
    "WebGL 1.0");

  ref("textures",
    "texstorage2d",
    "texStorage2D()",
    "gl.texStorage2D(target, levels, internalFormat, width, height)",
    "Allocates immutable 2D texture storage.",
    [
      "levels is the full number of levels including 0, internalFormat is a typeless format (RGBA8, SRGB8_ALPHA8, R16F).",
      "Once allocated, the dimensions and format cannot be changed — texSubImage2D remains.",
      "Better for the driver than texImage2D because the size is known in advance."
    ],
    [
      ["target", "TEXTURE_2D"],
      ["levels", "number of levels"],
      ["internalFormat", "internal format"],
      ["width, height", "dimensions"]
    ],
    [
      "Don't use texImage2D on a texStorage texture — it's a mistake.",
      "Check EXT_color_buffer_float for float formats as render target."
    ],
    ["texsubimage2d","texstorage3d"],
    "WebGL 2.0");

  ref("textures",
    "texstorage3d",
    "texStorage3D()",
    "gl.texStorage3D(target, levels, internalFormat, width, height, depth)",
    "Allocates immutable 3D texture storage or array.",
    [
      "For TEXTURE_2D_ARRAY depth is the number of layers, for TEXTURE_3D — the number of sections.",
      "All layers have the same format and dimensions.",
      "Fill data via texSubImage3D."
    ],
    [
      ["target", "TEXTURE_3D or TEXTURE_2D_ARRAY"],
      ["levels", "number of levels"],
      ["internalFormat", "format"],
      ["width, height, depth", "dimensions"]
    ],
    [
      "Memory grows quickly — 256³ RGBA8 is 64 MB.",
      "Check MAX_ARRAY_TEXTURE_LAYERS or MAX_3D_TEXTURE_SIZE."
    ],
    ["texstorage2d","texsubimage3d"],
    "WebGL 2.0");

  ref("textures",
    "texsubimage3d",
    "texSubImage3D()",
    "gl.texSubImage3D(target, level, x, y, z, width, height, depth, format, type, pixels)",
    "Loads data into a 3D texture or array texture layer.",
    [
      "For a single layer, set depth = 1 and z = layer index.",
      "Does not change the texture size or format.",
      "Remember UNPACK_ALIGNMENT and flipY."
    ],
    [
      ["target", "TEXTURE_3D or TEXTURE_2D_ARRAY"],
      ["level", "level"],
      ["x, y, z", "item"],
      ["width, height, depth", "size"],
      ["format, type", "data format"],
      ["pixels", "data"]
    ],
    [
      "The range must be within the texture dimensions.",
      "For array, the layers do not mix thanks to the integer index."
    ],
    ["texstorage3d","texsubimage2d"],
    "WebGL 2.0");

  ref("textures",
    "deletetexture",
    "deleteTexture()",
    "gl.deleteTexture(texture)",
    "Deletes the texture and frees its memory.",
    [
      "If a texture is used by a draw call, deletion is deferred until the GPU is finished.",
      "The handle becomes obsolete.",
      "Also remove render target textures when recreating framebuffer."
    ],
    [
      ["texture", "texture object"]
    ],
    [
      "Do not remove the texture referenced by framebuffer — detach first.",
      "When resize targets, remove old textures."
    ],
    ["createtexture","deletetexture"],
    "WebGL 1.0");

  ref("framebuffers",
    "createframebuffer",
    "createFramebuffer()",
    "gl.createFramebuffer() → WebGLFramebuffer",
    "Creates a framebuffer object without attachments.",
    [
      "Framebuffer is a container for texture and renderbuffer references. Sam has no size.",
      "Default framebuffer (null) is canvas.",
      "Delete by deleteFramebuffer; release attachments separately."
    ],
    [

    ],
    [
      "Framebuffer is not a texture — it cannot be sampled.",
      "After configuration, check for completeness."
    ],
    ["bindframebuffer","checkframebufferstatus"],
    "WebGL 1.0");

  ref("framebuffers",
    "bindframebuffer",
    "bindFramebuffer()",
    "gl.bindFramebuffer(target, framebuffer | null)",
    "Binds a framebuffer as a render target.",
    [
      "null means the default canvas framebuffer.",
      "Binding is part of the context state.",
      "Don't forget to restore null before presentation."
    ],
    [
      ["target", "FRAMEBUFFER, READ_FRAMEBUFFER or DRAW_FRAMEBUFFER"],
      ["framebuffer", "object or null"]
    ],
    [
      "In WebGL2, READ_FRAMEBUFFER and DRAW_FRAMEBUFFER allow you to set the blit source and target separately.",
      "Don't leave framebuffer offscreen bound by mistake."
    ],
    ["framebuffertexture2d","checkframebufferstatus"],
    "WebGL 1.0");

  ref("framebuffers",
    "framebuffertexture2d",
    "framebufferTexture2D()",
    "gl.framebufferTexture2D(target, attachment, textarget, texture, level)",
    "Connects the texture as a framebuffer attachment.",
    [
      "For color use COLOR_ATTACHMENT0, for depth DEPTH_ATTACHMENT.",
      "textarget is TEXTURE_2D and level must be 0 for rendering.",
      "A texture cannot be both source and target in the same draw call."
    ],
    [
      ["target", "FRAMEBUFFER"],
      ["attachment", "COLOR_ATTACHMENT0, DEPTH_ATTACHMENT…"],
      ["textarget", "texture type"],
      ["texture", "texture object or null"],
      ["level", "mipmap level"]
    ],
    [
      "Check for completeness after connection.",
      "For array textures, use framebufferTextureLayer."
    ],
    ["framebufferrenderbuffer","checkframebufferstatus"],
    "WebGL 1.0");

  ref("framebuffers",
    "framebufferrenderbuffer",
    "framebufferRenderbuffer()",
    "gl.framebufferRenderbuffer(target, attachment, renderbuffertarget, renderbuffer)",
    "Connects the renderbuffer as a framebuffer attachment.",
    [
      "Renderbuffer is cheaper than texture when you don't have to sample it.",
      "Perfect for depth and stencil.",
      "Has a fixed format and no filtering."
    ],
    [
      ["target", "FRAMEBUFFER"],
      ["attachment", "DEPTH_ATTACHMENT…"],
      ["renderbuffertarget", "RENDERBUFFER"],
      ["renderbuffer", "object or null"]
    ],
    [
      "Renderbuffer must be allocated by renderbufferStorage.",
      "The dimensions must be consistent with the rest of the attachments."
    ],
    ["renderbufferstorage","framebuffertexture2d"],
    "WebGL 1.0");

  ref("framebuffers",
    "checkframebufferstatus",
    "checkFramebufferStatus()",
    "gl.checkFramebufferStatus(target) → GLenum",
    "Checks if the framebuffer is complete and ready for rendering.",
    [
      "FRAMEBUFFER_COMPLETE indicates success. Other codes indicate a missing or incompatible attachment.",
      "Call after configuration and after resize.",
      "Incomplete framebuffer causes INVALID_FRAMEBUFFER_OPERATION on draw call."
    ],
    [
      ["target", "FRAMEBUFFER"]
    ],
    [
      "Do not assume completeness based on the absence of errors.",
      "Log error code in hexadecimal format."
    ],
    ["createframebuffer","framebuffertexture2d"],
    "WebGL 1.0");

  ref("framebuffers",
    "createrenderbuffer",
    "createRenderbuffer()",
    "gl.createRenderbuffer() → WebGLRenderbuffer",
    "Creates a renderbuffer object.",
    [
      "Renderbuffer is a buffer intended for rendering only — it cannot be sampled in the shader.",
      "Storage allocates renderbufferStorage.",
      "Delete with deleteRenderbuffer."
    ],
    [

    ],
    [
      "For depth and stencil, a renderbuffer is usually sufficient.",
      "For the color you want to read later, use a texture."
    ],
    ["renderbufferstorage","framebufferrenderbuffer"],
    "WebGL 1.0");

  ref("framebuffers",
    "renderbufferstorage",
    "renderbufferStorage()",
    "gl.renderbufferStorage(target, internalFormat, width, height)",
    "Allocates renderbuffer storage of the given format and size.",
    [
      "Most common formats: DEPTH_COMPONENT16/24, DEPTH_STENCIL, RGBA8.",
      "Cannot resize without reallocation.",
      "Dimensions must be consistent with framebuffer attachments."
    ],
    [
      ["target", "RENDERBUFFER"],
      ["internalFormat", "format"],
      ["width, height", "dimensions"]
    ],
    [
      "After resize, recreate renderbuffer.",
      "Check if the format is renderable on your platform."
    ],
    ["createrenderbuffer","framebufferrenderbuffer"],
    "WebGL 1.0");

  ref("framebuffers",
    "readpixels",
    "readPixels()",
    "gl.readPixels(x, y, width, height, format, type, pixels)",
    "Reads pixels from the current framebuffer into an array.",
    [
      "Requires a valid READ_BUFFER (In WebGL2, select COLOR_ATTACHMENT n).",
      "It is synchronous and slow — it forces the GPU to terminate.",
      "Use for screenshots, tests and previews, not for per-frame logic."
    ],
    [
      ["x, y, width, height", "reading rectangle"],
      ["format, type", "data format"],
      ["pixels", "target array"]
    ],
    [
      "Remember PACK_ALIGNMENT.",
      "For large reads, consider PBO in WebGL2."
    ],
    ["blitframebuffer","pixelstorei"],
    "WebGL 1.0");

  ref("framebuffers",
    "blitframebuffer",
    "blitFramebuffer()",
    "gl.blitFramebuffer(srcX0, srcY0, srcX1, srcY1, dstX0, dstY0, dstX1, dstY1, mask, filter)",
    "Copies a rectangle between framebuffers.",
    [
      "mask is COLOR_BUFFER_BIT, DEPTH_BUFFER_BIT, or STENCIL_BUFFER_BIT.",
      "filter to NEAREST or LINEAR (LINEAR for color only).",
      "Allows you to copy with a different resolution, e.g. with downsample."
    ],
    [
      ["src…", "source rectangle"],
      ["dst…", "target rectangle"],
      ["mask", "what to copy"],
      ["filter", "NEAREST or LINEAR"]
    ],
    [
      "Framebuffers must be complete and formats compatible.",
      "In WebGL2, use READ_FRAMEBUFFER and DRAW_FRAMEBUFFER."
    ],
    ["readpixels","framebuffertexture2d"],
    "WebGL 2.0");

  ref("framebuffers",
    "drawbuffers",
    "drawBuffers()",
    "gl.drawBuffers([gl.COLOR_ATTACHMENT0, ...])",
    "Indicates the active color targets for the fragment shader.",
    [
      "Required for MRT when the shader has more than one output.",
      "For a framebuffer without color, use [gl.NONE].",
      "The order corresponds to layout(location = N) in the shader."
    ],
    [
      ["buffers", "array of constants COLOR_ATTACHMENT n"]
    ],
    [
      "The number of targets cannot exceed MAX_DRAW_BUFFERS.",
      "Check the completeness of the framebuffer after setting."
    ],
    ["framebuffertexture2d","checkframebufferstatus"],
    "WebGL 2.0");

  ref("framebuffers",
    "framebuffertexturelayer",
    "framebufferTextureLayer()",
    "gl.framebufferTextureLayer(target, attachment, texture, level, layer)",
    "Attaches a single array or 3D texture layer as an attachment.",
    [
      "Allows you to render to the selected layer without copying.",
      "Useful in render target atlases and array G-buffers.",
      "The texture must have the appropriate format and dimensions."
    ],
    [
      ["target", "FRAMEBUFFER"],
      ["attachment", "COLOR_ATTACHMENT0…"],
      ["texture", "array/3D texture"],
      ["level", "level"],
      ["layer", "layer index"]
    ],
    [
      "The layer must exist in the texture.",
      "Do not render to the same layer you are sampling."
    ],
    ["texstorage3d","drawbuffers"],
    "WebGL 2.0");

  ref("framebuffers",
    "deleteframebuffer",
    "deleteFramebuffer()",
    "gl.deleteFramebuffer(framebuffer)",
    "Removes framebuffer and attachment bindings.",
    [
      "Simply removing a framebuffer does not release the textures or renderbuffers that were attached to it.",
      "If a framebuffer is currently bound, WebGL will switch to the default framebuffer.",
      "Release attachments separately via deleteTexture and deleteRenderbuffer, remembering that they may be shared."
    ],
    [
      ["framebuffer", "object returned by createFramebuffer"]
    ],
    [
      "Do not remove a framebuffer that you are still rendering to in the next frame.",
      "Release order: framebuffer, then attachments."
    ],
    ["createframebuffer","deletetexture"],
    "WebGL 1.0");

  ref("state",
    "enable",
    "enable()",
    "gl.enable(cap)",
    "Enables the context state feature.",
    [
      "Most common: DEPTH_TEST, BLEND, CULL_FACE, SCISSOR_TEST, STENCIL_TEST, POLYGON_OFFSET_FILL.",
      "The state is global to the context and remains valid until changed.",
      "Does not reset after draw call or program change."
    ],
    [
      ["cap", "function constant"]
    ],
    [
      "Don't assume a default state after initialization — set it explicitly.",
      "Disable features you don't need to avoid unexpected effects."
    ],
    ["disable","getparameter"],
    "WebGL 1.0");

  ref("state",
    "disable",
    "disable()",
    "gl.disable(cap)",
    "Disables the context state feature.",
    [
      "Equivalent to enable for the selected function.",
      "Disabling DEPTH_TEST causes the drawing order to determine the image.",
      "Remember to restore after special runs."
    ],
    [
      ["cap", "function constant"]
    ],
    [
      "Don't turn off culling to hide bad winding — it masks the problem.",
      "After post-processing, restore the scene state."
    ],
    ["enable","getparameter"],
    "WebGL 1.0");

  ref("state",
    "depthfunc",
    "depthFunc()",
    "gl.depthFunc(func)",
    "Sets the depth test comparison operator.",
    [
      "Default LESS. LEQUAL is useful for overlays of the same depth.",
      "Depth testing must be enabled via DEPTH_TEST.",
      "The test result determines the color and depth recording."
    ],
    [
      ["func", "LESS, LEQUAL, GREATER, ALWAYS…"]
    ],
    [
      "Don't change depthFunc in the middle of an object unless you understand the consequences.",
      "For transparency, depth recording is turned off more often than the operator is changed."
    ],
    ["depthmask","cleardepth"],
    "WebGL 1.0");

  ref("state",
    "depthmask",
    "depthMask()",
    "gl.depthMask(flag)",
    "Enables or disables writing to the depth buffer.",
    [
      "The test still runs, but the result is not saved.",
      "Crucial for transparency, particles and effects not to obscure subsequent objects.",
      "Default is true."
    ],
    [
      ["flag", "true or false"]
    ],
    [
      "After drawing transparency, return it to true.",
      "Do not disable recording for the entire 3D scene."
    ],
    ["depthfunc","enable"],
    "WebGL 1.0");

  ref("state",
    "blendfunc",
    "blendFunc()",
    "gl.blendFunc(srcFactor, dstFactor)",
    "Sets the blending ratios for the source and target.",
    [
      "Classic Alpha: SRC_ALPHA and ONE_MINUS_SRC_ALPHA. Additive: SRC_ALPHA and ONE.",
      "Coefficients may depend on alpha, source color, or target color.",
      "Blending must be enabled via BLEND."
    ],
    [
      ["srcFactor", "source factor"],
      ["dstFactor", "objective factor"]
    ],
    [
      "Blending is not commutative — sort transparent objects.",
      "Do not mix modes without grouping draw calls."
    ],
    ["blendfuncseparate","blendequation"],
    "WebGL 1.0");

  ref("state",
    "blendfuncseparate",
    "blendFuncSeparate()",
    "gl.blendFuncSeparate(srcRGB, dstRGB, srcAlpha, dstAlpha)",
    "Sets separate factors for color and alpha.",
    [
      "Useful when you want to preserve alpha for further composition and otherwise mix RGB.",
      "Often used in render targets with transparency.",
      "Requires BLEND to be enabled."
    ],
    [
      ["srcRGB, dstRGB", "color factors"],
      ["srcAlpha, dstAlpha", "alpha coefficients"]
    ],
    [
      "The default alpha behavior may not be what you expect.",
      "Check premultipliedAlpha in context."
    ],
    ["blendfunc","blendequation"],
    "WebGL 1.0");

  ref("state",
    "blendequation",
    "blendEquation()",
    "gl.blendEquation(mode)",
    "Will select the blending operator.",
    [
      "FUNC_ADD (default), FUNC_SUBTRACT, FUNC_REVERSE_SUBTRACT, MIN, MAX.",
      "Refers to the entire context, not a single draw call.",
      "Variants of Separate are available in WebGL2."
    ],
    [
      ["mode", "blending operator"]
    ],
    [
      "Do not change the equation mid-batch without restoring.",
      "MIN and MAX ignore coefficients."
    ],
    ["blendfunc","enable"],
    "WebGL 1.0");

  ref("state",
    "cullface",
    "cullFace()",
    "gl.cullFace(mode)",
    "Will select faces rejected by culling.",
    [
      "BACK (default), FRONT or FRONT_AND_BACK.",
      "Requires CULL_FACE to be enabled.",
      "For meshes with inverted winding, half of the geometry will disappear."
    ],
    [
      ["mode", "BACK, FRONT or FRONT_AND_BACK"]
    ],
    [
      "Don't turn off culling to hide bad winding.",
      "For double-sided materials, turn off culling consciously."
    ],
    ["frontface","enable"],
    "WebGL 1.0");

  ref("state",
    "frontface",
    "frontFace()",
    "gl.frontFace(mode)",
    "Specifies the winding direction that is considered forward.",
    [
      "CCW (default) or CW.",
      "The change is useful for imported models with reverse winding.",
      "Affects culling and which side is \"front\"."
    ],
    [
      ["mode", "CCW or CW"]
    ],
    [
      "Winding consistency is more important than global switching.",
      "A negative scale in the model matrix reverses winding."
    ],
    ["cullface","enable"],
    "WebGL 1.0");

  ref("state",
    "colormask",
    "colorMask()",
    "gl.colorMask(r, g, b, a)",
    "Enables or disables the recording of individual color channels.",
    [
      "Useful for rendering only depth (all false).",
      "Used in channel debugging and effects.",
      "By default, all channels are saved."
    ],
    [
      ["r, g, b, a", "logical values"]
    ],
    [
      "After depth rendering, restore the color mask.",
      "Don't confuse it with blending — the mask completely blocks recording."
    ],
    ["enable","depthmask"],
    "WebGL 1.0");

  ref("state",
    "scissor",
    "scissor()",
    "gl.scissor(x, y, width, height)",
    "Sets the write and cleanup clipping rectangle.",
    [
      "Requires SCISSOR_TEST to be enabled.",
      "Coordinates counted from the lower left corner.",
      "Perfect for minimaps, split-screen and fragment clearing."
    ],
    [
      ["x, y", "beginning"],
      ["width, height", "size"]
    ],
    [
      "Scissor limits writing, viewport only maps NDC.",
      "Disable SCISSOR_TEST after use."
    ],
    ["viewport","enable"],
    "WebGL 1.0");

  ref("state",
    "cleardepth",
    "clearDepth()",
    "gl.clearDepth(depth)",
    "Sets the value written to the depth buffer by clear.",
    [
      "Default 1.0, which is the furthest.",
      "The value must be in the range 0–1.",
      "For inverted depth, 0.0 is used but requires consistent projection."
    ],
    [
      ["depth", "value 0–1"]
    ],
    [
      "Don't change the depth convention halfway through the project.",
      "Remember that near/far affects precision."
    ],
    ["clear","depthfunc"],
    "WebGL 1.0");

  ref("state",
    "polygonoffset",
    "polygonOffset()",
    "gl.polygonOffset(factor, units)",
    "Shifts the depth of drawn triangles to avoid z-fighting.",
    [
      "Requires POLYGON_OFFSET_FILL to be enabled.",
      "Useful for decals, shadows and meshes on surfaces.",
      "Values ​​are selected experimentally."
    ],
    [
      ["factor", "slope multiplier"],
      ["units", "offset in depth units"]
    ],
    [
      "Does not replace correct geometry — it masks the problem.",
      "Disable POLYGON_OFFSET_FILL after use."
    ],
    ["depthfunc","enable"],
    "WebGL 1.0");

  ref("webgl2",
    "bindbufferbase",
    "bindBufferBase()",
    "gl.bindBufferBase(target, index, buffer)",
    "Connects a buffer to the target's binding point.",
    [
      "For UNIFORM_BUFFER binds the buffer to the point used by uniformBlockBinding.",
      "For TRANSFORM_FEEDBACK_BUFFER binds the buffer to the output index.",
      "bindBufferRange allows you to additionally indicate offset and size."
    ],
    [
      ["target", "UNIFORM_BUFFER or TRANSFORM_FEEDBACK_BUFFER"],
      ["index", "binding point"],
      ["buffer", "buffer object or null"]
    ],
    [
      "Do not mix bindBufferBase with classic bindBuffer for the same purpose without understanding the state.",
      "Check MAX_UNIFORM_BUFFER_BINDINGS limits."
    ],
    ["uniformblockbinding","begintransformfeedback"],
    "WebGL 2.0");

  ref("webgl2",
    "transformfeedbackvaryings",
    "transformFeedbackVaryings()",
    "gl.transformFeedbackVaryings(program, varyings, bufferMode)",
    "Selects the vertex shader outputs written by transform feedback.",
    [
      "Must be called before linkProgram.",
      "bufferMode is INTERLEAVED_ATTRIBS or SEPARATE_ATTRIBS.",
      "The order of names corresponds to the binding indexes."
    ],
    [
      ["program", "program object"],
      ["varyings", "name array out"],
      ["bufferMode", "recording mode"]
    ],
    [
      "Without this call, transform feedback will not save anything.",
      "Names must match declarations in the shader."
    ],
    ["begintransformfeedback","bindbufferbase"],
    "WebGL 2.0");

  ref("webgl2",
    "begintransformfeedback",
    "beginTransformFeedback()",
    "gl.beginTransformFeedback(primitiveMode)",
    "Starts writing vertex shader outputs to buffers.",
    [
      "primitiveMode must be compatible with the draw call mode: POINTS, LINES or TRIANGLES.",
      "Cannot start during another transform feedback.",
      "End with endTransformFeedback."
    ],
    [
      ["primitiveMode", "primitive mode"]
    ],
    [
      "Enable RASTERIZER_DISCARD if you don't want to draw.",
      "Don't read the buffer you're writing to."
    ],
    ["endtransformfeedback","transformfeedbackvaryings"],
    "WebGL 2.0");

  ref("webgl2",
    "endtransformfeedback",
    "endTransformFeedback()",
    "gl.endTransformFeedback()",
    "Ends the transform feedback recording.",
    [
      "When finished, the buffers contain the results and can be used as a vertex source.",
      "Disable RASTERIZER_DISCARD if it was enabled.",
      "Do not leave transform feedback active between frames."
    ],
    [

    ],
    [
      "Check if the draw call occurred between begin and end.",
      "When finished, disconnect the buffers if they are not needed."
    ],
    ["begintransformfeedback","bindbufferbase"],
    "WebGL 2.0");

  ref("webgl2",
    "createquery",
    "createQuery()",
    "gl.createQuery() → WebGLQuery",
    "Creates a query object for measurement or testing.",
    [
      "Queries are used for GPU timing (EXT_disjoint_timer_query) and occlusion testing.",
      "You read the result asynchronously via getQueryParameter.",
      "Delete with deleteQuery."
    ],
    [

    ],
    [
      "Don't leave queries in production unnecessarily.",
      "The result may not be available immediately."
    ],
    ["beginquery","getqueryparameter"],
    "WebGL 2.0");

  ref("webgl2",
    "beginquery",
    "beginQuery()",
    "gl.beginQuery(target, query)",
    "Starts a query for the selected target.",
    [
      "For timer query target is TIME_ELAPSED_EXT.",
      "You cannot start two queries for the same target at the same time.",
      "End with endQuery."
    ],
    [
      ["target", "query target"],
      ["query", "query object"]
    ],
    [
      "Check the extension before using it.",
      "Do not measure empty runs — the result will be misleading."
    ],
    ["endquery","getqueryparameter"],
    "WebGL 2.0");

  ref("webgl2",
    "endquery",
    "endQuery()",
    "gl.endQuery(target)",
    "Ends the active query.",
    [
      "The result becomes available after the GPU is finished.",
      "Check QUERY_RESULT_AVAILABLE before reading.",
      "For timer query check GPU_DISJOINT_EXT."
    ],
    [
      ["target", "query target"]
    ],
    [
      "Don't block the thread waiting for the result.",
      "Receive the result in the next frame."
    ],
    ["beginquery","getqueryparameter"],
    "WebGL 2.0");

  ref("webgl2",
    "getqueryparameter",
    "getQueryParameter()",
    "gl.getQueryParameter(query, pname)",
    "Reads a query parameter, e.g. result or availability.",
    [
      "QUERY_RESULT returns the result when completed, QUERY_RESULT_AVAILABLE tells whether it can be retrieved.",
      "For timer query the result is in nanoseconds.",
      "Read before availability may return zero or an error."
    ],
    [
      ["query", "query object"],
      ["pname", "QUERY_RESULT or QUERY_RESULT_AVAILABLE"]
    ],
    [
      "Don't read every frame if the query takes longer.",
      "Check disjoint before interpreting."
    ],
    ["beginquery","endquery"],
    "WebGL 2.0");

  ref("webgl2",
    "getbuffersubdata",
    "getBufferSubData()",
    "gl.getBufferSubData(target, srcByteOffset, dstBuffer)",
    "Copies data from the GPU buffer to an array on the CPU side.",
    [
      "Useful for debugging transform feedback and reading results.",
      "Causes GPU synchronization — do not trigger every frame.",
      "For large reads, consider PBO."
    ],
    [
      ["target", "buffer target"],
      ["srcByteOffset", "source offset"],
      ["dstBuffer", "target array"]
    ],
    [
      "The range must fit within the buffer.",
      "Read is slow — use for diagnostics."
    ],
    ["readpixels","endtransformfeedback"],
    "WebGL 2.0");

  ref("webgl2",
    "texelfetch",
    "texelFetch()",
    "texelFetch(sampler, ivec2 coord, int lod) → vec4",
    "Reads accurate texel without UV filtering or normalization.",
    [
      "Coordinates are integer within the texture size range.",
      "Useful for data, atlases and vertex pulling.",
      "For array and 3D textures use ivec3."
    ],
    [
      ["sampler", "texture"],
      ["coord", "integer coordinates"],
      ["lod", "mipmap level"]
    ],
    [
      "Out of range the result is undefined.",
      "Do not use for regular filtered sampling."
    ],
    ["texturesize","vertexattribpointer"],
    "WebGL 2.0");

  ref("webgl2",
    "texturesize",
    "textureSize()",
    "textureSize(sampler, level) → ivec2",
    "Returns the texture dimensions at a given mipmap level.",
    [
      "For array and 3D textures it returns ivec3.",
      "Allows you to count the size of a texel without additional uniforms.",
      "Available in WebGL2; in WebGL1 you need to pass the size from JS."
    ],
    [
      ["sampler", "texture"],
      ["level", "mipmap level"]
    ],
    [
      "Don't loop for each fragment if you can pass the size with a uniform.",
      "Don't confuse with canvas size."
    ],
    ["texelfetch"],
    "WebGL 2.0");

  ref("webgl2",
    "fencesync",
    "fenceSync()",
    "gl.fenceSync(condition, flags) → WebGLSync",
    "Creates a synchronization object to wait for the GPU.",
    [
      "condition is SYNC_GPU_COMMANDS_COMPLETE, flags usually 0.",
      "Synchronization is used with clientWaitSync.",
      "Delete via deleteSync."
    ],
    [
      ["condition", "SYNC_GPU_COMMANDS_COMPLETE"],
      ["flags", "0"]
    ],
    [
      "Do not use for daily frame sync.",
      "Remember to release the object."
    ],
    ["clientwaitsync"],
    "WebGL 2.0");

  ref("webgl2",
    "clientwaitsync",
    "clientWaitSync()",
    "gl.clientWaitSync(sync, flags, timeout)",
    "Waits on the CPU side for the GPU to finish.",
    [
      "Returns ALREADY_SIGNALED, TIMEOUT_EXPIRED, CONDITION_SATISFIED, or WAIT_FAILED.",
      "Blocks thread — do not use a frame in the loop.",
      "Useful in tests and reading results."
    ],
    [
      ["sync", "synchronization object"],
      ["flags", "SYNC_FLUSH_COMMANDS_BIT or 0"],
      ["timeout", "in nanoseconds"]
    ],
    [
      "Don't wait without limit.",
      "Use timer query for measurements."
    ],
    ["fencesync"],
    "WebGL 2.0");

  ref("debug",
    "getshaderinfolog-debug",
    "Shader log — strategia",
    "gl.getShaderInfoLog(shader)",
    "How to read compilation logs without guessing.",
    [
      "Always log the line number and a few lines of context. Most errors are typos, mismatched types, or lack of precision.",
      "If the log is empty, check the BOM, GLSL version and whether the source has been set at all.",
      "Don't trust the exact format between browsers — look for the variable name and line number."
    ],
    [
      ["shader", "shader object"]
    ],
    [
      "Save the shader source in the map with a name so that you can display it.",
      "Don't compile in a loop — cache programs."
    ],
    ["getshaderinfolog","getprograminfolog"],
    "WebGL 1.0");

  ref("debug",
    "debugrendererinfo",
    "WEBGL_debug_renderer_info",
    "gl.getExtension(\"WEBGL_debug_renderer_info\")",
    "Provides the GPU name and vendor for diagnostics.",
    [
      "UNMASKED_VENDOR_WEBGL and UNMASKED_RENDERER_WEBGL allow hardware recognition.",
      "May be blocked by privacy policy or browser.",
      "Don't use it for feature detection — that's what limits and extensions are for."
    ],
    [

    ],
    [
      "Do not make the application dependent on a specific GPU.",
      "Send this data in bug reports."
    ],
    ["getextension","getparameter"],
    "WebGL 1.0");

  ref("debug",
    "losecontext",
    "WEBGL_lose_context",
    "gl.getExtension(\"WEBGL_lose_context\")",
    "Allows you to force context loss and restoration in tests.",
    [
      "loseContext() simulates a crash, restoreContext() restores the context.",
      "Great for testing webglcontextlost/restored support.",
      "Do not use in production to \"reset\" a scene."
    ],
    [

    ],
    [
      "After loseContext, all resources are invalid.",
      "Do not call restoreContext without losingContext first."
    ],
    ["iscontextlost"],
    "WebGL 1.0");
})();
