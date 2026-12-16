// Three.js r160 RoomEnvironment (MIT, THREE-LICENSE.txt)
const StudioRoom = (() => {
  /**
   * https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/three-components/EnvironmentScene.ts
   */

  const {
    BackSide,
    BoxGeometry,
    Mesh,
    MeshBasicMaterial,
    MeshStandardMaterial,
    PointLight,
    Scene,
  } = THREE;

  class RoomEnvironment extends Scene {
    constructor(renderer = null) {
      super();

      const geometry = new BoxGeometry();
      geometry.deleteAttribute("uv");

      const roomMaterial = new MeshStandardMaterial({ side: BackSide });
      const boxMaterial = new MeshStandardMaterial();

      let intensity = 5;

      if (renderer !== null && renderer._useLegacyLights === false)
        intensity = 900;

      const mainLight = new PointLight(0xffffff, intensity, 28, 2);
      mainLight.position.set(0.418, 16.199, 0.3);
      this.add(mainLight);

      const room = new Mesh(geometry, roomMaterial);
      room.position.set(-0.757, 13.219, 0.717);
      room.scale.set(31.713, 28.305, 28.591);
      this.add(room);

      const box1 = new Mesh(geometry, boxMaterial);
      box1.position.set(-10.906, 2.009, 1.846);
      box1.rotation.set(0, -0.195, 0);
      box1.scale.set(2.328, 7.905, 4.651);
      this.add(box1);

      const box2 = new Mesh(geometry, boxMaterial);
      box2.position.set(-5.607, -0.754, -0.758);
      box2.rotation.set(0, 0.994, 0);
      box2.scale.set(1.97, 1.534, 3.955);
      this.add(box2);

      const box3 = new Mesh(geometry, boxMaterial);
      box3.position.set(6.167, 0.857, 7.803);
      box3.rotation.set(0, 0.561, 0);
      box3.scale.set(3.927, 6.285, 3.687);
      this.add(box3);

      const box4 = new Mesh(geometry, boxMaterial);
      box4.position.set(-2.017, 0.018, 6.124);
      box4.rotation.set(0, 0.333, 0);
      box4.scale.set(2.002, 4.566, 2.064);
      this.add(box4);

      const box5 = new Mesh(geometry, boxMaterial);
      box5.position.set(2.291, -0.756, -2.621);
      box5.rotation.set(0, -0.286, 0);
      box5.scale.set(1.546, 1.552, 1.496);
      this.add(box5);

      const box6 = new Mesh(geometry, boxMaterial);
      box6.position.set(-2.193, -0.369, -5.547);
      box6.rotation.set(0, 0.516, 0);
      box6.scale.set(3.875, 3.487, 2.986);
      this.add(box6);

      // -x right
      const light1 = new Mesh(geometry, createAreaLightMaterial(50));
      light1.position.set(-16.116, 14.37, 8.208);
      light1.scale.set(0.1, 2.428, 2.739);
      this.add(light1);

      // -x left
      const light2 = new Mesh(geometry, createAreaLightMaterial(50));
      light2.position.set(-16.109, 18.021, -8.207);
      light2.scale.set(0.1, 2.425, 2.751);
      this.add(light2);

      // +x
      const light3 = new Mesh(geometry, createAreaLightMaterial(17));
      light3.position.set(14.904, 12.198, -1.832);
      light3.scale.set(0.15, 4.265, 6.331);
      this.add(light3);

      // +z
      const light4 = new Mesh(geometry, createAreaLightMaterial(43));
      light4.position.set(-0.462, 8.89, 14.52);
      light4.scale.set(4.38, 5.441, 0.088);
      this.add(light4);

      // -z
      const light5 = new Mesh(geometry, createAreaLightMaterial(20));
      light5.position.set(3.235, 11.486, -12.541);
      light5.scale.set(2.5, 2.0, 0.1);
      this.add(light5);

      // +y
      const light6 = new Mesh(geometry, createAreaLightMaterial(100));
      light6.position.set(0.0, 20.0, 0.0);
      light6.scale.set(1.0, 0.1, 1.0);
      this.add(light6);
    }

    dispose() {
      const resources = new Set();

      this.traverse((object) => {
        if (object.isMesh) {
          resources.add(object.geometry);
          resources.add(object.material);
        }
      });

      for (const resource of resources) {
        resource.dispose();
      }
    }
  }

  function createAreaLightMaterial(intensity) {
    const material = new MeshBasicMaterial();
    material.color.setScalar(intensity);
    return material;
  }

  return RoomEnvironment;
})();
const decor = [],
  pennants = [];
