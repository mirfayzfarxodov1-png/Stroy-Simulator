// Blender GLBs share their geometry between the street, title screen and previews.
const importedModels = new Map();
const rim38=new T.MeshStandardMaterial({color:0xe0ae66,roughness:.34,metalness:.55});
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
    // The software renderer indexes tightly packed XYZ triples.
    for (const name of ["position", "normal"]) {
      const attr = o.geometry.attributes[name];
      if (attr.isInterleavedBufferAttribute)
        o.geometry.setAttribute(name, attr.clone());
    }
    o.castShadow = o.receiveShadow = true;
    if (tint && tint[o.material.name]) {
      o.material = o.material.clone();
      o.material.color.setHex(tint[o.material.name]);
    }
  });
  if (key === "foreman") {
    parent.lowDetail = parent.body;
    parent.body.visible = false;
    parent.body = model;
    parent.limbs[0] = nodes.LegL;
    parent.limbs[2] = nodes.LegR;
    parent.limbs[1] = nodes.ArmL;
    parent.limbs[3] = nodes.ArmR;
  } else if (key === "glove") {
    for (const o of old) if (o.isMesh) o.visible = false;
    model.userData.glove = true;
    model.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
  } else {
    // Keep the existing contact shadow and removable freight.
    for (const o of old)
      if (o.isMesh && o.material !== shadow) o.visible = false;
  }
  if (key === "moto") splitSteering(model, nodes);
  // One asymmetric valve and rim insert per side remain readable when
  // regular spokes alias. Both inherit the physical hub transform.
  for(const w of model.children.filter(o=>/^Wheel[0-9]/.test(o.name))){
    const r=w.position.y,sign=Math.sign(w.position.x);
    const bounds=new T.Box3().setFromObject(w);
    const edge=sign<0?w.position.x-bounds.min.x:bounds.max.x-w.position.x;
    for(const d of sign?[sign]:[-1,1]){
      const strip=box(w,0xf2b447,d*(edge+.002),r*.45,0,.008,r*.28,r*.075);
      strip.material=rim38;strip.userData.fromBlender=true;
    }
  }
  parent.add(model);
  importedModels.set(parent, {
    model,
    nodes,
    key,
    wheels: model.children.filter((o) => o.name.startsWith("Wheel")),
  });
}
const modelFiles = [
  "foreman",
  "arava",
  "moto",
  "pikap",
  "glove",
  "flowers",
  "fan",
  "terminal",
  "cab",
  "paint",
];
const glbLoader = new GLTFLibrary();
const loadedModels = new Map();
if (R.isWebGLRenderer) {
  const loadGLB23 = glbLoader.loadAsync.bind(glbLoader);
  glbLoader.loadAsync = async (url, progress) => {
    const file = await loadGLB23(url, progress);
    if (!url.endsWith("foreman.glb")) refineAsset23(file.scene);
    return file;
  };
}
const assetTasks = modelFiles.map(async (key) => {
  try {
    const standard = () => glbLoader.loadAsync("models/" + key + ".glb");
    const { scene, animations } = await (key === "pikap" && R.isWebGLRenderer
      ? glbLoader.loadAsync("models/atlas22.glb").catch(standard)
      : standard());
    if (key === "foreman") {
      prepareRig(scene, animations);
      if (R.isWebGLRenderer) refineAsset23(scene);
    }
    if (key === "glove") {
      const cloth = {
        denim: 0x192632,
        blue: 0x303d45,
        gold: 0xc08131,
        lemon: 0xdbc081,
        oak: 0x64422c,
        honey: 0x9d7452,
        pine: 0x936040,
        leather: 0x453328,
        hair: 0x352924,
      };
      scene.traverse((o) => {
        if (o.isMesh && cloth[o.material.name])
          o.material.color.setHex(cloth[o.material.name]);
      });
    }
    loadedModels.set(key, scene);
    if (key === "paint") {
      scene.userData.blenderRoot = true;
      scene.traverse((o) => {
        if (o.isMesh) {
          o.userData.fromBlender = true;
          o.castShadow = o.receiveShadow = true;
        }
      });
      return;
    }
    if (key === "cab" || key === "terminal") {
      loadStation(key, scene);
      return;
    }
    if (key === "fan" || key === "flowers") {
      installDecor(key, scene);
    } else if (key === "foreman") {
      installModel(guide, scene, key);
      for (const o of [...avatars, ...vendors, ...cops, customer]) {
        const i = vendors.indexOf(o);
        const tint =
          i < 0
            ? o.outfit
            : {
                ...o.outfit,
                denim: [0x314458, 0x58493d, 0x36483c][i % 3],
                skin: [0xb77953, 0xcb956e, 0x995c3e, 0xd19c7f][i % 4],
                hair: [0x291c15, 0x44362a, 0x706354][i % 3],
              };
        installModel(o, scene, key, tint);
        if (i >= 0)
          o.scale.set(1 + ((i % 3) - 1) * 0.09, 0.96 + (i % 4) * 0.035, 1);
      }
      vendors.forEach((v, i) => v.add(handsets[i].phone));
      installModel(hero, scene, key, { teal: 0xbb551f, mint: 0xe3dfca });
      installModel(friend, scene, key, {
        gold: 0xd6d9d4,
        lemon: 0xf1f1f0,
        teal: 0x406056,
      });
    } else if (key === "glove") {
      for (const arm of hand.children.slice(0, 2)) {
        installModel(arm, scene, key);
        const state = importedModels.get(arm);
        state.mixer = new T.AnimationMixer(state.model);
        state.mixer.clipAction(animations[0]).play();
        state.model.scale.set(
          arm === hand.children[0] ? -0.74 : 0.74,
          0.74,
          0.74,
        );
      }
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
    if (["glove", "fan", "flowers", "cab", "terminal"].includes(state.key))
      continue;
    if (state.key === "foreman") {
      if (vendors.includes(parent)) {
        const close = parent.position.distanceTo(cam.position) < 34;
        parent.lowDetail.visible = false;
        state.model.visible = close;
        if (!close) continue;
      }
      if (
        parent.parent === game &&
        (!s || parent.position.distanceTo(cam.position) > 36)
      )
        continue;
      state.nodes.Head.rotation.y =
        0.1 * Math.sin(1.86 * t + parent.position.x);
      state.nodes.Head.rotation.x = 0.046 * Math.cos(2.2 * t);
      if (parent === guide && s.ps[me]) {
        const p = s.ps[me];
        state.nodes.Head.rotation.x += Math.atan2(
          0.02,
          Math.max(0.5, Sim.dist(p, parent.position)),
        );
        state.nodes.ArmR.rotation.x = -0.21 + 0.09 * Math.cos(2 * t);
      }
      if (parent === guide)
        state.nodes.ArmL.rotation.z =
          s.ps[me]?.lessonEnd > s.t
            ? -1.8 + 0.36 * Math.cos(t * 7)
            : -0.16 + 0.08 * Math.sin(t * 2);
      if(parent===customer && s?.customer?.answerTime32!=null){
        const age=s.t-s.customer.answerTime32;
        if(age<1.25){
          const head=state.nodes.Head;
          const motion=Math.sin(age*13)*Math.sin(age*Math.PI/1.25);
          if(s.customer.reply32)head.rotation.x+=.24*motion;
          else head.rotation.y+=.37*motion;
        }
      }
      animateFace(parent, state.nodes, t);
      articulate(parent, state.nodes, t);
      if (s && parent.parent === game) districtPose(parent, state.nodes, t);
    } else {
      const prev = (state.prev ??= parent.position.clone());
      const delta = Math.min(0.5, parent.position.distanceTo(prev));
      const angle = parent.rotation.y;
      const turn = angle - (state.lastYaw ?? angle);
      state.lastYaw = angle;
      const arc = Math.atan2(Math.sin(turn), Math.cos(turn));
      const mid = angle - arc * 0.5;
      const forward =
        (parent.position.x - prev.x) * Math.sin(mid) +
        (parent.position.z - prev.z) * Math.cos(mid);
      const lateral =
        (parent.position.x - prev.x) * Math.cos(mid) -
        (parent.position.z - prev.z) * Math.sin(mid);
      const vehicle =
        s &&
        (parent === cart
          ? s.cart
          : parent === car
            ? s.car
            : parent === bike
              ? s.bike
              : null);
      for (const w of state.wheels) {
        const hub=w.userData.rest37??=w.position.clone();
        const movingCart=parent===cart;
        const caster=movingCart && (s.tow || vehicle?.team.length);
        const motion=Sim.hub38(hub,forward,lateral,arc,vehicle?.steer||0,
          Math.max(.1,2*Math.abs(hub.z)),caster,w.userData.caster);
        w.userData.caster=motion.angle;
        w.userData.spin=((w.userData.spin||0)+motion.step)%(2*Math.PI);
        w.rotation.set(w.userData.spin,motion.angle,0,"YXZ");
      }
      state.travel = (state.travel ?? 0) + delta;
      const rolling = Math.min(1, delta * 24);
      state.model.position.y = 0.013 * rolling * Math.sin(state.travel * 6.2);
      state.model.rotation.z = 0.012 * rolling * Math.sin(state.travel * 4.8);
      if (s && (parent === bike || parent === car)) {
        const steer = (parent === bike ? s.bike : s.car)?.steer || 0;
        if (parent === car && s.car) {
          const v = s.car;
          const lag=1-Math.exp(-18*Math.max(0,Math.min(.4,t-(state.springTime??t-.07))));
          state.springTime=t;
          const body=state.model;
          body.rotation.x=T.MathUtils.lerp(state.pitch37||0,v.pitch||0,lag);
          body.rotation.z=T.MathUtils.lerp(state.roll37||0,v.roll||0,lag);
          body.position.y=T.MathUtils.lerp(state.lift37||0,v.heave||0,lag);
          state.pitch37=body.rotation.x;state.roll37=body.rotation.z;state.lift37=body.position.y;
          truckKit.rotation.copy(body.rotation);
          truckKit.position.y=body.position.y;
          const inverse=(state.inverse37??=new T.Quaternion()).copy(body.quaternion).invert();
          for (const w of state.wheels) {
            // Anchor each hub to its authored rest pose, independent of body roll.
            const hub=w.userData.rest37??=w.position.clone();
            w.position.copy(hub).sub(body.position).applyQuaternion(inverse);
            w.quaternion.premultiply(inverse);
          }
        }
        if (parent === bike) {
          state.model.rotation.z = s.bike?.lean || 0;
          if (state.model.bar) state.model.bar.rotation.y = steer;
        }
      }
      prev.copy(parent.position);
    }
  }
}
let backing26=false, rearUntil26=0;
function vehicleCamera(a,dt=1/60) {
  const car26=a && a===s.car;
  if(!car26 || a.speed>.03 || vr.active || s.t<rearUntil26-1)rearUntil26=0;
  if(car26 && a.speed<-.035)rearUntil26=s.t+.85;
  backing26=!!car26 && s.t<rearUntil26;
  $("reverse26").hidden=!backing26;
  if(backing26){
    hand.visible=false;
    const tow=s.tow==="car", heading=-(a.yaw||0), look=heading+glance25;
    const span=tow?1.04:1.93;
    cam.position.set(a.x-span*Math.sin(heading),tow?3.34:1.83,a.z-span*Math.cos(heading));
    cam.lookAt(cam.position.x-5*Math.sin(look),tow ? .13 : .42,cam.position.z-5*Math.cos(look));
    cam.updateMatrixWorld();
    return;
  }
  const active = a && (a === s.cart || a.model);
  $("cameraMode").hidden = !active;
  if (!active) return;
  setHudText("cameraMode", chaseView ? "Ichkaridan" : "Orqadan");
  if (!chaseView) {vehicleCamera.follow=null;return;}
  let heading37=yaw, extra37=0;
  if(car26){
    // Dampen the shortest arc. Camera lag must not feed back into steering.
    let q=vehicleCamera.follow;
    if(!q||q.car!==a||s.t-q.time>.45||s.t<q.time)
      q=vehicleCamera.follow={car:a,angle:yaw,time:s.t,extension:0};
    q.time=s.t;
    const delta=yaw-q.angle;
    q.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-11*dt));
    heading37=q.angle;
    extra37=q.extension=T.MathUtils.damp(q.extension,Math.min(1,(a.kph||0)/86),4,dt);
  }

  const trailer = a.model && (s.tow === a.model || Sim.dist(a, s.cart) < 5);
  let span = trailer ? 9.2 : 5.2+extra37;
  if (a.z > 0 && Math.cos(heading37) < 0)
    span = Math.min(span, Math.max(1.6, (a.z - 0.4) / -Math.cos(heading37)));
  hand.visible = false;
  cam.position.set(
    a.x + span * Math.sin(heading37),
    (a === s.cart ? 3.64 : 3.3) - Math.sin(pitch) * 1.35,
    a.z + span * Math.cos(heading37),
  );
  if (a === s.cart) {
    cam.position.x += 1.25 * Math.cos(heading37);
    cam.position.z -= 1.25 * Math.sin(heading37);
  }
  if (trailer) {
    cam.position.x += 3.3 * Math.cos(heading37);
    cam.position.z -= 3.3 * Math.sin(heading37);
    cam.position.y += 1.38;
  }
  cam.lookAt(a.x-extra37*Math.sin(yaw), 1.13+extra37*.19, a.z-extra37*Math.cos(yaw));
  cam.updateMatrixWorld();
}
// Low-end Canvas mode rasterises the imported triangles into a small depth buffer.
const spriteCache = new WeakMap();
function paintModel(root, camera, W, H, f, drawList, ctx) {
  const m = new T.Matrix4().multiplyMatrices(
    camera.matrixWorldInverse,
    root.matrixWorld,
  );
  // The wash portal surrounds the camera, so test its far edge too.
  const depth = -m.elements[14]+(root.userData.portal32?3.95:0);
  if (depth < 0.18 || depth > 36) return;
  const cx = W / 2 + (f * m.elements[12]) / depth;
  const cy = H / 2 - (f * m.elements[13]) / depth;
  const radius = root.userData.glove
    ? (f * 0.49) / depth
    : root.userData.portal32?Infinity:(f * 3) / Math.max(0.25, depth - 2);
  if (cx + radius < 0 || cx - radius > W || cy + radius < 0 || cy - radius > H)
    return;
  // Reuse a tile only if all visible parts still project to the same pose.
  // Compare against the last rasterised frame so small motions accumulate.
  const prior = spriteCache.get(root);
  let matched = prior?.projection === f && prior.W === W && prior.H === H;
  const pose = prior?.scratch || [];
  let cursor = 0;
  function sample(value, tolerance) {
    if (matched && Math.abs(prior.pose[cursor] - value) > tolerance)
      matched = false;
    pose[cursor++] = value;
  }
  // Project per-part bounds before allocating a supersampled tile, not a full screen per actor.
  let x0 = W,
    y0 = H,
    x1 = 0,
    y1 = 0;
  const visibleParts23 = [];
  const bounds = new T.Box3();
  root.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.userData.batch) return;
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    m.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld);
    const tolerance = Math.min(0.012, (0.6 * depth) / f);
    // A rotation near the pivot moves small details less than the same
    // rotation on a body panel. Compare using the mesh's actual lever arm.
    const arm = (g.userData.arm ??= Math.max(
      0.02,
      g.boundingBox.min.length(),
      g.boundingBox.max.length(),
    ));
    const angular = tolerance / arm;
    sample(mesh.id, 0);
    sample(mesh.material.color.getHex(), 0);
    for (let i = 0; i < 15; i++)
      if (i % 4 !== 3) sample(m.elements[i], i < 12 ? angular : tolerance);
    bounds.copy(g.boundingBox).applyMatrix4(m);
    const lo = bounds.min,
      hi = bounds.max;
    if (lo.z >= -0.09) return;
    const near = f / Math.max(0.09, -hi.z),
      far = f / -lo.z;
    if (lo.x*far>W/2+2 || hi.x*far<-W/2-2 || lo.y*far>H/2+2 || hi.y*far<-H/2-2) return;
    visibleParts23.push(mesh);
    x0 = Math.min(x0, W / 2 + lo.x * (lo.x < 0 ? near : far));
    x1 = Math.max(x1, W / 2 + hi.x * (hi.x > 0 ? near : far));
    y0 = Math.min(y0, H / 2 - hi.y * (hi.y > 0 ? near : far));
    y1 = Math.max(y1, H / 2 - lo.y * (lo.y < 0 ? near : far));
  });
  pose.length = cursor;
  if (matched && prior.pose.length === cursor) {
    drawList.push([depth + (root.userData.floor26 ? .14 : 0), prior.blit, prior.rect]);
    return;
  }
  x0 = Math.max(0, Math.floor(x0) - 2);
  y0 = Math.max(0, Math.floor(y0) - 2);
  x1 = Math.min(W, Math.ceil(x1) + 2);
  y1 = Math.min(H, Math.ceil(y1) + 2);
  // Cap software fill rate per model. Keep close-up edges antialiased.
  const budget = typeof R === "undefined" ? 1 : R.detail;
  const limit = (root.userData.glove ? 480 : 768) * budget;
  const scale = Math.min(
    depth < 12 ? 1.22 * budget : 1,
    (limit - 2) / Math.max(1, x1 - x0, y1 - y0),
  );
  const w = Math.ceil((x1 - x0) * scale),
    h = Math.ceil((y1 - y0) * scale);
  if (w < 1 || h < 1) return;
  let data = spriteCache.get(root);
  if (!data || data.size < w || data.rows < h) {
    const size = Math.max(data?.size || 0, Math.ceil(w / 64) * 64);
    const rows = Math.max(data?.rows || 0, Math.ceil(h / 64) * 64);
    let canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = rows;
    let pen = canvas.getContext("2d", { willReadFrequently: true });
    data = {
      canvas,
      pen,
      size,
      rows,
      frame: pen.createImageData(size, rows),
      z: new Float32Array(size * rows),
    };
    spriteCache.set(root, data);
  }
  const { canvas, pen, frame, z, size } = data;
  const pix = frame.data;
  pix.fill(0, 0, h * size * 4);
  z.fill(0, 0, h * size);
  const sunDir = new T.Vector3(-0.5, 0.8, 0.45).normalize();
  visibleParts23.forEach((mesh) => {
    const g = mesh.geometry,
      idx = g.index.array,
      P = g.attributes.position.array,
      N = g.attributes.normal.array;
    const V = (g.userData.projected ??= new Float32Array(P.length));
    const lighting = (g.userData.lighting ??= new Float32Array(P.length / 3));
    const ls = sunDir
      .clone()
      .transformDirection(new T.Matrix4().copy(mesh.matrixWorld).invert());
    const mirrored = mesh.matrixWorld.determinant() < 0;
    const q = m.multiplyMatrices(
      camera.matrixWorldInverse,
      mesh.matrixWorld,
    ).elements;
    for (let j = 0; j < P.length; j += 3) {
      lighting[j / 3] =
        0.79 + 0.31 * (ls.x * N[j] + ls.y * N[j + 1] + ls.z * N[j + 2]);
      const x = P[j],
        y = P[j + 1],
        zz = P[j + 2],
        d = -(x * q[2] + y * q[6] + zz * q[10] + q[14]);
      if(d<=.09){V[j+2]=0;continue}
      const inv=1/d, k=f*inv;
      V[j+2]=inv;
      V[j]=(W*.5-x0+k*(x*q[0]+y*q[4]+zz*q[8]+q[12]))*scale;
      V[j+1]=(H*.5-y0-k*(x*q[1]+y*q[5]+zz*q[9]+q[13]))*scale;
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
      if ((mirrored ? -area : area) >= -0.0001) continue;
      const lo = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        hi = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
      const start = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
        stop = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
      if (hi < lo || stop < start) continue;
      const la = lighting[a / 3],
        lu = lighting[b / 3] - la,
        lv = lighting[l / 3] - la;
      const red = c.r * 255,
        green = c.g * 255,
        blue = c.b * 255;
      // Barycentric increments are constant across a scanline.
      const ux = (cy - ay) / area,
        vx = (ay - by) / area;
      const uy = (ax - cx) / area,
        vy = (bx - ax) / area;
      for (let y = start; y <= stop; y++) {
        let u = (lo - ax) * ux + (y - ay) * uy,
          v = (lo - ax) * vx + (y - ay) * vy;
        for (let x = lo; x <= hi; x++, u += ux, v += vx) {
          if (u < 0 || v < 0 || u + v > 1) continue;
          const ix = y * size + x,
            d = V[a + 2] * (1 - u - v) + V[b + 2] * u + V[l + 2] * v;
          if (z[ix] >= d) continue;
          z[ix] = d;
          let k = ix * 4;
          const shade = la + lu * u + lv * v;
          pix[k] = red * shade;
          pix[k + 1] = green * shade;
          pix[k + 2] = blue * shade;
          pix[k + 3] = 255;
        }
      }
    }
  });
  pen.putImageData(frame, 0, 0, 0, 0, w, h);
  data.blit = () =>
    ctx.drawImage(canvas, 0, 0, w, h, x0, y0, w / scale, h / scale);
  Object.assign(data, {
    W,
    H,
    projection: f,
    scratch: prior?.pose || [],
    pose,
  });
  data.rect = [x0, y0, x0 + w / scale, y0 + h / scale];
  drawList.push([depth + (root.userData.floor26 ? .14 : 0), data.blit, data.rect]);
}

