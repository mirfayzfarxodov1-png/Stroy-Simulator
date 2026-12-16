let glError23 = "";
const T = THREE,
  $ = (id) => document.getElementById(id),
  panel = $("panel"),
  R = renderer(),
  world = new T.Scene(),
  cam = new T.PerspectiveCamera(42, 1, 0.1, 115);
document.body.prepend(R.domElement);
world.background = new T.Color(0x71d8ff);
world.fog = new T.Fog(0xa4e9ff, 23, 65);
const sun = new T.DirectionalLight(0xffedd0, 2.15);
sun.position.set(-7, 12, 6);
if (R.isWebGLRenderer) {
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -18,
    right: 18,
    bottom: -18,
    top: 18,
    near: 0.4,
    far: 65,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.026;
  sun.shadow.bias = -0.00035;
  world.add(sun.target);
  const sky = new StroySky();
  sky.scale.setScalar(130);
  sky.material.uniforms.overcast = { value: 0 };
  sky.material.uniforms.dusk = { value: 0 };
  sky.material.fragmentShader =
    "uniform float overcast;uniform float dusk;\n" +
    sky.material.fragmentShader.replace(
      "gl_FragColor = vec4( retColor, 1.0 );",
      "retColor=mix(retColor,vec3(.072,.105,.154)+.12*max(direction.y,0.),overcast);retColor=mix(retColor,vec3(.006,.012,.048),dusk);gl_FragColor=vec4(retColor,1.);",
    );
  sky.renderOrder = 1000;
  world.add(sky);
  world.userData.sky = sky;
}
world.add(sun, new T.HemisphereLight(0xfffaff, 0xd2ceff, 1.85));
const navy = 0x25323a,
  wood = 0x96623d,
  yellow = 0xffb710,
  white = 0xfff7df,
  blue = 0x1676db,
  red = 0xee4038,
  green = 0x139878,
  skin = 0xffa56a,
  colors = [blue, red, green, 0x903ece];
const soft = new RoundedBoxGeometry(1, 1, 1, 2, 0.105);
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 24, 16),
  leaf = new T.DodecahedronGeometry(0.55, 2),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 28),
  mats = new Map();
function obj(p, o, x, y, z) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, x = 0, y = 0, z = 0) {
  return obj(p, new T.Group(), x, y, z);
}
function box(p, c, x, y, z, w, h, d, g = cube) {
  if (
    R.isWebGLRenderer &&
    g === cube &&
    w > 0.1 &&
    h > 0.1 &&
    d > 0.1 &&
    Math.max(w, h, d) < 1.8
  )
    g = soft;
  if (!mats.has(c)) {
    const glossy = [
      wood,
      0x495467,
      0x486875,
      0x458dbb,
      0xb89472,
      0xcac6b9,
      navy,
      0xffebc5,
    ];
    mats.set(
      c,
      R.isWebGLRenderer && glossy.includes(c)
        ? new T.MeshStandardMaterial({
            color: c,
            roughness: 0.65,
            metalness: c === navy ? 0.21 : 0,
          })
        : new T.MeshLambertMaterial({ color: c }),
    );
  }
  let o = obj(p, new T.Mesh(g, mats.get(c)), x, y, z);
  o.scale.set(w, h, d);
  if (R.isWebGLRenderer) {
    o.receiveShadow = true;
    o.castShadow = h > 0.22 && w < 10 && c !== white;
  }
  return o;
}
function oval(...a) {
  return box(...a, ball);
}
function shade(p, x, z, w, d) {
  let o = box(p, navy, x, 0.025, z, w, 0.014, d, cyl);
  o.material = shadow;
  return o;
}
const shadow = new T.MeshBasicMaterial({
  color: 0x292440,
  transparent: true,
  opacity: 0.2,
});
function label(p, str, x, y, z, w, h, bg = "#162947", fg = "white") {
  let c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  let ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = fg;
  ctx.font = "1000 84px Arial";
  ctx.textAlign = "center";
  ctx.fillText(str, 256, 94, 478);
  let o = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }),
  );
  if (o.material?.map) o.scale.set(w, h, 1);
  return obj(p, o, x, y, z);
}
function builder(p, x, z, c, hat = yellow) {
  let a = group(p, x, 0, z);
  shade(a, 0, 0, 1.25, 0.72);
  let b = (a.body = group(a));
  a.limbs = [];
  a.outfit = { teal: c, gold: hat };
  for (let j of [-1, 1]) {
    let leg = group(b, 0.19 * j, 0.69, 0);
    a.limbs.push(leg);
    box(leg, c, 0, -0.26, 0, 0.31, 0.5, 0.4);
    box(leg, navy, 0, -0.55, 0.06, 0.36, 0.24, 0.55);
    box(leg, 0x723724, 0, -0.64, 0.06, 0.37, 0.07, 0.56);
    let arm = group(b, 0.475 * j, 1.16, 0);
    a.limbs.push(arm);
    oval(arm, white, 0, -0.16, 0, 0.34, 0.46, 0.42);
    oval(arm, skin, 0, -0.4, 0, 0.27, 0.38, 0.31);
    oval(arm, 0xe47120, 0, -0.57, 0.05, 0.34, 0.36, 0.38);
  }
  box(b, white, 0, 1, 0, 0.79, 0.61, 0.49);
  box(b, c, 0, 0.81, 0.03, 0.81, 0.48, 0.53);
  box(b, navy, 0, 0.68, 0.04, 0.83, 0.105, 0.55);
  box(b, yellow, 0, 0.69, 0.33, 0.18, 0.12, 0.04);
  oval(b, skin, 0, 1.62, 0, 1.02, 1, 0.95);
  oval(b, 0x633228, 0, 1.71, -0.125, 1.1, 1, 0.89);
  for (let j of [-1, 1]) {
    box(b, c, 0.255 * j, 1.17, 0.254, 0.135, 0.34, 0.05);
    oval(b, yellow, 0.255 * j, 1.08, 0.29, 0.078, 0.078, 0.03);
    oval(b, skin, 0.48 * j, 1.56, 0, 0.2, 0.28, 0.17);
    oval(b, navy, 0.18 * j, 1.66, 0.443, 0.088, 0.15, 0.055);
    oval(b, white, 0.18 * j - 0.012, 1.69, 0.466, 0.029, 0.035, 0.02);
    box(b, 0x512829, 0.18 * j, 1.802, 0.415, 0.185, 0.048, 0.05).rotation.z =
      j * 0.17;
    oval(b, 0x622920, 0.096 * j, 1.478, 0.45, 0.265, 0.13, 0.11).rotation.z =
      -j * 0.25;
  }
  oval(b, 0xfb854a, 0, 1.56, 0.479, 0.193, 0.155, 0.18);
  oval(b, hat, 0, 1.92, 0, 1.18, 0.81, 1.15);
  box(b, hat, 0, 2.16, 0, 0.19, 0.39, 0.85);
  box(b, hat, 0, 1.904, 0.074, 1.29, 0.11, 1.26);
  box(b, white, 0, 2.076, 0.54, 0.235, 0.18, 0.04);
  return a;
}
function parcel(p, x, y, z, c = 0xd18a44) {
  let o = group(p, x, y, z);
  box(o, c, 0, 0, 0, 0.87, 0.76, 0.78);
  box(o, 0xffda8c, 0, 0, 0, 0.17, 0.78, 0.8);
  box(o, white, 0.225, 0.04, 0.399, 0.26, 0.17, 0.018);
  for (let j = 0; j < 5; j++)
    box(o, navy, 0.15 + j * 0.034, 0.04, 0.41, 0.016, 0.095, 0.01);
  return o;
}
function vehicle(p, car = false) {
  let a = group(p);
  shade(a, 0, 0, 1.95, car ? 4.38 : 2.45);
  for (let j of [-1, 1]) {
    for (let k of [-1, 1]) {
      box(a, navy, j * 0.79, 0.32, k * 0.65, 0.62, 0.23, 0.62, cyl).rotation.z =
        1.57;
      box(
        a,
        white,
        j * 0.924,
        0.32,
        k * 0.65,
        0.29,
        0.03,
        0.29,
        cyl,
      ).rotation.z = 1.57;
    }
    box(a, car ? red : wood, 0.675 * j, 0.76, 0, 0.12, 0.51, 1.9);
    box(a, navy, j * 0.52, 0.83, 0, 0.075, 0.08, 2.8);
    box(a, car ? red : 0xeb923a, 0, 0.72, j * 0.94, 1.45, 0.42, 0.097);
  }
  box(a, navy, 0, 0.49, 0, 1.5, 0.17, 2);
  if (car) {
    box(a, red, 0, 0.86, 0.92, 1.6, 0.76, 1.26);
    box(a, 0x3577af, 0, 1.46, 0.69, 1.48, 0.6, 0.75);
    box(a, red, 0, 1.8, 0.69, 1.6, 0.13, 0.9);
    for (let j of [-1, 1]) box(a, white, j * 0.5, 0.91, 1.56, 0.32, 0.23, 0.08);
  }
  return a;
}
const treeSites = [];
const town = group(world),
  intro = group(world),
  game = group(world);
box(town, 0x789560, 0, -0.28, 690, 150, 0.35, 1450);
box(town, 0xc3b7a6, 0, -0.11, -1.4, 19, 0.208, 11.1);
for (let j = -9; j < 14; j++) {
  let x = j * 4.3,
    h = 4 + Math.cos(j * 45) * 3;
  box(
    town,
    [0xbb957c, 0x84939e, 0xd9ccac][Math.abs(j) % 3],
    x,
    h / 2,
    -18,
    4,
    h,
    5,
  );
  for (let k = 1; k < h; k += 1.4)
    for (let f of [-1, 1])
      box(town, 0x458dbb, x + f, k, -15.48, 0.82, 0.8, 0.1);
  for (let z of [-12, 1397]) {
    if (R.isWebGLRenderer) {
      treeSites.push([x, z]);
      continue;
    }
    box(town, 0x9b593b, x, 1, z, 0.42, 2.6, 0.45);
    box(town, 0x3d6944, x, 3, z, 3.6, 3.9, 3.4, leaf);
    box(town, 0x789343, x + 0.75, 3.65, z, 2.9, 2.6, 3, leaf);
  }
  if (!R.isWebGLRenderer) for (let k = -1; k < 2; k++)
    oval(
      town,
      white,
      x * 2 + k * 2,
      9 + Math.cos(j) * 3,
      -23,
      6,
      k ? 2 : 3.8,
      4,
    );
}
function storeFront(p, x, z, title, c) {
  let a = group(p, x, 0, z);
  box(
    a,
    new T.Color(c).lerp(new T.Color(0xa69984), 0.5).getHex(),
    0,
    2,
    -2.3,
    8,
    4,
    4.5,
  );
  box(a, navy, 0, 2, 0.03, 6.9, 3.45, 0.24);
  for (let i of [-1, 1]) {
    box(a, 0x486875, i * 2.25, 1.59, 0.18, 1.88, 2.27, 0.08);
    box(a, white, i * 2.25, 1.56, 0.24, 0.095, 2.25, 0.07);
    box(a, white, i * 2.25, 0.45, 0.24, 2.07, 0.23, 0.2);
  }
  box(a, 0x34434e, 0, 1.36, 0.22, 1.88, 2.69, 0.1);
  canopy(a, 0.6, 3.04);
  for (let j of [-1, 1]) {
    box(a, 0xb9bdbe, j * 0.93, 1.36, 0.292, 0.044, 2.7, 0.069);
    box(a, 0x8a9da2, j * 0.45, 1.76, 0.286, 0.798, 1.5, 0.02);
    box(a, 0xb9bdbe, j * 0.074, 1.28, 0.33, 0.024, 0.47, 0.046);
    for (let y of [0.75, 2.38])
      box(a, 0x70828b, j * 2.26, y, 0.26, 1.84, 0.048, 0.032);
  }
  box(a, wood, 0, 4, -2, 8.6, 0.32, 5.6);
  let sign = group(a, 0, 4.16, 0.88);
  sign.rotation.z = 0;
  box(sign, navy, 0, 0, 0, 5.64, 1.21, 0.23);
  label(sign, title, 0, 0, 0.13, 5.4, 1.05, "#1d2a30", "#f5e8cf");
  for (let j of [-1, 1])
    oval(sign, white, j * 2.69, 0.06, 0.14, 0.1, 0.1, 0.06);
  return a;
}
storeFront(intro, 1, -2.4, "STROY SHOP", 0xb7b3a6);
let hero = builder(intro, -0.25, 1.55, blue),
  friend = builder(intro, 2.74, 0.85, green, red);
