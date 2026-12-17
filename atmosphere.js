const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector("#top");
const splash = document.querySelector("#entry");

for (const area of [splash, hero]) {
  const echo = area.querySelector(".echo");
  let timeout;
  function reveal(event) {
    if (reduced.matches && event.type === "pointermove") return;
    if (event.target.closest("a, header, button")) return;
    const rect = area.getBoundingClientRect();
    echo.style.setProperty("--x", event.clientX - rect.left + "px");
    echo.style.setProperty("--y", event.clientY - rect.top + "px");
    area.classList.add("revealing");
    clearTimeout(timeout);
    timeout = setTimeout(() => area.classList.remove("revealing"), 1350);
  }
  area.addEventListener("pointermove", reveal);
  area.addEventListener("pointerdown", reveal);
  area.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") area.classList.remove("revealing");
  });
}

// Draw only over the visible part of the opening scene.
const canvas = document.querySelector("#rain");
const ctx = canvas.getContext("2d");
let drops = [];
let frame;
let previous = 0;

function resizeRain() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  drops = Array.from({length: Math.min(420, innerWidth * .28)}, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    depth: .3 + Math.random() * .7
  }));
}

function drawRain(time) {
  frame = requestAnimationFrame(drawRain);
  if (time - previous < 30) return;
  const seconds = Math.min(.06, (time - previous) / 1000);
  previous = time;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#bfe8ff";
  for (const drop of drops) {
    const speed = drop.depth * 880;
    drop.y += speed * seconds;
    drop.x -= speed * seconds * .13;
    if (drop.y > canvas.height + 35) {
      drop.y = -10;
      drop.x = Math.random() * canvas.width;
    }
    if (drop.x < 0) drop.x += canvas.width;
    ctx.globalAlpha = .23 * drop.depth;
    ctx.lineWidth = drop.depth;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4 * drop.depth, drop.y + 31 * drop.depth);
    ctx.stroke();
  }
}

function updateRain() {
  const height = splash.isConnected && !splash.hidden && !splash.classList.contains("activating")
    ? innerHeight : Math.max(0, hero.getBoundingClientRect().bottom);
  canvas.style.clipPath = "inset(0 0 " + Math.max(0, innerHeight - height) + "px)";
  if (ctx && height && !document.hidden && !reduced.matches) {
    frame ??= requestAnimationFrame(drawRain);
  } else {
    cancelAnimationFrame(frame);
    frame = undefined;
  }
}

window.addEventListener("resize", () => { resizeRain(); updateRain(); });
window.addEventListener("scroll", updateRain, {passive:true});
document.addEventListener("visibilitychange", updateRain);
reduced.addEventListener("change", updateRain);
resizeRain();
updateRain();
