// Ustalar ko‘chasi • cash desk and town
const skyLamp = world.children.find((o) => o.isHemisphereLight);
const climate = { top: "#59cfff", low: "#e1fbff", cloud: 0, night: 0 };
const lantern = new T.PointLight(0xffd296, 0, 11, 1.4);
obj(game, lantern, 0, 2.65, -2);
const bolt = group(game);
for (let i = 0; i < 7; i++) {
  let flash = box(
    bolt,
    white,
    i % 2 ? 1 : 0,
    14 - i * 1.8,
    0,
    0.19,
    2.72,
    0.18,
  );
  flash.rotation.z = i % 2 ? 0.82 : -0.82;
  flash.material = new T.MeshBasicMaterial({ color: 0xe4f4ff });
}
function updateWeather(t, dt) {
  const foggy =
    s &&
    (s.weather ||
      (s.hazard?.kind === 3 && Math.abs(s.ps[me].z - s.hazard.z) < 26) ||
      jobOf(Sim.held(s, me))?.kind === 1);
  const rain = foggy ? 1 : 0,
    night = s?.night ? 1 : 0;
  const sunset = s && !night ? Math.max(0, (s.t - s.dawn - 200) / 40) : 0;
  let light = rain && s.t % 9.6 > 8.98 && s.t % 9.6 < 9.19;
  climate.cloud += (rain - climate.cloud) * Math.min(1, dt * 1.35);
  climate.night += (night - climate.night) * Math.min(1, dt * 1.65);
  let c = climate.cloud,
    n = climate.night;
  climate.top = night
    ? "#101733"
    : light
      ? "#bacfe0"
      : rain
        ? "#34455e"
        : sunset > 0.3
          ? "#645386"
          : "#89b3c9";
  climate.low = night
    ? "#44526e"
    : rain
      ? "#98a9b8"
      : sunset > 0.3
        ? "#ffae63"
        : "#f2e7d2";
  sun.intensity = (light ? 2.85 : 2.15 - 1.49 * c) * (1 - 0.86 * n);
  skyLamp.intensity = 1.83 - 0.79 * c - 0.99 * n;
  skyLamp.color.set(night ? 0x829bea : rain ? 0xb8c7dd : 0xfffaff);
  lantern.intensity = n * 6;
  world.fog.color.set(climate.low);
  world.fog.near = 23 - 14 * c;
  world.fog.far = 76 - 37 * c;
  bolt.visible = !!light;
  bolt.position.set(
    cam.position.x + Math.sin(yaw + 0.36) * -17,
    0,
    cam.position.z - Math.cos(yaw + 0.36) * 17,
  );
  if (R.isWebGLRenderer) {
    let u = world.userData.sky.material.uniforms;
    u.sunPosition.value.set(-0.65, 0.48 - sunset * 0.465, 0.65);
    u.rayleigh.value = 1.6 + sunset * 2;
    u.turbidity.value = 3 + c * 7;
    u.overcast.value = light ? 0.28 : c;
    u.dusk.value = n;
  } else
    canvas.style.filter =
      !light && c < 0.01 && n < 0.01
        ? "none"
        : "brightness(" +
          (light ? 1.14 : 1 - 0.18 * c - 0.32 * n) +
          ") saturate(" +
          (1 - 0.34 * c - 0.29 * n) +
          ")";
}
const bike = group(game);
shade(bike, 0, 0, 1.15, 2.55);
for (let j of [-1, 1]) {
  for (let [radius, width, color] of [
    [0.81, 0.22, navy],
    [0.54, 0.23, 0xa7bec7],
    [0.27, 0.25, 0xf99417],
  ]) {
    box(bike, color, 0, 0.42, j * 0.86, radius, width, radius, cyl).rotation.z =
      Math.PI / 2;
  }
  box(bike, 0x485662, j * 0.14, 0.76, 0.85, 0.07, 0.97, 0.07, cyl).rotation.x =
    -0.31;
  box(bike, navy, j * 0.38, 1.32, 0.63, 0.25, 0.097, 0.095);
  box(bike, 0xf09722, j * 0.24, 0.62, -0.16, 0.14, 0.12, 1.12).rotation.x =
    -0.16;
  box(bike, 0xabb9c3, j * 0.27, 0.44, -0.54, 0.14, 0.14, 0.88);
}
box(bike, 0x273748, 0, 0.65, 0, 0.49, 0.55, 0.94);
oval(bike, 0xe84a28, 0, 0.97, 0.22, 0.67, 0.51, 0.88);
box(bike, navy, 0, 0.94, -0.48, 0.57, 0.18, 0.88);
box(bike, 0x546d7a, 0, 1.3, 0.62, 0.89, 0.063, 0.064);
oval(bike, white, 0, 1.12, 0.95, 0.35, 0.35, 0.16);
box(bike, red, 0, 0.9, -0.96, 0.32, 0.17, 0.12);
const rope = box(game, 0x806246, 0, 0.51, 0, 0.065, 0.065, 2.6);
const site = group(game, -8, 0, 200);
box(site, 0xc6a379, -1.9, 0, 0, 5.6, 0.13, 7);
label(site, "UY MAYDONI", 0.72, 2.92, 0, 3.9, 0.8, "#134138").rotation.y =
  Math.PI / 2;