hero.rotation.y = 0.28;
friend.rotation.y = -0.43;
hero.scale.setScalar(1.39);
friend.scale.setScalar(1.32);
let trolley = vehicle(intro);
trolley.position.set(1.29, 0, 1.69);
trolley.rotation.y = -0.94;
parcel(trolley, 0, 0.98, -0.38);
parcel(trolley, 0, 0.98, 0.41);
parcel(trolley, 0, 1.75, 0.1).rotation.z = 0.12;
for (let j of [-1, 1]) {
  for (let i = 0; i < 3; i++) {
    let x = j * (4 + i * 0.75);
    parcel(intro, x, 0.4, -0.53);
    if (i == 1) parcel(intro, x, 1.17, -0.53);
  }
  let x = j * 6.3;
  box(intro, wood, x, 1.8, -2, 0.55, 3.6, 0.6);
  for (let k = -1; k <= 1; k++)
    box(
      intro,
      k ? 0x457452 : 0x849c53,
      x + k,
      4.25 - Math.abs(k),
      -2,
      2.9,
      3.2,
      3,
      leaf,
    );
}
for (let x of [-1.85, 3.63]) {
  box(intro, navy, x, 0.08, 1.9, 0.68, 0.14, 0.68);
  let cone = new T.Mesh(
    new T.ConeGeometry(0.3, 0.91, 12),
    new T.MeshLambertMaterial({ color: 0xff580a }),
  );
  obj(intro, cone, x, 0.59, 1.9);
  box(intro, white, x, 0.6, 1.9, 0.36, 0.14, 0.36, cyl);
}
const extension = group(game);
box(extension, 0xc3c7ca, 6, 0, -4, 4, 0.06, 6);
box(extension, 0x224653, 6, 1.68, -6.98, 4, 3.38, 0.2);
const posFallback = box(game, navy, -2, 1.17, -4, 0.97, 0.48, 0.54);
label(game, "KASSA", -2, 2.55, -3.94, 1.46, 0.37, "#143942", "#ffdb9e");
label(
  game,
  "KASSA",
  -2,
  2.55,
  -3.96,
  1.46,
  0.37,
  "#143942",
  "#ffdb9e",
).rotation.y = Math.PI;
for (const x of [-2.6, -1.4])
  box(game, navy, x, 2.9, -3.96, 0.021, 0.95, 0.021);
const block = group(game),
  vendors = [];
const divider = box(game, 0x9d958b, 3.83, 1.7, -3.97, 0.34, 3.5, 6);
box(extension, 0x152935, 6, 3.46, -3.95, 4.4, 0.24, 6.65);
box(extension, 0x9d958b, 8, 1.7, -3.97, 0.34, 3.5, 6);
const guide = builder(game, -1.55, 1.13, green, yellow);
guide.rotation.y = 0.28;
const hand = group(cam);
world.add(cam);
for (let j of [-1, 1]) {
  const arm = group(hand, j * 0.34, -0.36, -0.52);
  arm.rotation.x = -1.12;
  box(arm, blue, 0, -0.17, 0, 0.166, 0.4, 0.17);
  box(arm, yellow, 0, 0.01, 0, 0.177, 0.08, 0.19);
  oval(arm, 0xcd6825, 0, 0.14, 0, 0.19, 0.24, 0.18);
  oval(arm, 0xff9937, -j * 0.069, 0.145, 0.06, 0.087, 0.132, 0.075);
}
const pack = parcel(hand, 0, 0.01, -0.79);
pack.scale.setScalar(0.71);
function canopy(p, z, y) {
  box(p, 0x31424a, 0, y, z, 8.46, 0.18, 1.28);
  box(p, 0xa34e24, 0, y, z + 0.655, 8.46, 0.119, 0.048);
  box(p, 0xf8d394, 0, y - 0.096, z + 0.62, 8.41, 0.026, 0.041);
  for (let j = -5; j <= 5; j++)
    box(p, 0x4a575c, j * 0.8, y + 0.106, z, 0.053, 0.051, 1.26);
  for (let j of [-1, 1])
    box(
      p,
      0x354044,
      j * 3.68,
      y - 0.32,
      z - 0.04,
      0.084,
      0.09,
      1.1,
    ).rotation.x = -0.55;
}
for (let i = 0; i < Sim.shops.length; i++) {
  let [x, z, name] = Sim.shops[i],
    c = [
      green,
      blue,
      0xd65b32,
      0x9a53df,
      0x20bfc7,
      0xffb923,
      red,
      0x2579b3,
      0xe95f89,
    ][i % 9];
  const stall = group(block, x, 0, z);
  stall.rotation.y = (-Math.sign(x) * Math.PI) / 2;
  storeFront(stall, 0, -1, name.toUpperCase(), c);
  let v = builder(game, x, z - 0.08, c, [white, yellow, red][i % 3]);
  v.rotation.y = stall.rotation.y;
  vendors.push(v);
  for (let j of [-1, 1]) {
    for (let k = 0; k < 2; k++)
      parcel(stall, j * 2.55, 0.4 + k * 0.78, 0.42, k ? c : 0xcf8d46);
    box(stall, wood, j * 1.6, 0.45, 0.13, 0.88, 0.9, 0.67);
    for (let h = 0; h < 3; h++)
      box(
        stall,
        h == 1 ? yellow : c,
        j * 1.6,
        1.07 + h * 0.33,
        0.13,
        0.54,
        0.31,
        0.54,
        cyl,
      );
  }
}

for (let x = -36; x <= 36; x += 4) {
  let h = 4 + ((x * x) % 7);
  box(
    block,
    [0xf29274, 0x77c1da, 0xffc041][Math.abs(x / 4) % 3],
    x,
    h / 2,
    1402,
    3.85,
    h,
    6,
  );
  for (let y = 1; y < h; y += 1.8)
    for (let j of [-1, 1]) box(block, 0x386a86, x + j, y, 1398.96, 1, 1, 0.1);
  for (let z of [10, 38, 75, 110, 160, 195])
    if (Math.abs(x) > 13 && Math.abs(x) < 35) {
      if (R.isWebGLRenderer) {
        treeSites.push([x, z]);
        continue;
      }
      box(block, wood, x, 1.16, z, 0.45, 2.5, 0.45, cyl);
      box(block, green, x, 2.73, z, 2.8, 3.25, 2.7, leaf);
      box(block, 0x80c933, x + 0.35, 3.35, z, 2.4, 2.4, 2.5, leaf);
      shade(block, x, z, 3, 1.9);
    }
}
for (let j = -3; j <= 3; j++)
  box(block, white, j * 0.56, 0.016, 5.85, 0.32, 0.02, 4.8);

// Shahar magistrali — rastalar oralig‘idagi keng yo‘l.
const road = group(block);
// Short strips keep software perspective near the camera away from the clipping plane.
const asphaltStep28=R.isWebGLRenderer?10:2.5;
for(let z=3+asphaltStep28/2;z<1393;z+=asphaltStep28)
  box(road,0x495467,0,-.041,z,7.6,.1,asphaltStep28+.014);
for (let j of [-1, 1]) {
  for (let z = 8; z < 1394; z += 10) {
    box(road, 0xcac6b9, 5.9 * j, -0.044, z, 4.13, 0.1, 10.01);
    box(road, 0xffda80, 3.52 * j, 0.021, z, 0.085, 0.009, 10.01);
  }
  for (let z = 4; z < 1393; z += 2) {
    if(Sim.cross36(z)) continue;
    box(road, 0xeee2d2, j * 3.95, 0.044, z, 0.26, 0.078, 1.94);
    box(road, 0xaaa99d, j * 5.94, 0.017, z, 3.7, 0.01, 0.033);
  }
  for (let z of Sim.lampStops) {
    let post = group(block, j * 3.94, 0, z);
    box(post, navy, 0, 2.34, 0, 0.115, 4.68, 0.115, cyl);
    box(post, navy, -j * 0.61, 4.6, 0, 1.37, 0.117, 0.16);
    box(post, 0xffc43e, -j * 1.31, 4.48, 0, 0.88, 0.2, 0.43);
    box(post, white, -j * 1.31, 4.37, 0, 0.7, 0.05, 0.35);
    box(post, 0x155354, 0, 2.97, 0, 1.32, 0.86, 0.13);
    for (let dir of [1, -1])
      label(
        post,
        Sim.shops
          .find(([x, d]) => Math.sign(x) === j && d === z - 5)?.[2]
          .toUpperCase() || (z>210?z+" M":"UY"),
        0,
        2.97,
        dir * 0.082,
        1.27,
        0.48,
        "#155354",
      ).rotation.y = dir < 0 ? Math.PI : 0;
    let planter = group(block, j * 7.24, 0, z);
    box(planter, 0x985b40, 0, 0.26, 0, 1.8, 0.5, 1.48);
    box(planter, 0xce8653, 0, 0.54, 0, 1.91, 0.16, 1.57);
    for (let a = -2; a < 3; a++)
      oval(
        planter,
        a % 2 ? 0x3e994c : 0x64b755,
        a * 0.32,
        0.78,
        0,
        0.82,
        0.62 + Math.cos(a) * 0.22,
        1.2,
      );
  }
}
for (let side of [-1, 1])
  for (let z = 17; z < 1390; z += 7) {
    if (Sim.cross36(z,12) || Math.abs(z-209)<6) continue;
    let x = side * (10 + 2 * Math.cos(z));
    if (Math.abs(z-1200)<8 || Math.abs(z - 25) < 6 || (side === -1 && Math.abs(z - 312) < 4))
      continue;
    if (Sim.shops.some(([a, b]) => Math.abs(b - z) < 8)) continue;
    if (!R.isWebGLRenderer) box(road, wood, x, 1.1, z, 0.46, 2.3, 0.46, cyl);
    if(!R.isWebGLRenderer&&z>810&&z<1190){
      for(let k=0;k<7;k++){
        const a=2.4*k+z,y=2.38+k*.27;
        box(road,[0x416344,0x69944f,0x547d48,0x8ba850][k%4],
          x+Math.sin(a)*.89,y,z+Math.cos(a)*.85,1.88,1.64,1.7,leaf);
      }
    }else{
      box(road, 0x386249, x, 2.6, z, 2.6, 3.2, 2.8, leaf);
      box(road, 0x819056, x + 0.3, 3.7, z, 2, 2.2, 2, leaf);
    }
    if (!R.isWebGLRenderer && (z<808||z>1190))
      box(road, 0x608b8b, side * 23, 1, z, 17, 7 + Math.sin(z) * 4, 13, leaf);
    box(road, white, side * 3.73, 0.48, z, 0.16, 0.96, 0.16);
    box(road, red, side * 3.73, 0.83, z, 0.18, 0.15, 0.18);
  }
