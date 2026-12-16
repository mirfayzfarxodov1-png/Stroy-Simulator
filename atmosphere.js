// Audio is local. Decode on a user gesture so mobile browsers can unlock playback.
let mix,
  loadingMix,
  master,
  lastHazard,
  lastRock = -1,
  lastLightning = -1;
const clips = {},
  channels = {},
  volumes = { tune: 0.21, effects: 1 };
function mixLevel() {
  if (!master) return;
  master.gain.setTargetAtTime(
    mute || document.hidden || !s ? 0 : 0.8,
    audio.currentTime,
    0.04,
  );
}
async function music() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(() => {});
  if (loadingMix) {
    mixLevel();
    return;
  }
  loadingMix = true;
  master = audio.createGain();
  let dynamics = audio.createDynamicsCompressor();
  dynamics.threshold.value = -13;
  dynamics.ratio.value = 5;
  master.connect(dynamics);
  dynamics.connect(audio.destination);
  mixLevel();
  for (const [name, b64] of Object.entries(stroyTracks)) {
    try {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      clips[name] = await audio.decodeAudioData(bytes.buffer);
    } catch (e) {
      console.warn("Audio", name, e);
    }
  }
  mix = true;
}
document.addEventListener("pointerdown", music, { once: true });
document.addEventListener("visibilitychange", mixLevel);
function foley(name, volume = 1, pan = 0, loop = false, rate = 1) {
  if (!clips[name]) return;
  const source = audio.createBufferSource(),
    gain = audio.createGain(),
    stereo = audio.createStereoPanner?.();
  source.buffer = clips[name];
  source.loop = loop;
  source.playbackRate.value = rate;
  gain.gain.value = volume * volumes.effects;
  source.connect(gain);
  if (stereo) {
    gain.connect(stereo);
    stereo.pan.value = pan;
    stereo.connect(master);
  } else gain.connect(master);
  if (loop) {
    source.loopStart = 0.05;
    source.loopEnd = source.buffer.duration - 0.02;
  }
  source.start();
  return { source, gain, stereo };
}
function level(name, value, pan = 0, tau = 0.24) {
  value *=
    name === "street" || name === "market" || name === "rush"
      ? volumes.tune
      : volumes.effects;
  if (!clips[name] || (!value && !channels[name])) return;
  let track = (channels[name] ??= foley(name, 0, pan, true));
  if (
    Math.abs((track.last ?? -1) - value) > 0.003 ||
    (value === 0 && track.last !== 0)
  ) {
    track.gain.gain.setTargetAtTime(value, audio.currentTime, tau);
    track.last = value;
  }
  track.stereo?.pan.setTargetAtTime(pan, audio.currentTime, 0.09);
}
function phoneRing() {
  if (!master) return;
  for (let hz of [425, 450]) {
    const osc = audio.createOscillator(),
      g = audio.createGain(),
      now = audio.currentTime;
    osc.frequency.value = hz;
    osc.connect(g);
    g.connect(master);
    g.gain.value = 0;
    g.gain.setTargetAtTime(0.041 * volumes.effects, now, 0.01);
    g.gain.setTargetAtTime(0, now + 0.65, 0.03);
    osc.start();
    osc.stop(now + 0.8);
  }
}
function mixWorld(p, a, h, d) {
  if (!mix) return;
  const pan = h
    ? Math.max(
        -1,
        Math.min(
          1,
          ((h.x - p.x) * Math.cos(yaw) - (h.z - p.z) * Math.sin(yaw)) /
            Math.max(2, d),
        ),
      )
    : 0;
  const near = Math.max(0, 1 - d / 26),
    risk = h ? near : 0;
  const siren = !!p.police?.started || (a?.radar32?.over && s.t-a.radar32.at<1.6);
  const danger = siren ? 1 : Math.min(1, risk * 1.7);
  const roadMix = a?.model || p.dance > s.t || Math.floor(s.t / 48) % 2 === 0;
  level("market", roadMix ? 0 : 0.24 * (1 - danger));
  level("street", roadMix ? 0.48 * (1 - danger) : 0);
  clapSounds(p);
  level("rush", 0.32 * danger);
  level("shop", s.open && p.z < 2 ? 0.115 : 0);
  level("fire", h?.kind === 0 ? 0.7 * risk : 0, pan);
  level(
    "gust",
    h?.kind === 3
      ? 0.79 * risk
      : s.weather === 3 || jobOf(a)?.kind === 1
        ? 0.33
        : 0,
    pan,
  );
  level("flood", h?.kind === 2 ? 0.62 * risk : 0, pan);
  level(
    "shower",
    a?.wash32 ? .62 : s.weather === 1 || s.weather === 2 ? (p.z > 0 ? 0.32 : 0.13) : 0,
  );
  level("rumble", h?.kind === 1 ? 0.53 * risk : 0, pan);
  level("siren", siren ? 0.43 : 0, 0, 0.08);
  if (h && d < 19 && lastHazard !== h.at) {
    lastHazard = h.at;
    lastRock = -1;
    if (h.kind < 2)
      foley("crash", Math.max(0.52, risk) * 0.97, pan, false, 0.85);
  }
  if (!h) lastHazard = null;
  if (h?.kind === 1) {
    let cycle = Math.floor((s.t - h.at) / 4.8);
    if ((s.t - h.at) % 4.8 >= 3.6 && lastRock !== cycle) {
      foley("crash", risk * 1.15, pan, false, 1.15);
      lastRock = cycle;
    }
  }
  if (
    climate.cloud > 0.48 &&
    s.t % 9.6 > 9.25 &&
    lastLightning !== Math.floor(s.t / 9.6)
  ) {
    lastLightning = Math.floor(s.t / 9.6);
    foley("thunder", 0.59, -0.32);
  }
}
const handsets = vendors.map((v) => {
  const phone = group(v.body);
  box(phone, 0x10192b, 0, 0, 0, 0.18, 0.38, 0.055);
  box(phone, 0x47dfd4, 0, 0, 0.031, 0.145, 0.28, 0.009);
  oval(phone, white, 0, -0.165, 0.031, 0.033, 0.033, 0.012);
  const bubble = label(v, "", 0, 2.92, 0, 3.85, 0.54);
  return { phone, bubble };
});
function react(p) {
  for (let [id, v] of vendors.entries()) {
    const { phone, bubble } = handsets[id],
      r = s.reactions?.[id],
      age = r ? s.t - r.at : 10;
    const left = v.limbs[1],
      right = v.limbs[3];
    left.rotation.set(0, 0, 0);
    right.rotation.set(0, 0, 0);
    phone.visible = bubble.visible = false;
    v.body.rotation.z = 0;
    v.body.position.z = 0;
    if (age >= 4.6) continue;
    const reach = Math.min(1, age * 3, (4.6 - age) * 3);
    const target = s.ps[r.target];
    if (target)
      v.rotation.y = Math.atan2(
        target.x - v.position.x,
        target.z - v.position.z,
      );
    const dist = Sim.dist(p, v.position);
    if (dist < 9) {
      bubble.visible = true;
      bubble.rotation.y = cam.rotation.y - v.rotation.y;
      retitle(bubble, r.line, "#52212c", "#fff4ca");
      if (Sim.market(p) === id) $("offer").hidden = true;
    }
    if (r.type === "call") {
      const raise = Math.min(reach, Math.max(0, (age - 0.28) * 2.5));
      right.rotation.set(-0.55 * raise, 0, 2.85 * raise);
      phone.visible = age > 0.18;
      phone.position.set(
        0.136 + 0.24 * Math.sin(Math.PI * raise),
        0.786 + raise * 0.847,
        0.15,
      );
      phone.rotation.set(0, raise * 1.37, -0.25 * raise);
      left.rotation.z = -reach * (0.74 + 0.4 * Math.sin(age * 7));
      if (age > 0.65 && age < 1.4 && phone.dial !== r.at && dist < 9) {
        phone.dial = r.at;
        phoneRing();
      }
    } else if (r.type === "push") {
      const strike = Math.max(0, 1 - Math.abs(age - 0.65) * 3.2);
      v.body.position.z = 0.58 * strike;
      for (let arm of [left, right])
        arm.rotation.x = -0.46 * reach - 1.22 * strike;
      if (age > 0.62 && age < 1 && phone.push !== r.at && dist < 7) {
        phone.push = r.at;
        foley("whack", 0.88);
      }
    } else if (r.type === "mock") {
      v.body.rotation.z = 0.22 * Math.sin(age * 7) * reach;
      v.body.position.y += Math.abs(Math.sin(age * 9)) * 0.11;
      left.rotation.z = -1.15 * reach;
      right.rotation.z = 1.15 * reach;
    } else {
      right.rotation.z = reach * (2.48 + 0.42 * Math.sin(age * 10));
      left.rotation.x = -0.77 * reach;
      v.body.rotation.z = 0.12 * reach;
    }
  }
}
// Rock faces and terrain use convex hulls and multi-scale simplex noise.
const terrainNoise = StroyTerrain.createNoise2D();
function mineral(size, kind) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = size;
  const g = sheet.getContext("2d"),
    data = g.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let u = x / size,
        v = y / size;
      const n =
        0.57 * terrainNoise(u * 5, v * 5) +
        0.26 * terrainNoise(u * 14, v * 14) +
        0.12 * terrainNoise(u * 32, v * 32) +
        0.05 * terrainNoise(u * 78, v * 78);
      const grain = terrainNoise(x * 0.47, y * 0.47);
      let col;
      if (kind === "lava") {
        let r = Math.abs(n + 0.1 * Math.sin(u * 30));
        col =
          r < 0.057
            ? [255, 235 - 750 * r, 113 - 1600 * r]
            : r < 0.35
              ? [255, 158 - 330 * r, 14]
              : [92 + 75 * n + grain * 17, 28 + grain * 10, 34 + grain * 12];
      } else if (kind === "stone") {
        let f = 127 + n * 86 + grain * 17;
        col = [f * 1.18, f * 0.97, f * 0.89];
      } else {
        let f = 125 + 24 * n + grain * 26;
        col = [f * 0.82, f * 0.91, f];
      }
      data.data.set([...col, 255], (y * size + x) * 4);
    }
  g.putImageData(data, 0, 0);
  let tex = new T.CanvasTexture(sheet);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
