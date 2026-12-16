// Receiving station and scan/print workflow
const workstation = group(game, -1.03, 1.08, -4);
box(workstation, navy, 0, 0.29, 0, 0.77, 0.48, 0.12);
box(workstation, 0x487279, 0, 0.08, 0, 0.13, 0.24, 0.08);
workstation.rotation.y = Math.PI;
box(workstation, 0x314354, 0, 0, 0.26, 0.72, 0.06, 0.24);
for (let i = -3; i <= 3; i++)
  box(workstation, white, i * 0.09, 0.037, 0.24, 0.065, 0.014, 0.09);
mountDesktop(workstation);
// Spline • 0.21 Kassa. Dimensions and positions in cm, relative to the GLB monitor.
const tillKit = [
  ["Display stand", "263d4b", 65, 1.4, 2, 23, 2.5, 16, 0.9],
  ["Post", "435e69", 65, 17, 0, 4, 32, 4, 0.9],
  ["Display case", "122835", 65, 34, 1, 27, 12, 4, 1.2],
  ["LED glass", "0b2928", 65, 34, 3.1, 25, 10, 0.4, 0.2],
  ["Ready", "40d7a4", 55, 30, 3.4, 3, 0.5, 0.25, 0.1],
  ["Mouse mat", "213547", 47, 1, 27, 18, 1.2, 24, 0.6],
  ["Trim", "ee8945", 47, 1.25, 38.9, 18, 0.6, 0.6, 0.14],
  ["Printer", "204051", 67, 7.5, 26, 17, 15, 20, 1.5],
  ["Lid", "3b5763", 67, 14.9, 26, 16.8, 3, 19.7, 1],
  ["Paper slot", "0e2027", 67, 16.4, 30, 14, 0.7, 2, 0.3],
  ["Form", "f4f4df", 67, 19, 30, 12, 5, 0.4, 0.14],
  ["Status LED", "6ff6bf", 61.5, 11, 36.1, 2.3, 0.8, 0.45, 0.2],
  ["Button", "ed8b48", 72, 11, 36.1, 3, 1.3, 0.5, 0.25],
];
const printerTray = group(workstation);
for (const [name, color, x, y, z, w, h, d, r] of tillKit) {
  const geo = R.isWebGLRenderer
    ? new RoundedBoxGeometry(w / 100, h / 100, d / 100, 2, r / 100)
    : cube;
  const m = box(
    printerTray,
    parseInt(color, 16),
    x / 100,
    y / 100,
    z / 100,
    1,
    1,
    1,
    geo,
  );
  if (!R.isWebGLRenderer) m.scale.set(w / 100, h / 100, d / 100);
  m.name = name;
}
const priceGlass = label(
  printerTray,
  "0",
  0.65,
  0.341,
  0.035,
  0.238,
  0.073,
  "#0b2928",
  "#89ffe2",
);
const ticket = printerTray.getObjectByName("Form");
box(game, wood, -1.03, 0.48, -5.08, 0.68, 0.14, 0.62);
box(game, navy, -1.03, 0.78, -5.41, 0.68, 0.65, 0.11);
box(game, navy, -1.03, 0.24, -5.08, 0.18, 0.48, 0.18, cyl);
panel.addEventListener("close", () => {
  if ($("pcShell") && s) act("stand");
});
const packLabel = label(
  pack,
  "",
  0,
  0.09,
  0.419,
  0.78,
  0.18,
  "#fff1ce",
  "#172838",
);
const productColors = [
  0x139fa1,
  0x99acb5,
  0xce8841,
  0x525d70,
  0xddd9bd,
  0xffbd26,
  0x637eab,
  0x6385a1,
  0xb64b34,
  wood,
  0x1570ab,
  0xe5d4ae,
  0x626689,
  0xe49e12,
];
productColors.push(0xdf7832,0x39b18c,0xe04732,0x295279,0xffb820,0x617688,
  0x1f98c4,0xd43c39,0x269b73,0x305e91,0xc57a34,0x983a2b,0xffae21,0xff8344,
  0x258ca0,0x057475,0x808fa5,0x3d526b,0xe0572c,0x2286af,0xffbf29,0xd8a142,
  0x728a92,0x30536a,0x294953,0xcb4763,0xa1a890,0xd99c5c);