for (let z = 10; z < 1393; z += 3)
  box(road, white, 0, 0.022, z, 0.13, 0.01, 1.45);
for (let x = -32; x <= 32; x += 8) {
  let peak = box(
    block,
    0x739fba,
    x,
    1,
    1418,
    22,
    11 + Math.abs(x % 13),
    12,
    leaf,
  );
  peak.rotation.z = 0.46;
}
for (let x of [-5, 5]) {
  let g = group(block, x, 0, 1394);
  box(g, navy, 0, 3.6, 0, 0.36, 7.2, 0.36);
  box(g, yellow, 0, 1, 0, 0.43, 1.95, 0.43);
}
box(block, navy, 0, 6.26, 1394, 10, 1.62, 0.38);
label(
  block,
  "USTALAR KO‘CHASI",
  0,
  6.22,
  1393.77,
  9.52,
  1.41,
  "#12313e",
  "#ffcf54",
).rotation.y = Math.PI;
let customer = builder(game, 2, 0, 0xa94082, 0xfa97c4);
let avatars = colors.map((c, i) => {
  let a = builder(game, 0, 0, c, [yellow, red, green, white][i]);
  a.tag = label(a, String(i + 1), 0, 2.14, 0, 1.9, 0.48);
  return a;
});
const cart = vehicle(game),
  car = vehicle(game, true),
  loads = Array.from({ length: 30 }, () => parcel(game, 0, 0, 0));
let storm = group(game);
let rain = Array.from({ length: 95 }, () =>
  box(game, white, 0, 0, 0, 0.05, 0.4, 0.05),
);
function batch(root) {
  let batches = new Map();
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!o.isMesh || o.material.map) return;
    let key = o.geometry.uuid + o.material.uuid;
    // Preserve spatial locality so an entire street isn't submitted
    // when just one shop or tree is visible.
    if (root === block || root === town)
      key += "/" + Math.floor(o.matrixWorld.elements[14] / 55);
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(o);
  });
  for (let list of batches.values()) {
    if (list.length < 2) continue;
    let mesh = new T.InstancedMesh(
      list[0].geometry,
      list[0].material,
      list.length,
    );
    let inverse = root.matrixWorld.clone().invert();
    list.forEach((o, i) => {
      mesh.setMatrixAt(
        i,
        new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld),
      );
      o.removeFromParent();
    });
    mesh.castShadow = list.some((o) => o.castShadow);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
}
batch(town);
// Road strips have their own spatial batches in district.js. Including
// them here would drain road.children before terrain and tree setup.
block.remove(road);
batch(block);
block.add(road);
let s = null,
  me = 0,
  code = "",
  token = "",
  keys = {},
  joy = [0, 0],
  queue = [],
  epoch = 0,
  mute = false,
  audio,
  last = 0,
  prev = "",
  localCount = 1;
function beep(freq = 520) {
  if (mute || !window.AudioContext) return;
  if (freq < 1000) {
    foley(freq === 780 ? "paper" : "keys", 0.21);
    return;
  }
  audio ??= new AudioContext();
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = freq;
  o.connect(g);
  g.connect(audio.destination);
  g.gain.value = 0.055 * volumes.effects;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
  o.start();
  o.stop(audio.currentTime + 0.15);
}
function sound(b) {
  mute = !mute;
  music();
  mixLevel();
  document
    .querySelectorAll('[aria-label="Musiqa"]')
    .forEach((btn) => (btn.textContent = mute ? "×" : "♫"));
  beep();
}
function modal(title, html) {
  cancelAction();
  keys = {};
  joy = [0, 0];
  panel.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    html +
    '<button onclick="panel.close()">Orqaga</button>';
  panel.dataset.cover = /Avtosalon|Grafika|mashqlar|Menyu/.test(title) ? "drive"
    : /Arava|Xarid|ko‘chasi/.test(title) ? "cart"
    : /Profil|jamoa|Jamoa|klaviatura|Imolar|Xona/.test(title) ? "team" : "desk";
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function localMenu() {
  modal(
    "Bitta klaviaturada",
    "<p>WASD · Strelkalar · IJKL · Numpad 8456<br>1–4 tugmalari bilan faol o‘yinchini almashtiring.</p>" +
      [2, 3, 4]
        .map(
          (n) =>
            '<button class=play onclick="start(' +
            n +
            ')">' +
            n +
            " kishi</button>",
        )
        .join(""),
  );
}
let identity = null,
  lobby = "",
  pending = null,
  busy = false;
const randomCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(4)), (x) =>
    x.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
async function request(data) {
  let r = await fetch("/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(8500),
  });
  if (!r.ok) throw Error("Server javob bermadi");
  let out = await r.json();
  if (out.error) throw Error(out.error);
  return out;
}
async function onlineMenu() {
  if (location.protocol === "file:")
    return modal(
      "Do‘stlar",
      "<p>Jamoa uchun saytga kiring yoki Node serverini ishga tushiring.</p>",
    );
  lobby = code || lobby || randomCode();
  modal(
    "Jamoa • 1–4",
    '<p>Do‘stingiz ham shu oynani ochsin. Uning ID sini kiriting.</p><div class=idbox id=myid>Ulanmoqda…</div><input placeholder="Do‘st ID si" id=friendid maxlength=8 autocomplete=off><button id=sendInvite onclick="invite()" disabled>Taklif qilish</button><div id=inbox></div><p id=status></p>' +
      (code
        ? ""
        : '<button class=play onclick="start(1,lobby)">Xonaga kirish</button>'),
  );
  await listen();
}
async function listen() {
  if (busy || !panel.open || !$("myid")) return;
  busy = true;
  try {
    identity ??=
      JSON.parse(sessionStorage.getItem("stroyId") || "null") ||
      (await request({ op: "register" }));
    sessionStorage.setItem("stroyId", JSON.stringify(identity));
    let r = await request({ ...identity, op: "poll" });
    if (!$("myid")) return;
    $("myid").textContent = "Mening ID • " + identity.id;
    $("sendInvite").disabled = false;
    pending = r.invite;
    $("inbox").innerHTML = pending
      ? "<p>" +
        pending.from +
        ' sizni taklif qildi</p><button class=play onclick="answer(true)">Qabul qilish</button><button onclick="answer(false)">Rad etish</button>'
      : "";
  } catch (e) {
    if (e.message === "ID eskirgan") {
      identity = null;
      sessionStorage.removeItem("stroyId");
    }
    if ($("status")) $("status").textContent = e.message;
  } finally {
    busy = false;
  }
}
setInterval(listen, 2600);
async function invite() {
  try {
    await request({
      ...identity,
      op: "invite",
      code: lobby,
      target: $("friendid").value.trim().toUpperCase(),
    });
    if ($("status"))
      $("status").textContent = code
        ? "Taklif yuborildi!"
        : "Taklif yuborildi. Xonaga kiring.";
  } catch (e) {
    if ($("status")) $("status").textContent = e.message;
  }
}
async function answer(yes) {
  let c = pending?.code;
  if (!c) return;
  pending = null;
  $("inbox").textContent = "";
  request({ ...identity, op: "clear" }).catch(() => {});
  if (yes) {
    lobby = c;
    start(1, c);
  }
}
function help() {
  modal(
    "Birinchi savdo",
    "<p>E — yoningizdagi amal. Yuk yoki transportni olish uchun 2 soniya ushlang. Tab — boshqa amal, Q — qo‘yish, R — transport. Space — sakrash yoki tormoz. C — kamera. N — FPS.</p><p>L — smena hisoboti. Do‘konni oching. Xaridor tovarlarni o‘zi savatga oladi. Kassada skanerni oling, har bir mahsulotning shtrix-kodini bosing va naqd pulni tortmaga joylang.</p><p>G — imolar, B — o‘rta barmoq, H — urish, V — so‘kish. WASD bilan yuring. Space bilan sakrang. Sichqoncha yoki barmoq bilan ekranni surib atrofga qarang. Aylanish uchun ← → ham ishlaydi.</p><p>Xaritadan bozorni tanlang. Sotuvchiga yaqinlashib savdolashing. Kassada E ni bosing. Prixod → Tovar yaratish orqali nomni yozing. Barkod bo‘lsa skanerlang, saqlang, chekni chiqaring va yorliqni yopishtiring. Tokchada E ni bosing.</p><p>R — arava yoki yukni ortish. Q — qo‘yib yuborish. Tushirish uchun «Yukni olish» tugmasi. F — raqs. M — xarita. Onlayn rejimda har kim o‘z qahramonini boshqaradi.</p>",
  );
}

