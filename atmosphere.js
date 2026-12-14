// Audio is local. Decode on a user gesture so mobile browsers can unlock playback.
let mix,
  loadingMix,
  master,
  lastHazard,
  lastRock = -1,
  lastLightning = -1;
const clips = {},
  channels = {},
  volumes = { tune: 1, effects: 1 };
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
  const siren = !!p.police?.started;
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
    s.weather === 1 || s.weather === 2 ? (p.z > 0 ? 0.32 : 0.13) : 0,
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
  const funnel = [];
  for (let i = 0; i < 16; i++) {
    let r = 0.85 + 0.016 * i * i;
    const o = box(twister, 0x475770, 0, 0.51 * i, 0, r * 2, 1.26, r * 2, leaf);
    o.material = new T.MeshLambertMaterial({
      color: i % 2 ? 0x61748b : 0x465871,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    });
    funnel.push(o);
  }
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
        funnel.forEach((o, i) => {
          o.rotation.y = age * (5 - i * 0.14);
          o.position.x = Math.sin(age * 2.3 + i * 0.17) * 0.59;
        });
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
    "<p>Ustalar ko‘chasi  /  Girdob</p>" +
      [
        ["tune", "Musiqa"],
        ["effects", "Hodisalar va atrof tovushlari"],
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
