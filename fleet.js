// Blender GLBs share their geometry between the street, title screen and previews.
const importedModels = new Map();
let chaseView = false;
function installModel(parent, src, key, tint) {
  const model = src.clone(true);
  model.userData.blenderRoot = true;
  const nodes = {};
  const old = parent.children.slice();
  model.traverse((o) => {
    nodes[o.name] = o;
    if (!o.isMesh) return;
    o.userData.fromBlender = true;
    o.castShadow = o.receiveShadow = true;
    if (tint && tint[o.material.name]) {
      o.material = o.material.clone();
      o.material.color.setHex(tint[o.material.name]);
    }
  });
  if (key === "salim") {
    parent.body.visible = false;
    parent.body = model;
    parent.limbs[1] = nodes.ArmL;
    parent.limbs[3] = nodes.ArmR;
  } else {
    // Keep the existing contact shadow and removable freight.
    for (const o of old)
      if (o.isMesh && o.material !== shadow) o.visible = false;
  }
  parent.add(model);
  importedModels.set(parent, {
    model,
    nodes,
    key,
    wheels: model.children.filter((o) => o.name.startsWith("Wheel")),
  });
}
const modelFiles = ["salim", "arava", "moto", "pikap"];
const glbLoader = new GLTFLibrary();
const loadedModels = new Map();
const assetTasks = modelFiles.map(async (key) => {
  try {
    const { scene } = await glbLoader.loadAsync("models/" + key + ".glb");
    loadedModels.set(key, scene);
    if (key === "salim") {
      installModel(guide, scene, key);
      installModel(hero, scene, key, { teal: 0x145fbb, mint: 0x3f9cff });
      installModel(friend, scene, key, { gold: 0xee392b, lemon: 0xff6149 });
    } else if (key === "arava") {
      installModel(cart, scene, key);
      installModel(trolley, scene, key);
    } else installModel(key === "moto" ? bike : car, scene, key);
  } catch (err) {
    console.warn(key + " GLB", err);
  }
});
function animateFleet(t) {
  for (const [parent, state] of importedModels) {
    if (!parent.visible || !parent.parent.visible) continue;
    if (state.key === "salim") {
      state.nodes.Head.rotation.y =
        0.1 * Math.sin(1.86 * t + parent.position.x);
      state.nodes.Head.rotation.x = 0.046 * Math.cos(2.2 * t);
      if (parent === guide)
        state.nodes.ArmL.rotation.z =
          s.ps[me]?.lessonEnd > s.t
            ? -1.8 + 0.36 * Math.cos(t * 7)
            : -0.16 + 0.08 * Math.sin(t * 2);
    } else {
      const prev = (state.prev ??= parent.position.clone());
      const delta = Math.min(0.5, parent.position.distanceTo(prev));
      const dir = Math.sign(
        (parent.position.x - prev.x) * Math.sin(parent.rotation.y) +
          (parent.position.z - prev.z) * Math.cos(parent.rotation.y),
      );
      for (const w of state.wheels)
        w.rotation.x +=
          (delta * (dir || 1)) / (state.key === "arava" ? 0.306 : 0.41);
      prev.copy(parent.position);
    }
  }
}
function vehicleCamera(a) {
  const active = a && (a === s.cart || a.model);
  $("cameraMode").hidden = !active;
  if (!active) return;
  $("cameraMode").textContent = chaseView ? "Ichkaridan" : "Orqadan";
  if (!chaseView) return;
  const span = s.tow && s.tow === a.model ? 7.6 : 5.2;
  hand.visible = false;
  cam.position.set(
    a.x + span * Math.sin(yaw),
    3.3 - Math.sin(pitch) * 1.35,
    a.z + span * Math.cos(yaw),
  );
  cam.lookAt(a.x, 0.78, a.z);
  cam.updateMatrixWorld();
}
// Low-end Canvas mode rasterises the imported triangles into a small depth buffer.
const spriteCache = new WeakMap();
function paintModel(root, camera, W, H, f, drawList, ctx) {
  const m = new T.Matrix4().multiplyMatrices(
    camera.matrixWorldInverse,
    root.matrixWorld,
  );
  const depth = -m.elements[14];
  if (depth < 0.18 || depth > 36) return;
  const cx = W / 2 + (f * m.elements[12]) / depth;
  const cy = H / 2 - (f * m.elements[13]) / depth;
  const radius = (f * 3) / Math.max(0.25, depth - 2);
  if (cx + radius < 0 || cx - radius > W || cy + radius < 0 || cy - radius > H)
    return;
  const x0 = Math.max(0, Math.floor(cx - radius)),
    y0 = Math.max(0, Math.floor(cy - radius)),
    x1 = Math.min(W, Math.ceil(cx + radius)),
    y1 = Math.min(H, Math.ceil(cy + radius));
  const scale = Math.min(1, 580 / Math.max(1, x1 - x0, y1 - y0));
  const w = Math.ceil((x1 - x0) * scale),
    h = Math.ceil((y1 - y0) * scale);
  if (w < 1 || h < 1) return;
  let data = spriteCache.get(root);
  if (!data) {
    let canvas = document.createElement("canvas");
    canvas.width = canvas.height = 584;
    let pen = canvas.getContext("2d");
    data = {
      canvas,
      pen,
      frame: pen.createImageData(584, 584),
      z: new Float32Array(584 * 584),
    };
    spriteCache.set(root, data);
  }
  const { canvas, pen, frame, z } = data;
  const pix = frame.data;
  pix.fill(0, 0, h * 584 * 4);
  z.fill(0, 0, h * 584);
  const norm = new T.Vector3(),
    sunDir = new T.Vector3(-0.5, 0.8, 0.45).normalize();
  root.traverseVisible((mesh) => {
    if (!mesh.isMesh) return;
    const g = mesh.geometry,
      idx = g.index.array,
      P = g.attributes.position.array,
      N = g.attributes.normal.array;
    const V = (g.userData.projected ??= new Float32Array(P.length));
    const q = m.multiplyMatrices(
      camera.matrixWorldInverse,
      mesh.matrixWorld,
    ).elements;
    for (let j = 0; j < P.length; j += 3) {
      const x = P[j],
        y = P[j + 1],
        zz = P[j + 2],
        d = -(x * q[2] + y * q[6] + zz * q[10] + q[14]);
      V[j + 2] = d > 0.09 ? 1 / d : 0;
      V[j] =
        (W / 2 - x0 + (f * (x * q[0] + y * q[4] + zz * q[8] + q[12])) / d) *
        scale;
      V[j + 1] =
        (H / 2 - y0 - (f * (x * q[1] + y * q[5] + zz * q[9] + q[13])) / d) *
        scale;
    }
    const c = mesh.material.color.clone().convertLinearToSRGB();
    for (let i = 0; i < idx.length; i += 3) {
      let a = idx[i] * 3,
        b = idx[i + 1] * 3,
        l = idx[i + 2] * 3;
      if (!V[a + 2] || !V[b + 2] || !V[l + 2]) continue;
      const ax = V[a],
        ay = V[a + 1],
        bx = V[b],
        by = V[b + 1],
        cx = V[l],
        cy = V[l + 1];
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (area >= -0.0001) continue;
      const lo = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        hi = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
      const start = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
        stop = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
      if (hi < lo || stop < start) continue;
      norm
        .set(
          N[a] + N[b] + N[l],
          N[a + 1] + N[b + 1] + N[l + 1],
          N[a + 2] + N[b + 2] + N[l + 2],
        )
        .transformDirection(mesh.matrixWorld);
      const light = (0.81 + 0.28 * sunDir.dot(norm)) * 255;
      const red = c.r * light,
        green = c.g * light,
        blue = c.b * light;
      for (let y = start; y <= stop; y++)
        for (let x = lo; x <= hi; x++) {
          const u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / area;
          const v = ((y - ay) * (bx - ax) - (x - ax) * (by - ay)) / area;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const ix = y * 584 + x,
            d = V[a + 2] * (1 - u - v) + V[b + 2] * u + V[l + 2] * v;
          if (z[ix] >= d) continue;
          z[ix] = d;
          let k = ix * 4;
          pix[k] = red;
          pix[k + 1] = green;
          pix[k + 2] = blue;
          pix[k + 3] = 255;
        }
    }
  });
  pen.putImageData(frame, 0, 0, 0, 0, w, h);
  drawList.push([
    depth,
    () => ctx.drawImage(canvas, 0, 0, w, h, x0, y0, w / scale, h / scale),
  ]);
}
