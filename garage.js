// Open-air dealerships. The two bays share geometry with the driveable vehicles.
const garageInk = 0x17232d,
  alloy = 0x9ba7ac,
  safety = 0xff972c;
function trimTruck(root) {
  for (const side of [-1, 1]) {
    const x = side * 0.82;
    box(root, garageInk, x, 1.92, 0.43, 0.055, 1.11, 0.055, cyl).rotation.x =
      Math.PI / 2;
    box(root, alloy, x, 1.39, -0.51, 0.067, 0.68, 0.067, cyl).rotation.x = 0.37;
    box(root, garageInk, x, 1.48, -0.39, 0.1, 0.1, 0.65, cyl).rotation.x = 0.35;
    box(root, 0xff453a, x, 0.87, -1.773, 0.13, 0.31, 0.055);
    box(root, 0xffbb4b, x, 1.07, -1.78, 0.13, 0.07, 0.045);
    box(root, alloy, side * 0.995, 0.48, 0.06, 0.14, 0.075, 1.41);
    box(root, 0xeaf9ff, side * 0.66, 1.0, 1.866, 0.35, 0.055, 0.04);
    for (let i = 0; i < 5; i++)
      box(
        root,
        alloy,
        side * (0.05 + i * 0.08),
        0.83,
        1.885,
        0.024,
        0.27,
        0.03,
      );
  }
  box(root, garageInk, 0, 1.68, -0.635, 0.083, 1.71, 0.083, cyl).rotation.z =
    Math.PI / 2;
  box(root, garageInk, 0, 1.97, 0.91, 1.41, 0.12, 0.115);
  for (let i = -4; i <= 4; i++)
    box(root, 0xffeaca, i * 0.146, 1.975, 0.978, 0.12, 0.069, 0.025);
  label(
    root,
    "01   S  019",
    0,
    0.65,
    -1.903,
    0.57,
    0.143,
    "#e4e5de",
    "#182128",
  ).rotation.y = Math.PI;
  batch(root);
}
function proRails(root) {
  for (const side of [-1, 1]) {
    for (const z of [-0.97, 0, 0.97])
      box(root, garageInk, side * 0.735, 1.22, z, 0.065, 0.58, 0.065, cyl);
    for (const y of [1.17, 1.43]) {
      box(root, alloy, side * 0.735, y, 0, 0.052, 2.07, 0.052, cyl).rotation.x =
        Math.PI / 2;
      box(root, safety, 0, y, side * 0.97, 0.052, 1.48, 0.052, cyl).rotation.z =
        Math.PI / 2;
    }
    box(root, garageInk, side * 0.83, 0.65, 0, 0.265, 0.06, 1.98);
    box(root, 0xe74332, side * 0.82, 0.59, 1, 0.2, 0.095, 0.06);
  }
  batch(root);
}
const proKit = group(cart),
  truckKit = group(car);
proRails(proKit);
trimTruck(truckKit);
function makeBay(side) {
  const auto = side > 0, width = auto ? 16.4 : 9.5, depth = auto ? 8.4 : 5.5;
  const bay = group(game, side * (7.35 + depth/2), 0, 25);
  const accent = auto ? 0x69d6c4 : safety;
  bay.rotation.y = (-side * Math.PI) / 2;
  const shell = group(bay);
  const wall = width/2, front = depth/2, height = auto ? 5.35 : 4;
  box(shell, 0x424c53, 0, .025, 0, width, .085, depth);
  box(shell, garageInk, 0, height/2, -front, width, height, .21);
  for (let j=-Math.floor(width*2);j<=Math.floor(width*2);j++)
    box(shell, 0x394551, j*.246, height/2, .14-front, .042, height-.1, .06);
  for (const x of [.5-wall,wall-.5]) {
    box(shell,garageInk,x,height/2,0,.23,height,depth);
    box(shell,accent,x,height/2,front+.05,.13,height,.1);
  }
  box(shell, garageInk, 0, height, 0, width+.25, .29, depth+.42);
  box(shell, accent, 0, height-.18, front+.22, width, .063, .065);
  label(shell,auto ? "ATLAS    /    AVTOSALON" : "02   /   ARAVA PRO",
    0,height+.3,front+.14,auto ? 10 : 6.7,.94,"#13202b",auto ? "#9cfbe3" : "#ffc078");
  const pads = auto ? [
    [-5, "ATLAS 4×4    700 000"], [0,"EXPRESS    855 000"], [5,"MOTO    350 000"]
  ] : [[-2.28,"PRO    120 000"], [2.28,"TEZLIK    +25%"]];
  pads.forEach(([x,name],index) => {
    const w = auto ? 4.67 : 3.98;
    box(shell,0x253039,x,.116,0,w,.13,4.34);
    box(shell,accent,x,.177,2.18,w,.034,.05);
    for (const sign of [-1,1]) {
      box(shell,0xfff4d9,x+sign*1.56,height-.19,.04,.092,.06,depth-.57);
      box(shell,alloy,x+sign*(w/2-.07),.183,0,.043,.013,4.29);
    }
    if(auto) {
      label(shell,"0"+(index+1),x,3.4,.24-front,2.3,1.32,"#1b313e","#8ddcce");
      box(shell,accent,x,2.49,.22-front,3.25,.065,.044);
    }
    box(shell,alloy,x,.295,2.26,.053,.37,.053,cyl);
    box(shell,garageInk,x,.55,2.24,2.72,.55,.065);
    label(shell,name,x,.55,2.29,2.63,.48,"#142839","#ffcf7a");
  });
  if (auto) {
    for (let x=-7;x<=7;x++) box(shell,0x8b9a9e,x,.069,3.19,.016,.008,1.95);
    for (const x of [-2.5,2.5]) {
      box(shell,alloy,x,2.55,-2.65,.19,5.2,.2);
      box(shell,accent,x,2.61,-2.53,.054,4.88,.04);
    }
  }
  batch(shell);
  return bay;
}
const expressBody23 = glbLoader.loadAsync("models/express.glb")
  .then(file => file.scene).catch(error => { console.warn(error); return null; });
const motorBay = makeBay(1),
  repairBay = makeBay(-1);
for (const [key, bay, x] of [
  ["pikap", motorBay, -5],
  ["pikap", motorBay, 0],
  ["moto", motorBay, 5],
  ["arava", repairBay, -2.28],
  ["arava", repairBay, 2.28],
]) {
  const stand = group(bay, x, 0.19, 0);
  stand.rotation.y = x === 0 ? 0.27 : -0.53;
  if (key === "pikap") trimTruck(group(stand));
  if (key === "arava" && x < 0) proRails(group(stand));
  const displayTask = assetTasks[modelFiles.indexOf(key)].then(async () => {
    const src = loadedModels.get(key);
    if (!src) return;
    const display = src.clone(true);
    if (bay === motorBay && x === 0) {
      const extension = await expressBody23;
      if (extension) display.add(extension.clone(true));
    }
    display.userData.blenderRoot = true;
    display.traverse((m) => {
      if (m.isMesh) {
        m.userData.fromBlender = true;
        m.castShadow = m.receiveShadow = true;
        if (["coral", "red", "teal"].includes(m.material.name)) {
          m.material = m.material.clone();
          m.material.color.setHex(
            key === "pikap" ? (x === 0 ? 0xc8492b : 0x21616a) : x < 0 ? 0xcc7232 : 0x365f67,
          );
        }
      }
    });
    stand.add(display);
  });
  assetTasks.push(displayTask);
}
// One Blender body and sliding shutter. The box shares the pickup chassis.
const expressMount = group(car);
let shutter;
assetTasks.push(
  Promise.all([assetTasks[3], expressBody23])
    .then(([, scene]) => {
      if (!scene) return;
      // Rasterize shell and chassis in the same depth buffer, including the door.
      const chassis = importedModels.get(car)?.model;
      if (chassis) chassis.add(expressMount);
      const part = scene.getObjectByName("Roller");
      if (!part) throw new Error("Roller missing");
      shutter = part;
      scene.userData.blenderRoot = !chassis;
      scene.traverse((m) => {
        if (!m.isMesh) return;
        m.castShadow = m.receiveShadow = true;
        m.userData.fromBlender = true;
      });
      expressMount.add(scene);
    })
    .catch((error) => console.warn("Express GLB", error)),
);
const brakeLens = new T.MeshBasicMaterial({ color: 0xff2315 });
for (const x of [-0.82, 0.82])
  box(truckKit, 0xff0000, x, 0.88, -1.814, 0.14, 0.22, 0.027).material =
    brakeLens;