const house = group(site),
  bed = group(house);
box(house, 0xf7c999, -4.55, 1.5, 0, 0.2, 3, 6.9);
for (let j of [-1, 1]) {
  box(house, 0xf8bb81, -1.94, 1.5, 3.38 * j, 5.34, 3, 0.18);
  box(house, 0x914435, -1.91, 3.65, 1.8 * j, 5.99, 0.24, 4.1).rotation.x =
    j * 0.34;
  box(house, wood, 0.43, 1.48, j * 3.29, 0.26, 3, 0.25);
  box(house, 0x487d91, -4.41, 1.77, j * 1.92, 0.11, 1.36, 1.72);
  box(house, white, -4.32, 1.77, j * 1.92, 0.11, 1.36, 0.09);
}
box(bed, wood, -1.05, 0.31, 0, 1.64, 0.4, 2.75);
box(bed, white, -1.05, 0.61, 0, 1.59, 0.24, 2.65);
box(bed, 0x15887b, -1.05, 0.73, 0.39, 1.62, 0.15, 1.79);
oval(bed, white, -1.05, 0.85, -0.9, 1.39, 0.35, 0.74);
// Display tags, moving checkout tray and hand-to-hand cash
const tray = group(game, -2, 0.77, -4.46);
box(tray, navy, 0, 0, 0, 1.41, 0.16, 0.72);
for (let i = -2; i <= 2; i++)
  box(tray, 0x839494, i * 0.32, 0.104, 0, 0.037, 0.13, 0.69);
for (let i of [-1, 1])
  box(tray, 0x67ac78, i * 0.47, 0.12, 0, 0.255, 0.045, 0.48);
const readerFallback = box(game, navy, -2.77, 1.055, -3.94, 0.47, 0.075, 0.63);
const laser = box(game, red, -2.77, 1.15, -4.08, 0.53, 0.028, 0.044);
const register = label(
  game,
  "STROY POS",
  -2,
  1.19,
  -4.281,
  0.91,
  0.35,
  "#172f38",
);
const sign = label(game, "YOPIQ", 0, 2.57, -0.78, 1.36, 0.43);
function retitle(o, str, bg = "#143942", fg = "#ffffff") {
  if (o.last === str) return;
  o.last = str;
  let tex = o.material.map,
    ctx = tex.image.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = fg;
  ctx.font = "bold 76px Arial";
  ctx.textAlign = "center";
  ctx.fillText(str, 256, 91, 485);
  tex.needsUpdate = true;
}
const tags = Array.from({ length: 8 }, (_, i) =>
  label(
    game,
    "",
    (i < 4 ? 2 : 6) + (i % 2 ? 0.55 : -0.55),
    0.34 + (i % 4 > 1 ? 0.9 : 0),
    -3.87,
    0.98,
    0.22,
  ),
);
const itemBox = parcel(game, 0, 0, 0);
itemBox.scale.setScalar(0.66);
const itemTag = label(itemBox, "", 0, 0, 0.412, 0.82, 0.24);
const customerTalk = label(customer, "", 0, 2.12, 0, 2.42, 0.48);
const note = group(game);
for (let i = 0; i < 4; i++) {
  let bill = group(note, i * 0.03, i * 0.004, i * 0.016);
  bill.rotation.z = i * 0.075;
  box(bill, 0x418759, 0, 0, 0, 0.54, 0.26, 0.009);
  box(bill, 0xbae48c, 0, 0, 0.006, 0.496, 0.214, 0.006);
  oval(bill, 0x337449, 0, 0, 0.013, 0.17, 0.17, 0.014);
  label(bill, "UZS", 0, 0, 0.025, 0.12, 0.123, "#307452", "#eefcd3");
}
let depositAt = -10,
  noteFrom = new T.Vector3(),
  reportSeen = 0,
  priorStage = "";
