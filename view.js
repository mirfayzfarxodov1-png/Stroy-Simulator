const T = THREE,
  $ = (id) => document.getElementById(id),
  panel = $("panel"),
  R = new T.WebGLRenderer({ antialias: true }),
  world = new T.Scene(),
  cam = new T.PerspectiveCamera(42, 1, 0.1, 115);
document.body.prepend(R.domElement);
world.background = new T.Color(0x71d8ff);
world.fog = new T.Fog(0xa4e9ff, 23, 65);
const sun = new T.DirectionalLight(0xffedd0, 2.15);
sun.position.set(-7, 12, 6);
world.add(sun, new T.HemisphereLight(0xfffaff, 0xd2ceff, 1.85));
const navy = 0x202f4c,
  wood = 0xce6430,
  yellow = 0xffb710,
  white = 0xfff7df,
  blue = 0x1676db,
  red = 0xee4038,
  green = 0x139878,
  skin = 0xffa56a,
  colors = [blue, red, green, 0x903ece];
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 12, 9),
  leaf = new T.DodecahedronGeometry(0.55),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 16),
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
  if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c }));
  let o = obj(p, new T.Mesh(g, mats.get(c)), x, y, z);
  o.scale.set(w, h, d);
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
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }),
  );
  return obj(p, o, x, y, z);
}
function builder(p, x, z, c, hat = yellow) {
  let a = group(p, x, 0, z);
  shade(a, 0, 0, 1.25, 0.72);
  let b = (a.body = group(a));
  a.limbs = [];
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
  shade(a, 0, 0, 1.95, 2.45);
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
const town = group(world),
  intro = group(world),
  game = group(world);
box(town, 0x91d542, 0, -0.28, 0, 150, 0.35, 120);
box(town, 0x677489, 5, -0.12, 5.8, 100, 0.2, 6);
for (let j = -12; j < 18; j++)
  box(town, white, j * 3, 0.001, 5.8, 1.5, 0.014, 0.125);
box(town, 0xffcc91, 5, -0.11, -2, 80, 0.21, 9.9);
for (let j = -16; j < 37; j += 2)
  box(town, white, j, 0.006, 2.86, 1.95, 0.04, 0.34);
for (let j = -9; j < 14; j++) {
  let x = j * 4.3,
    h = 4 + Math.cos(j * 45) * 3;
  box(
    town,
    [0xffaa76, 0x88cdfd, 0xffdb81][Math.abs(j) % 3],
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
  for (let z of [-10, 30]) {
    box(town, 0x9b593b, x, 1, z, 0.42, 2.6, 0.45);
    box(town, 0x39b863, x, 3, z, 3.6, 3.9, 3.4, leaf);
    box(town, 0x7ddd3b, x + 0.75, 3.65, z, 2.9, 2.6, 3, leaf);
  }
  for (let k = -1; k < 2; k++)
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
  box(a, c, 0, 2, -2.3, 8, 4, 4.5);
  box(a, navy, 0, 2, 0.03, 6.9, 3.45, 0.24);
  for (let i of [-1, 1]) {
    box(a, 0x50bcd3, i * 2.25, 1.59, 0.18, 1.88, 2.27, 0.08);
    box(a, white, i * 2.25, 1.56, 0.24, 0.095, 2.25, 0.07);
    box(a, white, i * 2.25, 0.45, 0.24, 2.07, 0.23, 0.2);
  }
  box(a, 0x633e37, 0, 1.36, 0.22, 1.88, 2.69, 0.1);
  for (let j = -5; j <= 5; j++) {
    let m = j % 2 ? red : white;
    box(a, m, j * 0.68, 3.15, 0.62, 0.68, 0.16, 1.28).rotation.x = 0.34;
    box(a, m, j * 0.68, 2.89, 1.22, 0.68, 0.34, 0.12);
    oval(a, m, j * 0.68, 2.73, 1.22, 0.68, 0.32, 0.12);
  }
  box(a, wood, 0, 4, -2, 8.6, 0.32, 5.6);
  let sign = group(a, 0, 4.16, 0.88);
  sign.rotation.z = -0.063;
  box(sign, navy, 0, 0, 0, 5.64, 1.21, 0.23);
  label(sign, title, 0, 0, 0.13, 5.4, 1.05, "#203050", "#ffdb54");
  for (let j of [-1, 1])
    oval(sign, white, j * 2.69, 0.06, 0.14, 0.1, 0.1, 0.06);
  return a;
}
storeFront(intro, 1, -2.4, "STROY SHOP", 0xff9336);
let hero = builder(intro, -0.25, 1.55, blue),
  friend = builder(intro, 2.74, 0.85, green, red);
hero.rotation.y = 0.28;
friend.rotation.y = -0.43;
hero.scale.setScalar(1.19);
friend.scale.setScalar(1.09);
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
      k ? 0x36ae55 : 0x8dde36,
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
function rack(p, x) {
  for (let j of [-1, 1]) box(p, navy, x + j * 1.42, 1, -4.35, 0.13, 2, 0.72);
  for (let y of [0.29, 1.19, 2]) box(p, wood, x, y, -4.35, 3, 0.1, 0.88);
  label(p, "TOKCHA", x, 2.46, -4.26, 2.6, 0.68);
}
function room(p, x, w) {
  box(p, 0xf6c179, x, 0.005, -4, w, 0.05, 6);
  box(p, 0xff9743, x, 1.69, -7, w, 3.45, 0.25);
  for (let j = 0; j < w; j++)
    box(p, 0xea9853, x - w / 2 + j, 0.036, -4, 0.035, 0.01, 6);
  rack(p, x == 0 ? 2 : 6);
}
room(game, 0, 8);
room(extension, 6, 4);
label(game, "STROY SHOP", 0, 3.24, -6.65, 4.85, 1).rotation.z = -0.07;
box(game, green, -2, 0.52, -4, 2.4, 1, 1);
box(game, navy, -2, 1.17, -4, 0.97, 0.48, 0.54);
label(game, "KASSA", -2, 1.97, -4, 2, 0.59, "#136453");
for (let [x, z, name] of Sim.shops) {
  storeFront(game, x, z - 1, name.toUpperCase(), x < 0 ? green : blue);
  builder(game, x, z + 0.2, 0xef6532, white);
  for (let j of [-1, 1])
    for (let k of [0, 1]) parcel(game, x + j * 2.55, 0.4 + k * 0.78, z + 0.42);
}
let customer = builder(game, 2, 0, 0xa94082, 0xfa97c4);
let avatars = colors.map((c, i) => {
  let a = builder(game, 0, 0, c, [yellow, red, green, white][i]);
  label(a, String(i + 1), 0, 2.78, 0, 0.56, 0.53);
  return a;
});
const cart = vehicle(game),
  car = vehicle(game, true),
  loads = Array.from({ length: 23 }, () => parcel(game, 0, 0, 0));
let storm = group(game);
for (let j = 0; j < 12; j++) {
  let g = box(
    storm,
    0x958ea9,
    0,
    j * 0.45,
    0,
    0.5 + j * 0.4,
    0.59,
    0.5 + j * 0.4,
    leaf,
  );
  g.rotation.y = j;
}
let rain = Array.from({ length: 95 }, () =>
  box(game, white, 0, 0, 0, 0.05, 0.4, 0.05),
);
function batch(root) {
  let batches = new Map();
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!o.isMesh || o.material.map) return;
    let key = o.geometry.uuid + o.material.uuid;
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
    root.add(mesh);
  }
}
batch(town);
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
  audio ??= new AudioContext();
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = freq;
  o.connect(g);
  g.connect(audio.destination);
  g.gain.value = 0.055;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
  o.start();
  o.stop(audio.currentTime + 0.15);
}
function sound(b) {
  mute = !mute;
  b.textContent = mute ? "×" : "♫";
  beep();
}
function modal(title, html) {
  keys = {};
  joy = [0, 0];
  panel.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    html +
    '<button onclick="panel.close()">Orqaga</button>';
  if (!panel.open) panel.showModal();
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
function onlineMenu() {
  modal(
    "Onlayn xona",
    location.protocol == "file:"
      ? "<p>Onlayn o‘yin uchun loyiha papkasida <b>node server.js</b> buyrug‘ini ishga tushiring va http://localhost:3000 ni oching.</p>"
      : '<p>Do‘stlaringiz bilan bir xil 4–10 belgili kod kiriting. Xona avtomatik ochiladi.</p><input id=roomcode maxlength=10 placeholder="Masalan, USTA24"><button class=play onclick="connect()">Kirish</button>',
  );
}
function connect() {
  let c = $("roomcode").value.toUpperCase().trim();
  if (/^[A-Z0-9]{4,10}$/.test(c)) start(1, c);
  else $("roomcode").placeholder = "4–10 ta lotin harfi yoki raqam";
}
function help() {
  modal(
    "Birinchi savdo",
    "<p>Chapdagi Bozorga boring. Savdolashib bo‘yoq oling. Stroy Shop kassasida chek chiqaring va o‘ngdagi tokchaga qo‘ying. Xaridor 5 soniyada keladi.</p><p>WASD yoki joystick bilan yuring. E — ushlash, chek va joylash. Q — qo‘yib yuborish. R — transport. F — raqs. 1–4 — faol o‘yinchi.</p><p>Ikki kishi arava yonida R ni bosadi. Birinchi ushlagan boshqaradi. Yaqinda yuk bilan R bosilsa, yuk ortiladi. Avval aravani qo‘yib yuboring, keyin R bilan yukni oling. Og‘ir yuk uchun sheriklar E ni bossin.</p>",
  );
}
function exitMenu() {
  modal(
    "Menyu",
    '<p>Chiqsangiz, mahalliy o‘yin saqlanmaydi.</p><button onclick="home()">Bosh menyu</button>',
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
  epoch++;
  s = null;
  code = "";
  panel.close();
  $("menu").hidden = $("tools").hidden = $("version").hidden = false;
  $("hud").hidden = true;
}
function start(n, c = "") {
  beep();
  epoch++;
  panel.close();
  localCount = n;
  prev = "";
  me = 0;
  queue = [];
  code = c;
  token = "";
  s = Sim.init();
  for (let i = 0; i < n; i++) Sim.join(s, i);
  $("menu").hidden = $("tools").hidden = $("version").hidden = true;
  $("hud").hidden = false;
  if (c) sync(epoch);
}
function act(k, i = me) {
  if (!s) return;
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
onkeydown = (e) => {
  if (panel.open || e.repeat) return;
  if (!s) {
    if (e.code == "Enter") start(1);
    return;
  }
  if (e.code == "Escape") return exitMenu();
  if (!code && s.ps[+e.key - 1]) me = +e.key - 1;
  keys[e.code] = 1;
  binds.slice(0, localCount).forEach((b, i) => {
    let j = b.indexOf(e.code);
    if (j >= 4) act(["use", "drop", "ride", "dance"][j - 4], code ? me : i);
  });
};
onkeyup = (e) => delete keys[e.code];
onblur = () => {
  keys = {};
  joy = [0, 0];
};
function input(i) {
  if (panel.open) return [0, 0];
  let b = binds[code ? 0 : i],
    k = (j) => keys[b[j]] || 0;
  return [
    k(3) - k(1) + (i == me ? joy[0] : 0),
    k(2) - k(0) + (i == me ? joy[1] : 0),
  ];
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
    setTimeout(() => sync(id), 42);
  } catch (e) {
    if (epoch == id) {
      home();
      modal("Xona ochilmadi", "<p id=err></p>");
      $("err").textContent = e.message + " • Node serverini tekshiring.";
    }
  }
}
function ui(p, a) {
  let m = Sim.market(p),
    buttons = [],
    add = (k, t) =>
      buttons.push(
        "<button " +
          (buttons.length ? "" : "class=play") +
          " onclick=\"act('" +
          k +
          "')\">" +
          t +
          "</button>",
      );
  let target =
    m < 0
      ? "← Bozor · 12 m    |    Ombor →    |    Zavod →"
      : "Savdogar • " + Sim.shops[m][2];
  if (a) {
    target =
      a.team.length +
      "/" +
      a.n +
      " kishi · " +
      (a.g == null
        ? a === s.cart
          ? "Arava"
          : "Pikap"
        : Sim.goods[a.g][0] + " → " + (a.check ? "Tokcha" : "Kassa"));
    if (a.g != null) add("use", a.check ? "Joylash" : "Chek chiqarish");
    add("drop", "Qo‘yib yuborish");
  } else {
    if (m >= 0) {
      for (let g of [[0, 1], [2, 3], [4]][m]) {
        let [name, price] = Sim.goods[g];
        add(
          "buy" + g,
          name +
            " $" +
            Math.round(price * (1 - p.deal * 0.05)) +
            " · " +
            (g == 4 ? 1 : g + 1) +
            " kishi",
        );
      }
      add("deal", "Savdolashish");
    }
    if (Sim.near(p, -2, -4)) {
      if (!s.wide) add("expand", "Kengaytirish $550");
      if (!s.car) add("car", "Pikap $700");
    }
    let b = Sim.available(s, p);
    if (b && b.g != null) add("use", "Yukni ushlash");
    if (m < 0)
      target =
        p.x < -5
          ? "Stroy Shop →"
          : p.x > 7
            ? "← Stroy Shop   •   " +
              (p.x < 13 ? "Ombor →" : p.x < 28 ? "Zavod →" : "← Ombor")
            : "← Bozor  •  ↑ Stroy Shop  •  Ombor →";
  }
  let v = [s.cart, s.car].find((v) => v && Sim.dist(p, v) < 2.6);
  if (v && a !== v)
    add(
      "ride",
      a
        ? "Ortish"
        : v.cargo
          ? "Yukni olish"
          : v === s.cart
            ? "Arava · " + v.team.length + "/2"
            : "Haydash",
    );
  if (!code && localCount > 1)
    buttons.push(
      '<button onclick="me=(me+1)%localCount">P' + (me + 1) + " ⇄</button>",
    );
  let str = buttons.join("");
  if (str != prev) {
    $("actions").innerHTML = str;
    prev = str;
  }
  $("stats").textContent =
    (code ? code + " • " : "") +
    "P" +
    (me + 1) +
    "   $" +
    p.m +
    "   •   " +
    s.sold +
    " sotildi   •   " +
    ["Quyosh", "Yomg‘ir", "Do‘l", "Tornado"][s.weather];
  let mission =
    s.quest === 1 && Object.keys(s.ps).length === 1
      ? "2 ta savdo +$60"
      : Sim.missions[s.quest];
  $("task").textContent = target + (mission ? "\n★ " + mission : "");
  $("toast").textContent = p.until > s.t ? p.msg : "";
  $("feed").textContent = s.chat.join("\n");
}
function draw(t, dt) {
  let mobile = cam.aspect < 0.8;
  intro.visible = !s;
  game.visible = !!s;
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
    if (!code && !panel.open)
      Sim.tick(
        s,
        binds.map((_, i) => input(i)),
        dt,
      );
    let p = s.ps[me],
      a = Sim.held(s, me);
    ui(p, a);
    let dist = mobile ? 1.35 : 1;
    cam.position.set(p.x, 12 * dist, p.z + 10 * dist);
    cam.lookAt(p.x, 0, p.z - 1.6);
    extension.visible = s.wide;
    avatars.forEach((o, i) => {
      let q = s.ps[i];
      o.visible = !!q;
      if (!q) return;
      let walk = Math.hypot(q.x - o.position.x, q.z - o.position.z) > 0.005,
        dance = q.dance > s.t;
      o.position.set(
        code ? o.position.x + (q.x - o.position.x) * Math.min(1, dt * 17) : q.x,
        dance ? 0.45 * Math.abs(Math.sin(t * 8)) : 0.04,
        code ? o.position.z + (q.z - o.position.z) * Math.min(1, dt * 17) : q.z,
      );
      o.body.rotation.y = dance ? t * 10 : q.face;
      o.body.rotation.z = dance ? 0.3 * Math.cos(t * 8) : 0;
      o.limbs.forEach((l, j) => {
        l.rotation.x =
          j % 2 && Sim.held(s, i)
            ? -1.35
            : walk
              ? 0.61 * Math.sin(t * 13) * (j == 0 || j == 3 ? 1 : -1)
              : 0;
        l.rotation.z = dance && j % 2 ? (j == 1 ? -2 : 2) : 0;
      });
    });
    let n = 0;
    function place(x, y, z, w = 1) {
      let l = loads[n++];
      l.visible = true;
      l.position.set(x, y, z);
      l.scale.x = w;
    }
    for (let [o, v] of [
      [cart, s.cart],
      [car, s.car],
    ]) {
      o.visible = !!v;
      if (!v) continue;
      o.position.set(v.x, 0.02, v.z);
      if (v.cargo) place(v.x, 1, v.z - 0.32);
    }
    for (let l of s.loads)
      place(
        l.x,
        l.team.length ? 1.13 : 0.42,
        l.z + (l.n == 1 ? 0.58 : 0),
        l.n == 1 ? 1 : 1.65,
      );
    s.shelf.forEach((l, i) =>
      place(
        (i < 4 ? 2 : 6) + (i % 2 ? 0.55 : -0.55),
        0.74 + (i % 4 > 1 ? 0.9 : 0),
        -4.34,
      ),
    );
    for (; n < loads.length; n++) loads[n].visible = false;
    customer.visible = !!s.shelf.length;
    if (customer.visible) {
      customer.position.z = -2.52 + 1.73 * (s.shelf[0].time - s.t);
      customer.rotation.y = Math.PI;
    }
    storm.visible = s.weather == 3;
    storm.position.set(p.x + Math.cos(t) * 4, 0, 5);
    storm.rotation.y = t * 5;
    rain.forEach((o, i) => {
      o.visible = s.weather == 1 || s.weather == 2;
      if (o.visible) {
        o.position.set(
          p.x + Math.sin(i * 23) * 8,
          10 - ((t * 12 + i * 7.13) % 10),
          p.z + Math.cos(i * 12) * 7,
        );
        o.scale.set(
          ...(s.weather == 1 ? [0.04, 0.51, 0.04] : [0.15, 0.15, 0.15]),
        );
      }
    });
  }
  R.render(world, cam);
}
onresize = () => {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  R.setPixelRatio(Math.min(1.25, devicePixelRatio));
  R.setSize(innerWidth, innerHeight);
};
onresize();
function frame(ms) {
  let t = ms / 1000;
  draw(t, Math.min(0.1, t - last));
  last = t;
  requestAnimationFrame(frame);
}
frame(0);