const sportTrim = group(truckKit);
for (const side of [-1, 1]) {
  box(sportTrim, 0xff8c26, side * 1.01, 0.54, 0.06, 0.14, 0.046, 1.44);
  box(
    sportTrim,
    0x323e4a,
    side * 0.63,
    0.4,
    -1.81,
    0.105,
    0.31,
    0.105,
    cyl,
  ).rotation.x = Math.PI / 2;
  box(
    sportTrim,
    0xf4aa43,
    side * 0.63,
    0.4,
    -1.967,
    0.111,
    0.023,
    0.111,
    cyl,
  ).rotation.x = Math.PI / 2;
}
function dealerMenu(auto) {
  const v = s.car,
    p = s.ps[me];
  const products = auto
    ? [
        ...(!v
          ? [
              ["buySedan29","Orzu S",830,"Sedan · 72 km/h · LED faralar"],
              ["buyVan28","Zarafshon Cargo",920,"Yopiq furgon · 54 km/h · faol yo‘l harakati"],
              ["buyPickup", "Atlas 4×4", 700, "Ochiq kuzov · 36 km/h"],
              [
                "buyExpress",
                "Atlas Express",
                855,
                "Yopiq yukxona · rolikli eshik",
              ],
            ]
          : [
              ...(!v.tuned
                ? [
                    [
                      "tunePickup",
                      "Sport to‘plami",
                      95,
                      v.sedan29?"90 km/h · kuchli tormoz":v.van28?"67,5 km/h · kuchli tormoz":"45 km/h · kuchli tormoz",
                    ],
                  ]
                : []),
              ...(!v.grip28?[["grip28","Yomg‘ir shinalari",65,"Nam yo‘lda barqaror tormoz"]]:[]),
              ...(v.van28||v.sedan29?[]:[[
                "boxPickup",
                v.box ? "Ochiq kuzov" : "Express kuzovi",
                v.boxOwned ? 0 : 155,
                v.boxOwned
                  ? "Kuzovni almashtirish"
                  : "Rolikli eshik va tom panjarasi",
              ]]),
              [
                "paintPickup",
                "Bo‘yoq",
                35,
                ["Mis qizil", "Grafit", "Dengiz yashili"][v.paint || 0],
              ],
            ]),
        ["road28",s.traffic28?"Qatnovni o‘chirish":"Qatnovni yoqish",0,"Ikki yo‘nalish · 14 haydovchi"],
        ...(!s.bike
          ? [["buyMoto", "Mototsikl", 350, "94 km/h · yengil yuk"]]
          : []),
      ]
    : s.cart.pro
      ? []
      : [["upgradeCart", "Arava Pro", 120, "Baland bortlar · tezlik +25%"]];
  modal(
    auto ? "Avtomobil bozori" : "Arava ustaxonasi",
    (auto && (!v || v.sedan29)?'<div class="hero28 orzu29"><small>YANGI　 /　 029</small><strong>ORZU S</strong><span>SEDAN　•　72 km/h</span></div>':auto && v.van28?'<div class="hero28"><small>YANGI　 /　 028</small><strong>ZARAFSHON</strong><span>CARGO　•　54 km/h</span></div>':'')+
    '<div class="garageLedger"><small>' +
      (auto
        ? v
          ? (v.sedan29?"ORZU S":v.van28?"ZARAFSHON CARGO":v.box ? "ATLAS EXPRESS" : "ATLAS 4×4") +
            (v.tuned ? " / SPORT" : "")
          : "01 / TRANSPORT"
        : "02 / ARAVA") +
      "</small><strong>" +
      Sim.som(p.m) +
      "</strong></div>" +
      (auto && !code && localCount===1 && !s.rally24 ? '<button class="play" onclick="trialMenu24()">Bepul sinov haydovi　→</button>' : "") +
      products
        .map(
          ([id, name, cost, note]) =>
            '<button class="partRow" onclick="act(&quot;' +
            id +
            '&quot;);panel.close()"><span>' +
            name +
            "<small>" +
            note +
            "</small></span><b>" +
            (cost ? Sim.som(cost) : "Bepul") +
            "</b></button>",
        )
        .join("") +
      (auto && v && s.henDay !== s.day ?
        '<button class="play" onclick="act(&quot;hen23&quot;);panel.close()">Tovuq taksisi · +110 000 so‘m</button>' : "") +
      "<p>" +
      (auto
        ? v
          ? "Jihozlashdan oldin mashinadan tushing, yuk va tirkamani ajrating."
          : "Transport salon oldiga chiqariladi. R tugmasi bilan mining."
        : s.cart.pro
          ? "Pro to‘plami o‘rnatilgan."
          : "Aravani bo‘shating va tirkamani ajrating.") +
      "</p>",
  );
}
// Hinged A-frame and latch, modelled separately from the pickup and cart.
const drawbar = group(game),
  latch = group(drawbar, 0, 0.087, 0),
  collar = group(drawbar);
for (const side of [-1, 1]) {
  const arm = box(drawbar, alloy, 0.238 * side, 0, -0.458, 0.078, 0.072, 1.05);
  arm.rotation.y = -side * 0.48;
  box(drawbar, garageInk, 0.47 * side, 0, -0.925, 0.14, 0.12, 0.16);
  box(drawbar, 0xe2edee, 0.47 * side, 0.083, -0.925, 0.061, 0.05, 0.061, cyl);
}
box(drawbar, garageInk, 0, 0, -0.37, 0.37, 0.067, 0.095);
box(drawbar, 0x53616e, 0, 0, -0.09, 0.19, 0.12, 0.36);
box(collar, alloy, 0, 0, 0, 0.194, 0.138, 0.22);
oval(collar, 0xd6e2e6, 0, 0, 0.092, 0.19, 0.14, 0.18);
box(latch, safety, 0, 0.014, -0.119, 0.082, 0.058, 0.31);
box(latch, garageInk, 0, 0, -0.246, 0.124, 0.074, 0.113);
box(drawbar, 0xecf1ed, 0, 0.081, 0, 0.051, 0.26, 0.051, cyl).rotation.z =
  Math.PI / 2;
