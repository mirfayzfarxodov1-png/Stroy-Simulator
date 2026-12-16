// Cart coordinates in metres, relative to its axle centre.
const rails = group(cart);
for (const end of [1, -1]) {
  const z = end > 0 ? 1.78 : -1.19;
  for (const sign of [-1, 1]) {
    box(rails, 0x43494a, 0.51 * sign, 0.9, z, 0.046, 0.34, 0.046, cyl);
    if (end < 0) box(rails, 0x404546, 0.51 * sign, 0.75, -1.1, 0.05, 0.05, 0.3);
    box(
      rails,
      0x141c20,
      sign * 0.31,
      1.06,
      z,
      0.084,
      0.26,
      0.084,
      cyl,
    ).rotation.z = Math.PI / 2;
    for (const edge of [-1, 1])
      box(
        rails,
        0xb89556,
        sign * 0.31 + edge * 0.13,
        1.06,
        z,
        0.09,
        0.014,
        0.09,
        cyl,
      ).rotation.z = Math.PI / 2;
  }
  box(rails, 0x879598, 0, 1.06, z, 0.055, 1.09, 0.055, cyl).rotation.z =
    Math.PI / 2;
}
batch(rails);
function lockCartHands(a) {
  const rear = a.team[0] === me;
  const side = rear ? 1 : -1;
  const frame = importedModels.get(cart)?.model;
  if (frame) {
    rails.position.copy(frame.position);
    rails.quaternion.copy(frame.quaternion);
  }
  // Anchor both wrists to the bar after camera bob, glove mixer and suspension.
  const anchor = rails.localToWorld(
    new T.Vector3(0, 1.06, rear ? 1.78 : -1.19),
  );
  const facing = cart.rotation.y + (rear ? 0 : Math.PI);
  cam.position.set(
    anchor.x + Math.sin(facing) * 0.59,
    1.62 + 0.013 * Math.sin(avatars[me].phase * 2),
    anchor.z + Math.cos(facing) * 0.59,
  );
  cam.rotation.set(
    -0.36 + T.MathUtils.clamp(pitch, -0.51, 0.19),
    facing,
    0,
    "YXZ",
  );
  cam.updateMatrixWorld(true);
  for (let i = 0; i < 2; i++) {
    const arm = hand.children[i],
      sign = i ? 1 : -1,
      rig = importedModels.get(arm);
    const grip = rails.localToWorld(
      new T.Vector3(sign * side * 0.31, 1.06, rear ? 1.78 : -1.19),
    );
    arm.rotation.set(-1.34, sign * 0.06, sign * 0.035, "YXZ");
    const offset = new T.Vector3(0, 0.122, -0.036).applyQuaternion(
      arm.quaternion,
    );
    arm.position.copy(hand.worldToLocal(grip)).sub(offset);
    if (rig) {
      rig.grip = 0.96;
      rig.mixer.setTime(0.44);
      rig.nodes.Thumb1.rotation.y = -0.94;
      rig.nodes.Thumb1.rotation.z = 0.29;
    }
  }
}
function cartPractice() {
  start(1);
  introUntil = 0;
  s.trial = { index: 0 };
  Object.assign(s.cart, { x: 0, z: 14, yaw: 0 });
  Object.assign(s.ps[0], { x: 0, z: 16.29, face: Math.PI });
  chaseView = false;
  act("ride");
  s.ps[0].msg = "WASD • Arava   /   C • Kamera   /   Q • Qo‘yish";
  s.ps[0].until = 5;
}
function makeVortex(root, height) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  const noise = StroyTerrain.createNoise2D();
  const pixels = g.createImageData(128, 128);
  for (let j = 0; j < 128; j++)
    for (let i = 0; i < 128; i++) {
      const x = (i - 64) / 64,
        y = (j - 64) / 64;
      const v =
        noise(3 * x, 3 * y) * 0.6 +
        noise(8 * x, 8 * y) * 0.28 +
        noise(22 * x, 22 * y) * 0.12;
      const a = Math.max(0, 1 - Math.hypot(x, y));
      const k = 111 + v * 51 - 24 * y;
      pixels.data.set(
        [
          k,
          k + 6,
          k + 15,
          Math.min(210, Math.max(0, a * (0.73 + v * 0.74) * 245)),
        ],
        (j * 128 + i) * 4,
      );
    }
  g.putImageData(pixels, 0, 0);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const quad = new T.PlaneGeometry(1, 1);
  const wisps = Array.from({ length: R.isWebGLRenderer ? 105 : 57 }, () =>
    obj(root, new T.Mesh(quad, mat), 0, 0, 0),
  );
  return (time) => {
    if (!root.visible) return;
    wisps.forEach((p, i) => {
      const h = (i / wisps.length + time * 0.14) % 1,
        r = 0.16 + 2.1 * h * h + 0.08 * Math.sin(i * 2.2);
      const turn = i * 2.4 + time * 4.7 - 3 * h;
      const size = (0.94 + r * 1.54) * Math.min(1, h * 24 + 0.31, (1 - h) * 13);
      p.position.set(
        Math.cos(turn) * r + 0.55 * h * Math.sin(time * 1.7 + 3 * h),
        h * height,
        Math.sin(turn) * r,
      );
      p.quaternion.copy(cam.quaternion);
      p.rotateZ(turn * 0.55);
      p.scale.set(size * 1.3, size, 1);
    });
  };
}
const updateStorm = makeVortex(storm, 7.6);
// Image to 3D: sample the asphalt displacement image with THREE.Terrain.
if (R.isWebGLRenderer) {
  const height = new Image();
  const fittedRoad = new Promise((resolve) => {
    height.onerror = () => resolve();
    height.onload = () => {
      const nx = 32,
        ny = 42;
      const values = new Float32Array((nx + 1) * (ny + 1));
      TerrainNS.fromHeightmap(
        values,
        { xSegments: nx, ySegments: ny, minHeight: -0.045, maxHeight: 0.045 },
        height,
      );
      const geo = new T.PlaneGeometry(1, 1, nx, ny);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const edge =
          i % (nx + 1) === 0 ||
          i % (nx + 1) === nx ||
          i < nx + 1 ||
          i >= ny * (nx + 1);
        pos.setY(i, 0.5 + (edge ? 0 : values[i]));
      }
      geo.computeVertexNormals();
      for (const part of road.children)
        if (part.material === mats.get(0x495467)) {
          part.geometry = geo;
          part.boundingSphere = null;
        }
      resolve();
    };
  });
  assetTasks.push(fittedRoad);
  height.src = "textures/height.webp";
  const grove = new T.Group();
  grove.userData.staticTrees = true;
  const orchards = new T.Group();
  orchards.userData.staticTrees = true;
  town.add(orchards);
  for (let z = 10; z < 785; z += 9)
    for (const side of [-1, 1]) {
      if(side<0&&Math.abs(z-209)<6)continue;
      treeSites.push([side * (18 + 4 * Math.sin(z * 5)), z]);
      if (z % 2) treeSites.push([side * (25 + 3 * Math.cos(z)), z + 3.2]);
    }
  plantBackground(orchards, treeSites);
  game.add(grove);
  assetTasks.push(
    Promise.all([
      glbLoader.loadAsync("models/ash.glb"),
      new T.TextureLoader().loadAsync("textures/ash.webp"),
    ])
      .then(([file, map]) => {
        map.colorSpace = T.SRGBColorSpace;
        map.flipY = false;
        const tree = file.scene,
          leaves = tree.getObjectByName("Leaves");
        leaves.material = new T.MeshLambertMaterial({
          map,
          color: 0xbace88,
          side: T.DoubleSide,
          alphaTest: 0.44,
        });
        const locations = [
          [-6, -2],
          [6, -2],
          [-8, 4],
          [8, 4],
          [-7, -10],
          [7, -10],
        ];
        // Repeat the imported ash along the outer walks, clear of crossings.
        for (const d of [-1,1]) for (const z of Sim.crossings36)
          for(const x of [14,26,39,48]) for(const k of [-1,1])
            locations.push([x*d,z+10*k]);
        for (const part of road.children) {
          if (part.material === mats.get(0x386249)) {
            const matrix = new T.Matrix4();
            for (let j = 0; j < part.count; j++) {
              part.getMatrixAt(j, matrix);
              locations.push([matrix.elements[12], matrix.elements[14]]);
            }
          }
          if ([0x386249, 0x819056].some((k) => part.material === mats.get(k)))
            part.visible = false;
        }
        const batches = new Map();
        for (const [x, z] of locations) {
          const key = Math.floor(z / 22);
          if (!batches.has(key)) batches.set(key, []);
          batches.get(key).push([x, z]);
        }
        for (const list of batches.values())
          tree.traverse((mesh) => {
            if (!mesh.isMesh) return;
            const set = new T.InstancedMesh(
              mesh.geometry,
              mesh.material,
              list.length,
            );
            list.forEach(([x, z], j) => {
              const m = new T.Matrix4().makeRotationY(z * 2.18 + x);
              const h = 0.126 + 0.024 * Math.sin(x * 7 + z);
              m.scale(new T.Vector3(h, h, h)).setPosition(x, -0.14, z);
              set.setMatrixAt(j, m);
            });
            set.castShadow = set.receiveShadow = true;
            const source = original23.get(mesh.geometry);
            if (source) registerTree23(set, source, list);
            grove.add(set);
          });
      })
      .catch(console.warn),
  );
}