// Reuse the same geometry across every retail stand, hand and receipt preview.
for(let i=42;i<Sim.goods.length;i++)productColors.push(i===99?0xd43428:[0x127c76,0xb44a28,0xdba433,0x325589,0x465061,0x227baf,0xcf5c24][i%7]);
const ring34=new T.TorusGeometry(.29,.056,8,32);
function display34(m,g){
  const c=productColors[g],steel=0xbacbd7,ink=0x172b3e;
  const part=(color,x,y,w,h,d=.14,z=0,geo=cube)=>box(m,color,x,y,z,w,h,d,geo);
  const rod=(color,x,y,w,h)=>part(color,x,y,w,h,w,0,cyl);
  const hoop=(x,y,k)=>part(c,x,y,k,k,k,0,ring34);
  if(g>=42){
    const shape=Sim.goods[g][3];
    if(shape==="tin"||shape==="tube"){
      const w=shape==="tin"?.48:.26;
      rod(c,0,-.025,w,.48);rod(steel,0,.236,w+.03,.06);
      rod(white,0,.03,w+.01,.118);rod(ink,0,.288,.105,.043);
    }else if(shape==="ring"){hoop(0,0,.98);hoop(0,0,.61)}
    else if(shape==="lamp"){
      part(0xffe3a1,0,.087,.45,.46,.34,0,ball);
      for(let j=0;j<3;j++)rod(steel,0,-.16-j*.05,.18,.041);
    }else if(shape==="tool"||shape==="saw"){
      rod(c,0,-.18,.119,.29);rod(ink,0,-.058,.146,.043);
      part(steel,0,.138,shape==="saw"?.27:.126,.35,.054);
      if(shape==="saw")for(let j=0;j<5;j++)part(steel,.139,.015+j*.063,.053,.054,.036).rotation.z=.785;
    }else if(shape==="pair"||shape==="pipe"){
      for(let k of [-1,1]){
        rod(c,k*.137,0,.212,.39);rod(steel,k*.137,.203,.242,.064);
        if(shape==="pair")part(ink,k*.137,-.16,.22,.137,.254,.04);
      }
    }else if(shape==="tile"){
      for(let i of [-1,1])for(let j of [-1,1])part(i===j?c:steel,i*.156,j*.156,.295,.295,.087);
    }else if(shape==="level"){
      part(c,0,0,.69,.151);part(ink,0,0,.22,.09,.034,.084);part(yellow,0,0,.065,.052,.026,.11);
    }else if(shape==="drill"){
      part(c,-.11,.09,.396,.25,.226);part(ink,.182,.09,.182,.1);
      for(let x of [-.215,.05])part(ink,x,-.11,.092,.29);
    }else{
      part(c,0,0,.56,.467,.216,0,shape==="bag"?soft:cube);
      part(white,0,0,.34,.137,.024,.12);
      if(shape==="aid")part(white,0,0,.121,.342,.026,.12);
      else part(ink,0,0,.25,.041,.02,.139);
      if(shape==="case")part(ink,0,.251,.27,.063);
    }
    return;
  }
  if(g===14||g===15||g===23||g===24){
    rod(c,0,-.18,.113,.32);rod(steel,0,.078,.058,.25);
    if(g===14)part(ink,0,.225,.47,.16);
    if(g===15)part(steel,0,.25,.076,.117,.021);
    if(g===23){part(steel,-.13,.12,.27,.034);rod(steel,-.25,.186,.034,.159);part(white,0,.25,.52,.166,.18,0,cyl).rotation.z=1.571}
    if(g===24){part(steel,0,.09,.28,.12);part(wood,0,.234,.275,.18)}
  }else if(g===16){
    for(const k of [-1,1]){part(c,k*.092,-.15,.072,.37).rotation.z=k*.35;part(steel,k*.061,.122,.087,.26).rotation.z=-k*.24}
    part(ink,0,0,.135,.13,.06,.09);
  }else if([17,18,22,41].includes(g)){
    hoop(0,0,.94);hoop(0,0,.6);
    if(g!==41)part(g===18?yellow:ink,.21,-.19,.074,.31).rotation.z=-.74;
    if(g===18)for(let i=0;i<10;i++)part(white,.27*Math.sin(.628*i),.27*Math.cos(.628*i),.04,.04,.02,.06);
  }else if(g===19||g===40){
    part(white,0,0,g===19?.39:.66,g===19?.58:.32);
    if(g===19)part(c,0,.068,.25,.14,.1,.106);
    else for(let x of [-.2,0,.2])for(let y of [-.043,.043])part(ink,x,y,.045,.045,.026,.08,ball);
  }else if(g===20||g===21||g===36||g===37){
    rod(steel,-.16,0,.086,.43);part(steel,0,.15,.4,.084);
    rod(steel,.17,.09,.086,g===37?.45:.18);
    if(g===20||g===21)part(c,-.16,.26,.26,.055);
    if(g===21)rod(steel,0,-.15,.18,.29);
  }else if([25,32,33,34,38].includes(g)){
    let r=g===25?.49:g===38?.148:.245;
    rod(c,0,-.049,r,.43);rod(g===38?ink:white,0,.018,r+.012,.09);
    rod(steel,0,.19,r+.035,.052);
    if(g!==25)rod(g===38?yellow:ink,0,.264,g===38?.21:.085,.113);
  }else if(g===26){
    part(c,0,.04,.61,.48,.35,0,ball);part(c,0,-.109,.69,.071,.35);part(white,0,.11,.055,.21,.04,.15);
  }else if(g===27||g===28){
    for(const k of [-1,1]){
      part(c,k*.157,0,.26,.28,.16,0,ball);
      if(g===27){for(let j=-1;j<=1;j++)rod(c,k*.157+j*.072,.124,.069,.221-.042*Math.abs(j));part(ink,k*.157,-.15,.2,.086)}
      else part(ink,0,.02,.15,.048);
    }
  }else if(g===29){
    part(c,-.09,.13,.4,.24,.22);part(ink,-.1,-.082,.14,.32).rotation.z=-.12;
    part(c,-.13,-.25,.32,.11);part(ink,.165,.13,.136,.145);part(steel,.277,.13,.116,.027);
  }else if(g===30||g===31||g===39){
    for(let x of [-.211,0,.211]){
      rod(g===39?c:steel,x,0,g===39?.158:.075,.43);
      rod(ink,x,.218,g===39?.081:.145,.055);
      if(g!==39)for(let j=-2;j<=1;j++)part(c,x,j*.067,.104,.028,.094).rotation.z=.35;
    }
  }else if(g===35){hoop(0,.083,.6);part(c,0,-.098,.46,.34);part(ink,0,-.08,.054,.14,.04,.087)}
}

