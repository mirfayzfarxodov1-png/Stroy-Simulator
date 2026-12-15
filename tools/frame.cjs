// Headless regression for static redraw, motion, overlays and resize.
// Run from the project root. No browser, GPU or external packages required.
const T = require("../three.min.js"),
  vm = require("node:vm"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(74, 1.6, 0.1, 115);
const cube = new T.BoxGeometry();
let fills = 0,
  blits = 0,
  clears = 0,
  tiles = [],
  stack = 0;
const pen = {
  createLinearGradient() {
    return { addColorStop() {} };
  },
  fill() {
    fills++;
  },
  drawImage() {
    blits++;
  },
  fillRect() {
    clears++;
  },
  rect(...rect) {
    tiles.push(rect);
  },
  save() {
    stack++;
  },
  restore() {
    stack--;
  },
  clip() {},
  beginPath() {},
  lineTo() {},
  closePath() {},
  transform() {},
};
const env = {
  document: {
    createElement() {
      return { style: {}, getContext: (k) => (k === "2d" ? pen : null) };
    },
  },
  T,
  world: scene,
  climate: { top: "#fff", low: "#abc" },
  cube,
  canvasSurfaces: new Map(),
  cyl: {},
  soft: {},
  block: {},
  town: {},
};
const src = fs.readFileSync("view.js", "utf8");
vm.runInNewContext(src.slice(src.indexOf("function renderer(flat")), env);
const r = env.renderer();
r.setSize(960, 600);
const o = new T.Mesh(cube, new T.MeshBasicMaterial({ color: 0x806444 }));
o.position.set(-2, 1, -7);
scene.add(o);
const frame = () => {
  fills = blits = clears = 0;
  tiles = [];
  r.render(scene, cam);
  assert.equal(stack, 0);
};
frame();
assert(fills > 0 && clears === 1);
frame();
frame();
assert.equal(fills + blits + clears, 0);
o.position.x = 2;
frame();
assert(tiles.some((t) => t[0] < 384) && tiles.some((t) => t[0] >= 480));
assert(fills > 0);
o.material.color.set(0xff0000);
frame();
assert(fills > 0);
o.visible = false;
frame();
assert(tiles.length && blits > 0);
frame();
assert.equal(blits, 0);
o.visible = true;
frame();
assert(fills > 0);
cam.position.z = 1;
frame();
assert(clears === 1 && fills > 0);
frame();
frame();
assert.equal(fills + blits + clears, 0);
env.climate.top = "#000";
frame();
assert.equal(clears, 1);
r.setSize(480, 300);
frame();
assert(clears === 1 && fills > 0);
console.log(
  "Canvas cache, tile invalidation, visibility, weather, camera and resize passed",
);