const scanName = {
  walk: "Yo‘lakdan mijoz kelyapti",
  ask: "Tokchadan oling",
  toTill: "Mijoz kassaga boryapti",
  scan: "Shtrix-kodni skanerlang",
  ring: "Kassaga kiriting",
  pay: "Pulni oling",
  drawer: "Tortmani oching",
  deposit: "Pulni joylang",
};
function serviceButtons(p, a, add) {
  let c = s.customer,
    desk = Sim.near(p, -2, -4);
  if (a?.model && (s.tow === a.model || (!s.tow && Sim.dist(a, s.cart) < 4)))
    add("hitch", s.tow ? "Aravani ajratish" : "Aravani ulash");
  if (a) return false;
  if (desk && c?.carrier !== me) add("pc", "Kompyuter");
  if (s.tv && s.cameras && desk) add("monitor", "Kameralarni ko‘rish");
  if (
    c?.stage.startsWith("steal") &&
    (Sim.near(p, c.x, c.z) || (desk && s.cameras && s.tv))
  )
    add("stopThief", "O‘g‘rini to‘xtatish");

  if (c?.carrier === me) {
    if (Sim.near(p, c.x, c.z)) add("give", "Mijozga berish");
    add("drop", "Tokchaga qaytarish");
    return true;
  }
  if (c?.stage === "ask" && c.carrier == null) {
    s.shelf.forEach((item, i) => {
      if (Sim.near(p, i < 4 ? 2 : 6, -4))
        add(
          "pick:" + item.bar,
          Sim.goods[item.g][0] + " · " + item.bar.slice(-3),
        );
    });
  }
  if (desk && c?.item && c.stage !== "toTill") {
    if (["scan", "ring"].includes(c.stage)) return true;
    add(
      c.stage === "scan"
        ? "scan:" + c.item.bar
        : {
            ring: "ring",
            pay: "collect",
            drawer: "drawer",
            deposit: "deposit",
          }[c.stage],
      scanName[c.stage],
    );
    return true;
  }
  if (desk && !c) {
    if (!s.night) add("finish", "Smenani tugatish");
    else if (!s.report) add("settle", "Hisobot va taqsimot");
    else if (!s.bed && (!p.ready || Object.values(s.ps).every((q) => q.ready)))
      add("sleep", "Do‘konda tunash");
  }
  if (Sim.near(p, -8, 200)) {
    if (!s.house) add("house", "Uy qurish · 240 000 so‘m");
    else if (!s.bed) add("bed", "Karavot · 80 000 so‘m");
    else if (
      s.report &&
      (!p.ready || Object.values(s.ps).every((q) => q.ready))
    )
      add("sleep", "Uxlash");
  }
  return false;
}
function shiftMenu() {
  let r = s.report;
  modal(
    r ? "Kunlik hisobot" : "Smena daftari",
    '<div id=ledger></div><button onclick="goal=-3;panel.close()">Uy maydoniga yo‘l</button><button onclick="goal=-1;panel.close()">Do‘konga yo‘l</button>',
  );
  let rows = [
    "Kun " + s.day + "   /   " + (s.night ? "Tun" : "Kunduz"),
    ...s.receipts.map(
      (l) =>
        l.bar + " · " + l.name + " · " + Sim.som(l.price) + " · " + l.cashier,
    ),
    "Jami " + Sim.som(r ? r.total : s.till),
  ];
  if (r)
    rows.push(
      "Kassir · " + r.clerk,
      ...r.payouts.map((q) => q.name + "   +" + Sim.som(q.amount)),
      s.bed
        ? "Uyda uxlang."
        : "Uy va karavot sotib oling yoki do‘konda tunang.",
    );
  else rows.push("Taqsimlash uchun kassada smenani tugating.");
  $("ledger").textContent = rows.join("\n");
}
function moveShopper(c, dt) {
  customer.position.set(c.x, 0.04, c.z);
  const moving = ["leave", "walk", "toTill", "stealWalk", "stealRun"].includes(
    c.stage,
  );
  const dx = c.x - (customer.lastX ?? c.x),
    dz = c.z - (customer.lastZ ?? c.z);
  customer.lastX = c.x;
  customer.lastZ = c.z;
  const distance = Math.min(0.45, Math.hypot(dx, dz));
  if (moving && distance > 0.0001) customer.heading = Math.atan2(dx, dz);
  const angle = moving
    ? (customer.heading ?? Math.PI)
    : c.stage === "ask"
      ? Math.atan2(p.x - c.x, p.z - c.z)
      : Math.PI;
  const delta = angle - customer.rotation.y;
  customer.rotation.y +=
    Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-14 * dt));
  customer.phase = (customer.phase || 0) + distance * 4.05;
  customer.stride = T.MathUtils.damp(
    customer.stride || 0,
    moving ? 1 : 0,
    12,
    dt,
  );
  const swing = 0.53 * customer.stride * Math.sin(customer.phase);
  customer.limbs[1].rotation.x = c.stage === "pay" ? -1.52 : -swing;
  customer.limbs[0].rotation.x = swing;
  customer.limbs[2].rotation.x = -swing;
  customerTalk.rotation.y = cam.rotation.y - customer.rotation.y;
  const width = Math.min(
    2.42,
    cam.position.distanceTo(customer.position) * 0.6,
  );
  customerTalk.scale.set(width, width * 0.19, 1);
}
let previousCount = 0;
function shiftView(p, a, t, dt) {
  let c = s.customer,
    night = s.night,
    desk = Sim.near(p, -2, -4),
    item = c?.item;
  let mins = night ? 1200 : 480 + Math.floor((s.t - s.dawn) * 3);
  let clock =
    String(Math.floor(mins / 60)).padStart(2, "0") +
    ":" +
    String(mins % 60).padStart(2, "0");
  setHudText(
    "shifttime",
    s.day + "-kun   " + clock + "   /   " + Sim.som(s.till),
  );
  setHudText("door", s.open ? "● Ochiq" : "● Yopiq");
  $("door").className = s.open ? "open" : "";
  retitle(sign, s.open ? "OCHIQ" : "YOPIQ", s.open ? "#12714f" : "#9c302b");
  retitle(
    register,
    item
      ? c.scanned + "/" + c.count + "  " + Sim.som(c.subtotal)
      : "Kassa " + Sim.som(s.till),
  );
  house.visible = !!s.house;
  bed.visible = !!s.bed;
  let tow = s[s.tow];
  rope.visible = !!tow;
  if (tow) {
    rope.position.set((tow.x + s.cart.x) / 2, 0.5, (tow.z + s.cart.z) / 2);
    rope.rotation.y = Math.atan2(tow.x - s.cart.x, tow.z - s.cart.z);
    rope.scale.z = Sim.dist(tow, s.cart);
  }
  tags.forEach((o, i) => {
    let l = s.shelf[i];
    o.visible = !!l && !(c?.carrier != null && c.pick === l.bar);
    if (o.visible) retitle(o, Sim.goods[l.g][0] + " " + l.bar.slice(-3));
  });
  let info = "";
  customer.visible = !!(c || s.departing);
  if (customer.visible) moveShopper(c || s.departing, dt);
  itemBox.visible = !!item;
  laser.visible = false;
  laser.position.z = -3.94 + 0.24 * Math.sin(5 * t);
  tray.visible = c?.stage === "deposit" || tray.position.z < -4.49;
  tray.position.z +=
    ((c?.stage === "deposit" ? -5.02 : -4.2) - tray.position.z) *
    Math.min(1, dt * 9);
  note.visible = ["pay", "drawer", "deposit"].includes(c?.stage);
  if (c) {
    let title = Sim.goods[c.want][0];
    retitle(
      customerTalk,
      c.stage === "ask"
        ? c.basket.length + 1 + "/" + c.count + "  " + title + " kerak!"
        : c.stage === "pay"
          ? "Mana, " + Sim.som(c.price)
          : "Rahmat!",
    );
    info =
      title +
      "   /   " +
      (c.carrier != null
        ? c.carrier === me
          ? "Mijozga olib boring"
          : s.ps[c.carrier]?.name + " olib kelyapti"
        : scanName[c.stage]);
    if (item) {
      info += "  ·  " + Sim.som(c.price);
      itemBox.position.set(
        c.stage === "toTill" ? c.x : -2.77,
        1.39,
        c.stage === "toTill" ? c.z : -4.08,
      );
      codeTexture(itemTag, item.bar);
    }
    if (note.visible) {
      if (c.stage === "pay") {
        note.position.set(c.x + 0.25, 1.27, c.z - 0.71);
        note.quaternion.copy(cam.quaternion);
      } else {
        let pos = new T.Vector3(0.13, -0.18, -0.73)
          .applyQuaternion(cam.quaternion)
          .add(cam.position);
        note.position.copy(pos);
        note.quaternion.copy(cam.quaternion);
      }
    }
    if (priorStage === "scan" && c.scanned > previousCount && desk) beep(1480);
    previousCount = c.scanned;
  } else if (night)
    info = !s.report
      ? "Kassaga boring • Hisobot va taqsimot"
      : p.ready
        ? "Jamoani kuting"
        : s.bed
          ? "Uyda uxlang  /  M • Uy maydoni"
          : "Uy quring yoki kassada tunang";
  else if (!s.open && s.shelf.length)
    info = "Mijoz chaqirish uchun do‘konni oching";
  if (a?.bar)
    info = Sim.goods[a.g][0] + "   /   " + a.bar + "   /   Tokchaga qo‘ying";
  if (c?.stage.startsWith("steal"))
    info =
      s.tv && s.cameras ? "CAM 01   /   Shubhali xaridor" : "Xaridor zalda";
  if (a?.g != null)
    info =
      Sim.goods[a.g][0] +
      "   /   " +
      (a.check
        ? "Tokchaga joylang"
        : a.printed
          ? "Yorliqni yopishtiring"
          : a.bar
            ? "Chekni chop eting"
            : "Kassada Prixodni oching");
  updateBarcode(a, c, desk);
  if (priorStage === "deposit" && !c) {
    depositAt = t;
    noteFrom.copy(note.position);
  }
  if (!c && t >= depositAt && t - depositAt < 0.46) {
    note.visible = true;
    tray.visible = true;
    tray.position.z = -5.02;
    let f = (t - depositAt) / 0.46;
    note.position.lerpVectors(noteFrom, new T.Vector3(-2, 0.97, -5.02), f);
    note.position.y += 0.12 * Math.sin(Math.PI * f);
    note.quaternion.slerp(
      new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)),
      f,
    );
  }
  priorStage = c?.stage;
  $("order").hidden = !info;
  setHudText("order", info);
  if (s.report && reportSeen !== s.day && !panel.open) {
    reportSeen = s.day;
    shiftMenu();
  }
}
function garage() {
  modal(
    "Xaridlar",
    "<p>Jamoa uchun transport yoki yangi savdo zali oling. Arava yonida transportni boshqarib, «Aravani ulash»ni tanlang.</p>" +
      [
        ["bike", "Mototsikl", 350],
        ["car", "Pikap", 700],
        ["expand", "Qo‘shimcha zal", 550],
        ...(s.wide
          ? [
              ["cameras", "2 ta kamera", 110],
              ["tv", "Katta televizor", 160],
            ]
          : []),
      ]
        .filter(([k]) => !s[k === "expand" ? "wide" : k])
        .map(
          ([k, title, cost]) =>
            "<button onclick=\"act('" +
            k +
            "');panel.close()\">" +
            title +
            "  ·  " +
            Sim.som(cost) +
            "</button>",
        )
        .join(""),
  );
}
function updateBarcode(a, c, desk) {
  const l = desk && !a?.printed && (a?.bar ? a : c?.item);
  $("barcode").hidden = !l;
  if (!l || $("bartext").textContent === l.bar) return;
  $("barname").textContent = Sim.goods[l.g][0];
  $("bartext").textContent = l.bar;
  barcodeDraw(l, $("barcodeImage"));
}
function barcodeDraw(l, canvas) {
  let ctx = canvas.getContext("2d");
  const table = [
    "0001101",
    "0011001",
    "0010011",
    "0111101",
    "0100011",
    "0110001",
    "0101111",
    "0111011",
    "0110111",
    "0001011",
  ];
  let bits =
    "101" +
    [...l.bar.slice(0, 4)].map((n) => table[n]).join("") +
    "01010" +
    [...l.bar.slice(4)]
      .map((n) => table[n].replace(/[01]/g, (x) => 1 - x))
      .join("") +
    "101";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 166, 38);
  ctx.fillStyle = "#102328";
  for (let i = 0; i < bits.length; i++)
    if (bits[i] === "1") ctx.fillRect(16 + 2 * i, 0, 2, 38);
}
