// All vertices in each foreman primitive have one shared bone with weight 1.
// Attach once in bone-local space so Canvas and WebGL share the same animated rig.
const gait = new Map(),
  cabView = group(cam, 0, -0.264, -0.61),
  terminalView = group(game, -2, 1.03, -4.07);
terminalView.rotation.y = register.rotation.y = Math.PI;
cabView.visible = false;
const speedPanel = label(
  cabView,
  "0 km/h",
  0.42,
  -0.035,
  -0.006,
  0.174,
  0.079,
  "#101e26",
  "#ecf7ee",
);
box(cabView, 0x24292c, 0, -0.26, -0.135, 1.91, 0.275, 0.102);
function prepareRig(scene, animations) {
  const crew = scene.getObjectByName("Crew");
  for (const part of crew.children.slice()) {
    const idx = part.geometry.attributes.skinIndex.getX(0),
      bone = part.skeleton.bones[idx];
    const geo = part.geometry.clone();
    geo.deleteAttribute("skinIndex");
    geo.deleteAttribute("skinWeight");
    geo.applyMatrix4(part.skeleton.boneInverses[idx]);
    const mesh = new T.Mesh(geo, part.material);
    bone.add(mesh);
  }
  crew.removeFromParent();
  for (const track of animations.find((a) => a.name === "Walk").tracks)
    gait.set(track.name.split(".")[0], track.createInterpolant());
}
const gaitRotation = new T.Quaternion();
function articulate(o, n, t) {
  const slot = avatars.indexOf(o),
    q = slot < 0 ? null : s?.ps[slot],
    c = o === customer ? s?.customer || s?.departing : null;
  const amount = q?.seated || q?.height ? 0 : o.stride || 0;
  const phase = (q || c || o.walker ? (o.phase || 0) / 6.283 : t * 1.27) % 1;
  const freeHands =
    !q ||
    (!Sim.held(s, slot) &&
      !(q.pose > s.t) &&
      !(q.punch > s.t) &&
      !(s.t - q.started < 0.62));
  for (const side of ["L", "R"]) {
    const sign = side === "L" ? -1 : 1;
    n["Knee" + side].rotation.x = q?.seated ? 1.4 : 0.046;
    n["Boot" + side].rotation.x = 0;
    n["Wrist" + side].rotation.z = 0.05 * sign * Math.sin(t * 2.05);
    if (amount > 0.01) {
      for (const id of ["Leg", "Knee", "Boot", "Arm", "Elbow"]) {
        if ((id === "Arm" || id === "Elbow") && !freeHands) continue;
        const name = id + side;
        gaitRotation.fromArray(gait.get(name).evaluate(phase));
        n[name].quaternion.slerp(gaitRotation, amount);
      }
    }
    if (q?.seated)
      n["Elbow" + side].rotation.x = -0.71 + 0.095 * Math.sin(t * 13 + sign);
    if (o === guide && side === "L" && s?.ps[me]?.lessonEnd > s.t)
      n.ElbowL.rotation.x = -1.12 + 0.14 * Math.cos(t * 6);
    if (o === hero && side === "L")
      n.ElbowL.rotation.x = -0.55 + 0.19 * Math.sin(t * 5);
  }
  n.Torso.rotation.y = amount * 0.09 * Math.sin(phase * 6.283);
  n.Torso.rotation.x =
    0.012 * Math.sin(t * 2.2 + o.position.x) + amount * 0.056;
  n.Pelvis.position.y = 0.94 - 0.032 * amount * (1 - Math.cos(phase * 12.566));
  if (q?.height) {
    const tuck = Math.min(1, q.height * 1.4);
    n.LegL.rotation.x = -0.58 * tuck;
    n.LegR.rotation.x = -0.28 * tuck;
    n.KneeL.rotation.x = 0.94 * tuck;
    n.KneeR.rotation.x = 0.65 * tuck;
    n.ArmL.rotation.x = n.ArmR.rotation.x = -0.8 * tuck;
  }
  if (c && ["browse", "reach", "toTill", "leave"].includes(c.stage)) {
    n.ArmL.rotation.x = n.ArmR.rotation.x = -1.19;
    n.ElbowL.rotation.x = n.ElbowR.rotation.x = -0.36;
  }
  if (c?.stage === "reach") {
    const u = T.MathUtils.clamp((s.t - c.at) / 1.25, 0, 1);
    const reach = Math.sin(Math.PI * u) ** 2;
    const low = c.slot % 4 < 2;
    n.Torso.rotation.x += reach * (low ? 0.46 : 0.105);
    n.Pelvis.position.y -= reach * (low ? 0.17 : 0.02);
    n.ArmR.rotation.x -= reach * (low ? 0.23 : 0.87);
    n.ArmR.rotation.z = -0.29 * reach;
    n.ElbowR.rotation.x += reach * 0.24;
  }
  if (o === customer && c?.stage === "pay") {
    n.ArmL.rotation.x = -1.16;
    n.ElbowL.rotation.x = -0.51;
  }
}
function loadStation(key, scene) {
  if (key === "cab") {
    installModel(cabView, scene, key);
    for (const o of cabView.children) o.visible = true;
    return;
  }
  installModel(terminalView, scene, key);
  posFallback.visible = readerFallback.visible = false;
  register.position.set(-2, 1.323, -4.043);
  register.scale.set(0.625, 0.278, 1);
  laser.scale.set(0.32, 0.008, 0.02);
  laser.position.set(-2.724, 1.112, -4.08);
}
function updateStation(p, a, t, dt) {
  const pos = importedModels.get(terminalView),
    cab = importedModels.get(cabView);
  if (pos) {
    const print = !!a?.printed || s.customer?.stage === "pay";
    pos.nodes.Receipt.scale.y = T.MathUtils.damp(
      pos.nodes.Receipt.scale.y,
      print ? 1 : 0.035,
      8,
      dt,
    );
    laser.position.z = -4.086 + 0.136 * Math.sin(8 * t);
  }
  cabView.visible = !!(cab && !backing26 && !vr.active && !chaseView && a && a === s.car);
  if (!cabView.visible) return;
  car.visible = false;
  retitle(speedPanel, (a.kph || 0) + " km/h", "#101e26", "#ecf7ee");
  const steer = -(a.steer || 0) / 0.59;
  const turn = (cab.angle = T.MathUtils.damp(
    cab.angle || 0,
    -steer * 0.83,
    8,
    dt,
  ));
  cab.nodes.Steer.rotation.z = turn;
  const ratio = T.MathUtils.clamp((a.kph || 0) / 45, 0, 1);
  cab.nodes.Speed.rotation.z = 2.24 - ratio * 4.48;
  cab.nodes.RPM.rotation.z = 1.85 - 3.45 * T.MathUtils.clamp(((a.rpm||850)-850)/3500,0,1);
  cabView.position.y =
    -0.264 + (a.heave || 0) * 0.4 + ratio * 0.0025 * Math.sin(t * 19);
  for (let i = 0; i < 2; i++) {
    const arm = hand.children[i],
      sign = i ? 1 : -1;
    // Rotate the palm about the wheel centre, then solve for the wrist.
    const grip=new T.Vector3(sign*.174,.021,.012).applyQuaternion(cab.nodes.Steer.quaternion)
      .add(cab.nodes.Steer.position).add(cabView.position).sub(hand.position);
    arm.rotation.set(-1.04,-sign*.23,turn*.58+sign*.08,"ZXY");
    arm.position.copy(grip).sub(new T.Vector3(0,.122,-.036).applyQuaternion(arm.quaternion));
    const glove = importedModels.get(arm);
    if (glove) glove.mixer.setTime(0.394);
  }
}

