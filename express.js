// Measurements shared with the editable Spline station, in centimetres.
const expressParts = [
  ["Platform", "87969b", 0, 6, 0, 450, 12, 230, 5],
  ["Express • body", "192936", 0, 128, -32, 340, 232, 78, 6],
  ["Express • roof", "ff7029", 0, 252, 0, 392, 17, 164, 6],
  ["Fascia", "192936", 0, 228, 9, 338, 36, 9, 2],
  ["Header light", "ffeed6", 0, 242, 43, 330, 3, 6, 1],
  ["Locker", "334858", -115, 43, 10, 64, 43, 7, 2],
  ["Latch", "192936", -93, 43, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -93, 43, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", -115, 89, 10, 64, 43, 7, 2],
  ["Latch", "192936", -93, 89, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -93, 89, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", -115, 135, 10, 64, 43, 7, 2],
  ["Latch", "192936", -93, 135, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -93, 135, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", -115, 181, 10, 64, 43, 7, 2],
  ["Latch", "192936", -93, 181, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -93, 181, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", -48, 43, 10, 64, 43, 7, 2],
  ["Latch", "192936", -26, 43, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -26, 43, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", -48, 89, 10, 64, 43, 7, 2],
  ["Latch", "192936", -26, 89, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -26, 89, 15.5, 7, 2, 1, 0],
  ["Locker", "ff7029", -48, 135, 10, 64, 43, 7, 2],
  ["Latch", "192936", -26, 135, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -26, 135, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", -48, 181, 10, 64, 43, 7, 2],
  ["Latch", "192936", -26, 181, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", -26, 181, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", 86, 43, 10, 64, 43, 7, 2],
  ["Latch", "192936", 108, 43, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", 108, 43, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", 86, 89, 10, 64, 43, 7, 2],
  ["Latch", "192936", 108, 89, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", 108, 89, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", 86, 135, 10, 64, 43, 7, 2],
  ["Latch", "192936", 108, 135, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", 108, 135, 15.5, 7, 2, 1, 0],
  ["Locker", "334858", 86, 181, 10, 64, 43, 7, 2],
  ["Latch", "192936", 108, 181, 14, 12, 6, 2, 1],
  ["LED", "46f5c4", 108, 181, 15.5, 7, 2, 1, 0],
  ["Express • console", "ff7029", 19, 112, 12, 62, 188, 12, 4],
  ["Bezel", "192936", 19, 141, 20, 52, 62, 6, 3],
  ["Glass", "174453", 19, 141, 24, 45, 54, 3, 1],
  ["Reader", "192936", 19, 86, 23, 41, 13, 11, 2],
  ["Laser", "46f5c4", 19, 86, 29, 29, 2, 1, 0],
  ["Post", "192936", -184, 130, -35, 13, 238, 14, 2],
  ["Bollard", "ff7029", -184, 49, 82, 14, 74, 14, 4],
  ["Reflector", "ffeed6", -184, 70, 82, 15, 10, 15, 2],
  ["Post", "192936", 184, 130, -35, 13, 238, 14, 2],
  ["Bollard", "ff7029", 184, 49, 82, 14, 74, 14, 4],
  ["Reflector", "ffeed6", 184, 70, 82, 15, 10, 15, 2],
  ["Express • sign", "142537", 0, 252, 84, 268, 39, 8, 4],
  ["Vent", "142537", 144, 111, 10, 34, 184, 6, 2],
  ["Grille", "60798c", 144, 38, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 48, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 58, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 68, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 78, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 88, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 98, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 108, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 118, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 128, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 138, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 148, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 158, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 168, 14, 23, 3, 2, 1],
  ["Grille", "60798c", 144, 178, 14, 23, 3, 2, 1],
  ["Parcel", "cb8547", -113, 35, 56, 61, 46, 56, 1],
  ["Seal", "f2be76", -113, 35, 56, 9, 47, 57, 0],
  ["Label", "fff3db", -101, 35, 85, 12, 10, 1, 0],
  ["Parcel", "cb8547", -119, 75, 56, 46, 34, 56, 1],
  ["Seal", "f2be76", -119, 75, 56, 9, 35, 57, 0],
  ["Label", "fff3db", -107, 75, 85, 12, 10, 1, 0],
  ["Parcel", "cb8547", -54, 29, 56, 45, 34, 56, 1],
  ["Seal", "f2be76", -54, 29, 56, 9, 35, 57, 0],
  ["Label", "fff3db", -42, 29, 85, 12, 10, 1, 0],
  ["Display", "44ffce", 19, 156, 26, 30, 3, 1, 0],
  ["Display", "44ffce", 16, 148, 26, 24, 2, 1, 0],
  ["Display", "44ffce", 12, 142, 26, 16, 2, 1, 0],
  ["Display", "44ffce", 19, 128, 26, 31, 8, 1, 0],
  ["Lamp", "fff4ba", -155, 253, 84, 25, 8, 5, 2],
  ["Lamp", "fff4ba", 155, 253, 84, 25, 8, 5, 2],
];
const depot = group(game, -8.4, 0.024, 312);
depot.rotation.y = Math.PI / 2;
const shell = group(depot),
  door = group(depot, -0.8, 1.35, 0.1),
  forms = new Map(),
  finishes = new Map();
for (let [name, hex, x, y, z, w, h, d, r] of expressParts) {
  const moving = y === 135 && x < 0 && x >= -48;
  const key = [w, h, d, r].join();
  if (!forms.has(key))
    forms.set(
      key,
      r
        ? new RoundedBoxGeometry(w / 100, h / 100, d / 100, 2, r / 100)
        : new T.BoxGeometry(w / 100, h / 100, d / 100),
    );
  if (!finishes.has(hex))
    finishes.set(
      hex,
      ["Lamp", "Laser", "LED", "Display"].includes(name)
        ? new T.MeshBasicMaterial({ color: "#" + hex })
        : new T.MeshStandardMaterial({
            color: "#" + hex,
            roughness: 0.48,
            metalness: 0.16,
          }),
    );
  const part = obj(
    moving ? door : shell,
    new T.Mesh(forms.get(key), finishes.get(hex)),
    x / 100 + (moving ? 0.8 : 0),
    y / 100 - (moving ? 1.35 : 0),
    z / 100 - (moving ? 0.1 : 0),
  );
  part.name = name;
  part.castShadow = part.receiveShadow = true;
}
batch(shell);
label(door, "07", 0.22, 0, 0.039, 0.28, 0.16, "#ea631a", "#ffffff");
label(
  depot,
  "STROY   /   EXPRESS    312",
  0,
  2.52,
  0.888,
  2.52,
  0.32,
  "#142537",
);
label(depot, "07", -0.48, 1.35, 0.067, 0.5, 0.31, "#142537", "#56fcd0");
const roadSign = group(depot, 2.64, 0, 0);
box(roadSign, 0x273746, 0, 1.72, 0, 0.08, 3.44, 0.08);
for (let dir of [-1, 1])
  label(
    roadSign,
    "EXPRESS",
    dir * 0.06,
    3.32,
    0,
    1.52,
    0.44,
    "#e25719",
  ).rotation.y = (dir * Math.PI) / 2;
function expressFrame(p, dt) {
  depot.visible = Math.abs(p.z - 312) < 115;
  const active = Object.values(s.ps).some(
    (q) => q.expressUntil && q.expressUntil - s.t > 86,
  );
  door.rotation.y +=
    ((active ? -1.58 : 0) - door.rotation.y) * (1 - Math.exp(-dt * 7));
}
