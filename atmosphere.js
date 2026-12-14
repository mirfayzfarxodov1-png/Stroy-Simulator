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
    "qpF+e15UU3eUfV1PUzskGRscDgcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAoSHx00O1xoUGOOe5aSdXR9fIZ5XZl0VUNsk1VSREtMMSQaFQ0GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQULEh8mO0JYYVpgZ1dsg46bo55sXFFvm3VahYpiZEpAQ0QsHRcQBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEECxQeKC4+UWpmdlhbYGVqfW+QVEA/UpOUdoqHbGFZTVJBNyMbDgYCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQ0SICUkJjJGcHZPOFJkg2hpd2lcQE17bYmBiXt9ZVRNRTQiHA0FAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYLER0YHi83XmqAaFpldYxzaGh/cFBIX1xefXdcVUJKSTozIxwLBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGCxUZGiI9WWd1ZmZwl4WKlmdvd3dBNk5sgoJqVD4zQDstKSUWDAUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAwVFhYiQk1oaX+Oi3F8ioJqbYuBWWFbcl1WUkEqKTMuJSIaDgkEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMJGBMTKT9ObXx+cXeQfpKOlKVuZoNjX4dLPk1ONTxBNiQXEQ8JAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEDBYaHSU1UmtpV1xkW4l9nJKsb1h5bG+GT1p4dGFpU0swGxURCQMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQwVHyIeKFFaTTtHRUxmZYGmu2JnimmBfX9/U19jWktGLhoXFgsGAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYMDhgqHiQ/W2hLQUFXVElemq5CZ5FUWWBZYkg0MUdKOjQZERQOBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDA8UKCEkM11XUU9dYFl2c5bCQHiNfklNSS0sGytMWk05GQ8TDgYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw0NGDAoLzFpWEhOZnCXlJaup0x5io5ja0QyIic8VFZHMxkODwsEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcMDQ8gPENTa1xOV3uTpqnCw5dKWmNwkoZtOTo2PlRZRSsdFxYJAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIGCgsMEydNUFVhW15sf6DCxMTLT1Vrf5p8YFRfVFtMNDI8LhoUCQIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBwgPFBQjND1IUV5cX2GHtZ6qimVTZpyNfntRZFZWSDo0OScdFQgDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYKFRgcKigtN01gZIB+rKlwbWyGbniUl4iDdmppSDw6MzcqGRUKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEECREVHigtP19ygIKDm61zc3WAkJGHgHlzXndhTl0+QCwhLB0TDQYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAkRGSk/SGB2aneMrq2mdnF/mnJgcIiPkHpvc2plV0AvHSQkFg0GAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQNER0vOT1ESVNtg5Grv4diZoFrcZKYkZZ0gnlxV1xGLC8rHxQNBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGDRUkNjIyMztfcY6KtreWbF1sVoeln4uKg3RqcnNdV0U4LCQZDAUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw4UHiswOT07WmyTsp6nwaJva2uLnINlU2BmZGxuVlhBPCwhGgwEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAggPFBYgKj45QVBvj5OexK+tq4Zpmp5wQj02PEFSS11SSjovJBcKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGDxgYHSw4PEVcgpOdtZaOpI2NV4SwjlFKOS8sODA+PzwyKCEUCgMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBg8ZGhslLjc1SHqSnbCelZ6HclaPq31ZUEMuKykqJywgHiQkEggEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYNFR4uNDQ+OExuj6uuv7+se2d+i6Z0U1pfUklLPS8pHBYcJBcJAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEHDxooMkNZYlRYiJqnpbCxoWtukKuxiHSBkodZVkc9JBYTFB0TCAMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBxAcKjM5PVp3boyjuaOomm1TYXyzspd6e5t4XVdaRCwjHBkZFQkFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYMFSApKzxQXIiSj46qqrJ8VlZwrrG4romPlmpjYllWPCQeIBgLBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDRQdISMtRW97fW9cZIuMlF5ge6a5sKSLhFyNc3luUksrFhQYDgcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBxAWGiEjOkZkcmRcUkBdg4p6ZaCppJqSh4docl5FTEpLLR0aFQ4GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcQGhcfJDtNcG1eSkdAXY2eqJq0f4SojZWRd1xbUFJVPishGBELBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFDxoaIzNBUE5yf1tTR12UkaR7poN9qJJ5mIV+XVRZPychHh8SCAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBRAYHSMwRz9RZoBaQUVioaifgp1qa6eafpydjHxmRCgjHSMfEQkEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUPGB0kJzIxQVqCZFFOY41/lJCacpupgXqam4hmUDIfHSAjIBQMBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEDxMXHCIuLTpUamlGTWaBl4mOupKmhGt1m4R3SE1ERzQ4KhoSCQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBRASFRskL0BOTWaJXmJfYHiKnZi6s7SUj5WBYVJiTU0wHRkUEQkFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUQFhkiJjlFXl52jIN+em6SmImXmrWmlaKhkoeGW0MlIBsdHBQKBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDBUdJS5AUWFRfY6RgpSSlIh3laGxpIWlopRqZFdEJSAiJSAVDQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgwVFRwnQF5ucXtyiHWRkpOOfnV3tZSSpax3UU1VUzQvLikiFgoFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcPFBcZKT5WbGttU1p1jW6BnYaZtLa2r4d7Ylp8gWlXQD4qIRQKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDxogKCxBXWlKSUBicnVVcW9Ytbi9lqyHfY2aYWhjWU4/IiIPBwMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBhAbJTE7SVpdTjk/Y39DN0lCTp2xrJuwtpqjblZRUFo/JiAkEAcDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYOGScwQkhSaUw2SXpQLSs7PVGbqJSOhZukjnNRRUViKBsfHRUIBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDxglNDxEVGRJPWhaSk47UVN/kL6woIpkYFJqdE9GXiobGxYYCQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgoRFypEUVpWPj9uQFZxeH14k52ZkLt+WlpDWVdIPlgwICgfFgwGAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYKDg8eO0lDPEhnbl1rYWhuh6VzfnegjGRZRVZWQUVSPSstIRgMBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIGCQsNFCk2PEZoeH1vfV1ZZH2BUVxgf6WjcXJhWU5RUEcsIh0XDAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAYJDBouNkxdVGR7YF+Eg5afbmBnep2oq56GiGVWRi8+NTAfGAoEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQJDQ0aNkpRZ3J8ckpQfoZ+dJ+Wna+8sKOjfI1yZ0s8MS4nIBcMBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEECxEWGzU2L2ZlcGJAS1lvXWOMiZelq7almJWZiWljRygiGxYRDQYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAgTFR07KS5OcH1SOzA7VFNujoyDgpy4t6mZk4duUkI1IhMMDQsGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQLDhMkOjM1RFF2f1ZKQU5lb5yMeH+Os6l0Z1plbFFSRCsUDwsHBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIFCQ8UJzw5RmJta4aMgW9pdpmPaFpYkpmraWF1gYFfRz0lGhMKBwUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAgPGCY+TElgWmF9jpmhj5afopuQgImHpnBgdHx4Wjs3KiYaDgcEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUKDhMpP0dASD9NZnl/o5KWfqePj5Cvl5N8ZWNke1FDSjUqHBIJBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHCw4hMDpQSVBEWWmJnZKNcIaph2p3k66adVNFZF5aTj84JCARDQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBg8VICo6S1JQY4ORaWt2hGtto2tniqV9ZVg2OWBebVtLNR8aFQ4GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcPFyUrO0BMSoONimVdbJ94Y4Bxf42aa1NIUUhTdGNURD4rIxcMBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDhYkKTxCUGl2hXt/aXielmxlaYSRfHhpZmpeZntUVU0/Lx4QCgYCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw4aJCk9SkhYcXuRm2JmhKp1Unuzn5mwk6aSfXdvYEY/PDAaDgoHAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYNGiQsNzguOU9wkpxwdYy1dmR9p62upaKHkX56ZVBWRzgrGhAKBwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEHDxcfKjkqJzJPbYCAdXaJkpx7n7ulm4mDfoFud2ZMPjo2KxsTCwYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQ0YIjAsJiA4UGqQo46GoIuLsKapkJejoZt1dH9YPTE7LzAgFg0FAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYOEyIwNzQtOVd9m6KrpKl8aYx8i2eKm6WWeG54VlEoJSsuGw8JBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIFCxUlKjhLQ0t4d2GPlbC/hGGDZW5ZZYaWmIN0e3BRNCUlHBUMCQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQgOHyg7RlJwX1x+k5+yqYlye3BjaomTpJWWjXFuXVQtIREMCAcEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYLFR8gNEZRXU1XgZa5xI+cdIKDgXiZlZd5ZGteT1Y6OzIVDQkGBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEDBUdJDpMWVFbYoirssKokHyTkJ+GhZWjcVA8MzYvGBQgIRINBgQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwcQGh8yUVlHTXKArp6lln2AjKGQenuboIlgOiwlGRMYISQWDQkFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMJEB0sLURiXltmcKa1o5uSlKyJYmRhf5iVmEMrGRocKickEg0KBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEDBMcKDA+X1tvXmycnsLGsajHd25NXYeRnZpFMyAXECIoJhcRCwQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBg0RIDNBVGJdcGR9fZOuo7HEooB5Y3iOi5qYV0MnERQdJCEcEAkDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYMDx4xQ1NodoaLl5Odkn2aio+ms6Gvm4yZlohJIiAZGCAkFA4JBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCBAcLj5VYnaGoZWDipWhrJqcrbC3raaCh5dyWjk2LSEiIRAKBgMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQYLEh0/RV1oj6GGdm2MuMGntcWotaOZkJd8iGlgPDdDLCkSCQUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQECA8fK01WYIaGaGttd5Woo7qsu6unoqiTg4R6Ujo5NTcpGAkEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBgsWIi1ARWuDblFVaZGWmoiTf6WftqWXk4BuY0o/LyUwIxIKBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgcUFyUpLjdugnNTY3SXsresqnOPo6WmkmxaZXZIOB8aJR4QDgcDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIIFyIoKC00VYJyYniby7ChwbeDmpulk3ZhZWp6Yk4vFiAqHBQKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEECxMeJyItM1CEa3OUv4t0g6O7Z2Z3a39+a09id1pOOSUgJyIVDQYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAgOIygwLj5hgYB5uayQZnyXvXVTZHF5dmdSYF5XRUQyMyYVEw4GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUIDB0wPT9QYISVmpiBgGyEoJ2Ji5qikYhrfXx+X2JORDktGhYNBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFBwkVJkBUXFuJf3aNhG9lja2PXXVib5aDdJKEY2ZiTUMtLB0UDgUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQcGCxQ0SlZWaWVjdZKEeJCtqntqaoSfdWBjhYNqYlBGOx8VDwwEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUHCg0XMT9ERVppfXeNpJGXq8GWeoOEpYljbG9naWdMQjsjFgoIBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIEBgoOHy43O1lnh5Wcn7Owr6aOip+CiZ9/X2BlfHNsVUo1LBgLBQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwYJEyc9ODxXaX6Kj4uZm5iFfZOEk5OhnH5neod5bE9GNCwdDQcDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMGDBwvPUJid2iKkqCnj3p1k4aLl36BpptwbmtudVVALyotIg8GAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECBQsfLTpBYGR8iI2gkKmJY3FuS1RGb6GPe1JBR3VgQDEuLCMRCAMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwUNHiEpQF5UYXCBZ3WkiWVaekVGSVd3lJNYRThVaEMxLSsiDQkEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUHFBMTIjdhTVljfFxRh39hZ1ZbW1R8n51zZlhRVmVLMikvGw4KBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGCw4SGDhMUDtOZ314hYJienFdgG9omoSgfoaGg3RcLigpJxkPCgYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQkJESY1O1FAW22WkphhXJCalpiHj5l+maSKmnJvRSMhJR4jEAkGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUJBxAkNUdKOliNd3V9Z2iWf3KPe5mng42UeJt3flU6LBwcJA8IBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIFBwkNGCxDSENZeIBzZHh2gZGQX2hxtJ2YiI94fWdJODkuLx4RCQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgcLDxozOUBLbHRZU1Fig3qAi15lc5y5tId5a1xEMy44Oy8eFwkDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYKDhEfPUROVWFeV1NUamCgioFPXm2Cf6KNYnJMNDI/RjIwHw8HAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCg4WKjg2V1ZbQ1hxX3CRfU1dS1xygI+fh21sZz01TEo4KhsOBQMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBgkMGzA5N0VRTWxweJGJk2Q3Q2VlboKLvJqjlIJuYlRKOS8TCgYEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUHDRswPzZCWWF4aIt+hYNZNTmHd42OmKekmZZoW1lVSiwaCwgFAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCRAXKT1ET2ZeVluBjo5/bjpDsqi9nKmYh2ZeRVhfS0MjGA0ICAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAsNFCo1KjFLYGpqeJaRfHlIRIq3s5e6mGlbSlpgZ0dCLBgPCAYEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYKDhYlIyk4RHB3XmeOiouNeVmMorWltpZ/UUhHeGNKQy4aFQwHBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCA4TIiItNWdfYHxamICZgI52obCsuYSCf1lNQmpQTDQ0Jh4UDAcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwgQGSYoOVhDU1iLeHB4hpORb5y6sphzXFxUS1FkWk80NSofFg4GAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMGDyApOUFHOU1eknFcWHqcipuHinliVU5PREZVY19TKyYhIRQMBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDBAwjLUM7NDlRZJNufYyUnI6RaHJic1FKVEhIZWVfSy8XGBoSDQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAcOJic6MDM+U2GPfougkIubl4FneqJ+WmNgXGtyZVUwFRYTEg4FAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYMFiMpNj9BN0RQeIR0YVhtbWSGgo+Sl4eAaGFgZGJSLxoZFBIMBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDRYYIzNPY0ZNX3uchGZyZEZTbXWhhp2pj5uGd3BVTjUfEA8RDQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw0THCQxVlZrg4uTmH+Nfnt0W3aZeW+YmqCRkoJ6YVg+GRAPEg8FAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcPFh4jOFNXWFpzaX6LjpChl4FYXW1uk4x/m39acVNZRSMZEBQOBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDBEYJkVUY1tLVE1njamCbqOabW1db21beHGWZ01HSk0pFxYYDQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw4UHzM8QFJSUUNGYndbY2+cjIZ7dGJWUktzgG5GSEBNNCceGAsDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcPFSIoLSxUTFNDR2FpZHGApoeJmHiOcVdWdI+BcWZOUj8rHxkKAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDBkZHyUwQFJSTFNieGqJkqiDZ2yGjn2RcX2ThWRjV047LCUSCAMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw4XGyQrKS1ETFOMj4OkloOkfmJnjZKhoZ6VknFYV0Y9PjAcDgYDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcPGSYqIiIuP1dkk3Z/b2NslaOJYmR2lYeOjZJxXENCMTYgFw4JBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDBQeLiUnKjVgZ4N2dlpeWlRyi3Nig3yKoH6PjmhSNzUvGhEMCgYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgkRHDEzPDdCZX+UjotvbHBZZ4ySbVldc6OLf4V0cFhDKhgRDAsGAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUHDR4vMjlNXXWAg4WDZW5saWyBhpN0anqQnpOEcV9dQiskFhALBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIFCRMiHhwtQGdZZ3+JdHVZVGiZd3JieJWdpZGScW5tXEcuMyYZDwUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQwTGBkaKTZmYG6EemRQS3WTrmhrXHpzpJ+LekhabllMPCYZFg8GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcMEhQTGR44WmpycWVtUW2QkbBURUR2jqSdmWVAV1tIMSUeGxYQBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIGCxIVFxcfIzZTWl2IW1FspodvRU1bYZGen5VVPEJfOiMgGhYTDAYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBgoUGB4lLC0nLTRbZ29IWo1zXV9wd3N6h51+YkU6V1MqIhURCwcEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQKERklLj1BRi5LdIV+YV9ve2yMfJyncnWVeGBeZm1UMSMWEQoGAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEECRAcKTlDUl1SVGuAWFZZd6akhombqX6piIyEYm9aTz4hGRALBgMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAkPHjEzOT1bOVB5XF52aHCTi11qh46bf2hmgX93XkMrHxISDwoFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcPGCMkISo1UlBZa3tzjXRxh5dqao+IZV9UQUNuY14/LB8XFRENBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIIDBEWHB0oPDtFWnVtWVZunJ53eIKTmHhGUkFGRz1CSkYlGhoXDQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBggMERUmKDkrL0N0h1lIR3iEYq6vp62JUWBhW0xBNClAMiwjGAoEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUIDhUcMDcoKi5CWo9dQERoWFKLk4iOpmlpkW1dUUsrLTcoHhUKBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBwwSHy0+MjVHVE51WVpfV1pXcYFthY2Qmod7dXNcNSgkGhgOCQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAgQFyUwOEFPW3RjZI6Om2haYYuvj5eJk4WDempoYDU2JxQLCQcEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUJFB8rNzNQZW5pW1dkjnqtgJKop6qGfpucg1pWW2JIPC0TCgoIBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIECRIfNkFOWGNeXjxGW2BdjqqNoparo6iqopFjYWNPQTUxIxEPDAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQsTJSo+Qk9aaWY5P0hMYI2xn4OnrKOth3+ViXxnaTYhJSodFAgDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUMGCYrNkBIXHBnSERgZomis35XgZuuu415fnJoZ1Y4LSYnHhQHAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCxYkKC5ASGRmgGVNUXGytJJfeYysrpWAcFBmeXRHPzIgHh4TCQMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBg0UGjQvNTxKSl2GU2absKBzcbqqs66wkH9lZnR4UElBJB4YEAUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUOERorPT1GT0xpfGh0iKmHkZGxvbSsvo+BbGB7eFlUOSwiEQoDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIFDRQaIzY9QFFshm2Bjpint7mQo8GeubycdGJTa31hUjglJRMJBAIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBg0ZJi03T1xgeHWQpqytr5u4foqepKexmWRWVV9lZk9CMSMYCwUDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgcOFSAyOEFPan9sgXRxmbq/uYZ9f5CIv6VwaFtQZGlLQTgnIBIJBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHChMmMy0xRGSEbXdff6Giur6XpZutmqa8k4h/X39kXk0vKSIXDgYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAkQJSorO0pZenZuaom9opa6sLWmr8e3rZWUoo9bTlw4KiAXFg0GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQIDyYjMUlbamJ3bGOhg3N9ipq1raKtvrmlqp2IY0piKyYZExEMBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBw0ZMEJQQkhKU15qsmNdZH2akKCotIiup5uYe0pZTS8iFRcUDQYCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQ4XHDA7Pzo3RFyFpXpgVnihrJ2of4GAk6KYjXtMVlc2Ih8eGA4GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQHECQxPjckLElpmJaFZmNyrYqmn4togZShfGdzemheSS8vGxMKBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECBgsUK0AzKDBniXF8gniFk7SnhICAlZBveZZrjWljTzIpKRkOCQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwcMEyM1OTw+enNqfLKppKewnIJXa6BwWm2RjXNQPzwmJDAXCwgEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQLEh0nLjBIXW5bXW+RrqSDjqNmVZF1W2GClYtwQzU2LzMoEwYEAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFDBEWGh43TlY+QU9onZKAb32NYWCUlnZ1lYd+hTorMkozGA8JBgIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQgIDBYeNlRGRFdLUYydhXZjbX+FmpuVi3uHjXlHLjpQLxwSDgoDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMEBhMTHj9UQ05gWFFff5lvUW2EmoeAgYqWgpCBUT1FOjwnFA4IBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDAwcTFRIwTT1MX1ZScGuch2tsa2eNnJCYj3Rqc3BQRTcwKBIMBwUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwIGERsYOEA+RVJUUkZgeJ5yYWFgZpOGjZBbYX5tXVNBMyoRCwgGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMCBw4bIDNFQS9TRDUwRluUkXSOc1lnhoB6ZIWDTz5KQTYpFAwJBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECAgYKFyUqPj0wRz8mPl5PV3KWiYBddIWLk4hsYUM8NS05JBkPDAcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAUHCxEYHzVRTzgxMjpoRTt3i2l9fHx8kIJycnZkUj06NzMlGw0HAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMEBQkTFRYsUlIwLjJYXjdDenB7W0RJcZSMgH19eWVcTjEpIBUOBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBggNFhknR1BXQzgoO049Ypd8dW1fVVd5i4pogVhNOjU4KRwPCQYCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQoSHSEhMkxYWEtAQE1eZGeUbnCCm5uWjoCSgm5QODEiNysbDggFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQULFBkqKCw+XGZQSmZxjpiQmmudp3qHc1JgY21hUzg7KywyHg8IBAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFChUWLTQ4NVpkS1aHf4Odj51wmnlmbGBWXF9VOj4uOiosLhsOCQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQwUFy8vLjtQV2tuZXeDlY+acY9WRVJgcWNcVTgxKjcvKSskEQwFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUNFR0vO0A3QDpBcYF2dZl7cXlzU1BdZ2l0bG5ORDsyMyYgJBsQBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGCxYcKDxDNDEnP1plS1GDdmuNd3WEcHh3l6duWmBeTT8sIR0WDAUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBgsQFig9REU7KjZQXFZBhJqFcpN+joqWkKWHZIN6R0c/OjAfDwgEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgMIDBIhNUZXOi9GenaBVmGVk3SsmY+EkqWSknKBdz88PkAwJxUKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDCAsVITo6QjkuVIOShm5ag5F4haZqaXtvi6adcWxCODk1KyQZCwUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwcMGCsgIjQ7OmORc4SXcIx1aH6wcmplfJykmoZaPz9LQyUdGQ8HAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMHDx0fICQ1OkNti4x9gnyCiWpwr46BZ5Gwh3xjRzczPTcpGxYQCAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDCBMfHRYbJz5chpKRkV5ccY52hKeNk7CvhWxIRltPQT0+KhoTEAcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAgUGBgVGCtCaISSmHdLV5eJdZanmqSgf1tMOj9efGhSRTYhEw4HAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQGEyAgGyA5X11/lIBfWX6aUEOQp6F9h4ZmcWJgg2FaVTQpJxMNBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBw8kJx8rNVJkgJxyXGebiVAml7yJiXaLfpeYjmlka1AwJiQaDwYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAgRHi0sQ0xmi4CEcWqLh15KM6+jtqeokZyomo5wcWZWPisaFRAGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgQKEhwyPVVfdHx5eHejpaORdluJeJOhopeMlIh7imxqTUE2IhYNBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIFCxUbKzVBXm11ZJWZo4V6gqOXjWRcX4iOpoR/lXl3Zzs9Mx0SDAcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQwWHiMwREJPaGSOn5h0X2xxc3hOR1l5bm9ZY3qCbmBFPy8gFA8GAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYOFyEiKDdFUXWWjoKha1NQWm1wQ09hjHpUSWJvdnNRLiwsIRcMBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCxEgIiYzTnpxcGp1noGMhZCVbVhraXd4WFBgd3ZoRywkIx8RCgQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgwTISk0O1ZVWmVYfZ+MgJCOfYx+opNsYVJYUnt0bmBMNSMdFAgEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQcPFyAiKzlfVVhVX2dqcG6DjIi0rKSre3RwamR3Z1o4MzcjIxMIBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGDxcdJCwwSGpUV2JXSFBckX57rJqvnZBvmYVTS0I0JiAlHxgWCwQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQ4RGyYvMDZpeGJrZ1JBVH2IjqWPloKUem6QZ1U+LiIhJyUfDwsGAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUOEx0oMjA7RnhyYW9saHuMgZJ6X2eEdHh+mnhjZUM5MSoiGwwKBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFDxcgKDlCOTxZiZigm3p/dl9UWT5UamR4moyAZV1eRzklHhkMCwUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAwZJzJHUUM+Xmtrcn+Vc1BSTnFbaINjUnV0YEdOS01LMikfEAoHAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMKFSYxQFViXWF2ZlqOhGI4PlehcWpPPz5JSkJBNUFTSzUlFw8IBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCREhKCgvSm1wfoeEjYVUU0luf4h8RDArQUdAV0lVYUUqGBINCgUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQgOFyAjLUJRSFdiamWQY1NYf150m1sqIzVSbX5obEYvGxYPDAkEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYMExgYHDNIR2JJNEhXcI2LbFVXY5VwNyg0RmB1aGA6MRwcFhIMBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFDxETEBYxUlpuW05ISGtaTlA8UV6AjE5HP0l9e1BNNSktLyMXDQcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBA4QFREUKzlfYW9obExGTU5jR1NUa4VqbGhpe2RDSkYwNCQeGA0GAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYJDBEXHSpHX1VlYnttYX2Cd15GRlR7eFZ7eGhfWllMSzYgGRIOBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIEBw0PIDM/S0ZITUJCY4eMjIaQJTxuUkg9YWNmeVhESTYsIhgWDQUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwkMEh0tN0pFQzszP01ca3JfXSNKW1phQGpYYntgMjEwOCcgGQ4GAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQNExMmJyc0LS0nNy82VWVVQ1w7WXKOXkdyY29qSToqKzQyJRgOBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFChAZKB4eJCImMkVHWWJgdVJcbph2i09XVFt6g0MwNUE6JyEZDAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAsVGCcdJyQYJC5NUGZ0amRJVF2ZhZGKcEhhcHZSNT1LPSYbGAwEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUIDRkkIC4qHiIxSnZvdFlESF1jeWpQe5iGcoJ6VmxRUTonHBIMBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCgwdKSE0QTEoLlSSg45ybWWOj2JJRVthdYWCcGNqZUwvGBMPDQYCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgsOGiw4SENCQUBWgoWImZ6QnZRnRzI7QniDbUpecl9EJxURDw4HAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYNExcnOT85TFx7gm1QX3B6j4l8XDQsNF1yil5Sb21iPisYGhIMBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDhMWHzpHMDleWU5JSWFTcaCmcnZVU05lgX6CgXlIRDkxJxoVEAYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQoXFyE2QC86V2ZkZHFlXZyIkZtsfXFWZ11sd3FjPUM8OjAfEwoFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgULFiEvOj5LTnBsfHOnoJ53Z3CSiG1gUV1xYWx7aE5STUAjFBEKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFChEYICY1T2RWaoWUjH1yblVgc51VRUqAhItmV1lnW0cwIRUTCQQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQgPExEhO1VhVlFpj4KUcYRfb4yXWTxIeIliNT5VTVRGMSYfFwoDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMHERAOGixOYFhRZY6PhZSHo5aYjVlKM1xvRzElQ0tVTT0tIBYJAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECBhETDhUeOVlrb2R3Y09benxlk4JsU2x7eFMsLjNKRUIyJhwVDQYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwYQExUcIjlibW9ofF5aR1FiUISNhY+GgHh8NSsyQDQpMS0cEQoFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUKExgZFh9NXGFwV2JhV00+OUhziJGFWnx+d1RLRz8uLDAoIRQJBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIGDRchJR8nQmVZUE01S2NXSDgpfI+PdERxeFxwcWVDSDs+Jh8YCAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBw0XISkvNkxcZVZhSUlcTzU5PYKIeGpZZnlGN2JkWk01Jx8hFQkDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYOFhkoP0ZVYGp2dlpOWFRJOE6JYV9qfn5sOTBna15AJiYlIBIIAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFCxcXIzJCU1xkgYyIZVBhTzxCdW9jh4iPXDkzVmxSPSYpJSISBgMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBg0ZKCs2QENOY4NpcoFjaIlkSI6WlpZydGFQRkpZVUI3JyQgEwkDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgUNFBcoQUA5Lkd5cHSbnn6Fj2ZteIeNX2hhRzc4WEo7PDMuJBYOBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIGDxQXJUFJPDg6WnheX19bYl99T19ximpbamo5OEtQSFA7KBkVDgcBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBw0TFRwuU0RNS2t/UltqZ1JTWElfdnJreHFWQ0psbFpIMCMaGg0GAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYPDxMcKkhcWmOAiW1jiIphbntEW4CFaVNSQT5Qe09HPSsoJBcLBgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDxQVHSRGWm5zkaeEc52yo4elYmOdl35XQkdNS1hgOi8wLiIVDQYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQ0RFR00V1lwiIWMg4qvlqK0r5qPnp6ih2pzc1ZQcD4rJjAkEwsGAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUOExcjRldpaGqMh4WnmHqIsqOKo6GfppGck4FsYVssIyApIRMKBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEFDBUXKEVCbFxYbYGUqZN5g4mypailmaKKlKGPeX1PMiogJyUTCwQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQwRHS87RWxiYmRwoKGFXWZxg2Cal3J5bn+ZmXduUD46MiUcFw0EAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYIDRwyLTlffmpmZZ+lcXqDgJ8+TFNST1Bvm497YlVNQDYpFhQNBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBQoXMjExQ3SIgX2voH2CtrO4MUhRUENOSV9ZenphVz8zKBsZCwUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAcLGzAqND1Ta5+Vt6aSqcW2rzVmWEUuOj9SVm9xW1FFKCYkEQoGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgYKER8sMTszOVp8qLCWtcStm7FZX1BGNDtFaIl3UlxOPCMqJBQLBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGDRIbN0dNQjZGYFqGh6zHrZWZYIRfUlJNU2+LbUhjWzwvLR4RDAYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQwaJTFJTEhCTk5aZ4W5sre8xJGTkG52e4eUZFxASFtFMycbDQkGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQULFBwwQkpQUl5QY3CGm7emwriScnuKnY2fj1dSPlFVSSsiEg0GBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEBw4XJzVGXmaFdXRscqq1lLWlindqlIiMjX5rWEFPWEQyJBEIBAMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAkMFSUyUlZmdZqbY22RpbS5uEpQW4iLl4+Pcm5GPVk7KxgQCQUDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQKEhgkPUE3OU5qnYl6nbSupJA0LkJXcHmRlH10W0lJRjkhFQoGAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDRklLDUvOS48Sn6ropuOeYiDNzAuMENgh5J+eHVBNkQ2Lh4SCAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBgsTHiAoNyomMENzpZONrIF7f0dROC08ZHiTaF1zOywtJiEfFg0EAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgQHCxEcMD5ASDhAa6OZhZOXj5NvcVg9XICcXTtOaldMKyciGhQMBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDBQkOHzJCSVRLP3WihG55lJuEhYdbQ1CNYTkvNThKUkY1LB0NCwQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAYNFyAzS1ZcUkdqnWpRVYp7Y4Vud1Fqj0UmLCsnLDU7NyscDQcEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQJFCEsPkxcY2dPTpNvbIOseVmHfnR2i1svLjM5OkM4QywmGg0IAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGDRQZHitMT2V8XGCXj5SKrXdqeJWXk4NYOTpJSEo8NTU0Lh0QBwMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBQ4QFRMZQVVkbYl+oaR2kKGFa46djIyUdjs6RWVkSy8rNCYdFAoEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYNFBwWGzhabWxclZONiKCnm5WhlJ2fkmFfUVNqYmBMSzklGA8IBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIGDhYeHilDTldWVVl2nKaSsKB3do2qnal/jXtrfXphTDsxLB4SCgUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAoTHi0/Q0daRUd0gJaQnZWLd2uKh5Wml6aSd41eQzEwISMfEQoGAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQJFB4jPTpTUlJRUll6h6GegnhlipKkpKykqqF9UzQoKR0gIRANBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEChIgIS45W2NzZ1JffaSlqoWGZaKcsbO9rKmgd0pCNS0kICAQCQUCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAkRJCQjNVhSZml0e5KokIqLlg==",
  );
  const rock = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  });
  for (const offset of [0, 43]) {
    const geo = new T.PlaneGeometry(40, 510, 20, 255);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position,
      colors = [];
    for (let i = 0; i < pos.count; i++) {
      const h =
        heights.charCodeAt(Math.floor(i / 21) * 64 + offset + (i % 21)) / 10;
      pos.setY(i, h - 0.65);
      const color = new T.Color(0x657e55)
        .lerp(new T.Color(0xa98b6b), Math.min(1, h / 9))
        .lerp(new T.Color(0xe2cba7), Math.max(0, (h - 10) / 11));
      colors.push(color.r, color.g, color.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const ridge = obj(game, new T.Mesh(geo, rock), offset * 2 - 44, 0, 177);
    ridge.receiveShadow = true;
  }
}
