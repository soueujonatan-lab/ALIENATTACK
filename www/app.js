window.RufflePlayer = window.RufflePlayer || {};
window.RufflePlayer.config = {
  publicPath: "ruffle/", autoplay: "on", unmuteOverlay: "hidden", splashScreen: false,
  openUrlMode: "deny",
  letterbox: "on", warnOnUnsupportedContent: false, contextMenu: "off", backgroundColor: "#000000"
};
const player = window.RufflePlayer.newest().createPlayer();
document.getElementById("game").appendChild(player);
player.load("game.swf");

const CODES = {
  KeyW: [87, "w"], KeyA: [65, "a"], KeyS: [83, "s"], KeyD: [68, "d"],
  ArrowUp: [38, "ArrowUp"], ArrowLeft: [37, "ArrowLeft"], ArrowDown: [40, "ArrowDown"], ArrowRight: [39, "ArrowRight"],
  KeyR: [82, "r"], Space: [32, " "], Digit1: [49, "1"], Digit2: [50, "2"], Digit3: [51, "3"]
};
const SCHEMES = {
  WASD: { up: "KeyW", left: "KeyA", down: "KeyS", right: "KeyD" },
  SETAS: { up: "ArrowUp", left: "ArrowLeft", down: "ArrowDown", right: "ArrowRight" }
};
let scheme = "WASD";
try { scheme = localStorage.getItem("aat2scheme") || "WASD"; } catch (e) {}
if (!SCHEMES[scheme]) scheme = "WASD";
const held = new Set();

function key(code, on) {
  if (on === held.has(code)) return;
  on ? held.add(code) : held.delete(code);
  const [kc, k] = CODES[code];
  player.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup",
    { code, key: k, keyCode: kc, which: kc, bubbles: true, cancelable: true, composed: true }));
}
function releaseMoves() { for (const c of Object.values(SCHEMES.WASD).concat(Object.values(SCHEMES.SETAS))) key(c, false); }

const modeBtn = document.getElementById("mode");
const showMode = () => (modeBtn.textContent = "Mover: " + scheme);
showMode();
modeBtn.addEventListener("click", () => {
  releaseMoves();
  scheme = scheme === "WASD" ? "SETAS" : "WASD";
  try { localStorage.setItem("aat2scheme", scheme); } catch (e) {}
  showMode();
});

const pad = document.getElementById("pad"), knob = document.getElementById("knob");
let padId = null;
function padMove(e) {
  const r = pad.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
  const d = Math.hypot(dx, dy) || 1, c = Math.min(d, R) / d;
  dx *= c; dy *= c;
  knob.style.transform = `translate(${dx}px,${dy}px)`;
  const dead = R * 0.3, m = SCHEMES[scheme];
  key(m.left, dx < -dead); key(m.right, dx > dead);
  key(m.up, dy < -dead); key(m.down, dy > dead);
}
pad.addEventListener("pointerdown", e => { padId = e.pointerId; pad.setPointerCapture(e.pointerId); padMove(e); e.preventDefault(); });
pad.addEventListener("pointermove", e => { if (e.pointerId === padId) padMove(e); });
const padEnd = e => { if (e.pointerId !== padId) return; padId = null; knob.style.transform = ""; releaseMoves(); };
pad.addEventListener("pointerup", padEnd);
pad.addEventListener("pointercancel", padEnd);

document.querySelectorAll("#btns .b").forEach(b => {
  const c = b.dataset.k;
  b.addEventListener("pointerdown", e => { b.setPointerCapture(e.pointerId); key(c, true); e.preventDefault(); });
  const up = () => key(c, false);
  b.addEventListener("pointerup", up);
  b.addEventListener("pointercancel", up);
});