function exitMenu() {
  if(s?.rally24) return trialMenu24();
  modal(
    "Menyu",
    '<button onclick="graphicsMenu()">Grafika</button><button onclick="vrHelp()">VR ko‘zoynak</button><button onclick="shiftMenu()">Smena daftari</button><button onclick="mixerPanel()">Ovoz sozlamalari</button><button onclick="storyInfo()">Kinoteatr hikoyasi</button><button onclick="help()">Boshqaruv</button><button onclick="profile()">Profil</button><p>Chiqsangiz, mahalliy o‘yin saqlanmaydi.</p><button onclick="home()">Bosh menyu</button>',
  );
}
function chat() {
  modal(
    "Jamoaga xabar",
    '<form onsubmit="event.preventDefault();act(&quot;chat:&quot;+document.getElementById(&quot;msg&quot;).value);panel.close()"><input id=msg maxlength=80 required autofocus><button class=play>Yuborish</button></form>',
  );
  $("msg").focus();
}
function home() {
  trialBackup24 = null;
  if (vr.active) vr.end();
  epoch++;
  s = null;
  mixLevel();
  lobby = "";
  code = "";
  panel.close();
  $("menu").hidden = $("tools").hidden = $("version").hidden = false;
  $("hud").hidden = true;
}
function start(n, c = "") {
  backing26=false;rearUntil26=0;glance25=0;
  cancelAction();
  beep();
  epoch++;
  panel.close();
  localCount = n;
  prev = "";
  yaw = 0;
  pitch = 0.015;
  goal = 5;
  lastChapter = 0;
  reportSeen = 0;
  introUntil = performance.now() + 8500;
  $("actions").innerHTML = "";
  updateIntents([]);
  $("teamBtn").hidden = !c;
  cam.position.set(-0.35, 1.73, 4.8);
  me = 0;
  queue = [];
  code = c;
  token = "";
  simClock = performance.now();
  s = Sim.init();
  for (let i = 0; i < n; i++) Sim.join(s, i);
  $("menu").hidden = $("tools").hidden = $("version").hidden = true;
  $("hud").hidden = false;
  for (let j = 0; j < n; j++) act("name:" + savedName(j), j);
  if (c) sync(epoch);
  music();
}
function act(k, i = me) {
  if (!s) return;
  if(k==="use" && Sim.held(s,i)?.model) {
    const v=Sim.held(s,i);
    if(Sim.stopped25(v) && Sim.zone25(v) && !s.rally24)return pitMenu25(i);
    if(Sim.destination25(v))k="deliver25";
    else return;
  }
  if(k==="pit25")return pitMenu25(i);
  if(Sim.dispatch27.includes(k))goal=-1;
  if (
    k === "use" &&
    !Sim.held(s, i) &&
    (s.ps[i].expressUntil
      ? Sim.near(s.ps[i], -2, -4)
      : Sim.near(s.ps[i], -6.8, 312))
  )
    k = "express";
  if (
    k === "use" &&
    !Sim.held(s, i) &&
    Sim.available(s, s.ps[i])?.g == null &&
    (Sim.atDealer(s.ps[i], false) || Sim.atDealer(s.ps[i], true))
  ) {
    me = i;
    return dealerMenu(s.ps[i].x > 0);
  }
  if (k === "showAuto" || k === "showCart") return dealerMenu(k === "showAuto");
  if (
    k === "ride" &&
    !Sim.held(s, i) &&
    Sim.transport(s, s.ps[i])?.model === "car" &&
    i === me
  )
    yaw = -(s.car.yaw ?? -Math.PI) - Math.PI;
  if(k==="manager35"){me=i;return manager35()}
  if (k === "garage") return garage();
  if (k === "monitor") return watchStore();
  let cargo = Sim.held(s, i);
  if (
    !cargo &&
    Sim.near(s.ps[i], -2, -4) &&
    (k === "pc" ||
      (k === "use" && Sim.available(s, s.ps[i])?.g == null) ||
      k === "ring" ||
      k.startsWith("scan:"))
  ) {
    me = i;
    act("seat", i);
    return computer();
  }
  if (k.startsWith("pos/")) k = k.slice(4);
  if (
    k === "use" &&
    cargo?.g != null &&
    !cargo.check &&
    cargo.team.length === cargo.n &&
    Sim.near(cargo, -2, -4) &&
    !cargo.printed
  ) {
    me = i;
    act("seat", i);
    return computer();
  }
  beep(k == "use" ? 780 : 420);
  if (code) queue.push(k);
  else Sim.act(s, i, k);
}
const binds = [
  ["KeyW", "KeyA", "KeyS", "KeyD", "KeyE", "KeyQ", "KeyR", "KeyF"],
  [
    "ArrowUp",
    "ArrowLeft",
    "ArrowDown",
    "ArrowRight",
    "Slash",
    "Period",
    "Comma",
    "ShiftRight",
  ],
  ["KeyI", "KeyJ", "KeyK", "KeyL", "KeyO", "KeyU", "KeyP", "KeyY"],
  [
    "Numpad8",
    "Numpad4",
    "Numpad5",
    "Numpad6",
    "Numpad0",
    "Numpad1",
    "Numpad2",
    "Numpad3",
  ],
];
const brakeKey = $("brakeKey");
brakeKey.onpointerdown = (e) => {
  e.preventDefault();
  if (!R.isWebGLRenderer) advanceCanvasClock();
  brakeKey.setPointerCapture(e.pointerId);
  keys.touchBrake = 1;
};
brakeKey.onlostpointercapture =
  brakeKey.onpointercancel =
  brakeKey.onpointerup =
    () => {
      if (!R.isWebGLRenderer) advanceCanvasClock();
      delete keys.touchBrake;
    };
onkeydown = (e) => {
  if (panel.open || e.repeat) return;
  if (e.code === "KeyN") {
    $("fps").hidden = !$("fps").hidden;
    return;
  }
  if (!s) {
    if (e.code == "Enter") start(1);
    return;
  }
  if (s.car && Sim.held(s,me)===s.car && !e.altKey && !e.metaKey && !e.ctrlKey) {
    if(e.code==="KeyY" && localCount<3 && Sim.washZone32(s.car))return act("wash32");
    const light={BracketLeft:"left31",KeyX:"hazard31",BracketRight:"right31"}[e.code];
    if(light)return act(light);
  }
  if(s.service33 && !s.service33.done && !s.service33.drive && e.code==="Enter")return advance33();
  if(e.code==="KeyB" && !e.ctrlKey && !e.metaKey && (s.marketLesson||Sim.near(s.ps[me],-2,-4)||s.market35&&Sim.near(s.ps[me],7,-2))){
    e.preventDefault();return manager35();
  }
  if (keyAction(e)) return;
  if (e.code === "Space" && Sim.held(s, me)?.model) {
    if (!R.isWebGLRenderer) advanceCanvasClock();
    e.preventDefault();
    keys.Space = 1;
    return;
  }
  if (e.code === "Space") {
    e.preventDefault();
    return act("jump");
  }
  if(e.code==="KeyT" && s.car && Sim.held(s,me)===s.car)return cycle29();
  if(e.code==="KeyZ" && Sim.held(s,me)===s.car && s.car)return light27();
  if (e.code==="KeyV") {glance25=0; pitch=.015;return}
  if (e.code === "KeyC") {
    glance25=0;pitch=.015;
    chaseView = !chaseView;
    return;
  }
  if (e.code === "KeyG") return gestures();
  if (e.code === "KeyB") return act("finger");
  if (e.code === "KeyH") return act("hit");
  if (e.code === "KeyV") return act("insult");
  if (e.code === "KeyL" && localCount < 3) return shiftMenu();
  if (e.code === "KeyO" && localCount === 1) return act("toggle");
  if (e.code === "KeyM") { e.preventDefault(); return route(); }
  if (e.code == "Escape") return exitMenu();
  if (!code && s.ps[+e.key - 1]) me = +e.key - 1;
  if (!R.isWebGLRenderer) advanceCanvasClock();
  keys[e.code] = 1;
  binds.slice(0, localCount).forEach((b, i) => {
    let j = b.indexOf(e.code);
    if (j >= 4) act(["use", "drop", "ride", "dance"][j - 4], code ? me : i);
  });
};
onkeyup = (e) => {
  checkHold(e.code, true);
  if (!R.isWebGLRenderer) advanceCanvasClock();
  delete keys[e.code];
};
onblur = () => {
  cancelAction();
  keys = {};
  joy = [0, 0];
};
let glance25=0, lastVehicle25=null;
let yaw = 0,
  pitch = 0.015,
  goal = 0,
  introUntil = 0,
  drag = null;
const canvas = R.domElement;
canvas.style.touchAction = "none";
canvas.onpointerdown = (e) => {
  if (!s || panel.open) return;
  canvas.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, e.pointerId];
};
canvas.onpointermove = (e) => {
  if (!drag || drag[2] !== e.pointerId || !s) return;
  const turn25=(e.clientX-drag[0])*.006;
  if(Sim.held(s,me)?.model)glance25=T.MathUtils.clamp(glance25-turn25,-1.52,1.52);
  else yaw-=turn25;
  pitch = Math.max(-1.1, Math.min(0.95, pitch - (e.clientY - drag[1]) * 0.005));
  drag = [e.clientX, e.clientY, e.pointerId];
};
canvas.onlostpointercapture = () => (drag = null);
function input(i) {
  if (vr.active && i === me) return vr.input();
  if (panel.open) return [0, 0];
  let b = binds[code ? 0 : i],
    k = (j) => keys[b[j]] || 0,
    x = k(3) - k(1) + (i === me ? joy[0] : 0),
    z = k(2) - k(0) + (i === me ? joy[1] : 0),
    angle = i === me ? yaw : 0;
  const driver=s && Sim.held(s,i);
  if(driver?.model)angle=-(driver.yaw??-Math.PI)-Math.PI;
  if (s && i === me && s.cart.team[0] === me && !s.tow) x = 0;
  if (
    s &&
    Sim.held(s, i)?.model === "bike" &&
    i === me &&
    (keys.Space || keys.touchBrake)
  )
    z = 1;
  return [
    x * Math.cos(angle) + z * Math.sin(angle),
    z * Math.cos(angle) - x * Math.sin(angle),
    Math.PI + angle,
    i === me && (keys.Space || keys.touchBrake) ? 1 : 0,
  ];
}
function fp(p, a, t, dt) {
  if (a?.model && !vr.active) {
    if(lastVehicle25!==a.model){glance25=0;pitch=.015}
    if(!panel.open && localCount===1){
      const dir=(keys.ArrowLeft||0)-(keys.ArrowRight||0);
      glance25=T.MathUtils.clamp(glance25+dt*dir*2.5,-1.52,1.52);
      if(!dir && !drag)glance25=T.MathUtils.damp(glance25,0,5,dt);
    }
    pitch=T.MathUtils.clamp(pitch,-.64,.42);
    yaw = p.face - Math.PI + glance25;
  } else if (!panel.open && localCount === 1)
    yaw += ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0)) * dt * 2.2;
  lastVehicle25=a?.model;
  let walk = Math.hypot(...input(me).slice(0, 2)) > 0.05;
  let bob =
    walk && !a?.model && !p.height
      ? (a === s.cart ? 0.015 : 0.03) * Math.sin(2 * (avatars[me].phase || 0))
      : 0;
  let dance = p.dance > s.t;
  let ease = code ? Math.min(1, dt * 15) : 1;
  cam.position.x =
    ease === 1 ? p.x : cam.position.x + (p.x - cam.position.x) * ease;
  cam.position.z =
    ease === 1 ? p.z : cam.position.z + (p.z - cam.position.z) * ease;
  cam.position.y =
    (s.car && s.car === a ? (a.sedan29?1.27:2.16) : 1.73) +
    (p.height || 0) +
    bob +
    (dance ? 0.18 * Math.abs(Math.sin(t * 8)) : 0);
  if (a?.model === "bike" && !vr.active) {
    cam.position.x = a.x - 0.24 * Math.sin(p.face);
    cam.position.z = a.z - 0.24 * Math.cos(p.face);
    cam.position.y = 1.71 + 0.002 * Math.sin(t * 43);
  }
  cam.rotation.set(
    a?.model === "bike" ? pitch - 0.14 : pitch,
    yaw,
    a?.model === "bike"
      ? (a.lean || 0) * 0.39
      : dance
        ? 0.11 * Math.sin(t * 9)
        : 0,
    "YXZ",
  );
  cam.updateMatrixWorld();
  hand.visible = true;
  hand.position.y = (a?.g != null ? -0.38 : -0.01) + bob * 0.55;
  hand.rotation.z = dance ? 0.36 * Math.cos(t * 8) : bob * 0.52;
  pack.visible = a?.g != null;
  for (let j = 0; j < 2; j++) {
    let arm = hand.children[j];
    arm.position.z = -0.52;
    arm.position.y = pack.visible ? 0.04 : dance ? -0.15 : -0.36;
    arm.position.x = (j ? 1 : -1) * Math.min(0.34, cam.aspect * 0.32);
  }
  guide.limbs[1].rotation.z = p.lesson ? -0.56 + 0.28 * Math.sin(t * 5) : -0.14;
  guide.body.position.y = 0.018 * Math.sin(t * 3);
  guide.rotation.y = Math.atan2(p.x + 1.55, p.z - 1.13);
  guide.visible=!s.marketLesson;
  let m = Sim.market(p),
    el = $("offer");
  el.hidden = true;
  if (m >= 0) {
    let v = vendors[m];
    v.rotation.y = Math.atan2(p.x - v.position.x, p.z - v.position.z);
    let point = new T.Vector3(v.position.x, 2.49, v.position.z).project(cam);
    if (point.z < 1 && point.z > 0 && Math.abs(point.x) < 1) {
      el.hidden = false;
      el.style.left =
        Math.min(
          innerWidth - 100,
          Math.max(100, ((1 + point.x) * innerWidth) / 2),
        ) + "px";
      el.style.top = Math.max(105, ((1 - point.y) * innerHeight) / 2) + "px";
      el.textContent =
        [
          "Usta • Savdolashamizmi?",
          "Mayli, 5% arzon!",
          "10% ga tushiraman!",
          "15% • Oxirgi narx!",
        ][p.deal] +
        "\n" +
        Sim.inventory[m]
          .map(
            (g) =>
              Sim.goods[g][0] +
              " " +
              Sim.som(Math.round(Sim.goods[g][1] * (1 - p.deal * 0.05))),
          )
          .join(" · ");
    }
  }
  let dest = a?.cargo
    ? [0, 0, s.wide?"Stroy Market":"Stroy Shop"]
    : a?.g != null
      ? a.check
        ? [2, -4, "Tokcha"]
        : [-2, -4, "Kassa"]
      : Sim.shops[goal] ||
        (goal === -3
          ? [-8, 200, "Uy maydoni"]
          : goal === -1
            ? [0, -1, s.wide?"Stroy Market":"Stroy Shop"]
            : [s.cart.x, s.cart.z, "Arava"]);
  let c = s.customer;
  if (!a && c && goal !== -3) {
    if (c.stage === "browse" || c.stage === "reach") dest = [-2, -4, "Kassa"];
    if (c.item) dest = [-2, -4, "Kassa"];
  }
  if (a?.model && s.tow === a.model && s.cart.cargo)
    dest = [0, 0, s.wide?"Stroy Market":"Stroy Shop"];
  if (
    goal < 0 &&
    !a &&
    !c?.item &&
    c?.stage !== "browse" &&
    c?.stage !== "reach"
  )
    dest =
      goal === -3
        ? [-8, 200, "Uy"]
        : goal === -2
          ? [s.cart.x, s.cart.z, "Arava"]
          : [0, -1, s.wide?"Stroy Market":"Stroy Shop"];
  if (goal === -5) dest = [8, 25, "Avtosalon"];
  if (goal === -6) dest = [-8, 25, "Arava ustaxonasi"];
  if (s.lessonTow && !s.lessonTow.done)
    dest = s.tow ? [0, 13, "Marra"] : [s.car.x, s.car.z, "Pikap"];
  if (goal === -4) dest = [-6.8, 312, "Express 312"];
  if (p.expressUntil) dest = [-2, -4, "Kassa"];
  if (s.hen?.id === me) dest = a === s.car
    ? [0, s.hen.route[s.hen.index], "Jo‘ja " + (1+s.hen.index)]
    : [s.car.x,s.car.z,"Pikap"];
  if(goal===-7)dest=[3,68,"Zapravka"];
  if(goal===-9)dest=[-5.65,234,'Avtoyuvish'];
  if(goal===-8)dest=[-3,68,"Avtoservis"];
  if(goal===-10||goal===-11)dest=[goal===-10?3:-3,1200,goal===-10?"AI-95":"Servis"];
  if(a?.parcel25 && ![-7,-8,-10,-11].includes(goal)){
    const run=Sim.runs25[a.parcel25.id];
    dest=[0,run.z,run.name];
  }
  if(s.dock26 && !s.dock26.done)dest=[0,91,'Tirkama joyi'];
  if(s.service33 && !s.service33.done)dest=[0,144,"Ustaxona"];
  if(s.rinse32 && !s.rinse32.end)dest=s.rinse32.washed?[0,263,"Mis"]:[-5.65,234,"Avtoyuvish"];
  if(s.help31 && !s.help31.end)dest=s.help31.fixed?[0,200,"Zavod"]:[-5,130,"Yordam"];
  if(s.run29 && !s.run29.end)dest=[0,200,"Zavod"];
  if(s.run28 && !s.run28.end)dest=[0,328,"Yoritish"];
  if (s.rally24) {
    const r=s.rally24;
    dest=[...r.route[r.index],r.index===3?"Parkovka":"Darvoza "+(r.index+1)];
  }
  if(s.homeLesson38)dest=!s.house||!s.garage38||!s.lounge38?[-8,200,"Uy"]:
    a===s.car?[-11.8,209,"Garaj"]:[s.car.x,s.car.z,"Orzu S"];
  dest=nav36(p,dest);
  let [x, z, title] = dest,
    dx = x - p.x,
    dz = z - p.z;
  $("needle").style.transform =
    "rotate(" + (Math.atan2(dx, -dz) + yaw) + "rad)";
  setHudText("way", title + " · " + Math.round(Math.hypot(dx, dz)) + " m");
  $("dialogue").hidden = performance.now() > introUntil || walk || !!a;
  if (walk || a) introUntil = 0;
  effects(p, a, t, dt);
}

