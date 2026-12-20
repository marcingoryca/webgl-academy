/* TRIAD — English course: Post-processing (pro) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "post",
    title: "Post-processing",
    subtitle: "Full-screen passes, ping-pong, bloom and screen effects.",
    level: "Advanced",
    hours: 4,
    palette: ["#0e7490","#a855f7"],
    motif: "post",
    icon: "image",
    description: "Once the scene is rendered, the image becomes a texture you can work with. The course shows how to build a chain of effects: from full-screen triangle through render targets to bloom, FXAA and SSAO.",
    outcomes: [
      "You are drawing a full-screen pass with no scene geometry.",
      "You are building a chain of double-buffered render targets.",
      "You implement bloom, FXAA and understand the idea of ​​SSAO."
    ],
    modules: [
        {
          title: "Screen as a texture",
          lessons: [
          l("g9-01", "Full screen triangle", 50, 60, "Why a triangle and not a quad, and how to avoid matrices.", [
            lead("Post-processing begins with one draw call that fills the screen. It doesn't need a camera or a model — just a triangle in clip space."),
            p("The simplest full-screen pass is either a quad of two triangles or a single large triangle. The triangle is better: three vertices instead of six, no diagonal seam, and less work to rasterize the edges. You place the vertices in the NDC so that they cover the entire screen: (-1,-1), (3,-1), (-1,3). The fragment shader calculates the UV from the position anyway."),
            code("GLSL ES 3.00", "fullscreen vertex shader", `#version 300 es

out vec2 vUv;

void main() {
  // triangle including NDC: (-1,-1), (3,-1), (-1,3)
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );

  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}`),
            p("In WebGL2 you can use gl_VertexID and you don't need any buffer or VAO. In WebGL1 you must have an attribute with three positions or generate a quad. This is one of the few cases where drawing without vertex data is fully correct."),
            code("GLSL ES 3.00", "fragment shader with sepia effect", `#version 300 es
precision highp float;

uniform sampler2D uScene;
uniform float uTime;

in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 color = texture(uScene, vUv);

  vec3 sepia = vec3(
    dot(color.rgb, vec3(0.393, 0.769, 0.189)),
    dot(color.rgb, vec3(0.349, 0.686, 0.168)),
    dot(color.rgb, vec3(0.272, 0.534, 0.131))
  );

  outColor = vec4(mix(color.rgb, sepia, 0.8), 1.0);
}`),
            h("State during a full-screen pass"),
            p("Turn off the depth test and culling, set the viewport to the entire canvas and bind the target framebuffer. If you don't do this, the triangle may be rejected by culling or obscured by the leftover depth buffer. After the pass, restore the state that the rest of the renderer expects."),
            code("JavaScript", "safe drawing fullscreen", `gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
gl.disable(gl.DEPTH_TEST);
gl.disable(gl.CULL_FACE);
gl.disable(gl.BLEND);

gl.useProgram(postProgram);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
gl.uniform1i(uScene, 0);

gl.bindVertexArray(emptyVao); // WebGL2: an empty VAO is enough
gl.drawArrays(gl.TRIANGLES, 0, 3);
gl.bindVertexArray(null);`),
            h("Functions and concepts"),
            api("gl_VertexID", "gl_VertexID (GLSL ES 3.00)", "Built-in vertex number in draw call. In WebGL2 it allows you to generate a full screen triangle without a buffer. Not available in WebGL1 — must use attribute or extension.", []),
            api("WebGL2RenderingContext.bindVertexArray(null)", "gl.bindVertexArray(null)", "In WebGL2, a draw call requires some VAO, even if the shader does not read the attributes. An empty VAO is correct. In WebGL1, the default VAO always exists.", []),
            api("WebGLRenderingContext.disable()", "gl.disable(gl.DEPTH_TEST)", "Disables the depth test for the screen pass. The full-screen triangle has a fixed depth and should not be compared to the rest of the scene. Remember to restore when you're done.", []),
            api("texture() in the fragment shader", "texture(uScene, vUv)", "Samples the texture of the scene. vUv must be in the range 0-1; outside of it the behavior depends on wrap. For render targets, set CLAMP_TO_EDGE so that the edges do not repeat the image.", []),
            note("UV and orientation", "The render target's texture originates from the bottom left corner, so vUv = 0 corresponds to the bottom. If the image is inverted, either invert the UV in the shader or keep it in mind when uploading. Don't mix conventions in different effects."),
            warn("Do not leave scissor or blending on after the effect. The next frame can inherit the state and draw only in the slice, or mix colors in unexpected ways."),
            exercise("First effect", "Off the platform, render the scene to a texture and apply a sepia effect to it. Check if the full screen triangle covers the entire canvas and if you return to normal after the effect.", "The image fills the screen seamlessly", "The effect does not depend on the camera", "The state is restored after the run")
          ]),
          l("g9-02", "Ping-pong and the render target chain", 60, 70, "Two buffers, no feedback and size management.", [
            lead("Chaining effects require two textures. You render from one, save to the other, replace and repeat."),
            p("You cannot sample a texture that you are also rendering to. Therefore, you maintain a pair of render targets A and B. Pass 1 reads the scene and writes to A. Pass 2 reads A and writes to B. Pass 3 reads B and writes to A. Finally, you composite the result to the screen. It's ping-pong."),
            code("JavaScript", "render target pair class", `function createPair(gl, width, height) {
  return {
    a: createRenderTarget(gl, width, height),
    b: createRenderTarget(gl, width, height),
    width,
    height
  };
}

function swap(pair) {
  const tmp = pair.a;
  pair.a = pair.b;
  pair.b = tmp;
}

function resizePair(gl, pair, width, height) {
  if (pair.width === width && pair.height === height) return;
  destroyTarget(gl, pair.a);
  destroyTarget(gl, pair.b);
  pair.a = createRenderTarget(gl, width, height);
  pair.b = createRenderTarget(gl, width, height);
  pair.width = width;
  pair.height = height;
}`),
            h("Effect Chain"),
            steps(
              "Render the scene to the scene target.",
              "Brightness pass: scene → A.",
              "Horizontal blur: A → B.",
              "Vertical blur: B → A.",
              "Composite: scene + A → screen, with tonemapping."
            ),
            p("Each run is a full-screen triangle and program change. The cost depends on the resolution and number of samples. It is worth using smaller textures for blurring (half resolution), and full resolution only for the final composition. Remember the UV aspect ratio when resizing."),
            code("JavaScript", "bloom chain without feedback", `renderSceneTo(sceneTarget);

// bright pass
bindTarget(brightTarget);
drawFullscreen(brightProgram, sceneTarget.color);

// blur H
bindTarget(blurTargetA);
drawFullscreen(blurProgram, brightTarget.color, { direction: [1, 0] });

// blur V
bindTarget(blurTargetB);
drawFullscreen(blurProgram, blurTargetA.color, { direction: [0, 1] });

// composite to screen
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
drawComposite(sceneTarget.color, blurTargetB.color);`),
            h("Render target functions"),
            api("WebGLRenderingContext.framebufferTexture2D()", "gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)", "Connects a texture as a color target. In the effects chain, each target has its own texture. After resizing, you need to disconnect the old texture and connect a new one or recreate the framebuffer.", []),
            api("WebGLRenderingContext.clear() — offscreen target", "gl.clear(gl.COLOR_BUFFER_BIT)", "Clears the currently bound framebuffer. If you forget to clear the target, you will see remnants of the previous frame. For targets without depth, there is no point in clearing DEPTH_BUFFER_BIT.", []),
            api("WebGLRenderingContext.texParameteri() — CLAMP_TO_EDGE", "gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)", "For screen textures, set CLAMP_TO_EDGE on both axes. REPEAT when sampling out of range may repeat the image and create strange banding at the edges.", []),
            note("Effect resolution", "Bloom and SSAO are often counted at half resolution. This reduces the fill rate cost and smoothes the result. Composite in full resolution so as not to lose the sharpness of the scene."),
            warn("Changing the canvas size requires recreating all targets. If you just change the viewport, the textures will remain old and the image will be stretched or incomplete. Connect resize to the string just like you would to the scene."),
            exercise("Two effects", "Outside the platform, build a chain: scene → sepia → blur → screen. Use two targets and swap them. Check for INVALID_OPERATION errors and that resize does not corrupt the image.", "No feedback", "Chain works after resize", "Each effect has its own program")
          ])
          ]
        },
        {
          title: "Effects",
          lessons: [
          l("g9-03", "Bloom, HDR and tonemapping", 65, 75, "Highlights, blur and dynamic range compression.", [
            lead("Bloom makes light areas \"glow\". This doesn't blur the entire image, it just isolates the bright pixels, blurs them and adds them back."),
            p("In an HDR scene, values ​​may exceed 1. Bright pass leaves only those above the threshold, often with a soft transition. Then it blurs them with several passes (preferably separable Gaussian) and adds them to the original. Finally, tonemapping compresses the whole thing to 0-1 and encodes it to sRGB."),
            code("GLSL ES 3.00", "bright pass with soft threshold", `uniform sampler2D uScene;
uniform float uThreshold;
uniform float uSoftKnee;

in vec2 vUv;
out vec4 outColor;

void main() {
  vec3 c = texture(uScene, vUv).rgb;
  float brightness = max(c.r, max(c.g, c.b));
  float knee = uThreshold * uSoftKnee;
  float soft = clamp(brightness - uThreshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.0001);
  float contribution = max(soft, brightness - uThreshold) / max(brightness, 0.0001);
  outColor = vec4(c * contribution, 1.0);
}`),
            code("GLSL ES 3.00", "separable Gaussian blur 9 samples", `uniform sampler2D uSource;
uniform vec2 uDirection; // (1/w, 0) or (0, 1/h)

in vec2 vUv;
out vec4 outColor;

void main() {
  float weights[5] = float[](0.227027, 0.194594, 0.121621, 0.054054, 0.016216);
  vec3 sum = texture(uSource, vUv).rgb * weights[0];

  for (int i = 1; i < 5; i++) {
    vec2 offset = uDirection * float(i);
    sum += texture(uSource, vUv + offset).rgb * weights[i];
    sum += texture(uSource, vUv - offset).rgb * weights[i];
  }

  outColor = vec4(sum, 1.0);
}`),
            h("Why separable"),
            p("2D blur of radius r requires (2r+1)² samples. Splitting into two 1D passes gives 2(2r+1) samples — at r = 4 it's 81 versus 18. Therefore, any serious blur in post-processing is separable. You can also use downsampling and blur smaller textures."),
            table(
              ["Stage", "Resolution", "Notes"],
              [
              ["HDR scene", "full", "RGBA16F, values > 1."],
              ["Bright pass", "1/2", "Threshold and soft knee."],
              ["Blur H", "1/2", "Horizontal direction."],
              ["Blur V", "1/2", "Vertical direction."],
              ["Composite", "full", "Scene + bloom, tonemapping, sRGB."]
              ]
            ),
            h("Bloom functions"),
            api("EXT_color_buffer_float", "gl.getExtension(\"EXT_color_buffer_float\")", "Required for rendering to RGBA16F/RGBA32F in WebGL2. Without this, the HDR framebuffer may be incomplete. Also check the possibility of blending to floats if you are combining passes.", []),
            api("texture() with bias", "texture(uSource, uv, bias)", "The third argument shifts the mipmap level. Rarely needed in bloom, but useful for blurring based on mipmaps. Requires a mipmap texture and a mipmap filter.", []),
            api("smoothstep()", "smoothstep(edge0, edge1, x)", "Soft fret transition. The bright pass allows you to avoid a sharp brightness cut that looks like a halo. Be careful with edge0 == edge1.", []),
            note("Bloom is not fog", "Adding blur to the entire image creates a \"fog\" and gray effect. Bright pass and additive composition are key. It's also a good idea to limit bloom to bright light sources, not the entire scene."),
            warn("Tonemapping must be the last step before sRGB. If you apply bloom after tonemapping, the bright areas will lose range and the effect will be flat. Order: linear light → bloom → tonemap → sRGB."),
            exercise("Bloom at half resolution", "Apart from the platform, add a bright object to the scene (e.g. an emission ball) and implement bloom. Compare full-res and half-res versions in terms of quality and frame time.", "Bright areas glow", "Dark ones stay dark", "Tonemapping comes last")
          ]),
          l("g9-04", "FXAA, SSAO and screen effects", 70, 75, "Cheap anti-aliasing and approximate contact shadows.", [
            lead("Post-processing does more than just beautify. FXAA smoothes edges without MSAA, and SSAO adds a shadow in the bends of geometry that is absent in classic lighting."),
            p("FXAA analyzes the luminance of adjacent pixels and shifts the sample along the edges. It works in one pass, is cheap, but blurs small details and text. SSAO samples the depth buffer around the pixel, compares the depths, and estimates how many rays have been obscured. The result is multiplied by the ambient, rarely by the entire lighting."),
            code("GLSL ES 3.00", "simplified FXAA (luminance)", `uniform sampler2D uScene;
uniform vec2 uTexel;

in vec2 vUv;
out vec4 outColor;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec3 nw = texture(uScene, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
  vec3 ne = texture(uScene, vUv + vec2( 1.0, -1.0) * uTexel).rgb;
  vec3 sw = texture(uScene, vUv + vec2(-1.0,  1.0) * uTexel).rgb;
  vec3 se = texture(uScene, vUv + vec2( 1.0,  1.0) * uTexel).rgb;
  vec3 m  = texture(uScene, vUv).rgb;

  float lNW = luma(nw), lNE = luma(ne), lSW = luma(sw), lSE = luma(se), lM = luma(m);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  float range = lMax - lMin;

  if (range < 0.08) {
    outColor = vec4(m, 1.0);
    return;
  }

  vec2 dir = vec2(
    -((lNW + lNE) - (lSW + lSE)),
     ((lNW + lSW) - (lNE + lSE))
  );
  float dirReduce = max((lNW + lNE + lSW + lSE) * 0.25 * 0.125, 1.0 / 128.0);
  float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
  dir = clamp(dir * rcpDirMin, -8.0, 8.0) * uTexel;

  vec3 a = 0.5 * (
    texture(uScene, vUv + dir * (1.0 / 3.0 - 0.5)).rgb +
    texture(uScene, vUv + dir * (2.0 / 3.0 - 0.5)).rgb
  );
  vec3 b = a * 0.5 + 0.25 * (
    texture(uScene, vUv - dir * 0.5).rgb +
    texture(uScene, vUv + dir * 0.5).rgb
  );

  float lB = luma(b);
  outColor = vec4((lB < lMin || lB > lMax) ? a : b, 1.0);
}`),
            h("SSAO in short"),
            p("For each pixel, you recreate the position in depth view space, build sample hemispheres around the normal, and see how many of them are obscured by geometry. You blur the result because raw SSAO is grainy. You need a buffer of normals or a depth normal reconstruction. The cost increases with the number of samples — 8-16 is a typical compromise."),
            code("GLSL ES 3.00", "SSAO sketch with hemispherical samples", `uniform sampler2D uDepth;
uniform sampler2D uNoise;
uniform vec3 uKernel[16];
uniform mat4 uProjection;
uniform vec2 uResolution;

float reconstructZ(vec2 uv) {
  float d = texture(uDepth, uv).r;
  vec4 clip = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  vec4 view = inverse(uProjection) * clip;
  return view.z / view.w;
}

float ao(vec3 viewPos, vec3 normal, vec2 uv) {
  float occlusion = 0.0;
  for (int i = 0; i < 16; i++) {
    vec3 samplePos = viewPos + uKernel[i] * 0.5;
    vec4 projected = uProjection * vec4(samplePos, 1.0);
    vec2 sampleUv = projected.xy / projected.w * 0.5 + 0.5;
    float sampleDepth = reconstructZ(sampleUv);
    float rangeCheck = smoothstep(0.0, 1.0, 0.5 / abs(viewPos.z - sampleDepth));
    occlusion += (sampleDepth <= samplePos.z + 0.02 ? 1.0 : 0.0) * rangeCheck;
  }
  return 1.0 - occlusion / 16.0;
}`),
            h("Effect functions"),
            api("sampler2D — depth read", "uniform sampler2D uDepth; texture(uDepth, uv).r", "The depth in the texture is stored in the range 0–1. To reconstruct a position, it must be linearized using near/far or the projection matrix must be inverted. SSAO requires a depth texture, not a regular buffer.", []),
            api("inverse() (GLSL ES 3.00)", "inverse(mat4) → mat4", "Inverts the matrix in the shader. Convenient for position reconstruction, but expensive — better to pass inverse projection as a uniform if you use it for each pixel.", []),
            api("textureOffset()", "textureOffset(sampler, uv, ivec2 offset) → vec4", "Samples with total offset in texels. Useful in filters and effects where you want to avoid rounding errors. Requires WebGL2.", []),
            note("Effect order", "FXAA works best at the end, after tonemapping, when the image is already in sRGB. SSAO must be calculated before lighting or as an ambient multiplier. Bloom before tonemapping. The wrong order can destroy the profit from each effect."),
            warn("Screen effects will not replace geometry. SSAO doesn't create true shadows, FXAA won't fix missing MSAA in a high contrast scene, and bloom won't add light sources. Use them consciously."),
            exercise("FXAA and SSAO", "Off-platform, add FXAA to the scene with sharp edges and compare to the version without. Then implement simplified depth-based SSAO and apply it to ambient only. Note where artifacts appear.", "FXAA smoothes the edges without blurring the overall image", "SSAO darkens the refractions", "Effects no longer break after resize")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: post-processing",
      questions: [
        {
          q: "Why is a triangle used for a full-screen pass and not a quad?",
          options: ["Required by WebGL", "Fewer vertices and no diagonal seam", "Gives better color", "Avoids textures"],
          answer: 1,
          explain: "The triangle covers the screen with three vertices and has no internal edge to cause a seam."
        },
        {
          q: "What is ping-pong?",
          options: ["On drawing two scenes", "On alternating use of two targets so as not to sample the target", "On double depth buffer", "On two shaders"],
          answer: 1,
          explain: "You cannot read and write the same texture in one pass. Two targets alternately solve the problem."
        },
        {
          q: "When is tonemapping performed in a pipeline with bloom?",
          options: ["Before bright pass", "After bloom, before sRGB encoding", "After sRGB", "In the vertex shader"],
          answer: 1,
          explain: "Bloom works on HDR values. Tonemapping compresses everything to 0-1 at the end, before presenting in sRGB."
        },
        {
          q: "What is the difference between SSAO and shadow map?",
          options: ["SSAO uses geometry, depth shadow map", "SSAO zooms in on ambient occlusion from deep within the screen, shadow map counts light visibility", "There is no difference", "SSAO only works in 2D"],
          answer: 1,
          explain: "SSAO is an on-screen approximation of contact shadows for ambient. The shadow map is the actual pass from the light's perspective."
        }
      ]
    }
  });
})();