// Canvas fallback uses the same asphalt, concrete and timber images.
const canvasSurfaces = new Map();
if (!R.isWebGLRenderer) {
  for (const [key, name] of [
    [0x495467, "asphalt_02"],
    [0xcac6b9, "concrete_floor_02"],
    [0xc3b7a6, "concrete_floor_02"],
    [wood, "wood_table_001"],
  ]) {
    const img = new Image();
    img.onload = () => canvasSurfaces.set(mats.get(key), img);
    img.src = "textures/" + name + "-Diffuse.webp";
  }
}
// Bake the tinted diffuse layer once per surface. Transform the pattern
// directly onto the face, avoiding a full-screen clip and a second fill.
const surfacePatterns = new WeakMap();
function detailFace(ctx, mat, xy) {
  const img = canvasSurfaces.get(mat);
  if (
    !img ||
    xy.length !== 4 ||
    typeof CanvasPattern.prototype.setTransform !== "function"
  )
    return false;
  const [a, b, , d] = xy;
  const u = b[0] - a[0],
    v = b[1] - a[1],
    w = d[0] - a[0],
    h = d[1] - a[1];
  if (Math.abs(u * h - v * w) < 900) return false;
  let pattern = surfacePatterns.get(mat);
  if (!pattern) {
    const tile = document.createElement("canvas");
    tile.width = img.width;
    tile.height = img.height;
    const pen = tile.getContext("2d", { alpha: false });
    pen.fillStyle = mat.color.getStyle();
    pen.fillRect(0, 0, img.width, img.height);
    pen.globalAlpha = mat === mats.get(wood) ? 0.38 : 0.55;
    pen.drawImage(img, 0, 0);
    pattern = ctx.createPattern(tile, "repeat");
    surfacePatterns.set(mat, pattern);
  }
  const along=mat===mats.get(0x495467)?Math.min(4,1200/Math.max(1,Math.hypot(w,h))):1;
  pattern.setTransform(
    new DOMMatrix([
      u / img.width,
      v / img.width,
      w * along / img.height,
      h * along / img.height,
      a[0],
      a[1],
    ]),
  );
  ctx.fillStyle = pattern;
  return true;
}