let pad = $("pad");
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  let b = pad.getBoundingClientRect(),
    x = e.clientX - b.x - b.width / 2,
    y = e.clientY - b.y - b.height / 2,
    d = Math.max(32, Math.hypot(x, y));
  joy = [x / d, y / d];
  pad.firstChild.style.transform =
    "translate(" + 32 * joy[0] + "px," + 32 * joy[1] + "px)";
};
pad.onlostpointercapture = () => {
  joy = [0, 0];
  pad.firstChild.style.transform = "";
};
async function sync(id) {
  if (epoch != id) return;
  try {
    let r = await fetch("/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          token,
          u: input(me),
          actions: queue.splice(0),
        }),
        signal: AbortSignal.timeout(6000),
      }),
      a = await r.json();
    if (epoch != id) return;
    if (a.error) throw Error(a.error);
    s = a.s;
    me = a.i;
    token = a.token;
    setTimeout(() => sync(id), 85);
  } catch (e) {
    if (epoch == id) {
      home();
      modal("Xona ochilmadi", "<p id=err></p>");
      $("err").textContent = e.message + " • Node serverini tekshiring.";
    }
  }
}
function setHudText(id, value) {
  const element = $(id);
  if (element.textContent !== String(value)) element.textContent = value;
}
function ui(p, a) {
  $("jumpKey").hidden = !!a?.model;
  brakeKey.hidden = !a?.model;
  let m = Sim.market(p),
    buttons = [],
    intents = [],
    add = (k, t) => {
      intents.push([k, t]);
      if (!document.body.classList.contains("touch-player")) return;
      const how = pickupTarget(k, me)
        ? `data-hold="${k}"`
        : `onclick="act('${k}')"`;
      buttons.push(
        `<button ${buttons.length ? "" : "class=play"} ${how}>${t}</button>`,
      );
    };
  if(a?.model && !s.rally24 && Sim.stopped25(a)){
    if(Sim.destination25(a))add("deliver25","Yukni topshirish");
    if(Sim.zone25(a))add("pit25","Bekat • xizmat va buyurtmalar");
    else if(a.fuel===0)add("reserve25","Yo‘l yordami • 15%");
  }
  let target = m < 0 ? "" : Sim.shops[m][2];
  if (!a && Sim.near(p, -6.8, 312) && !p.expressUntil && p.expressDay !== s.day)
    add("express", "07-shkaf • Olish +145 000 so‘m");
  if (!a && p.expressUntil && Sim.near(p, -2, -4))
    add("express", "Jo‘natmani topshirish");
  const reserved = serviceButtons(p, a, add);
  if (reserved) {
  } else if (a) {
    target =
      a.team.length +
      "/" +
      a.n +
      " kishi · " +
      (a.g == null
        ? a === s.cart
          ? "Arava"
          : a === s.bike
            ? "Mototsikl"
            : a.box
              ? "Atlas Express"
              : "Atlas 4×4"
        : Sim.goods[a.g][0] + " → " + (a.check ? "Tokcha" : "Kassa"));
    if (a.g != null)
      add(
        "use",
        a.check
          ? "Joylash"
          : a.printed
            ? "Yorliqni yopishtirish"
            : "Kompyuter • " + Sim.goods[a.g][0],
      );
    add("drop", a.model ? "Tushish" : "Qo‘yib yuborish");
  } else {
    if (m >= 0) {
      for (let g of Sim.inventory[m]) {
        let [name, price] = Sim.goods[g];
        add(
          "buy" + g,
          name +
            " " +
            Sim.som(Math.round(price * (1 - p.deal * 0.05))) +
            " · " +
            Sim.weight[g] +
            " kishi",
        );
      }
      add("deal", "Savdolashish");
      add("insult", "So‘kish");
      add("hit", "Urish");
    }
    if (Sim.near(p, -2, -4)) {
      if (!s.wide || !s.car || !s.bike || !s.tv || !s.cameras)
        add("garage", "Xaridlar");
    }
    let b = Sim.available(s, p);
    if (b && b.g != null) add("use", Sim.goods[b.g][0] + " · Olish");
  }
  let v = reserved ? null : Sim.transport(s, p);
  if (v && a !== v && !a?.model) {
    if (!a && v.cargo) add("unload", "Yukni olish");
    if (!a || (a.g != null && !v.cargo))
      add(
        "ride",
        a
          ? "Ortish"
          : v === s.cart
            ? "Arava • " + v.team.length + "/2"
            : "Haydash",
      );
  }
  if (a === s.cart)
    target =
      a.team.length === 1
        ? "Arava • Yolg‘iz tortish sekin"
        : "Arava • Ikki kishi";

  if (!code && localCount > 1)
    buttons.push(
      '<button onclick="me=(me+1)%localCount">P' + (me + 1) + " ⇄</button>",
    );
  if (!s.marketLesson && !a && p.z > -0.45 && Sim.near(p, -1.55, 1.13))
    add("talk", "Salimdan so‘rash");
  if (
    !a &&
    (p.police?.started ||
      (s.customer && Sim.near(p, s.customer.x, s.customer.z))) &&
    m < 0
  )
    add("hit", "Turtish");
  if (intents.length > 1) {
    const first = intents.findIndex(([k]) =>
      [
        "pit25", "deliver25", "reserve25",
        "use",
        "unload",
        "collect",
        "drawer",
        "deposit",
        "stopThief",
        "hitch",
      ].includes(k),
    );
    if (first > 0) intents.unshift(intents.splice(first, 1)[0]);
  }
  updateIntents(intents);
  let str = buttons.join("");
  if (str != prev) {
    $("actions").innerHTML = str;
    prev = str;
  }
  setHudText("money", Sim.som(p.m));
  setHudText("nickname", p.name);
  setHudText(
    "sales",
    s.sold +
      " savdo  /  " +
      (s.line?.length ? "Navbat " + s.line.length + "  /  " : "") +
      (s.hazard?.kind === 3 && Math.abs(s.hazard.z - p.z) < 26
        ? "Girdob"
        : s.night
          ? "Tun"
          : ["Quyosh", "Yomg‘ir", "Do‘l", "Tornado"][s.weather]),
  );
  let chapter = Sim.story[s.chapter];
  if (lastChapter !== s.chapter) {
    lastChapter = s.chapter;
    goal = chapter?.[1] ?? -1;
  }
  let mission =
    s.quest === 1 && Object.keys(s.ps).length === 1
      ? "2 ta savdo +60 000 so‘m"
      : Sim.missions[s.quest];
  const trial = s.trial,
    checkpoint = Sim.course[trial?.index];
  setHudText(
    "task",
    s.lineLesson
      ? s.lineLesson.done
        ? "3 / 3   •   +90 000 so‘m"
        : "UCH XARIDOR   /   " +
          s.sold +
          " / 3\nNavbatda " +
          s.line.length +
          " kishi   ·   +90 000 so‘m"
      : checkpoint && a === s.cart
        ? "ARAVA   /   " +
          (trial.index + 1) +
          " • 3     " +
          (trial.started == null
            ? ""
            : Math.floor(s.t - trial.started) + " s") +
          "\nUstunlar orasidan o‘ting  •  " +
          Math.ceil(Sim.dist(s.cart, checkpoint)) +
          " m" +
          "\n" +
          (Math.abs(checkpoint.x - s.cart.x) < 0.8
            ? "↑"
            : checkpoint.x > s.cart.x
              ? "→"
              : "←") +
          "  W / S   ·   A / D     +30 000 so‘m"
        : p.expressUntil
          ? "EXPRESS  /  07   •   " +
            Math.ceil(p.expressUntil - s.t) +
            " s\nKassaga yetkazing  +145 000 so‘m"
          : [
              target,
              chapter
                ? "◈ " +
                  chapter[3] +
                  " · " +
                  Sim.goods[chapter[0]][0] +
                  " +" +
                  Sim.som(chapter[2])
                : "✓ Premyera boshlandi",
              mission ? "★ " + mission : "",
            ]
              .filter(Boolean)
              .join("\n"),
  );
  if(s.city36)cityHud36(p);
  mini37(p);
  setHudText("toast", p.until > s.t ? p.msg : "");
  setHudText("feed", s.chat.join("\n"));
}
function advanceGame(dt) {
  if (!panel.open && !vr.active && s.cart.team[0] === me && !s.tow) {
    const keysForCart = binds[code ? 0 : me];
    const turn =
      (keys[keysForCart[1]] || 0) - (keys[keysForCart[3]] || 0) - joy[0];
    yaw += T.MathUtils.clamp(turn, -1, 1) * 1.58 * dt;
  }
  if (!code && (!panel.open || $("liveCam") || $("pcShell")))
    Sim.tick(
      s,
      binds.map((_, i) => input(i)),
      dt,
    );
}
// Software presentation can stall for several physics steps. Integrate between
// frames and before key transitions, without replaying time spent in a hidden tab.
let simClock = performance.now();
function advanceCanvasClock() {
  const now = performance.now();
  let elapsed = Math.min(0.4, (now - simClock) / 1000);
  simClock = now;
  if (!s || document.hidden || R.isWebGLRenderer) return;
  while (elapsed > 0.00001) {
    const step = Math.min(elapsed, 1 / 30);
    advanceGame(step);
    elapsed -= step;
  }
}
if (!R.isWebGLRenderer) {
  setInterval(advanceCanvasClock, 1000 / 30);
  document.addEventListener("visibilitychange", () => {
    simClock = performance.now();
  });
}
function draw(t, dt, elapsed = dt) {
  let mobile = cam.aspect < 0.8;
  intro.visible = !s;
  game.visible = !!s;
  hand.visible = !!s;
  let fov = s ? (mobile ? 88 : 74) : 42;
  if (cam.fov !== fov) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  if (!s) {
    let x = mobile ? 1.25 : 1.2 - Math.min(3.1, cam.aspect * 1.69),
      d = mobile ? (8.4 / cam.aspect) * 0.85 : Math.max(10, 13 / cam.aspect);
    cam.position.set(x + 2.25 + Math.sin(t * 0.36) * 0.34, 3.49, d + 1);
    cam.lookAt(x, mobile ? 1.92 : 2.14, 1);
    hero.limbs[1].rotation.z = -2.22 + 0.42 * Math.sin(t * 5);
    hero.body.rotation.z = 0.045 * Math.cos(t * 3);
    friend.limbs[3].rotation.z = 1.05 + 0.23 * Math.sin(t * 4);
    friend.body.position.y = Math.abs(Math.sin(t * 3)) * 0.11;
  } else {
    if (R.isWebGLRenderer) {
      // Keep braking, collision and customer clocks in small steps when a GPU
      // frame stalls. A hidden tab never replays the time it spent away.
      let remaining = Math.min(0.4, elapsed);
      while (remaining > 1e-6) {
        const delta = Math.min(1 / 30, remaining);
        advanceGame(delta);
        remaining -= delta;
      }
    } else advanceCanvasClock();
    let p = s.ps[me],
      a = Sim.held(s, me);
    ui(p, a);
    fp(p, a, t, dt);
    extension.visible = s.wide;
    divider.visible = !s.wide;
    avatars.forEach((o, i) => {
      let q = s.ps[i];
      o.visible =
        !!q &&
        s.car?.team[0] !== i &&
        (i !== me || (chaseView && !vr.active && (a === s.cart || !!a?.model)));
      if (!q) return;
      let walk = Math.hypot(q.x - o.position.x, q.z - o.position.z) > 0.005,
        dance = q.dance > s.t;
      const age = 3.5 + s.t - q.dance,
        beat = age * 8.4;
      const weight = dance
        ? Math.max(0, Math.min(1, age * 4, (q.dance - s.t) * 4))
        : 0;
      const step = (o.stride = T.MathUtils.damp(
        o.stride ?? 0,
        walk ? 1 : 0,
        12,
        dt,
      ));
      const travel = Math.min(
        0.48,
        Math.hypot(q.x - o.position.x, q.z - o.position.z) *
          (code ? Math.min(1, dt * 17) : 1),
      );
      const phase = (o.phase =
        ((o.phase ?? 0) + travel * 4.18) % (2 * Math.PI));
      o.position.set(
        code ? o.position.x + (q.x - o.position.x) * Math.min(1, dt * 17) : q.x,
        0.01 +
          (q.height || 0) +
          0.013 * step * Math.abs(Math.sin(phase)) +
          0.17 * weight * Math.sin(beat) ** 2,
        code ? o.position.z + (q.z - o.position.z) * Math.min(1, dt * 17) : q.z,
      );
      const spin = T.MathUtils.smoothstep(age, 1.22, 2.37);
      o.body.rotation.y =
        q.face +
        (dance ? 2 * Math.PI * spin : 0) +
        weight * 0.31 * Math.sin(beat) +
        0.05 * step * Math.cos(phase);
      o.body.rotation.z =
        weight * 0.22 * Math.cos(beat) + 0.032 * step * Math.sin(phase);
      o.limbs.forEach((l, j) => {
        l.rotation.x =
          j % 2 && Sim.held(s, i)
            ? -1.35
            : 0.58 * step * Math.sin(phase) * (j === 0 || j === 3 ? 1 : -1);
        const sign = j < 2 ? -1 : 1;
        l.rotation.x +=
          weight *
          (j % 2
            ? -0.75 + 0.58 * sign * Math.sin(beat)
            : sign * 0.49 * Math.cos(beat));
        l.rotation.z =
          weight *
          sign *
          (j % 2
            ? 1.61 + 0.77 * sign * Math.cos(beat)
            : 0.19 + 0.13 * Math.sin(beat));
      });
      poseOther(o, q, t);
      o.tag.visible = i !== me;
      if (q.seated) {
        o.position.set(-1.03, -0.12, -5.08);
        o.body.rotation.y = 0;
        for (let j of [0, 2]) o.limbs[j].rotation.x = -1.35;
        for (let j of [1, 3])
          o.limbs[j].rotation.x = -1.28 + 0.11 * Math.sin(14 * t + j);
      } else if (s.t - q.started < 0.62)
        o.limbs[3].rotation.x =
          -1.58 * Math.sin((Math.PI * (s.t - q.started)) / 0.62);
    });
    let n = 0;
    function place(x, y, z, w = 1, product) {
      let l = loads[n++];
      l.visible = true;
      l.position.set(x, y, z);
      l.scale.set(w, 1, 1);
      styleParcel(l, product);
    }
    for (let [o, v] of [
      [cart, s.cart],
      [car, s.car],
      [bike, s.bike],
    ]) {
      o.visible = !!v;
      if (!v) continue;
      o.position.set(v.x, 0.02, v.z);
      o.rotation.y = -(v.yaw || 0);
      if (
        v.cargo &&
        !(v.box && v.team.length && expressMount.children.length)
      ) {
        const offset = v === s.car ? -0.96 : v === s.bike ? -0.62 : 0;
        place(
          v.x + Math.sin(o.rotation.y) * offset,
          v === s.car ? 1.54 : v === s.bike ? 1.53 : 1,
          v.z + Math.cos(o.rotation.y) * offset,
          1,
          v.cargo,
        );
      }
    }
    for (let l of s.loads)
      if (!l.team.includes(me))
        place(
          l.x,
          l.team.length ? 1.13 : 0.42,
          l.z + (l.n == 1 ? 0.58 : 0),
          l.n == 1 ? 1 : 1.65,
          l,
        );
    s.shelf.forEach((l, i) => {
      const c = s.customer;
      const x=Sim.slot35(s,i);
      const y = 0.74 + (i % 4 > 1 ? 0.9 : 0);
      if (c?.stage !== "reach" || c.pick !== l.bar)
        return place(x, y, -4.34, 1, l);
      const f = T.MathUtils.smoothstep(s.t - c.at, 0.45, 1.25);
      place(
        x + (0.232 - 0.232 * c.basket.length) * f,
        y + (1.12 - y) * f + 0.31 * Math.sin(f * Math.PI),
        -4.34 + 0.5 * f,
        1 - f * 0.65,
        l,
      );
    });
    for (; n < loads.length; n++) loads[n].visible = false;
    shiftView(p, a, t, dt);
    queueView(t, dt);
    refreshShop(p);
    shopView(p, a, t, dt);
    animateGloves(p, a, t, dt);
    if (!vr.active) vehicleCamera(a,dt);
    else backing26=false;
    updateStation(p, a, t, dt);
    cabin25(a);
    districtFrame(p, a, t, dt);
    streetFrame(p, a, t, dt);
    roadFrame28(p);
    pitFrame25(p,a,t,dt);
    atmosphere(p, a, t, dt);
    storm.visible =
      s.hazard?.kind !== 3 && (s.weather == 3 || jobOf(a)?.kind === 1);
    storm.position.set(p.x + Math.cos(t) * 4, 0, 5);
    updateStorm(t);
    rain.forEach((o, i) => {
      o.visible = s.weather == 1 || s.weather == 2;
      if (o.visible) {
        o.position.set(
          p.x + Math.sin(i * 23) * 8,
          10 - ((t * 12 + i * 7.13) % 10),
          p.z + Math.cos(i * 12) * 7,
        );
        const {x,z}=o.position;
        if((s.house&&x< -7.5&&x> -12.7&&Math.abs(z-200)<3.45)||
          (s.garage38&&x< -8.6&&x> -15&&Math.abs(z-209)<2.85)||
          (Math.abs(x)<(s.wide?8:4)&&z<0&&z> -6))o.visible=false;
        o.scale.set(
          ...(s.weather == 1 ? [0.04, 0.51, 0.04] : [0.15, 0.15, 0.15]),
        );
      }
    });
  }
  updateWeather(t, dt);
  if (R.isWebGLRenderer) {
    world.userData.sky.position.copy(cam.position);
    updateClouds37(dt);
    sun.target.position.set(cam.position.x, 0, cam.position.z);
    const dusk =
      s && !s.night ? T.MathUtils.clamp((s.t - s.dawn - 200) / 40, 0, 1) : 0;
    sun.position.set(-13, 22 - dusk * 16, 10).add(sun.target.position);
    renderClimate(dt, dusk);
  }
  if (!s) cabView.visible = false;
  showCourse();
  if (s) garageFrame(s.ps[me], Sim.held(s, me), dt);
  animateCity38(dt);
  animateFleet(t);
  driver27(t);
  driveFrame29(t,dt);
  streetFrame32(t,dt);
  cityNotice38();
  if (s?.lessonTow && !s.lessonTow.done && !s.coupling)
    setHudText(
      "task",
      s.tow
        ? "W • Aravani marra chizig‘iga olib boring   +65 000 so‘m"
        : "Aravani ulash tugmasini bosing",
    );
  if (s && !vr.active && Sim.held(s, me) === s.cart && !chaseView)
    lockCartHands(s.cart);
  streetLife(t, dt);
  serviceFrame33(dt);
  if(s)marketFrame35();
  if (R.isWebGLRenderer) {
    detailFrame();
    streetRenderer();
  } else
    for (const chunk of canvasRoad)
      chunk.visible =
        Math.abs(cam.position.z - chunk.userData.center) <
        Math.max(
          85,
          55 * Math.hypot(1, cam.aspect / cam.projectionMatrix.elements[5]) +
            22,
        );
  if (vr.active && s) vr.render();
  else R.render(world, cam);
}
onresize = () => {
  if (R.xr?.isPresenting) return;
  frame.dialog = null;
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  R.setPixelRatio(
    Math.min(R.stroyLimit || 1.25, devicePixelRatio) * (R.detail || 1),
  );
  R.setSize(innerWidth, innerHeight);
};
onresize();
// Keep the selected resolution fixed and measure presentation cadence.
R.detail = 1;
let sampleStart = 0,
  sampleCount = 0,
  lastShadow = -1;