function rockShape() {
  let pts = Array.from({ length: 21 }, (_, i) => {
    const y = 1 - i / 10,
      r = Math.sqrt(1 - y * y),
      k = i * 2.4;
    return new T.Vector3(r * Math.sin(k), y, r * Math.cos(k)).multiplyScalar(
      0.39 + Math.random() * 0.18,
    );
  });
  const geo = new StroyTerrain.ConvexGeometry(pts);
  const xyz = geo.attributes.position,
    uv = [];
  for (let i = 0; i < xyz.count; i++)
    uv.push(
      0.5 + xyz.getX(i) + 0.36 * xyz.getZ(i),
      0.5 + xyz.getY(i) - 0.3 * xyz.getZ(i),
    );
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return geo;
}
function createWeatherFX() {
  const basalt = rockShape(),
    scatter = group(game),
    twister = group(game),
    cinders = group(fractured);
  const lamp = obj(fractured, new T.PointLight(0xff6720, 10, 10), 0, 1.05, 0);
  const lavaMap = mineral(256, "lava");
  const stoneMap = mineral(128, "stone");
  if (R.isWebGLRenderer) {
    const asphalt = mats.get(0x495467)?.map || mineral(128, "street");
    const roadMat = mats.get(0x495467);
    if (roadMat) {
      roadMat.map = asphalt;
      roadMat.color.setHex(0xb3becf);
      roadMat.needsUpdate = true;
    }
    fractured.children[1].material.map = lavaMap;
    fractured.children[1].material.color.setHex(white);
    fractured.children[1].material.needsUpdate = true;
    fractured.children[0].material.map = lavaMap;
    fractured.children[0].material.color.setHex(white);
    fractured.children[0].material.needsUpdate = true;
  }
  rocks.geometry = basalt;
  rocks.material = new T.MeshStandardMaterial({
    color: 0xb08b70,
    map: R.isWebGLRenderer ? stoneMap : null,
    roughness: 1,
    flatShading: true,
  });
  const bits = Array.from({ length: 22 }, (_, i) => {
    let r = 0.18 + 0.36 * Math.random();
    let o = box(
      scatter,
      [0x483540, 0x997360, 0x645453][i % 3],
      0,
      0,
      0,
      r,
      r * 0.8,
      r,
      basalt,
    );
    o.spin = i * 2.4;
    o.speed = 1.3 + Math.random() * 2.7;
    return o;
  });
  const animateFunnel = makeVortex(twister, 9);
  const dust = Array.from({ length: 54 }, (_, i) =>
    box(
      twister,
      i % 3 === 0 ? wood : i % 2 ? 0xa4acaf : 0x6c7e8d,
      0,
      0,
      0,
      i % 4 ? 0.18 : 1.1,
      0.11,
      0.17,
      i % 4 ? basalt : cube,
    ),
  );
  const embers = Array.from({ length: 60 }, (_, i) => {
    let o = box(cinders, yellow, 0, 0, 0, 0.05, 0.14, 0.054, leaf);
    o.material = new T.MeshBasicMaterial({
      color: [0xffc127, 0xff6f12, 0xffe089][i % 3],
    });
    return o;
  });
  // Additional surface streaks also appear in the Canvas renderer.
  for (let i = 0; i < 66; i++) {
    const x = 8.7 * Math.sin(i * 10.3),
      z = 3.85 * Math.sin(i * 35.6);
    const o = box(
      fractured,
      i % 2 ? 0x9a2c22 : 0xffb536,
      x,
      0.069,
      z,
      0.25 + Math.abs(terrainNoise(x, z)),
      0.013,
      0.22,
    );
    o.rotation.y = terrainNoise(x, z) * 3.14;
  }
  return function (p, h, d) {
    scatter.visible = h?.kind === 1;
    twister.visible = h?.kind === 3;
    let shake =
      p.bump != null && s.t - p.bump < 0.44
        ? 0.06 * (1 - (s.t - p.bump) / 0.44)
        : 0;
    if (h && d < 35) {
      const age = s.t - h.at;
      if (h.kind === 0) {
        lavaMap.offset.set(age * 0.024, Math.sin(age) * 0.04);
        lamp.intensity = 11 + 2 * Math.sin(8 * age);
        embers.forEach((o, i) => {
          let f = (age * (0.37 + 0.17 * (i % 5)) + i * 0.618) % 1;
          o.position.set(
            Math.sin(i * 51) * 8 + f * 0.32,
            0.1 + f * f * 1.9,
            3.7 * Math.cos(i * 18),
          );
          o.visible = Math.abs(o.position.x - h.x) > 1.8;
          o.scale.setScalar((1 - f) * 0.13);
        });
      }
      if (h.kind === 1) {
        let phase = age % 4.8,
          elapsed = Math.max(0, phase - 3.6);
        stone.visible = phase < 3.6;
        stone.position.y =
          Math.max(0, 2.7 - 6 * phase * phase) +
          0.14 * Math.abs(Math.sin(phase * 7));
        scatter.position.set(2.6 * Math.sin(3.6 * 1.7), 0, h.z);
        scatter.visible = elapsed > 0;
        for (let o of bits) {
          const distance = elapsed * o.speed;
          o.position.set(
            distance * Math.cos(o.spin),
            Math.max(0.06, 0.72 + distance - 5.4 * elapsed * elapsed),
            distance * Math.sin(o.spin),
          );
          o.rotation.set(o.spin + elapsed * 6, elapsed * 4, elapsed * 2);
          o.visible = elapsed < 1.17;
        }
        if (elapsed > 0 && elapsed < 0.35)
          shake += 0.033 * (1 - elapsed / 0.35);
      }
      if (h.kind === 3) {
        twister.position.set(h.x, 0, h.z);
        twister.scale.setScalar(Math.min(1, age, Math.max(0, 13 - age)));
        animateFunnel(age);
        dust.forEach((o, i) => {
          const f = (age * 0.47 + i * 0.3819) % 1,
            angle = age * 5 + i * 5.37,
            r = 2 + f * 3 + (i % 5) * 0.67;
          o.position.set(Math.cos(angle) * r, f * 8.3, Math.sin(angle) * r);
          o.rotation.set(f * 9, angle, angle * 0.3);
        });
        if (d < 25)
          $("alert").textContent =
            "Girdob • Yon tomonga chiqing  /  " + Math.ceil(13 - age) + " s";
        shake += 0.04 * Math.max(0, 1 - d / 22);
      }
      if (h.kind < 2 && age < 0.8) shake += 0.05 * (1 - age / 0.8);
    }
    if (shake > 0 && !panel.open) {
      cam.rotation.z += shake * Math.sin(s.t * 43);
      cam.position.y += shake * Math.sin(s.t * 62);
    }
  };
}
let drawWeatherFX;
function atmosphere(p, a, t, dt) {
  drawWeatherFX ??= createWeatherFX();
  let h = s.hazard,
    d = h ? Sim.dist(p, h) : Infinity;
  drawWeatherFX(p, h, d);
  react(p);
  mixWorld(p, a, h, d);
}
function mixerPanel() {
  modal(
    "Ovoz sozlamalari",
    "<p>Motor, qadamlar va atrof tovushlari</p>" +
      [
        ["tune", "Musiqa"],
        ["effects", "O‘yin tovushlari"],
      ]
        .map(
          ([k, title]) =>
            "<label>" +
            title +
            '<input type="range" min="0" max="100" value="' +
            Math.round(volumes[k] * 100) +
            '" data-bus="' +
            k +
            '"></label>',
        )
        .join("") +
      '<p id="audioStatus"></p>',
  );
  panel.querySelectorAll("[data-bus]").forEach(
    (o) =>
      (o.oninput = () => {
        volumes[o.dataset.bus] = Number(o.value) / 100;
      }),
  );
  $("audioStatus").textContent = mute
    ? "Ovoz o‘chirilgan. ♫ bilan yoqing."
    : Object.keys(clips).length +
      " / " +
      Object.keys(stroyTracks).length +
      " ta audio yuklandi";
}

