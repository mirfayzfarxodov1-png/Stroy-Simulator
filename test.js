const S = require("./sim"),
  assert = require("node:assert/strict");
for (let g = 0; g < 4; g++) {
  let s = S.init();
  for (let i = 0; i <= g; i++) {
    S.join(s, i);
    Object.assign(s.ps[i], { x: g < 2 ? -12 : 13, z: -5 });
    assert.equal(s.ps[i].m, 500);
  }
  S.act(s, 0, "deal");
  S.act(s, 0, "buy" + g);
  let load = s.loads[0],
    x = load.x;
  S.tick(s, [[1, 0]], 0.05);
  if (g) assert.equal(x, load.x);
  for (let i = 1; i <= g; i++) S.act(s, i, "use");
  function go(x) {
    for (let k = 0; k < 150 && Math.abs(load.x - x) > 0.16; k++)
      S.tick(s, [[Math.sign(x - load.x), 0]], 0.05);
  }
  while (load.z < 1.4) S.tick(s, [[0, 1]], 0.05);
  go(-2);
  while (load.z > -4) S.tick(s, [[0, -1]], 0.05);
  S.act(s, 0, "use");
  assert(load.check);
  go(2);
  S.act(s, 0, "use");
  assert.equal(s.shelf.length, 1);
  S.tick(s, [], 5.1);
  assert.equal(s.sold, 1);
  assert(s.ps[0].m > 500);
}
console.log("Sales and 1–4 person loads passed");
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
  for (let [g, shop, bonus] of S.story) {
    assert(S.inventory[shop].includes(g));
    let before = s.ps[0].m;
    s.shelf.push({ owner: 0, g, time: s.t + 1 });
    S.tick(s, [], 1.1);
    assert(s.ps[0].m >= before + S.goods[g][2] + bonus);
  }
  assert.equal(s.chapter, 4);
  console.log("Cinema campaign and stage bonuses passed");
}
