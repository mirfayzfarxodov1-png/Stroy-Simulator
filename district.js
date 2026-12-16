// Store PC. The in-world display shares the desktop and active sale with the accessible controls.
let screenMesh, displayState, scanner, invoice;
function mountDesktop(base) {
  const pc = group(base);
  screenMesh = label(base, "", 0, 0.418, 0.075, 0.955, 0.53);
  const tex = screenMesh.material.map;
  tex.image.height = 284;
  tex.colorSpace = T.SRGBColorSpace;
  paintScreen("Ish stoli");
  const fallback = base.children.filter((o) => o !== pc && o !== screenMesh);
  assetTasks.push(
    glbLoader
      .loadAsync("models/desktop.glb")
      .then(({ scene }) => {
        installModel(pc, scene, "desktop");
        fallback.forEach((o) => (o.visible = false));
        screenMesh.position.z = 0.039;
      })
      .catch(console.warn),
  );
  const ray = new T.Raycaster();
  canvas.addEventListener("click", (e) => {
    if (!s || panel.open || !Sim.near(s.ps[me], -2, -4)) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - rect.left)) / rect.width - 1,
        y: 1 - (2 * (e.clientY - rect.top)) / rect.height,
      },
      cam,
    );
    const hit = ray.intersectObject(screenMesh)[0];
    if (hit) {
      act(Sim.held(s, me) ? "use" : "pc");
      if (panel.open && $("pcShell") && hit.uv.x < 0.21) {
        if (hit.uv.y > 0.59 && hit.uv.y < 0.94) receiveStock();
        else if (hit.uv.y > 0.21 && hit.uv.y < 0.56) checkout();
      }
    }
  });
  scanner = group(game, -2.72, 1.16, -4.32);
  scanner.rotation.y = Math.PI;
  box(scanner, 0x242932, 0, 0.05, 0, 0.066, 0.21, 0.075).rotation.x = -0.38;
  box(scanner, 0x202b33, 0, 0.16, -0.04, 0.15, 0.085, 0.185);
  box(scanner, 0xff4829, 0, 0.16, -0.135, 0.12, 0.024, 0.008);
  box(scanner, 0xf2ad4d, 0, 0.08, -0.055, 0.032, 0.055, 0.032);
  assetTasks.push(
    glbLoader
      .loadAsync("models/scanner.glb")
      .then(({ scene }) => {
        scanner.clear();
        scene.userData.blenderRoot = true;
        scene.traverse((o) => {
          if (o.isMesh) {
            o.userData.fromBlender = true;
            o.castShadow = true;
          }
        });
        scene.rotation.y = Math.PI;
        scanner.add(scene);
      })
      .catch(console.warn),
  );
  invoice = label(game, "", 0, 0, 0, 0.38, 0.21, "#fffce7", "#12212c");
  invoice.visible = false;
  for (const j of [-1, 1]) {
    for (let k = 0; k < 6; k++)
      box(house, wood, 0.39, 0.59 + k * 0.14, j * 2.5, 0.1, 0.068, 1.58);
    box(house, navy, 0.43, 1.65, j * 3.3, 0.35, 0.58, 0.34);
    box(house, 0xffdc9d, 0.63, 1.65, j * 3.3, 0.09, 0.41, 0.26);
    box(house, 0xeee2cd, -4.31, 1.77, j * 1.92, 0.08, 0.07, 1.78);
    for (let k = 0; k < 5; k++)
      box(game, 0x574639, 3.35 * j, 1.68, -6.72 + k * 0.065, 0.08, 3.12, 0.042);
    box(game, 0x273537, j * 1.86, 3.16, -4.95, 2.4, 0.08, 0.17);
    box(game, 0xffebca, j * 1.86, 3.1, -4.95, 2.34, 0.05, 0.13);
  }
}
// Render the same dusk skyline on both the world monitor and the full desktop.
let wallpaper;
function osBackdrop() {
  if (wallpaper) return wallpaper;
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 900;
  const g = c.getContext("2d");
  const gradient = g.createLinearGradient(0, 0, 0, 810);
  for (const [p, v] of [
    [0, "#163655"],
    [0.32, "#5d88ad"],
    [0.6, "#f8ab79"],
    [0.76, "#ffd082"],
    [1, "#284862"],
  ])
    gradient.addColorStop(p, v);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 1600, 900);
  const rectangle = (color, ...bounds) => {
    g.fillStyle = color;
    g.fillRect(...bounds);
  };
  function line(color, w, x, y, u, v) {
    g.lineWidth = w;
    g.strokeStyle = color;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
  }
  let seed = 2026;
  const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 139; i++)
    rectangle("#ffeece7f", r() * 1600, r() * 270, 2, 2);
  const glow = g.createRadialGradient(1058, 491, 85, 1058, 491, 550);
  glow.addColorStop(0, "#ffb573bd");
  glow.addColorStop(1, "#ffa76c00");
  g.fillStyle = glow;
  g.fillRect(0, 0, 1600, 900);
  g.fillStyle = "#fff0bd";
  g.beginPath();
  g.arc(1058, 491, 91, 0, Math.PI * 2);
  g.fill();
  for (let j = 0; j < 3; j++) {
    g.fillStyle = ["#ac797c", "#806879", "#494f6b"][j];
    g.beginPath();
    g.moveTo(0, 900);
    for (let x = 0; x < 1640; x += 22)
      g.lineTo(
        x,
        497 +
          j * 55 +
          65 * Math.sin(x * 0.005 + 3.2 + j * 0.3) +
          Math.cos(x * 0.021 + j) * 22 -
          r() * 27,
      );
    g.lineTo(1600, 900);
    g.fill();
  }
  for (let i = 0; i < 10; i++) {
    const x = 670 + r() * 270,
      y = 270 + r() * 133,
      w = 3 + r() * 8;
    line("#243d57", 2, x - w, y, x, y + w * 0.34);
    line("#243d57", 2, x, y + w * 0.34, x + w, y - w * 0.39);
  }
  function crane(x, y, w, d) {
    g.save();
    g.translate(x, y);
    g.scale(d, d);
    const metal = "#233852";
    rectangle(metal, -12, 0, 5, 650);
    rectangle(metal, 7, 0, 5, 650);
    for (let i = 0; i < 19; i++) {
      line(metal, 3, -9, 30 * i, 9, 30 * i + 15);
      line(metal, 3, 9, 30 * i + 15, -9, 30 * i + 30);
    }
    line(metal, 3, -105, 0, 0, -78);
    line(metal, 3, 0, -78, w - 18, 0);
    line(metal, 6, 0, -78, 0, 0);
    rectangle("#ffa855", -3, -84, 6, 6);
    rectangle(metal, -111, 0, w + 111, 5);
    rectangle(metal, -111, 16, w + 111, 4);
    for (let j = -110; j < w - 10; j += 26) {
      line(metal, 3, j, 0, j + 13, 18);
      line(metal, 3, j + 13, 18, j + 26, 0);
    }
    rectangle(metal, -112, 15, 52, 26);
    rectangle(metal, 9, 15, 31, 31);
    rectangle("#feb77e", 17, 22, 17, 13);
    line(metal, 2, w - 61, 18, w - 61, 178);
    line(metal, 2, w - 53, 18, w - 53, 178);
    rectangle(metal, w - 65, 175, 16, 12);
    rectangle(metal, w - 60, 180, 6, 18);
    g.restore();
  }
  crane(1330, 333, 309, -1);
  crane(559, 460, 280, 0.69);
  for (let j = 0; j < 3; j++) {
    const color = ["#414964", "#253b54", "#102338"][j];
    for (let x = -30; x < 1600;) {
      const w = 29 + Math.floor(r() * 83),
        y =
          708 +
          j * 68 -
          Math.floor(r() * 129) -
          (Math.abs(x - 930) > 490 ? r() * 90 : 0);
      rectangle(color, x, y, w, 900 - y);
      rectangle(color, x + 9, y - 12, w * 0.45, 14);
      if (r() > 0.54) rectangle(color, x + w * 0.65, y - 48, 3, 50);
      for (let u = x + 9; u < x + w - 9; u += 12)
        for (let v = y + 10; v < 900; v += 15)
          if (r() > 0.73)
            rectangle(r() > 0.5 ? "#fbc189" : "#ffda9d7f", u, v, 6, 5);
      x += w + 1;
    }
  }
  const wash = g.createLinearGradient(0, 0, 1130, 0);
  wash.addColorStop(0, "#0618288f");
  wash.addColorStop(0.75, "#06182800");
  g.fillStyle = wash;
  g.fillRect(0, 0, 1600, 900);
  wallpaper = c.toDataURL("image/jpeg", 0.95);
  osBackdrop.canvas = c;
  return wallpaper;
}
function paintScreen(title, detail = "") {
  if (displayState === title + detail) return;
  displayState = title + detail;
  const tex = screenMesh.material.map,
    g = tex.image.getContext("2d");
  osBackdrop();
  g.drawImage(osBackdrop.canvas, 0, 0, 512, 284);
  g.fillStyle = "#071627ef";
  g.fillRect(0, 253, 512, 31);
  g.font = "bold 16px Arial";
  g.fillStyle = "#e1f2f6";
  g.fillText("STROY   /   " + title, 17, 274);
  if (title === "Ish stoli") {
    ["Prixod", "Kassa"].forEach((name, i) => {
      const y = 29 + i * 107;
      g.fillStyle = i ? "#ff9a52" : "#64edc5";
      g.beginPath();
      g.roundRect(34, y, 57, 55, 12);
      g.fill();
      g.fillStyle = "#132935";
      g.font = "bold 43px Arial";
      g.fillText(i ? "≡" : "+", 50, y + 42);
      g.fillStyle = "#fff";
      g.font = "bold 17px Arial";
      g.fillText(name, 36, y + 78);
    });
    g.font = "bold 23px Arial";
    g.fillText("STROY", 393, 40);
  } else {
    g.fillStyle = "#102337ee";
    g.beginPath();
    g.roundRect(28, 27, 456, 194, 13);
    g.fill();
    g.fillStyle = "#94f2cf";
    g.font = "bold 40px Arial";
    g.fillText(title, 56, 90);
    g.fillStyle = "#fff";
    g.font = "bold 29px Arial";
    g.fillText(detail || "Ombor kirimi", 56, 163, 395);
  }
  tex.needsUpdate = true;
}
const osIcons = {
  boxes: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M8 5l9 4v4"/>',
  receipt: '<path d="M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6M9 12h6M9 16h3"/>',
  home: '<path d="M4 18v-5h3v5zm6 0V9h3v9zm6 0V5h3v13z" fill="currentColor"/>',
  stock:
    '<path d="M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5V13"/>',
  sale: '<path d="M6 4h12v6H6zM7 10l-4 6v4h18v-4l-4-6M4 16h16M9 13h.1m2.9 0h.1m2.9 0h.1"/>',
  off: '<path d="M12 3v9M7 6a8 8 0 1 0 10 0"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
  exit: '<path d="m6 6 12 12M6 18 18 6"/>',
};
function glyph(id) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.65">' +
    osIcons[id] +
    "</svg>"
  );
}
function osTime() {
  const mins = s.night ? 1200 : 480 + Math.floor((s.t - s.dawn) * 3);
  return (
    String(Math.floor(mins / 60)).padStart(2, "0") +
    ":" +
    String(mins % 60).padStart(2, "0")
  );
}
let garageWall22 = true;
try { garageWall22 = localStorage.getItem("stroy-wall") !== "blue"; } catch {}
function pcPage(title, html, detail) {
  paintScreen(title, detail);
  const desk = title === "Ish stoli",
    receiving = title === "Prixod";
  const page = desk
    ? html
    : `<section class="osWindow">
    <div class="titleBar"><b>${glyph(title === "Ombor" ? "boxes" : title === "Cheklar" ? "receipt" : receiving ? "stock" : "sale")} ${title}</b>
    <span>${receiving ? "Ombor kirimi" : "Savdo nuqtasi 01"}</span>
    <button aria-label="Yig‘ish" onclick="computer()">─</button>
    <button id="maximize" aria-label="O‘lchamni almashtirish">${glyph("grid")}</button>
    <button aria-label="Ilovani yopish" onclick="computer()">${glyph("exit")}</button></div>
    <div class="osContent">${html}</div></section>`;
  modal(
    "STROY",
    `<section id="pcShell" class="${desk ? "isDesk" : ""}">
    <div class="osTop"><strong>${glyph("home")}STROY <em>OS</em></strong>
    <span id="osDoor"></span><span class="osUser"></span></div>
    <div class="osSpace">${page}</div>
    <footer class="osBar">
    <button class="osStart" onclick="computer()" title="Ish stoli">${glyph("home")}<span>Ish stoli</span></button>
    <button class="osStock" title="Prixod" aria-label="Prixod" onclick="receiveStock()">${glyph("stock")}</button>
    <button class="osSale" title="Kassa" aria-label="Kassa" onclick="checkout()">${glyph("sale")}</button>
    <button id="theme22" title="Fon rasmini almashtirish" aria-label="Fon rasmini almashtirish">◩</button>
    <time id="osClock"></time></footer></section>`,
  );
  $("pcShell").style.setProperty("--os-bg", 'url("' + osBackdrop() + '")');
  const shell = $("pcShell");
  shell.classList.toggle("garage22", garageWall22);
  $("theme22").onclick = () => {
    garageWall22 = shell.classList.toggle("garage22");
    try { localStorage.setItem("stroy-wall", garageWall22 ? "garage" : "blue"); } catch {}
  };
  panel.querySelector(".osUser").textContent = s.ps[me].name;
  panel.lastElementChild.innerHTML = glyph("off") + "<span>Turish</span>";
  panel.lastElementChild.setAttribute("aria-label", "Kompyuterdan turish");
  if ($("maximize")) {
    const win = shell.querySelector(".osWindow");
    const handle = win.querySelector(".titleBar");
    let offsetX = 0, offsetY = 0, dragWindow;
    function relocate(x, y) {
      const area = win.parentElement;
      const dx = Math.max(0, (area.clientWidth - win.offsetWidth) / 2 - 4);
      const dy = Math.max(0, (area.clientHeight - win.offsetHeight) / 2 - 4);
      offsetX = Math.max(-dx, Math.min(dx, x));
      offsetY = Math.max(-dy, Math.min(dy, y));
      win.style.translate = offsetX + "px " + offsetY + "px";
    }
    handle.onpointerdown = e => {
      if (e.target.closest("button") || win.classList.contains("zoomed") || e.button !== 0) return;
      handle.setPointerCapture(e.pointerId);
      dragWindow = [e.clientX - offsetX, e.clientY - offsetY];
    };
    handle.onpointermove = e => {
      if (dragWindow && handle.hasPointerCapture(e.pointerId))
        relocate(e.clientX - dragWindow[0], e.clientY - dragWindow[1]);
    };
    handle.onlostpointercapture = () => { dragWindow = null; };
    $("maximize").onclick = () => {
      relocate(0, 0);
      win.classList.toggle("zoomed");
    };
    handle.ondblclick = e => {
      if (!e.target.closest("button")) $("maximize").click();
    };
  }
  osUpdate();
}
function osUpdate() {
  refreshRecords21();
  const time = osTime();
  setHudText("osClock", s.day + "-kun  ·  " + time);
  setHudText("osDoor", s.open ? "●  Ochiq" : "●  Yopiq");
  if ($("wallClock")) {
    setHudText("wallClock", time);
    setHudText(
      "deskStats",
      s.day +
        "-kun    /    " +
        (s.customer?.stage === "scan" ? "Mijoz kassada" : s.sold + " ta savdo"),
    );
  }
}
function records21(sales) {
  pcPage(sales ? "Cheklar" : "Ombor",
    `<div class="ledger23"><input id="find23" type="search" placeholder="Nom yoki barkod" aria-label="Qidirish" oninput="filter23()"><button onclick="sort23(this)">Narx ↓</button></div><div id="results23" role="status"></div>` +
    '<div id="records21" data-list="' + (sales ? "sales" : "stock") + '"></div>');
  refreshRecords21();
}
function filter23() {
  const term = $("find23").value.trim().toLowerCase();
  let n=0, sum=0;
  for (const row of $("records21").querySelectorAll("article")) {
    row.hidden = !row.textContent.toLowerCase().includes(term);
    if (!row.hidden) { n++; sum+=Number(row.dataset.price); }
  }
  $("results23").textContent = term ? n+" ta topildi  ·  "+Sim.som(sum) : "";
}
function sort23(button) {
  const list=$("records21");
  list.dataset.sort=list.dataset.sort==="desc"?"asc":"desc";
  button.textContent=list.dataset.sort==="desc"?"Narx ↑":"Narx ↓";
  delete list.dataset.stamp;
  refreshRecords21();
}
function refreshRecords21() {
  const list = $("records21");
  if (!list) return;
  const sales = list.dataset.list === "sales";
  const data = sales ? s.receipts : s.shelf;
  const stamp = [s.day, s.wide, s.sold, ...data.map(row => row.bar)].join("/");
  if (list.dataset.stamp === stamp) return;
  list.dataset.stamp = stamp;
  list.replaceChildren();
  const summary = document.createElement("strong");
  list.append(summary);
  let total = 0;
  for (let i = 0; i < data.length; i++) {
    const row = data[sales ? data.length - 1 - i : i];
    const price = sales ? row.price : Sim.goods[row.g][2] + (s.wide ? 30 : 0);
    total += price;
    const line = document.createElement("article");
    const product = document.createElement("b");
    product.textContent = sales ? row.name : Sim.goods[row.g][0];
    const value = document.createElement("span");
    value.textContent = Sim.som(price);
    const codeLabel = document.createElement("small");
    codeLabel.textContent = (sales ? row.cashier : "Tokcha " + (i < 4 ? "A" : "B")) + "  ·  " + row.bar;
    line.dataset.price = price;
    line.append(product, value, codeLabel);
    list.append(line);
  }
  summary.textContent = data.length
    ? (sales ? "Cheklar" : "Tokchadagi tovarlar") + " · " + data.length + " ta　 /　 " + Sim.som(total)
    : sales ? "Hozircha chek yo‘q" : "Tokchalar bo‘sh";
  if(list.dataset.sort) list.append(...Array.from(list.querySelectorAll("article")).sort((a,b)=>
    (a.dataset.price-b.dataset.price)*(list.dataset.sort==="desc"?-1:1)));
  filter23();
}
function computer() {
  pcPage(
    "Ish stoli",
    `<div class="apps">
    <button onclick="receiveStock()"><i>${glyph("stock")}</i>Prixod</button>
    <button onclick="checkout()"><i>${glyph("sale")}</i>Kassa</button>
    <button onclick="records21(false)"><i>${glyph("boxes")}</i>Ombor</button>
    <button onclick="manager35()"><i>${glyph("grid")}</i>Market</button>
    <button onclick="records21(true)"><i>${glyph("receipt")}</i>Cheklar</button></div>
    <div class="clockWidget"><time id="wallClock"></time><span id="deskStats"></span></div>`,
  );
}
function steps23(active,labels) {
  return '<div class="steps23">'+labels.map((label,i)=>
    `<span class="${i===active?"current":i<active?"past":""}"><b>${i<active?"✓":"0"+(i+1)}</b>${label}</span>`).join("")+'</div>';
}
function receiveStock() {
  const l = Sim.held(s, me);
  if (l?.g != null && !l.check && l.n === l.team.length && Sim.near(l, -2, -4))
    return terminal(l, 1);
  pcPage("Prixod", steps23(0,["Qutini olish","Barkod","Yorliq"])+ "<p>Yangi tovarni qo‘lingizda kompyuterga olib keling.</p>");
}
function checkout() {
  const c = s.customer,
    stage = c?.stage || "empty";
  let detail = "Mijoz kutilmoqda",
    html =
      "<p>" +
      (s.open
        ? scanName[stage] || "Mijoz kassaga kelishini kuting."
        : "Do‘kon yopiq. Savdoni boshlash uchun do‘konni oching.") +
      "</p>";
  if (Sim.held(s, me)) html = "<p>Avval yukni tokchaga qo‘ying.</p>";
  else if (c?.item && stage !== "toTill") {
    detail = c.scanned + " / " + c.count + "   •   " + Sim.som(c.subtotal);
    html =
      `<div class="orderHead"><span>Chek № ${String(s.receipts.length + 1).padStart(3, "0")}</span><strong>${c.scanned} / ${c.count} ta</strong></div><progress class="sale23" value="${c.scanned}" max="${c.count}"></progress><div class="basket">` +
      c.basket
        .map(
          (l, i) =>
            '<div class="' +
            (i < c.scanned ? "done" : i===c.scanned ? "next23" : "") +
            '"><span>' +
            (i < c.scanned ? "✓ " : i + 1 + "　") +
            Sim.goods[l.g][0] +
            "<small>" +
            l.bar +
            "</small></span><strong>" +
            (i < c.scanned ? Sim.som(l.price) : "—") +
            "</strong></div>",
        )
        .join("") +
      '</div><div class="sum">Jami <b>' +
      Sim.som(c.subtotal) +
      "</b></div>";
    if (stage === "scan")
      html +=
        '<button id="readCode" class="play">Skanerni qo‘lga olish</button>';
    else if (stage === "ring")
      html +=
        '<button id="issue" class="play">Chek chiqarib mijozga berish</button>';
    else
      html +=
        '<button onclick="panel.close()">' + scanName[stage] + " →</button>";
  }
  const guest=Sim.guests32[c?.person-4];
  if(guest && stage==="scan"){
    html='<div class="audit30 guest32">'+guest.name+' · '+guest.ask+
      (c.reply32==null?guest.answers.map((a,i)=>'<button onclick="answer32('+i+')">'+a+'</button>').join("") :
      "<br>"+(c.reply32?guest.joke+" • +25 000 so‘m":"Mayli, faqat chekni bering!"))+"</div>"+html;
  }
  if (c?.audit30) html = '<div class="audit30">15　/　YIRTILGAN YORLIQ　 •　+' +
    Sim.som(c.audit30.errors ? 65 : 125) + '<br>5 ta tovarni o‘qing. Kodni xatosiz kiriting va pulni kassaga qo‘ying.</div>' + html;
  pcPage("Kassa", '<div id="posWindow">' + steps23(stage==="ring"?2:stage==="scan"?1:0,["Mijoz","Skanerlash","Chek"]) + html + "</div>", detail);
  $("posWindow").dataset.stage = stage;
  $("posWindow").dataset.count = String(c?.scanned || 0);
  if ($("readCode")) $("readCode").onclick = () => aimScanner(c);
  if ($("issue"))
    $("issue").onclick = () => {
      act("pos/ring");
      panel.close();
    };
}
function aimScanner(c) {
  const win = $("posWindow");
  win.className = "aim";
  win.innerHTML =
    '<div id="scanInfo"></div><button id="target" disabled aria-label="Shtrix-kodni o‘qish"></button><button id="backPOS">← Kassa</button>';
  $("backPOS").onclick = checkout;
  win.lift = performance.now();
  $("target").onclick = () => {
    if (win.pulse || !win.bar || s.customer?.item?.bar !== win.bar) return;
    win.pulse = performance.now();
  };
}
function manual30(win,c) {
  if ($("pad30")) return;
  beep(1040);
  const pad=document.createElement("section");
  pad.id="pad30";
  pad.innerHTML = '<strong>Yorliq yirtilgan</strong><canvas width="512" height="128"></canvas><small>Oxirgi 4 raqamni kiriting</small><output aria-live="polite">_ _ _ _</output><div></div>';
  win.appendChild(pad);
  pad.querySelector("canvas").getContext("2d").drawImage(itemTag.material.map.image,0,0);
  const out=pad.querySelector("output"), grid=pad.querySelector("div");
  let digits="";
  function enter(v){
    if (c.item.bar!==win.bar || c.stage!=="scan") return;
    if(v==="OK"){
      if(digits.length!==4)return;
      act("pos/manual:"+digits);
      if(c.failed30===win.bar){
        out.textContent="Xato • qayta kiriting";
        digits="";
        beep(1020);
      }else pad.remove();
      return;
    }
    if(v==="⌫") digits=digits.slice(0,-1);
    else if(digits.length<4) digits+=v;
    out.textContent=digits.padEnd(4,"_").split("").join(" ");
  }
  for(const v of [..."123456789","⌫","0","OK"]){
    const b=document.createElement("button");
    b.textContent=v;b.type="button";b.onclick=()=>enter(v);grid.appendChild(b);
  }
  pad.tabIndex=-1;pad.focus();
  pad.onkeydown=e=>{
    const v=e.key==="Enter"?"OK":e.key==="Backspace"?"⌫":e.key;
    if(v==="OK"||v==="⌫"||/^\d$/.test(v)){
      e.preventDefault();e.stopPropagation();if(!e.repeat)enter(v);
    }
  };
}
function codeTexture(mesh, bar, torn=false) {
  if (mesh.code === bar && mesh.torn30===torn) return;
  mesh.torn30=torn;
  mesh.code = bar;
  const tex = mesh.material.map,
    g = tex.image.getContext("2d");
  const strip = document.createElement("canvas");
  strip.width = 166;
  strip.height = 38;
  barcodeDraw({ bar }, strip);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 512, 128);
  g.imageSmoothingEnabled = false;
  g.drawImage(strip, 0, 6, 512, 78);
  if(torn){
    g.beginPath();
    g.moveTo(146,0);
    for(const [x,y] of [[215,16],[196,24],[277,55],[248,64],[326,81],[373,82],[312,57],[339,49],[247,20],[282,11],[217,0]])g.lineTo(x,y);
    g.fillStyle="#d4b896";g.fill();
    g.strokeStyle="#f7e8cb";g.lineWidth=5;g.stroke();
  }
  g.fillStyle = "#0c1e2c";
  g.font = "bold 38px monospace";
  g.textAlign = "center";
  g.fillText(bar.split("").join(" "), 256, 121);
  tex.needsUpdate = true;
}
function scanFrame(c, active) {
  const win = $("posWindow"),
    now = performance.now();
  scanner.position.set(-2.46, 1.16, -4.32);
  scanner.rotation.set(0, Math.PI, 0);
  scanLine.visible = false;
  register.visible = !(active && win?.classList.contains("aim"));
  if (!active || !win?.classList.contains("aim") || c?.stage !== "scan") return;
  const bar = c.item.bar;
  if (c.failed30===bar) {
    win.bar=bar;
    $("target").disabled=true;
    manual30(win,c);
    return;
  }
  if (win.bar !== bar) {
    $("pad30")?.remove();
    win.bar = bar;
    win.pulse = 0;
    win.slide = now;
    $("scanInfo").textContent =
      c.scanned +
      1 +
      "/" +
      c.count +
      "   ·   " +
      Sim.goods[c.item.g][0] +
      "   /   Kodni bosing   ·   " +
      Sim.som(c.subtotal);
  }
  const lift = T.MathUtils.smoothstep(now - win.lift, 0, 530);
  const slide = T.MathUtils.smoothstep(now - win.slide, 0, 320);
  const age = win.pulse ? now - win.pulse : 0;
  const reach = Math.sin(Math.PI * Math.min(1, age / 460));
  itemBox.position.x -= (1 - slide) * 0.46;
  if (itemBox.scale.x < 0.5) {
    itemBox.scale.setScalar(0.57);
    itemBox.position.y = 1.56;
  }
  itemTag.getWorldPosition(scanPoint);
  if (!vr.active) {
    cam.position.set(-2.77, 1.59, -3.04);
    cam.lookAt(-2.77, 1.38, -4.08);
    cam.updateMatrixWorld();
  }
  scanner.position.lerp(
    new T.Vector3(
      -2.77 + Math.min(0.245, cam.aspect * 0.17) - reach * 0.09,
      1.255 + reach * 0.1,
      -3.43 - reach * 0.15,
    ),
    lift,
  );
  scanner.rotation.set(-0.33 * lift, 0.49 * lift, 0.09 * lift, "YXZ");
  const arm = hand.children[1];
  arm.position.copy(
    hand.worldToLocal(scanner.localToWorld(new T.Vector3(0, 0.045, 0))),
  );
  arm.rotation.set(-1.1, 0.23, 0.05);
  const point = scanPoint.clone().project(cam);
  const btn = $("target");
  btn.style.left = (point.x + 1) * 50 + "%";
  btn.style.top = (1 - point.y) * 50 + "%";
  btn.style.width =
    (itemTag.scale.x * itemBox.scale.x * innerHeight) /
      (2 *
        Math.tan((cam.fov * Math.PI) / 360) *
        cam.position.distanceTo(scanPoint)) +
    "px";
  btn.disabled = lift < 1 || slide < 1 || !!win.pulse;
  btn.classList.toggle("reading30",age>0 && age<460);
  scanLine.visible = age > 60 && age < 405;
  scanLine.position.y = 0.36 - (0.72 * age) / 460;
  if (age >= 460 && !win.sent) {
    win.sent = bar;
    act("pos/scan:" + bar);
  }
  if (win.sent !== bar || age > 1800) {
    win.sent = null;
    if (age > 1800) win.pulse = 0;
  }
}
const scanPoint = new T.Vector3();
const scanLine = box(itemTag, 0xff192b, 0, 0, 0.012, 0.94, 0.044, 0.002);
scanLine.material = new T.MeshBasicMaterial({ color: 0xff1528 });
const recentClaps = {};
function clapSounds(p) {
  for (const [i, q] of Object.entries(s.ps)) {
    if (q.emote !== "clap" || q.pose <= s.t) continue;
    const phase = 3.5 + s.t - q.pose;
    const beat = Math.floor((phase * 14 + Math.PI) / (Math.PI * 2));
    if (beat < 1 || recentClaps[i] === q.pose + ":" + beat) continue;
    recentClaps[i] = q.pose + ":" + beat;
    const d = Sim.dist(p, q);
    if (d < 16)
      foley(
        "clap",
        0.85 / (1 + d * 0.38),
        Math.min(1, Math.max(-1, (q.x - p.x) / 8)),
        false,
        0.95 + Math.random() * 0.1,
      );
  }
}
function districtPose(o, n, t) {
  const i = avatars.indexOf(o),
    v = vendors.indexOf(o),
    j = cops.indexOf(o);
  const key =
    j >= 0
      ? "cop" + j
      : v >= 0
        ? "v" + v
        : o === customer
          ? "customer"
          : "guide";
  const q = s.ps[i],
    ride = q && Sim.held(s, i);
  if (ride === s.cart) {
    o.body.rotation.set(0, q.face, 0);
    n.Torso.rotation.set(0.135, 0, 0);
    for (const side of ["L", "R"])
      reachBar(n, side, side === "L" ? -1 : 1, 0, true);
    return;
  }
  if (ride?.model) {
    const moto = ride === s.bike,
      steer = ride.steer || 0;
    o.body.rotation.set(0, q.face, moto ? ride.lean || 0 : 0, "YXZ");
    o.position.set(
      ride.x - (moto ? 0.09 : 0.22) * Math.sin(q.face),
      moto ? 0.065 : 0.34,
      ride.z - (moto ? 0.09 : 0.22) * Math.cos(q.face),
    );
    n.Torso.rotation.x = moto ? 0.37 : 0.05;
    n.Pelvis.position.y = 0.94;
    for (const side of ["L", "R"]) {
      const sign = side === "L" ? -1 : 1;
      n["Leg" + side].rotation.set(-1.34, 0, sign * (moto ? 0.38 : 0.12));
      n["Knee" + side].rotation.x = 1.53;
      n["Arm" + side].rotation.set(-1.25 + steer * sign * 0.22, 0, sign * 0.13);
      n["Elbow" + side].rotation.x = -0.42;
      if (moto) reachBar(n, side, sign, steer);
    }
    return;
  }
  if (o.walker) return;
  if (q) {
    n.WristR.rotation.y = q.pose > s.t && q.emote === "finger" ? Math.PI : 0;
    if (q.pose > s.t && q.emote === "clap") {
      const close = 0.5 - 0.5 * Math.cos((s.t - q.pose + 3.5) * 14);
      for (const side of ["L", "R"]) {
        const sign = side === "L" ? -1 : 1;
        n["Arm" + side].rotation.set(
          -1.19,
          -sign * (0.04 + 0.41 * close),
          0,
          "YXZ",
        );
        n["Elbow" + side].rotation.x = -0.46;
      }
    }
    return;
  }
  if (j >= 0) {
    const officer = s.ps[j]?.police;
    if (!officer) return;
    n.Torso.rotation.x = officer.stagger > s.t ? -0.46 : 0.14;
    if (officer.strike > s.t) n.ArmR.rotation.x = -1.41;
    o.badge ??= label(
      o,
      "PATRUL",
      0,
      1.36,
      0.34,
      0.53,
      0.14,
      "#132b40",
      "#ffffff",
    );
    o.badge.material.color.setHex(Math.floor(t * 5) % 2 ? 0x97bfff : 0xff7966);
  }
  const r = s.replies?.[key],
    age = s.t - r?.at;
  if (o.responding) {
    n.ArmR.rotation.set(0, 0, 0);
    n.WristR.rotation.y = 0;
    o.responding = false;
  }
  if (!(age >= 0.24 && age < 3.2)) return;
  const target = s.ps[r.i];
  if (!target) return;
  o.responding = true;
  o.rotation.y = Math.atan2(target.x - o.position.x, target.z - o.position.z);
  const up = Math.min(1, (age - 0.24) * 4, (3.2 - age) * 4);
  const push = r.reply === "push",
    flip = r.reply === "finger";
  n.ArmR.rotation.set(
    push ? -1.5 * up : -0.52 * up,
    0,
    push ? 0.14 : (2.1 + (flip ? 0 : 0.35 * Math.sin(t * 10))) * up,
  );
  n.ElbowR.rotation.x = push ? -0.64 + 0.55 * Math.sin(age * 3) : -1.05 * up;
  n.WristR.rotation.y = flip ? Math.PI * up : 0;
  for (let k = 0; k < 4; k++)
    n["TipR" + k].rotation.z = flip && k !== 2 ? -1.54 * up : 0;
}
const fragments = Array.from({ length: 30 }, (_, i) =>
  box(game, i % 3 ? 0x675d56 : 0xff9231, 0, 0, 0, 0.13, 0.16, 0.13, leaf),
);
const foamMat = new T.MeshBasicMaterial({ color: 0xc8ebef });
for (const f of fragments) f.dry = f.material;
function districtFrame(p, a, t, dt) {
  mapActors();
  const c = s.customer,
    pc = panel.open && $("pcShell");
  if (pc) {
    osUpdate();
    if (!Sim.near(a || p, -2, -4) && !($("manager35") && (s.marketLesson || s.market35&&Sim.near(p,7,-2)))) panel.close();
    else if (
      $("posWindow") &&
      ($("posWindow").dataset.stage !== (c?.stage || "empty") ||
        (!$("posWindow").classList.contains("aim") &&
          $("posWindow").dataset.count !== String(c?.scanned || 0)))
    )
      checkout();
  } else paintScreen("Ish stoli");
  scanFrame(c, pc);
  const age = s.t - c?.issued;
  invoice.visible = age >= 0 && age < 2.8;
  if (invoice.visible) {
    const u = T.MathUtils.smoothstep(age, 0.18, 1.18);
    if (invoice.last !== c.item.bar) {
      invoice.last = c.item.bar;
      const tex = invoice.material.map,
        g = tex.image.getContext("2d");
      const extra=Math.max(0,c.basket.length-3)*28;
      tex.image.height = 330+extra;
      invoice.scale.y=.21*(330+extra)/330;
      g.fillStyle = "#fffbea";
      g.fillRect(0, 0, 512, 330+extra);
      g.fillStyle = "#142b32";
      g.textAlign = "center";
      g.font = "bold 43px Arial";
      g.fillText(s.wide?"STROY MARKET":"STROY SHOP", 256, 55);
      g.font = "bold 26px Arial";
      c.basket.forEach((l, i) =>
        g.fillText(
          Sim.goods[l.g][0] + "   " + Sim.som(l.price),
          256,
          88 + i * 28,
          480,
        ),
      );
      g.fillText("Jami   " + Sim.som(c.price), 256, 180+extra);
      const codeCanvas = document.createElement("canvas");
      codeCanvas.width = 166;
      codeCanvas.height = 38;
      barcodeDraw(c.item, codeCanvas);
      g.drawImage(codeCanvas, 36, 193+extra, 440, 66);
      g.font = "32px monospace";
      g.fillText(c.item.bar, 256, 299+extra);
      tex.needsUpdate = true;
    }
    invoice.position.set(
      -2.274 + (c.x + 2.51) * u,
      1.32 + 0.42 * Math.sin(u * Math.PI),
      -4.21 + (c.z + 3.96) * u,
    );
    if (c.cashier === me && !vr.active && age < 1.3) {
      const reach =
        T.MathUtils.smoothstep(age, 0.08, 0.34) *
        (1 - T.MathUtils.smoothstep(age, 0.86, 1.3));
      const palm = hand.children[1];
      palm.position.lerp(
        hand
          .worldToLocal(invoice.position.clone())
          .add(new T.Vector3(0.12, -0.055, 0.095)),
        reach,
      );
    }
    invoice.quaternion.copy(cam.quaternion);
    invoice.rotateZ(-0.24 * u);
  }
  if (a && a === s.bike && !vr.active && !chaseView && !(p.pose > s.t)) {
    const rideModel=importedModels.get(bike)?.model;
    if(rideModel?.bar){
      rideModel.bar.rotation.y=a.steer||0;
      rideModel.rotation.z=a.lean||0;
    }
    for (let i = 0; i < 2; i++) {
      const arm = hand.children[i],
        sign = i ? 1 : -1;
      const grip = new T.Vector3(-sign * 0.383, 1.417, 0.465);
      const frame = importedModels.get(bike)?.model || bike;
      if (frame.bar)
        grip
          .sub(frame.bar.position)
          .applyQuaternion(frame.bar.quaternion)
          .add(frame.bar.position);
      arm.rotation.set(-1.43,(a.steer||0)+sign*.07,.05*sign,"YXZ");
      arm.position.copy(hand.worldToLocal(frame.localToWorld(grip)))
        .sub(new T.Vector3(0,.122,-.036).applyQuaternion(arm.quaternion));
      const glove=importedModels.get(arm);
      if(glove)glove.mixer.setTime(.44);
    }
  }
  for (const [i, f] of fragments.entries()) {
    const h = s.hazard;
    f.visible = !!h && h.kind < 3 && Math.abs(h.z - p.z) < 38;
    if (!f.visible) continue;
    const k = (s.t - h.at + i * 0.467) % 1.48;
    if (h.kind === 2) f.material = foamMat;
    else f.material = f.dry;
    const offset = h.kind === 1 ? stone.position.x : i % 2 ? 3.1 : -3.1;
    f.position.set(
      offset + 0.65 * Math.sin(i * 4 + k),
      0.14 + Math.sin(k * 2.12) * (h.kind === 2 ? 0.25 : 1.2),
      h.z + Math.cos(i * 5) * (h.kind === 1 ? 0.8 : 3.9),
    );
    f.rotation.set(t * 4, i, t * 7);
    f.scale.setScalar(0.05 + 0.11 * (1 - k / 1.48));
  }
}
// Batch only static stretches. Short chunks retain frustum and shadow culling.
if (R.isWebGLRenderer) {
  const runs = new Map();
  for (const mesh of road.children) {
    const key = [
      mesh.geometry.id,
      mesh.material.id,
      Math.floor(mesh.position.z / 55),
      mesh.castShadow,
    ].join("/");
    if (!runs.has(key)) runs.set(key, []);
    runs.get(key).push(mesh);
  }
  for (const parts of runs.values()) {
    const first = parts[0];
    const strip = new T.InstancedMesh(
      first.geometry,
      first.material,
      parts.length,
    );
    strip.castShadow = first.castShadow;
    strip.receiveShadow = true;
    parts.forEach((part, i) => {
      part.updateMatrix();
      strip.setMatrixAt(i, part.matrix);
      road.remove(part);
    });
    road.add(strip);
  }
}

// The static road spans 1390 m. On CPU, project only the nearby strips.
// Bake matrices once, preserving world coordinates for the shop cameras.
const canvasRoad = [];
if (!R.isWebGLRenderer) {
  const byStrip = new Map();
  for (const part of road.children.slice()) {
    const strip = Math.floor(part.position.z / 32);
    if (!byStrip.has(strip)) {
      const chunk = group(road);
      chunk.userData.center = strip * 32 + 16;
      byStrip.set(strip, chunk);
      canvasRoad.push(chunk);
    }
    byStrip.get(strip).add(part);
  }
  road.updateWorldMatrix(true, true);
  road.traverse((part) => {
    part.matrixAutoUpdate = false;
    part.matrixWorldAutoUpdate = false;
  });
  road.matrixWorldAutoUpdate = false;
}
