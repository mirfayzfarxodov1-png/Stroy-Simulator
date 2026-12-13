const Sim = (() => {
  const goods = [
    ["Bo‘yoq", 60, 110],
    ["Sement", 120, 235],
    ["Taxta", 200, 390],
    ["Seyf", 320, 620],
    ["Kafel", 170, 370],
    ["Chiroq", 85, 165],
    ["Mix", 35, 76],
    ["Quvur", 100, 205],
    ["G‘isht", 75, 150],
    ["Eshik", 175, 335],
  ];
  const inventory = [
    [0, 1],
    [2, 3, 6],
    [4],
    [5, 6],
    [7, 8],
    [9, 0],
    [1, 8],
    [4, 5],
    [0, 6],
  ];
  const story = [
    [
      0,
      5,
      70,
      "Eski kinoteatr",
      "Bo‘ron kinoteatr peshtoqini ko‘chiribdi. Eshik rastasidan bo‘yoq olib kel. Kechqurun premyera!",
    ],
    [
      8,
      4,
      95,
      "Suv bosgan kirish",
      "Bu yerda kino emas, baliq ko‘rsatamiz shekilli! Quvur rastasidan g‘isht kerak.",
    ],
    [
      5,
      7,
      130,
      "Chiroqsiz premyera",
      "Elektrchi chiroqlarni Kafel rastasida unutibdi. Borib top, tomoshabinlar kutyapti!",
    ],
    [
      4,
      2,
      180,
      "So‘nggi qatnov",
      "Foyega kafel yetmayapti. Zavoddan yetkazsak, birinchi qator bizniki!",
    ],
  ];
  const weight = [1, 2, 3, 4, 1, 1, 1, 2, 1, 2];
  const shops = [
    [-12, -5, "Bozor"],
    [13, -5, "Ombor"],
    [31, -5, "Zavod"],
    [-28, -5, "Elektr"],
    [-8, 18, "Quvur"],
    [8, 18, "Eshik"],
    [19, 18, "G‘isht"],
    [8, 30, "Kafel"],
    [-8, 30, "Ranglar"],
  ];
  function init() {
    return {
      t: 0,
      sold: 0,
      quest: 0,
      chapter: 0,
      trip: 0,
      hit: {},
      wide: false,
      ps: {},
      loads: [],
      shelf: [],
      cart: { x: 2.9, z: 1.25, n: 2, team: [], cargo: null },
      chat: [],
      weather: 0,
    };
  }
  function join(s, i) {
    s.ps[i] = {
      x: [-0.35, -1.6, 1.25, 2.1][i],
      z: 4.8,
      m: 500,
      name: "Usta " + (i + 1),
      emote: "",
      pose: 0,
      deal: 0,
      dance: 0,
      face: 0,
      msg: "",
      until: 0,
    };
  }
  function dist(p, o) {
    return Math.hypot(p.x - o.x, p.z - o.z);
  }
  function near(p, x, z) {
    return dist(p, { x, z }) < 2.25;
  }
  function held(s, i) {
    return [s.cart, s.car, ...s.loads].find((a) => a?.team.includes(i));
  }
  function drop(s, i) {
    let a = held(s, i);
    if (a) a.team = a.team.filter((j) => j !== i);
  }
  function market(p) {
    return shops.findIndex(([x, z]) => near(p, x, z));
  }
  function available(s, p) {
    return [s.cart, s.car, ...s.loads]
      .filter((a) => a && a.team.length < a.n && dist(a, p) < 2.5)
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
  }
  function say(s, p, msg) {
    p.msg = msg;
    p.until = s.t + 2.6;
  }
  function act(s, i, k) {
    let p = s.ps[i];
    if (!p || typeof k != "string") return;
    let a = held(s, i),
      b = available(s, p),
      v = [s.cart, s.car].find((o) => o && dist(o, p) < 2.6),
      m = market(p),
      tell = (t) => say(s, p, t);
    if (k.startsWith("name:")) {
      const n = k
        .slice(5)
        .replace(/[^\p{L}\p{N} _’‘'-]/gu, "")
        .trim()
        .slice(0, 16);
      if (n) p.name = n;
      return;
    }
    if (["finger", "wave", "clap", "dance"].includes(k)) {
      p.emote = k;
      p.pose = s.t + 3.5;
      p.dance = k === "dance" ? p.pose : 0;
      return;
    }
    if (k === "talk" && near(p, -1.55, 1.13)) {
      p.lesson = ((p.lesson || 0) % 5) + 1;
      p.lessonEnd = s.t + 7;
      return;
    }
    if (m >= 0 && k === "insult") {
      p.deal = 0;
      p.angry = s.t + 6;
      return tell("Usta: «O‘zing ol, la’nati!» • Chegirma bekor");
    }
    if (m >= 0 && k === "hit" && !a && !(p.punch > s.t)) {
      p.punch = s.t + 0.5;
      s.hit[m] = s.t + 0.65;
      p.deal = 0;
      p.angry = s.t + 10;
      if (!p.police) p.police = { at: s.t + 10, x: 0, z: 0 };
      return tell("Savdogar politsiyani chaqirdi!");
    }
    if (k.startsWith("chat:")) {
      s.chat.push(p.name + " • " + k.slice(5, 85));
      s.chat = s.chat.slice(-4);
      return;
    }
    if (k == "dance") {
      p.dance = s.t + 2;
      return;
    }
    if (k == "drop") {
      drop(s, i);
      return;
    }
    if (k == "ride" || k === "unload") {
      if (!v) return tell("Transport yoniga boring");
      if (a === v) {
        drop(s, i);
        return;
      }
      if (a && a.n === a.team.length && a.g != null && !v.cargo) {
        v.cargo = a;
        a.team = [];
        s.loads.splice(s.loads.indexOf(a), 1);
        tell("Yuk ortildi!");
        return reward(s, p, 1);
      }
      if (!a && v.cargo && k === "unload") {
        let l = v.cargo;
        v.cargo = null;
        l.x = p.x;
        l.z = p.z;
        l.team = [i];
        s.loads.push(l);
        return;
      }
      if (!a && v.team.length < v.n) {
        v.team.push(i);
        return;
      }
      return tell("Avval yukni tushiring yoki sherik chaqiring");
    }
    if (k === "unload") return;
    if (k == "deal" && m >= 0) {
      if (p.angry > s.t) return tell("Avval tinchlaning!");
      p.deal = Math.min(3, p.deal + 1);
      return tell(
        ["", "Mayli, 5% arzon!", "10% bo‘lsin!", "15% oxirgi narx!"][p.deal],
      );
    }
    if (k.startsWith("buy") && m >= 0 && !a) {
      let g = Number(k.slice(3));
      if (!inventory[m].includes(g)) return;
      let cost = Math.round(goods[g][1] * (1 - p.deal * 0.05)),
        n = weight[g];
      if (p.m < cost) return tell("Pul yetmaydi");
      if (Object.keys(s.ps).length < n) return tell(n + " kishi kerak");
      if (s.loads.length >= 12) return tell("Avval yuklarni soting");
      p.m -= cost;
      p.deal = 0;
      const job = {
        kind: s.trip++ % 3,
        deadline: s.t + 50,
        x: Math.round(p.x * 0.52),
        z: p.z > 9 ? p.z * 0.56 : 0,
      };
      if (p.z > 9) job.x = 0;
      s.loads.push({ g, n, job, x: p.x, z: p.z, team: [i], owner: i });
      return tell(n > 1 ? "Sheriklar E ni bossin" : "Kassaga olib boring");
    }
    if (k == "expand" && near(p, -2, -4) && !s.wide) {
      if (p.m < 550) return tell("$550 kerak");
      p.m -= 550;
      s.wide = true;
      return tell("Yangi zal ochildi!");
    }
    if (k == "car" && near(p, -2, -4) && !s.car) {
      if (p.m < 700) return tell("$700 kerak");
      p.m -= 700;
      s.car = { x: 6, z: 2, n: 1, team: [], cargo: null };
      return tell("Pikap tashqarida!");
    }
    if (k != "use") return;
    if (a) {
      if (a.g == null) {
        drop(s, i);
        return;
      }
      if (a.team.length < a.n)
        return tell("Yana " + (a.n - a.team.length) + " kishi kerak");
      if (!a.check && near(a, -2, -4)) {
        a.check = true;
        if (a.job && s.t < a.job.deadline) {
          p.m += 25;
          a.bonus = true;
        }
        delete a.job;
        return tell(
          (a.bonus ? "Tez yetkazildi +$25 • " : "") +
            "Chek №" +
            (s.sold + s.shelf.length + 1) +
            " • " +
            goods[a.g][0],
        );
      }
      if (a.check && (near(a, 2, -4) || (s.wide && near(a, 6, -4)))) {
        if (s.shelf.length >= (s.wide ? 8 : 4)) return tell("Tokcha to‘la");
        s.shelf.push({ g: a.g, owner: a.owner, time: s.t + 5 });
        s.loads.splice(s.loads.indexOf(a), 1);
        return tell("Tokchaga qo‘yildi!");
      }
      return tell(a.check ? "Tokchaga boring" : "Kassaga boring");
    }
    if (b) {
      b.team.push(i);
      return;
    }
    tell("Obyektga yaqinlashing");
  }
  function tick(s, inputs, dt) {
    s.t += dt;
    s.weather = [0, 1, 0, 2, 0, 3][Math.floor(s.t / 32) % 6];
    for (let [id, p] of Object.entries(s.ps)) {
      let i = +id,
        a = held(s, i),
        u = inputs[i] || [],
        x = +u[0] || 0,
        z = +u[1] || 0;
      if (!Number.isFinite(x + z)) continue;
      if (p.police && s.t >= p.police.at) {
        let c = p.police;
        if (!c.started) {
          c.started = true;
          c.x = p.x - 7 * Math.sin(p.face);
          c.z = p.z - 7 * Math.cos(p.face);
        }
        let d = dist(p, c),
          step = Math.min(
            1,
            (5.85 * Math.min(dt, Math.max(0, s.t - c.at))) / Math.max(d, 0.01),
          );
        c.x += (p.x - c.x) * step;
        c.z += (p.z - c.z) * step;
        if (dist(p, c) < 1.15) {
          let fine = Math.min(45, Math.max(0, p.m - 35));
          p.m -= fine;
          delete p.police;
          say(s, p, "Politsiya • Jarima $" + fine);
        }
      }
      if (market(p) !== p.shop && p.shop !== undefined) p.deal = 0;
      p.shop = market(p);
      if (s.sold >= 3) reward(s, p, 2);
      if (s.quest === 1 && Object.keys(s.ps).length === 1 && s.sold >= 2)
        reward(s, p, 1);
      if (s.wide) reward(s, p, 3);
      if (s.car) reward(s, p, 4);
      if (a && (a.team[0] != i || (a !== s.cart && a.team.length < a.n)))
        continue;
      let o = a || p,
        d = Math.max(1, Math.hypot(x, z)),
        speed =
          (a === s.car && a
            ? 10
            : a === s.cart
              ? a.team.length === 1
                ? a.cargo
                  ? 1.6
                  : 2.25
                : 5
              : a
                ? 3
                : 5.5) * dt;
      let job = a?.job || a?.cargo?.job;
      if (job && s.t < job.deadline) {
        if (job.kind === 1 && o.z > -5) {
          x += Math.sin(s.t * 2.1) * 0.72;
          speed *= 0.79;
        }
        if (
          job.kind === 2 &&
          dist(o, { x: job.x + 2.6 * Math.sin(s.t * 1.8), z: job.z }) < 1.35
        ) {
          speed *= 0.23;
        }
      }
      if (o.z > 0 && o.z < 9) {
        if (s.weather == 1) speed *= 0.78;
        if (s.weather == 2) speed *= 0.6;
        if (s.weather == 3) x += 0.62 * Math.sin(s.t * 3);
      }
      if (Number.isFinite(u[2])) p.face = u[2];
      else if (x || z) p.face = Math.atan2(x, z);
      let valid = (X, Z) =>
        !(
          job?.kind === 0 &&
          s.t < job.deadline &&
          Math.abs(Z - job.z) < 1.15 &&
          Math.abs(X - (job.z > 0 ? -1.55 : job.x)) < 2.13
        ) &&
        !shops.some(([sx, sz], idx) =>
          idx >= 4
            ? Math.abs(sz - Z) < 4.25 &&
              (X - sx) * Math.sign(sx) > 0.55 &&
              (X - sx) * Math.sign(sx) < 5.75
            : Math.abs(sx - X) < 4.24 && Z > sz - 5.75 && Z < sz - 0.55,
        ) &&
        !(Z < -0.7 && Math.abs(X + 4) < 0.24);
      let X = Math.min(39, Math.max(-39, o.x + (speed * x) / d));
      if (valid(X, o.z)) o.x = X;
      let Z = Math.min(36, Math.max(-6, o.z + (speed * z) / d));
      if (valid(o.x, Z)) o.z = Z;
      if (a)
        a.team.forEach((j, l) => {
          let q = s.ps[j];
          q.x = o.x + (a.n > 2 ? (l % 2 ? 1 : -1) * 0.68 : 0);
          q.z = o.z + (a.n == 1 ? 0 : (a.n == 2 ? l : l >> 1) ? 1 : -1);
          if (a === s.cart) {
            let angle = Math.PI - p.face;
            a.yaw = angle;
            q.x = o.x + Math.sin(angle) * (l ? 1.64 : -1.64);
            q.z = o.z + Math.cos(angle) * (l ? -1.64 : 1.64);
          }
        });
    }
    while (s.shelf[0]?.time <= s.t) {
      let l = s.shelf.shift(),
        p = s.ps[l.owner] || Object.values(s.ps)[0];
      if (p) {
        let contract = story[s.chapter];
        if (contract && contract[0] === l.g) {
          p.m += contract[2];
          s.chapter++;
          s.chapterTime = s.t;
        }
        let price = goods[l.g][2] + (s.wide ? 30 : 0);
        p.m += price;
        s.sold++;
        say(s, p, "Sotildi! +$" + price);
        reward(s, p, 0);
        if (l.g == 4) reward(s, p, 5);
      }
    }
  }
  const missions = [
    "Birinchi savdo +$40",
    "Aravaga yuk orting +$60",
    "3 ta savdo +$80",
    "Zalni kengaytiring +$100",
    "Pikap oling +$120",
    "Zavod kafelini soting +$150",
  ];
  function reward(s, p, i) {
    if (s.quest !== i) return;
    let prize = 40 + i * 20;
    if (i === 5) prize = 150;
    p.m += prize;
    s.quest++;
    say(s, p, "Vazifa bajarildi! +$" + prize);
  }
  return {
    inventory,
    weight,
    story,
    missions,
    init,
    join,
    drop,
    tick,
    act,
    market,
    held,
    available,
    near,
    goods,
    shops,
    dist,
  };
})();
if (typeof module != "undefined") module.exports = Sim;
