const prints = [],
  strides = new Map();
let shoeIndex = 0,
  wasRunning = false,
  worldRef = null;
const treadMap = new T.TextureLoader().load(bootDecal);
treadMap.colorSpace = T.SRGBColorSpace;
const solePlane = new T.PlaneGeometry(0.17, 0.34);
for (let i = 0; i < 50; i++) {
  const boot = new T.Mesh(
    solePlane,
    new T.MeshBasicMaterial({
      map: treadMap,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  boot.visible = false;
  game.add(boot);
  prints.push(boot);
}
function footfall(person, key, listener) {
  let state = strides.get(key);
  if (!state) {
    state = { x: person.x, z: person.z, step: 0, side: 1 };
    strides.set(key, state);
  }
  const dx = person.x - state.x,
    dz = person.z - state.z,
    d = Math.hypot(dx, dz);
  state.x = person.x;
  state.z = person.z;
  if (d > 2.3 || person.seated || !d) return;
  state.step += d;
  if (state.step < (key === "npc" ? 0.77 : 1.18)) return;
  state.step = 0;
  state.side *= -1;
  const dist = Sim.dist(person, listener);
  if (dist > 22) return;
  const foot = prints[shoeIndex++ % prints.length],
    angle = Math.atan2(dx, dz);
  foot.position.set(
    person.x + state.side * 0.11 * Math.cos(angle),
    person.z < 2.98 ? 0.075 : 0.031,
    person.z - state.side * 0.11 * Math.sin(angle),
  );
  foot.rotation.set(
    -Math.PI / 2,
    angle + Math.PI + 0.08 * state.side,
    0,
    "YXZ",
  );
  foot.visible = true;
  foot.expire = s.t + 13;
  const inside = person.z < 0,
    wet = s.weather === 1 || s.weather === 2;
  const pan =
    person === listener
      ? state.side * 0.13
      : Math.max(
          -1,
          Math.min(
            1,
            ((person.x - listener.x) * Math.cos(yaw) -
              (person.z - listener.z) * Math.sin(yaw)) /
              5,
          ),
        );
  foley(
    "step" + (shoeIndex % 5),
    (inside ? 0.66 : wet ? 0.86 : 0.74) / (1 + dist * 0.5),
    pan,
    false,
    (inside ? 0.65 : wet ? 0.78 : 0.88) + Math.random() * 0.13,
  );
}
const bikeLamp = new T.SpotLight(0xffedcc, 0, 26, 0.42, 0.6, 1.45);
bike.add(bikeLamp, bikeLamp.target);
bikeLamp.position.set(0, 1.14, 1.03);
bikeLamp.target.position.set(0, 0, 10);
const rearLight = box(bike, 0xd93728, 0, 1, -1.13, 0.27, 0.072, 0.048);
rearLight.material = new T.MeshBasicMaterial({ color: 0xff3925 });
function streetFrame(p, a, t, dt) {
  if ((worldRef !== s.ps[me] && !code) || s.t < (streetFrame.last || 0)) {
    worldRef = s.ps[me];
    strides.clear();
    prints.forEach((o) => (o.visible = false));
    wasRunning = false;
  }
  streetFrame.last = s.t;
  for (const [id, q] of Object.entries(s.ps)) {
    const held = Sim.held(s, +id);
    if (!held?.model) footfall(q, id, p);
    else strides.delete(id);
    if (q.police?.started) footfall(q.police, "p" + id, p);
  }
  if (s.customer) footfall(s.customer, "npc", p);
  for (const o of prints)
    if (o.visible) {
      o.visible = s.t < o.expire;
      o.material.opacity =
        (s.weather === 1 ? 0.85 : 0.57) *
        Math.min(1, Math.max(0, (o.expire - s.t) * 0.4));
    }
  walkBlock(p, t);
  expressFrame(p, dt);
  const b = s.bike,
    active = !!b?.team.length;
  bikeLamp.intensity = active ? (s.night ? 38 : 5) : 0;
  rearLight.visible = active;
  if (active)
    rearLight.material.color.setHex(
      (b.speed || 0) < (streetFrame.prev || 0) ? 0xff9479 : 0xe53724,
    );
  streetFrame.prev = b?.speed;
  const dash = $("dash12");
  dash.hidden = !a?.model;
  if (a?.model) {
    const b = a,
      speed = b.kph || 0,
      gear = b.gear || "N";
    const info =
      "<strong>" +
      speed +
      "</strong> km/h <b>" +
      gear +
      "</b><small>" +
      Math.round(b.rpm || 1200) +
      " RPM</small><small>Bak "+Math.ceil(b.fuel??100)+"%　·　Soz "+(100-(b.damage||0))+"%</small>";
    if (dash.last25 !== info && (s.t-(dash.at25||0)>.08 || s.t<.1 || s.t<dash.at25)){
      dash.innerHTML=info; dash.last25=info;dash.at25=s.t;
    }
    dash.style.setProperty("--rpm", (100 * (b.rpm || 1200)) / 6800 + "%");
  }
  if (!mix) return;
  const motor = a?.model ? a : active ? b : s.car?.team.length ? s.car : null;
  const truck = motor?.model === "car";
  const level12 = motor ? Math.max(0, 1 - Sim.dist(p, motor) / 35) : 0;
  const rpm = truck
    ? T.MathUtils.clamp(((motor.rpm || 850) - 850) / 3500, 0, 1)
    : T.MathUtils.clamp(((motor?.rpm || 1200) - 1200) / 5300, 0, 1);
  if (motor && !wasRunning)
    foley("startBike", level12 * 0.65, 0, false, truck ? 0.68 : 1);
  wasRunning = !!motor;
  level("idle", level12 * (0.76 - 0.4 * rpm), 0, 0.08);
  level("rev", level12 * rpm * 0.57, 0, 0.1);
  for (const [name, rate] of [
    ["idle", 0.95 + rpm * 0.91],
    ["rev", 0.71 + rpm * 0.62],
  ]) {
    const voice = channels[name];
    if (voice)
      voice.source.playbackRate.setTargetAtTime(
        truck ? rate * 0.68 : rate,
        audio.currentTime,
        0.09,
      );
  }
}
let atlas12;
function route(main=false) {
  if(!main&&s.city36)return map36();
  const places = Sim.shops.map((v, i) => [...v, i]);
  places.push(
    [3,1200,"AI-95 · 1200",-10],[-3,1200,"Servis · 1200",-11],
    [-5.65,234,"OQIM · Avtoyuvish",-9],[3,68,"Zapravka",-7],[-3,68,"Avtoservis",-8],
    [8, 25, "Avtosalon", -5],
    [-8, 25, "Arava ustaxonasi", -6],
    [-6.8, 312, "Express 312", -4],
    [0, -3, s.wide?"Stroy Market":"Stroy Shop", -1],
    [s.cart.x, s.cart.z, "Arava", -2],
    [-8, 200, "Uy", -3],
  );
  modal(
    "Ustalar ko‘chasi · 1,39 km",
    '<div id="finder34"><input type="search" id="query34" aria-label="Mahsulot yoki rasta" placeholder="Mahsulot yoki rastani qidiring…" autocomplete="off"><span id="count34">100 mahsulot · 27 rasta</span></div><nav id="quick22" aria-label="Tezkor manzillar"></nav><div id="geo"><span class="north22"><b id="northPin22">➤</b>　<span id="distance22"></span></span><canvas id="streetPlan"></canvas><div class="zoom"><button id="zin">+</button><button id="zout">−</button><button id="locate">◎</button></div><div id="ruler"></div></div><div id="trip"><select id="poi" aria-label="Manzil"></select><button class="play" id="go"></button></div><div id="wares"></div>',
  );
  const p = s.ps[me],
    el = $("streetPlan");
  atlas12 = {
    places,
    z: p.z,
    zoom: 6,
    marks: [],
    chosen: p.expressUntil ? -1 : goal,
    dirty: true,
  };
  for (const [x, z, name, id] of places) $("poi").add(new Option(name, id));
  function choose(id, move = true) {
    const spot = places.find((v) => v[3] === id) || places[0];
    if(![...$("poi").options].some(o=>+o.value===spot[3])){
      $("query34").value="";
      $("poi").replaceChildren(...places.map(([x,z,name,id])=>new Option(name,id)));
      $("count34").textContent=Sim.goods.length+" mahsulot · "+Sim.shops.length+" rasta";
    }
    $("go").disabled=false;
    atlas12.chosen = spot[3];
    $("poi").value = spot[3];
    for (const button of $("quick22").children)
      button.classList.toggle("play", +button.value === spot[3]);
    $("distance22").textContent = spot[2] + "　·　" + Math.round(Math.hypot(spot[0]-p.x,spot[1]-p.z)) + " m";
    if (move) atlas12.z = spot[1];
    $("go").textContent =
      Math.round(Math.hypot(spot[0] - p.x, spot[1] - p.z)) + " m　→";
    $("wares").textContent =
      id === -9 ? 'Y · 15 000 so‘m · 6 soniya to‘xtab turing' : id === -4
        ? "07-shkaf → do‘kon kassasi  ·  90 s  ·  +145 000 so‘m"
        : Sim.inventory[id]?.map((k) => Sim.goods[k][0]+" "+Sim.som(Sim.goods[k][1])).join("  ·  ") ||
          "Manzilga yo‘l";
    atlas12.dirty = true;
    mapActors();
  }
  for (const id of [-1,-7,-8,-9,-5,-6,-4,-2,-3]) {
    const button = document.createElement("button");
    button.value = id;
    button.textContent = places.find(spot => spot[3] === id)[2];
    button.onclick = () => choose(id);
    $("quick22").append(button);
  }
  const tidy=value=>value.toLowerCase().replace(/[^a-z0-9]/g,"");
  const query=$("query34");
  query.oninput=()=>{
    const term=tidy(query.value);
    const hits=places.filter(([x,z,name,id])=>!term || tidy(name).includes(term) ||
      Sim.inventory[id]?.some(i=>tidy(Sim.goods[i][0]).includes(term)));
    if(term)hits.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z));
    $("poi").replaceChildren(...hits.map(([x,z,name,id])=>new Option(name+" · "+z+" m",id)));
    $("go").disabled=!hits.length;
    $("count34").textContent=term?hits.length+" ta manzil":Sim.goods.length+" mahsulot · "+Sim.shops.length+" rasta";
    if(hits.length)choose(hits[0][3]);
    else $("wares").textContent="Topilmadi. Mahsulot nomini qisqaroq yozing.";
  };
  query.onkeydown=e=>{if(e.key==="Enter" && !$("go").disabled){e.preventDefault();$("go").click()}};
  $("poi").onchange = (e) => choose(+e.target.value);
  $("go").onclick = () => {
    if(s.city36&&!s.city36.job)s.city36.target=null;
    goal = atlas12.chosen;
    panel.close();
  };
  const zoom = (v) => {
    atlas12.zoom = T.MathUtils.clamp(atlas12.zoom * v, Math.max(.06,(el.clientHeight-96)/Sim.roadEnd), 15);
    atlas12.dirty = true;
    mapActors();
  };
  $("zin").onclick = () => zoom(1.55);
  $("zout").onclick = () => zoom(1 / 1.55);
  $("locate").onclick = () => {
    atlas12.z = s.ps[me].z;
    atlas12.zoom = 6;
    zoom(1);
  };
  el.onwheel = (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.25 : 0.8);
  };
  let start;
  el.onpointerdown = (e) => {
    start = [e.clientY, atlas12.z];
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = (e) => {
    if (!start) return;
    atlas12.z = T.MathUtils.clamp(
      start[1] + (e.clientY - start[0]) / atlas12.zoom,
      0,
      Sim.roadEnd,
    );
    atlas12.dirty = true;
    mapActors();
  };
  el.onpointerup = (e) => {
    if (start && Math.abs(e.clientY - start[0]) < 7) {
      const m = atlas12.marks.find(
        ([x, y, w]) =>
          Math.abs(x - e.offsetX) < w && Math.abs(y - e.offsetY) < 16,
      );
      if (m) choose(m[3], false);
    }
    start = null;
  };
  el.onpointercancel = () => (start = null);
  choose(atlas12.chosen, false);
}
function mapActors() {
  const el = $("streetPlan");
  if (!el || !panel.open || !atlas12) return;
  const a = atlas12,
    w = el.clientWidth,
    h = el.clientHeight;
  if (
    !w ||
    !h ||
    (!a.dirty && performance.now() - a.last < 190 && w === a.width)
  )
    return;
  a.width = w;
  a.last = performance.now();
  a.dirty = false;
  a.marks = [];
  const scale = Math.min(2, devicePixelRatio);
  if (
    el.width !== Math.round(w * scale) ||
    el.height !== Math.round(h * scale)
  ) {
    el.width = Math.round(w * scale);
    el.height = Math.round(h * scale);
  }
  const g = el.getContext("2d"),
    k = a.zoom,
    c = w / 2;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  const X = (x) => c - x * k,
    originY =
      Sim.roadEnd * k < h - 90
        ? (h + Sim.roadEnd * k) * 0.5
        : T.MathUtils.clamp(h * 0.52 + a.z * k, h - 48, Sim.roadEnd * k + 42),
    Y = (z) => originY - z * k;
  function rect(x, z, dx, dz, color) {
    g.fillStyle = color;
    g.fillRect(X(x) - (dx * k) / 2, Y(z) - (dz * k) / 2, dx * k, dz * k);
  }
  function dot(x, y, r, color) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  g.fillStyle = "#112537";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#5b93ac22";
  const pitch22 = k * (k > 3 ? 10 : 50);
  for (let x = c % pitch22; x < w; x += pitch22) g.fillRect(x, 0, 1, h);
  for (let y = originY % pitch22; y < h; y += pitch22) g.fillRect(0, y, w, 1);
  for (let j = -2; j < Math.ceil(Sim.roadEnd/11); j++) {
    const z = j * 11;
    if (Y(z) < -140 || Y(z) > h + 140) continue;
    for (const sign of [-1, 1]) {
      rect(sign * 15, z, 14, 10.5, j % 2 ? "#1b3546" : "#1b3c4f");
      for (let i = 0; i < 5; i++) {
        const x = sign * (24 + i * 8),
          d = z + Math.sin(x + j);
        rect(x, d, 7, 8, "#122c3a");
        rect(x, d, 5, 6, "#284152");
        rect(x, d + 0.8, 4.3, 4.4, "#35566b");
      }
    }
  }
  for (const sign of [-1, 1])
    for (let z = 17; z < Sim.roadEnd-1; z += 7) {
      if (
        Y(z) < -40 ||
        Y(z) > h + 40 ||
        Sim.shops.some((v) => Math.abs(v[1] - z) < 8)
      )
        continue;
      const x = X(sign * (10 + 2 * Math.cos(z)));
      dot(x, Y(z), 1.65 * k, "#1b4036");
      dot(x, Y(z) - k * 0.4, 1.35 * k, "#4e7958");
    }
  rect(0, 697, 15.9, 1388, "#8a9286");
  rect(0, 697, 8, 1388, "#cdd2bc");
  rect(0, 697, 7.6, 1388, "#344251");
  for (let z = 9; z < Sim.roadEnd; z += 4) rect(0, z, 0.18, 1.8, "#ece8d8");
  for (let x = -3; x <= 3; x++) rect(x, 5.8, 0.56, 3.8, "#dae1d7");
  for (const [x, z, name, id] of a.places) {
    if (id === -2) continue;
    const cx = id === -1 ? 0 : x + Math.sign(x) * 2;
    rect(cx, z - 0.55, 6.6, 7.7, "#192e34");
    rect(
      cx,
      z,
      6.4,
      7.5,
      id === -1 ? "#ff9556" : id === -3 ? "#cdaf88" : "#87a4a2",
    );
    rect(cx, z + 0.6, 5.6, 5.5, id === -1 ? "#bd704c" : "#547074");
    if (x) rect(x, z, 1.1, 6, "#d5be95");
  }
  const p = s.ps[me],
    dest = a.places.find((v) => v[3] === a.chosen);
  if (dest) {
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(X(p.x), Y(p.z));
    g.lineTo(c, Y(p.z));
    g.lineTo(c, Y(dest[1]));
    g.lineTo(X(dest[0]), Y(dest[1]));
    for (const [color, size] of [
      ["#14384a", 7],
      ["#ffc142", 3.5],
    ]) {
      g.lineWidth = size;
      g.strokeStyle = color;
      g.stroke();
    }
  }
  g.textAlign = "center";
  g.font = "bold 13px Arial";
  for (const [x, z, name, id] of [...a.places].sort(
    (u, v) => (v[3] === a.chosen) - (u[3] === a.chosen),
  )) {
    const y = Y(z),
      side = x < 0 || id === -1 ? 1 : -1;
    if (y < 5 || y > h - 5) continue;
    const half = g.measureText(name).width / 2 + 11,
      px = c + side * Math.min(c - half - 6, Math.max(76, k * 15));
    if (
      a.marks.some(
        ([xx, yy]) => Math.abs(xx - px) < 78 && Math.abs(yy - y) < 30,
      )
    )
      continue;
    a.marks.push([px, y, half, id]);
    g.strokeStyle = id === a.chosen ? "#ffc352" : "#8db7c8";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(X(x), y);
    g.lineTo(px, y);
    g.stroke();
    dot(X(x), y, id === a.chosen ? 5 : 3, g.strokeStyle);
    g.fillStyle = id === a.chosen ? "#ffc352" : "#122531ed";
    g.beginPath();
    g.roundRect(px - half, y - 13, half * 2, 26, 7);
    g.fill();
    g.fillStyle = id === a.chosen ? "#15202d" : "#e2efe7";
    g.fillText(name, px, y + 4);
  }
  for (const v of [s.cart, s.car, s.bike])
    if (v) {
      dot(X(v.x), Y(v.z), 6, "#162736");
      dot(X(v.x), Y(v.z), 4, "#ffc25f");
    }
  if (s.hazard) dot(X(s.hazard.x), Y(s.hazard.z), 8, "#f25846");
  for (const [id, q] of Object.entries(s.ps)) {
    if (q.police?.started) dot(X(q.police.x), Y(q.police.z), 6, "#609cff");
    g.save();
    g.translate(X(q.x), Y(q.z));
    g.rotate(-q.face);
    dot(0, 0, 18, "#28c5ff33");
    g.beginPath();
    g.moveTo(0, -13);
    g.lineTo(-8, 9);
    g.lineTo(0, 6);
    g.lineTo(8, 9);
    g.closePath();
    g.strokeStyle = "#103347";
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = +id === me ? "#68fff1" : "#fff";
    g.fill();
    g.restore();
  }
  const metres = k > 7 ? 5 : k > 3 ? 10 : k > 1 ? 30 : 100;
  $("ruler").textContent = metres + " m";
  $("ruler").style.width = k * metres + "px";
}
// Two segments reach the grips in the rider's local frame. Solve the elbow below the shoulder.
function reachBar(n, side, sign, angle, cartGrip = false) {
  const arm = n["Arm" + side],
    elbow = n["Elbow" + side],
    wrist = n["Wrist" + side];
  const a = elbow.position.length(),
    b = wrist.position.length();
  const shoulder = arm.position
    .clone()
    .applyQuaternion(n.Torso.quaternion)
    .add(n.Torso.position)
    .add(n.Pelvis.position);
  const target = new T.Vector3(.383*sign,.067,-.08)
    .applyAxisAngle(new T.Vector3(0, 1, 0), angle)
    .add(new T.Vector3(0,1.305,.635));
  if (cartGrip) target.set(0.305 * sign, 1.12, 0.395);
  const line = target.clone().sub(shoulder);
  const d = Math.min(a + b - 0.0001, Math.max(0.05, line.length()));
  line.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  const bend = new T.Vector3(sign * 0.27, -1, 0);
  bend.addScaledVector(line, -bend.dot(line)).normalize();
  const fore = line
    .clone()
    .multiplyScalar(along)
    .addScaledVector(bend, Math.sqrt(Math.max(0, a * a - along * along)));
  const lower = line.multiplyScalar(d).sub(fore);
  const inv = n.Torso.quaternion.clone().invert();
  arm.quaternion.setFromUnitVectors(
    elbow.position.clone().normalize(),
    fore.normalize().applyQuaternion(inv),
  );
  elbow.quaternion.setFromUnitVectors(
    wrist.position.clone().normalize(),
    lower
      .normalize()
      .applyQuaternion(inv)
      .applyQuaternion(arm.quaternion.clone().invert()),
  );
  wrist.rotation.set(-.24+sign*angle*.21,sign*.18+angle*.65,sign*.12);
  for (let j = 0; j < 4; j++) n["Tip" + side + j].rotation.z = -sign * 1.13;
}
const walkers = [];
const streetPool = Array.from({ length: 4 }, () => {
  const l = new T.PointLight(0xffce89, 0, 10, 1.65);
  game.add(l);
  return l;
});
function walkBlock(p, t) {
  const src = loadedModels.get("foreman");
  if (!src) return;
  if (!walkers.length) {
    for (let i = 0; i < 4; i++) {
      const o = builder(game, 0, 0, 0x454962);
      o.walker = true;
      installModel(o, src, "foreman", {
        teal: [0x984831, 0x3c6253, 0x42496a, 0x88622d][i],
        gold: i % 2 ? 0xe8d7b7 : 0xc25833,
        mint: 0xe3d3c7,
        denim: i % 2 ? 0x403d39 : 0x243c46,
      });
      o.scale.setScalar(0.95 + 0.035 * i);
      o.stride = 0.94;
      walkers.push(o);
    }
  }
  for (const [i, o] of walkers.entries()) {
    const side = i % 2 ? 1 : -1,
      base = 14 + i * 22 + s.t * (i % 2 ? 1.22 : -1.39);
    const z = base + 100 * Math.round((p.z - base) / 100);
    o.visible = z > 3 && z < Sim.roadEnd-2 && Math.abs(p.z - z) < 32;
    if (o.visible) {
      o.position.set(side * (5.38 + 0.19 * Math.sin(t * 0.75 + i)), 0.021, z);
      o.rotation.y = i % 2 ? 0 : Math.PI;
      o.phase = i * 1.37 + s.t * (i % 2 ? 1.22 : 1.39) * 4.18;
      footfall(o.position, "walker" + i, p);
    }
  }
  const poles = Sim.lampStops.slice().sort((a, b) => Math.abs(a - p.z) - Math.abs(b - p.z));
  for (const [i, l] of streetPool.entries()) {
    l.position.set(i % 2 ? 2.63 : -2.63, 4.22, poles[i >> 1]);
    l.intensity = s.night ? 21 : climate.cloud * 2;
    l.visible = l.intensity > 0.7;
  }
}