// Use the authored open -> closed half of the Grip clip as a continuous control.
function animateGloves(p, a, t, dt) {
  const em = p.pose > s.t ? p.emote : "",
    phase = 3.5 - (p.pose - s.t);
  const fade = em ? Math.max(0, Math.min(1, phase * 5, (p.pose - s.t) * 5)) : 0;
  const reach = Math.sin(
    Math.PI * T.MathUtils.clamp((s.t - (p.started ?? -10)) / 0.62, 0, 1),
  );
  for (let i = 0; i < 2; i++) {
    const arm = hand.children[i],
      rig = importedModels.get(arm);
    if (!rig) continue;
    const { model, nodes, mixer } = rig,
      sign = i ? 1 : -1;
    const signal =
      i && ["wave", "thumb", "peace", "point", "finger"].includes(em);
    const clap = em === "clap",
      dance = em === "dance";
    const raised = signal || clap || dance;
    if (i) finger.visible = false;
    let target =
      a?.model || a === s.cart
        ? a?.model === "bike"
          ? 0.96
          : 0.81
        : pack.visible
          ? 0.53
          : 0.48 + 0.05 * Math.sin(t * 2.5);
    if (i && reach)
      target = p.motion === "give" ? 0.6 - 0.56 * reach : 0.09 + 0.5 * reach;
    if (i && p.punch > s.t) target = 1;
    if (i && panel.open && $("posWindow")?.classList.contains("aim"))
      target = 0.94;
    if (raised)
      target = T.MathUtils.lerp(
        target,
        clap || em === "wave"
          ? 0.02
          : dance
            ? 0.42 + 0.36 * Math.cos(8 * t + i)
            : 1,
        fade,
      );
    rig.grip = T.MathUtils.damp(rig.grip ?? target, target, 23, dt);
    // Keep gameplay overrides out of the mixer even when the sampled time is unchanged.
    const joints = (rig.joints ??= Object.values(nodes).filter((o) =>
      /^(Index|Middle|Ring|Little|Thumb)[123]$/.test(o.name),
    ));
    for (const joint of joints)
      if (joint.sampled) joint.quaternion.copy(joint.sampled);
    mixer.setTime(0.042 + 0.416 * rig.grip);
    for (const joint of joints)
      (joint.sampled ??= new T.Quaternion()).copy(joint.quaternion);
    // Splay the knuckles, oppose the thumb and selectively release fingers.
    nodes.Thumb1.rotation.z = 0.65 - 0.41 * rig.grip;
    nodes.Thumb1.rotation.y = -0.82;
    for (const [j, name] of [
      "Index",
      "Middle",
      "Ring",
      "Little",
      "Thumb",
    ].entries()) {
      const free =
        signal &&
        ((em === "point" && j === 0) ||
          (em === "peace" && j < 2) ||
          (em === "finger" && j === 1) ||
          (em === "thumb" && j === 4));
      if (free)
        for (let k = 1; k <= 3; k++) nodes[name + k].rotation.x *= 1 - fade;
      if (j < 4)
        nodes[name + 1].rotation.z =
          signal && em === "peace" && j < 2
            ? (j ? -0.19 : 0.23) * fade
            : (1.5 - j) * 0.075 * (1 - rig.grip);
    }
    let pitch = -1.15,
      turn = sign * 0.36,
      roll = sign * 0.17;
    if (raised) {
      let x = sign * 0.208,
        y = -0.146,
        z = -0.53;
      if (clap) {
        x = sign * (0.059 + 0.172 * (0.5 + 0.5 * Math.cos(phase * 14)));
        turn = sign * 1.57;
        roll = 0;
        pitch = -0.22;
      } else if (dance) {
        x = sign * (0.22 + 0.055 * Math.sin(t * 8));
        y = -0.133 + 0.106 * Math.cos(8 * t + i * Math.PI);
        roll = sign * 0.44 * Math.cos(t * 8);
        pitch = -0.4;
      } else {
        roll = em === "wave" ? 0.47 * Math.sin(phase * 10) : 0;
        turn = em === "wave" || em === "finger" ? Math.PI : 0;
        pitch = -0.09;
        if (em === "thumb") {
          roll = 1.24;
          turn = Math.PI - 0.2;
          x = 0.205;
          y = -0.121;
          nodes.Thumb1.rotation.y = 0;
          nodes.Thumb1.rotation.z = 1.21;
        }
        if (em === "point") {
          pitch = -1.18;
          roll = 0.26;
          x = 0.13;
          y = -0.055;
        }
      }
      arm.position.set(x, y - hand.position.y, z);
    } else if (pack.visible) {
      turn = sign * 1.28;
      pitch = -1.18;
      roll = 0;
    } else if (i && reach) {
      pitch += reach * 0.35;
      turn += reach * 0.6;
    } else {
      const gait =
        Math.sin(t * 10 + i * Math.PI) *
        Math.min(1, Math.hypot(...input(me).slice(0, 2)));
      arm.position.y += -0.026 + 0.008 * Math.sin(2.5 * t + i) + 0.017 * gait;
      arm.position.z += 0.027 * gait;
      roll += gait * 0.047;
    }
    arm.position.x = T.MathUtils.clamp(
      arm.position.x,
      -cam.aspect * 0.32,
      cam.aspect * 0.32,
    );
    const goal = new T.Quaternion().setFromEuler(
      new T.Euler(pitch, turn, roll, "ZXY"),
    );
    rig.q ??= goal.clone();
    rig.q.slerp(goal, 1 - Math.exp(-20 * dt));
    arm.quaternion.copy(rig.q);
    rig.pos ??= arm.position.clone();
    rig.pos.lerp(arm.position, 1 - Math.exp(-20 * dt));
    arm.position.copy(rig.pos);
  }
}
function animateFace(parent, n, t) {
  const id = vendors.indexOf(parent),
    slot = avatars.indexOf(parent);
  const q = slot >= 0 ? s?.ps[slot] : null,
    em = q && q.pose > s.t ? q.emote : "";
  const r = s?.reactions?.[id],
    angry = r && s.t - r.at < 4.6;
  const speech =
    angry ||
    (parent === guide &&
      s &&
      (s.ps[me]?.lessonEnd > s.t || !$("dialogue").hidden)) ||
    (parent === customer && s?.customer?.stage === "reach");
  const clock = t + (id + slot + 2) * 0.73 + parent.position.x * 0.19;

  n.Mouth.scale.y = speech ? 1 + 0.52 * Math.sin(t * 21) : 1;
  n.Head.rotation.z = angry
    ? 0.14 * Math.sin(t * 9)
    : 0.05 * Math.sin(clock * 2);
  for (const side of ["L", "R"]) {
    let sign = side === "L" ? -1 : 1;
    const blink = (clock + parent.id * 0.37) % 4.1;
    n["Eye" + side].scale.y =
      1 - 0.94 * Math.max(0, 1 - Math.abs(blink - 0.085) / 0.085);
    n["Brow" + side].rotation.z = angry
      ? sign * 0.39
      : sign * 0.045 * Math.cos(clock * 2);
    n["Elbow" + side].rotation.x = -0.12 - 0.064 * Math.sin(clock * 3);
    if (q?.dance > s?.t)
      n["Elbow" + side].rotation.x =
        -0.82 + 0.5 * Math.sin((s.t - q.dance) * 9 + sign);
    if (
      em &&
      side === "R" &&
      ["point", "thumb", "peace", "wave", "finger"].includes(em)
    ) {
      n.ArmR.rotation.set(
        em === "point" ? -1.39 : -0.47,
        0,
        em === "point"
          ? 0.12
          : em === "wave"
            ? 2.18 + 0.38 * Math.sin(10 * t)
            : 1.97,
      );
      n.ElbowR.rotation.x = em === "point" ? -0.15 : -1;
    }
    for (let j = 0; j < 4; j++) {
      let curl = 0.22;
      if (em && side === "R")
        curl =
          em === "wave" ||
          em === "clap" ||
          (em === "peace" && j > 1) ||
          (em === "point" && j === 3) ||
          (em === "finger" && j === 2)
            ? 0
            : 1.47;
      n["Tip" + side + j].rotation.z = -sign * curl;
    }
  }
}

// Separate the steering assembly from the welded motorcycle mesh, keeping material groups.
function splitSteering(model, nodes) {
  const bar = (model.bar = group(model, 0, 1.35, 0.545));
  const fixed = [];
  nodes.Moto.traverse((o) => {
    if (o.isMesh) fixed.push(o);
  });
  for (const o of fixed) {
    const geo = o.geometry,
      pos = geo.attributes.position,
      idx = geo.index;
    const moving = [],
      rest = [];
    for (let j = 0; j < (idx?.count ?? pos.count); j += 3) {
      const tri = [j, j + 1, j + 2].map((k) => (idx ? idx.getX(k) : k));
      (tri.every(
        (k) => pos.getY(k) > 1.26 && Math.abs(pos.getZ(k) - 0.545) < 0.175,
      )
        ? moving
        : rest
      ).push(...tri);
    }
    if (!moving.length) continue;
    const mesh = o.clone();
    mesh.geometry = geo.clone();
    mesh.geometry.setIndex(moving);
    mesh.position.sub(bar.position);
    bar.add(mesh);
    o.geometry = geo.clone();
    o.geometry.setIndex(rest);
    o.visible = rest.length > 0;
  }
}
