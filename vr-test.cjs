// Input + lifecycle test with simulated hardware. No GPU or headset required.
const assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs"),
  T = require("./three.min.js");
const left = { handedness: "left", gamepad: { axes: [0, 0, 0, -1] } },
  right = { handedness: "right", gamepad: { axes: [0, 0, 1, 0] } };
const session = new T.EventDispatcher();
session.inputSources = [left, right];
session.end = () => session.dispatchEvent({ type: "end" });
const noop = () => {},
  world = new T.Scene(),
  pack = new T.Group(),
  hand = new T.Group();
hand.add(pack);
const context = {
  T,
  world,
  pack,
  hand,
  group(parent) {
    const g = new T.Group();
    parent.add(g);
    return g;
  },
  navigator: {
    xr: {
      requestSession: async (mode) => {
        assert.equal(mode, "immersive-vr");
        return session;
      },
    },
  },
  document: {
    createElement: () => ({
      getContext: () => new Proxy({}, { get: () => noop }),
    }),
  },
  R: {
    xr: {
      getControllerGrip: () => new T.Group(),
      setFramebufferScaleFactor: noop,
      setReferenceSpaceType: noop,
      setSession: async () => {},
    },
    render: () => world.updateMatrixWorld(),
  },
  s: { ps: [{ m: 500, name: "Test" }] },
  Sim: { som: require("./sim.js").som, held: () => null },
  me: 0,
  cam: new T.PerspectiveCamera(),
  yaw: 0,
  pitch: 0,
  panel: { open: false, close: noop },
  loadedModels: new Map(),
  $: (id) =>
    id === "productName"
      ? null
      : { querySelectorAll: () => [], textContent: "Test" },
  gestures: noop,
  route: noop,
  shiftMenu: noop,
  requestAnimationFrame: noop,
  act: (k) => (context.result = k),
};
const vr = vm.runInNewContext(
  fs.readFileSync(__dirname + "/headset.js", "utf8") + "\nvr",
  context,
);
(async () => {
  await vr.enter();
  assert(vr.active);
  vr.poll();
  vr.render();
  assert(Math.abs(context.yaw + Math.PI / 6) < 0.00001);
  const [x, z] = vr.input();
  assert(x > 0 && z < 0);
  vr.poll();
  assert(Math.abs(context.yaw + Math.PI / 6) < 0.00001);
  session.dispatchEvent({ type: "selectstart", inputSource: right });
  assert.equal(context.result, "toggle");
  context.panel.open = true;
  assert.equal(vr.input()[0], 0);
  context.panel.open = false;
  right.gamepad.axes = [0, 0, 0, 0];
  vr.poll();
  right.gamepad.axes[2] = -1;
  vr.poll();
  assert(Math.abs(context.yaw) < 0.00001);
  await vr.end();
  assert(!vr.active);
  assert.equal(hand, pack.parent);
  assert(!context.R.xr.enabled);
  console.log(
    "XR session, analog movement, snap-turn latch, action, pause and exit passed (mock)",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