const pin = box(drawbar, 0xcf3525, 0, 0.085, -0.088, 0.047, 0.279, 0.047, cyl);
pin.rotation.z = Math.PI / 2;
const socket = group(game);
box(socket, garageInk, 0, -0.075, 0.165, 0.1, 0.113, 0.47);
oval(socket, alloy, 0, 0.012, 0, 0.139, 0.155, 0.139);
// Shared soft light footprint. Additive road spill adds no new shadow passes.
const beams22 = [];
if (R.isWebGLRenderer) {
  const tex = document.createElement("canvas");
  tex.width = tex.height = 128;
  const pen = tex.getContext("2d"), ramp = pen.createRadialGradient(64,64,0,64,64,64);
  ramp.addColorStop(0,"#ffffff");
  ramp.addColorStop(.48,"#ffffff60");
  ramp.addColorStop(1,"#ffffff00");
  pen.fillStyle = ramp;
  pen.fillRect(0,0,128,128);
  const map = new T.CanvasTexture(tex);
  const plane = new T.PlaneGeometry(1,1);
  plane.rotateX(-Math.PI / 2);
  for (const front of [true,false]) {
    const mat = new T.MeshBasicMaterial({
      map, color: front ? 0xd3edff : 0xff311b, transparent:true,
      depthWrite:false, blending:T.AdditiveBlending, toneMapped:false
    });
    beams22.push(mat);
    for (const sign of [-1,1]) {
      const glow = new T.Mesh(plane, mat);
      glow.scale.set(front ? 2.5 : 1.22,1,front ? 7.8 : 2.32);
      glow.position.set(sign*.81,.046,front ? 4.62 : -2.31);
      car.add(glow);
    }
  }
}
function garageFrame(p, a, frameDelta) {
  if (beams22.length) {
    beams22[0].visible = !!s.car?.team.length;
    beams22[0].opacity = s.night ? .67 : .09 + .27 * climate.cloud;
    beams22[1].visible = !!s.car?.braking;
    beams22[1].opacity = .5;
  }
  henFrame23(p,a);
  trialFrame24();
  motorBay.visible = repairBay.visible = Math.abs(p.z - 25) < 46;
  proKit.visible = !!s.cart.pro;
  truckKit.visible=!s.car?.van28 && !s.car?.sedan29;
  sportTrim.visible = !!s.car?.tuned;
  brakeLens.color.setHex(s.car?.braking ? 0xff4935 : 0x9e2020);
  expressMount.visible = !!s.car?.box && !s.car.van28 && !s.car.sedan29;
  if (s.car && shutter && expressMount.visible) {
    const visiting =
      !s.car.team.length &&
      Object.values(s.ps).some((q) => Sim.dist(q, s.car) < 2.65);
    shutter.scale.y = T.MathUtils.damp(
      shutter.scale.y,
      visiting ? 0.075 : 1,
      6,
      frameDelta,
    );
  }
  if (!s.city36 && a === s.car && a && !s.lessonTow && !s.coupling && !s.hen && !s.rally24)
    setHudText(
      "task",
      (a.sedan29?"ORZU S":a.van28?"ZARAFSHON CARGO":a.box ? "ATLAS EXPRESS" : "ATLAS 4×4") +
        (a.tuned ? "  /  SPORT" : "") +
        (document.body.classList.contains("touch-player")
          ? ""
          : "\nW / S · Gaz va orqaga    A / D · Rul\nSpace · Tormoz   C · Ko‘rish   Q · Tushish"),
    );
  if(a?.model && !s.rally24 && !s.hen){
    if(a.parcel25){
      const job=a.parcel25,run=Sim.runs25[job.id];
      setHudText("task",run.name+" · "+Math.ceil(job.until-s.t)+" s\n"+Math.round(Math.abs(run.z-a.z))+" m · "+Sim.som(Sim.pay27(job))+(run.bonus?(job.fast||job.dented?" · Bonus yo‘q":run.limit?" · ≤45 km/h":" · Zarbasiz"):""));
    }else if(s.end34 && s.night)setHudText("task",s.end34);
    else if(Sim.zone25(a)){
      setHudText("task",Sim.stopped25(a)?"Bekat • Xizmatni tanlang":"Bekat • Tormozlang");
    }else if((a.fuel??100)<18 || a.damage>25)setHudText("task","M • Bekat "+Sim.pit34(a.z)+"　|　"+Math.round(Math.abs(a.z-Sim.pit34(a.z)))+" m");
  }
  dockFrame26();
  if(s.help31){
    const j=s.help31;
    const hint=j.fixed?(j.merged||s.car.x>-2.5?"Zavod • 200 m da to‘xtang":"[ Chap chiroq • yo‘lga chiqing"):
      j.parked?(j.wait?"Ta’mir • "+Math.min(100,Math.round(j.wait*100/3))+"%":"X • Avariya chirog‘ini yoqing"):
      s.car.z<100?"Svetofordan keyin o‘ngga":s.car.z>132.65?"130 m ga qayting":"] O‘ng chiroq • konuslar orasida to‘xtang";
    setHudText("task",j.end||"Yordam • "+Math.ceil(j.until-s.t)+" s"+(j.fault?" • −85 000":"")+"\n"+hint);
  }
  if(s.run29)setHudText("task",s.run29.end||"Zavod • "+Math.ceil(s.run29.until-s.t)+" s\n"+Math.round(Math.abs(s.car.z-200))+" m · "+(s.run29.fault?"120 000":"260 000")+" so‘m");
  if(s.run28)setHudText("task",s.run28.end||"Yoritish • "+Math.ceil(s.run28.until-s.t)+" s\n"+Math.round(Math.abs(s.car.z-328))+" m · "+(s.car.damage?"140 000":"240 000")+" so‘m");
  const truck = importedModels.get(car);
  const grime=grime32(s.car);
  if (truck && s.car && (truck.paint !== (s.car.paint || 0) || truck.grime32!==grime)) {
    truck.grime32=grime;
    truck.paint = s.car.paint || 0;
    truck.model.traverse((m) => {
      if (m.isMesh && ["coral", "red"].includes(m.material.name)) {
        if (!m.userData.coated) {
          m.material = m.material.clone();
          m.userData.coated = true;
        }
        m.material.color.setHex([s.car.sedan29?0x21689b:s.car.van28?0xed660e:0x255965, 0xa73c28, 0x434858][truck.paint]);
        m.material.metalness = 0.46;
        m.material.color.lerp(mud32,grime*.58);
        m.material.roughness = 0.29+grime*.55;
      }
    });
    truck.batch?.repaint();
  }
  const link = s.coupling,
    v = s[s.tow];
  drawbar.visible = socket.visible = !!v;
  rails.visible = !v;
  if (!v) {
    if (
      !s.lessonTow &&
      (Sim.atDealer(p, false) || Sim.atDealer(p, true)) &&
      !a
    ) {
      setHudText(
        "task",
        p.x > 0
          ? "01 / AVTOSALON   ·   E\nPikap • Moto • Bo‘yoq"
          : "02 / USTAXONA   ·   E\nArava Pro • Tezlik +25%",
      );
    }
    return;
  }
  const u = link ? T.MathUtils.clamp((s.t - link.at) / 1.55, 0, 1) : 1;
  const phase = link?.release ? 1 - u : u;
  const lock = T.MathUtils.smoothstep(phase, 0.65, 0.94);
  const angle = -(v.yaw || 0),
    arm = v === s.car ? 2.03 : 1.15;
  socket.position.set(
    v.x - arm * Math.sin(angle),
    0.55,
    v.z - arm * Math.cos(angle),
  );
  socket.rotation.y = angle;
  drawbar.rotation.y = -(s.cart.yaw || 0);
  drawbar.position.set(
    s.cart.x + 1.94 * Math.sin(drawbar.rotation.y),
    0.55 + 0.14 * (1 - T.MathUtils.smoothstep(phase, 0.54, 0.73)),
    s.cart.z + 1.94 * Math.cos(drawbar.rotation.y),
  );
  collar.position.z = -0.15 * (1 - lock);
  latch.rotation.x = (1 - lock) * 1.22;
  pin.position.x = (1 - T.MathUtils.smoothstep(phase, 0.86, 1)) * 0.24;
  if (link && link.driver === me) {
    setHudText(
      "task",
      (link.release ? "Ajratish" : "Ulash") +
        "  ·  " +
        Math.round(u * 100) +
        "%\n" +
        (phase < 0.64 ? "Moslash" : phase < 0.87 ? "Qulf" : "Shtift"),
    );
    if (!vr.active) {
      hand.visible = cabView.visible = false;
      const anchor = socket.position;
      cam.position.set(
        anchor.x + Math.cos(angle) * 1.45,
        1.05,
        anchor.z - Math.sin(angle) * 1.45,
      );
      cam.lookAt(anchor);
      cam.updateMatrixWorld();
    }
  }
}
function towPractice() {
  start(1);
  introUntil = 0;
  chaseView = true;
  s.lessonTow = { done: false };
  s.car = {
    model: "car",
    x: 0,
    z: 24,
    n: 1,
    team: [0],
    cargo: null,
    yaw: -Math.PI,
  };
  Object.assign(s.cart, { x: 0.75, z: 28.23, yaw: -2.9, pro: true });
  Object.assign(s.ps[0], {
    x: 0,
    z: 24,
    face: Math.PI,
    msg: "Aravani ulash tugmasini bosing",
    until: 6,
  });
}
function customerPractice() {
  start(1);
  introUntil = 0;
  chaseView = false;
  Object.assign(s.ps[0], { x: 0.45, z: 0.1, face: Math.PI });
  s.open = true;
  s.shelf = [{ g: 6, bar: "24000017", price: 76 }];
  s.customer = {
    x: -1.3,
    z: 1.6,
    stage: "walk",
    step: 1,
    basket: [],
    want: 6,
    count: 1,
    scanned: 0,
    subtotal: 0,
    person: 0,
  };
}
function garageLessons() {
  modal(
    "Amaliy mashqlar",
    '<button class="play" onclick="towPractice()">01 · Tirkamani ulash · +65 000 so‘m</button><button onclick="cartPractice()">02 · Arava · 3 belgi</button><button onclick="customerPractice()">03 · Mijozning mustaqil xaridi</button><button onclick="dealerPractice()">04 · Avtosalon va ustaxona</button><button onclick="expressDrive()">05 · Atlas Express · Sport</button><button onclick="linePractice()">06 · Uch xaridor · +90 000 so‘m</button><button class="play" onclick="henPractice23()">07 · Tovuq taksisi · +110 000 so‘m</button><button onclick="trialMenu24()">08 · Avtosinov · 3 darvoza va parkovka</button><button class="play" onclick="pitPractice25()">09 · Zapravka, ta’mir va yetkazish</button><button class="play" onclick="dockPractice26()">10 · Tirkamani orqaga joylash · +95 000 so‘m</button><button class="play" onclick="cargo27(2)">11 · Mo‘rt oyna · 180 000 so‘m</button><button onclick="cargo27(3)">12 · Bo‘yoq ekspresi · 320 000 so‘m</button><button class="play" onclick="drive28()">13 · Zarafshon • Qatnovda yetkazish</button><button class="play" onclick="drive29()">14 · Orzu S • Yomg‘irda zavodga</button><button class="play" onclick="tillPractice(true)">15 · Kassa • Yirtilgan yorliq · +125 000 so‘mgacha</button><button class="play" onclick="drive31()">16 · Yo‘lda yordam · +330 000 so‘mgacha</button><button class="play" onclick="drive32()">17 · Patrul va avtoyuvish · +320 000 so‘mgacha</button><button onclick="guests32Practice()">18 · Uch mehmon · +165 000 so‘mgacha</button><button onclick="drive32(true)">▶ 17-mashqni tomosha qilish</button><button class="play" onclick="serviceStart33(false)">19 · Orzu S • Teshilgan shina</button><button class="tow33" onclick="serviceStart33(true)"><small>20　 /　 SERVIS</small>Evakuator • 215 000 so‘m</button><button class="storm34" onclick="night34(4)"><small>21　 /　 TUNGI REYS　 •　 906 M</small>Suv • 425 000 so‘mgacha</button><button class="storm34" onclick="night34(5)"><small>22　 /　 TUNGI REYS　 •　 1 296 M</small>Nur • 610 000 so‘mgacha</button><button class="super35" onclick="practice35()">23 · Supermarket • +180 000 so‘m</button><button class="play" onclick="homePractice38()">24 · Uy, mebel va garaj • Orzu S ta’miri</button>',
  );
}
function dealerPractice() {
  start(1);
  introUntil = 0;
  chaseView = false;
  yaw = -Math.PI / 2;
  pitch = -0.06;
  Object.assign(s.ps[0], {
    x: 4.05,
    z: 25,
    m: 1200,
    face: Math.PI / 2,
    msg: "Mashq budjeti 1 200 000 so‘m • Avtosalonni oching",
    until: 6,
  });
}

function expressDrive() {
  start(1);
  introUntil = 0;
  chaseView = true;
  s.car = {
    model: "car",
    x: 0,
    z: 54,
    yaw: -Math.PI,
    team: [0],
    n: 1,
    cargo: null,
    box: true,
    boxOwned: true,
    tuned: true,
  };
  Object.assign(s.ps[0], {
    x: 0,
    z: 54,
    face: Math.PI,
    msg: "",
    until: 0,
  });
}

