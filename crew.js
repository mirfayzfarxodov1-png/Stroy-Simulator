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
  cabView.visible = !!(cab && !vr.active && !chaseView && a && a === s.car);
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
  cab.nodes.RPM.rotation.z = 1.85 - 3.45 * ratio - 0.054 * Math.sin(26 * t);
  cabView.position.y =
    -0.264 + (a.heave || 0) * 0.4 + ratio * 0.0025 * Math.sin(t * 19);
  for (let i = 0; i < 2; i++) {
    const arm = hand.children[i],
      sign = i ? 1 : -1;
    arm.position.set(
      sign * 0.217 * Math.cos(turn),
      -0.369 + sign * 0.186 * Math.sin(turn),
      -0.422,
    );
    arm.rotation.set(-0.75, sign * 0.59, turn + 0.065 * sign, "ZXY");
    const glove = importedModels.get(arm);
    if (glove) glove.mixer.setTime(0.394);
  }
}
