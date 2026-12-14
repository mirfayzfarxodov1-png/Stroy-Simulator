import { NodeIO } from "@gltf-transform/core";
import { dedup, weld, prune, resample } from "@gltf-transform/functions";
const io = new NodeIO();
for (const name of ["glove", "salim"]) {
  const path = "game/models/" + name + ".glb",
    doc = await io.read(path);
  const clips = doc.getRoot().listAnimations();
  if (clips.length) {
    const grip = doc.createAnimation("Grip");
    for (const a of clips) {
      for (const sampler of a.listSamplers()) grip.addSampler(sampler);
      for (const channel of a.listChannels()) grip.addChannel(channel);
      a.dispose();
    }
  }
  await doc.transform(dedup(), weld(), resample(), prune({ keepLeaves: true }));
  await io.write(path, doc);
}