// These two spare actors share the foreman rig and are reused in FIFO order.
const waitingActors = [0, 1].map((i) => {
  const o = builder(game, 0, 0, 0x247d74);
  o.visible = false;
  o.walker = true;
  assetTasks[0].then(() => {
    const model = loadedModels.get("foreman");
    if (model) installModel(o, model, "foreman");
  });
  return o;
});
const wardrobes = [
  [0x9f3b65, 0xe693ab, 0x344459, 0xd39369, 0x412e26],
  [0x287d75, 0xffb038, 0x3d4f45, 0xb27554, 0x332218],
  [0x3a537f, 0xe2dfcd, 0x303546, 0xe4ab7d, 0x69534b],
  [0xaa532d, 0xe28628, 0x383643, 0xc58560, 0x302527],
  [0x214a74, 0xffc133, 0x232a31, 0xc8825c, 0x81766e],
  [0x79448a, 0xffdab4, 0x213d60, 0xe2ab82, 0x311924],
  [0x208568, 0xbefa72, 0x42372e, 0xc48c68, 0x292123],
  [0x214363,0xff7e26,0x182734,0xca8959,0x30241c],
];
function dress(actor, id) {
  const rig = importedModels.get(actor);
  if (!rig || rig.look === id) return;
  rig.look = id;
  const palette = wardrobes[id];
  actor.scale.setScalar([1, 0.96, 1.04, 0.98,1.07,.93,1.01,1.03][id]);
  rig.model.traverse((m) => {
    if (!m.isMesh) return;
    const k = ["teal", "gold", "denim", "skin", "hair"].indexOf(
      m.material.name,
    );
    if (k < 0) return;
    if (!m.userData.uniform) {
      m.material = m.material.clone();
      m.userData.uniform = true;
    }
    m.material.color.setHex(palette[k]);
  });
  if (!rig.high) rig.batch?.repaint();
}
function queueView(t, dt) {
  const client = s.customer || s.departing;
  if (client) dress(customer, client.person ?? 0);
  for (const [i, actor] of waitingActors.entries()) {
    const q = s.line?.[i];
    actor.visible = !!q;
    if (!q) {
      actor.person = null;
      continue;
    }
    dress(actor, q.person);
    if (actor.person !== q.person) {
      actor.position.set(q.x, 0.04, q.z);
      actor.person = q.person;
      actor.rotation.y = Math.PI;
      actor.stride = 0;
    }
    const dx = q.x - actor.position.x,
      dz = q.z - actor.position.z;
    const step = Math.hypot(dx, dz);
    const target =
      step > 0.001 ? Math.atan2(dx, dz) : Math.atan2(-0.35 - q.x, -1.55 - q.z);
    const delta = target - actor.rotation.y;
    actor.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-9 * dt));
    actor.stride = T.MathUtils.damp(actor.stride, step > 0.001 ? 1 : 0, 10, dt);
    actor.phase = ((actor.phase || 0) + 4.1 * step) % 6.283;
    actor.position.set(q.x, 0.036, q.z);
    const swing = 0.42 * actor.stride * Math.sin(actor.phase);
    actor.limbs.forEach(
      (arm, j) => (arm.rotation.x = (j === 0 || j === 3 ? 1 : -1) * swing),
    );
    actor.body.rotation.z = 0.018 * Math.sin(t * 1.6 + q.person);
  }
}
function linePractice() {
  start(1);
  introUntil = 0;
  chaseView = false;
  s.lineLesson = { done: false };
  s.open = true;
  s.shelf = [6, 0, 10, 11].map((g, i) => ({
    g,
    bar: "240004" + i + "7",
    price: Sim.goods[g][2],
  }));
  s.customer = {
    x: -0.35,
    z: -1.55,
    stage: "browse",
    basket: [],
    want: 6,
    count: 2,
    scanned: 0,
    subtotal: 0,
    person: 0,
    step: 3,
  };
  s.line = [
    { x: 1.05, z: -1.1, entered: true, person: 1 },
    { x: 2.27, z: -0.85, entered: true, person: 2 },
  ];
  Object.assign(s.ps[0], {
    x: 0.6,
    z: 1.35,
    face: Math.PI,
    msg: "Mijoz o‘zi tanlaydi • Kassaga boring",
    until: 5,
  });
  yaw = 0;
  pitch = -0.14;
}

// The three passengers share one geometry. Only the next stop is drawn.
const stop23 = group(game), perch23 = group(car,0,2.06,0);
const fluff23 = R.isWebGLRenderer ? new T.SphereGeometry(.5,44,28) : ball;
function chick23(parent,x) {
  const bird = group(parent,x);
  box(bird,yellow,0,.26,0,.56,.52,.54,fluff23);
  box(bird,0xffdf51,0,.59,.06,.51,.49,.48,fluff23);
  box(bird,0xff7821,0,.55,.31,.19,.11,.18,fluff23);
  box(bird,red,0,.85,.03,.13,.17,.22,fluff23);
  const wings = [-1,1].map(d=>{
    box(bird,navy,d*.119,.64,.264,.065,.083,.06,fluff23);
    box(bird,0xff8325,d*.12,.045,.07,.15,.08,.29,fluff23);
    return box(bird,0xffef92,d*.28,.33,0,.16,.34,.32,fluff23);
  });
  bird.userData.wings = wings;
  return bird;
}
const pickup23 = chick23(stop23,2.65);
const riders23 = [-.4,0,.4].map(x=>chick23(perch23,x));
for (const d of [-1,1]) {
  box(stop23,0x30efa9,0,.034,d*2.3,6.7,.024,.13);
  box(stop23,yellow,d*3.33,.76,0,.1,1.52,.1);
}
label(stop23,"TAXI  /  STOP",0,2.95,0,3.5,.68,"#ffc045","#112635");
stop23.visible = perch23.visible = false;
function henPractice23() {
  expressDrive();
  s.car.box = false;
  s.car.z = s.ps[0].z = 78;
  s.hen = {id:0,route:[57,32,7],index:0,wait:0,until:s.t+65};
  Object.assign(s.ps[0],{msg:"Jo‘jalarni oling! W • yuring, Space • tormoz",until:s.t+5});
}
function henFrame23(p,a) {
  const j = s.hen;
  stop23.visible = perch23.visible = !!j;
  if (!j) return;
  const z = j.route[j.index];
  stop23.position.z = z;
  perch23.position.y = s.car.box ? 2.55 : 2.06;
  pickup23.position.x = 2.65 + ((s.car.x||0)-2.65)*j.wait/.65;
  pickup23.position.y = j.wait ? 3*Math.sin(j.wait*3.6) : .35*Math.abs(Math.sin(5*s.t));
  riders23.forEach((bird,i)=>{
    bird.visible = i < j.index;
    bird.scale.setScalar(.7);
    bird.rotation.y = Math.PI + .32*Math.sin(s.t*4+i);
    bird.position.y = .07*Math.abs(Math.sin(5*s.t+i));
  });
  for (const bird of [pickup23,...riders23]) {
    const [l,r] = bird.userData.wings;
    l.rotation.z = -(r.rotation.z = .95+.6*Math.sin(s.t*17));
  }
  if (j.id !== me) return;
  if (stop23.userData.last !== j.index) {
    stop23.userData.last = j.index;
    beep(640+180*j.index);
  }
  const dz = p.z-z;
  const tip = a !== s.car ? "Pikapga mining" : Math.abs(p.x)>3.4 ? "Yo‘l o‘rtasiga qayting" :
    Math.abs(dz)<2.35 ? "Space • to‘xtang " + Math.floor(j.wait/.65*100)+"%" : (dz>0?"W ↓ ":"S ↑ ")+Math.ceil(Math.abs(dz))+" m";
  setHudText("task","Tovuq taksisi  "+j.index+"/3  ·  "+Math.ceil(j.until-s.t)+" s\n"+tip+"  ·  +110 000 so‘m");
}

// Practice runs never mutate a customer's basket or a purchased vehicle.
let trialBackup24=null;
const fleet24=["Atlas 4×4","Atlas Express","Mototsikl"];
const course24=group(game), arch24=group(course24), fallback24=group(arch24), park24=group(course24);
course24.visible=false;
for(const side of [-1,1]){
  box(fallback24,safety,side*2.5,1.75,0,.32,3.5,.48);
  box(fallback24,0x75ffce,side*2.5,1.75,.26,.14,2.9,.04);
  box(park24,0x64ffd2,side*2.15,.04,0,.13,.03,7.8);
  box(park24,0x64ffd2,0,.04,side*3.9,4.4,.03,.13);
}
box(fallback24,garageInk,0,3.68,0,5.55,.62,.56);
for(let i=0;i<18;i++)box(fallback24,white,(i-8.5)*.29,3.55+.24*(i%2),.29,.29,.24,.02);
label(park24,"P   /   STOP",0,2.7,-3.85,3,.75,"#0e618c");
let archLoad24;
function loadArch24(){
  if (!R.isWebGLRenderer || archLoad24) return;
  archLoad24=glbLoader.loadAsync("models/gate24.glb").then(({scene})=>{
    arch24.add(scene);
    fallback24.visible=false;
  }).catch(()=>{archLoad24=null});
}
function record24(i,value){
  try{
    const k="stroy.track24."+i;
    let t=Number(localStorage.getItem(k));
    if(value>0 && (!t || value<t)){ t=value;localStorage.setItem(k,t); }
    if(t>0 && t<=60) return t.toFixed(2)+" s";
  }catch{}
  return "—";
}
function trialMenu24(){
  const r=s?.rally24;
  modal("Avtosalon · Sinov haydovi",
    (r ? '<div class="run24"><strong>'+ (r.end||"Tanaffus")+'</strong><span>'+fleet24[r.choice]+'　·　'+s.t.toFixed(2)+' s　·　'+r.peak+' km/h</span></div>' : '')+
    '<p>Uch darvozadan o‘ting. Yashil maydonda 0,75 soniya to‘xtang. Vaqt 60 soniya. Sinov bepul.</p>'+
    (trialBackup24?'<button class="play" onclick="restore24()">Smenaga qaytish</button>':'')+
    fleet24.map((name,i)=>'<button class="partRow" onclick="begin24('+i+')"><span>'+name+'<small>Rekord　'+record24(i)+'</small></span><b>'+ (r?.choice===i?"Qayta":"Sinash")+' →</b></button>').join("")+
    (!trialBackup24 && r?'<button onclick="home()">Bosh menyu</button>':''));
  if(r?.end){
    const back=panel.lastElementChild;
    back.textContent=trialBackup24?"Avtosalonga qaytish":"Mashqlarga qaytish";
    back.onclick=()=>{if(trialBackup24)restore24();else{home();garageLessons()}};
  }
}
function begin24(choice){
  if (s && (code || localCount!==1)) return;
  if (s && !s.rally24) trialBackup24={s,yaw,pitch,goal,chaseView,lastChapter,reportSeen};
  start(1);
  introUntil=0;
  chaseView=true;
  const vehicle=choice===2?"bike":"car";
  s[vehicle]={model:vehicle,box:choice===1,x:0,z:99,yaw:-Math.PI,team:[0],n:1,cargo:null};
  Object.assign(s.ps[0],{x:0,z:99,face:Math.PI,msg:"Uch darvozadan o‘ting!",until:3});
  s.rally24={vehicle,choice,route:[[0,81],[-1.85,59],[1.85,37],[0,14]],lastX:0,lastZ:99,index:0,wait:0,peak:0};
  loadArch24();
}
function restore24(){
  if(!trialBackup24)return;
  ({s,yaw,pitch,goal,chaseView,lastChapter,reportSeen}=trialBackup24);
  trialBackup24=null;
  course24.visible=false;
  simClock=performance.now();
  prev="";
  keys={};joy=[0,0];
  $("actions").innerHTML="";
  updateIntents([]);
  dealerMenu(true);
}
function trialFrame24(){
  const r=s.rally24;
  course24.visible=!!r;
  if(!r)return;
  const v=s[r.vehicle], [x,z]=r.route[r.index];
  arch24.visible=r.index<3;
  park24.visible=!arch24.visible;
  (arch24.visible?arch24:park24).position.set(x,0,z);
  if(r.seen!==r.index){r.seen=r.index;beep(520+r.index*140)}
  if(r.end){
    if(!r.saved && r.end==="Marra")record24(r.choice,s.t);
    r.saved=true;
    if(!panel.open)trialMenu24();
    return;
  }
  const dx=x-v.x;
  const hint=Math.abs(dx)<.45?"To‘g‘ri":(dx<0?"← Chapga ":"O‘ngga → ")+Math.abs(dx).toFixed(1)+" m";
  const parking=v.z<z-1.8?"Orqaga":Math.abs(v.z-z)<=1.8?"Tormoz "+Math.min(100,Math.floor(r.wait/.75*100))+"%":"Sekinlang";
  setHudText("task",r.index+"/3　·　"+(60-s.t).toFixed(1)+" s\n"+hint+(r.index===3?"　·　"+parking:""));
}