function installDecor(key, scene) {
  const items =
    key === "fan"
      ? [
          [game, 2.65, -1.14, 0.91],
          [intro, 3.83, -0.1, 1.08],
        ]
      : [
          [game, -3.26, -0.35, 1.08],
          [game, 3.52, -0.21, 0.92],
          [intro, -1.62, 0.91, 1.24],
          [intro, 4.66, 1.4, 1.1],
        ];
  for (const [parent, x, z, k] of items) {
    const a = group(parent, x, 0.015, z);
    a.scale.setScalar(k);
    installModel(a, scene, key);
    decor.push({ a, ...importedModels.get(a) });
    shade(a, 0, 0, 0.92, 0.59);
  }
}
const tones23 = new WeakMap(), sunlight23 = new T.Color(0xffefd1);
function softFill(ctx, o, x, y, rx, ry, c) {
  if (o.material === shadow) return "#31203542";
  let palette = tones23.get(c);
  if (!palette || !palette.base.equals(c)) {
    palette = {base:c.clone(),mid:c.getStyle(),light:c.clone().lerp(sunlight23,.18).getStyle(),
               dark:c.clone().multiplyScalar(.48).getStyle()};
    tones23.set(c,palette);
  }
  if (rx < 5 || ry < 4) return palette.mid;
  const g =
    o.geometry === cyl
      ? ctx.createLinearGradient(x - rx, y, x + rx, y)
      : ctx.createRadialGradient(
          x - rx * 0.27,
          y - ry * 0.48,
          0,
          x,
          y,
          Math.max(rx, ry) * 1.16,
        );
  g.addColorStop(0,palette.light);
  g.addColorStop(.54,palette.mid);
  g.addColorStop(1,palette.dark);
  return g;
}
function grain(floor) {
  const paper = document.createElement("canvas");
  paper.width = paper.height = 256;
  const ctx = paper.getContext("2d"),
    img = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const v = floor ? x : y,
        u = floor ? y : x;
      const grain =
        v + 4 * terrainNoise(u / 126, v / 40) + Math.sin(u * 0.026) * 1.7;
      const value =
        224 +
        9 * terrainNoise(u / 20, v / 2) +
        13 * Math.sin(grain * 1.7) +
        6 * terrainNoise(x, y);
      img.data.set([value, value * 0.97, value * 0.91, 255], (y * 256 + x) * 4);
    }
  ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(paper);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
if (R.isWebGLRenderer) {
  const pmrem = new T.PMREMGenerator(R),
    room = new StudioRoom(R);
  world.environment = pmrem.fromScene(room, 0.038).texture;
  room.dispose();
  pmrem.dispose();
  for (const [id, mat] of mats)
    if (mat.isMeshStandardMaterial) {
      mat.envMapIntensity = 0.15;
      if (id === wood || id === 0xb89472) {
        mat.map = grain(id !== wood);
        mat.bumpMap = mat.map;
        mat.bumpScale = 0.009;
        mat.roughness = 0.55;
      }
      if (id === 0x486875 || id === 0x458dbb) {
        mat.roughness = 0.16;
        mat.metalness = 0.36;
        mat.envMapIntensity = 0.75;
      }
      if (id === 0x495467) {
        mat.map ??= mineral(256, "street");
        mat.bumpMap = mat.map;
        mat.bumpScale = 0.025;
        mat.map.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      }
    }
  const wire = new T.MeshStandardMaterial({ color: 0x533f31 });
  for (const [p, x, y, z] of [
    [intro, 1, 5.85, -2.3],
    [game, 0, 5.9, 16],
  ]) {
    const at = (x) => y - 0.85 + (0.85 * x * x) / 25;
    const cable = new T.CatmullRomCurve3(
      Array.from({ length: 11 }, (_, j) => new T.Vector3(j - 5, at(j - 5), 0)),
    );
    obj(
      p,
      new T.Mesh(new T.TubeGeometry(cable, 26, 0.012, 6, false), wire),
      x,
      0,
      z,
    );
    for (let j = -7; j <= 7; j++) {
      const u = j * 0.625,
        shape = new T.Shape();
      shape.moveTo(-0.23, 0);
      shape.lineTo(0.23, 0);
      shape.lineTo(0, -0.43);
      const flag = obj(
        p,
        new T.Mesh(
          new T.ShapeGeometry(shape),
          new T.MeshStandardMaterial({
            color: [red, white, green, yellow, blue][(j + 10) % 5],
            side: T.DoubleSide,
          }),
        ),
        x + u,
        at(u),
        z,
      );
      flag.rotation.z = 0.067 * u;
      pennants.push(flag);
    }
  }
}
let spin = 0;
function streetLife(t, dt) {
  const wind = climate.cloud + (s?.weather === 3 ? 1 : 0);
  spin = (spin + dt * (s?.open ? 11 : 4.1)) % (2 * Math.PI);
  for (const { a, key, nodes: n } of decor) {
    if (!a.parent.visible) continue;
    if(a.parent===game && a.position.x>0){
      if(key==="fan"){
        a.position.x=s.wide?7.04:2.65;
        a.position.z=s.wide?-5.55:-1.14;
      }else a.position.x=s.wide?7.65:3.52;
    }
    if (key === "fan") {
      n.Guard.rotation.y = -0.24 + 0.52 * Math.sin(t * 1.26);
      n.Rotor.rotation.z = spin;
    } else
      for (let i = 0; i < 3; i++)
        n["Stem" + i].rotation.z =
          (0.08 + 0.155 * wind) *
          Math.sin(t * (2.7 + wind) + a.position.x + i * 0.57);
  }
  for (const f of pennants)
    f.rotation.x =
      0.22 +
      wind * 0.34 +
      (0.19 + wind * 0.17) * Math.sin(f.position.x * 1.5 + t * 4.3);
  if (!R.isWebGLRenderer) return;
  const wet = climate.cloud,
    night = climate.night,
    street = mats.get(0x495467);
  street.color.setHex(0xb3becf).multiplyScalar(1 - wet * 0.28);
  const bulbs = mats.get(0xffebc5);
  if (bulbs) {
    bulbs.emissive.setHex(0xffc377);
    bulbs.emissiveIntensity = 0.16 + night * 1.8 + wet * 0.55;
  }
  skyLamp.groundColor
    .setHex(0xffd7ab)
    .lerp(new T.Color(0x464663), Math.max(night, wet * 0.7));
}
