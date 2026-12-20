/* TRIAD — English course: Transformations and the camera (core) */
window.WIZJA_LANG = "en";
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, table, api, exercise, l, c } = window.WD;

  c({
    id: "transformacje",
    title: "Transformations and the camera",
    subtitle: "Column-major, MVP, perspective projection and normal matrices.",
    level: "Intermediate",
    hours: 4,
    palette: ["#0d9488","#2563eb"],
    motif: "matrix",
    icon: "move",
    description: "Without a matrix, WebGL only draws flat triangles. The course takes you from assembling transformations through MVP and the Orbit Camera to properly transforming normals, with an emphasis on what's really happening at the vertex.",
    outcomes: [
      "You put together the model, view and projection matrices in the correct order.",
      "You understand clip space, division by w, and depth range.",
      "You build an orbit camera and compute a scaling-resistant normal matrix."
    ],
    modules: [
        {
          title: "Algebra in practice",
          lessons: [
          l("g4-01", "4×4 matrices and multiplication order", 60, 65, "Column-major, translation, rotation, scaling and uniformMatrix4fv.", [
            lead("A 4×4 matrix is ​​a contract to transform a point. In WebGL, data is column-major, and the order of multiplication determines whether the object scales or moves first."),
            p("We represent a point in 3D as vec4 with w = 1. Multiplying the matrix by the vector gives a new vector. The translation is located in the last column (indexes 12, 13, 14 in the table), not in the last row — this is the most common source of errors when copying matrices from the textbook. If your matrix is ​​\"shifting the wrong way\", check the layout."),
            p("Transformations are composed by multiplication. The order is counterintuitive: the notation M = T * R * S means that S is applied to the point first, then R, and finally T. In the gl-matrix code, it looks like mat4.translate(out, out, t) after mat4.rotate, but the result depends on whether you are modifying an existing matrix or creating a new one."),
            code("JavaScript", "composing model matrix with gl-matrix", `import { mat4 } from "gl-matrix";

const model = mat4.create();

// M = T * R * S — scaling, then rotation, then translation
mat4.identity(model);
mat4.translate(model, model, [1.5, 0.0, -2.0]);
mat4.rotateY(model, model, performance.now() * 0.001);
mat4.scale(model, model, [0.8, 0.8, 0.8]);

// the matrix is in column-major and ready for WebGL
gl.uniformMatrix4fv(uModel, false, model);`),
            h("Column-major in practice"),
            table(
              ["Index", "Meaning", "Example"],
              [
              ["0, 1, 2, 3", "first column", "X axis after transformation"],
              ["4, 5, 6, 7", "second column", "Y axis after transformation"],
              ["8, 9, 10, 11", "third column", "Z axis after transformation"],
              ["12, 13, 14, 15", "fourth column", "translation x, y, z, 1"]
              ]
            ),
            p("If you are creating a matrix manually, remember that the first four numbers are a column, not a row. The line entry from the textbook must be transposed. In WebGL1, the transpose flag in uniformMatrix4fv must be false, so you transpose in JS. You can pass true in WebGL2, but mixing conventions in your design is a sure-fire way to errors."),
            code("JavaScript", "manual translation and rotation in column-major", `function translation(x, y, z) {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    x, y, z, 1
  ]);
}

function rotationY(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new Float32Array([
     c, 0, -s, 0,
     0, 1,  0, 0,
     s, 0,  c, 0,
     0, 0,  0, 1
  ]);
}`),
            h("Matrix functions"),
            api("WebGLRenderingContext.uniformMatrix4fv()", "gl.uniformMatrix4fv(location, transpose, value)", "Uploads a 4×4 matrix to the uniform. value is 16 numbers in column-major, most often Float32Array. transpose must be false in WebGL1. Setting the matrix does not change the state outside the program — it applies to the active program and the specific location.", []),
            api("mat4.multiply()", "mat4.multiply(out, a, b)", "Multiplies a × b matrices and stores the result in out. The order matters: a * b means that b runs first, then a, when you look at it from the vector side. out may be the same object as a or b, but don't assume this without checking the implementation.", []),
            api("mat4.translate()", "mat4.translate(out, a, v)", "Multiplies the matrix a by the translation by the vector v and stores it in out. The translation is in the local space of matrix a — if a contains a rotation, the translation will also rotate. To shift in the world, use translation as the first matrix on the left.", []),
            api("mat4.rotateY()", "mat4.rotateY(out, a, radians)", "Adds rotation around the Y axis to matrix a. Analogous rotateX and rotateZ. Angles in radians; grades need to be recalculated. Rotation around the local axis is different from rotation around the world axis — the call order defines this.", []),
            api("mat4.scale()", "mat4.scale(out, a, v)", "Scales matrix a by vector v. Non-uniform scaling corrupts normals, so a separate normal matrix is needed for lighting. Zero or negative scaling can reverse winding and make culling disappear.", []),
            note("Matrices are not just transformations", "The same mathematics describes cameras, projections, skeleton bones, and particle motion. A well-understood 4x4 matrix saves weeks of struggling with each of these areas."),
            warn("Do not modify the same matrix in two places at the same time. If the model is shared between objects, copy it before changing it. In JS, the mutability of gl-matrix is ​​convenient, but it is easy to accidentally overwrite it."),
            exercise("The order matters", "Outside the platform, draw a triangle and assemble the model matrix in four ways: T*R, R*T, T*S and S*T. Observe how the result changes and write down in your own words when the translation rotates with the object.", "You understand the difference between T*R and R*T", "You can indicate the translation in an array of 16 numbers", "You are not using transpose in WebGL1")
          ]),
          l("g4-02", "MVP: model, view and projection", 65, 70, "The path of a vertex from the local space to the NDC.", [
            lead("MVP is three matrices and one idea: move a vertex from local space to clip space, where the GPU can rasterize it."),
            p("The matrix model transforms from the object space to the world. View matrix brings the world into the camera space — it's the opposite of camera transformation. Projection matrix maps the view onto clip space, taking into account field of view, aspect ratio and depth range. In a shader, you usually combine view and projection into one matrix to save per-vertex multiplication."),
            code("GLSL ES 3.00", "vertex shader with full MVP", `#version 300 es
in vec3 aPosition;

uniform mat4 uModel;
uniform mat4 uViewProjection;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  gl_Position = uViewProjection * world;
}`),
            code("JavaScript", "perspective, view and uniforms", `import { mat4, vec3 } from "gl-matrix";

const projection = mat4.create();
const view = mat4.create();
const viewProjection = mat4.create();
const model = mat4.create();

function updateCamera(aspect) {
  const fov = Math.PI / 4;              // 45°
  const near = 0.1;
  const far = 100.0;

  mat4.perspective(projection, fov, aspect, near, far);

  const eye = [0, 2, 6];
  const target = [0, 0, 0];
  const up = [0, 1, 0];
  mat4.lookAt(view, eye, target, up);

  mat4.multiply(viewProjection, projection, view);
  gl.uniformMatrix4fv(uViewProjection, false, viewProjection);
}`),
            h("Why division by v"),
            p("When multiplied by the projection matrix, the vertex has a coordinate at equal (negative) distance from the camera. The GPU divides x, y and z by w, making further objects smaller. If you write the projection matrix yourself and forget about w, perspective disappears — objects remain the same size regardless of distance."),
            table(
              ["Space", "Range", "What does it mean"],
              [
              ["Local", "any", "Coordinates from the model file."],
              ["World", "any", "Positions of objects in the scene."],
              ["View", "any", "Camera at the beginning, looking at -Z."],
              ["Clip", "-w…w", "After MVP, before the division by w."],
              ["NDC", "-1…1", "After the division; this is where rasterization comes in."],
              ["Window", "pixels", "After viewport and depth range."]
              ]
            ),
            h("Perspective and orthonormality"),
            p("mat4.perspective creates a perspective view with a vertical field of view. aspect is width/height. near and far must be positive, and near cannot be zero. For UI and directional shadows, mat4.ortho is more commonly used, which does not change size with distance and maps a cuboid to NDC."),
            code("JavaScript", "orthographic projection for directional shadow", `const lightProjection = mat4.create();
mat4.ortho(lightProjection, -10, 10, -10, 10, 0.1, 50);

const lightView = mat4.create();
mat4.lookAt(lightView, [8, 12, 8], [0, 0, 0], [0, 1, 0]);

const lightViewProjection = mat4.create();
mat4.multiply(lightViewProjection, lightProjection, lightView);`),
            h("Projection functions"),
            api("mat4.perspective()", "mat4.perspective(out, fovy, aspect, near, far)", "Builds a perspective projection matrix. fovy is the full vertical angle in radians, aspect is the width to height ratio, near and far positive distances. Too large a far/near ratio impairs the precision of the depth buffer and causes z-fighting.", []),
            api("mat4.ortho()", "mat4.ortho(out, left, right, bottom, top, near, far)", "Constructs an orthographic projection without perspective. Great for 2D, UI, directional shadows and debugging. The near/far range maps to -1…1 (or 0…1 in some conventions), so match it to the scene.", []),
            api("mat4.lookAt()", "mat4.lookAt(out, eye, center, up)", "Creates a view matrix for the camera in the eye looking at the center, with an up vector. If eye == center or up is parallel to the viewing direction, the matrix is ​​degenerate and the image disappears. Normalize the up and do not align it with the viewing axis.", []),
            api("gl.viewport()", "gl.viewport(x, y, width, height)", "Maps the NDC to a rectangle in the buffer. This is not part of the MVP, but without the aspect ratio compatibility of the viewport, the image will be stretched. After resize, set both: aspect in the projection matrix and viewport in pixels.", []),
            note("Projection and view order", "viewProjection = projection * view. The reverse order gives nonsense. You can also pass modelView and projection to the shader separately, but combining them reduces the number of uniforms and multiplications."),
            warn("Z-fighting is not a \"texture bug\". When near is very small and far is large, depth precision focuses close to the camera. Increase near, decrease far, or use inverted depth with a float buffer — but this is already an advanced topic."),
            exercise("Three throws", "Outside the platform, draw a cube and switch the projection between perspective and ortho. Add a near/far slider and check when z-fighting occurs on two close walls.", "Perspective decreases with distance", "Ortho does not change size", "Too small near impairs depth")
          ])
          ]
        },
        {
          title: "Camera and normal",
          lessons: [
          l("g4-03", "Orbit Camera and View Matrix", 60, 65, "Yaw, pitch, distance and view matrix construction without a library.", [
            lead("The camera is not an object in the scene — it is the inverse of a transformation that brings the world into the eye system. The simplest orbital camera orbits a target in a sphere."),
            p("The camera position is determined by the horizontal angle (yaw), vertical angle (pitch) and distance. Limit the pitch to a range close to -90…90°, otherwise the camera will pass through the pole and \"fall over\". From position and target you build the lookAt matrix. Alternatively, you maintain an orientation quaternion and count the basis vectors — this is better for free flying."),
            code("JavaScript", "orbit camera without external library", `const camera = {
  target: [0, 0, 0],
  yaw: Math.PI * 0.25,
  pitch: Math.PI * 0.15,
  distance: 6
};

function cameraPosition(c) {
  const cp = Math.cos(c.pitch);
  return [
    c.target[0] + c.distance * cp * Math.sin(c.yaw),
    c.target[1] + c.distance * Math.sin(c.pitch),
    c.target[2] + c.distance * cp * Math.cos(c.yaw)
  ];
}

function updateView(c) {
  const eye = cameraPosition(c);
  mat4.lookAt(view, eye, c.target, [0, 1, 0]);
  mat4.multiply(viewProjection, projection, view);
}

canvas.addEventListener("pointermove", (e) => {
  if (e.buttons !== 1) return;
  camera.yaw -= e.movementX * 0.005;
  camera.pitch = Math.max(-1.45, Math.min(1.45,
    camera.pitch - e.movementY * 0.005
  ));
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  camera.distance = Math.max(1.5, Math.min(30,
    camera.distance * (1 + Math.sign(e.deltaY) * 0.1)
  ));
}, { passive: false });`),
            h("View matrix as the inverse"),
            p("The view matrix is the inverse of the camera transformation matrix. If the camera has position p and orientation R, then view = inverse(T(p) * R). lookAt does the same thing directly: it builds three axes (right, up, forward) and puts them in the matrix columns. Thanks to this, objects are transformed to a system in which the camera is at the origin and looking at -Z."),
            h("Camera functions"),
            api("mat4.lookAt()", "mat4.lookAt(out, eye, center, up)", "Builds a view matrix. The up vector does not have to be perpendicular to the viewing direction, but it cannot be parallel. The result is a 4x4 matrix with rotation and translation, ready to be multiplied by projection.", []),
            api("mat4.invert()", "mat4.invert(out, a) → mat4 | null", "Inverts the matrix. Returns null if the matrix is ​​singular (e.g. zero scale). To invert the camera transformation, use lookAt or explicit inverse, because invert can be expensive and less numerically stable.", []),
            api("vec3.normalize()", "vec3.normalize(out, a)", "Normalizes a vector. Useful for viewing direction, camera axis and light vectors. For the zero vector the result is undefined — protect the case when eye == target.", []),
            api("vec3.cross()", "vec3.cross(out, a, b)", "Vector product. Used to build the right camera axis (forward × up) and TBN system. The order of the arguments determines the sign — in a right-handed system, right = normalize(cross(forward, up)).", []),
            note("Degrees or radians?", "GLSL and trigonometric functions use radians. Your UI may show degrees, but radians = degrees * Math.PI / 180 are converted before being passed to the matrix."),
            warn("Do not update the camera in the event handler if you can collect the data and process it in a frame. Pointermove events may come more frequently than frames, and each matrix and uniform change is additional work. Collect deltas, use in update()."),
            exercise("Orbit with constraints", "Outside the platform, add an orbital camera to the cube scene. Lock pitch, add zoom and reset button. Check that the image does not \"jump\" when passing through the pole.", "Pitch is limited", "Zoom does not allow you to enter the object", "Reset restores the default view")
          ]),
          l("g4-04", "Normals and normal matrix", 55, 65, "Why is it not enough to multiply the normal by the matrix model.", [
            lead("The normal is the direction perpendicular to the surface. When the model is scaled non-uniformly, the regular transformation no longer preserves it — a normal matrix is ​​needed."),
            p("When scaling (2, 1, 1), a diagonal normal will be \"pulled\" in the wrong direction if you multiply it by the same matrix as the position. The correct normal transformation uses the inverse transpose of the top left 3x3 block of the model matrix. For clean rotation and uniform scaling, rotation alone is sufficient, but a uniform formula is safer."),
            code("JavaScript", "normalMatrix 3×3 with matrix model", `import { mat3, mat4 } from "gl-matrix";

const normalMatrix = mat3.create();

function updateModel(model) {
  // extrude the top left 3x3 block
  mat3.fromMat4(normalMatrix, model);
  // invert and transpose
  mat3.invert(normalMatrix, normalMatrix);
  mat3.transpose(normalMatrix, normalMatrix);

  gl.uniformMatrix3fv(uNormalMatrix, false, normalMatrix);
}`),
            h("A direction, not a point"),
            p("You transform the normal as a direction vector (w = 0), not a point (w = 1). Use a 3x3 matrix in the shader so you don't accidentally add translations. Always normalize after transformation — interpolation and scaling change length, and dot() with non-unit normal gives incorrect lighting."),
            code("GLSL ES 3.00", "normal in world space", `in vec3 aNormal;
uniform mat3 uNormalMatrix;
out vec3 vNormal;

void main() {
  vNormal = normalize(uNormalMatrix * aNormal);
  // ...
}`),
            h("Two pages and winding"),
            p("Normal has a sign. If the model is reflected by a negative scale, the winding triangles flip and the normals can point toward the center. Then you either correct the data or use gl.frontFace(gl.CW) and invert the normals in the shader. Don't hide it by turning off culling — it masks the problem and ruins the lighting."),
            table(
              ["Transformation", "What about normal", "Notes"],
              [
              ["Translation", "No changes", "Normal is a direction, translation does not apply to it."],
              ["Rotation", "Rotate the same", "Maintains perpendicularity."],
              ["Uniform scaling", "Rotate and normalize", "Direction unchanged."],
              ["Non-uniform scaling", "The inverse of transposition", "Otherwise the normal ceases to be perpendicular."],
              ["Reflection (negative scale)", "Reverse sign / winding", "Be careful with culling and fabric sides."]
              ]
            ),
            h("Normal functions"),
            api("mat3.normalFromMat4()", "mat3.normalFromMat4(out, a) → mat3 | null", "Calculates the normal matrix directly from a 4×4 matrix: takes the top 3×3 block, inverts and transposes. Returns null for a singular matrix. This is a more convenient equivalent of manual fromMat4 + invert + transpose.", []),
            api("mat3.transpose()", "mat3.transpose(out, a)", "Transposes a 3×3 matrix. Combined with inverse it gives a normal matrix. Transposition itself does not reverse — the order of inverse, then transpose, is important.", []),
            api("normalize() (GLSL)", "normalize(v) → vecN", "Reduces the vector to length 1. Normalize normals after interpolation in fragment shader, because interpolation between vertices does not preserve length. For the zero vector, the result is undefined.", []),
            api("dot() (GLSL)", "dot(a, b) → float", "Scalar product. In lighting, it gives the cosine of the angle between the normal and the direction of light. Negative values ​​indicate light from behind — you usually cut it off with max(dot, 0.0).", []),
            note("Normal from the map", "In normal mapping, the texture normal is in the tangent space (TBN), not the world. You need to build a base from position, UV and normal and then transform the vector. This is a separate topic, but the normal matrix is ​​its foundation."),
            warn("Don't normalize the normal in the vertex shader and don't leave it like that in the fragment shader. Interpolation changes the length, so normalize must be after interpolation — otherwise you will get darker or lighter spots on large triangles."),
            exercise("Break it and fix it", "Outside the platform, draw an extended cube with non-uniform scaling and lighting. First use matrix model for normals, then matrix normals. Note the difference in the appearance of the walls.", "There is an error with non-uniform scaling", "Normal matrix restores correct light", "Winding remains correct")
          ])
          ]
        }
    ],
    quiz: {
      title: "Quiz: transformations and the camera",
      questions: [
        {
          q: "Where in the array of 16 column-major numbers is the translation located?",
          options: ["Indexes 3, 7, 11", "Indexes 12, 13, 14", "Indexes 0, 1, 2", "Index 15"],
          answer: 1,
          explain: "The translation occupies the fourth column, i.e. indexes 12–14. In a row-major layout it would be 3, 7, 11."
        },
        {
          q: "What does division by w do after projection?",
          options: ["Rotates the camera", "Gives a perspective effect and maps to NDC", "Removes triangles from the back", "Sets the viewport"],
          answer: 1,
          explain: "Division by w shrinks further objects and transfers the coordinates to the NDC. Without it, perspective projection doesn't work."
        },
        {
          q: "Why do we use the inverse of transpose for normals?",
          options: ["Because normal ones are shorter", "To maintain perpendicularity with non-uniform scaling", "Because WebGL requires transposition", "To speed up the shader"],
          answer: 1,
          explain: "With non-uniform scaling, the usual transformation disrupts the perpendicularity. The inverse of transposition preserves it."
        },
        {
          q: "What up vector is not allowed in lookAt?",
          options: ["[0, 1, 0]", "Parallel to the viewing direction", "Normalized", "Perpendicular to the viewing direction"],
          answer: 1,
          explain: "When up is parallel to the viewing direction, the cross product is zero and the matrix is degenerate."
        }
      ]
    }
  });
})();