// Kilometre marker 068. Pool everything used while driving.
const boards34=[];
const plaza25=group(game,0,0,68),pumpStand25=group(plaza25,6.76,0,0);
pumpStand25.rotation.y=-Math.PI/2;
const simple25=group(pumpStand25);
box(simple25,green,0,.61,0,1,1.22,.55,soft);
box(simple25,white,0,1.48,0,1.08,1,.61,soft);
box(simple25,navy,0,1.49,.302,.87,.63,.05);
box(simple25,safety,0,1.97,0,1.08,.11,.62);
label(pumpStand25,"AI  95",0,1.61,.33,.67,.21,"#10242e","#7ffadb");
if(R.isWebGLRenderer)glbLoader.loadAsync("models/pump25.glb").then(({scene})=>{
  pumpStand25.add(scene);simple25.visible=false;
}).catch(()=>{});
for(const d of [-1,1]){
  const bay=group(plaza25,5*d), tone=d>0?0x009981:0xed6532;
  box(bay,0x46535c,0,.01,0,7,.044,10);
  box(bay,0x172839,0,3.95,0,7,.4,10,soft);
  box(bay,tone,0,3.78,0,7.04,.15,10.03);
  for(const e of [-1,1]){
    box(bay,white,2*d,1.88,e*3.25,.32,3.76,.32,cyl);
    box(bay,tone,2*d,.6,e*3.25,.4,1.2,.4,cyl);
    box(bay,0xfffce4,0,3.68,e*2.54,5.8,.06,.15);
    box(bay,0xffcd55,-1.64*d,.05,e*4,3.35,.028,.12);
    const board=label(bay,d>0?"68   /   AI-95":"68   /   SERVIS",0,3.99,e*5.03,5.8,.68,d>0?"#006b60":"#ac401c");
    boards34.push([board,d]);
    if(e<0)board.rotation.y=Math.PI;
  }
}
for(let i=0;i<4;i++){
  const tyre=box(plaza25,0x18222a,-7,.15+.3*i,1.62,.91,.29,.91,cyl);
  tyre.rotation.y=i;
}
box(plaza25,0xc13c2b,-7,.68,-.82,1.3,1.34,2.24,soft);
for(let i=0;i<5;i++)box(plaza25,alloy,-6.33,.26+i*.21,-.82,.05,.055,1.94);
const unloading25=group(game);
for(const d of [-1,1])box(unloading25,yellow,0,.04,d*3.7,7.9,.04,.17);
label(unloading25,"YUK  /  STOP",0,2.95,0,3.8,.74,"#faaf34","#11202a");
function pitPractice25(){
  expressDrive();
  Object.assign(s.car,{x:3.3,z:68,fuel:24,damage:37,box:false,yaw:-Math.PI});
  Object.assign(s.ps[0],{x:3.3,z:68,msg:"E • Bakni to‘ldiring. Qarshi tomonda servis.",until:6});
  goal=-7;
}
function pitMenu25(i){
  const v=Sim.held(s,i),z=Sim.zone25(v);
  if(!z || !Sim.stopped25(v) || s.rally24)return;
  const fuel=v.fuel??100,d=v.damage||0;
  const offer=(id,title,detail,price)=>`<button class="partRow" onclick="act('${id}',${i});panel.close()"><span>${title}<small>${detail}</small></span><b>${price}</b></button>`;
  modal("Bekat "+Sim.pit34(v.z)+" · "+(z==="fuel"?"Zapravka":z==="repair"?"Avtoservis":"Buyurtmalar"),
   `<div class="run24"><strong>${Sim.som(s.ps[i].m)}</strong><span>Bak ${Math.ceil(fuel)}%　 ·　 Kuzov ${100-d}%</span><progress max="100" value="${fuel}"></progress></div>`+
   (z==="fuel"?offer("fuel25","AI-95 • Bakni to‘ldirish","Qarshi tomonda servis",Sim.som(Math.ceil((100-fuel)*.45))):
    z==="repair"?offer("fix25","To‘liq ta’mir","Kuzov va shisha",Sim.som(Math.ceil(d*.8))):"<p>Yo‘lning ikki tomonida zapravka va servis bor.</p>")+
   (v.fuel===0 && z!=="fuel"?offer("reserve25","Zaxira","15%","Bepul"):"")+
   (Sim.pit34(v.z)===1200?"<p>Yangi buyurtmalar 68-metrdagi bekatda olinadi.</p>":v.parcel25?"<p>Avval yukni manzilga yetkazing.</p>":Sim.runs25.map((j,n)=>offer(Sim.dispatch27[n],j.name,j.time+" s • "+j.z+"-metr • "+(j.bonus?"Zarbasiz "+(j.limit?"≤45 km/h ":"")+"bonus "+Sim.som(j.bonus):"zarba −25 000"),"+"+Sim.som(j.price))).join("")));
}
const wear25=[car,bike].map((root,i)=>{
  const pack=group(root,0,i?1.36:1.45,i?-.58:-1.02);
  pack.scale.setScalar(i ? .58 : 1);
  box(pack,0xb96731,0,.32,0,1,.63,.73,soft);
  for(const d of [-1,1])box(pack,0xffbd46,.29*d,.32,0,.1,.66,.76);
  const plume=group(root,0,i ? .74 : 1.16,i ? .5 : 1.35);
  const smoke=Array.from({length:5},()=>box(plume,0x64747b,0,0,0,.2,.2,.2,ball));
  return {root,pack,plume,smoke};
});
function pitFrame25(p,a,t,dt){
  const station=Sim.pit34(p.z);
  plaza25.visible=Math.abs(p.z-station)<65;
  if(plaza25.visible && plaza25.position.z!==station){
    plaza25.position.z=station;
    for(const [board,d] of boards34)retitle(board,station+(d>0?"   /   AI-95":"   /   SERVIS"),d>0?"#006b60":"#ac401c");
  }
  unloading25.visible=!!a?.parcel25;
  if(unloading25.visible)unloading25.position.z=Sim.runs25[a.parcel25.id].z;
  for(const state of wear25){
    const {root,pack,plume,smoke}=state, v=root===car?s.car:s.bike;
    pack.visible=!!v?.parcel25 && !v.box;
    plume.visible=(v?.damage||0)>=50;
    if(!v)continue;
    if(plume.visible)smoke.forEach((o,j)=>{
      const u=(t*.68+j*.2)%1;
      o.position.set(Math.sin(t+j)*u*.24,u*1.42,-u*(v.kph||0)*.04);
      o.scale.setScalar(.09+.35*Math.sin(Math.PI*u));
    });
    const body=importedModels.get(root)?.nodes[root===car?"Pickup":"Moto"];
    if(body){
      const f=(v.damage||0)/100;
      dent25(state,body,v);
      body.rotation.z=(v.impact25?.side||0)*f*.065;
      body.rotation.x=.048*f;
    }
  }
  const svc=a?.service25;
  if(svc && s.t-svc.at<1.45 && pitFrame25.svc!==svc.at){
    pitFrame25.svc=svc.at;
    beep(svc.fill?680:910);
  }
  const hit=a?.impact25,age=hit?s.t-hit.at:10;
  if(age<.35){
    if(pitFrame25.hit!==hit.at){beep(95);pitFrame25.hit=hit.at}
    cam.position.y+=Math.sin(age*68)*.065*(1-age/.35);
  }
}

