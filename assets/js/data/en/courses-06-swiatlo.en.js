/* TRIAD — English course: Lighting (core) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "swiatlo",
    title: "Lighting",
    subtitle: "Phong model, multiple lights, gamma, HDR and the first shadow maps.",
    level: "Intermediate",
    hours: 4,
    palette: ["#ca8a04","#0d9488"],
    motif: "light",
    icon: "sun",
    description: "A course on how an image is created from normal directions and materials. From classic Phong through multiple lights and linear color space to a PCF shadow map.",
    outcomes: [
      "You count Phong and Blinn-Phong lighting in the fragment shader.",
      "You handle multiple lights without recompiling shaders.",
      "You work in a linear space and you know why HDR and shadow maps are needed."
    ],
    modules: [
        {
          title: "Lighting model",
          lessons: [
          l("g6-01", "Phong and Blinn-Phong step by step", 60, 70, "Ambient, diffuse, specular and half vector.", [
            lead("Lighting in WebGL is an equation in the shader, not an API function. You have normal, light direction, camera direction, and material — the rest is math."),
            p("The Phong model divides light into three components. Ambient is a solid base that pretends to be global reflections. Diffuse depends on the angle between the normal and the light direction (dot). Specular depends on the angle between the normal and the half vector (Blinn-Phong) or the reflected ray (classical Phong). You multiply the sum by the color of the material."),
            code("GLSL ES 3.00", "Blinn-Phong for one directional light", `#version 300 es
precision highp float;

in vec3 vWorldPosition;
in vec3 vNormal;

uniform vec3 uCameraPosition;
uniform vec3 uLightDirection; // the direction in which the light shines
uniform vec3 uLightColor;
uniform vec3 uBaseColor;
uniform float uShininess;

out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 l = normalize(-uLightDirection);
  vec3 v = normalize(uCameraPosition - vWorldPosition);
  vec3 h = normalize(l + v);

  float ndotl = max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, h), 0.0), uShininess);

  vec3 ambient = uBaseColor * 0.08;
  vec3 diffuse = uBaseColor * uLightColor * ndotl;
  vec3 specular = uLightColor * spec * 0.35;

  outColor = vec4(ambient + diffuse + specular, 1.0);
}`),
            h("Light direction vs. position"),
            p("Directional light (sun) only has direction. The point light has a position, so for each fragment you calculate the vector to the light and the attenuation from the distance. Spot light adds a cone and two angles. Mixing these types in one shader requires a unified data structure or separate branches."),
            code("GLSL ES 3.00", "spotlight with attenuation", `vec3 lightVector = uLightPosition - vWorldPosition;
float distance = length(lightVector);
vec3 l = lightVector / max(distance, 0.0001);

float attenuation = 1.0 / (1.0 + 0.09 * distance + 0.032 * distance * distance);
vec3 diffuse = uBaseColor * uLightColor * max(dot(n, l), 0.0) * attenuation;`),
            h("Vectors and mathematical functions"),
            api("dot() (GLSL)", "dot(a, b) → float", "Scalar product. For normalized vectors it gives the cosine of the angle: 1 if consistent, 0 if perpendicular, -1 if opposite. In diffuse lighting, max(dot(n, l), 0.0) is used to cut off the light from behind.", []),
            api("reflect() (GLSL)", "reflect(I, N) → vecN", "Reflects the incident vector I relative to the normal N. Used in classic Phong and environment reflections. In Blinn-Phong they are replaced by a half vector, which is cheaper and gives a wider highlight.", []),
            api("pow() (GLSL)", "pow(x, y) → float", "Exponentiation. In specular, the shininess exponent controls the size of the reflex: a larger value means smaller, sharper. For x < 0 the result is undefined, so first max(dot, 0.0).", []),
            api("normalize() (GLSL)", "normalize(v) → vecN", "Normalizes a vector. The normal after interpolation does not have length 1, and the vector to the camera and light must be normalized after subtracting the position. Lack of normalization results in too dark or too bright lighting.", []),
            table(
              ["Ingredient", "Pattern", "What pretends"],
              [
              ["Ambient", "base * ambientColor", "Ambient light, no direction."],
              ["Diffuse", "base * light * max(dot(n,l),0)", "Diffuse reflection from a matte surface."],
              ["Specular", "light * pow(max(dot(n,h),0), shininess)", "Shine, reflection from the source."],
              ["Attenuation", "1 / (1 + a·d + b·d²)", "Light decay with distance."]
              ]
            ),
            note("Physics or impression?", "Phong is not physically correct, but it is fast and predictable. PBR (GGX, Fresnel) produces better materials, but requires more calculations and data. To start with, Phong is enough to understand directions and normals."),
            warn("The color of light and material multiplies in linear space. If the texture is sRGB and you don't convert it to linear, highlights and shadows will look \"burnt out\". This is the topic of the next lesson, but it is worth remembering now."),
            exercise("Visualize normal", "Off the platform, display normals as color (n * 0.5 + 0.5) and compare to Phong's lighting. Check that the vectors are normalized and that the light is not shining \"from the inside\" of the model.", "Normals have length 1", "The light direction is consistent", "The highlight moves with the camera or light as expected")
          ]),
          l("g6-02", "Multiple lights without recompilation", 60, 65, "Structure array, fixed limit loops and light types.", [
            lead("A scene needs more than one light: sun, lamp, backlight. The shader should handle a variable number of them without recompiling each change."),
            p("The simplest solution is a uniform array of fixed size, e.g. 8 lights, plus an active counter. The loop in GLSL ES 1.00 must have a fixed limit, so you iterate to MAX_LIGHTS and stop at uLightCount. In WebGL2 you can use a dynamic condition, but uniform limits and performance still apply."),
            code("GLSL ES 3.00", "multiple spotlights in one loop", `const int MAX_LIGHTS = 8;

struct Light {
  vec3 position;
  vec3 color;
  float intensity;
  float range;
};

uniform Light uLights[MAX_LIGHTS];
uniform int uLightCount;

vec3 shade(vec3 n, vec3 worldPos, vec3 base) {
  vec3 result = base * 0.06;

  for (int i = 0; i < MAX_LIGHTS; i++) {
    if (i >= uLightCount) break;

    vec3 toLight = uLights[i].position - worldPos;
    float dist = length(toLight);
    vec3 l = toLight / max(dist, 0.0001);

    float ndotl = max(dot(n, l), 0.0);
    float falloff = clamp(1.0 - dist / uLights[i].range, 0.0, 1.0);
    result += base * uLights[i].color * uLights[i].intensity * ndotl * falloff * falloff;
  }

  return result;
}`),
            h("Data structure on the JS side"),
            p("Structure array locations have names like uLights[0].position. You can download them once and only update active items. Note that the compiler may remove unused fields or entire array elements — getUniformLocation will then return null. Don't treat this as an error, but make a note in the log if you expected something different."),
            code("JavaScript", "update light board", `const lightLocations = [];
for (let i = 0; i < MAX_LIGHTS; i++) {
  lightLocations.push({
    position: gl.getUniformLocation(program, "uLights[" + i + "].position"),
    color: gl.getUniformLocation(program, "uLights[" + i + "].color"),
    intensity: gl.getUniformLocation(program, "uLights[" + i + "].intensity"),
    range: gl.getUniformLocation(program, "uLights[" + i + "].range")
  });
}

function uploadLights(lights) {
  gl.uniform1i(uLightCount, Math.min(lights.length, MAX_LIGHTS));
  lights.slice(0, MAX_LIGHTS).forEach((light, i) => {
    const loc = lightLocations[i];
    gl.uniform3fv(loc.position, light.position);
    gl.uniform3fv(loc.color, light.color);
    gl.uniform1f(loc.intensity, light.intensity);
    gl.uniform1f(loc.range, light.range);
  });
}`),
            h("Light types in one shader"),
            list(
              "<strong>Directional</strong> — position doesn't matter, what matters is direction. Good for the sun and moon.",
              "<strong>Spot</strong> — position, color, intensity and range. Attenuation from a distance.",
              "<strong>Spot</strong> — like spot plus direction, internal and external angle. Use smoothstep for a soft cone.",
              "<strong>Emissive</strong> — do not illuminate other objects, only add color. No loops required."
            ),
            api("WebGLRenderingContext.getUniformLocation() — arrays", "gl.getUniformLocation(program, \"uLights[0].position\")", "For an array of structures, the name contains the index. The locations of individual fields may differ and the compiler may remove unused ones. Download them once and store them in a structure corresponding to the data.", []),
            api("WebGLRenderingContext.uniform1i() — counter", "gl.uniform1i(location, count)", "The number of active lights is the usual int uniform. You update it when the scene changes, not every frame. The shader must protect the loop from exceeding the limit — count outside the range results in undefined behavior.", []),
            api("WebGLRenderingContext.uniform3fv()", "gl.uniform3fv(location, array)", "Inserts three numbers. For a single light you can use uniform3f, but for an array of lights the v variant with Float32Array is more convenient and faster. Watch out for the order: position, color, intensity, range.", []),
            note("The uniform limit is real", "Each light uses several vectors. With 16 lights and extensive material you can exceed MAX_FRAGMENT_UNIFORM_VECTORS. Then either reduce the number of lights or move the data to UBO (WebGL2) or a data texture."),
            warn("An eight-light loop does not mean eight lights in the scene. If uLightCount = 0, you iterate until break anyway — and on some GPUs, branching in the shader is expensive. Consider separate shader variants for the number of lights or ubo with a counter."),
            exercise("Two types of light", "Beyond the platform, add a directional sun and a spotlight to the scene. Implement separate shadeDirectional and shadePoint functions and then combine the results. Check that the attenuation does not cause a sudden cut-off at the edge of the range.", "Both lights add up correctly", "Lamp range fades out smoothly", "The number of lights does not require recompilation")
          ])
          ]
        },
        {
          title: "Color and shadows",
          lessons: [
          l("g6-03", "Gamma, linear space and HDR", 65, 70, "Why sRGB mixing spoils the image and how to implement tonemapping.", [
            lead("Color in texture and color in light are two different spaces. If you mix them up, the shadows will become too dark and the highlights will become \"plastic\"."),
            p("Albedo textures are usually written in sRGB: values ​​0–255 describe perception, not proportional energy. Lighting matters in linear space. Correct pipeline: load sRGB, convert to linear, perform all calculations, and finally encode the result to sRGB. In WebGL2 you can use the SRGB8_ALPHA8 formats, which do conversion during sampling — then the shader becomes linear."),
            code("GLSL ES 3.00", "manual sRGB conversion and tonemapping", `vec3 srgbToLinear(vec3 c) {
  return mix(
    c / 12.92,
    pow((c + 0.055) / 1.055, vec3(2.4)),
    step(vec3(0.04045), c)
  );
}

vec3 linearToSrgb(vec3 c) {
  return mix(
    c * 12.92,
    pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055,
    step(vec3(0.0031308), c)
  );
}

vec3 aces(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}`),
            h("HDR: Values greater than 1"),
            p("In the real world, light can be much brighter than the white of the screen. HDR works by having the shader write values ​​> 1 to a floating point buffer, and only then tonemapping maps them to 0-1. In WebGL2, this requires the EXT_color_buffer_float extension for render targets float and RGBA16F/RGBA32F textures. Finally, the image is encoded to sRGB because canvas expects components in this space."),
            code("JavaScript", "render target HDR in WebGL2", `const ext = gl.getExtension("EXT_color_buffer_float");
if (!ext) throw new Error("No float render targets");

const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

const fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
gl.framebufferTexture2D(
  gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0
);`),
            table(
              ["Stage", "Space", "Note"],
              [
              ["Albedo texture", "sRGB", "Convert on downsampling or via SRGB8 format."],
              ["Light calculations", "linear", "Add, multiply, don't encode to sRGB inside."],
              ["Render target HDR", "linear, float", "Values > 1 are allowed."],
              ["Tonemapping", "linear → 0–1", "ACES, Reinhard, filmic."],
              ["Presentation", "sRGB", "The final encoding or SRGB8 format of the canvas."]
              ]
            ),
            h("Color functions"),
            api("WebGL2RenderingContext.texStorage2D() — SRGB8_ALPHA8", "gl.texStorage2D(gl.TEXTURE_2D, levels, gl.SRGB8_ALPHA8, w, h)", "The sRGB internal format causes sampling to return linear values and the shader output is encoded to sRGB. This is the most convenient way to maintain the correct space without manual conversions. In WebGL1 the equivalent is EXT_sRGB.", []),
            api("EXT_color_buffer_float", "gl.getExtension(\"EXT_color_buffer_float\")", "Enables rendering to floating point textures (RGBA16F, RGBA32F, R11F_G11F_B10F). Without it, a framebuffer with float may be incomplete. Also check EXT_float_blend if you want to blend to floats.", []),
            api("pow() i mix()", "mix(a, b, t) → vecN", "mix interpolates between a and b with a t factor. In sRGB conversion, it combines two variants of the curve depending on the threshold. Be careful with negative values ​​- they should be trimmed to 0 after tonemapping.", []),
            note("Canvas also has space", "The browser treats the canvas content as sRGB. If you write linear values ​​to it without encoding, the image will be too dark. The default framebuffer does not do automatic conversion except when you use the sRGB format — and even that depends on the implementation."),
            warn("Tonemapping will not fix bad lighting. If the diffuse is counted in sRGB, ACES will only \"flatten\" the errors. First correct the color pipeline, then select the curve."),
            exercise("Switch pipeline", "Outside the platform, render the scene with texture and light in two variants: naive (no conversion) and linear with ACES. Compare shadows, saturation and highlights. Write down the differences in a note.", "The linear version has more natural transitions", "Highlights are not burned out", "Tonemapping works before sRGB encoding")
          ]),
          l("g6-04", "Shadow Maps: Light seen from above", 75, 80, "Depth rendering from the perspective of light, bias and PCF filtering.", [
            lead("The shadow is the question \"can the light see this point?\" We calculate the answer by rendering the scene from the light position to the depth texture and then comparing the depths."),
            p("The shadow map requires two passes. First, you render the scene from the light camera, saving only the depth to the texture. Then you render from the player's camera: for each fragment, you transform its position to light space, compare the depth with the recorded one, and decide whether it is in shadow. In WebGL2, depth textures are in the core; in WebGL1 they require WEBGL_depth_texture."),
            code("JavaScript", "framebuffer with depth texture (WebGL2)", `const size = 2048;
const shadowTexture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, shadowTexture);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

const shadowFbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
gl.framebufferTexture2D(
  gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTexture, 0
);

// in WebGL2 we must explicitly say that there is no color buffer
gl.drawBuffers([gl.NONE]);
gl.readBuffer(gl.NONE);

if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
  throw new Error("Shadow framebuffer incomplete");
}`),
            code("GLSL ES 3.00", "comparison of depth and PCF 3×3", `#version 300 es
precision highp float;

uniform sampler2D uShadowMap;
uniform mat4 uLightViewProjection;
uniform vec3 uLightDirection;

in vec3 vWorldPosition;
in vec3 vNormal;
out vec4 outColor;

float shadowFactor(vec3 worldPos, vec3 n) {
  vec3 offsetPos = worldPos + n * 0.03; // normal bias
  vec4 lightClip = uLightViewProjection * vec4(offsetPos, 1.0);
  vec3 proj = lightClip.xyz / lightClip.w;
  proj = proj * 0.5 + 0.5;

  if (proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0) {
    return 1.0;
  }

  float current = proj.z;
  float bias = max(0.0015 * (1.0 - dot(n, -uLightDirection)), 0.0005);
  vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0));

  float sum = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float stored = texture(uShadowMap, proj.xy + vec2(x, y) * texel).r;
      sum += current - bias > stored ? 0.0 : 1.0;
    }
  }

  return sum / 9.0;
}`),
            h("Bias, peter-panning and acne"),
            p("Depth comparison always has a precision error. Without bias, shadow acne appears — striations on illuminated surfaces. Too much bias causes peter-panning: the shadow detaches from the object. Solutions: normal offset, slope-scaled bias, higher map resolution, cascade shadow maps for large scenes."),
            h("Shadow map functions"),
            api("WebGLRenderingContext.framebufferTexture2D()", "gl.framebufferTexture2D(target, attachment, textarget, texture, level)", "Connects the texture as a framebuffer attachment. For shadows we use DEPTH_ATTACHMENT and a depth texture. The texture must have the correct format and level 0. After changing attachments, check the completeness of the framebuffer.", []),
            api("WebGL2RenderingContext.drawBuffers()", "gl.drawBuffers([gl.NONE])", "Specifies which color attachments the shader fragment goes to. For a framebuffer without color, you must specify NONE, otherwise completeness may not match. WebGL1 doesn't have this feature — it uses a depth-only framebuffer and a depth texture extension.", []),
            api("sampler2DShadow", "uniform sampler2DSadow uShadowMap; texture(uShadowMap, vec3(uv, z))", "In WebGL2, the shadow sampler compares the third coordinate with the depth stored in the texture, returning 0 or 1 (with filtering). Requires TEXTURE_COMPARE_MODE = COMPARE_REF_TO_TEXTURE. Simplifies PCF, but requires a depth texture with an appropriate filter.", []),
            api("WebGL2RenderingContext.textureSize()", "textureSize(sampler, level) → ivec2", "Returns the dimensions of the texture at the given level. In shadow mapping, it allows you to count the size of a texel to PCF without passing it to the uniform. In WebGL1 it doesn't exist — the size must be passed from JS.", []),
            warn("Shadow depends on the camera's near/far light. Too large a range reduces depth precision and increases acne. Match the ortho to the actual scene area, and use cascades for large lights."),
            note("Shadow is not just multiplication", "Shadow should affect diffuse and specular, but not ambient. In practice, you often count the lighting without a shadow, and then multiply the light-dependent components by the shadowFactor. This is a simplification, but it gives a predictable result."),
            exercise("Shadow Map 1024", "Off the platform, render the scene with one directional light and a 1024×1024 shadow map. Add normal offset, bias and PCF 3×3. Check if the acne disappears and the shadow does not peel off the floor.", "Depth framebuffer is complete", "The shadow reacts to the movement of light", "Bias does not cause peter-panning")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: lighting",
      questions: [
        {
          q: "Which component of Phong does not depend on the direction of light?",
          options: ["Diffuse", "Specular", "Ambient", "Attenuation"],
          answer: 2,
          explain: "Ambient is a fixed base that pretends to be ambient light. Diffuse and specular depend on direction."
        },
        {
          q: "Why use a half vector in Blinn-Phong?",
          options: ["To cheaply zoom in on the reflection and get a highlight", "To reverse the normal", "To calculate the shadow", "To change viewport"],
          answer: 0,
          explain: "The half vector between light and camera allows specular to be calculated without reflect, giving a wider and cheaper highlight."
        },
        {
          q: "In what space should lighting be counted?",
          options: ["sRGB", "Linear", "In texture space", "In NDC"],
          answer: 1,
          explain: "Adding and multiplying light only makes sense in linear space. sRGB is a presentation encoding."
        },
        {
          q: "What causes too much bias in shadow mapping?",
          options: ["Shadow acne", "Peter-panning, i.e. a peeled shadow", "No shadow", "Invalid viewport"],
          answer: 1,
          explain: "Too much bias pushes the depth comparison away, so the shadow stops touching the object."
        }
      ]
    }
  });
})();
