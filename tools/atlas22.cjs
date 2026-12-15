const fs = require("node:fs"), assert = require("node:assert/strict");
global.THREE = require("../three.min.js");
global.window = global;
require("../loader.js");
async function geometry(file, expected) {
  const bytes = fs.readFileSync("models/" + file + ".glb");
  const { scene } = await new GLTFLibrary().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), ""
  );
  let triangles = 0;
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    triangles += mesh.geometry.index.count / 3;
    for (const name of ["position", "normal"])
      assert(mesh.geometry.getAttribute(name).array.every(Number.isFinite));
  });
  assert.equal(triangles, expected);
  console.log(file, triangles);
  return scene;
}
(async () => {
  const previous = await geometry("pikap", 7400);
  const truck = await geometry("atlas22", 20136);
  assert.equal(truck.children.filter(o => o.name.startsWith("Wheel")).length,4);
  for (let i = 0; i < 4; i++) {
    const wheel = truck.getObjectByName("Wheel" + i);
    assert(wheel.position.distanceTo(previous.getObjectByName(wheel.name).position)<1e-5);
    assert(wheel.parent === truck);
  }
  const extension = await geometry("express", 2424);
  assert(extension.getObjectByName("Roller"));
})().catch(err => {console.error(err);process.exitCode=1;});