// Clone only the position stream, so showroom copies keep their original shape.
// The merged WebGL mesh stores the same local points in traversal order.
function dent25(state,body,v){
  const root=state.root, rig=importedModels.get(root);
  const level=v.damage||0, side=v.impact25?.side||0;
  const merged=rig.batch?.skin;
  const dents=v.impact25?.dents||[level,0,0,0];
  const signature=[level,side,...dents,merged?.id||0].join("/");
  if(signature===state.stamp)return;
  state.stamp=signature;
  if(!level && !state.changed)return;
  state.changed=true;
  const width=root===car?1.1:.5, length=root===car?1.92:1.15;
  const batchPos=merged?.geometry.attributes.position;
  if(merged && !state.batchBase){
    state.batchBase=batchPos;
    merged.geometry.setAttribute("position",batchPos.clone());
  }
  const target=merged?.geometry.attributes.position;
  const offsets=new Map();
  let cursor=0;
  for(const part of merged?.skeleton.bones||[]){
    offsets.set(part,cursor);
    cursor+=part.geometry.attributes.position.count;
  }
  rig.model.traverse(m=>{
    if(!m.isMesh || !m.userData.fromBlender || m.userData.batch)return;
    const n=m.geometry.attributes.position.count;
    if(m.parent===body || m===body){
      if(!m.undented25){
        m.undented25=m.geometry.attributes.position;
        const geom=new T.BufferGeometry();
        geom.setIndex(m.geometry.index);
        for(const [name,attr] of Object.entries(m.geometry.attributes))
          geom.setAttribute(name,["position","normal"].includes(name)?attr.clone():attr);
        m.geometry=geom;
      }
      const offset=offsets.get(m);
      const src=m.undented25, dst=m.geometry.attributes.position;
      for(let j=0;j<n;j++){
        let x=src.getX(j),y=src.getY(j),z=src.getZ(j);
        const dx=x/width,dz=z/length;
        const falloff=.01*Math.exp(-((y-.86)**2)*3.3);
        const flank=falloff*dents[dx>0?1:2]*Math.min(1,Math.abs(dx))**3*Math.exp(-dz*dz*2);
        const end=falloff*dents[dz>0?0:3]*Math.min(1,Math.abs(dz))**4;
        const weight=flank+end;
        x-=Math.sign(dx)*width*flank*.3;
        z-=Math.sign(dz)*length*end*.26;
        // Local folds increase with impact depth. Repairs restore the original stream.
        const crease=weight*Math.sin(24*x-13*z+19*y);
        x+=crease*flank*.087;
        z+=crease*end*.075;
        y+=weight*(.09+.063*Math.sin(22*x+17*z))+.042*crease;
        dst.setXYZ(j,x,y,z);
        if(offset!==undefined)target.setXYZ(offset+j,x,y,z);
      }
      dst.needsUpdate=true;
      m.geometry.computeBoundingBox();
      m.geometry.computeBoundingSphere();
      m.geometry.computeVertexNormals();
    }

  });
  if(target)target.needsUpdate=true;
}

const dockBay26=group(game,0,0,91);
dockBay26.visible=false;
for(const sign of [-1,1]){
  box(dockBay26,0x4be2bd,sign*1.73,.047,0,.115,.036,5.5);
  box(dockBay26,0xffcd3c,sign*1.74,.42,2.9,.18,.84,.18,cyl);
  box(dockBay26,navy,sign*1.74,.56,2.9,.19,.19,.19,cyl);
}
box(dockBay26,0x4be2bd,0,.047,2.7,3.5,.036,.12);
label(dockBay26,"P  /  091",0,1.7,3.1,2.61,.68,"#135947").rotation.y=Math.PI;
function dockPractice26(){
  expressDrive();
  Object.assign(s.car,{z:74,box:false,tuned:false});
  s.tow="car";
  Object.assign(s.cart,{x:0,z:77.97,yaw:-Math.PI,joint:0});
  Object.assign(s.ps[0],{z:74,msg:"S • Orqaga yuring. Tirkamani yashil joyda to‘xtating.",until:5});
  s.dock26={wait:0,done:false};
}
function dockFrame26(){
  const job=s.dock26;
  dockBay26.visible=!!job;
  if(backing26){
    const angle=s.tow==="car"?Math.round((s.cart.joint||0)*180/Math.PI):null;
    setHudText("reverse26","R　/　ORQA KAMERA"+(angle==null?"":"　·　"+angle+"°"));
  }
  if(!job)return;
  const left=91-s.cart.z,dx=s.cart.x;
  let instruction=s.tow!=="car"?"Tirkamani ulang":Math.abs(left)>=1.25?
    (left>0?"Orqaga":"Oldinga")+" "+Math.abs(left).toFixed(1)+" m":
    Math.abs(dx)>=.9 || Math.abs(s.cart.joint||0)>=.3 || Math.cos(s.cart.yaw)>=-.96?
    "Tirkamani tekislang":"Tormoz • "+Math.floor(job.wait*125)+"%";
  setHudText("task",job.done?"Tirkama joyida • +95 000 so‘m":"P 091 · "+instruction+"\nYon siljish "+Math.abs(dx).toFixed(1)+" m");
}

// 0.27 — paid freight practice, parking assistance and mirror cameras.
function night34(id){
  cargo27(id);
  s.night=true;s.nightRide34=true;s.weather=1;s.retryAt=240;
  s.car.fuel=100;
  const run=Sim.runs25[id];
  Object.assign(s.ps[0],{msg:run.name+" • 45 km/soatgacha, zarbasiz yetkazing",until:6});
  wiper29=0;sweep29=0;lampMode27=0;
}
function cargo27(id){
  expressDrive();
  Object.assign(s.car,{z:68,x:0,box:false});
  Object.assign(s.ps[0],{z:68,x:0});
  Sim.act(s,0,Sim.dispatch27[id]);
  Object.assign(s.ps[0],{msg:id===2?"Zarbasiz yetkazing • 120 000 + 60 000 so‘m":"Zarbasiz, 45 km/soatgacha • 220 000 + 100 000 so‘m",until:6});
  goal=-1;
  chaseView=false;
  yaw=Math.PI;
  pitch=.015;
}
const lampRig27=group(cabView);
for(const side of [-1,1]){
  const led=box(lampRig27,0xffcc82,side*.28,-.123,.015,.213,.009,.017);
  led.material=new T.MeshBasicMaterial({color:0xffc577});
}
const glow27=new T.PointLight(0xffc17e,0,1.53,1.5);
glow27.position.set(0,.16,.33);
lampRig27.add(glow27);
let lampMode27=0,nextPing27=0;
function light27(){
  lampMode27=(lampMode27+1)%3;
  beep(560);
}
function park27(v){
  const tow=s.tow==="car",rear=tow?s.cart:v;
  const h=-(rear.yaw||0),dx=-Math.sin(h),dz=-Math.cos(h);
  // Three rear probes follow the trailer rather than the tractor.
  let distance=Infinity;
  for(const side of [-.82,0,.82]){
    const x=rear.x+dz*side,z=rear.z-dx*side;
    for(let step=0;step<=36;step++){
      const d=step/8,r=d+(tow?1.24:1.97),X=x+dx*r,Z=z+dz*r;
      if(d>=distance)break;
      if((s.traffic28 && s.fleet28?.some(n=>Math.abs(n.x-X)<.98 && Math.abs(n.z-Z)<1.98)) || Math.abs(X)>9 || Z>791 || Z< -6 ||
        (Math.abs(Z-68)<4.2 && Math.abs(X)>5.9) ||
        (s.dock26 && Math.abs(X)<1.86 && Math.abs(Z-93.7)<.12) ||
        Sim.shops.some(([sx,sz])=>Math.abs(Z-sz)<4.25 && (X-sx)*Math.sign(sx)>.55)){
        distance=d;break;
      }
    }
  }
  return distance;
}
function driver27(t){
  const v=s?.car, driving=!!(v && Sim.held(s,me)===v && !vr.active);
  $("lamp27").hidden=!driving;
  const on=driving && (lampMode27===1 || (!lampMode27&&(s.night||s.weather||s.t-s.dawn>200)));
  lampRig27.visible=!!on;
  glow27.intensity=on ? .48 : 0;
  if(driving)setHudText("lamp27",["☀ Auto","☀ Yoniq","☀ O‘chiq"][lampMode27]);
  const gap=driving && backing26?park27(v):Infinity;
  const hud=$("park27");
  hud.hidden=!Number.isFinite(gap);
  if(!hud.hidden){
    hud.style.color=gap<.65?"#ff786f":gap<1.65?"#ffcf65":"#69ffce";
    setHudText("park27",(gap<.4?"TO‘XTANG":"◖  "+gap.toFixed(1)+" m  ◗"));
    if(t>=nextPing27 && Math.abs(v.speed)>.02){
      beep(gap<.65?1640:1160);
      nextPing27=t+.09+gap*.135;
    }
  }
  mirrors27(driving && cabView.visible?v:null,t);
}
let mirrorPair27,lastMirror27=-1,turnMirror27=0;
function mirrors27(v,t){
  const fallback=$("mirrors27");
  fallback.hidden=!v || R.isWebGLRenderer;
  if(mirrorPair27)mirrorPair27.visible=!!v;
  if(!v)return;
  const h=-(v.yaw||0),fx=Math.sin(h),fz=Math.cos(h);
  if(!R.isWebGLRenderer){
    if(t-lastMirror27<.095)return;
    const pose=[s.traffic28?s.t:0,v.x,v.z,h,s.cart.x,s.cart.z,s.bike?.z,s.bike?.x,s.night,...Object.values(s.ps).flatMap(p=>[p.x,p.z])];
    if(mirrors27.pose?.length===pose.length && pose.every((n,i)=>n===mirrors27.pose[i]))return;
    mirrors27.pose=pose;
    lastMirror27=t;
    for(const [i,c] of Array.from(fallback.children).entries())
      project27(c.getContext("2d"),i?1:-1,v,fx,fz);
    return;
  }
  if(!mirrorPair27){
    mirrorPair27=group(cam);
    for(const side of [-1,1]){
      const target=new T.WebGLRenderTarget(224,112);
      const lens=new T.PerspectiveCamera(50,2,.12,55);
      const glass=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
        map:target.texture,depthTest:false,depthWrite:false,fog:false,toneMapped:false
      }));
      target.texture.repeat.x=-1;target.texture.offset.x=1;
      glass.renderOrder=5000;
      glass.userData={side,target,lens};
      mirrorPair27.add(glass);
    }
  }
  const half=.19*Math.tan(cam.fov*Math.PI/360),w=Math.min(half*.58,half*cam.aspect*.43);
  for(const g of mirrorPair27.children){
    g.position.set(g.userData.side*(half*cam.aspect*.96-w/2),-.05*half,-.19);
    g.scale.set(w,w*.5,1);
  }
  if(t-lastMirror27<.055)return;
  lastMirror27=t;
  const {side,target,lens}=mirrorPair27.children[(turnMirror27++)%2].userData;
  lens.position.set(v.x-fz*side*1.07,1.54,v.z+fx*side*1.07);
  lens.lookAt(lens.position.x-5*fx-fz*side,.46,lens.position.z-5*fz+fx*side);
  const previous=R.getRenderTarget(),visible=cam.visible,shadows=R.shadowMap.autoUpdate, pending=R.shadowMap.needsUpdate;
  try{
    cam.visible=false;
    R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;
    R.setRenderTarget(target);
    R.render(world,lens);
  }finally{
    R.setRenderTarget(previous);
    cam.visible=visible;
    R.shadowMap.autoUpdate=shadows;R.shadowMap.needsUpdate=pending;
  }
}
// Perspective projection of nearby landmarks in Canvas mode.
function project27(c,side,v,fx,fz){
  const x0=v.x-fz*side,z0=v.z+fx*side;
  const sky=c.createLinearGradient(0,0,0,33);
  sky.addColorStop(0,s.night?"#142238":"#8fc4e2");sky.addColorStop(1,s.night?"#546079":"#ffeac3");
  c.fillStyle=sky;c.fillRect(0,0,200,33);
  c.fillStyle="#536852";c.fillRect(0,33,200,64);
  function at(x,z){
    const d=-(x-x0)*fx-(z-z0)*fz;
    if(d<.48 || d>55)return;
    const k=110/d;
    return [100-21*side+((z-z0)*fx-(x-x0)*fz)*k,33+1.54*k,k];
  }
  for(let y=34;y<96;y++){
    const d=169.4/(y-33);
    c.fillStyle="#494e53";
    const center=x0-d*fx;
    if(Math.abs(fz)<.0001){
      if(Math.abs(center)<4.4)c.fillRect(0,y,200,1);
      continue;
    }
    const k=110/(d*fz);
    const mid=100-21*side+center*k,span=4.4*Math.abs(k);
    c.fillRect(mid-span,y,2*span,1);
  }
  const parts=[];
  function add(x,z,w,height,color){
    const p=at(x,z);if(p)parts.push([...p,w,height,color]);
  }
  for(let z=Math.max(0,Math.floor((v.z-54)/6)*6);z<v.z+55;z+=6){
    add(0,z,.13,.06,"#ffefd6");
    for(const sign of [-1,1])add(sign*4.54,z,.16,.86,"#f9d997");
  }
  for(const [x,z] of Sim.shops)add(x,z,4,3.7,"#cb7348");
  if(s.traffic28)for(const n of s.fleet28||[])add(n.x,n.z,1.9,1.8,n.brake?"#ef4728":"#31749a");
  for(const a of [s.cart,s.bike,...Object.values(s.ps)])if(a && a!==s.ps[me])add(a.x,a.z,a===s.cart?1.65:.6,a===s.cart ? .94 : 1.6,a===s.cart?"#f6a647":"#26b99b");
  parts.sort((a,b)=>a[2]-b[2]);
  for(const [x,y,k,w,h,color] of parts){
    c.fillStyle=color;c.fillRect(x-k*w/2,y-k*h,Math.max(1,k*w),Math.max(1,k*h));
  }
}