// Small retail items are modelled on a backing card.
function sample(o, g) {
  let model = group(o, 0, 0.14, 0.055);
  box(model, 0xd7e4df, 0, 0, -0.22, 0.8, 0.77, 0.036);
  if(g>=14)display34(model,g);
  else if (g === 10) {
    box(model, 0x182949, 0, 0, 0, 0.67, 0.67, 0.36, cyl).rotation.x =
      Math.PI / 2;
    box(model, 0xf8e9bc, 0, 0, 0.19, 0.35, 0.35, 0.025, cyl).rotation.x =
      Math.PI / 2;
    box(model, 0x285886, 0, 0, 0.21, 0.27, 0.27, 0.025, cyl).rotation.x =
      Math.PI / 2;
  } else if (g === 11) {
    box(model, 0xfff4d6, 0, 0, 0, 0.64, 0.63, 0.29);
    for (let j of [-1, 1])
      box(model, navy, j * 0.13, 0, 0.15, 0.09, 0.09, 0.025, cyl).rotation.x =
        Math.PI / 2;
  } else if (g === 13) {
    box(model, yellow, 0, 0, 0, 0.65, 0.56, 0.38);
    box(model, navy, 0, 0, 0.2, 0.38, 0.38, 0.03, cyl).rotation.x = Math.PI / 2;
    box(model, white, 0.34, -0.18, 0.01, 0.43, 0.06, 0.14);
  } else {
    for (let i of [-1, 0, 1]) {
      box(model, 0xc0d8e0, i * 0.21, 0, 0, 0.073, 0.55, 0.073, cyl);
      box(
        model,
        0x657c95,
        i * 0.21,
        0.25,
        0,
        0.18,
        g === 12 ? 0.14 : 0.04,
        0.18,
        cyl,
      );
      if (g === 12)
        for (let y of [-0.21, -0.13, -0.05])
          box(model, 0x82949a, i * 0.21, y, 0, 0.105, 0.03, 0.105, cyl);
    }
  }
  return model;
}
function styleParcel(o, l) {
  if (!l) return;
  const small = l.g >= 10 || l.g === 6;
  if (o.sampleID !== l.g) {
    if (o.sample) o.sample.visible = false;
    o.sampleID = l.g;
    if (small) {
      o.samples ??= {};
      o.sample = o.samples[l.g] ??= sample(o, l.g);
      o.sample.visible = true;
    }
  }
  const can = l.g === 0 && loadedModels.get("paint");
  if (can && !o.paint) {
    o.paint = can.clone(true);
    o.add(o.paint);
  }
  if (o.paint) o.paint.visible = !!can;
  o.children[0].visible = !can;
  o.children[1].visible = !small && !can;
  // Replace the generic bars with the EAN assigned to this physical parcel.
  for (const part of o.children.slice(2, 8)) part.visible = false;
  if (o !== itemBox) {
    const bar = l.factory || ((l.check || !l.id) && l.bar);
    if (bar && !o.eanLabel) o.eanLabel = label(o, "", 0, 0, 0, 0.36, 0.135);
    if (o.eanLabel) {
      o.eanLabel.visible = !!bar;
      if (bar) {
        o.eanLabel.position.set(
          0,
          small ? -0.24 : can ? -0.09 : -0.14,
          can ? 0.34 : 0.43,
        );
        codeTexture(o.eanLabel, bar);
      }
    }
  }
  o.children[0].scale.set(0.87, small ? 0.2 : 0.76, 0.78);
  o.children[0].position.y = small ? -0.24 : 0;
  if (small) o.scale.multiplyScalar(0.57);
  const color = productColors[l.g];
  if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({ color }));
  o.children[0].material = mats.get(color);
}
function terminal(l, page = 0) {
  const name = Sim.goods[l.g][0];
  const codeText = l.factory || "Yangi barkod kerak";
  let card =
    '<section id="office" data-id="' +
    l.id +
    '"><header>STROY • KIRIM &nbsp; / &nbsp; № ' +
    l.id +
    '</header>' + steps23(l.bar?2:page>1?1:0,["Tovar","Barkod","Yorliq"]) + '<div class="paper"><b>' +
    name +
    "</b> × 1<br>" +
    codeText +
    "</div>";
  if (l.bar)
    card +=
      '<div class="paper">STROY SHOP &nbsp; / &nbsp; ' +
      name +
      '<br><canvas width="166" height="38" id="receipt"></canvas><br>' +
      l.bar +
      '</div><button class="play" id="printItem">' +
      (l.printed ? "Yorliqni qo‘lga olish" : "Chekni chop etish") +
      "</button>";
  else if (!page)
    card += '<button class="play" id="nextItem">Prixod →</button>';
  else if (page === 1)
    card += '<button class="play" id="nextItem">＋ Tovar yaratish</button>';
  else
    card +=
      '<form id="stockForm"><label>Tovar nomi<input id="productName" required maxlength="24" placeholder="Qutidagi nomni yozing" autocomplete="off"></label>' +
      (l.factory
        ? '<button type="button" id="factoryScan">Barkodni skanerlash</button>'
        : "<small>Kod saqlash vaqtida beriladi.</small>") +
      '<p id="stockError" role="status"></p><button class="play">Saqlash</button></form>';
  pcPage("Prixod", card + "</section>");
  if ($("nextItem")) $("nextItem").onclick = () => terminal(l, page + 1);
  if (l.bar) {
    barcodeDraw(l, $("receipt"));
    $("printItem").onclick = () => {
      if (l.printed) {
        panel.close();
      } else {
        act("print");
        $("printItem").disabled = true;
        $("printItem").textContent = "Chop etilmoqda…";
      }
    };
  }
  let scanned = "";
  if ($("factoryScan"))
    $("factoryScan").onclick = () => {
      scanned = l.factory;
      beep(1350);
      $("factoryScan").textContent = "✓ " + scanned;
    };
  if ($("stockForm"))
    $("stockForm").onsubmit = (e) => {
      e.preventDefault();
      let n = $("productName").value.trim(),
        norm = (x) => x.toLowerCase().replace(/[‘’'ʻ`]/g, "");
      if (norm(n) !== norm(name))
        return ($("stockError").textContent =
          "Qutidagi nom bilan mos kelmadi.");
      if (l.factory && !scanned)
        return ($("stockError").textContent = "Barkodni skanerlang.");
      act("stock:" + l.id + ":" + n + ":" + scanned);
      $("stockError").textContent = "Saqlanmoqda…";
    };
}
// Rounded housings and rippled surfaces from Three.js ParametricGeometry
function surface(fn, u = 24, v = 10) {
  const geo = new ParametricGeometry(fn, u, v);
  geo.computeVertexNormals();
  return geo;
}
const dome = surface((u, v, p) => {
  const a = u * 2 * Math.PI,
    b = v * Math.PI * 0.5,
    r = 0.5 * Math.cos(b);
  p.set(Math.cos(a) * r, -Math.sin(b) * 0.5, Math.sin(a) * r);
});
const equipment = group(game);
const feeds = [
  [-3.42, 3.04, -1.2],
  [3.3, 3.03, -6.34],
].map(([x, y, z], i) => {
  let body = group(equipment, x, y, z);
  box(body, white, 0, 0.09, 0, 0.48, 0.19, 0.48, cyl);
  box(body, 0x24334b, 0, 0, 0, 0.46, 0.41, 0.46, dome).material.side =
    T.DoubleSide;
  oval(body, red, i ? -0.1 : 0.1, -0.09, i ? 0.16 : -0.16, 0.08, 0.08, 0.08);
  const eye = new T.PerspectiveCamera(61, 16 / 9, 0.12, 30);
  eye.position.set(x, y - 0.22, z);
  eye.lookAt(i ? 0 : 2, 1, i ? -1.55 : -3.55);
  return eye;
});
const television = group(game, -2, 2.14, -6.77);
box(television, 0x172336, 0, 0, 0, 3.25, 1.89, 0.14);
const broadcast = renderer(true);
broadcast.setSize(480, 270);
const feedTexture = new T.CanvasTexture(broadcast.domElement);
feedTexture.colorSpace = T.SRGBColorSpace;
const screen = obj(
  television,
  new T.Mesh(
    new T.PlaneGeometry(3.1, 1.74),
    new T.MeshBasicMaterial({ map: feedTexture }),
  ),
  0,
  0,
  0.08,
);
let eyeIndex = 0,
  lastFrame = -10;
function watchStore() {
  modal(
    "Kuzatuv",
    '<div id="liveCam"></div><button onclick="eyeIndex=1-eyeIndex">Kamera almashtirish</button><button class="play" onclick="act(&quot;stopThief&quot;)">O‘g‘rini to‘xtatish</button>',
  );
  $("liveCam").append(broadcast.domElement);
}
function surveillance(p, t) {
  equipment.visible = !!s.cameras;
  television.visible = !!s.tv;
  screen.visible = !!s.cameras;
  const watch = panel.open && $("liveCam");
  if (!s.tv || !s.cameras || (!watch && p.z > 6) || t - lastFrame < 0.106)
    return;
  lastFrame = t;
  television.visible = hand.visible = equipment.visible = false;
  const active = watch ? eyeIndex : Math.floor(t / 7) % 2;
  broadcast.render(game, feeds[active]);
  hand.visible = equipment.visible = television.visible = true;
  let ctx = broadcast.domElement.getContext("2d");
  ctx.fillStyle = "#071723ce";
  ctx.fillRect(0, 0, 480, 28);
  ctx.fillStyle = "#ff5539";
  ctx.beginPath();
  ctx.arc(16, 14, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 14px monospace";
  ctx.fillStyle = "#fff";
  ctx.fillText(
    "CAM 0" + (active + 1) + "   /   " + $("shifttime").textContent,
    32,
    19,
  );
  feedTexture.needsUpdate = true;
}
const fractured = group(game),
  river = group(game),
  stone = group(game);
const ripple = surface(
  (u, v, p) =>
    p.set(
      u - 0.5,
      0.14 * Math.sin(24 * u + 16 * v) + 0.15 * Math.sin(28 * v - 4 * u),
      v - 0.5,
    ),
  40,
  24,
);
for (const [root, color] of [
  [fractured, 0xff5618],
  [river, 0x1695d1],
]) {
  const base = box(root, color, 0, 0.033, 0, 18, 0.012, 8);
  base.material = new T.MeshBasicMaterial({ color });
  const waves = box(root, color, 0, 0.044, 0, 18, 0.14, 8, ripple);
  waves.material = new T.MeshBasicMaterial({ color, side: T.DoubleSide });
  for (let i = 0; i < 38; i++) {
    let o = box(
      root,
      i % 2 ? 0xffbc35 : 0xffed8f,
      8.5 * Math.sin(i * 12.87),
      0.087,
      ((i * 2.373) % 7.6) - 3.8,
      0.25 + (i % 4) * 0.2,
      0.024,
      0.12,
    );
    o.material = new T.MeshBasicMaterial({
      color: root === river ? 0xb4efff : i % 2 ? 0xffa51c : 0xffed8f,
    });
    o.rotation.y = Math.sin(i);
  }
}
const bridge = group(fractured);
for (let i = -5; i <= 5; i++) {
  box(bridge, 0x444457, 0, 0.119, i * 0.76, 3.62, 0.11, 0.73).rotation.y =
    (i % 2) * 0.025;
  for (let j of [-1, 1])
    box(
      bridge,
      i % 2 ? yellow : navy,
      1.71 * j,
      0.196,
      i * 0.76,
      0.18,
      0.09,
      0.72,
    );
}
const rocks = box(stone, 0x774537, 0, 0.83, 0, 1.8, 1.77, 1.8, leaf);
for (let i = 0; i < 5; i++)
  box(stone, 0xae7043, 0, 0.26, 0.4 * Math.cos(i), 0.45, 0.5, 0.54, leaf);
function roadEvent(p, t) {
  const h = s.hazard;
  fractured.visible = h?.kind === 0;
  stone.visible = h?.kind === 1;
  river.visible = h?.kind === 2;
  if (!h || h.kind === 3) return;
  let root = [fractured, stone, river][h.kind];
  root.position.z = h.z;
  root.position.y = -0.35 * Math.max(0, 1 - (s.t - h.at) * 2);
  if (h.kind === 1) {
    stone.position.x = 2.6 * Math.sin((s.t - h.at) * 1.7);
    rocks.rotation.z = -stone.position.x;
  } else {
    bridge.position.x = h.x;
    root.children[1].position.y = 0.044 + 0.012 * Math.sin(t * 6);
    for (let i = 2; i < 40; i++)
      root.children[i].position.y = 0.075 + 0.026 * Math.sin(t * 5 + i);
  }
  if (Math.abs(p.z - h.z) < 21 && !p.police)
    $("alert").textContent =
      [
        "Lava • Sariq chiziqlar orasidan o‘ting",
        "Ko‘chki • Toshdan chetlaning",
        "Toshqin • Oqim aravani suradi",
      ][h.kind] +
      "  /  " +
      Math.round(Math.abs(p.z - h.z)) +
      " m";
}
let seat = 0;
const sticker = label(
  hand,
  "",
  0.15,
  -0.12,
  -0.63,
  0.29,
  0.105,
  "#fff8e6",
  "#152431",
);
function shopView(p, a, t, dt) {
  carryFrame(s.customer || s.departing, t);
  const printStamp = s.customer?.issued ?? a?.printedAt;
  ticket.position.y =
    0.19 +
    (printStamp == null
      ? 0
      : 0.043 *
        Math.sin(Math.PI * T.MathUtils.clamp((s.t - printStamp) / 1.25, 0, 1)));
  retitle(priceGlass, Sim.som(s.customer?.subtotal || 0), "#0b2928", "#89ffe2");
  const c = s.customer,
    office = panel.open && $("office");
  if (office) {
    if (
      !a ||
      a.id !== Number(office.dataset.id) ||
      a.check ||
      !Sim.near(a, -2, -4)
    )
      panel.close();
    else if (
      (a.bar && !$("receipt")) ||
      (a.printed && $("printItem")?.disabled)
    )
      terminal(a);
  }
  seat += ((panel.open && $("pcShell") ? 1 : 0) - seat) * Math.min(1, dt * 8);
  if (!vr.active && seat > 0.002) {
    cam.position.lerp(new T.Vector3(-1.03, 1.52, -5.14), seat);
    cam.quaternion.slerp(
      new T.Quaternion().setFromEuler(new T.Euler(-0.11, Math.PI, 0, "YXZ")),
      seat,
    );
    cam.updateMatrixWorld();
  }
  let heldItem = a?.g != null ? a : null;
  if (heldItem) {
    pack.scale.setScalar(0.71);
    styleParcel(pack, heldItem);
    const paint = heldItem.g === 0 && !!pack.paint;
    packLabel.position.y = paint
      ? 0.012
      : heldItem.g >= 10 || heldItem.g === 6
        ? -0.23
        : 0.09;
    packLabel.position.z = paint ? 0.326 : 0.419;
    packLabel.scale.set(paint ? 0.298 : 0.51, paint ? 0.067 : 0.116, 1);
    if (paint) {
      hand.children[0].position.x = -0.235;
      hand.children[1].position.x = 0.235;
      hand.children[0].position.z = hand.children[1].position.z = -0.596;
    }
    retitle(
      packLabel,
      Sim.goods[heldItem.g][0] +
        (heldItem.check ? " • " + heldItem.bar.slice(-3) : ""),
    );
    if (heldItem.g >= 10 || heldItem.g === 6) {
      hand.position.y = -0.22;
      hand.children[0].position.x = -0.17;
      hand.children[1].position.x = 0.17;
    }
  }
  if (panel.open && $("pcShell")) pack.visible = false;
  const f = Math.min(1, Math.max(0, (s.t - (p.started ?? -10)) / 0.62)),
    reach = Math.sin(Math.PI * f);
  let right = hand.children[1];
  sticker.visible = !!(a?.printed && !a.check && !panel.open);
  if (sticker.visible) {
    sticker.scale.set(0.29, 0.105, 1);
    codeTexture(sticker, a.bar);
    sticker.position.set(
      Math.min(0.134, cam.aspect * 0.11),
      0.32 + 0.005 * Math.sin(t * 3),
      -0.55,
    );
    right.position.set(sticker.position.x + 0.092, 0.25, -0.59);
  }
  if (f < 1) {
    right.position.x -= 0.17 * reach;
    right.position.y += 0.14 * reach;
    right.position.z -= 0.36 * reach;
    if (p.motion === "cash" && c && note.visible) {
      note.position.lerpVectors(
        new T.Vector3(c.x + 0.25, 1.27, c.z - 0.71),
        note.position.clone(),
        f,
      );
      note.position.y += reach * 0.14;
    }
    if (p.motion === "give" && c?.item && !carryBasket.visible) {
      let start = new T.Vector3(0, -0.24, -0.82)
        .applyQuaternion(cam.quaternion)
        .add(cam.position);
      itemBox.position.lerp(start, 1 - f);
      itemBox.position.y += 0.18 * reach;
    }
    if (p.motion === "stick" && a?.bar) {
      sticker.visible = true;
      const spot = pack.eanLabel;
      const u = T.MathUtils.smoothstep(f, 0, 0.78);
      sticker.position.set(0.134, 0.32, -0.55);
      if (spot) {
        spot.visible = f >= 0.78;
        sticker.visible = !spot.visible;
        sticker.position.lerp(
          spot.position.clone().multiplyScalar(pack.scale.x).add(pack.position),
          u,
        );
        sticker.scale
          .set(0.29, 0.105, 1)
          .lerp(spot.scale.clone().multiplyScalar(pack.scale.x), u);
        if (f < 0.78)
          right.position
            .copy(sticker.position)
            .add(new T.Vector3(0.085, -0.045, -0.03));
      }
      codeTexture(sticker, a.bar);
    }
  }
  if (c?.item || c?.loot) {
    let product = c.item || c.loot;
    itemBox.scale.setScalar(0.66);
    styleParcel(itemBox, product);
    itemTag.scale.set(0.54, 0.19, 1);
    itemTag.position.z = product.g === 0 && itemBox.paint ? 0.33 : 0.425;
    itemTag.position.y = product.g >= 10 || product.g === 6 ? -0.23 : 0;
  }
  if (carryBasket.visible) {
    itemBox.visible = false;
    customer.limbs[1].rotation.x = -1.35;
    customer.limbs[3].rotation.x = -1.35;
  } else customer.limbs[3].rotation.x = customer.limbs[0].rotation.x;
  customerTalk.visible = ["scan", "pay", "drawer", "deposit"].includes(
    c?.stage,
  );
  if (c?.stage.startsWith("steal")) {
    const grab = c.stage === "stealGrab",
      run = c.stage === "stealRun",
      lean = grab ? Math.sin((Math.PI * (s.t - c.at)) / 2) : 0;

    customer.body.rotation.x = 0.39 * lean;
    customer.limbs[1].rotation.x = run ? -1.3 : -1.6 * lean;
    customer.limbs[0].rotation.x = grab ? 0 : 0.59 * Math.sin(t * 11);
    customer.limbs[2].rotation.x = -customer.limbs[0].rotation.x;
    if (c.loot) {
      itemBox.visible = true;
      itemBox.position.set(c.x + 0.28, 1.01, c.z + 0.44);
      codeTexture(itemTag, c.loot.bar);
    }
  } else customer.body.rotation.x = 0;
  roadEvent(p, t);
  surveillance(p, t);
}

// The customer keeps accepted goods in a slatted basket until checkout.
const carryBasket = group(customer, 0, 0.94, 0.48);
box(carryBasket, 0x0c484c, 0, 0, 0, 0.76, 0.045, 0.4);
for (const sign of [-1, 1]) {
  for (const y of [0.075, 0.16, 0.245]) {
    box(carryBasket, 0x108d85, 0, y, sign * 0.19, 0.76, 0.048, 0.025);
    box(carryBasket, 0x108d85, sign * 0.366, y, 0, 0.028, 0.048, 0.39);
  }
  for (const x of [-0.35, 0, 0.35])
    box(carryBasket, 0x123744, x, 0.13, sign * 0.19, 0.028, 0.265, 0.031);
  box(carryBasket, 0xff8739, sign * 0.31, 0.29, 0, 0.082, 0.042, 0.41);
}
const basketGoods = [-0.232, 0, 0.232].map((x) =>
  parcel(carryBasket, x, 0.17, 0),
);
function carryFrame(c, t) {
  carryBasket.visible =
    !!c && ["browse", "reach", "toTill", "leave"].includes(c.stage);
  if (!carryBasket.visible) return;
  carryBasket.position.y =
    0.94 +
    0.012 * Math.sin(3 * t) +
    0.018 * customer.stride * Math.sin(2 * customer.phase);
  carryBasket.rotation.z = 0.025 * customer.stride * Math.sin(customer.phase);
  basketGoods.forEach((mesh, i) => {
    const line = c.basket[i];
    mesh.visible = !!line;
    if (!line) return;
    const u = T.MathUtils.smoothstep(s.t - line.given, 0, 0.48);
    mesh.scale.setScalar(0.26 + 0.16 * (1 - u));
    styleParcel(mesh, line);
    mesh.position.y = 0.17 + 0.27 * Math.sin(Math.PI * u);
    mesh.position.z = 0.46 * (1 - u);
    mesh.rotation.x = -0.27 * (1 - u);
  });
}
if (R.isWebGLRenderer) R.setAnimationLoop(frame);
else frame(0);
