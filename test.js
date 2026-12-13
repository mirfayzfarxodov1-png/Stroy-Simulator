const S = require("./sim"),
  assert = require("node:assert/strict");
for (let g = 0; g < 4; g++) {
  const s = S.init(),
    m = g < 2 ? 0 : 1;
  for (let i = 0; i <= g; i++) {
    S.join(s, i);
    Object.assign(s.ps[i], { x: S.shops[m][0], z: 8 });
  }
  S.act(s, 0, "deal");
  S.act(s, 0, "buy" + g);
  let l = s.loads[0];
  assert(l);
  for (let j = 1; j <= g; j++) S.act(s, j, "use");
  assert.equal(l.team.length, g + 1);
  Object.assign(l, { x: -2, z: -4 });
  S.act(s, 0, "use");
  assert(l.bar);
  Object.assign(l, { x: 2, z: -4 });
  S.act(s, 0, "use");
  S.tick(s, [], 15);
  assert.equal(s.sold, 0);
  assert(!s.customer);
  S.act(s, 0, "toggle");
  for (let k = 0; k < 210; k++) S.tick(s, [], 0.05);
  let c = s.customer;
  assert.equal(c.stage, "ask");
  let p = s.ps[g];
  Object.assign(p, { x: 2, z: -4 });
  S.act(s, g, "pick:" + l.bar);
  Object.assign(p, { x: c.x, z: c.z });
  S.act(s, g, "give");
  S.tick(s, [], 2);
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
  assert.equal(s.report.payouts.length, g + 1);
  for (let i = 0; i <= g; i++) {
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
  assert.equal(S.shops.length, 9);
  console.log("Cart speed and nine locations passed");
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
  Object.assign(p, { x: 8, z: 18 });
  S.act(s, 0, "deal");
  S.act(s, 0, "insult");
  assert.equal(p.deal, 0);
  S.act(s, 0, "hit");
  S.tick(s, [], 9.99);
  assert(!p.police.started);
  S.tick(s, [], 0.01);
  assert(p.police.started);
  for (let k = 0; k < 40; k++) S.tick(s, [], 0.05);
  assert(!p.police);
  assert.equal(p.m, 455);
  for (let n = 0; n < 3; n++) {
    S.act(s, 0, "buy0");
    assert.equal(S.held(s, 0).job.kind, n);
    S.act(s, 0, "drop");
  }
  console.log(
    "Profiles, gestures, insults, ten second chase and three events passed",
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
    let z = s.cart.z;
    for (let j = 0; j < 10; j++) S.tick(s, [[0, 1, 0]], 0.05);
    assert(s.cart.z > z);
    S.act(s, 0, "hitch");
    S.act(s, 0, "drop");
  }
  Object.assign(p, { x: -8, z: 48 });
  S.act(s, 0, "house");
  S.act(s, 0, "bed");
  assert(s.house && s.bed);
  S.tick(s, [], 240);
  assert(s.night && !s.open);
  console.log("Motorbike, pickup towing, team house, bed and night passed");
}
