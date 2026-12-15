// Indexed Phong tessellation. A worker computes one shared surface per rigid
// Blender primitive. All nearby instances use that surface and their own bones.
function refineSurface({ p, n, idx, steps, uv }) {
  const count = idx.length / 3,
    row = ((steps + 1) * (steps + 2)) / 2;
  const pos = new Float32Array(count * row * 3),
    norm = new Float32Array(pos.length),
    tex = uv && new Float32Array(count * row * 2);
  const faces = new (count * row > 65535 ? Uint32Array : Uint16Array)(
    count * steps * steps * 3,
  );
  let cursor = 0,
    face = 0;
  for (let k = 0; k < idx.length; k += 3) {
    const a = idx[k] * 3,
      b = idx[k + 1] * 3,
      c = idx[k + 2] * 3;
    for (let y = 0; y <= steps; y++) {
      const len = steps + 1 - y;
      for (let x = 0; x < len; x++) {
        const t = cursor / 3,
          u = x / steps,
          v = y / steps,
          w = 1 - u - v;
        for (let j = 0; j < 3; j++) {
          pos[cursor + j] = w * p[a + j] + u * p[b + j] + v * p[c + j];
          norm[cursor + j] = w * n[a + j] + u * n[b + j] + v * n[c + j];
        }
        if (tex) {
          for (let i = 0; i < 2; i++)
            tex[2*t+i] = w*uv[2*idx[k]+i] + u*uv[2*idx[k+1]+i] + v*uv[2*idx[k+2]+i];
        }
        const px = pos[cursor],
          py = pos[cursor + 1],
          pz = pos[cursor + 2];
        const inv =
          1 /
          (Math.hypot(norm[cursor], norm[cursor + 1], norm[cursor + 2]) || 1);
        for (let j = 0; j < 3; j++) {
          const h = j === 0 ? a : j === 1 ? b : c;
          const weight = j === 0 ? w : j === 1 ? u : v;
          const dot =
            (px - p[h]) * n[h] +
            (py - p[h + 1]) * n[h + 1] +
            (pz - p[h + 2]) * n[h + 2];
          const shift = weight * 0.54 * Math.max(-0.007, Math.min(0.007, dot));
          for (let i = 0; i < 3; i++) pos[cursor + i] -= shift * n[h + i];
          norm[cursor + j] *= inv;
        }
        cursor += 3;
        if (x < len - 1) {
          faces[face++] = t;
          faces[face++] = t + 1;
          faces[face++] = t + len;
          if (x < len - 2) {
            faces[face++] = t + 1;
            faces[face++] = t + len + 1;
            faces[face++] = t + len;
          }
        }
      }
    }
  }
  return { pos, norm, faces, tex };
}
if (typeof importScripts === "function" && typeof document === "undefined") {
  self.onmessage = ({ data }) => {
    const result = refineSurface(data);
    self.postMessage(result, [
      result.pos.buffer,
      result.norm.buffer,
      result.faces.buffer,
    ]);
  };
}
if (typeof module !== "undefined") module.exports = refineSurface;
// Refine the source once, before the loader creates any shop or vehicle clones.
// Preserve UV seams, object names, bone-local pivots and the optional HD source.
const original23 = new WeakMap();
function refineAsset23(scene) {
  let count = 0;
  const meshes = [];
  scene.traverse(m => {
    if (!m.isMesh || !m.geometry.index || m.isSkinnedMesh) return;
    count += m.geometry.index.count / 3;
    meshes.push(m);
  });
  if (count === 0 || count > 50000) return;
  const steps = Math.ceil(Math.sqrt(50001 / count));
  const shared = new Map();
  for (const m of meshes) {
    const base = m.geometry;
    if (!shared.has(base)) {
      const array = key => {
        const a = base.attributes[key];
        if (!a) return;
        if (!a.isInterleavedBufferAttribute) return a.array;
        const result = new Float32Array(a.count * a.itemSize);
        for (let i=0; i<a.count; i++)
          for (let j=0; j<a.itemSize; j++) result[i*a.itemSize+j] = a.array[i*a.data.stride+a.offset+j];
        return result;
      };
      const input = {p:array("position"), n:array("normal"), uv:array("uv"), idx:base.index.array};
      const data = refineSurface({...input, steps});
      const geo = new T.BufferGeometry();
      geo.setAttribute("position",new T.BufferAttribute(data.pos,3));
      geo.setAttribute("normal",new T.BufferAttribute(data.norm,3));
      if (data.tex) geo.setAttribute("uv",new T.BufferAttribute(data.tex,2));
      geo.setIndex(new T.BufferAttribute(data.faces,1));
      geo.computeBoundingSphere();
      shared.set(base,geo);
      original23.set(geo,input);
    }
    m.geometry = shared.get(base);
  }
}
const detailSet = new Map();
let detailEnabled = false,
  detailJob = null,
  detailReady = false;
