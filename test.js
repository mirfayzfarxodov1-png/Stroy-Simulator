const S = require("./sim"),
  assert = require("node:assert/strict");
assert.equal(S.goods.length,100);
assert.equal(S.inventory.length,S.shops.length);
for (let g=0;g<S.goods.length;g++) {
  const s=S.init(),m=S.inventory.findIndex(row=>row.includes(g)),team=S.weight[g];
  assert(m>=0 && team>0 && S.goods[g][2]>S.goods[g][1]);
  s.retryAt=250;
  for(let i=0;i<team;i++){
    S.join(s,i);
    Object.assign(s.ps[i],{x:S.shops[m][0],z:S.shops[m][1]});
  }
  S.act(s, 0, "deal");
  S.act(s, 0, "buy" + g);
  let l = s.loads[0];
  assert(l);
  for (let j = 1; j < team; j++) S.act(s, j, "use");
  assert.equal(l.team.length, team);
  Object.assign(l, { x: -2, z: -4 });
  S.act(s, 0, "use");
  assert(!l.check);
  S.act(s, 0, "stock:" + l.id + ":wrong:");
  assert(!l.bar);
  S.act(s, 0, "stock:" + l.id + ":" + S.goods[g][0] + ":" + (l.factory || ""));
  assert(!l.check);
  S.act(s, 0, "print");
  S.act(s, 0, "use");
  assert(l.check);
  assert(l.bar);
  Object.assign(l, { x: 2, z: -4 });
  S.act(s, 0, "use");
  S.tick(s, [], 15);
  assert.equal(s.sold, 0);
  assert(!s.customer);
  S.act(s, 0, "toggle");
  for (let k = 0; k < 220; k++) S.tick(s, [], 0.05);
  assert(!s.customer);
  assert(s.next > s.t && s.next <= s.t + 12.01);
  for (let k = 0; k < 730 && s.customer?.stage !== "scan"; k++)
    S.tick(s, [], 0.05);
  let c = s.customer;
  assert.equal(s.shelf.length, 0);
  assert.equal(c.basket[0].bar, l.bar);
  assert.equal(c.stage, "scan");
  Object.assign(s.ps[0], { x: -2, z: -4 });
  S.act(s, 0, "scan:000000");
  S.act(s, 0, "deposit");
  assert.equal(s.till, 0);
  for (let k of [
    "scan:" + l.bar,
    "ring",
    "collect",
    "drawer",
    "deposit",
    "deposit",
  ])
    S.act(s, 0, k);
  assert.equal(s.till, S.goods[g][2]);
  assert.equal(s.sold, 1);
  S.act(s, 0, "finish");
  S.act(s, 0, "settle");
  let cash = () => Object.values(s.ps).reduce((a, b) => a + b.m, 0);
  let before = cash();
  S.act(s, 0, "settle");
  assert.equal(cash(), before);
  assert.equal(
    s.report.payouts.reduce((a, b) => a + b.amount, 0),
    S.goods[g][2],
  );
  assert.equal(s.report.payouts.length, team);
  for (let i = 0; i < team; i++) {
    Object.assign(s.ps[i], { x: -2, z: -4 });
    S.act(s, i, "sleep");
  }
  assert.equal(s.day, 2);
}
console.log(
  "1–4 person lifts, closed store, complete checkout, reports, payouts and sleep passed",
);
if (process.argv.includes("--online"))
  (async () => {
    let code = "T" + Math.random().toString(36).slice(2, 9).toUpperCase();
    async function post(token, u = [], actions = []) {
      let r = await fetch(
        "http://127.0.0.1:" + (process.env.PORT || 3000) + "/sync",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, token, u, actions }),
        },
      );
      return r.json();
    }
    let clients = await Promise.all(Array.from({ length: 4 }, () => post()));
    assert.equal(new Set(clients.map((c) => c.i)).size, 4);
    assert((await post()).error);
    clients.sort((a, b) => a.i - b.i);
    let [a, b, c, d] = clients.map((x) => x.token);
    await post(d, [0, -1]);
    await post(c, [0, -1]);
    await new Promise((r) => setTimeout(r, 520));
    await post(d, [1, 0], ["ride"]);
    await post(c, [], ["ride"]);
    await post(a, [], ["chat:salom"]);
    await new Promise((r) => setTimeout(r, 300));
    let { s } = await post(b);
    assert.equal(s.cart.team.length, 2);
    assert(s.cart.x > 3);
    assert(s.chat[0].includes("salom"));
    console.log("4 clients, room capacity, cart and chat passed");
  })();
{
  const s = S.init();
  S.join(s, 0);
  S.join(s, 1);
  const v = s.cart;
  Object.assign(s.ps[0], { x: v.x, z: v.z });
  S.act(s, 0, "ride");
  let x = v.x;
  S.tick(s, [[1, 0, Math.PI]], 0.1);
  let solo = v.x - x;
  assert(solo > 0);
  Object.assign(s.ps[1], { x: v.x, z: v.z });
  S.act(s, 1, "ride");
  x = v.x;
  S.tick(s, [[1, 0, Math.PI]], 0.1);
  assert(v.x - x > solo * 2);
  assert.equal(S.shops.length, 27);
  console.log("Cart speed and 27 locations passed");
}
if (process.argv.includes("--online"))
  (async () => {
    const call = async (data) =>
      (
        await fetch(
          "http://127.0.0.1:" + (process.env.PORT || 3000) + "/sync",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          },
        )
      ).json();
    let a = await call({ op: "register" }),
      b = await call({ op: "register" });
    let code = a.id;
    assert((await call({ ...a, op: "invite", target: b.id, code })).ok);
    let msg = (await call({ ...b, op: "poll" })).invite;
    assert.equal(msg.from, a.id);
    let p = await call({ code }),
      q = await call({ code: msg.code });
    assert.notEqual(p.i, q.i);
    assert.notEqual(p.token, q.token);
    await call({ ...b, op: "clear" });
    assert.equal((await call({ ...b, op: "poll" })).invite, null);
    console.log("Invite delivery, separate avatars and dismissal passed");
  })();
{
  let s = S.init();
  S.join(s, 0);
  let p = s.ps[0];
  S.act(s, 0, "name:Mirfayz");
  assert.equal(p.name, "Mirfayz");
  S.act(s, 0, "finger");
  assert.equal(p.emote, "finger");
  for (const k of ["point", "peace", "thumb"]) {
    S.act(s, 0, k);
    assert.equal(p.emote, k);
    assert.equal(p.pose, s.t + 3.5);
    assert.equal(p.dance, 0);
  }
  Object.assign(p, { x: 8, z: 44 });
  S.act(s, 0, "deal");
  S.act(s, 0, "insult");
  assert.equal(p.deal, 0);
  S.act(s, 0, "hit");
  S.tick(s, [], 9.99);
  assert(!p.police.started);
  S.tick(s, [], 0.01);
  assert(p.police.started);
  for (let k = 0; k < 80; k++) S.tick(s, [], 0.05);
  assert(!p.police);
  assert.equal(p.m, 455);
  for (let n = 0; n < 3; n++) {
    S.act(s, 0, "buy0");
    assert([-1, 0, 1, 2].includes(S.held(s, 0).job.kind));
    S.act(s, 0, "drop");
  }
  console.log(
    "Profiles, gestures, insults, ten second chase and delivery jobs passed",
  );
}
{
  let s = S.init();
  S.join(s, 0);
  let p = s.ps[0];
  Object.assign(p, { x: -2, z: -4, m: 2000 });
  S.act(s, 0, "car");
  S.act(s, 0, "bike");
  for (let v of [s.car, s.bike]) {
    Object.assign(p, { x: v.x, z: v.z });
    Object.assign(s.cart, { x: p.x, z: p.z - 2 });
    S.act(s, 0, "ride");
    S.act(s, 0, "hitch");
    assert.equal(s.tow, v.model);
    for (let j = 0; j < 33; j++) S.tick(s, [[0, 0, 0]], 0.05);
    assert(!s.coupling);
    let z = s.cart.z;
    for (let j = 0; j < 10; j++) S.tick(s, [[0, 1, 0]], 0.05);
    assert(s.cart.z > z);
    for (let j = 0; j < 20; j++) S.tick(s, [[0, 0, 0]], 0.05);
    S.act(s, 0, "hitch");
    for (let j = 0; j < 33; j++) S.tick(s, [[0, 0, 0]], 0.05);
    assert.equal(s.tow, null);
    S.act(s, 0, "drop");
  }
  Object.assign(p, { x: -8, z: 200 });
  S.act(s, 0, "house");
  S.act(s, 0, "bed");
  assert(s.house && s.bed);
  S.tick(s, [], 240);
  assert(s.night && !s.open);
  console.log("Motorbike, pickup towing, team house, bed and night passed");
}
{
  let s = S.init();
  S.join(s, 0);
  const p = s.ps[0],
    v = s.cart;
  Object.assign(p, { x: 0, z: 8 });
  Object.assign(v, { x: 0, z: 8, team: [0] });
  S.tick(s, [[0, 1]], 0.05);
  assert(!s.hazard);
  s.hazard = { kind: 0, x: 1.58, z: 19, at: s.t };
  for (let i = 0; i < 100; i++) S.tick(s, [[0, 1]], 0.05);
  assert(v.z <= 15);
  for (let i = 0; i < 14; i++) S.tick(s, [[1, 0]], 0.05);
  for (let i = 0; i < 95; i++) S.tick(s, [[0, 1]], 0.05);
  assert(v.z > 23);
  S.act(s, 0, "drop");
  Object.assign(p, { x: -2, z: -4, m: 1000 });
  S.act(s, 0, "tv");
  assert(!s.tv);
  for (let k of ["expand", "tv", "cameras"]) S.act(s, 0, k);
  assert(s.wide && s.tv && s.cameras && p.m === 180);
  s.shelf = [{ g: 10, bar: "47000018" }];
  s.open = true;
  for (let i = 0; i < 300; i++) S.tick(s, [], 0.05);
  assert(s.customer.loot);
  assert(!s.shelf.length);
  S.act(s, 0, "stopThief");
  assert.equal(s.shelf.length, 1);
  assert(!s.customer);
  s.sinceTheft = 0;
  for (let i = 0; i < 540; i++) S.tick(s, [], 0.05);
  assert.equal(s.stolen, 1);
  assert(!s.shelf.length);
  console.log(
    "Random hazards, lava crossing, CCTV, recovery and stock loss passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  S.join(s, 1);
  const p = s.ps[0],
    q = s.ps[1];
  Object.assign(p, { x: -8, z: 8 });
  const random = Math.random;
  try {
    for (let [i, type] of ["warn", "push", "call", "mock"].entries()) {
      Math.random = () => i / 4 + 0.02;
      p.x = -8;
      S.act(s, 0, "insult");
      assert.equal(s.reactions[0].type, type);
      S.tick(s, [], 0.7);
      if (type === "push") assert(p.x > -7);
      if (type === "call") assert(p.police);
      S.tick(s, [], 4.1);
      assert(!s.reactions[0]);
    }
  } finally {
    Math.random = random;
  }
  delete p.police;
  Object.assign(p, { x: 0, z: 40 });
  Object.assign(q, { x: 0, z: 7 });
  s.hazard = { kind: 3, at: s.t, x: 1, z: 54 };
  for (let i = 0; i < 35; i++) S.tick(s, [], 0.05);
  assert(p.z > 41 && q.z === 7);
  for (let i = 0; i < 240; i++) S.tick(s, [], 0.05);
  assert(!s.hazard);
  console.log("Four vendor reactions, ranged wind and vortex expiry passed");
}
{
  const s = S.init();
  S.join(s, 0);
  let p = s.ps[0];
  Object.assign(p, { m: 1100, x: -2, z: -4 });
  S.act(s, 0, "car");
  Object.assign(p, { x: 3, z: 4 });
  S.act(s, 0, "ride");
  S.tick(s, [[0, 1, 0]], 0.05);
  let start = s.car.kph;
  for (let j = 0; j < 15; j++) S.tick(s, [[0, 1, 0]], 0.05);
  assert(s.car.kph > start && s.car.kph <= 36);
  const peak = s.car.kph;
  S.tick(s, [[0, 0, 0]], 0.05);
  assert(s.car.kph > 0 && s.car.kph < peak);
  for (let j = 0; j < 10; j++) S.tick(s, [[0, 0, 0]], 0.05);
  assert.equal(s.car.kph, 0);
  S.act(s, 0, "drop");
  assert.equal(s.car.vx, 0);
  console.log("Pickup acceleration and braking passed");
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0];
  Object.assign(p, { x: -1.55, z: 3.1, face: Math.PI });
  S.act(s, 0, "finger");
  assert.equal(p.target, "guide");
  assert(["finger", "push"].includes(s.replies.guide.reply));
  Object.assign(p, { x: 0, z: 100, face: Math.PI, police: { at: 0 }, bump: 0 });
  S.tick(s, [], 0.05);
  assert(p.police.z < p.z);
  for (let n = 0; n < 410; n++) S.tick(s, [[0, 1]], 0.05);
  assert(!p.police);
  assert.equal(p.m, 500);
  Object.assign(p, {
    x: 0,
    z: 100,
    police: { at: 0, started: true, x: 0, z: 99, end: s.t + 20 },
  });
  S.act(s, 0, "hit");
  assert(p.police.stagger > s.t);
  delete p.police;
  Object.assign(p, { x: -2, z: -4 });
  S.act(s, 0, "seat");
  assert(p.seated);
  S.act(s, 0, "stand");
  assert(!p.seated);
  const r = Math.random;
  try {
    Math.random = () => 0.1;
    Object.assign(s.cart, { team: [0], z: 400, x: 0 });
    for (let n = 0; n < 300; n++) S.tick(s, [[0, 1]], 0.05);
    assert(!s.hazard);
    for (let n = 0; n < 70; n++) S.tick(s, [[0, 1]], 0.05);
    assert(s.hazard?.z > 460);
    s.cart.z = s.hazard.z + 15;
    S.tick(s, [[0, 1]], 0.05);
    assert(!s.hazard && s.retryAt > s.t + 30);
  } finally {
    Math.random = r;
  }
  console.log(
    "Directed gesture, chase expiry, patrol contact, empty-hand PC and distance gates passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0];
  Object.assign(p, { x: -2, z: -4, m: 1680 });
  S.act(s, 0, "bike");
  Object.assign(p, { x: -3, z: 3 });
  S.act(s, 0, "ride");
  const b = s.bike;
  Object.assign(b, { x: 0, z: 25, yaw: 0 });
  const drive = (x, z, n) => {
    for (let j = 0; j < n; j++) S.tick(s, [[x, z, 0]], 0.05);
  };
  drive(1, 0, 10);
  assert.equal(b.x, 0);
  assert.equal(b.z, 25);
  assert(!b.yaw);
  drive(0, 0, 20);
  drive(0, 1, 28);
  assert(b.speed > 5 && b.gear >= 2 && b.z > 26);
  drive(-1, 0, 5);
  assert(b.lean && b.yaw > 0);
  drive(0, -1, 24);
  assert.equal(b.speed, 0);
  assert.equal(b.gear, 0);
  console.log(
    "Bike stationary steering, acceleration, cornering and braking passed",
  );
}
{
  const s = S.init();
  for (let i = 0; i < 4; i++) {
    S.join(s, i);
    let p = s.ps[i];
    S.act(s, i, "express");
    assert(!p.expressUntil);
    Object.assign(p, { x: -6.8, z: 312 });
    S.act(s, i, "express");
    assert.equal(p.expressUntil, 90);
  }
  s.t = 40;
  for (let i = 0; i < 3; i++) {
    let p = s.ps[i];
    S.act(s, i, "express");
    assert.equal(p.expressUntil, 90);
    Object.assign(p, { x: -2, z: -4 });
    S.act(s, i, "express");
    S.act(s, i, "express");
    assert.equal(p.m, 645);
    Object.assign(p, { x: -6.8, z: 312 });
    S.act(s, i, "express");
    assert(!p.expressUntil);
  }
  s.t = 90;
  S.tick(s, [], 0.05);
  assert(!s.ps[3].expressUntil);
  assert.equal(s.ps[3].m, 500);
  S.act(s, 3, "express");
  assert(s.ps[3].expressUntil > 170);
  s.day++;
  S.act(s, 0, "express");
  assert(s.ps[0].expressUntil > 170);
  console.log(
    "Express distance, four couriers, timeout, retry and daily payout passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0],
    act = (k) => S.act(s, 0, k);
  act("jump");
  S.tick(s, [], 0.32);
  assert(Math.abs(p.height - 0.768) < 0.001);
  act("jump");
  S.tick(s, [], 0.34);
  assert.equal(p.height, 0);
  assert.equal(S.som(325), "325 000 so‘m");
  s.sold = 1;
  s.shelf = [1, 10, 1].map((g, i) => ({ g, bar: "2400001" + i }));
  act("toggle");
  const seen = new Set();
  for (let i = 0; i < 950 && s.customer?.stage !== "scan"; i++) {
    S.tick(s, [], 0.05);
    if (s.customer) seen.add(s.customer.stage);
  }
  assert.deepEqual([...seen], ["walk", "browse", "reach", "toTill", "scan"]);
  const c = s.customer;
  assert.equal(new Set(c.basket.map((item) => item.bar)).size, 3);
  assert.equal(s.shelf.length, 0);
  S.tick(s, [], 2);
  Object.assign(p, { x: -2, z: -4 });
  act("scan:" + c.basket[1].bar);
  assert.equal(c.scanned, 0);
  let sum = 0;
  for (const line of c.basket) {
    act("ring");
    assert.equal(c.stage, "scan");
    act("scan:" + line.bar);
    act("scan:" + line.bar);
    sum += line.price;
    assert.equal(c.subtotal, sum);
    assert.equal(s.till, 0);
  }
  for (const k of ["ring", "collect", "drawer", "deposit", "deposit"]) act(k);
  assert.equal(s.till, 500);
  assert.equal(s.receipts.length, 1);
  assert.equal(s.receipts[0].lines.length, 3);
  assert.equal(s.departing.stage, "leave");
  for (let j = 0; j < 240; j++) S.tick(s, [], 0.05);
  assert(!s.departing);
  console.log(
    "Jump, UZS and three-item sale with duplicate and out-of-order scans passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  S.join(s, 1);
  const a = s.cart;
  Object.assign(a, { x: 0, z: 14, yaw: 0, team: [0, 1] });
  for (const theta of [0, 0.1, 0.2, 0.3, 0.45]) {
    S.tick(
      s,
      [
        [0, 0, Math.PI + theta],
        [0, 0, 1],
      ],
      0.05,
    );
    assert(Math.abs(-a.yaw - theta) < 0.00001);
    assert(Math.abs(S.dist(s.ps[0], a) - 2.29) < 0.0001);
    assert(Math.abs(S.dist(s.ps[1], a) - 1.7) < 0.0001);
    assert(Math.abs(S.dist(s.ps[0], s.ps[1]) - 3.99) < 0.0001);
  }
  assert(a.steer < -0.25 && a.steer >= -0.67);
  for (let n = 0; n < 25; n++) S.tick(s, [[0, 0, Math.PI + 0.45]], 0.05);
  assert(Math.abs(a.steer) < 0.001);
  S.tick(s, [[0, 0, Math.PI + 0.21]], 0.05);
  assert(a.steer > 0.2);
  S.act(s, 0, "drop");
  assert.equal(a.steer, 0);
  console.log(
    "Cart steering, return to centre, two handle offsets and release passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  const a = s.cart,
    p = s.ps[0],
    initial = p.m;
  s.trial = { index: 0 };
  a.team = [0];
  function cross(mark) {
    Object.assign(a, { x: mark.x, z: mark.z + 0.02 });
    S.tick(s, [[0, -1, Math.PI]], 0.05);
  }
  cross(S.course[1]);
  assert.equal(s.trial.index, 0);
  for (const mark of S.course) cross(mark);
  assert.equal(s.trial.index, 3);
  assert(s.trial.time > 0);
  cross(S.course[2]);
  assert.equal(p.m, initial + 30);
  console.log("Cart course order, timer and single payout passed");
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0];
  s.open = true;
  s.shelf = [{ g: 6, bar: "24000017", price: 76 }];
  for (let i = 0; i < 400 && s.customer?.stage !== "reach"; i++)
    S.tick(s, [], 0.05);
  assert.equal(s.customer.stage, "reach");
  const fs = require("node:fs"),
    vm = require("node:vm"),
    T = require("./three.min.js");
  const source = fs.readFileSync("shift.js", "utf8");
  const customer = new T.Group();
  customer.limbs = Array.from({ length: 4 }, () => new T.Group());
  const ctx = {
    T,
    customer,
    cam: new T.PerspectiveCamera(),
    customerTalk: new T.Group(),
  };
  vm.runInNewContext(
    source.slice(
      source.indexOf("function moveShopper"),
      source.indexOf("let previousCount"),
    ),
    ctx,
  );
  for (let i = 0; i < 60; i++) ctx.moveShopper(s.customer, 0.016, p);
  assert(Number.isFinite(customer.rotation.y));
  assert(Math.abs(Math.abs(customer.rotation.y) - Math.PI) < 0.01);
  console.log("Walk to shelf, facing stock, next 60 updates passed");
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0];
  p.m = 1200;
  S.act(s, 0, "buyPickup");
  assert(!s.car);
  Object.assign(p, { x: 8, z: 25 });
  S.act(s, 0, "buyPickup");
  S.act(s, 0, "buyPickup");
  assert.equal(p.m, 500);
  S.act(s, 0, "paintPickup");
  assert.equal(s.car.paint, 1);
  Object.assign(p, { x: -8, z: 25 });
  S.act(s, 0, "upgradeCart");
  S.act(s, 0, "upgradeCart");
  assert.equal(p.m, 345);
  assert(s.cart.pro);
  Object.assign(s.car, { x: 0, z: 24, yaw: -Math.PI });
  Object.assign(s.cart, { x: 0.75, z: 28.23 });
  Object.assign(p, { x: 0, z: 24, face: Math.PI });
  s.lessonTow = { done: false };
  S.act(s, 0, "ride");
  S.act(s, 0, "hitch");
  assert(s.coupling);
  S.act(s, 0, "hitch");
  for (let j = 0; j < 14; j++) S.tick(s, [[0, -1, Math.PI]], 0.05);
  assert(s.cart.x > 0 && s.cart.x < 0.75);
  assert.equal(s.car.z, 24);
  for (let j = 0; j < 21; j++) S.tick(s, [[0, 0, Math.PI]], 0.05);
  assert(!s.coupling);
  assert.equal(s.tow, "car");
  for (let j = 0; j < 50; j++) S.tick(s, [[0, -1, Math.PI]], 0.05);
  assert(s.lessonTow.done);
  assert.equal(p.m, 410);
  assert(Math.abs(S.dist(s.car, s.cart) - 3.97) < 0.001);
  console.log(
    "Dealer, Pro cart, hitch lock, tow distance and delivery reward passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0],
    act = (k) => S.act(s, 0, k);
  Object.assign(p, { x: 4.05, z: 25, m: 854 });
  act("buyExpress");
  assert(!s.car);
  assert.equal(p.m, 854);
  p.m = 1200;
  act("buyExpress");
  assert(s.car.box);
  assert.equal(p.m, 345);
  act("boxPickup");
  assert(!s.car.box);
  act("boxPickup");
  assert(s.car.box);
  assert.equal(p.m, 345);
  act("tunePickup");
  act("tunePickup");
  assert(s.car.tuned);
  assert.equal(p.m, 250);
  act("ride");
  assert.equal(S.held(s, 0), s.car);
  const drive = (throttle, side, brake = 0, steps = 1) => {
    for (let i = 0; i < steps; i++) {
      const x = Math.sin(p.face),
        z = Math.cos(p.face);
      S.tick(
        s,
        [[x * throttle + z * side, z * throttle - x * side, p.face, brake]],
        1 / 60,
      );
    }
  };
  const face = p.face;
  drive(0, 1, 0, 40);
  assert.equal(p.face, face);
  assert(s.car.steer > 0.5);
  drive(1, 1, 0, 14);
  assert(p.face > face);
  assert(Math.abs(s.car.roll) > 0);
  assert(s.car.pitch < 0);
  drive(1, 0, 0, 77);
  assert.equal(s.car.kph, 45);
  drive(1, 0, 1, 6);
  assert(s.car.braking && s.car.kph < 45);
  assert(s.car.pitch > 0);
  drive(1, 0, 1, 38);
  assert.equal(s.car.kph, 0);
  const before = s.car.z;
  drive(-1, 0, 0, 40);
  assert.equal(s.car.gear, "R");
  assert(s.car.z > before);
  drive(-1, 0, 1, 22);
  act("drop");
  assert.equal(s.car.heave, 0);
  console.log(
    "Express purchase, free swaps, Sport, steering, suspension, brake and reverse passed",
  );
}
{
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0],
    act = (k) => S.act(s, 0, k);
  s.shelf = [6, 0, 10, 11].map((g, i) => ({
    g,
    bar: "240004" + i + "7",
    price: S.goods[g][2],
  }));
  s.open = true;
  s.lineLesson = { done: false };
  const step = (n) => {
    for (let i = 0; i < n; i++) S.tick(s, [], 0.05);
  };
  step(410);
  assert.deepEqual(
    s.line.map((q) => q.person),
    [1, 2],
  );
  let subtotal = 0;
  for (let i = 0; i < 3; i++) {
    const c = s.customer;
    assert.equal(c.person, i);
    assert.equal(c.count, i === 0 ? 2 : 1);
    assert.equal(s.line.length, 2 - i);
    for (let j = 0; j < 400 && c.stage !== "scan"; j++) step(1);
    assert.equal(c.stage, "scan");
    Object.assign(p, { x: -2, z: -4 });
    for (const l of c.basket) {
      act("scan:" + l.bar);
      subtotal += l.price;
    }
    for (const action of ["ring", "collect", "drawer", "deposit", "deposit"])
      act(action);
    assert.equal(s.till, subtotal);
    assert.equal(s.sold, i + 1);
    step(290);
  }
  assert.equal(s.lineLesson.done, true);
  assert.equal(s.line.length, 0);
  assert.equal(s.customer, null);
  assert.equal(p.m, 500 + 40 + 70 + 60 + 80 + 90);
  assert.equal(
    new Set(s.receipts.flatMap((x) => x.lines.map((l) => l.bar))).size,
    4,
  );
  console.log(
    "FIFO, three receipts, four distinct line items and single 90,000 reward passed",
  );
}
{
  // Opening an empty store must not use up the customer's wait time.
  const s = S.init();
  S.join(s, 0);
  const p = s.ps[0],
    act = (k) => S.act(s, 0, k);
  act("toggle");
  for (let j = 0; j < 550; j++) S.tick(s, [], 0.05);
  assert(!s.customer);
  Object.assign(p, { x: 2, z: -4 });
  s.loads.push({
    g: 0,
    team: [0],
    n: 1,
    id: 1,
    bar: "47000018",
    owner: 0,
    x: 2,
    z: -4,
    check: true,
  });
  act("use");
  assert(s.next - s.t >= 12 && s.next - s.t <= 23);
  for (let j = 0; j < 220; j++) S.tick(s, [], 0.05);
  assert(!s.customer);
  act("toggle");
  for (let j = 0; j < 320; j++) S.tick(s, [], 0.05);
  assert(!s.customer);
  act("toggle");
  assert(s.next - s.t >= 12 && s.next - s.t <= 23);
  for (let j = 0; j < 950 && s.customer?.stage !== "scan"; j++)
    S.tick(s, [], 0.05);
  assert.equal(s.customer?.stage, "scan");
  assert.equal(s.customer.basket[0].bar, "47000018");
  assert.equal(s.shelf.length, 0);
  console.log(
    "Open, shelve, wait, close, reopen and independent checkout passed",
  );
}
{
  const s = S.init();
  S.join(s,0);
  const p = s.ps[0];
  Object.assign(p,{x:5,z:25});
  const v = s.car = {model:'car',team:[],x:2,z:25,yaw:-Math.PI,n:1,cargo:null};
  S.act(s,0,'hen23');
  const money = p.m;
  s.hen.until=.01;
  S.tick(s,[],.05);
  assert(!s.hen);
  assert.equal(p.m,money);
  S.act(s,0,'hen23');
  v.team.push(0);
  for (const z of s.hen.route) {
    Object.assign(v,{z,speed:0,vx:0,vz:0});
    for(let i=0;i<16;i++) S.tick(s,[],.05);
  }
  assert(!s.hen);
  assert.equal(p.m,money+110);
  v.team.length=0; v.z=p.z=25; p.x=5;
  S.act(s,0,'hen23');
  assert(!s.hen);
  console.log('Taxi timeout, stops, reward and daily limit passed');
}
for (const vehicle of ["car","bike"]) {
  const create=()=>{
    const s=S.init();
    S.join(s,0);
    s[vehicle]={x:0,z:99,team:[0],model:vehicle,yaw:-Math.PI,n:1};
    s.rally24={vehicle,index:0,wait:0,lastX:0,lastZ:99,route:[[0,81],[-1.85,59],[1.85,37],[0,14]],peak:0};
    return s;
  };
  const s=create(),r=s.rally24;
  for(const [x,z] of r.route){
    Object.assign(s[vehicle],{x,z,speed:0,vx:0,vz:0});
    S.tick(s,[],.05);
  }
  assert.equal(r.index,3);
  assert(!r.end);
  for(let i=0;i<16;i++)S.tick(s,[],.05);
  assert.equal(r.end,"Marra");
  const miss=create();
  Object.assign(miss[vehicle],{x:3,z:80});
  S.tick(miss,[],.05);
  assert.match(miss.rally24.end,/chetga/);
  const late=create();
  late.t=60;
  S.tick(late,[],.05);
  assert.equal(late.rally24.end,"Vaqt tugadi");
}
console.log("Rally gates, parking hold, missed gate and timeout passed");
{
  const s=S.init(); S.join(s,0);
  const p=s.ps[0],v=s.bike={model:"bike",x:0,z:260,n:1,yaw:-Math.PI,team:[0]};
  for(let j=0;j<120;j++)for(const dt of [1/30,.00002])S.tick(s,[[0,-1,Math.PI]],dt);
  assert(v.kph>=92 && v.z<205 && v.fuel<100);
  for(let i=0;i<36;i++) S.tick(s,[[0,-1,Math.PI,1]],.05);
  assert.equal(v.speed,0);
  Object.assign(v,{x:0,z:-5.99,speed:16});
  S.tick(s,[[0,-1,Math.PI]],.05);
  assert(v.damage>20);
  Object.assign(v,{x:3,z:68,kph:0,speed:0,fuel:20});
  const cash=p.m;
  S.act(s,0,"fix25");assert.equal(p.m,cash);
  S.act(s,0,"fuel25");assert.equal(v.fuel,100);assert.equal(p.m,cash-36);
  S.act(s,0,"fuel25");assert.equal(p.m,cash-36);
  v.x=-3; S.act(s,0,"fix25");assert(!v.damage);
  const before=p.m;
  S.act(s,0,"oil25");S.act(s,0,"deliver25");assert.equal(p.m,before);
  v.z=14;S.act(s,0,"deliver25");S.act(s,0,"deliver25");assert.equal(p.m,before+85);
  v.z=68;S.act(s,0,"cell25");v.z=136;v.parcel25.dented=true;
  S.act(s,0,"deliver25");assert.equal(p.m,before+185);
  v.z=68;S.act(s,0,"oil25");s.t+=51;S.tick(s,[],.02);assert(!v.parcel25);
  v.z=160;v.fuel=0;S.act(s,0,"reserve25");assert.equal(v.fuel,15);
  console.log("Tiny-step motorcycle, brake, damage, fuel, repair, jobs, expiry and recovery passed");
}
{
  const s=S.init();S.join(s,0);
  const car=s.car={model:"car",team:[0],n:1,x:0,z:74,yaw:-Math.PI};
  s.tow="car";s.dock26={wait:0,done:false};
  Object.assign(s.cart,{x:0,z:77.97,yaw:-Math.PI});
  const drive=(x,z,brake=0)=>S.tick(s,[[x,z,Math.PI,brake]],1/60);
  for(let i=0;i<330 && s.cart.z<90.55;i++)drive(0,1);
  assert.equal(car.gear,"R");
  for(let i=0;i<150;i++)drive(0,0,1);
  assert(s.dock26.done);assert.equal(s.ps[0].m,595);
  for(let i=0;i<320;i++){
    drive(i<120?-.42:.35,-1);
    const a=-car.yaw;
    const h=Math.hypot(car.x-2.03*Math.sin(a)-s.cart.x,car.z-2.03*Math.cos(a)-s.cart.z);
    assert(Math.abs(h-1.94)<.0001);
  }
  assert(Math.abs(s.cart.x)>.25);
  console.log("Reverse bay, single payout and turning drawbar length passed");
}
{
  const s=S.init();S.join(s,0);
  const bike=s.bike={model:"bike",n:1,x:0,z:420,team:[0],yaw:-Math.PI,speed:26};
  for(let i=0;i<32;i++){
    const a=-bike.yaw;
    S.tick(s,[[Math.sin(a)+Math.cos(a),Math.cos(a)-Math.sin(a),a]],1/60);
    assert(Math.abs(bike.yaw+a)*60*bike.speed<6.81);
  }
  console.log("High-speed bike steering bound passed");
}
{
  const s=S.init();S.join(s,0);
  const p=s.ps[0],v=s.car={model:"car",x:0,z:68,n:1,yaw:0,team:[0]};
  const money=p.m;
  S.act(s,0,"glass27");assert.equal(v.parcel25.id,2);
  S.act(s,0,"paint27");assert.equal(v.parcel25.id,2);
  v.z=200;S.act(s,0,"deliver25");S.act(s,0,"deliver25");
  assert.equal(p.m,money+180);
  v.z=68;S.act(s,0,"paint27");v.speed=16;
  S.tick(s,[[0,1,0]],.04);
  assert(v.parcel25.fast);assert.equal(S.pay27(v.parcel25),220);
  Object.assign(v,{z:650,kph:0,speed:0});S.act(s,0,"deliver25");
  assert.equal(p.m,money+400);
  v.z=68;S.act(s,0,"glass27");v.parcel25.dented=true;
  assert.equal(S.pay27(v.parcel25),120);
  v.z=S.roadEnd;v.speed=16;S.tick(s,[[0,1,0]],.05);
  assert(v.impact25.dents[0]>0);
  s.t+=1;v.speed=-4;v.z=-6;S.tick(s,[[0,-1,0]],.05);
  assert(v.impact25.dents[3]>0 && v.impact25.dents[0]>0);
  Object.assign(v,{x:-3,z:68,kph:0,speed:0});S.act(s,0,"fix25");
  assert(!v.impact25 && !v.damage);
  console.log("Freight bonuses, one payout, front/rear impact memory and repair passed");
}
{
  const src=require("node:fs").readFileSync("garage.js","utf8");
  const s=S.init();S.join(s,0);
  const hits=[0,0],canvases=hits.map((_,i)=>({getContext:()=>({
    createLinearGradient:()=>({addColorStop(){}}),
    fillRect(...args){assert(args.every(Number.isFinite));hits[i]++}
  })}));
  const env={s,me:0,Sim:S,R:{},$:()=>({children:canvases})};
  const code=src.slice(src.indexOf("function park27("),src.indexOf("// Zarafshon Cargo"));
  require("node:vm").runInNewContext(code,env);
  const v={x:0,z:68,yaw:0};
  env.mirrors27(v,1);assert(hits.every(n=>n>60));
  const before=hits.slice();env.mirrors27(v,2);assert.deepEqual(hits,before);
  v.z+=4;env.mirrors27(v,3);assert(hits.every((n,i)=>n>before[i]));
  s.tow="car";s.dock26={};Object.assign(s.cart,{x:0,z:91,yaw:-Math.PI});
  assert(Math.abs(env.park27(v)-1.46)<.2);
  s.cart.z=92.4;assert(env.park27(v)<.2);
  console.log("Both Canvas mirrors, cached pose and trailer parking sensor passed");
}
{
  const s=S.init();S.join(s,0);
  const p=s.ps[0];Object.assign(p,{x:4.1,z:25,m:1200});
  S.act(s,0,"buyVan28");assert(s.car.van28 && s.traffic28);
  S.act(s,0,"buyVan28");assert.equal(p.m,280);
  S.act(s,0,"grip28");S.act(s,0,"grip28");assert.equal(p.m,215);
  S.act(s,0,"tunePickup");assert(s.car.tuned && s.car.grip28);
  S.act(s,0,"boxPickup");assert(s.car.box);
  Object.assign(s.car,{x:0,z:68,yaw:0,team:[0]});
  s.run28={until:60};
  for(let j=0;j<200;j++)S.tick(s,[[0,1,0]],.025);
  assert.equal(s.fleet28.length,14);assert(s.fleet28[0].z>45 && s.fleet28[1].z<102);
  assert(s.car.kph>65);
  const before=p.m;
  Object.assign(s.car,{z:328,speed:0,kph:0});
  for(let i=0;i<3;i++)S.tick(s,[],.05);
  assert.equal(p.m,before+240);
  const n=s.fleet28[0];n.x=0;n.z=322;n.speed=6;
  S.tick(s,[],.05);
  assert(n.brake && n.speed<6);
  console.log("Cargo purchase, all-season grip, 14 NPCs, braking, Sport and single delivery payout passed");
}
{
 const s=S.init();S.join(s,0);const p=s.ps[0];Object.assign(p,{m:1200,x:4.1,z:25});
 S.act(s,0,"buySedan29");const v=s.car;
 assert(v.sedan29 && s.traffic28 && v.box);assert.equal(p.m,370);
 S.act(s,0,"boxPickup");assert(v.box && p.m===370);
 assert.deepEqual([0,6,16,18].map(t=>S.phase29(t,0)),[0,2,1,0]);
 Object.assign(v,{x:0,z:101.9,speed:11,team:[0],yaw:0});
 s.run29={until:65};S.tick(s,[[0,1,0]],.05);assert(s.run29.fault && s.weather===1);
 const n=s.fleet28[0];Object.assign(n,{z:99,speed:6});
 for(let i=0;i<70;i++)S.tick(s,[],.05);
 assert(n.z<102 && n.brake);
 s.t=7;S.tick(s,[],.05);assert(!n.brake);
 Object.assign(v,{z:200,speed:0,kph:0});S.tick(s,[],.05);S.tick(s,[],.05);
 assert.equal(p.m,490);
 s.run29={until:65};S.tick(s,[],.05);assert.equal(p.m,750);
 console.log("Sedan purchase, signal phases, rain, NPC yielding and 120/260 payouts passed");
}
let clean30;
for(const mistake of [false,true]){
  const s=S.init(); S.join(s,0);
  Object.assign(s.ps[0],{x:-2,z:-4});
  s.customer={stage:"scan",person:0,x:-2,z:-3};
  S.labelLesson30(s);
  const c=s.customer, run=k=>S.act(s,0,k);
  for(const [i,line] of c.basket.entries()){
    const key="manual:"+line.bar.slice(-4);
    run(key); assert.equal(c.scanned,i);
    run("scan:"+line.bar);
    if(line.torn){
      assert.equal(c.scanned,i);
      if(mistake){run("manual:9999");assert.equal(c.scanned,i)}
      run(key);run(key);
    }
    assert.equal(c.scanned,i+1);
  }
  assert.equal(c.subtotal,c.price);assert.equal(c.stage,"ring");
  for(const k of ["ring","collect","drawer","deposit"])run(k);
  const paid=s.ps[0].m;
  run("deposit");assert.equal(s.ps[0].m,paid);assert.equal(s.sold,1);
  assert.equal(s.till,c.price);
  if(!mistake)clean30=paid;else assert.equal(clean30-paid,60);
}
console.log("Five items, two manual recoveries, bonus difference and single payment passed");
for(const mode of ["perfect","plain","late"]){
 const s=S.init();S.join(s,0);
 const p=s.ps[0];Object.assign(p,{m:1200,x:4.1,z:25});
 S.act(s,0,"buySedan29");
 const v=s.car,run=k=>S.act(s,0,k),tick=n=>{for(let i=0;i<n;i++)S.tick(s,[],.05)};
 run("right31");assert(!v.ind31);
 Object.assign(v,{team:[0],x:-5,z:130,yaw:0,speed:0});
 s.help31={until:mode==="late"?1:100,wait:0};
 if(mode==="perfect"){run("right31");tick(1);assert(s.help31.warned)}
 if(mode==="plain")v.damage=2;
 run("hazard31");tick(25);assert((mode==="late" || s.weather===1) && !s.help31.fixed);
 run("hazard31");tick(1);assert(!v.ind31);
 run("hazard31");tick(62);
 if(mode==="late"){assert(s.help31.end && !s.help31.fixed);assert.equal(p.m,370);continue}
 assert(s.help31.fixed && !v.ind31);
 if(mode==="perfect"){run("left31");tick(1);assert(s.help31.merged)}
 Object.assign(v,{x:0,z:200});tick(5);
 assert.equal(p.m,370+(mode==="perfect"?330:185));
}
console.log("Roadside repair, hazard reset, payout, deadline and driver authority passed");
{
 const s=S.init(); S.join(s,0);
 const p=s.ps[0]; Object.assign(p,{m:1200,x:4.1,z:25});
 S.act(s,0,"buySedan29");
 const v=s.car,j=s.help31={until:100,wait:0};
 Object.assign(v,{team:[0],x:0,z:68,yaw:0,speed:0});
 Object.assign(p,{x:0,z:68,face:0});
 let step=0;
 for(let i=0;i<3000 && !j.end;i++){
   const a=-v.yaw;
   if(!step && v.z>103){S.act(s,0,"right31");step++}
   if(step===1 && j.parked){S.act(s,0,"hazard31");step++}
   if(step===2 && j.fixed){S.act(s,0,"left31");step++}
   const aim=j.fixed?0:v.z>105?-5:0;
   const angle=Math.atan2(aim-v.x,j.fixed?2:6);
   const steer=Math.min(.8,Math.max(-.8,2*(angle-a)));
   const throttle=v.z>159 && v.z<162 && s.t<35.2?0:v.z>(j.fixed?198:128)?0:.24;
   const x=throttle*Math.sin(a)+steer*Math.cos(a);
   const z=throttle*Math.cos(a)-steer*Math.sin(a);
   S.tick(s,[[x,z,a,0]],.04);
 }
 assert(j.fixed && j.warned && j.merged && !j.fault && !v.damage);
 assert.equal(p.m,700);
 console.log("Complete 68 to 200 m roadside drive passed without collisions");
}
// 0.32. Drive, wash, cancel, retry, speed enforcement and no double charges.
function patrolTest32(){
 const s=S.init(); S.join(s,0);
 Object.assign(s.ps[0],{m:1200,x:4.1,z:25});
 S.act(s,0,"buySedan29");
 Object.assign(s.car,{team:[0],x:0,z:68,yaw:0,speed:0,dirt32:.84});
 Object.assign(s.ps[0],{x:0,z:68,face:0});
 s.rinse32={until:115};
 return s;
}
for(const delta of [1/60,.04,.05]){
 const s=patrolTest32();s.rinse32.demo=true;
 let frames=0;
 while(!s.rinse32.end && frames<7200){S.tick(s,[],delta);frames++}
 assert(s.rinse32.washed && !s.rinse32.fault && s.car.z>259 && s.ps[0].m===355);
 console.log('Wash demo completed',delta,frames,'simulation steps');
}
{
 const s=patrolTest32(),v=s.car,p=s.ps[0],run=k=>S.act(s,0,k);
 Object.assign(v,{z:91.8,speed:16}); S.tick(s,[[0,1,0]],.05);
 assert(v.radar32.over && s.rinse32.fault);assert.equal(p.m,335);
 Object.assign(v,{z:91.8,speed:16});S.tick(s,[[0,1,0]],.05);assert.equal(p.m,335);
 Object.assign(v,{x:-5.65,z:234,kph:0,speed:0});
 run("wash32");assert(v.wash32);S.tick(s,[[0,1,0]],.05);assert(!v.wash32);assert.equal(p.m,335);
 Object.assign(v,{kph:0,speed:0});run("wash32");run("wash32");
 for(let n=0;n<130;n++)S.tick(s,[],.05);
 assert.equal(p.m,320);assert.equal(v.dirt32,0);
 Object.assign(v,{x:0,z:263});S.tick(s,[],.05);S.tick(s,[],.05);assert.equal(p.m,515);
}
for(const [i,guest] of S.guests32.entries()){
 const s=S.init();S.join(s,0);
 const p=s.ps[0];Object.assign(p,{x:-2,z:-4});
 const run=k=>S.act(s,0,k),item={g:6,bar:"24000017",price:76};
 s.comedy32={tips:0};
 s.customer={stage:"scan",person:i+4,item,basket:[item],price:76,subtotal:0,scanned:0,count:1};
 run("reply32:"+guest.correct);run("reply32:"+(1-guest.correct));assert(s.customer.reply32);
 for(const k of ["scan:"+item.bar,"ring","collect","drawer","deposit","deposit"])run(k);
 assert.equal(s.comedy32.tips,1);assert.equal(s.till,76);
}
{
 const s=S.init(); S.join(s,0);
 const p=s.ps[0]; Object.assign(p,{m:1200,x:4.1,z:25});
 S.act(s,0,"buySedan29");
 const v=s.car,j=s.rinse32={until:115};
 Object.assign(v,{team:[0],x:0,z:68,yaw:0,speed:0,dirt32:.84});
 Object.assign(p,{x:0,z:68,face:0});
 for(let i=0;i<3000 && !j.end;i++){
   const a=-v.yaw;
   if(!j.washed && !v.wash32 && S.washZone32(v) && S.stopped25(v))S.act(s,0,"wash32");
   const aim=j.washed?v.z<238?-5.65:0:v.z>204?-5.65:0;
   const angle=Math.atan2(aim-v.x,5);
   const steer=Math.min(.77,Math.max(-.77,2*(angle-a)));
   const throttle=v.z>(j.washed?261.7:233.25)?0:.23;
   const x=throttle*Math.sin(a)+steer*Math.cos(a);
   const z=throttle*Math.cos(a)-steer*Math.sin(a);
   S.tick(s,[[x,z,a,0]],.04);
 }
 assert(j.washed && !j.fault && v.z>259);assert.equal(p.m,675);
 console.log("Patrol, 15k wash and 320k delivery with manual vehicle inputs passed");
}

for(const tow of [false,true]){
 const s=patrolTest32();delete s.rinse32;
 S.begin33(s,tow);
 const j=s.service33,v=s.car,p=s.ps[0],initial=p.m;
 const stages=tow?S.recovery33:S.repairs33;
 const run=i=>S.act(s,0,"service33:"+i);
 run(1);assert.equal(j.at,null);
 S.tick(s,[[0,1,0,0]],.05);assert.equal(v.z,94);
 for(let i=0;i<stages.length;i++){
   run(i);const at=j.at;assert.notEqual(at,null);
   S.tick(s,[],.05);run(i);assert.equal(j.at,at);
   for(let k=0;k<200 && j.at!=null;k++)S.tick(s,[],.05);
   assert.equal(j.stage,i+1);
 }
 assert.equal(v.flat33,false);
 if(!tow){
   assert(j.drive && !j.done);assert.equal(p.m,initial);
   v.z=p.z=144;
 }
 for(let k=0;k<60;k++)S.tick(s,[],.05);
 assert(j.done);assert.equal(p.m,initial+(tow?215:285));
 assert.equal(v.z,144);
}
console.log("Both 0.33 service jobs, movement lock, ordering and one-time awards passed");

for(const id of [4,5]){
 const s=S.init(); S.join(s,0);
 Object.assign(s,{night:true,nightRide34:true,retryAt:240});
 const p=s.ps[0],v=s.car={x:0,z:68,team:[0],n:1,model:"car",tuned:true,fuel:100};
 Object.assign(p,{x:0,z:68,face:0});
 S.act(s,0,S.dispatch27[id]);
 const run=S.runs25[id],start=p.m;
 for(let k=0;k<run.time*20;k++){
   const brake=v.z>=run.z-2.6;
   S.tick(s,[[0,brake?0:.93,0,brake?1:0]],.05);
   if(S.destination25(v)&&S.stopped25(v))break;
 }
 assert(v.parcel25 && S.destination25(v) && v.fuel>0 && s.weather===1);
 S.act(s,0,"deliver25");S.act(s,0,"deliver25");
 assert.equal(p.m,start+run.price);
 console.log(run.name,Math.round(s.t),"s",Math.floor(v.fuel)+"% left");
 Object.assign(v,{z:1200,x:3,speed:0,kph:0});
 S.act(s,0,"fuel25");assert.equal(v.fuel,100);
 S.act(s,0,"light34");assert(!v.parcel25);
 v.x=-3;v.damage=31;S.act(s,0,"fix25");assert.equal(v.damage,0);
}

{
  const s=S.init();S.join(s,0);
  const p=s.ps[0],act=k=>S.act(s,0,k);
  p.m=3000;
  act("store35:order:99:1");assert.equal(s.bins35.length,0);
  Object.assign(p,{x:-2,z:-4});
  act("store35:build");assert(!s.market35);
  for(const invalid of ["order:100:1","order:2:-3","order:2:4","hire:typo"])act("store35:"+invalid);
  assert.equal(p.m,3000);
  act("expand");act("store35:build");act("store35:build");
  assert(s.wide&&s.market35);assert.equal(p.m,1600);
  assert.equal(S.capacity35(s),12);assert.equal(S.binLimit35(s),36);
  for(let j=0;j<13;j++)act("store35:order:12:3");
  assert.equal(s.bins35.length,36);
  assert.equal(new Set(s.bins35.map(l=>l.bar)).size,36);
  assert.equal(p.m,1600-36*S.price35(12));
  const bar=s.bins35[0].bar;
  act("store35:put:"+bar);act("store35:put:"+bar);
  assert.equal(s.shelf.length,1);
  const before=p.m;
  for(const role of ["stock","cash","cash","stock"])act("store35:hire:"+role);
  assert.equal(p.m,before-160);
  for(let i=0;i<1400;i++)S.tick(s,[],.05);
  assert.equal(s.shelf.length,12);assert.equal(s.bins35.length,24);
  assert(!s.customer);
  act("finish");act("settle");act("sleep");
  assert.equal(s.day,2);assert.deepEqual(s.crew35,{});
  assert.equal(s.bins35.length,24);
}
{
  const s=S.init();S.join(s,0);S.marketLesson35(s);
  S.act(s,0,"store35:order:95:3");
  assert.equal(s.orders35,3);
  for(let i=0;i<4000&&!s.won35;i++)S.tick(s,[],.05);
  assert(s.won35);assert.equal(s.sold,3);
  assert.equal(s.receipts.length,3);
  assert(s.receipts.every(r=>r.cashier==="Dilshod"));
  assert.equal(s.till,s.receipts.reduce((a,r)=>a+r.price,0));
  const bars=[...s.bins35,...s.shelf,...s.receipts.flatMap(r=>r.lines)].map(l=>l.bar);
  assert.equal(new Set(bars).size,21);assert.equal(bars.length,21);
  const cash=s.ps[0].m;
  for(let j=0;j<20;j++)S.tick(s,[],.05);
  assert.equal(s.ps[0].m,cash);
}
console.log("100 products, expansion, shift contracts, unique stock, three automatic sales and one award passed");
{
  const s=S.init(); S.join(s,0); S.begin36(s);
  // Isolate the original geometry tests from the moving cars tested below.
  s.traffic28=false;
  const v=s.car,p=s.ps[0],c=s.city36;
  const wait=n=>{for(let i=0;i<n;i++)S.tick(s,[[0,0,0]],.05)};
  const park=(x,z)=>{Object.assign(v,{x,z,vx:0,vz:0,kph:0,speed:0});Object.assign(p,{x,z})};
  for(const z of S.crossings36){
    for(let x=-56;x<=56;x++)assert(S.street36(x,z));
    // Travel across the former x=9 limit in both directions using vehicle physics.
    for(const d of [-1,1]){
      park(0,z);v.yaw=-d*Math.PI/2;p.face=-v.yaw;
      for(let i=0;i<50;i++)S.tick(s,[[d,0,d*Math.PI/2]],.05);
      assert(d*v.x>12 && Math.abs(v.z-z)<1,JSON.stringify([v.x,v.z]));
    }
  }
  assert(!S.street36(29,940)&&!S.street36(-65,1000));
  for(let z=880;z<=1132;z++)assert(S.street36(-56,z)&&S.street36(56,z));
  const money=p.m;
  park(-56,940);wait(18);assert(!c.job);
  park(-56,955);wait(1);
  park(-56,940);wait(20);assert(!c.job);wait(12);
  assert.equal(c.target,1);assert.equal(c.job.load,"Meva qutilari");
  const pay=c.job.pay;
  park(56,940);wait(32);
  assert.equal(c.count,1);assert.equal(p.m,money+50+pay+40);
  wait(110);assert(!c.job);assert.equal(c.count,1);
  park(56,1000);wait(1);park(56,1066);wait(32);
  assert(c.job);assert.equal(c.target,0);
  const pay2=c.job.pay;v.damage=9;
  park(-56,1066);wait(35);assert.equal(c.count,1);
  park(-56,940);wait(32);assert.equal(c.count,2);
  assert.equal(p.m,money+225+pay+40+pay2);
  console.log("City loop, six driving exits, four discoveries, damage bonus and repeat delivery passed");
}
{
  const hub={x:.786,y:.39,z:1.235},R=hub.y;
  const wheel=(m,turn=0,sign=1)=>S.hub38({...hub,x:sign*hub.x},m,0,turn,.33,2.47,false);
  assert(Math.abs(wheel(2*Math.PI*R).step-2*Math.PI)<1e-9);
  assert(wheel(-1).step===-wheel(1).step);
  assert.equal(wheel(0).step,0);
  assert.equal(wheel(33).step,0);
  assert(wheel(1,.12).step<wheel(1,.12,-1).step);
  assert(wheel(1,.12).angle>wheel(1,.12,-1).angle);
  const swivel=S.hub38(hub,0,.7,0,0,1,true);
  assert(swivel.step>1.75&&swivel.angle>1.5);
  assert.equal(S.hub38(hub,0,0,0,0,1,true,swivel.angle).angle,swivel.angle);
  const fs=require("node:fs");
  for(const file of ["sedan29","roadvan28","roadsedan29","moto","arava","atlas22","van28","pikap","taxi38","delivery38","suv38"]){
    const b=fs.readFileSync("models/"+file+".glb");
    const model=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
    const wheels=model.nodes.filter(n=>/^Wheel\d+$/.test(n.name));
    assert.equal(wheels.length,file==="moto"?2:4);
    for(const w of wheels)assert(w.translation[1]>.29&&w.translation[1]<.45);
  }
  console.log("11 GLB wheel rigs, circumference, reverse, swivel, turning and teleport passed");
}
{
  const s=S.init(); S.join(s,0); S.begin36(s);
  for(let i=0;i<3;i++)for(let t=0;t<48;t+=.05){
    assert(!(S.signal38(t,i)===2&&S.signal38(t,i,true)===2));
    if(S.pedestrian38(t,i).walk)assert.equal(S.signal38(t,i),0);
  }
  for(const [i,route] of S.loops38.entries()){
    let last=S.pose38(i,0);
    for(let m=.15;m<route.total+2;m+=.15){
      const cur=S.pose38(i,m);
      assert(Math.abs(S.dist(cur,last)-.15)<.0001);
      assert(S.street36(cur.x,cur.z));last=cur;
    }
  }
  S.tick(s,[],.04);
  const c=s.city36;
  assert.equal(s.fleet28.length,14);assert.equal(c.cars.length,8);
  const start=c.cars.map(n=>n.m);
  let braking=0;
  for(let t=0;t<4800;t++){
    S.tick(s,[],.05);
    for(const [i,v] of c.cars.entries()){
      if(v.brake)braking++;
      for(const q of s.fleet28)assert(S.dist(q,v)>3.3);
      for(let j=0;j<i;j++)assert(S.dist(c.cars[j],v)>3.3);
    }
  }
  assert(braking>0);
  c.cars.forEach((n,i)=>assert(n.m>start[i]+2*S.loops38[n.loop].total));
  console.log("240 seconds of traffic, signal separation, 8 looping vehicles and 14 main road vehicles passed");
}
{
  const s=S.init(); S.join(s,0);s.homeLesson38=true;
  const p=s.ps[0],act=k=>S.act(s,0,k);
  Object.assign(p,{x:-6.5,z:200});
  act("garage38");assert(!s.garage38);
  act("house");act("garage38");act("lounge38");act("garage38");
  assert.equal(p.m,70);
  const v=s.car={model:"car",sedan29:true,x:-5,z:209,yaw:Math.PI/2,team:[0],n:1,damage:32};
  Object.assign(p,{x:v.x,z:v.z,face:-Math.PI/2});
  act("repair38");assert.equal(v.damage,32);
  for(let i=0;i<38;i++)S.tick(s,[[-1,0,-Math.PI/2]],.025);
  for(let i=0;i<50;i++)S.tick(s,[[0,0,-Math.PI/2,1]],.025);
  assert(S.near(v,-11.8,209)&&S.stopped25(v));
  act("repair38");assert.equal(v.damage,0);assert(s.homeDone38);
  v.damage=17;act("repair38");assert.equal(v.damage,17);
  s.day++;act("repair38");assert.equal(v.damage,0);assert.equal(p.m,170);
  console.log("Home, furniture, garage entry, daily repair and one-time lesson completion passed");
}
{
  for(const t of [1,13]){
    const s=S.init(); S.join(s,0); S.begin36(s);
    s.t=t;s.ps[0].z=s.car.z=870.7;
    const job=s.city36.job={load:"Meva qutilari",pay:80,damage:0};
    for(let i=0;i<18;i++)S.tick(s,[[0,1,0]],.05);
    assert(s.car.z>871.1);
    assert.equal(!!job.red,t===13);
  }
  console.log("Green and red crossings with a live delivery passed");
}
