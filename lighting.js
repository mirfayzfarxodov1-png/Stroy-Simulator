// Lighting and materials for the street and shop. Load only after the scene is built.
const looks = ["Tejamkor", "Muvozanatli", "Yuqori"];
let quality = matchMedia("(pointer:coarse)").matches ? 0 : 1;
try {
  const key = localStorage.getItem("stroyQuality");
  if (["0", "1", "2"].includes(key)) quality = Number(key);
} catch {}
const surfaces = [];
let reflection,
  wetness = 0;
function configureGraphics(level) {
  quality = level;
  try {
    localStorage.setItem("stroyQuality", String(level));
  } catch {}
  if (R.isWebGLRenderer) {
    R.shadowMap.enabled = level > 0;
    const size = level === 2 ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    for (const entry of surfaces) {
      entry.mat.normalMap = level ? entry.normal : null;
      entry.mat.needsUpdate = true;
    }
    R.stroyLimit = [0.88, 1.25, 1.85][level];
    onresize();
  }
}
function graphicsMenu() {
  modal(
    "Grafika · " + (R.mode || "Canvas") + (pace23.slow ? " · "+pace23.hz+" RAF/s" : R.fps ? " · " + R.fps + " FPS" : ""),
    R.isWebGLRenderer
      ? (R.software
          ? "<p>WebGL protsessorda ishlayapti. Brauzer sozlamalarida grafik tezlashtirishni tekshiring. N bilan haqiqiy FPSni ko‘ring.</p>"
          : "") +
          '<div class="presets">' +
          looks
            .map(
              (name, i) =>
                '<button class="' +
                (quality === i ? "play" : "") +
                '" onclick="configureGraphics(' +
                i +
                ');panel.close()">' +
                name +
                "<small>" +
                [
                  "Kamroq piksel, dinamik soyalar o‘chiq",
                  "Yuzalar relyefi va yumshoq soyalar",
                  "Aniq soyalar va yomg‘irda akslar",
                ][i] +
                "</small></button>",
            )
            .join("") +
          "</div>" +
          '<button onclick="detailToggle()">1 mln+ • Yaqin personaj va har bir qo‘l · ' +
          (detailEnabled
            ? detailReady
              ? "Yoqilgan"
              : "Tayyorlanmoqda"
            : "O‘chiq") +
          "</button><small>Kuchli GPU uchun. N — FPS ko‘rsatkichi</small>"
      : "<p>Bu brauzer WebGL kontekstini bermadi. Hozir Canvas ishlayapti. WebGL uchun o‘yinni alohida Chrome yoki Edge oynasida oching.</p><small id='gpuStatus23'></small>" +
        (!s ? '<button onclick="location.reload()">WebGL’ni qayta tekshirish</button>' : ""),
  );
  if ($("gpuStatus23")) $("gpuStatus23").textContent = glError23.slice(0,150);
}
function tillPractice(challenge = false) {
  start(1);
  introUntil = 0;
  const player = s.ps[0];
  Object.assign(player, { x: -2.15, z: -5.45, face: 0 });
  yaw = Math.PI;
  pitch = -0.19;
  const basket = [1, 10, 13].map((g, i) => ({
    g,
    bar: ["24000017", "24000024", "24000031"][i],
    price: Sim.goods[g][2],
    given: 0,
  }));
  s.serial = 3;
  s.customer = {
    x: -2,
    z: -2.55,
    stage: "scan",
    want: 1,
    basket,
    count: 3,
    scanned: 0,
    subtotal: 0,
    item: basket[0],
    price: basket.reduce((n, l) => n + l.price, 0),
  };
  if (challenge === true) Sim.labelLesson30(s);
  act("seat");
  checkout();
}
if (R.isWebGLRenderer) {
  const loader = new T.TextureLoader();
  const texture = (name, type, x, z) => {
    const map = loader.load("textures/" + name + "-" + type + ".webp");
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(x, z);
    map.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy());
    if (type === "Diffuse") map.colorSpace = T.SRGBColorSpace;
    return map;
  };
  function finish(mat, name, x, z, tint, strength, outside = false) {
    if (!mat) return;
    mat.map = texture(name, "Diffuse", x, z);
    mat.bumpMap = null;
    mat.color.setHex(tint);
    mat.roughness = 0.78;
    mat.metalness = 0;
    mat.envMapIntensity = 0.18;
    const normal = texture(name, "nor_gl", x, z);
    mat.normalScale.setScalar(strength);
    surfaces.push({ mat, normal, outside });
  }
  finish(mats.get(0x495467), "asphalt_02", 3, 4, 0xbec9d4, 0.68, true);
  finish(mats.get(0xcac6b9), "concrete_floor_02", 2, 4, 0xe2d9ca, 0.55, true);
  const forecourt = new T.MeshStandardMaterial();
  town.traverse((o) => {
    if (o.material === mats.get(0xc3b7a6)) o.material = forecourt;
  });
  finish(forecourt, "concrete_floor_02", 7, 4, 0xe8ddce, 0.6, true);
  finish(paintBank.get("c3c7ca"), "concrete_floor_02", 3, 2, 0xe7ebf0, 0.25);
  finish(paintBank.get("b6aba0"), "grey_plaster", 2, 2, 0xd4c3b1, 0.7);
  finish(paintBank.get("224653"), "grey_plaster", 3, 1, 0x508293, 0.55);
  finish(paintBank.get("252934"), "wood_table_001", 2, 1, 0x404047, 0.29);
  finish(paintBank.get("b47244"), "wood_table_001", 1, 1, 0xc69573, 0.75);
  const brass = paintBank.get("152935");
  brass.roughness = 0.41;
  brass.metalness = 0.26;
  // Keep emissive strips and screen textures independent of exposure.
  for (const col of ["ffe9be", "ffebc5", "fceac8"]) {
    const mat = paintBank.get(col);
    if (mat) mat.toneMapped = false;
  }
  configureGraphics(quality);
}
function renderClimate(dt, sunset) {
  if (!R.isWebGLRenderer) return;
  wetness = T.MathUtils.damp(
    wetness,
    climate.cloud,
    climate.cloud > wetness ? 1.3 : 0.17,
    dt,
  );
  for (const { mat, outside } of surfaces)
    if (outside) {
      mat.roughness = 0.83 - 0.38 * wetness;
      mat.envMapIntensity = 0.17 + 0.34 * wetness;
    }
  sun.color.set(0xffeed7).lerp(new T.Color(0xff9852), sunset);
  if (reflection) {
    reflection.visible =
      quality === 2 &&
      R.detail >= 0.9 &&
      !vr.active &&
      wetness > 0.12 &&
      game.visible &&
      cam.position.z < 14;
    reflection.material.uniforms.water.value = wetness;
  }
}

