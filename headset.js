// A separate local-floor rig leaves desktop view, hand bob and the chase camera outside XR.
function vrHelp() {
  modal(
    "VR · Ustalar ko‘chasi",
    '<p id="vrStatus">Ko‘zoynak tekshirilmoqda…</p><p>Chap stik bilan yuring. O‘ng stik yon tomonga 30° buradi, yuqori va pastga menyu tanlaydi. O‘ng trigger tasdiqlaydi, chap trigger menyuni ochadi yoki yopadi.</p><button class="play" hidden id="enterVR">VR’ga kirish</button>',
  );
  const msg = $("vrStatus"),
    btn = $("enterVR");
  if (!window.isSecureContext || !R.isWebGLRenderer || !navigator.xr) {
    msg.textContent =
      "VR uchun o‘yinni WebXR va WebGL ishlaydigan ko‘zoynak brauzerida HTTPS orqali oching. Oddiy rejimda o‘ynash mumkin.";
    return;
  }
  navigator.xr
    .isSessionSupported("immersive-vr")
    .then((ok) => {
      msg.textContent = ok
        ? "Ikki kontroller va pol balandligi sozlangan ko‘zoynak bilan o‘ynang."
        : "Brauzer VR ko‘zoynakni aniqlamadi.";
      btn.hidden = !ok;
      btn.onclick = async () => {
        btn.disabled = true;
        try {
          await vr.enter();
        } catch (e) {
          btn.disabled = false;
          msg.textContent =
            "VR ochilmadi. Ko‘zoynak ulanishi, pol balandligi va brauzer ruxsatini tekshiring.";
        }
      };
    })
    .catch(
      () =>
        (msg.textContent =
          "Brauzer VR ruxsatini bermadi. O‘yinni alohida oynada oching."),
    );
}
const vr = (() => {
  let session = null,
    rig,
    eye,
    hud,
    pen,
    turn = 0,
    move = [0, 0],
    stepReady = true,
    choice = 0,
    lastText = "",
    options = [],
    handGrips = [];
  const headDirection = new T.Vector3();
  function init() {
    rig = group(world);
    rig.visible = false;
    eye = new T.PerspectiveCamera(74, 1, 0.035, 105);
    rig.add(eye);
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 244;
    pen = c.getContext("2d");
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.minFilter = T.LinearFilter;
    map.generateMipmaps = false;
    hud = new T.Mesh(
      new T.PlaneGeometry(1.12, 0.267),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    hud.position.set(0, -0.37, -1.35);
    hud.renderOrder = 500;
    hud.frustumCulled = false;
    eye.add(hud);
    for (let i = 0; i < 2; i++) {
      const grip = R.xr.getControllerGrip(i);
      rig.add(grip);
      const holder = group(grip),
        state = { holder, source: null };
      handGrips.push(state);
      grip.addEventListener("connected", (e) => (state.source = e.data));
      grip.addEventListener("disconnected", () => (state.source = null));
      holder.rotation.x = -Math.PI / 2;
    }
  }
  function getOptions() {
    if (panel.open)
      return [...panel.querySelectorAll("button")]
        .filter((b) => !b.disabled && !b.hidden)
        .map((b) => [b.textContent.trim(), () => b.click()]);
    return [
      ...Array.from($("actions").querySelectorAll("button"), (b) => [
        b.textContent.trim(),
        () => b.click(),
      ]),
      [$("door").textContent, () => act("toggle")],
      ["Imolar", gestures],
      ["Xarita", route],
      ["Smena", shiftMenu],
      ["VR’dan chiqish", end],
    ];
  }
  function onSelect(e) {
    if (!s) return;
    if (e.inputSource.handedness === "left") {
      if (panel.open) panel.close();
      else
        modal(
          "VR menyusi",
          '<button onclick="gestures()">Imolar</button><button onclick="route()">Xarita</button><button onclick="shiftMenu()">Smena</button><button onclick="panel.close();vr.end()">VR’dan chiqish</button>',
        );
    } else {
      const current = getOptions();
      if (current[choice]?.[0] === options[choice]?.[0]) current[choice]?.[1]();
    }
    choice = 0;
  }
  async function enter() {
    if (session) return;
    const next = await navigator.xr.requestSession("immersive-vr", {
      requiredFeatures: ["local-floor"],
    });
    try {
      if (!rig) init();
      R.xr.enabled = true;
      R.xr.setReferenceSpaceType("local-floor");
      R.xr.setFramebufferScaleFactor(0.93);
      await R.xr.setSession(next);
      session = next;
      eye.add(pack);
      next.addEventListener("selectstart", onSelect);
      next.addEventListener(
        "end",
        () => {
          next.removeEventListener("selectstart", onSelect);
          session = null;
          hand.add(pack);
          pack.position.set(0, 0.01, -0.79);
          rig.visible = false;
          R.xr.enabled = false;
          move = [0, 0];
          joy = [0, 0];
          yaw = turn;
          pitch = 0;
          lastText = "";
          requestAnimationFrame(() => onresize());
        },
        { once: true },
      );
      if (!s) start(1);
      else panel.close();
      rig.visible = true;
      choice = 0;
      turn = yaw;
      stepReady = true;
    } catch (err) {
      await next.end().catch(() => {});
      R.xr.enabled = false;
      throw err;
    }
  }
  function end() {
    return session?.end();
  }
  function poll() {
    move = [0, 0];
    if (!s) return;
    options = getOptions();
    if (choice >= options.length) choice = 0;
    for (const src of session.inputSources) {
      const axes = src.gamepad?.axes;
      if (!axes?.length) continue;
      const x = axes[axes.length - 2] || 0,
        y = axes[axes.length - 1] || 0;
      if (src.handedness === "left" && !panel.open) {
        const mag = Math.hypot(x, y);
        if (mag > 0.16) {
          const speed = (0.74 * Math.min(1, (mag - 0.16) / 0.84)) / mag;
          move = [x * speed, y * speed];
        }
      } else if (src.handedness === "right") {
        if (Math.max(Math.abs(x), Math.abs(y)) < 0.34) stepReady = true;
        if (stepReady && Math.max(Math.abs(x), Math.abs(y)) > 0.68) {
          stepReady = false;
          if (Math.abs(x) > Math.abs(y)) turn -= (Math.sign(x) * Math.PI) / 6;
          else if (options.length)
            choice = (choice + Math.sign(y) + options.length) % options.length;
        }
      }
    }
    eye.getWorldDirection(headDirection);
    yaw =
      Math.atan2(-headDirection.x, -headDirection.z) + turn - rig.rotation.y;
  }
  function input() {
    const [x, z] = move;
    return panel.open
      ? [0, 0, Math.PI + yaw]
      : [
          x * Math.cos(yaw) + z * Math.sin(yaw),
          z * Math.cos(yaw) - x * Math.sin(yaw),
          Math.PI + yaw,
        ];
  }
  function render() {
    const p = s.ps[me],
      a = Sim.held(s, me);
    rig.position.set(
      cam.position.x,
      s.car && s.car === a ? 0.43 : 0,
      cam.position.z,
    );
    rig.rotation.y = turn;
    hand.visible = false;
    pack.position.set(0, -0.36, -0.85);
    if ($("productName") && !$("productName").value && a?.g != null)
      $("productName").value = Sim.goods[a.g][0];
    for (const g of handGrips) {
      const src = g.source;
      if (!src) continue;
      if (!g.model && loadedModels.has("glove")) {
        g.model = loadedModels.get("glove").clone(true);
        g.holder.add(g.model);
        g.model.position.y = -0.09;
        g.joints = [];
        g.model.traverse((o) => {
          if (/^(Index|Middle|Ring|Little|Thumb)[123]$/.test(o.name))
            g.joints.push(o);
        });
      }
      if (g.model) {
        const left = src.handedness === "left";
        g.holder.scale.set(left ? -0.6 : 0.6, 0.6, 0.6);
        const grab = src.gamepad?.buttons[1]?.value || 0;
        for (const o of g.joints)
          o.rotation.x =
            -0.19 -
            0.93 *
              (o.name.startsWith("Index")
                ? src.gamepad?.buttons[0]?.value || 0
                : grab);
      }
    }
    const line1 = panel.open
      ? panel.querySelector("h2")?.textContent
      : p.name + "   " + Sim.som(p.m) + "    •    " + $("way").textContent;
    const line2 = panel.open
      ? panel.querySelector(".paper, p")?.textContent ||
        "↑ ↓   Tanlash     •     O‘ng trigger   Tasdiqlash"
      : $("toast").textContent ||
        $("order").textContent ||
        $("task").textContent;
    const line3 =
      choice + 1 + "/" + options.length + "    " + (options[choice]?.[0] || "");
    const text = [line1, line2, line3].join("|");
    if (text !== lastText) {
      lastText = text;
      pen.clearRect(0, 0, 1024, 244);
      pen.fillStyle = "#09272deb";
      pen.beginPath();
      pen.roundRect(0, 0, 1024, 244, 32);
      pen.fill();
      pen.textAlign = "center";
      [line1, line2, line3].forEach((v, j) => {
        pen.font = "bold " + [38, 31, 42][j] + "px Arial";
        pen.fillStyle = ["#f6f5ed", "#9ee4d8", "#ffce66"][j];
        pen.fillText((v || "").slice(0, 74), 512, 56 + 75 * j, 968);
      });
      hud.material.map.needsUpdate = true;
    }
    R.render(world, eye);
  }
  return {
    get active() {
      return !!session;
    },
    enter,
    end,
    poll,
    input,
    render,
  };
})();
