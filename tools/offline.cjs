// Build a self-contained local edition. Keep the same GLBs, maps, music and shaders.
const fs = require("node:fs");
const path = require("node:path");
const source = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(source, file), "utf8");
const bin = (file) =>
  fs.readFileSync(path.join(source, file)).toString("base64");
const files = {};
for (const folder of ["models", "textures"]) {
  for (const file of fs.readdirSync(path.join(source, folder))) {
    if (!/\.(glb|webp)$/.test(file) || file === "salim.glb") continue;
    const location = folder + "/" + file;
    files[location] = bin(location);
  }
}
files["detail.js"] = bin("detail.js");
const install = `
  (() => {
    const objects = new Map();
    const data = ${JSON.stringify(files)};
    for (const name in data) {
      const raw = atob(data[name]);
      const buffer = new Uint8Array(raw.length);
      for(let i=0;i<buffer.length;i++)buffer[i]=raw.charCodeAt(i);
      const type = name.endsWith("js")?"text/javascript":name.endsWith("glb")?"model/gltf-binary":"image/webp";
      objects.set(name,URL.createObjectURL(new Blob([buffer],{type})));
    }
    window.stroyAsset = name=> objects.get(name) || name;
    THREE.DefaultLoadingManager.setURLModifier(window.stroyAsset);
  })();`;
const scripts = read("index.html")
  .replace('id="onlineStart"', 'id="onlineStart" hidden')
  .replace(
    '<link rel="stylesheet" href="style.css" />',
    () => "<style>" + read("style.css").replace(/url\("([a-zA-Z0-9]+\.jpg)"\)/g, (_, image) => 'url("data:image/jpeg;base64,' + bin(image) + '")') + "</style>",
  )
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g, (_, file) => {
    let code = read(file);
    if (file === "motion.js")
      code = code.replace(
        /(height|img)\.src = ([^;]+);/g,
        "$1.src = stroyAsset($2);",
      );
    if (file === "detail.js")
      code = code.replace(
        'new Worker("detail.js")',
        'new Worker(stroyAsset("detail.js"))',
      );
    const tag =
      "<script>" + code.replace(/<\/script/gi, "<\\/script") + "\n</script>";
    return file === "three.min.js"
      ? tag + "<script>" + install + "</script>"
      : tag;
  });
const licenses = fs
  .readdirSync(source)
  .filter((k) => k.endsWith("LICENSE.txt"))
  .map(read)
  .join("\n\n");
const html = scripts.replace(
  "</body>",
  () =>
    '<script type="text/plain" id="credits">' + licenses + "</script></body>",
);
const output = process.argv[2] || "Stroy-WebGL-27.html";
fs.writeFileSync(output, html);
console.log(output, Buffer.byteLength(html), "bytes");
