const http = require("node:http"),
  fs = require("node:fs"),
  { randomUUID } = require("node:crypto"),
  S = require("./sim");
const rooms = new Map();
setInterval(() => {
  for (let [key, r] of rooms) {
    for (let [id, c] of Object.entries(r.clients))
      if (Date.now() - c.t > 15000) {
        S.drop(r.s, c.i);
        delete r.s.ps[c.i];
        delete r.inputs[c.i];
        delete r.clients[id];
      }
    if (!Object.keys(r.clients).length) rooms.delete(key);
    else S.tick(r.s, r.inputs, 0.05);
  }
}, 50);
http
  .createServer(async (req, res) => {
    const path = req.url.split("?")[0].slice(1) || "index.html";
    if (
      ["index.html", "sim.js", "view.js", "three.min.js", "style.css"].includes(
        path,
      )
    ) {
      res.setHeader(
        "Content-Type",
        { html: "text/html", js: "text/javascript", css: "text/css" }[
          path.split(".").pop()
        ] + "; charset=utf-8",
      );
      return fs.createReadStream(__dirname + "/" + path).pipe(res);
    }
    function reply(obj) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(obj));
    }
    if (
      path != "sync" ||
      req.method != "POST" ||
      req.headers["content-type"] != "application/json"
    ) {
      res.writeHead(404);
      return res.end();
    }
    try {
      let body = "";
      for await (let chunk of req) {
        body += chunk;
        if (body.length > 2048) throw Error();
      }
      let { code, token, u, actions } = JSON.parse(body);
      if (!/^[A-Z0-9]{4,10}$/.test(code) || typeof code != "string")
        throw Error();
      if (!rooms.has(code) && !token && rooms.size < 100)
        rooms.set(code, {
          s: S.init(),
          inputs: {},
          clients: Object.create(null),
        });
      let r = rooms.get(code);
      if (!r) return reply({ error: "Xona yopildi" });
      if (!token) {
        let i = [0, 1, 2, 3].find((j) => !r.s.ps[j]);
        if (i == null) return reply({ error: "Xona to‘la" });
        token = randomUUID();
        r.clients[token] = { i };
        S.join(r.s, i);
      }
      let c = r.clients[token];
      if (!c) throw Error();
      c.t = Date.now();
      r.inputs[c.i] = Array.isArray(u) ? u : [];
      if (Array.isArray(actions))
        for (let k of actions.slice(0, 8)) S.act(r.s, c.i, k);
      reply({ s: r.s, token, i: c.i });
    } catch {
      reply({ error: "Ulanish uzildi. Xonaga qayta kiring." });
    }
  })
  .listen(process.env.PORT || 3000, "0.0.0.0");