// Only the next training gate is shown. Pass through its centre with the cart.
const trainingGate = group(game);
trainingGate.visible = false;
for (const sign of [-1, 1]) {
  const post = group(trainingGate, sign * 1.62, 0, 0);
  box(post, 0x293237, 0, 0.047, 0, 0.42, 0.094, 0.42, cyl);
  box(post, 0xf47324, 0, 0.47, 0, 0.135, 0.85, 0.135, cyl);
  for (const y of [0.53, 0.73])
    box(post, 0xfffbe5, 0, y, 0, 0.14, 0.095, 0.14, cyl);
  box(post, 0x11b79c, 0, 0.925, 0, 0.15, 0.08, 0.15, cyl);
}
for (let i = -3; i <= 3; i++)
  box(trainingGate, 0xffcc59, i * 0.398, 0.028, 0, 0.3, 0.018, 0.14);
const gateLabels = Sim.course.map((point, i) =>
  label(
    trainingGate,
    i + 1 + " / 3",
    0,
    1.95,
    0,
    1.18,
    0.36,
    "#103235",
    "#7affe3",
  ),
);
function showCourse() {
  if (s?.lessonTow && !s.lessonTow.done) {
    trainingGate.visible = true;
    trainingGate.position.set(0, 0, 13);
    gateLabels.forEach((l) => (l.visible = false));
    return;
  }
  const index = s?.trial?.index,
    mark = Sim.course[index];
  trainingGate.visible = !!mark;
  if (!mark) return;
  trainingGate.position.set(mark.x, 0, mark.z);
  gateLabels.forEach((o, i) => {
    o.visible = i === index;
  });
  gateLabels[index].quaternion.copy(cam.quaternion);
}

