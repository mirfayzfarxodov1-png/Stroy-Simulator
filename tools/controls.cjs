// No browser dependency: feed the actual intent state machine a controllable clock.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const Sim = require("../sim.js");
function harness(touch = false, platform = "Linux") {
  let now = 0;
  const classes = new Set();
  const noop = () => {};
  const element = {
    addEventListener: noop,
    classList: { add: noop, remove: noop },
    querySelector: () => ({}),
  };
  const s = Sim.init();
  Sim.join(s, 0);
  const p = s.ps[0];
  Object.assign(p, { x: s.cart.x, z: s.cart.z });
  const ctx = {
    s,
    Sim,
    me: 0,
    code: "",
    localCount: 1,
    vr: { active: false },
    panel: { open: false },
    binds: [["KeyW", "KeyA", "KeyS", "KeyD", "KeyE", "KeyQ", "KeyR", "KeyF"]],
    $: () => element,
    navigator: { platform, maxTouchPoints: touch ? 5 : 0 },
    document: {
      body: {
        classList: {
          toggle: (v, on) => (on ? classes.add(v) : classes.delete(v)),
          contains: (k) => classes.has(k),
        },
      },
      addEventListener: noop,
    },
    matchMedia: () => ({ matches: touch }),
    performance: { now: () => now },
    act: (k, i) => Sim.act(s, i, k),
  };
  vm.createContext(ctx);
  vm.runInContext(
    fs.readFileSync(require.resolve("../controls.js"), "utf8"),
    ctx,
  );
  const tick = (delta = 0) => {
    now += delta;
    ctx.updateIntents([["ride", "Arava"]]);
  };
  tick();
  return {
    s,
    p,
    ctx,
    tick,
    classes,
    down: () => ctx.keyAction({ code: "KeyE", preventDefault: noop }),
    up: () => ctx.checkHold("KeyE", true),
  };
}
const { s, p, ctx, classes, down, up, tick } = harness();
assert(!classes.has("touch-player"));
assert(!harness(true, "Win32").classes.has("touch-player"));
assert(harness(true).classes.has("touch-player"));
down();
tick(1999);
up();
tick(1);
assert.equal(s.cart.team.length, 0);
down();
tick(450);
p.x += 8;
tick();
p.x -= 8;
tick(1800);
up();
assert.equal(s.cart.team.length, 0);
down();
tick(1200);
ctx.cancelAction();
tick(1000);
assert.equal(s.cart.team.length, 0);
down();
tick(2000);
tick(2000);
up();
assert.deepEqual(s.cart.team, [0]);
Sim.act(s, 0, "drop");
s.loads.push({ id: 3, x: p.x, z: p.z, team: [], g: 6, n: 1 });
s.cart.z += 8;
ctx.updateIntents([["use", "Mix"]]);
down();
s.loads[0].id = 4;
tick(2100);
up();
assert.equal(Sim.held(s, 0), undefined);
console.log(
  "Keyboard and touch modes, 2s pickup, cancellations and item identity passed",
);
