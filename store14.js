// Centimetre layout shared with the editable Stroy Shop scene.
// Keep the in-game GLB checkout devices and real inventory on top of this shell.
const shopLayout = [
  ["Floor", "decdb9", 0, 0, -400, 800, 6, 600, 0],
  ["Back wall", "224653", 0, 168, -698, 800, 338, 20, 0],
  ["Ceiling", "152935", 0, 345, -390, 848, 24, 656, 3],
  ["Stroy • fascia", "152935", 0, 365, -52, 854, 104, 54, 6],
  ["Awning", "ff6725", 0, 303, -52, 875, 20, 148, 5],
  ["Light", "ffe9be", 0, 294, 23, 854, 5, 4, 1],
  ["Portal", "0d827e", -377, 150, -92, 47, 300, 51, 3],
  ["Plinth", "152935", -377, 36, -92, 52, 72, 55, 2],
  ["Light", "ffe9be", -377, 181, -65, 5, 195, 4, 1],
  ["Side", "b6aba0", -383, 166, -400, 34, 335, 600, 0],
  ["Light", "ffe9be", -190, 329, -396, 16, 8, 438, 2],
  ["Rack", "152935", 60, 112, -435, 11, 224, 85, 2],
  ["Portal", "0d827e", 377, 150, -92, 47, 300, 51, 3],
  ["Plinth", "152935", 377, 36, -92, 52, 72, 55, 2],
  ["Light", "ffe9be", 377, 181, -65, 5, 195, 4, 1],
  ["Light", "ffe9be", 190, 329, -396, 16, 8, 438, 2],
  ["Rack", "152935", 340, 112, -435, 11, 224, 85, 2],
  ["Till base", "152935", -184, 50, -400, 298, 94, 92, 4],
  ["Stroy • counter", "eac397", -184, 101, -400, 322, 13, 107, 3],
  ["Light", "ffe9be", -184, 90, -353, 287, 4, 4, 1],
  ["POS trim", "0d827e", -184, 52, -352, 282, 68, 5, 2],
  ["Oak", "b47244", -314, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -304, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -294, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -284, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -274, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -264, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -254, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -244, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -234, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -224, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -214, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -204, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -194, 52, -348, 7, 65, 5, 1],
  ["Oak", "b47244", -184, 52, -348, 7, 65, 5, 1],
  ["Shelf", "224653", 200, 29, -435, 295, 10, 90, 2],
  ["Light", "ffe9be", 200, 25, -389, 288, 2, 3, 0],
  ["Shelf", "224653", 200, 119, -435, 295, 10, 90, 2],
  ["Light", "ffe9be", 200, 115, -389, 288, 2, 3, 0],
  ["Shelf", "224653", 200, 209, -435, 295, 10, 90, 2],
  ["Light", "ffe9be", 200, 205, -389, 288, 2, 3, 0],
  ["Shelf header", "0d827e", 200, 237, -432, 295, 45, 71, 4],
  ["Ribs", "34616a", -324, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", -347, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", -370, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", -393, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", 324, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", 347, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", 370, 364, -23, 10, 78, 9, 2],
  ["Ribs", "34616a", 393, 364, -23, 10, 78, 9, 2],
  ["Mark", "ff7227", -269, 350, -18, 17, 30, 15, 3],
  ["Mark", "ff7227", -246, 359, -18, 17, 48, 15, 3],
  ["Mark", "ff7227", -223, 368, -18, 17, 66, 15, 3],
  ["Badge", "ff7029", -115, 53, -345, 96, 43, 9, 4],
  ["Light", "fceac8", 200, 216, -394, 275, 4, 5, 1],
  ["Accent", "c98b54", -325, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -291, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -257, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -223, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -189, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -155, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -121, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -87, 169, -683, 15, 323, 9, 1],
  ["Accent", "c98b54", -53, 169, -683, 15, 323, 9, 1],
];
const shopRoot = group(game),
  shelfWing = group(extension, 4, 0, 0);
const meshBank = new Map(),
  paintBank = new Map();
for (const [name, col, x, y, z, w, h, d, r] of shopLayout) {
  const key = [w, h, d, r].join();
  if (!meshBank.has(key))
    meshBank.set(
      key,
      r
        ? new RoundedBoxGeometry(w * 0.01, h * 0.01, d * 0.01, 2, r * 0.01)
        : new T.BoxGeometry(w * 0.01, h * 0.01, d * 0.01),
    );
  if (!paintBank.has(col))
    paintBank.set(
      col,
      name === "Light"
        ? new T.MeshBasicMaterial({ color: "#" + col })
        : new T.MeshStandardMaterial({
            color: "#" + col,
            roughness: 0.56,
            metalness: 0.09,
          }),
    );
  let node = obj(
    shopRoot,
    new T.Mesh(meshBank.get(key), paintBank.get(col)),
    x * 0.01,
    y * 0.01,
    z * 0.01,
  );
  node.name = name;
  if (!R.isWebGLRenderer) {
    node.geometry = cube;
    node.scale.set(w * 0.01, h * 0.01, d * 0.01);
  }
  node.castShadow = name !== "Light";
  node.receiveShadow = true;
  if (
    name.startsWith("Shelf") ||
    name === "Rack" ||
    (name === "Light" && x > 0 && x < 300)
  )
    shelfWing.add(node.clone());
}
for (let j = 0; j < 2; j++) {
  const parent = j ? shelfWing : shopRoot;
  for (let z = -100; z > -690; z -= 75)
    box(parent, 0x998d7c, j ? 2 : 0, 0.031, z / 100, j ? 4 : 8, 0.003, 0.013);
  for (let x = j ? 0 : -3; x < 4; x++)
    box(parent, 0x998d7c, x, 0.031, -4, 0.012, 0.003, 6);
  for (let x of [-1.6, 0, 1.6])
    if (!j) box(parent, 0xffebc5, x, 2.92, -0.33, 1.38, 0.04, 0.17);
  batch(parent);
}
label(
  shopRoot,
  "STROY SHOP",
  0.52,
  3.65,
  -0.231,
  4.96,
  0.86,
  "#152935",
  "#fff0d1",
).material.map.colorSpace = T.SRGBColorSpace;
const shelfReadouts = [shopRoot, shelfWing].map((parent) =>
  label(parent, "", 2, 2.37, -3.946, 2.67, 0.4),
);
const saleScreen = label(shopRoot, "", -1.15, 0.53, -3.39, 0.86, 0.36);
const receiptLight = new T.PointLight(0xffe6bd, 8, 6, 1.6);
obj(shopRoot, receiptLight, -0.45, 2.95, -3);
for (const x of [-0.52, 0.52])
  box(shopRoot, 0x203749, x, 2.84, -0.78, 0.022, 0.24, 0.022);
function refreshShop(p) {
  receiptLight.intensity = p.z > 20 ? 0 : s.night ? 7 : 1.8;
  for (let j = 0; j < 2; j++) {
    const count = Math.max(0, Math.min(4, s.shelf.length - 4 * j));
    retitle(
      shelfReadouts[j],
      "TOKCHA  " + (j ? "B" : "A") + "    /    " + count + " ta",
      "#0d827e",
      "#fff6de",
    );
  }
  const price = s.customer?.subtotal;
  retitle(saleScreen, price ? Sim.som(price) : "01", "#e05317", "#fff9e5");
}
