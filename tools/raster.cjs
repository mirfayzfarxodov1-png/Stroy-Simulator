// Compare CPU projection + raster cost, excluding browser composition.
const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert/strict");
global.THREE = global.T = require("../three.min.js");
global.window = global;
const pen = {
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData(frame) {
    this.frame = frame;
  },
  drawImage() {},
};
global.document = { createElement: () => ({ getContext: () => pen }) };
require("../loader.js");
const src = fs.readFileSync(process.argv[2] || "fleet.js", "utf8");
vm.runInThisContext(
  src.slice(
    src.indexOf("const spriteCache"),
    src.indexOf("function animateGloves"),
  ),
);
async function run() {
  const camera = new T.PerspectiveCamera(74, 1.5, 0.1, 115);
  camera.updateMatrixWorld();
  for (const name of ["arava", "glove"]) {
    const bytes = fs.readFileSync("models/" + name + ".glb");
    const { scene, animations } = await new GLTFLibrary().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
      "",
    );
    if (name === "glove") {
      assert.equal(animations[0].name, "Grip");
      assert.equal(animations[0].tracks.length, 15);
      scene.userData.glove = true;
    }
    scene.traverse((o) => {
      if (o.isMesh)
        for (const attr of ["position", "normal"]) {
          const a = o.geometry.attributes[attr];
          if (a.isInterleavedBufferAttribute)
            o.geometry.setAttribute(attr, a.clone());
        }
    });
    let times = [];
    for (let i = 0; i < 65; i++) {
      scene.position.set(
        0.01 * Math.sin(i),
        name === "arava" ? -1.2 : 0,
        name === "arava" ? -2.6 : -0.57,
      );
      scene.rotation.y = 0.15 * Math.sin(i * 0.1);
      scene.updateMatrixWorld();
      const list = [],
        t = performance.now();
      paintModel(scene, camera, 1200, 800, 530, list, pen);
      if (i >= 15) times.push(performance.now() - t);
      assert.equal(list.length, 1);
      list[0][1]();
    }
    assert(pen.frame.data.some((x) => x));
    console.log(
      name,
      "median ms",
      times.sort((a, b) => a - b)[25].toFixed(2),
      "tile pixels",
      pen.frame.data.length / 4,
    );
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
