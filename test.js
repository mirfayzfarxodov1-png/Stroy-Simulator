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
  go(-2);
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