// A crown is several intersecting sprays of twigs and leaves at different
// heights around a tapered 3D trunk. All trees share a single cutout texture.
function plantBackground(parent, sites) {
  let seed = 783;
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 512;
  const pen = sheet.getContext("2d");
  pen.lineCap = "round";
  const leafPaint = [
    "#44652e",
    "#607d32",
    "#6e963b",
    "#93ae46",
    "#a9bd5b",
    "#c1ce66",
  ];
  function sprig(x, y, angle, l, depth) {
    const u = x + Math.sin(angle) * l,
      v = y - Math.cos(angle) * l;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(u, v);
    pen.strokeStyle = depth > 2 ? "#58472d" : "#52632a";
    pen.lineWidth = 0.53 + depth * depth * 0.43;
    pen.stroke();
    if (depth < 3) {
      for (let i = 0; i < 17; i++) {
        const a = rnd() * 6.28,
          d = rnd() * (depth ? 38 : 29);
        const xx = u + d * Math.cos(a),
          yy = v + d * 0.76 * Math.sin(a);
        pen.beginPath();
        pen.ellipse(xx, yy, 5 + rnd() * 7, 2.5 + rnd() * 3, a + 0.13, 0, 6.284);
        pen.fillStyle =
          leafPaint[
            Math.max(0, Math.min(5, Math.floor(rnd() * 3 + 3 - yy / 116)))
          ];
        pen.fill();
      }
    }
    if (depth === 0) return;
    for (let i = -1; i <= 1; i++)
      sprig(
        u,
        v,
        angle * 0.78 + i * (0.53 + rnd() * 0.53),
        l * (0.67 + rnd() * 0.13),
        depth - 1,
      );
  }
  sprig(256, 506, 0, 113, 5);
  const tex = new T.CanvasTexture(sheet);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const foliage = new T.MeshLambertMaterial({
    map: tex,
    alphaTest: 0.28,
    side: T.DoubleSide,
    vertexColors: true,
  });
  const bark = new T.MeshLambertMaterial({
    color: 0x735139,
    vertexColors: true,
  });
  function bundle(list) {
    const pos = [],
      norm = [],
      uv = [],
      rgb = [],
      ix = [];
    for (const [part, tint] of list) {
      const { position: p, normal: n, uv: tex } = part.attributes,
        offset = pos.length / 3;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        norm.push(n.getX(i), n.getY(i), n.getZ(i));
        uv.push(tex.getX(i), tex.getY(i));
        rgb.push(tint.r, tint.g, tint.b);
      }
      for (const i of part.index.array) ix.push(i + offset);
    }
    const geo = new T.BufferGeometry();
    for (const [name, arr] of [
      ["position", pos],
      ["normal", norm],
      ["uv", uv],
      ["color", rgb],
    ])
      geo.setAttribute(
        name,
        new T.Float32BufferAttribute(arr, name === "uv" ? 2 : 3),
      );
    geo.setIndex(ix);
    return geo;
  }
  const twigs = [],
    fans = [];
  function limb(a, b, r1, r2) {
    const dir = b.clone().sub(a);
    const g = new T.CylinderGeometry(r2, r1, dir.length(), 7, 1, true);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.normalize(),
      ),
    );
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    twigs.push([g, new T.Color().setScalar(0.65 + rnd() * 0.33)]);
  }
  limb(
    new T.Vector3(0, -0.15, 0),
    new T.Vector3(0.07, 3.4, 0.01),
    0.165,
    0.045,
  );
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.4,
      u = Math.sin(angle),
      v = Math.cos(angle);
    const start = new T.Vector3(0.025, 1.15 + i * 0.192, 0);
    const end = new T.Vector3(
      u * (0.45 + rnd() * 0.32),
      start.y + 0.5 + rnd() * 0.32,
      v * (0.45 + rnd() * 0.26),
    );
    limb(start, end, 0.072, 0.022);
    const g = new T.PlaneGeometry(2.7, 2.2, 2, 2);
    for (let j = 0; j < 9; j++)
      g.attributes.position.setZ(j, j % 3 === 1 ? 0.17 : -0.14);
    g.translate(0, 1.04, 0);
    g.rotateX(0.51 + rnd() * 0.39 - i * 0.035);
    g.rotateY(angle);
    g.translate(end.x, end.y - 0.12, end.z);
    g.computeVertexNormals();
    fans.push([g, new T.Color().setScalar(0.58 + i * 0.046)]);
  }
  const strips = new Map();
  for (const site of sites) {
    const key = Math.floor(site[1] / 40);
    if (!strips.has(key)) strips.set(key, []);
    strips.get(key).push(site);
  }
  const woodGeo = bundle(twigs),
    leafGeo = bundle(fans);
  for (const list of strips.values()) {
    const trunk = new T.InstancedMesh(woodGeo, bark, list.length),
      crown = new T.InstancedMesh(leafGeo, foliage, list.length);
    for (const mesh of [trunk, crown]) {
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    }
    list.forEach(([x, z], i) => {
      const w = 0.8 + rnd() * 0.44;
      const matrix = new T.Matrix4()
        .makeRotationY(6.28 * rnd())
        .scale(new T.Vector3(w, 0.83 + rnd() * 0.52, w))
        .setPosition(x, -0.1, z + (rnd() - 0.5) * 1.75);
      trunk.setMatrixAt(i, matrix);
      crown.setMatrixAt(i, matrix);
    });
  }
}
