const S = require("./sim");
const makeId = () =>
  crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
async function api(db, body) {
  const now = Date.now(),
    { op, secret, id, target, code, token, u, actions } = body;
  const query = (sql, ...args) => db.prepare(sql).bind(...args);
  const read = async (key) => {
    let row = await query("SELECT * FROM sessions WHERE id=?", key).first();
    return row && { ...row, value: JSON.parse(row.data) };
  };
  async function edit(key, fn) {
    for (let j = 0; j < 12; j++) {
      let row = await read(key),
        o = row?.value || {},
        out = fn(o, row?.seen);
      if (out.error) return out;
      let written = row
        ? await query(
            "UPDATE sessions SET data=?,seen=?,v=v+1 WHERE id=? AND v=?",
            JSON.stringify(o),
            now,
            key,
            row.v,
          ).run()
        : await query(
            "INSERT OR IGNORE INTO sessions VALUES(?,1,?,?)",
            key,
            JSON.stringify(o),
            now,
          ).run();
      if (written.meta.changes) return out;
    }
    return { error: "Server band. Qayta urinib ko‘ring." };
  }
  const isId = (x) => typeof x === "string" && /^[A-Z0-9]{8}$/.test(x);
  if (op === "register") {
    await query("DELETE FROM sessions WHERE seen<?", now - 86400000).run();
    let key = makeId(),
      pass = crypto.randomUUID();
    return edit("p" + key, (o) => {
      if (o.pass) return { error: "Yana urining" };
      o.pass = pass;
      return { id: key, secret: pass };
    });
  }
  if (op) {
    if (!isId(id) || !secret) return { error: "ID xato" };
    const owner = await read("p" + id);
    if (!owner || owner.value.pass !== secret) return { error: "ID eskirgan" };
    if (op === "poll")
      return edit("p" + id, (o) => ({
        invite: o.until > now ? o.invite : null,
      }));
    if (op === "clear")
      return edit("p" + id, (o) => {
        o.invite = null;
        return { ok: true };
      });
    if (op !== "invite" || !isId(target) || !isId(code) || target === id)
      return { error: "Do‘st ID sini tekshiring" };
    return edit("p" + target, (o, t) => {
      if (!o.pass || now - t > 25000)
        return { error: "Do‘stingiz Jamoa oynasini ochsin" };
      if (o.until > now && o.invite && o.invite.from !== id)
        return { error: "Do‘stingizda boshqa taklif bor" };
      o.invite = { from: id, code };
      o.until = now + 60000;
      return { ok: true };
    });
  }
  if (typeof code !== "string" || !/^[A-Z0-9]{4,10}$/.test(code))
    return { error: "Xona kodi xato" };
  const movement = Array.isArray(u)
    ? u.slice(0, 4).map((n) => (Number.isFinite(n) ? n : 0))
    : [];
  return edit("r" + code, (o, t) => {
    if (!t || now - t > 30000)
      Object.assign(o, { s: S.init(), players: [], last: now });
    const { s, players } = o;
    for (let j = 0; j < 4; j++)
      if (players[j] && now - players[j].time > 20000) {
        S.drop(s, j);
        delete s.ps[j];
        players[j] = null;
      }
    let i = token
      ? players.findIndex((x) => x && x.token === token)
      : [0, 1, 2, 3].find((j) => !players[j]);
    if (i == null) return { error: "Xona to‘la" };
    if (i < 0) return { error: "Xona yopildi" };
    let left = Math.min(1, (now - o.last) / 1000);
    const inputs = players.map((x) => (x && now - x.time < 900 ? x.u : []));
    while (left > 0) {
      let dt = Math.min(0.05, left);
      S.tick(s, inputs, dt);
      left -= dt;
    }
    o.last = Math.max(now, o.last);
    if (!token) {
      players[i] = { token: crypto.randomUUID() };
      S.join(s, i);
    }
    Object.assign(players[i], { time: now, u: movement });
    if (Array.isArray(actions))
      for (let k of actions.slice(0, 8)) S.act(s, i, k);
    return { s, token: players[i].token, i };
  });
}
module.exports = api;
