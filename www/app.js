window.RufflePlayer = window.RufflePlayer || {};
window.RufflePlayer.config = {
  publicPath: "ruffle/", autoplay: "on", unmuteOverlay: "hidden", splashScreen: false,
  openUrlMode: "deny",
  letterbox: "on", warnOnUnsupportedContent: false, contextMenu: "off", backgroundColor: "#000000"
};
const player = window.RufflePlayer.newest().createPlayer();
document.getElementById("game").appendChild(player);
player.load("game.swf");

const DIRS = {
  up: [["KeyW", 87, "w"], ["ArrowUp", 38, "ArrowUp"]],
  left: [["KeyA", 65, "a"], ["ArrowLeft", 37, "ArrowLeft"]],
  down: [["KeyS", 83, "s"], ["ArrowDown", 40, "ArrowDown"]],
  right: [["KeyD", 68, "d"], ["ArrowRight", 39, "ArrowRight"]]
};
const BTN = { Digit1: [49, "1"], Digit2: [50, "2"], Digit3: [51, "3"], KeyR: [82, "r"], Space: [32, " "] };
const held = new Set();

function send(code, kc, k, on) {
  if (on === held.has(code)) return;
  on ? held.add(code) : held.delete(code);
  player.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup",
    { code, key: k, keyCode: kc, which: kc, bubbles: true, cancelable: true, composed: true }));
}
function dir(name, on) { DIRS[name].forEach(([c, kc, k]) => send(c, kc, k, on)); }
function releaseMoves() { Object.keys(DIRS).forEach(n => dir(n, false)); }

const pad = document.getElementById("pad"), knob = document.getElementById("knob");
let padId = null;
function padMove(e) {
  const r = pad.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
  const d = Math.hypot(dx, dy) || 1, c = Math.min(d, R) / d;
  dx *= c; dy *= c;
  knob.style.transform = `translate(${dx}px,${dy}px)`;
  const dead = R * 0.3;
  dir("left", dx < -dead); dir("right", dx > dead);
  dir("up", dy < -dead); dir("down", dy > dead);
}
pad.addEventListener("pointerdown", e => { padId = e.pointerId; pad.setPointerCapture(e.pointerId); padMove(e); e.preventDefault(); });
pad.addEventListener("pointermove", e => { if (e.pointerId === padId) padMove(e); });
const padEnd = e => { if (e.pointerId !== padId) return; padId = null; knob.style.transform = ""; releaseMoves(); };
pad.addEventListener("pointerup", padEnd);
pad.addEventListener("pointercancel", padEnd);

document.querySelectorAll("#btns .b").forEach(b => {
  const c = b.dataset.k, [kc, k] = BTN[c];
  b.addEventListener("pointerdown", e => { b.setPointerCapture(e.pointerId); send(c, kc, k, true); e.preventDefault(); });
  const up = () => send(c, kc, k, false);
  b.addEventListener("pointerup", up);
  b.addEventListener("pointercancel", up);
});