// Keep dashboard and hands in the vehicle frame when the driver looks around.
const cabinPivot25=group(cam), trim25=group(cabView);
cabinPivot25.add(cabView,hand);
const panelInk25=0x0b1920, led25=0x4df5ce;
const status25=label(trim25,"AI-95",.375,.054,.014,.245,.048,"#11252c","#85ffe4");
const cluster25=label(trim25,"D",0,.082,.012,.078,.033);
for (const side of [-1,1]){
  box(trim25,0x945935,side*.39,-.072,-.014,.435,.018,.025,soft);
  box(trim25,led25,side*.39,-.059,-.008,.435,.004,.016);
  const vent=group(trim25,side*.232,.008,-.006);
  box(vent,panelInk25,0,0,0,.091,.116,.025,soft);
  for(let i=-2;i<=2;i++)box(vent,0x627984,0,i*.017,.016,.078,.006,.012);
  const door=group(trim25,side*.72,-.076,.51);
  door.rotation.y=-side*Math.PI/2;
  box(door,0x1a2932,0,-.09,0,1.5,.51,.09,soft);
  box(door,0x83442b,0,.046,.052,1.36,.093,.048,soft);
  box(door,led25,0,.1,.051,1.37,.007,.013);
  box(door,0xbacbd0,.15,.021,.09,.19,.031,.024,soft);
  box(door,panelInk25,-.46,.43,0,.1,.93,.085,soft);
}
box(trim25,panelInk25,0,.59,-.1,1.74,.095,.43,soft);
box(trim25,panelInk25,0,.485,-.058,.021,.136,.03);
box(trim25,0x172130,0,.486,-.053,.278,.085,.047,soft);
box(trim25,0x557680,0,.486,-.027,.262,.067,.011,soft);
box(trim25,0x111a20,-.41,.003,-.008,.233,.115,.036,soft);
const screen25=label(trim25,"068",-.369,.003,.013,.172,.064);
const nav25=label(trim25,"068",0,.486,-.019,.254,.061);
const crack25=group(trim25,.288,.204,-.095);
for(let j=0;j<8;j++){
  const spoke=group(crack25);
  spoke.rotation.z=j*.785;
  const len=.034+.013*(j%4);
  box(spoke,0xe2f8fc,0,len/2,0,.0022,len,.002);
  const tip=group(spoke,0,len,0);
  tip.rotation.z=.6*Math.cos(j*4);
  box(tip,0xb3c7d1,0,.017,0,.0017,.035,.002);
}
// Backlit tachometer, low-fuel lamp and stitched instrument surround.
const dash34=group(trim25,-.369,-.044,.016);
box(dash34,0x0d1821,0,0,0,.184,.014,.004);
const rpm34=box(dash34,0x47d7ca,0,0,.003,.17,.006,.003);
rpm34.material=new T.MeshBasicMaterial({color:0x47d7ca});
const reserve34=box(trim25,0xffa338,.235,.073,.026,.019,.009,.005);
reserve34.material=new T.MeshBasicMaterial({color:0xffa338});
function cabin25(a){
  cabinPivot25.rotation.set(0,0,0);
  if(!cabView.visible)return;
  const rev=Math.min(1,(a.rpm||850)/6500);
  rpm34.scale.x=.17*rev;rpm34.position.x=.085*(rev-1);
  rpm34.material.color.setHex(rev>.81?0xff6344:0x47d7ca);
  reserve34.visible=a.fuel<20 && Math.sin(s.t*5)>0;
  loadFootwell26();
  cabinPivot25.rotation.set(-pitch,-glance25,0,"XYZ");
  const delivery29=s.service33 && !s.service33.done?144:s.rinse32 && !s.rinse32.end?(s.rinse32.washed?263:234):s.help31 && !s.help31.end?(s.help31.fixed?200:130):s.run29 && !s.run29.end?200:s.run28 && !s.run28.end?328:0;
  const destination=delivery29 || (a.parcel25?Sim.runs25[a.parcel25.id].z:Sim.pit34(a.z));
  const range=Math.round(Math.abs(a.z-destination));
  const target38=Sim.areas36[s.city36?.target];
  if(s.garage38&&Math.abs(a.z-209)<18)retitle(nav25,"GARAJ  "+Math.round(Math.hypot(a.x+11.8,a.z-209))+" m");
  else if(target38&&!a.parcel25)retitle(nav25,target38.name.split(" ")[0]+"  "+itinerary37(a,target38).metres+" m");
  else retitle(nav25,(a.parcel25?.id===4?"SUV":a.parcel25?.id===5?"NUR":delivery29===144?"SERVIS":delivery29===234?"YUVISH":delivery29===263?"MIS":delivery29===130?"YORDAM":delivery29===200?"ZAVOD":delivery29 || a.parcel25?"YUK":"BEKAT")+"  "+range+" m","#0c222e","#81fadd");
  retitle(status25,"AI-95   "+Math.ceil(a.fuel??100)+"%","#0b2228","#83ffda");
  retitle(cluster25,String(a.gear||"N"),"#07181f","#ffb054");
  retitle(screen25,a.damage?"SVC  "+a.damage+"%":a.sedan29?"ORZU S":a.van28?"ZARAFSHON":"ATLAS   4×4","#081e28",a.damage?"#ffac55":"#73fce4");
  crack25.visible=a.damage>=16;
  crack25.scale.setScalar(.55+(a.damage||0)*.015);
}

// A closed inner shell also covers the seam while the Blender asset loads.
const shell26=group(cabView);
box(shell26,0x111923,0,-.481,-.19,2.06,.68,.16);
box(shell26,0x111923,0,-.764,.33,2.08,.126,1.92);
for(const d of [-1,1])box(shell26,0x142027,d*.83,-.49,.39,.18,.66,1.86);
let floorLoad26;
function loadFootwell26(){
  if(floorLoad26)return;
  floorLoad26=glbLoader.loadAsync("models/footwell26.glb").then(({scene})=>{
    scene.userData.blenderRoot=true;
    scene.userData.floor26=true;
    scene.traverse(o=>{
      if(!o.isMesh)return;
      o.userData.fromBlender=true;
      for(const key of ["position","normal"]){
        const attr=o.geometry.attributes[key];
        if(attr.isInterleavedBufferAttribute)o.geometry.setAttribute(key,attr.clone());
      }
    });
    cabView.add(scene);
    if(!R.isWebGLRenderer)shell26.visible=false;
  }).catch(()=>console.warn("Atlas footwell unavailable, using closed shell"));
}