if (R.isWebGLRenderer && R.extensions.has("EXT_color_buffer_float")) {
  const shader = T.Reflector.ReflectorShader;
  const puddleShader = {
    ...shader,
    uniforms: {
      ...shader.uniforms,
      water: { value: 0 },
      mask: { value: null },
    },
    vertexShader:
      "varying vec2 groundUV;\n" +
      shader.vertexShader.replace(
        "vUv = textureMatrix",
        "groundUV = uv; vUv = textureMatrix",
      ),
    fragmentShader:
      "uniform float water; uniform sampler2D mask; varying vec2 groundUV;\n" +
      shader.fragmentShader
        .replace(
          "vec4 base = texture2DProj( tDiffuse, vUv );",
          `
       vec4 sampleUV=vUv;
       vec3 grit=texture2D(mask,groundUV*vec2(5.,1.)).rgb;
       sampleUV.xy+=(grit.rg-.5)*.021*vUv.w;
       vec4 base=texture2DProj(tDiffuse,sampleUV);
       float edge=smoothstep(0.,.075,min(groundUV.x,1.-groundUV.x))*smoothstep(0.,.12,min(groundUV.y,1.-groundUV.y));
       float coverage=edge*smoothstep(.15,.9,water)*(.23+.27*grit.b);
     `,
        )
        .replace("base.rgb, color ), 1.0", "base.rgb, color ), coverage"),
  };
  reflection = new T.Reflector(new T.PlaneGeometry(16, 3.9), {
    shader: puddleShader,
    textureWidth: 512,
    textureHeight: 384,
    multisample: 0,
    color: 0x92a5b4,
    clipBias: 0.003,
  });
  reflection.material.uniforms.mask.value = surfaces[0].normal;
  reflection.material.transparent = true;
  reflection.material.depthWrite = false;
  reflection.rotation.x = -Math.PI / 2;
  reflection.position.set(0, -0.002, 1);
  reflection.visible = false;
  game.add(reflection);
}
