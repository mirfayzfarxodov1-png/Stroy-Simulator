// A narrow game window on a PC is still a keyboard game.
const touchInput = matchMedia("(pointer: coarse) and (hover: none)");
function useTouchControls() {
  document.body.classList.toggle(
    "touch-player",
    navigator.maxTouchPoints > 0 &&
      touchInput.matches &&
      (!/^Win/.test(navigator.platform) || !!navigator.userAgentData?.mobile),
  );
}
touchInput.addEventListener?.("change", useTouchControls);
useTouchControls();
const promptBox = $("keyHint");
let choices = [],
  selectedAction = 0,
  promptSignature = "",
  previousChoices = "";
const holds = new Map();
const keyLabels = {
  Slash: "/",
  Period: ".",
  Comma: ",",
  Semicolon: ";",
  Enter: "↵",
};
function labelForKey(id) {
  return keyLabels[id] || id.replace("Key", "").replace("Numpad", "Num ");
}
function endHold(key) {
  holds.get(key)?.button?.classList.remove("touch-hold");
  holds.delete(key);
  if (!holds.size) promptBox.classList.remove("filling");
}
function cancelAction() {
  for (const key of holds.keys()) endHold(key);
  promptBox.classList.remove("filling");
}
document.addEventListener("visibilitychange", cancelAction);
function pickupTarget(k, i) {
  const p = s?.ps[i];
  if (!p) return null;
  const a = Sim.held(s, i);
  if (k === "use" && !a) {
    if (!p.expressUntil && Sim.near(p, -6.8, 312)) return "express";
    const b = Sim.available(s, p);
    if (b?.g != null) return "box/" + b.id;
    if (b) return "vehicle/" + (b.model || "cart");
  }
  if (k === "ride" || k === "unload") {
    const v = Sim.transport(s, p);
    if (!v || (k === "unload" && !v.cargo)) return null;
    return (
      (v.model || "cart") + "/" + (v.cargo?.id || "") + "-" + (a?.id || "")
    );
  }
  if (k === "express" && !p.expressUntil && Sim.near(p, -6.8, 312))
    return "express";
  if (k === "collect" && s.customer?.stage === "pay" && Sim.near(p, -2, -4))
    return "cash/" + s.customer.item.bar;
  if (k.startsWith("buy") && Sim.market(p) >= 0)
    return "market/" + Sim.market(p) + "/" + k;
  return null;
}
function beginIntent(key, k, i) {
  const target = pickupTarget(k, i);
  if (!target) return act(k, i);
  if ([...holds.values()].some((h) => h.i === i)) return;
  holds.set(key, { k, i, target, start: performance.now() });
  if (i === me && !promptBox.hidden) {
    promptBox.classList.remove("filling");
    void promptBox.offsetWidth;
    promptBox.classList.add("filling");
  }
}
function keyAction(e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return false;
  if (e.code === "Tab" && choices.length) {
    e.preventDefault();
    cancelAction();
    selectedAction =
      (selectedAction + (e.shiftKey ? -1 : 1) + choices.length) %
      choices.length;
    showChoices();
    return true;
  }
  const id = binds.findIndex(
    (b, i) => i < localCount && b.slice(4, 7).includes(e.code),
  );
  if (id < 0) return false;
  e.preventDefault();
  const i = code ? me : id,
    j = binds[id].indexOf(e.code);
  if (!s.ps[i]) return true;
  const k =
    (j === 4 && i === me && choices[selectedAction]?.[0]) ||
    ["use", "drop", "ride"][j - 4];
  if (k === "drop" && j === 4 && Sim.held(s, i)?.model) return true;
  // Q and R stay available even while browsing another action with Tab.
  beginIntent(e.code, k, i);
  return true;
}
function showChoices() {
  const current = choices[selectedAction];
  if (
    !current ||
    (current[0] === "drop" && Sim.held(s, me)?.model && choices.length === 1) ||
    panel.open ||
    vr.active ||
    document.body.classList.contains("touch-player")
  ) {
    promptBox.hidden = true;
    promptSignature = "";
    return;
  }
  const [k, name] = current;
  const wait = pickupTarget(k, me) != null;
  const key = labelForKey(binds[code ? 0 : me][4]);
  const sig = key + name + wait + selectedAction + "/" + choices.length;
  if (sig === promptSignature) return;
  promptSignature = sig;
  promptBox.hidden = false;
  promptBox.querySelector("kbd").textContent = key;
  promptBox.querySelector("strong").textContent = name;
  promptBox.querySelector("small").textContent = wait ? "2 soniya ushlang" : "";
  promptBox.querySelector("span").textContent =
    choices.length > 1
      ? "Tab  ›  " + (selectedAction + 1) + "/" + choices.length
      : "";
}
function updateIntents(list) {
  choices = list;
  const signature = list.map((v) => v[0]).join(",") + ":" + me;
  if (previousChoices !== signature) {
    previousChoices = signature;
    selectedAction = 0;
  }
  showChoices();
  for (const key of holds.keys()) checkHold(key);
}
function checkHold(key, released = false) {
  const h = holds.get(key);
  if (!h) return;
  if (panel.open || document.hidden || pickupTarget(h.k, h.i) !== h.target)
    return endHold(key);
  const now = performance.now();
  if (now - h.start >= 2000) {
    endHold(key);
    act(h.k, h.i);
  } else if (released) endHold(key);
}

// Capture only long-press actions. Menu, camera and movement remain immediate.
const touchActions = $("actions");
touchActions.addEventListener("pointerdown", (e) => {
  const button = e.target.closest("[data-hold]");
  if (!button || !s || panel.open) return;
  e.preventDefault();
  const key = "touch" + e.pointerId;
  touchActions.setPointerCapture(e.pointerId);
  beginIntent(key, button.dataset.hold, me);
  if (holds.has(key)) {
    holds.get(key).button = button;
    button.classList.add("touch-hold");
  }
});
touchActions.onpointerup = (e) => checkHold("touch" + e.pointerId, true);
touchActions.onpointercancel = touchActions.onlostpointercapture = (e) =>
  endHold("touch" + e.pointerId);