// Zarafshon Cargo. Reuse one loaded GLB and keep the pickup rig for other shifts.
let atlasRig28;
const rigs29=new Map(),loading29=new Set();
const rear28=group(car);
for(const side of [-1,1])box(rear28,0xff260d,side*.744,1.05,-2.002,.165,.15,.015).material=brakeLens;
const stop28=group(game,0,0,328);
for(const d of [-1,1])box(stop28,0x36ebae,0,.052,d*4,8,.034,.18);
label(stop28,"328   /   YORITISH",0,3.1,0,4,.78,"#1e5552").rotation.y=Math.PI;
function drive28(){
  expressDrive();
  Object.assign(s.car,{van28:true,box:true,z:68,yaw:0,tuned:false,x:0});
  Object.assign(s.ps[0],{z:68,x:0,face:0,msg:"328-metrda to‘xtang • Zarbasiz +100 000 so‘m bonus",until:6});
  s.traffic28=true;
  s.run28={until:s.t+60};
  yaw=-Math.PI;
  pitch=.015;
}
function swap28(key){
  const current=importedModels.get(car);
  if(!current)return;
  if(key && !loading29.has(key)){
    loading29.add(key);
    glbLoader.loadAsync("models/"+key+".glb").then(({scene})=>{
      const holder=new T.Group();
      installModel(holder,scene,key);
      const rig=importedModels.get(holder);
      importedModels.delete(holder);
      rig.model.removeFromParent();rigs29.set(key,rig);
    }).catch(err=>console.warn("Cargo GLB",err));
  }
  if(!atlasRig28)atlasRig28=current;
  const next=key?rigs29.get(key):atlasRig28;
  if(!next || next===current)return;
  current.model.removeFromParent();
  car.add(next.model);
  importedModels.set(car,next);
  next.prev=null;
  next.lastYaw=car.rotation.y;
  wear25[0].stamp=null;
  wear25[0].batchBase=null;
}
const pool28=[];
// Traffic uses shared, pre-decimated Blender meshes without player tessellation.
const trafficLoader29=new GLTFLibrary(), trafficAssets29=new Map();
function motorist28(i){
  const root=group(game),tires=[],brakes=group(root);
  const van=i%3===0,key=van?"roadvan28":"roadsedan29";
  if(!trafficAssets29.has(key))
    trafficAssets29.set(key,trafficLoader29.loadAsync("models/"+key+".glb"));
  trafficAssets29.get(key).then(({scene})=>{
    const model=scene.clone(true);
    model.userData.blenderRoot=true;
    model.traverse(part=>{
      if(!part.isMesh)return;
      part.userData.fromBlender=true;
      for(const attr of ["normal","position"]){
        const value=part.geometry.attributes[attr];
        if(value.isInterleavedBufferAttribute)part.geometry.setAttribute(attr,value.clone());
      }
      if(part.material.name==="coral"){
        part.material=part.material.clone();
        part.material.color.setHex([0x237781,0xe8f0f6,0xdedbd5,0x275491,0xe89133][i%5]);
      }
    });
    for(const part of model.children)if(part.name.startsWith("Wheel"))tires.push(part);
    root.add(model);
    for(const side of [-1,1])
      box(brakes,0xff3622,side*(van ? .74:.27),van?1.04:.76,van?-2.01:-2.16,van ? .16:.44,van ? .16:.04,.017).material=light29;
  }).catch(e=>console.warn("Traffic asset",key,e));
  if(i===1)installPatrol32(root);
  return {root,brakes,tires};
}
function roadFrame28(p){
  const van=!!s.car?.van28;
  swap28(van?"van28":s.car?.sedan29?(s.service33?"service33":"sedan29"):null);
  rear28.visible=van;
  stop28.visible=!!s.run28 && !s.run28.end && Math.abs(p.z-328)<75;
  const traffic=s.traffic28?s.fleet28:null;
  let used=0;
  if(traffic)for(const [index,n] of traffic.entries()){
    if(Math.abs(n.z-p.z)>65)continue;
    const entry=pool28[index]??=motorist28(index);
    entry.root.visible=true;
    if(index===1)flashPatrol32(entry.root);
    entry.root.position.set(n.x,.014,n.z);
    entry.root.rotation.y=n.dir<0?Math.PI:0;
    entry.brakes.visible=n.brake;
    for(const wheel of entry.tires)wheel.rotation.x=n.spin;
    used|=1<<index;
  }
  for(let i=0;i<pool28.length;i++)if(pool28[i] && !(used&(1<<i)))pool28[i].root.visible=false;
}

