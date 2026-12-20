/* TRIAD — English course: Textures (core) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "tekstury",
    title: "Textures",
    subtitle: "Image on a triangle: upload, filters, mipmaps, units and atlasing.",
    level: "Intermediate",
    hours: 4,
    palette: ["#0f766e","#60a5fa"],
    motif: "texture",
    icon: "image",
    description: "A texture is not an \"image glued to the model\", but a memory buffer sampled by the shader. The course takes you from the first texImage2D through filters and mipmaps to atlases and texture units.",
    outcomes: [
      "You upload an image, canvas and data typed as a texture.",
      "You select the filter, wrapper and mipmaps to use.",
      "You use multiple texture units and an atlas without artifacts."
    ],
    modules: [
        {
          title: "From image to sample",
          lessons: [
          l("g5-01", "Creating texture and texImage2D", 60, 65, "createTexture, image upload, flipY and asynchronous upload.", [
            lead("A texture in WebGL is a rectangular array of samples. It can be created from an image, canvas, video or raw bytes — format and size are important for the GPU."),
            p("You create an object via createTexture, bind to TEXTURE_2D and call texImage2D. This call allocates memory and copies data. In WebGL1, the texture size does not have to be a power of two, but then restrictions apply: no mipmaps and only CLAMP_TO_EDGE. In WebGL2, the limitations of NPOT disappear and texStorage2D allows you to allocate immutable storage."),
            p("Image from HTMLImageElement loads asynchronously. You cannot call texImage2D until the image is ready. The standard pattern is Promise or resource counter: you only start when all textures have data. Otherwise you will get a black texture or INVALID_VALUE."),
            code("JavaScript", "texture from image with correct error handling", `function loadTexture(gl, url) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);

  // 1x1 pixel until the image loads
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0,
    gl.RGBA, gl.UNSIGNED_BYTE,
    new Uint8Array([32, 40, 56, 255])
  );

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
        gl.UNSIGNED_BYTE, image
      );

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      resolve(texture);
    };
    image.onerror = () => reject(new Error("Failed to load: " + url));
    image.src = url;
  });
}`),
            h("Flip Y and equalize"),
            p("WebGL has its texture origin in the lower left corner, and images in the browser have its origin in the upper left corner. UNPACK_FLIP_Y_WEBGL flips lines on upload and saves most cases. The second trap is UNPACK_ALIGNMENT: 4 bytes by default, which spoils narrow RGB textures with a width that is not a multiple of 4. Then set it to 1."),
            code("JavaScript", "narrow RGB texture without artifacts", `gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
gl.texImage2D(
  gl.TEXTURE_2D, 0, gl.RGB, 3, 2, 0,
  gl.RGB, gl.UNSIGNED_BYTE,
  new Uint8Array([
    255, 0, 0,   0, 255, 0,   0, 0, 255,
    255, 255, 0, 0, 255, 255, 255, 0, 255
  ])
);`),
            h("Upload functions"),
            api("WebGLRenderingContext.createTexture()", "gl.createTexture() → WebGLTexture", "Creates a texture object with no size or format. Only texImage2D or texStorage2D allocate storage. Delete texture with deleteTexture; if the shader still uses it in draw calls, the behavior may be undefined.", []),
            api("WebGLRenderingContext.bindTexture()", "gl.bindTexture(target, texture)", "Binds a texture to the target and active unit. target is TEXTURE_2D, and in WebGL2 also TEXTURE_3D, TEXTURE_2D_ARRAY and TEXTURE_CUBE_MAP. Binding is part of the texture unit state, not global — its scope depends on activeTexture.", []),
            api("WebGLRenderingContext.texImage2D()", "gl.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels)", "Allocates a 2D texture and loads the data. In WebGL1, internalFormat and format must match; in WebGL2 you can provide a more detailed internal format (e.g. RGBA8, R16F). border must be 0. A shortened signature with HTMLImageElement is available for images.", []),
            api("WebGLRenderingContext.texSubImage2D()", "gl.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixels)", "Replaces a rectangular portion of an existing texture. It does not change size or format. It is useful for updating the atlas, video and data generated on the CPU. A version without width/height is available for images.", []),
            api("WebGLRenderingContext.pixelStorei()", "gl.pixelStorei(pname, param)", "Sets the way data is interpreted when uploading and reading. Most important: UNPACK_FLIP_Y_WEBGL, UNPACK_PREMULTIPLY_ALPHA_WEBGL, UNPACK_ALIGNMENT, PACK_ALIGNMENT. The state is global to the context and remains valid until changed.", []),
            note("Texture and sampler", "Texture is data. The sampler in the shader is a \"way of reading\" — the filter, wrap, and mipmap level are derived from the texture state, not from the sampler2D declaration. The same shader can sample different textures with different settings."),
            warn("crossOrigin = \"anonymous\" is required for images from a different domain. Without it, the texture will be \"tainted\" and WebGL will refuse to upload with a security error. The server must also send a CORS header."),
            exercise("Canvas texture", "Outside the platform, generate a texture from an offscreen canvas (e.g. a checkerboard) and upload it via texImage2D. Then change its contents and update via texSubImage2D without creating a new texture.", "The canvas texture is visible", "The update does not allocate a new object", "You understand the role of flipY")
          ]),
          l("g5-02", "Filtering, wrapping and anisotropy", 55, 65, "NEAREST vs. LINEAR, repetition, CLAMP and texture completeness.", [
            lead("The filter decides how to sample the texture when the screen pixel does not coincide with the texture pixel. This is the most visible quality decision in the entire renderer."),
            p("TEXTURE_MIN_FILTER works when the texture is zoomed out and MAG_FILTER works when the texture is zoomed in. NEAREST takes the nearest texel and gives sharp, pixel-art edges. LINEAR interpolates four texels and smooths them. Mipmap filters are also available for minification: NEAREST_MIPMAP_NEAREST, LINEAR_MIPMAP_NEAREST, NEAREST_MIPMAP_LINEAR and LINEAR_MIPMAP_LINEAR (trilinear)."),
            p("Wrap specifies what happens outside the range 0-1: REPEAT repeats, CLAMP_TO_EDGE stretches the outermost texel, MIRRORED_REPEAT reflects. In WebGL1, REPEAT and MIRRORED_REPEAT require a power of two; CLAMP_TO_EDGE always works. In WebGL2 all modes work for NPOT."),
            code("JavaScript", "complete texture setup", `gl.bindTexture(gl.TEXTURE_2D, texture);

gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

// mipmaps must exist if MIN_FILTER requires them
gl.generateMipmap(gl.TEXTURE_2D);

// optional: anisotropy, if extension available
const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
if (aniso) {
  const max = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
  gl.texParameterf(
    gl.TEXTURE_2D,
    aniso.TEXTURE_MAX_ANISOTROPY_EXT,
    Math.min(8, max)
  );
}`),
            h("Texture completeness"),
            p("A texture is \"complete\" when it has all the levels required by the filter, consistent dimensions, and the correct format. If you set LINEAR_MIPMAP_LINEAR without generateMipmap, the draw call may draw nothing or sample black — depending on the driver. WebGL does not always report an error, so treat texture configuration as a contract."),
            table(
              ["Filter", "Cost", "Application"],
              [
              ["NEAREST / NEAREST", "The lowest", "Pixel art, data maps, ID."],
              ["LINEAR / LINEAR", "Low", "UI, textures without mipmaps."],
              ["LINEAR_MIPMAP_NEAREST", "Medium", "Faster, visible level jumps."],
              ["LINEAR_MIPMAP_LINEAR", "Higher", "Best quality, trilinear."],
              ["Anisotropy 8–16×", "Supreme", "Angled floors and textures."]
              ]
            ),
            h("Texture state functions"),
            api("WebGLRenderingContext.texParameteri()", "gl.texParameteri(target, pname, param)", "Sets the integer texture parameter: MIN_FILTER, MAG_FILTER, WRAP_S, WRAP_T. For floating point values ​​there is texParameterf. The parameters concern the currently bound texture on the active unit. Changing the filter invalidates any state caching.", []),
            api("WebGLRenderingContext.generateMipmap()", "gl.generateMipmap(target)", "Generates a mipmap string for the bound texture. Requires power of two dimensions in WebGL1 (for NPOT textures the call will give an error). Once generated, you can use mipmap filters. In WebGL2 it also works for NPOT, but texStorage2D with levels can be more efficient.", []),
            api("EXT_texture_filter_anisotropic", "gl.getExtension(\"EXT_texture_filter_anisotropic\")", "Adds anisotropic filtering, which improves the sharpness of textures viewed at an angle. The value is set via texParameterf with TEXTURE_MAX_ANISOTROPY_EXT. Maximum depends on GPU; 4-8 is a reasonable compromise.", []),
            api("WebGLRenderingContext.getTexParameter()", "gl.getTexParameter(target, pname)", "Reads the current texture parameter. Useful for diagnosing and debugging why an image is blurry or repeats itself endlessly. This is not a function to be called every frame.", []),
            note("Mipmaps are not only about quality", "They also reduce the cost of memory cache and eliminate flickering in the distance. A texture without mipmaps on a large object can \"float\" when the camera moves, even with a good linear filter."),
            warn("CLAMP_TO_EDGE does not solve the atlas problem. If the UV coordinates extend beyond the tile, the filter may sample an adjacent image. The separate topic of atlases returns in the lesson about texture units."),
            exercise("Compare filters", "Off the platform, upload a texture with a fine pattern and switch MIN/MAG between NEAREST and LINEAR and mipmaps. Take screenshots close up and far away to see when aliasing occurs.", "Pixel art remains sharp with NEAREST", "In the distance, mipmaps remove flickering", "You know when the texture is incomplete")
          ])
          ]
        },
        {
          title: "Scale and organization",
          lessons: [
          l("g5-03", "Mipmaps, NPOT and texStorage2D", 55, 65, "LOD levels, WebGL1 limitations, and immutable storage in WebGL2.", [
            lead("A mipmap is a pyramid of increasingly smaller copies of a texture. The GPU selects the level based on UV derivatives, so distant surfaces do not flicker."),
            p("Level 0 is the original, level 1 is half size, level 2 is quarter size, etc., up to 1×1. generateMipmap creates the entire string based on level 0. In WebGL1, a texture with mipmaps must have dimensions of a power of two; WebGL2 does not have this limitation, but MAX_TEXTURE_SIZE and memory limits still apply."),
            p("WebGL2 introduces texStorage2D: it allocates immutable storage with a given format and number of levels, and then you fill it with texSubImage2D. This is better for the controller because it knows the size in advance and does not have to reallocate each time it changes. The immutable version is also required for some formats and makes it easier to use array textures."),
            code("JavaScript", "WebGL2: immutable storage and manual levels", `const levels = Math.floor(Math.log2(Math.max(width, height))) + 1;

gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, width, height);

// level 0 — full image
gl.texSubImage2D(
  gl.TEXTURE_2D, 0, 0, 0, width, height,
  gl.RGBA, gl.UNSIGNED_BYTE, image
);

// remaining levels can be generated
gl.generateMipmap(gl.TEXTURE_2D);`),
            h("When mipmaps are harmful"),
            p("For data textures — normals, masks, lookup tables — automatic mipmaps can mix values that must not be averaged. The normal after interpolation requires renominalization, and the binary mask should not have translucent pixels. In such cases, use NEAREST, limit the number of levels, or prepare mipmaps manually."),
            h("Compressed textures"),
            p("The WEBGL_compressed_texture_s3tc, ETC, ASTC and BPTC extensions allow you to upload compressed data, saving memory and bandwidth. Not every browser and GPU supports them, and the formats differ between desktop and mobile. Check getExtension and have a fallback to RGBA. Compression is not \"magic\" — 4×4 blocks can introduce artifacts at the edges."),
            h("Mipmap and storage functions"),
            api("WebGL2RenderingContext.texStorage2D()", "gl.texStorage2D(target, levels, internalFormat, width, height)", "Allocates immutable texture storage. levels specifies the full number of levels (including 0), internalFormat is a typeless format (e.g. RGBA8, SRGB8_ALPHA8, R16F). Once allocated, the dimensions and format cannot be changed — texSubImage2D remains.", []),
            api("WebGL2RenderingContext.texStorage3D()", "gl.texStorage3D(target, levels, internalFormat, width, height, depth)", "Equivalent to TEXTURE_3D and TEXTURE_2D_ARRAY. depth means the number of layers or sections. Required for array textures with multiple layers. Remember that all layers have the same format and dimensions.", []),
            api("WebGLRenderingContext.getParameter(MAX_TEXTURE_SIZE)", "gl.getParameter(gl.MAX_TEXTURE_SIZE)", "The maximum dimension of a 2D texture in pixels. The minimum in WebGL1 is 64, but modern GPUs give 8192-16384. For array textures check MAX_ARRAY_TEXTURE_LAYERS and for 3D check MAX_3D_TEXTURE_SIZE.", []),
            api("WebGLRenderingContext.activeTexture()", "gl.activeTexture(gl.TEXTURE0 + unit)", "Selects the texture unit on which bindTexture, texImage2D and texParameteri will be executed. The number of units is MAX_COMBINED_TEXTURE_IMAGE_UNITS (at least 8 in WebGL1, 32 in WebGL2). Without activeTexture, all operations are on unit 0.", []),
            note("Mipmap and LOD bias", "In GLSL ES 3.00 you can use textureLod or texture(..., bias) to offset the mipmap level. This is useful for blur, sharpness and effects, but won't fix bad filtering or missing levels."),
            warn("Don't generate mipmaps for render target textures that are updated every frame unless you really need it. generateMipmap is an additional pass and synchronization. In post-processing, a separate, smaller texture is often enough."),
            exercise("Pyramid by hand", "Off-platform, upload a 256×256 texture and check the number of levels via log2. Then use texStorage2D and texSubImage2D for level 0 and generate the rest. Compare the behavior with texImage2D + generateMipmap.", "The number of levels is correct", "Mipmap filters work", "You understand why storage is immutable")
          ]),
          l("g5-04", "Texture units and atlas", 60, 70, "Multiple textures in one shader, UV atlas and texture arrays.", [
            lead("One texture is rare. The material has albedo, normal, roughness and AO. Each of them takes up a texture unit and its own sampler."),
            p("The texture unit is a slot. First activeTexture(TEXTURE0 + n), then bindTexture, and finally uniform1i(sampler, n). The uniform number is not a texture object, but a slot index. You can use as many textures as MAX_TEXTURE_IMAGE_UNITS in one draw call (minimum 8 in WebGL1, 16 in WebGL2) — but each sampler takes a unit."),
            code("JavaScript", "three material textures in one shader", `function bindMaterial(material) {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, material.albedo);
  gl.uniform1i(uAlbedo, 0);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, material.normal);
  gl.uniform1i(uNormalMap, 1);

  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, material.roughness);
  gl.uniform1i(uRoughness, 2);
}`),
            h("Atlas: multiple images in one texture"),
            p("Atlas packs several textures into one large image. Advantage: fewer binding changes and the possibility of batching. Cost: UV coordinates must be moved and scaled to the tile, and the filter may \"leak\" from adjacent tiles. Add padding (minimum 1-2 px, more for mipmaps) or use CLAMP and manually limit UV."),
            code("GLSL ES 3.00", "UV from the atlas passed as offset and scale", `uniform vec4 uUvRect; // x, y, width, height in the atlas

in vec2 vUv;
out vec4 outColor;

void main() {
  vec2 uv = uUvRect.xy + vUv * uUvRect.zw;
  outColor = texture(uAtlas, uv);
}`),
            h("Texture arrays instead of atlas"),
            p("In WebGL2 you can use TEXTURE_2D_ARRAY: multiple layers of the same size and format, sampled by sampler2DArray. The layer is an integer index, so there is no bleeding between images. This is great for terrain, lids and material variants. Requires texStorage3D and shader with texture(sampler2DArray, vec3(uv, layer))."),
            code("GLSL ES 3.00", "texture array sampling", `#version 300 es
precision highp float;

uniform sampler2DArray uLayers;

in vec3 vUvLayer; // uv.xy + layer
out vec4 outColor;

void main() {
  outColor = texture(uLayers, vUvLayer);
}`),
            h("Functions of units and atlases"),
            api("WebGLRenderingContext.activeTexture()", "gl.activeTexture(unit)", "Sets the active texture unit. All subsequent texture operations apply to this entity. unit is a constant TEXTURE0…TEXTUREn, not a number. After changing a unit, the binding of the previous one remains saved in the context.", []),
            api("WebGLRenderingContext.uniform1i() — sampler", "gl.uniform1i(location, textureUnit)", "Assigns a unit number to the sampler. Sampler2D in the shader refers to a slot, not an object. If you set it to 0, the shader will read from unit 0 — even if you bound the texture to unit 1.", []),
            api("WebGL2RenderingContext.texImage3D()", "gl.texImage3D(target, level, internalFormat, width, height, depth, border, format, type, pixels)", "Loads data into a 3D texture or array texture layer. depth is the number of layers. For array use TEXTURE_2D_ARRAY and texStorage3D — single calls to texImage3D are possible but less efficient.", []),
            api("WebGL2RenderingContext.texelFetch()", "texelFetch(sampler, ivec2 coord, int lod) → vec4", "Reads accurate texel without filtering and without UV normalization. Coordinates are integer within the texture size. Useful for data, atlases and vertex pulling techniques. Not available in WebGL1.", []),
            note("Sort by textures, not just shaders", "Each texture change is a state change that may force synchronization. The renderer should group objects by material, and within a material, by mesh. Atlas and texture arrays reduce the number of these changes."),
            warn("Do not bind the same texture as a render target and sampling source in the same draw call. This is a feedback loop — WebGL will either report INVALID_OPERATION or give an undefined result. Use two textures and swap them (ping-pong)."),
            exercise("Atlas without bleeding", "Outside the platform, combine four 128×128 images into a 2×2 atlas with 4 px padding and draw four squares with different UVs. Check whether the linear filter and mipmaps do not show adjacent tiles.", "UVs hit the center of the tiles", "Padding eliminates leakage", "Mipmaps do not mix images")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: textures",
      questions: [
        {
          q: "What is UNPACK_FLIP_Y_WEBGL for?",
          options: ["Rotates the texture 90°", "Flips lines on upload, aligning the layout to WebGL", "Enables mipmaps", "Changes the format to sRGB"],
          answer: 1,
          explain: "Images in the browser start at the top and WebGL starts at the bottom left. The flag reverses lines during upload."
        },
        {
          q: "When is a texture incomplete?",
          options: ["When it has too few pixels", "When the mipmap filter requires levels that do not exist", "When using LINEAR", "When it has an alpha channel"],
          answer: 1,
          explain: "The filter type LINEAR_MIPMAP_LINEAR requires the full mipmap string. The texture is not complete without it."
        },
        {
          q: "What do you pass to uniform1i for sampler2D?",
          options: ["WebGLTexture object", "The texture unit number", "Texture size", "Program ID"],
          answer: 1,
          explain: "The sampler points to the texture slot (0, 1, 2…), not the object. You bind the texture on this slot using activeTexture + bindTexture."
        },
        {
          q: "Why might an atlas require padding?",
          options: ["To increase memory", "So that the filter does not sample the adjacent tile", "To force mipmaps", "To change the format"],
          answer: 1,
          explain: "Linear filtering and mipmaps extend beyond the tile. Padding (or CLAMP) prevents adjacent images from \"leaking\"."
        }
      ]
    }
  });
})();