// Some embedded browsers deliver a visible canvas just one animation callback
// per second. Never start a second rAF chain. Only wake for active gameplay.
const pace23 = { last: 0, start: 0, count: 0, hz: 0, slow: false, steady: 0, timer: 0 };
function pump23() {
  if (!s || document.hidden || vr.active || !pace23.slow) {
    pace23.slow = false;
    return;
  }
  const start = performance.now();
  // Schedule against the last actual draw. An early wake must not skip a full frame.
  if (start - last * 1000 >= 15.5) frame(start, true);
  const wait=last*1000+1000/60-performance.now();
  pace23.timer=setTimeout(pump23,Math.max(1,Math.ceil(wait)));
}
function watch23(ms) {
  const w = pace23;
  if (!w.start) w.start = ms;
  else if (++w.count && ms - w.start >= 1200) {
    w.hz = Math.round(10000 * w.count / (ms - w.start)) / 10;
    w.start = ms;
    w.count = 0;
  }
  const gap = ms - w.last;
  if (gap > 145 && w.last) {
    w.steady = 0;
    if (!w.slow) {
      w.slow = true;
      w.timer = setTimeout(pump23, 17);
    }
  } else if (w.slow && ++w.steady >= 3) {
    clearTimeout(w.timer);
    w.slow = false;
  }
  w.last = ms;
}
function frame(ms, backup = false) {
  // Three passes an XRFrame as the second argument during a headset session.
  if (backup !== true && !R.isWebGLRenderer) requestAnimationFrame(frame);
  if (!R.isWebGLRenderer && backup !== true && !document.hidden && s) {
    watch23(performance.now());
    ms = performance.now();
    if (pace23.slow && ms - last * 1000 < 15.5) return;
  }
  const t = ms / 1000;

  // The title is a still image. No need to render the hidden 3D world.
  if ((!s || document.hidden) && !vr.active) {
    clearTimeout(pace23.timer);
    pace23.slow = false;
    pace23.last = pace23.start = pace23.count = 0;
    sampleStart = sampleCount = 0;
    last = t;
    return;
  }
  // Skip the static background of paused local menus. CCTV and POS stay live.
  if (
    panel.open &&
    s &&
    !code &&
    !vr.active &&
    !$("liveCam") &&
    !$("pcShell") &&
    !$("office") &&
    !$("geo") &&
    frame.dialog === panel.firstElementChild &&
    frame.width === innerWidth &&
    frame.height === innerHeight
  ) {
    last = t;
    sampleCount = sampleStart = 0;
    return;
  }
  frame.dialog = panel.open ? panel.firstElementChild : null;
  frame.width = innerWidth;
  frame.height = innerHeight;
  if (vr.active) vr.poll();
  else {
    sampleCount++;
    if (!sampleStart || t - last > 2) {
      sampleStart = t;
      sampleCount = 0;
    } else if (t - sampleStart >= 1.5) {
      R.fps = Math.round((10 * sampleCount) / (t - sampleStart)) / 10;
      sampleStart = t;
      sampleCount = 0;
      setHudText(
        "fps",
        (R.mode || "Canvas") +
          (R.software ? "  ·  CPU  ·  " : "  ·  ") +
          (pace23.slow ? pace23.hz + " RAF/s · " + R.fps + " chizma/s" : R.fps + " FPS") +
          "  ·  " +
          Math.round(R.detail * 100) + "%" +
          (R.timing ? " · " + R.timing : ""),
      );
    }
    if (R.isWebGLRenderer && R.shadowMap.enabled) {
      R.shadowMap.autoUpdate = false;
      // Reuse the full-resolution shadow map between driving frames.
      const driving = s && Sim.held(s, me)?.model;
      const shadowHz = driving ? 30 : 60;
      if (t - lastShadow >= 1 / shadowHz - 0.001 || !sun.shadow.map) {
        R.shadowMap.needsUpdate = true;
        lastShadow = t;
      }
    }
  }
  if (vr.active && R.isWebGLRenderer) R.shadowMap.autoUpdate = true;
  const elapsed = Math.max(0, t - last);
  draw(t, Math.min(0.1, elapsed), elapsed > 1 ? 0.05 : elapsed);
  last = t;
}

