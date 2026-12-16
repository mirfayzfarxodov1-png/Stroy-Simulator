// The GLBs are rigid pieces attached to animated transforms. Submit them in
// one draw, using their original world matrices as the bone palette. Keep
// source parts available for the HD subdivision path and software CCTV.
const streetRenderer = (() => {
  if (!R.isWebGLRenderer) return () => {};
  // Each rigid vertex has a single joint. The four-weight shader would
  // fetch four matrices in both passes, even for weights [1,0,0,0].
  function rigidVertex(source) {
    return source
      .replace(
        "#include <skinbase_vertex>",
        "mat4 rigidMatrix = bindMatrixInverse * getBoneMatrix(skinIndex.x);",
      )
      .replace(
        "#include <skinnormal_vertex>",
        `
        mat3 rigidAxes = mat3(rigidMatrix);
        vec3 squaredScale = vec3(dot(rigidAxes[0],rigidAxes[0]),
          dot(rigidAxes[1],rigidAxes[1]), dot(rigidAxes[2],rigidAxes[2]));
        objectNormal = rigidAxes * (objectNormal / max(squaredScale, vec3(1.e-9)));
      `,
      )
      .replace(
        "#include <skinning_vertex>",
        "transformed = (rigidMatrix * vec4(transformed,1.)).xyz;",
      );
  }
  const depthMaterial = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
  });
  depthMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = rigidVertex(shader.vertexShader);
  };
  const finishMaterial = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 1,
    metalness: 1,
  });
  finishMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = rigidVertex(shader.vertexShader);
    shader.vertexShader =
      "attribute vec2 surfaceFinish; varying vec2 vFinish;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvFinish = surfaceFinish;",
      );
    shader.fragmentShader =
      "varying vec2 vFinish;\n" +
      shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor *= vFinish.x;",
        )
        .replace(
          "#include <metalnessmap_fragment>",
          "#include <metalnessmap_fragment>\nmetalnessFactor *= vFinish.y;",
        );
  };
  const shared = new Map();
  function combine(model, key) {
    const parts = [];
    model.traverseVisible((m) => {
      if (
        m.isMesh &&
        m.userData.fromBlender &&
        !m.isInstancedMesh &&
        m.material.isMeshStandardMaterial &&
        !m.material.map &&
        !m.material.transparent &&
        m.material.emissive.getHex() === 0
      )
        parts.push(m);
    });
    if (parts.length < 3 || parts.length > 255) return;
    const layout = parts.map((m) => m.geometry.id).join("/");
    const geo = new T.BufferGeometry();
    if (shared.has(layout)) {
      const src = shared.get(layout);
      for (const a of ["position", "normal", "skinIndex", "skinWeight"])
        geo.setAttribute(a, src.attributes[a]);
      geo.setIndex(src.index);
    } else {
      const pos = [],
        norm = [],
        bones = [],
        weights = [],
        ix = [];
      parts.forEach(({ geometry: g }, i) => {
        const { position: p, normal: n } = g.attributes;
        const first = pos.length / 3;
        for (let j = 0; j < p.count; j++) {
          pos.push(p.getX(j), p.getY(j), p.getZ(j));
          norm.push(n.getX(j), n.getY(j), n.getZ(j));
          bones.push(i, 0, 0, 0);
          weights.push(1, 0, 0, 0);
        }
        for (let j = 0; j < (g.index?.count || p.count); j++)
          ix.push(first + (g.index ? g.index.getX(j) : j));
      });
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
      geo.setAttribute("skinIndex", new T.Uint8BufferAttribute(bones, 4));
      geo.setAttribute("skinWeight", new T.Uint8BufferAttribute(weights, 4));
      geo.setIndex(ix);
      shared.set(layout, geo);
    }
    const len = geo.attributes.position.count;
    const rgb = new T.BufferAttribute(new Float32Array(len * 3), 3);
    const finish = new T.BufferAttribute(new Float32Array(len * 2), 2);
    geo.setAttribute("color", rgb);
    geo.setAttribute("surfaceFinish", finish);
    function repaint() {
      let j = 0;
      for (const m of parts) {
        const end = j + m.geometry.attributes.position.count;
        const { color, roughness, metalness } = m.material;
        for (; j < end; j++) {
          rgb.setXYZ(j, color.r, color.g, color.b);
          finish.setXY(j, roughness, metalness);
        }
      }
      rgb.needsUpdate = finish.needsUpdate = true;
    }
    const skin = new T.SkinnedMesh(geo, finishMaterial);
    skin.name = "Merged " + key;
    skin.bind(
      new T.Skeleton(
        parts,
        parts.map(() => new T.Matrix4()),
      ),
      new T.Matrix4(),
    );
    // Local bounds must enclose all poses, including arms and steering.
    skin.boundingSphere = new T.Sphere(
      new T.Vector3(0, key === "foreman" ? 1 : 0, 0),
      key === "foreman" ? 1.8 : 4,
    );
    skin.customDepthMaterial = depthMaterial;
    skin.castShadow = parts[0].castShadow;
    skin.receiveShadow = parts[0].receiveShadow;
    skin.userData.batch = true;
    model.add(skin);
    const use = (merged) => {
      skin.visible = merged;
      for (const part of parts) part.layers.mask = merged ? 0 : 1;
    };
    repaint();
    use(true);
    return { use, repaint, skin };
  }

  const batches = [],
    eye = new T.Frustum(),
    light = new T.Frustum(),
    clip = new T.Matrix4();
  const local = new T.Matrix4(),
    transform = new T.Matrix4();
  function register(mesh) {
    if (
      !mesh.isInstancedMesh ||
      !mesh.visible ||
      mesh.instanceColor ||
      mesh.count < 2
    )
      return;
    mesh.updateWorldMatrix(true, false);
    // The main camera and sunlight must both be considered before rejecting
    // any instance. Never mutate the authoritative instance buffer.
    mesh.computeBoundingSphere();
    mesh.geometry.computeBoundingSphere();
    const bounds = [];
    const full = mesh.instanceMatrix;
    for (let j = 0; j < mesh.count; j++) {
      mesh.getMatrixAt(j, local);
      transform.multiplyMatrices(mesh.matrixWorld, local);
      bounds.push(mesh.geometry.boundingSphere.clone().applyMatrix4(transform));
    }
    const output = full.clone();
    output.setUsage(T.DynamicDrawUsage);
    mesh.instanceMatrix = output;
    batches.push({
      mesh,
      bounds,
      all: full.array,
      ids: new Int32Array(bounds.length).fill(-1),
      area: mesh.boundingSphere.clone().applyMatrix4(mesh.matrixWorld),
    });
  }
  let installed = 0,activeRig;
  function palette() {
    if (installed === importedModels.size && activeRig===importedModels.get(car)) return;
    activeRig=importedModels.get(car);
    installed = importedModels.size;
    for (const state of importedModels.values()) {
      if (
        state.batch ||
        ![
          "foreman",
          "glove",
          "pikap", "sedan29", "van28",
          "arava",
          "moto",
          "fan",
          "flowers",
          "cab",
          "desktop",
        ].includes(state.key)
      )
        continue;
      state.batch = combine(state.model, state.key);
      skipHidden(state.model);
      if (state.high) state.batch?.use(false);
    }
  }
  // Three normally updates every transform in invisible subtrees. Retain
  // the dirty flag so restoring a character recomputes the complete pose.
  const tracked = new WeakSet();
  function skipHidden(root) {
    if (tracked.has(root)) return;
    tracked.add(root);
    const update = root.updateMatrixWorld;
    root.updateMatrixWorld = function (force) {
      if (!this.visible) {
        this.matrixWorldNeedsUpdate = true;
        return;
      }
      update.call(this, force);
    };
  }
  function optimize() {
    palette();
    for (const child of [...game.children, ...intro.children, game, intro]) {
      if (child.isGroup) skipHidden(child);
    }
    for (const bay of [motorBay, repairBay]) {
      const models = [];
      bay.traverse((m) => {
        if (m.userData.blenderRoot) models.push(m);
      });
      models.forEach((m) => combine(m, "display"));
    }
    for (const group of [
      block,
      town,
      ...game.children.filter((g) => g.userData.staticTrees),
    ]) {
      group.traverse(register);
    }
    // These transforms are static, including the hidden Blender placeholders.
    for (const group of [town, block, shopRoot, motorBay, repairBay]) {
      group.updateWorldMatrix(true, true);
      group.updateMatrixWorld(true);
      group.traverse((o) => {
        o.matrixAutoUpdate = false;
        o.matrixWorldAutoUpdate = false;
      });
      // Static geometry has no animated child transforms. The cached matrices
      // are also used for the minimap and the CCTV cameras.
      group.updateMatrixWorld = () => {};
    }
  }
  let ready = false;
  const shadowSlope = new T.Vector3();
  function visible(bound, casts) {
    if (eye.intersectsSphere(bound)) return true;
    if (!casts || !light.intersectsSphere(bound)) return false;
    // If the entire shadow down to ground level is outside one camera
    // plane too, this caster cannot contribute a visible shadow.
    const h = Math.max(0, bound.center.y + bound.radius + 1);
    for (const plane of eye.planes) {
      if (
        plane.distanceToPoint(bound.center) +
          bound.radius +
          Math.max(0, plane.normal.dot(shadowSlope) * h) <
        0
      )
        return false;
    }
    return true;
  }
  function prepare() {
    if (!ready) return;
    palette();
    lantern.visible = lantern.intensity > 0;
    receiptLight.visible = receiptLight.intensity > 0;
    bikeLamp.visible = bikeLamp.intensity > 0;

    const allViews =
      vr.active ||
      reflection?.visible ||
      !!$("liveCam") ||
      (s?.tv && s.cameras && cam.position.z < 12);
    if (!allViews) {
      cam.updateMatrixWorld();
      eye.setFromProjectionMatrix(
        clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      );
      if (R.shadowMap.enabled) {
        shadowSlope.subVectors(sun.target.position, sun.position);
        shadowSlope.multiplyScalar(1 / Math.max(0.05, -shadowSlope.y));
        sun.target.updateMatrixWorld();
        sun.updateMatrixWorld();
        sun.shadow.updateMatrices(sun);
        light.copy(sun.shadow.getFrustum());
      }
    }
    for (const b of batches) {
      const { mesh, bounds, all, ids } = b;
      const casts = mesh.castShadow && R.shadowMap.enabled;
      if (!allViews && !visible(b.area, casts)) {
        mesh.count = 0;
        continue;
      }
      let n = 0,
        dirty = false;
      const out = mesh.instanceMatrix.array;
      for (let j = 0; j < bounds.length; j++) {
        if (!allViews && !visible(bounds[j], casts)) continue;
        if (ids[n] !== j) {
          ids[n] = j;
          for (let k = 0; k < 16; k++) out[16 * n + k] = all[16 * j + k];
          dirty = true;
        }
        n++;
      }
      mesh.count = n;
      if (dirty) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  // Defer this until all scripts have registered their assets.
  document.addEventListener("DOMContentLoaded", () =>
    Promise.allSettled(assetTasks).then(() => {
      optimize();
      ready = true;
    }),
  );
  prepare.merge38=combine;
  return prepare;
})();
