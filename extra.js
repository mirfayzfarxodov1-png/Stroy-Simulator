// Session preferences and character actions
function savedName(i) {
  return localStorage.getItem("stroy3Name" + i) || "Usta " + (i + 1);
}
function profile() {
  let slots = s ? (code ? [0] : [me]) : [0, 1, 2, 3];
  modal(
    "Usta profili",
    "<p>Onlayn o‘yinda birinchi ism ishlatiladi. Qolganlari bitta klaviaturada o‘ynash uchun.</p>" +
      slots
        .map(
          (i) =>
            "<label>O‘yinchi " +
            (i + 1) +
            '<input id="nick' +
            i +
            '" maxlength=16></label>',
        )
        .join("") +
      "<button class=play id=saveNames>Saqlash</button>",
  );
  slots.forEach((i) => ($("nick" + i).value = savedName(i)));
  $("saveNames").onclick = () => {
    for (let i of slots) {
      let name =
        $("nick" + i)
          .value.replace(/[^\p{L}\p{N} _’‘'-]/gu, "")
          .trim() || "Usta " + (i + 1);
      localStorage.setItem("stroy3Name" + i, name);
      if (s) act("name:" + name);
    }
    $("user").textContent = savedName(0);
    panel.close();
  };
}
$("user").textContent = savedName(0);
function gestures() {
  modal(
    "Harakatlar",
    [
      ["dance", "Raqs", "F"],
      ["finger", "O‘rta barmoq", "B"],
      ["wave", "Salom", ""],
      ["clap", "Qarsak", ""],
    ]
      .map(
        ([k, title, key]) =>
          "<button onclick=\"act('" +
          k +
          "');panel.close()\">" +
          title +
          "  " +
          key +
          "</button>",
      )
      .join(""),
  );
}
let beat = 0,
  loop;
function music() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  if (loop) return;
  function note(n, d, g, type = "triangle") {
    let osc = audio.createOscillator(),
      vol = audio.createGain(),
      time = audio.currentTime;
    osc.type = type;
    osc.frequency.value = 440 * Math.pow(2, (n - 69) / 12);
    osc.connect(vol);
    vol.connect(audio.destination);
    vol.gain.setValueAtTime(0.0001, time);
    vol.gain.exponentialRampToValueAtTime(g, time + 0.014);
    vol.gain.exponentialRampToValueAtTime(0.0001, time + d);
    osc.start(time);
    osc.stop(time + d + 0.03);
  }
  loop = setInterval(() => {
    if (mute || document.hidden) return;
    let n = beat++ % 64,
      root = [45, 41, 48, 43][Math.floor(n / 16)],
      dancing = s && s.ps[me]?.dance > s.t;
    if (n % 4 === 0) note(root - 12, 0.53, 0.095, "sine");
    if (n % 8 === 4) note(51, 0.11, 0.07, "triangle");
    if (n % 2 === 0 || dancing)
      note(
        root +
          [12, 19, 24, 19, 15, 24, 27, 19][(n >> 1) % 8] +
          (n % 2 ? 12 : 0),
        0.28,
        dancing ? 0.067 : 0.032,
      );
    if (n % 4 === 2) note(94, 0.043, 0.008, "square");
  }, 145);
}
document.addEventListener("pointerdown", music, { once: true });
const lessons = [
  "",
  "Bosh ko‘cha orqangda. M ni bosib manzil tanla. Kompas yo‘lni ko‘rsatadi.",
  "R bilan aravani ushla. Savdogar oldida Q bilan qo‘y. Savdolashsang, 15% tejaysan.",
  "Yukni qo‘lga olgach, arava yonida R ni bos. Yana R bilan aravani sur.",
  "Yo‘l buzilsa ochiq chetdan o‘t. 50 soniyada kassaga yetsang, $25 ustama bor.",
  "Aravani qo‘y, «Yukni olish»ni bos. Kassada E, keyin tokchada yana E.",
];
const cops = avatars.map(() => {
  let c = builder(game, 0, 0, 0x284279, navy);
  label(c, "POLITSIYA", 0, 2.71, 0, 1.95, 0.48);
  return c;
});
const gap = group(game),
  roller = group(game);
box(gap, 0x292d35, 0, 0.042, 0, 4.2, 0.055, 2.31);
for (let i = -2; i < 3; i++) {
  let j = group(gap, i * 0.81, 0, 0.1 * Math.cos(i));
  box(j, 0x77523d, 0, 0.11, 0, 0.82, 0.3, 1.9, leaf);
  for (let k of [-1, 1]) {
    box(j, 0xe96319, 0, 0.23, k * 1.21, 0.24, 0.46, 0.24, cyl);
    box(j, white, 0, 0.32, k * 1.21, 0.25, 0.104, 0.25, cyl);
  }
}
for (let i = -1; i <= 1; i++)
  box(roller, wood, i * 0.55, 0.4, 0, 0.72, 0.51, 0.72, cyl).rotation.z =
    Math.PI / 2;
function jobOf(a) {
  let j = a?.job || a?.cargo?.job;
  return j && s.t < j.deadline ? j : null;
}
function makeFinger(parent, y, z, length) {
  let f = group(parent, 0, y, z);
  box(
    f,
    0xee9034,
    0,
    length * 0.47,
    0,
    length * 0.34,
    length,
    0.36 * length,
    cyl,
  );
  oval(f, 0xfa9a3c, 0, length, 0, length * 0.34, length * 0.37, length * 0.34);
  return f;
}
const finger = makeFinger(hand.children[1], 0.2, 0, 0.19);
for (let avatar of avatars)
  avatar.finger = makeFinger(avatar.limbs[3], -0.66, 0.04, 0.36);
function poseOther(o, q, t) {
  if (o.tagName !== q.name) {
    o.tagName = q.name;
    let tex = o.tag.material.map,
      ctx = tex.image.getContext("2d");
    ctx.fillStyle = "#15252c";
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "white";
    ctx.font = "bold 76px Arial";
    ctx.textAlign = "center";
    ctx.fillText(q.name, 256, 91, 478);
    tex.needsUpdate = true;
  }
  o.tag.quaternion.copy(cam.quaternion);
  let active = q.pose > s.t ? q.emote : "",
    arm = o.limbs[3];
  o.finger.visible = active === "finger";
  o.finger.rotation.z = Math.PI;
  if (active === "finger" || active === "wave")
    arm.rotation.z = active === "finger" ? 3 : 2.45 + 0.48 * Math.sin(10 * t);
  if (active === "clap")
    for (let j of [1, 3]) {
      o.limbs[j].rotation.x = -1.42;
      o.limbs[j].rotation.y =
        (j === 1 ? 1 : -1) * (0.58 + 0.28 * Math.sin(t * 15));
    }
  else o.limbs[1].rotation.y = arm.rotation.y = 0;
  if (q.punch > s.t) arm.rotation.x = -1.65;
}
function effects(p, a, t, dt) {
  let em = p.pose > s.t ? p.emote : "",
    right = hand.children[1];
  finger.visible = em === "finger";
  for (let h of hand.children.slice(0, 2)) {
    h.rotation.x = -1.12;
    h.rotation.z = 0;
    h.position.z = -0.52;
  }
  if (em === "wave" || finger.visible) {
    right.rotation.x = -0.22;
    right.position.y = -0.23;
    right.position.x = Math.min(0.205, 0.24 * cam.aspect);
    right.rotation.z = finger.visible ? -0.09 : 0.5 * Math.cos(t * 10);
  }
  if (em === "clap")
    for (let j of [0, 1]) {
      let h = hand.children[j];
      h.position.x = (j ? 1 : -1) * (0.2 + 0.105 * Math.sin(t * 14));
      h.position.y = -0.22;
      h.rotation.x = -0.46;
    }
  if (p.punch > s.t) {
    let v = Math.sin((p.punch - s.t) * Math.PI * 2);
    right.position.z -= 0.55 * v;
    right.position.y += 0.29 * v;
    right.position.x -= 0.18 * v;
  }
  for (let [i, v] of vendors.entries()) {
    v.rotation.z = s.hit[i] > s.t ? 0.35 * Math.sin((s.hit[i] - s.t) * 4.8) : 0;
    v.body.position.y = 0.018 * Math.sin(t * 2 + i);
  }
  cops.forEach((o, i) => {
    let q = s.ps[i],
      c = q?.police;
    o.visible = !!c?.started;
    if (!o.visible) return;
    o.position.set(c.x, 0.075 * Math.abs(Math.sin(t * 10)), c.z);
    o.rotation.y = Math.atan2(q.x - c.x, q.z - c.z);
    o.limbs.forEach(
      (l, j) =>
        (l.rotation.x =
          0.72 * Math.sin(t * 12) * (j === 0 || j === 3 ? 1 : -1)),
    );
  });
  let job = jobOf(a);
  gap.visible = job?.kind === 0;
  roller.visible = job?.kind === 2;
  if (job) {
    gap.position.set(job.x + (job.z > 0 ? -1.55 : 0), 0, job.z);
    roller.position.set(job.x + 2.6 * Math.sin(s.t * 1.8), 0, job.z);
    roller.rotation.x = t * 4;
  }
  let alert = p.police
    ? s.t < p.police.at
      ? "Politsiya keladi • " + Math.ceil(p.police.at - s.t) + " s"
      : "Politsiya ortingizda • " + Math.round(Sim.dist(p, p.police)) + " m"
    : job
      ? [
          "Yo‘l cho‘kdi • Chetdan o‘ting",
          "To‘fon • Aravani ushlang",
          "Quvurlar dumalayapti",
        ][job.kind] +
        "  /  " +
        Math.ceil(job.deadline - s.t) +
        " s  +$25"
      : "";
  $("alert").textContent = alert;
  if (p.lessonEnd > s.t) {
    $("dialogue").hidden = false;
    $("line").textContent = lessons[p.lesson];
  } else if (s.chapterTime && s.t - s.chapterTime < 6) {
    $("dialogue").hidden = false;
    $("line").textContent =
      Sim.story[s.chapter]?.[4] ||
      "Kinoteatr ochildi! Birinchi qator bizniki. Ertaga yana savdo!";
  } else
    $("line").textContent =
      "Mana bizning do‘kon! Orqangda Ustalar ko‘chasi. Kinoteatr uchun Eshik rastasidan bo‘yoq olib kel.";
}
// 5×5 construction bench and in-world display
const display = group(game, 2.92, 0.81, -1.44);
box(game, navy, 2.92, 0.42, -1.44, 1.28, 0.8, 1.2);
label(game, "USTAXONA", 2.92, 0.56, -0.823, 1.18, 0.31);
let model =
  JSON.parse(localStorage.getItem("stroyBench") || "null") ||
  Array.from({ length: 25 }, () => []);
let draft,
  ink = "#fb9047",
  erase = false;
function placeModel() {
  display.clear();
  model.forEach((stack, i) =>
    stack.forEach((c, h) =>
      box(
        display,
        parseInt(c.slice(1), 16),
        ((i % 5) - 2) * 0.19,
        h * 0.19 + 0.1,
        (((i / 5) | 0) - 2) * 0.19,
        0.19,
        0.19,
        0.19,
      ),
    ),
  );
}
placeModel();
function studio() {
  draft = structuredClone(model);
  erase = false;
  modal(
    "3D ustaxona",
    '<canvas id=studio width=640 height=290></canvas><div id=grid></div><p>Katakni bosing. Ustma-ust 6 qavatgacha qurishingiz mumkin.</p><div class=palette><input type=color value="' +
      ink +
      '" oninput="ink=this.value;erase=false;refreshGrid()"><button id=rubber onclick="erase=!erase;refreshGrid()">O‘chirgich</button></div><button class=play onclick="model=draft;localStorage.setItem(\'stroyBench\',JSON.stringify(model));placeModel();panel.close()">Do‘konimga qo‘yish</button>',
  );
  for (let i = 0; i < 25; i++) {
    let b = document.createElement("button");
    b.onclick = () => {
      let a = draft[i];
      if (erase) a.pop();
      else if (a.length < 6) a.push(ink);
      refreshGrid();
    };
    $("grid").append(b);
  }
  refreshGrid();
}
function refreshGrid() {
  $("rubber").className = erase ? "play" : "";
  draft.forEach((a, i) => {
    let b = $("grid").children[i];
    b.style.background = a.at(-1) || "#304453";
    b.textContent = a.length || "+";
  });
}
function previewModel(t) {
  let ctx = $("studio").getContext("2d");
  ctx.clearRect(0, 0, 640, 290);
  let c = Math.cos(t * 0.46),
    d = Math.sin(t * 0.46),
    blocks = [];
  const pt = (x, y, z) => [
    320 + 31 * (x * c - z * d),
    199 - 27 * y + 14 * (z * c + x * d),
  ];
  draft.forEach((a, i) => {
    let x = (i % 5) - 2,
      z = ((i / 5) | 0) - 2;
    [...["#475e68"], ...a].forEach((color, y) =>
      blocks.push({ x, y: y - 1, z, color }),
    );
  });
  blocks.sort((a, b) => (a.x - b.x) * d + (a.z - b.z) * c + (a.y - b.y) * 0.65);
  for (let { x, y, z, color } of blocks) {
    function face(ps, k) {
      ctx.beginPath();
      ps.forEach((q) => ctx.lineTo(...q));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0," + k + ")";
      ctx.fill();
      ctx.strokeStyle = "#10202c66";
      ctx.stroke();
    }
    let h = y < 0 ? -0.09 : y,
      X = x + 0.5 * Math.sign(d),
      Z = z + 0.5 * Math.sign(c);
    face(
      [
        pt(X, h, z - 0.5),
        pt(X, h, z + 0.5),
        pt(X, y + 1, z + 0.5),
        pt(X, y + 1, z - 0.5),
      ],
      0.38,
    );
    face(
      [
        pt(x - 0.5, h, Z),
        pt(x + 0.5, h, Z),
        pt(x + 0.5, y + 1, Z),
        pt(x - 0.5, y + 1, Z),
      ],
      0.19,
    );
    face(
      [
        pt(x - 0.5, y + 1, z - 0.5),
        pt(x + 0.5, y + 1, z - 0.5),
        pt(x + 0.5, y + 1, z + 0.5),
        pt(x - 0.5, y + 1, z + 0.5),
      ],
      0,
    );
  }
}
let lastChapter = 0;
function storyInfo() {
  let c = Sim.story[s.chapter];
  modal(
    c?.[3] || "Premyera boshlandi!",
    c
      ? "<p>" +
          c[4] +
          '</p><button class=play onclick="goal=' +
          c[1] +
          ';panel.close()">Kompas • ' +
          Sim.shops[c[1]][2] +
          "</button>"
      : "<p>Kinoteatr ochildi! Endi do‘koningizni kengaytirib, erkin savdoni davom ettiring.</p>",
  );
}
frame(0);