function renderer(flat = false) {
  let domElement = document.createElement("canvas");
  if (!flat) {
    for (const detached of [false, true])
      for (const kind of ["webgl2", "webgl", "experimental-webgl"]) {
        for (const antialias of [true, false]) {
          if (detached && kind === "experimental-webgl") continue;
          try {
            domElement = document.createElement("canvas");
            if (detached && !domElement.transferControlToOffscreen) continue;
            const surface = detached
              ? domElement.transferControlToOffscreen()
              : domElement;
            surface.addEventListener("webglcontextcreationerror", event => {
              if (!glError23) glError23 = event.statusMessage || "";
            }, {once:true});
            const gl = surface.getContext(kind, {
              antialias,
              alpha: false,
              failIfMajorPerformanceCaveat: false,
              powerPreference: antialias ? "high-performance" : "default",
            });
            if (!gl) continue;
            const renderer = new T.WebGLRenderer({
              canvas: surface,
              context: gl,
              antialias,
            });
            renderer.mode = kind === "webgl2" ? "WebGL 2" : "WebGL 1";
            // Report a known software rasterizer locally, without collecting device IDs.
            const info = gl.getExtension("WEBGL_debug_renderer_info");
            renderer.software =
              !!info &&
              /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(
                gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
              );
            if (detached) {
              const resize = renderer.setSize.bind(renderer);
              renderer.setSize = (w, h) => {
                resize(w, h, false);
                domElement.style.width = w + "px";
                domElement.style.height = h + "px";
              };
              renderer.domElement = domElement;
            }
            surface.addEventListener("webglcontextlost", (event) => {
              event.preventDefault();
              $("gpuNotice").hidden = false;
            });
            surface.addEventListener("webglcontextrestored", () => {
              frame.dialog = null;
              $("gpuNotice").hidden = true;
            });
            return renderer;
          } catch (err) {
            console.warn(kind, err.message);
          }
        }
      }
    domElement = document.createElement("canvas");
  }
  const ctx = domElement.getContext("2d", {
      alpha: false,
      desynchronized: true,
    }),
    mat = new T.Matrix4(),
    instance = new T.Matrix4(),
    localPoint = new T.Vector3(),
    mv = new T.Matrix4();
  let ratio = 1,
    viewId = 0,
    previous = null,
    oldSky,
    oldF,
    fixed = false;
  const oldView = new T.Matrix4(),
    projections = new WeakMap();
  // Reuse camera-space commands only while the view is unchanged. Dynamic
  // silhouettes invalidate their old and new screen tiles in painter order.
  function screenRect(xy, tex) {
    let l = Infinity,
      t = Infinity,
      r = -Infinity,
      b = -Infinity;
    // An affine image uses a parallelogram even when the projected face
    // is trapezoidal. Include its actual fourth corner in damage tracking.
    for (let i = 0; i < xy.length; i++) {
      const x = tex && i === 2 ? xy[1][0] + xy[3][0] - xy[0][0] : xy[i][0];
      const y = tex && i === 2 ? xy[1][1] + xy[3][1] - xy[0][1] : xy[i][1];
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
    return [l, t, r, b];
  }
  const faceTones23 = new WeakMap();
  const ground = document.createElement("canvas");
  let baseLayer = null;
  function present(list, ctx, W, H, sky, partial) {
    const cols = Math.ceil(W / 96),
      rows = Math.ceil(H / 96);
    const tiles = new Uint8Array(rows * cols);
    let count = 0;
    function visit(entry, mark) {
      const r = entry[2];
      if (!r) {
        if (!mark) return true;
        count = tiles.length;
        return;
      }
      const left = Math.max(0, Math.floor((r[0] - 2) / 96)),
        right = Math.min(cols - 1, Math.floor((r[2] + 2) / 96)),
        top = Math.max(0, Math.floor((r[1] - 2) / 96)),
        bottom = Math.min(rows - 1, Math.floor((r[3] + 2) / 96));
      for (let y = top; y <= bottom; y++)
        for (let x = left; x <= right; x++) {
          const i = y * cols + x;
          if (mark) {
            if (!tiles[i]) {
              tiles[i] = 1;
              count++;
            }
          } else if (tiles[i]) return true;
        }
      return false;
    }
    if (partial) {
      const before = previous,
        next = new Set();
      for (const e of list) {
        next.add(e[1]);
        if (!before.has(e[1])) visit(e, true);
      }
      for (const e of before.values()) if (!next.has(e[1])) visit(e, true);
      partial = count < tiles.length * 0.6;
    }
    previous = fixed ? new Map(list.map((e) => [e[1], e])) : null;
    if (partial) {
      if (!count) return;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < tiles.length; i++)
        if (tiles[i])
          ctx.rect((i % cols) * 96, Math.floor(i / cols) * 96, 96, 96);
      ctx.clip();
    }
    // Opaque road, pavement and sky are sorted before every actor. Repaint
    // them on a new view, then restore only damaged tiles from a 1:1 copy.
    let baseCount = 0;
    if (fixed)
      while (baseCount < list.length && list[baseCount][0] > 70) baseCount++;
    if (
      fixed &&
      baseLayer?.length === baseCount &&
      baseLayer.every((paint, i) => paint === list[i][1])
    ) {
      ctx.drawImage(ground, 0, 0);
    } else {
      // A changed base (e.g. new pavement texture) must be captured unclipped.
      if (partial) {
        ctx.restore();
        partial = false;
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < baseCount; i++) list[i][1]();
      if (fixed) {
        if (ground.width !== W || ground.height !== H) {
          ground.width = W;
          ground.height = H;
        }
        ground.getContext("2d", { alpha: false }).drawImage(domElement, 0, 0);
        baseLayer = list.slice(0, baseCount).map((e) => e[1]);
      } else baseLayer = null;
    }
    for (let i = baseCount; i < list.length; i++) {
      const e = list[i];
      if (!partial || visit(e, false)) e[1]();
    }
    if (partial) ctx.restore();
  }
  return {
    domElement,
    setPixelRatio(value) {
      ratio = Math.min(1, value);
    },
    setSize(w, h) {
      previous = null;
      oldF = null;
      domElement.width = Math.round(w * ratio);
      domElement.height = Math.round(h * ratio);
      if (!flat) {
        domElement.style.width = w + "px";
        domElement.style.height = h + "px";
      }
    },
    render(scene, camera) {
      const timers = typeof performance === "undefined" ? null : performance;
      const started = timers?.now(), metric = { models: 0 };
      // Hidden districts, unused stock and inactive rigs can be skipped.
      scene.traverseVisible((node) => {
        if (node.matrixWorldAutoUpdate) node.updateWorldMatrix(false, false);
      });
      camera.updateMatrixWorld();
      const W = domElement.width,
        H = domElement.height,
        f = H * 0.5 * camera.projectionMatrix.elements[5];
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, climate.top);
      sky.addColorStop(0.58, climate.low);
      const stamp = climate.top + climate.low + ":" + canvasSurfaces.size;
      fixed =
        !flat &&
        oldView.equals(camera.matrixWorldInverse) &&
        oldF === f &&
        stamp === oldSky;
      if (!fixed) viewId++;
      oldView.copy(camera.matrixWorldInverse);
      oldF = f;
      oldSky = stamp;
      const drawList = [];
      const prepared = timers?.now();
      function projectMesh(o, m, slot = 0) {
        if (!fixed) return projectShape(o, m);
        let parts = projections.get(o);
        if (!parts) projections.set(o, (parts = []));
        const state = parts[slot],
          mat = o.material,
          ver = mat.map?.version;
        if (
          state &&
          state.view === viewId &&
          state.matrix.equals(m) &&
          state.material === mat &&
          state.shape === o.geometry &&
          state.color.equals(mat.color) &&
          state.ver === ver
        ) {
          for (const cmd of state.items) drawList.push(cmd);
          return;
        }
        const first = drawList.length;
        projectShape(o, m);
        if (first !== drawList.length)
          parts[slot] = {
            view: viewId,
            matrix: m.clone(),
            shape: o.geometry,
            material: mat,
            color: mat.color.clone(),
            ver,
            items: drawList.slice(first),
          };
        else parts[slot] = null;
      }
      function projectShape(o, m) {
        mv.multiplyMatrices(camera.matrixWorldInverse, m);
        let e = mv.elements,
          d = -e[14],
          w = Math.sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]),
          h = Math.sqrt(e[4]*e[4]+e[5]*e[5]+e[6]*e[6]),
          z = Math.sqrt(e[8]*e[8]+e[9]*e[9]+e[10]*e[10]),
          rad = (w + h + z) * 0.55;
        if (
          d + rad < 0.08 ||
          d > 51 ||
          Math.abs(e[12]) > (W * d) / (2 * f) + rad * 2 ||
          Math.abs(e[13]) > (H * d) / (2 * f) + rad * 2
        )
          return;
        if (d > 8 && (rad * f) / d < 0.85) return;
        let color = o.material.color,
          tex =
            o.geometry.isBufferGeometry && o.geometry.type === "PlaneGeometry"
              ? o.material.map?.image
              : null;
        let floor = m.elements[13] < 0.05 && h < 0.4;
        // Project both ends of a cylinder instead of taking its axis-aligned
        // rectangle. Otherwise diagonal rails obscure the entire trailer.
        if (
          o.geometry === cyl &&
          h > w * 1.15 &&
          Math.abs(z - w) < w * 0.1 &&
          d > Math.abs(e[6]) * 0.5 + 0.08
        ) {
          const far = d + e[6] * 0.5,
            near = d - e[6] * 0.5;
          const ax = W * 0.5 + (f * (e[12] - e[4] * 0.5)) / far,
            ay = H * 0.5 - (f * (e[13] - e[5] * 0.5)) / far;
          const bx = W * 0.5 + (f * (e[12] + e[4] * 0.5)) / near,
            by = H * 0.5 - (f * (e[13] + e[5] * 0.5)) / near;
          const width = Math.max(0.8, (f * w) / d);
          drawList.push([
            d,
            () => {
              ctx.lineCap = "round";
              ctx.lineWidth = width;
              ctx.strokeStyle = color.getStyle();
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
              if (width > 4) {
                ctx.lineWidth = 0.2 * width;
                ctx.strokeStyle = "rgba(255,255,255,.3)";
                ctx.beginPath();
                ctx.moveTo(ax, ay - width * 0.2);
                ctx.lineTo(bx, by - width * 0.2);
                ctx.stroke();
              }
            },
            fixed
              ? [
                  Math.min(ax, bx) - width,
                  Math.min(ay, by) - width,
                  Math.max(ax, bx) + width,
                  Math.max(ay, by) + width,
                ]
              : null,
          ]);
          return;
        }
        if (o.geometry !== cube && o.geometry !== soft && !tex && d > 0.06) {
          let x = W / 2 + (f * e[12]) / d,
            y = H / 2 - (f * e[13]) / d,
            rx = Math.max(0.6, (f * Math.hypot(e[0], e[4], e[8]) * 0.5) / d),
            ry = Math.max(0.5, (f * Math.hypot(e[1], e[5], e[9]) * 0.5) / d);
          if (x+rx+2<0 || x-rx-2>W || y+ry+2<0 || y-ry-2>H) return;
          drawList.push([
            floor ? 55 : d - z * 0.3,
            () => {
              ctx.fillStyle = softFill(ctx, o, x, y, rx, ry, color);
              ctx.beginPath();
              if (o.geometry.type === "ConeGeometry") {
                ctx.moveTo(x, y - ry);
                ctx.lineTo(x + rx, y + ry * 0.85);
                ctx.ellipse(x, y + ry * 0.85, rx, ry * 0.13, 0, 0, Math.PI);
                ctx.closePath();
              } else if (o.geometry === cyl && h > w * 0.65) {
                ctx.roundRect(
                  x - rx,
                  y - ry,
                  rx * 2,
                  ry * 2,
                  Math.min(rx * 0.32, ry * 0.24),
                );
              } else ctx.ellipse(x, y, rx, ry, 0, 0, 6.29);
              ctx.fill();
            },
            fixed ? [x - rx, y - ry, x + rx, y + ry] : null,
          ]);
          return;
        }
        let pt = [];
        for (let i = 0; i < 8; i++) {
          let a = i & 1 ? 0.5 : -0.5,
            b = i & 2 ? 0.5 : -0.5,
            c = tex ? 0 : i & 4 ? 0.5 : -0.5;
          pt.push([
            e[12] + a * e[0] + b * e[4] + c * e[8],
            e[13] + a * e[1] + b * e[5] + c * e[9],
            d - a * e[2] - b * e[6] - c * e[10],
          ]);
        }
        let faces = tex
          ? [[2, 3, 1, 0]]
          : floor
            ? [[2, 3, 7, 6]]
            : [
                [2, 3, 7, 6],
                [4, 5, 7, 6],
                [0, 2, 3, 1],
                [1, 3, 7, 5],
                [0, 4, 6, 2],
                [0, 1, 5, 4],
              ];
        faces.forEach((face, k) => {
          let pts = [];
          for (let j = 0; j < 4; j++) {
            let a = pt[face[j]],
              b = pt[face[(j + 1) % 4]];
            if (a[2] > 0.08) pts.push(a);
            if (a[2] > 0.08 != b[2] > 0.08) {
              let t = (0.08 - a[2]) / (b[2] - a[2]);
              pts.push([
                a[0] + t * (b[0] - a[0]),
                a[1] + t * (b[1] - a[1]),
                0.08,
              ]);
            }
          }
          if (pts.length < 3) return;
          let xy = pts.map(([x, y, l]) => [
            W / 2 + (x * f) / l,
            H / 2 - (y * f) / l,
          ]);
          if (
            xy.every((v) => v[0] < 0) ||
            xy.every((v) => v[0] > W) ||
            xy.every((v) => v[1] < 0) ||
            xy.every((v) => v[1] > H)
          )
            return;
          // Reject cropped or rear-facing labels before their affine map can
          // cover the frame. Labels on two-sided signs have separate faces.
          if (tex) {
            if (pts.length !== 4 || pt.slice(0, 4).some((q) => q[2] <= 0.08))
              return;
            const [a, b, , c] = xy;
            if (
              (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <=
              0
            )
              return;
          }
          // Cull back-facing box sides before sorting. Top has reversed winding.
          if (!floor && !tex) {
            const [a, b, c] = xy;
            const area =
              (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            if ((k === 0 ? -area : area) >= 0) return;
          }
          let depth = pts.reduce((v, q) => v + q[2], 0) / pts.length;
          drawList.push([
            floor ? 80 - m.elements[13] - h * 0.5 : depth - (tex ? 0.08 : 0),
            () => {
              if (tex) {
                let [a, b, , c] = xy;
                if (!c) return;
                ctx.save();
                ctx.transform(
                  (b[0] - a[0]) / tex.width,
                  (b[1] - a[1]) / tex.width,
                  (c[0] - a[0]) / tex.height,
                  (c[1] - a[1]) / tex.height,
                  ...a,
                );
                ctx.drawImage(tex, 0, 0);
                ctx.restore();
                return;
              }
              let shades = faceTones23.get(color);
              if (!shades || !shades.base.equals(color)) {
                shades = {base:color.clone(), top:color.getStyle(),
                  side:color.clone().multiplyScalar(.88).getStyle(),
                  end:color.clone().multiplyScalar(.62).getStyle()};
                faceTones23.set(color,shades);
              }
              ctx.fillStyle = k===0 ? shades.top : k<3 ? shades.side : shades.end;
              ctx.beginPath();
              for (let point of xy) ctx.lineTo(...point);
              ctx.closePath();
              if (k === 0 && canvasSurfaces.has(o.material))
                detailFace(ctx, o.material, xy);
              ctx.fill();
            },
            fixed ? screenRect(xy, tex) : null,
          ]);
        });
      }
      scene.traverseVisible((o) => {
        if (o.isGroup && o.userData.blenderRoot) {
          const begin = timers?.now();
          paintModel(o, camera, W, H, f, drawList, ctx);
          metric.models += timers?.now() - begin;
        }
        if (o.userData.fromBlender) return;
        if (!o.isMesh || o.isSky || o === world.userData.sky) return;
        if (o.isInstancedMesh && (o.parent === block || o.parent === town)) {
          if (!o.boundingSphere) o.computeBoundingSphere();
          const b = o.boundingSphere;
          localPoint
            .copy(b.center)
            .applyMatrix4(o.matrixWorld)
            .applyMatrix4(camera.matrixWorldInverse);
          if (-localPoint.z - b.radius > 51 || -localPoint.z + b.radius < 0)
            return;
        }
        if (o.isInstancedMesh) {
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, instance);
            mat.multiplyMatrices(o.matrixWorld, instance);
            projectMesh(o, mat, i);
          }
        } else projectMesh(o, o.matrixWorld);
      });
      drawList.sort((a, b) => b[0] - a[0]);
      const projected = timers?.now();
      present(drawList, ctx, W, H, sky, fixed && previous);
      if (timers) this.timing = [prepared-started, projected-prepared-metric.models, metric.models, timers.now()-projected].map(Math.round).join("/") + " ms · " + drawList.length;
      // Cached closures must not retain the whole frame.
      drawList.length = 0;
    },
  };
}