// Terrain3D 1.1 bake, decimetres at 2 m spacing. Keep the playable strip flat.
if (R.isWebGLRenderer) {
  const heights = atob(
    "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",
  );
  const rock = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  });
  for (const offset of [0, 43])
    for (let segment = 0; segment < 8; segment++) {
      const geo = new T.PlaneGeometry(40, 128, 20, 64);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position,
        colors = [];
      for (let i = 0; i < pos.count; i++) {
        const h =
          heights.charCodeAt(
            Math.min(511, segment * 64 + Math.floor(i / 21)) * 64 +
              offset +
              (i % 21),
          ) / 10;
        // Ease both foothills away from the city before the first junction.
        const z = pos.getZ(i) - 14 + segment * 128;
        const bypass = T.MathUtils.smoothstep(z, 796, Sim.crossings36[0]-22);
        pos.setX(i, pos.getX(i) + (offset ? 1 : -1)*58*bypass);
        pos.setY(i, h - 0.65);
        const color = new T.Color(0x507651)
          .lerp(new T.Color(0x908c72), Math.min(1, h / 9))
          .lerp(new T.Color(0xe1d6c7), Math.max(0, (h - 10) / 11));
        colors.push(color.r, color.g, color.b);
      }
      geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const ridge = obj(
        game,
        new T.Mesh(geo, rock),
        offset * 2 - 44,
        0,
        -14 + segment * 128,
      );
      ridge.receiveShadow = true;
    }
}
