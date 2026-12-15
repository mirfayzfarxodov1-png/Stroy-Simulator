const fs = require("node:fs"),
  assert = require("node:assert/strict");
global.window = global;
global.THREE = require("../three.min.js");
require("../loader.js");
const refine = require("../detail.js");
(async () => {
  for (const [key, steps] of [
    ["foreman", 10],
    ["glove", 13],
  ]) {
    const raw = fs.readFileSync("models/" + key + ".glb");
    const { scene } = await new GLTFLibrary().parseAsync(
      raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
      "",
    );
    let faces = 0;
    scene.traverse((m) => {
      if (!m.isMesh) return;
      const attr = (k) => {
        const a = m.geometry.attributes[k];
        return a.isInterleavedBufferAttribute ? a.clone().array : a.array;
      };
      const {
        pos,
        norm,
        faces: idx,
      } = refine({
        p: attr("position"),
        n: attr("normal"),
        idx: m.geometry.index.array,
        steps,
      });
      assert(pos.every(Number.isFinite) && norm.every(Number.isFinite));
      assert(idx.every((i) => i < pos.length / 3));
      faces += idx.length / 3;
    });
    assert(faces >= 1e6);
    console.log(key, faces, "triangles");
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
