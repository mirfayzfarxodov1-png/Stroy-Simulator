const http = require("node:http"),
  fs = require("node:fs"),
  api = require("./api");
const Database = require("node:sqlite").DatabaseSync;
const sqlite = new Database(":memory:");
sqlite.exec(fs.readFileSync(__dirname + "/schema.sql", "utf8"));
const db = {
  prepare(sql) {
    let stmt = sqlite.prepare(sql);
    return {
      bind(...a) {
        return {
          first: () => stmt.get(...a),
          run: () => ({ meta: stmt.run(...a) }),
        };
      },
    };
  },
};
http
  .createServer(async (req, res) => {
    const path = req.url.split("?")[0].slice(1) || "index.html";
    if (
      [
        "index.html", "Van28.jpg", "Orzu29.jpg", "Market35.jpg", "Tow33.jpg", "bay22.jpg", "cart22.jpg", "desk22.jpg", "Crew.jpg",
        "sim.js",
        "view.js",
        "loader.js",
        "fleet.js",
        "crew.js",
        "studio.js",
        "headset.js",
        ...[
          "express",
          "arava",
          "moto",
          "taxi38","suv38","delivery38","house38","hotel38","office38","cumulus37", "pikap", "wash32", "service33", "recovery33", "rescue31", "van28", "sedan29", "roadsedan29", "roadvan28", "atlas22", "gate24", "pump25", "footwell26",
          "salim",
          "glove",
          "fan",
          "flowers",
          "foreman",
          "desktop",
          "terminal",
          "cab",
          "paint",
          "scanner",
        ].map((k) => "models/" + k + ".glb"),
        "rounded.js",
        "extra.js",
        "sky.js",
        "shift.js",
        "parametric.js",
        "score.js",
        "district.js",
        "avenue.js",
        "express.js",
        "store14.js",
        "road-sounds.js",
        "controls.js",
        "render-pass.js",
        "shop.js",
        "reflector.js",
        "lighting.js",
        "heightmap.js",
        "motion.js",
        "garage.js", "street32.js", "service33.js", "market35.js", "world36.js", "city38.js",
        "detail.js",
        "models/ash.glb",
        "textures/ash.webp",
        "textures/height.webp",
        ...[
          "wood_table_001",
          "asphalt_02",
          "concrete_floor_02",
          "grey_plaster",
        ].flatMap((name) =>
          ["Diffuse", "nor_gl"].map(
            (kind) => "textures/" + name + "-" + kind + ".webp",
          ),
        ),
        "tracks.js",
        "atmosphere.js",
        "terrain.js",
        "three.min.js",
        "style.css",
      ].includes(path)
    ) {
      res.setHeader(
        "Content-Type",
        {
          jpg: "image/jpeg",
          webp: "image/webp",
          glb: "model/gltf-binary",
          html: "text/html",
          js: "text/javascript",
          css: "text/css",
        }[path.split(".").pop()] +
          (/\.(glb|webp|jpg)$/.test(path) ? "" : "; charset=utf-8"),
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
      reply(await api(db, JSON.parse(body)));
    } catch {
      reply({ error: "Ulanish uzildi. Xonaga qayta kiring." });
    }
  })
  .listen(process.env.PORT || 3000, "0.0.0.0");
