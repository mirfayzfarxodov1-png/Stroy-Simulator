// Rigid binding keeps the equipment and boots from stretching at the joints.
import { NodeIO } from "@gltf-transform/core";
import { prune, dedup, weld } from "@gltf-transform/functions";
const io = new NodeIO(),
  file = "models/foreman.glb",
  doc = await io.read(file);
const root = doc.getRoot(),
  scene = root.listScenes()[0],
  buffer = root.listBuffers()[0];
const bones = root.listNodes().filter((n) => n.getMesh());
const floats = (type, a) =>
  doc
    .createAccessor()
    .setType(type)
    .setArray(new Float32Array(a))
    .setBuffer(buffer);
const skin = doc
  .createSkin("WorkerRig")
  .setSkeleton(bones.find((b) => b.getName() === "Pelvis"));
const matrices = [];
const body = doc.createMesh("Uniform");
for (const [i, bone] of bones.entries()) {
  const m = bone.getWorldMatrix();
  matrices.push(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -m[12], -m[13], -m[14], 1);
  skin.addJoint(bone);
  for (const p of bone.getMesh().listPrimitives()) {
    const pos = p.getAttribute("POSITION"),
      a = pos.getArray(),
      joints = new Uint8Array(pos.getCount() * 4),
      weights = new Float32Array(joints.length);
    for (let k = 0; k < pos.getCount(); k++) {
      for (let j = 0; j < 3; j++) a[k * 3 + j] += m[12 + j];
      joints[k * 4] = i;
      weights[k * 4] = 1;
    }
    p.setAttribute(
      "JOINTS_0",
      doc.createAccessor().setType("VEC4").setArray(joints).setBuffer(buffer),
    );
    p.setAttribute("WEIGHTS_0", floats("VEC4", weights));
    body.addPrimitive(p);
  }
  bone.setMesh(null);
}
skin.setInverseBindMatrices(floats("MAT4", matrices));
scene.addChild(doc.createNode("Crew").setMesh(body).setSkin(skin));
const times = floats(
  "SCALAR",
  Array.from({ length: 25 }, (_, i) => i / 24),
);
const walk = doc.createAnimation("Walk");
for (const [i, id] of ["L", "R"].entries()) {
  for (const [part, fn] of Object.entries({
    Leg: (t) => 0.46 * Math.sin(t) - 0.08,
    Knee: (t) => 0.08 + 0.77 * Math.max(0, Math.cos(t)),
    Boot: (t) => -0.16 * Math.sin(t),
    Arm: (t) => -0.36 * Math.sin(t),
    Elbow: (t) => -0.32 + 0.14 * Math.sin(t),
  })) {
    const rotations = [];
    for (let k = 0; k <= 24; k++) {
      const a = fn((k * Math.PI) / 12 + i * Math.PI) / 2;
      rotations.push(Math.sin(a), 0, 0, Math.cos(a));
    }
    const sampler = doc
      .createAnimationSampler()
      .setInput(times)
      .setOutput(floats("VEC4", rotations));
    walk.addSampler(sampler).addChannel(
      doc
        .createAnimationChannel()
        .setSampler(sampler)
        .setTargetNode(bones.find((n) => n.getName() === part + id))
        .setTargetPath("rotation"),
    );
  }
}
await doc.transform(prune({ keepLeaves: true }), dedup(), weld());
await io.write(file, doc);