// Orzu S: optical trim follows the curved lamp strip. Keep a single material per state.
const sedanRear29=group(car);
const light29=new T.MeshBasicMaterial({color:0xff4433});
for(const side of [-1,1]){
  box(sedanRear29,0xff4433,side*.274,.756,-2.142,.43,.034,.018).material=light29;
  const accent=box(lampRig27,0x85e8ff,side*.373,-.043,.013,.36,.006,.014);
  accent.material=new T.MeshBasicMaterial({color:0x8ddffc});
}
const signalColours29=[0xff4632,0xffc537,0x38fab1];
const bulbs29=signalColours29.map(color=>new T.MeshBasicMaterial({color}));
const dark29=new T.MeshBasicMaterial({color:0x222d35});
const poles29=Sim.signals29.map(z=>{
  const root=group(game,0,0,z),lamps=[];
  root.visible=false;
  for(const d of [-1,1]){
    const pole=group(root,4.16*d,0,0);
    box(pole,0x344656,0,1.78,0,.136,3.56,.136,cyl);
    box(pole,0xf8ac32,0,.4,0,.195,.8,.195,cyl);
    box(pole,0x1a2631,0,3.15,0,.58,1.51,.33,soft);
    for(const face of [-1,1])for(let i=0;i<3;i++){
      const lamp=box(pole,0x273546,0,3.6-.45*i,.216*face,.367,.077,.367,cyl);
      lamp.rotation.x=Math.PI/2;
      lamps.push(lamp);
    }
    box(root,0xfff4d6,0,.052,d*2,7.3,.012,.18);
  }
  for(let j=-5;j<=5;j++)box(root,0xf8f3de,j*.66,.049,0,.34,.013,2.53);
  return {root,lamps,z};
});
const bay29=group(game,0,0,200);
for(const d of [-1,1])box(bay29,0x46edc1,0,.058,d*4,7.8,.02,.16);
label(bay29,"200   /   ZAVOD",0,2.89,0,3.45,.68,"#084135").rotation.y=Math.PI;
const blades29=[-.03,.43].map(x=>{
  const arm=group(cabView,x,.111,-.203);
  box(arm,0x20252c,-.139,0,0,.29,.012,.01);
  box(arm,0x141b22,-.31,.008,0,.315,.016,.011);
  box(arm,0x556371,-.286,.014,.007,.226,.004,.005);
  return arm;
});
let wiper29=0,sweep29=0;
function cycle29(){wiper29=(wiper29+1)%3;beep(560)}
function drive29(){
  expressDrive();
  Object.assign(s.car,{sedan29:true,box:true,z:68,yaw:0,tuned:false,x:0});
  Object.assign(s.ps[0],{z:68,x:0,face:0,msg:"Qizilda to‘xtang • Zavodga zarbasiz yetib boring",until:5});
  s.traffic28=true;s.run29={until:s.t+65};
  yaw=-Math.PI;pitch=.015;wiper29=0;sweep29=0;
}
function driveFrame29(t,dt){
  scene31();
  const v=s && Sim.held(s,me);
  const sedan=!!s?.car?.sedan29;
  sedanRear29.visible=sedan && !!s.car.braking;
  bay29.visible=!!s?.run29 && !s.run29.end && Math.abs(s.ps[me].z-200)<62;
  const inside=!!s && cabView.visible;
  $("wipe29").hidden=!inside;
  if(inside){
    setHudText("wipe29",["Oyna • Auto","Oyna • Tez","Oyna • O‘chiq"][wiper29]);
    const wet=s.weather===1||s.weather===2;
    const speed=wiper29===1?1.55:wiper29===0 && wet ? (s.weather===2?1.28:.68)+Math.min(.54,(v?.kph||0)*.008):0;
    if(speed)sweep29=(sweep29+dt*speed)%1;
    else if(sweep29>0)sweep29=sweep29+dt>=1?0:sweep29+dt;
    for(const arm of blades29)arm.rotation.z=-.04-.67*(1-Math.cos(Math.min(1,sweep29*1.09)*Math.PI*2));
  }
  wetGlass29(inside && (s.weather===1||s.weather===2),t,dt);
  let nearest=Infinity,lamp;
  for(let i=0;i<poles29.length;i++){
    const {root,z,lamps}=poles29[i];
    root.visible=!!s?.traffic28 && Math.abs(s.ps[me].z-z)<65;
    if(!root.visible)continue;
    const phase=Sim.phase29(s.t,i);
    for(let n=0;n<lamps.length;n++)lamps[n].material=n%3===phase?bulbs29[phase]:dark29;
    if(!v?.model)continue;
    const distance=(z-v.z)*Math.sign(Math.cos(v.yaw||0))-4;
    if(distance>=0 && distance<nearest && distance<46){nearest=distance;lamp=phase}
  }
  const notice=$("signal29");
  notice.hidden=lamp===undefined;
  if(!notice.hidden){
    notice.style.color=["#ff846b","#ffd877","#73ffca"][lamp];
    setHudText("signal29",["● To‘xtang","● Sariq","● Yashil"][lamp]+" · "+Math.ceil(nearest)+" m");
  }
}

// Windscreen-local droplets. Reuse one small alpha texture only while it is raining.
let pane29;
function wetGlass29(active,t,dt){
  if(!active){if(pane29)pane29.mesh.visible=false;return}
  if(!pane29){
    const sheet=document.createElement("canvas");
    sheet.width=512;sheet.height=216;
    const map=new T.CanvasTexture(sheet);
    map.generateMipmaps=false;map.minFilter=T.LinearFilter;
    const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}));
    mesh.position.set(0,.224,-.214);
    mesh.scale.set(1.18,.47,1);
    cabView.add(mesh);
    pane29={mesh,ctx:sheet.getContext("2d"),map,at:-1,angle:0,
      drops:Array.from({length:92},()=>({x:Math.random()*512,y:Math.random()*216,r:.66+Math.random()*1.17}))};
  }
  const pane=pane29;
  pane.mesh.visible=true;
  if(t-pane.at<.048)return;
  const elapsed=Math.min(.1,t-pane.at);
  pane.at=t;
  const c=pane.ctx,angle=-blades29[0].rotation.z;
  c.clearRect(0,0,512,216);
  for(const drop of pane.drops){
    if(drop.delay>t)continue;
    drop.y+=elapsed*drop.r*5;
    let swept=false;
    for(const w of blades29){
      const dx=w.position.x-(drop.x/512-.5)*1.18,dy=.113+(.5-drop.y/216)*.47;
      const a=Math.atan2(dy,dx),r=dx*dx+dy*dy;
      if(r>.018 && r<.222 && a>=Math.min(angle,pane.angle)-.03 && a<=Math.max(angle,pane.angle)+.03)swept=true;
    }
    if(swept||drop.y>216){
      drop.delay=t+.18+Math.random()*.62;
      drop.x=Math.random()*512;drop.y=Math.random()*205;continue;
    }
    c.fillStyle="rgba(20,45,65,.35)";c.beginPath();c.arc(drop.x,drop.y,drop.r,0,6.29);c.fill();
    c.fillStyle="rgba(219,248,255,.78)";c.fillRect(drop.x-.5,drop.y-drop.r,.94,1.3);
  }
  pane.map.needsUpdate=true;pane.angle=angle;
}

// 0.31 • Roadside kit is requested only when the lesson starts.
const amber31=new T.MeshBasicMaterial({color:0xffab19});
const indicators31=[1,-1].map(side=>{
  const bank=group(car);
  const tail=box(bank,0xffa120,0,0,0,.23,.063,.045);
  const front=box(bank,0xffa120,0,0,0,.22,.064,.055);
  tail.material=front.material=amber31;
  const arrow=label(trim25,side===1?"◀":"▶",-.155*side,.068,.037,.055,.039,"#091f25","#76ffae");
  arrow.visible=bank.visible=false;
  return {bank,tail,front,side,arrow};
});
let rescue31,click31=false;
function buildRescue31(){
  const root=group(game,-5,0,130);
  const van=motorist28(3);
  root.add(van.root);van.root.position.set(0,.02,10);
  const beacon=group(root);
  for(const side of [-1,1]){
    box(root,0x41edc3,0,.071,3.45*side,3.54,.022,.14);
    box(root,0x41edc3,1.78*side,.071,0,.096,.022,6.9);
    box(beacon,0xffb335,side*.72,1.25,7.962,.18,.1,.045).material=amber31;
    box(beacon,0xffb335,side*.46,2.28,10,.33,.14,.22).material=amber31;
  }
  box(root,0x20262b,0,2.199,10,1.3,.063,.24);
  const sign=label(root,"SOS   /   130 m",0,3.06,9.98,3.45,.74,"#742a15","#fff5db");
  sign.rotation.y=Math.PI;
  trafficLoader29.loadAsync("models/rescue31.glb").then(({scene})=>{
    scene.userData.blenderRoot=true;
    scene.traverse(o=>{if(o.isMesh){o.userData.fromBlender=true;o.castShadow=true}});
    root.userData.kit31=scene;
    root.add(scene);
  }).catch(e=>console.warn("Roadside kit",e));
  // A single translucent, feathered footprint per lamp on wet ground.
  if(R.isWebGLRenderer){
    const sheet=document.createElement("canvas");
    sheet.width=64;sheet.height=128;
    const ctx=sheet.getContext("2d");
    const g=ctx.createRadialGradient(32,64,0,32,64,32);
    g.addColorStop(0,"rgba(255,174,40,.68)");
    g.addColorStop(1,"rgba(255,115,0,0)");
    ctx.fillStyle=g;ctx.fillRect(0,0,64,128);
    ctx.clearRect(0,60,64,2);ctx.clearRect(0,71,64,1);
    const glow=new T.MeshBasicMaterial({map:new T.CanvasTexture(sheet),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const quad=new T.PlaneGeometry(.82,7);
    for(const side of [-1,1]){
      const patch=new T.Mesh(quad,glow);
      patch.rotation.x=-Math.PI/2;
      patch.position.set(.72*side,.085,6.55);
      beacon.add(patch);
    }
  }
  return {root,beacon,sign};
}
function drive31(){
  drive29();
  delete s.run29;
  s.help31={until:s.t+100,wait:0};
  s.ps[0].msg="130 m • O‘ngda yordam kutayotgan furgon";
  rescue31??=buildRescue31();
}
function scene31(){
  const v=s?.car,job=s?.help31;
  const driving=!!v && v.team[0]===me;
  const panel31=$("blink31");
  panel31.hidden=!driving;
  const flash=!!v?.ind31 && (s.t-v.flash31)%.78<.39;
  if(driving && flash && !click31)beep(460);
  click31=driving && flash;
  if(driving){
    panel31.dataset.on=v.ind31||"";
    panel31.classList.toggle("lit31",flash);
  }
  for(const {bank,tail,front,side,arrow} of indicators31){
    bank.visible=flash && (v.ind31==="hazard31" || v.ind31===(side===1?"left31":"right31"));
    arrow.visible=driving && bank.visible;
    if(!bank.visible)continue;
    const van=v.van28;
    tail.position.set(side*(van?.74:.61),van?1.22:.78,van?-2.03:v.sedan29?-2.145:-2.06);
    front.position.set(side*.67,van?.84:.67,van?2.055:v.sedan29?2.15:2.08);
  }
  if(!rescue31)return;
  const {root,beacon,sign}=rescue31;
  root.visible=!!job && !job.end && Math.abs(s.ps[me].z-130)<72;
  if(!root.visible)return;
  if(root.userData.kit31)root.userData.kit31.visible=!job.fixed;
  beacon.visible=!job.fixed && s.t%.78<.39;
  retitle(sign,job.fixed?"RAHMAT!":job.wait?"TA’MIR  "+Math.min(100,Math.round(job.wait*100/3))+"%":"SOS   /   130 m",job.fixed?"#085242":"#742a15","#fff5db");
}