function detailToggle() {
  detailEnabled = !detailEnabled;
  panel.close();
  if (!detailEnabled || detailJob || detailReady) return;
  const failed = () => {
    detailJob?.terminate();
    detailJob = null;
    detailEnabled = false;
    modal(
      "3D",
      "<p>Batafsil model yuklanmadi. Asosiy model ishlashda davom etadi.</p>",
    );
  };
  Promise.all([assetTasks[0], assetTasks[4]])
    .then(() => {
      const todo = new Map();
      for (const { model, key } of importedModels.values()) {
        if (key !== "foreman" && key !== "glove") continue;
        model.traverse((o) => {
          if (o.isMesh && !o.userData.batch)
            todo.set(o.geometry, key === "glove" ? 13 : 10);
        });
      }
      const queue = Array.from(todo).filter(([g]) => !detailSet.has(g));
      detailJob = new Worker("detail.js");
      detailJob.onerror = failed;
      function next() {
        const pair = queue.pop();
        if (!pair) {
          detailJob.terminate();
          detailJob = null;
          detailReady = true;
          return;
        }
        const [base, steps] = pair;
        detailJob.onmessage = ({ data }) => {
          const geo = new T.BufferGeometry();
          geo.setAttribute("position", new T.BufferAttribute(data.pos, 3));
          geo.setAttribute("normal", new T.BufferAttribute(data.norm, 3));
          geo.setIndex(new T.BufferAttribute(data.faces, 1));
          geo.computeBoundingSphere();
          detailSet.set(base, geo);
          next();
        };
        const source = original23.get(base);
        detailJob.postMessage(source ? {...source, steps} : {
          p: base.attributes.position.array,
          n: base.attributes.normal.array,
          idx: base.index.array,
          steps,
        });
      }
      next();
    })
    .catch(failed);
}
const detailOrigin = typeof THREE !== "undefined" ? new THREE.Vector3() : null;
const trees23 = [], treeBases23 = new WeakMap();
function registerTree23(set, source, list) {
  if (!treeBases23.has(source)) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position",new T.BufferAttribute(source.p,3));
    geo.setAttribute("normal",new T.BufferAttribute(source.n,3));
    if (source.uv) geo.setAttribute("uv",new T.BufferAttribute(source.uv,2));
    geo.setIndex(new T.BufferAttribute(source.idx,1));
    treeBases23.set(source,geo);
  }
  trees23.push({set, near:set.geometry, far:treeBases23.get(source), list});
}
function detailFrame() {
  for (const b of trees23) {
    b.set.geometry = b.list.some(([x,z]) =>
      (cam.position.x-x)**2 + (cam.position.z-z)**2 < 18**2) ? b.near : b.far;
  }
  if (!detailSet.size) return;
  for (const [parent, state] of importedModels) {
    if (!["glove", "foreman"].includes(state.key)) continue;
    const high =
      detailEnabled &&
      detailReady &&
      parent.visible &&
      parent.parent?.visible &&
      (state.key === "glove" ||
        cam.position.distanceTo(parent.getWorldPosition(detailOrigin)) < 5.5);
    if (high === state.high) continue;
    state.high = high;
    state.batch?.use(!high);
    state.model.traverse((m) => {
      if (!m.isMesh || m.userData.batch) return;
      m.baseGeometry ??= m.geometry;
      m.geometry = high
        ? detailSet.get(m.baseGeometry) || m.baseGeometry
        : m.baseGeometry;
    });
    if (!high) state.batch?.repaint();
  }
}
