// Заполните перед публикацией. Пустая строка сохраняет статус «Скоро».
const links = { download: "", vkplay: "" };

function reportGoal(name) {
  window.ym?.(115172623, "reachGoal", name);
}

const entry = document.querySelector("#entry");
const reloaded = performance.getEntriesByType("navigation")[0]?.type === "reload";
if (location.hash !== "#play" || reloaded) {
  const city = new Image();
  city.src = "media/city.webp";
  entry.hidden = false;
  document.querySelector("main").inert = true;
  document.querySelector("footer").inert = true;
  const button = entry.querySelector("#connect");
  button.focus({ preventScroll: true });
  button.onclick = async event => {
    button.disabled = true;
    reportGoal("connect");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      entry.classList.add("activating");
      await Promise.allSettled(button.getAnimations({subtree: true}).map(animation => animation.finished));
      const mark = entry.querySelector("svg");
      const bounds = mark.getBoundingClientRect();
      const distance = innerHeight / 2 - bounds.top - bounds.height / 2;
      const pixels = entry.querySelector(".pixels");
      if (city.naturalWidth) {
        pixels.width = Math.ceil(innerWidth / 6);
        pixels.height = Math.ceil(innerHeight / 6);
        const scale = Math.max(pixels.width / city.naturalWidth, pixels.height / city.naturalHeight);
        const w = city.naturalWidth * scale, h = city.naturalHeight * scale;
        pixels.getContext("2d")?.drawImage(city, (pixels.width-w)/2, (pixels.height-h)/2, w, h);
      }
      entry.classList.add("connecting");
      // Fill the viewport with the central part of the two plates before they part.
      const zoom = Math.max(innerWidth / 48, innerHeight / 46) * 180 / bounds.width;
      mark.style.setProperty("--open", `-${innerWidth * 90 / (bounds.width * zoom) + 1}px`);
      const dive = mark.animate([
        { transform: "translateY(0) scale(1)", easing: "ease-in-out" },
        { transform: `translateY(${distance}px) scale(2.4)`, offset: .32, easing: "cubic-bezier(.45,.06,.52,1)" },
        { transform: `translateY(${distance}px) scale(${zoom})`, offset: .7 },
        { transform: `translateY(${distance}px) scale(${zoom * 1.18})` }
      ], {delay: 800, duration: 2000, fill: "forwards"});
      await dive.finished;
    }
    document.querySelector("main").inert = false;
    document.querySelector("footer").inert = false;
    const target = document.getElementById(location.hash.slice(1)) ?? document.querySelector("#top");
    target.scrollIntoView({behavior: "instant"});
    if (event.detail === 0) {
      target.querySelector("a[href], button")?.focus({preventScroll:true});
    }
    entry.remove();
  };
}

for (const [id, url] of Object.entries(links)) {
  const control = document.getElementById(id);
  if (url) {
    const link = document.createElement("a");
    link.id = id;
    link.className = control.className;
    link.href = url;
    link.append(...control.childNodes);
    link.addEventListener("click", () => reportGoal(id));
    control.replaceWith(link);
  } else {
    const status = control.querySelector("small");
    control.addEventListener("click", () => {
      if (control.classList.contains("waiting")) return;
      reportGoal(id);
      control.classList.add("waiting");
      status.textContent = "Скоро";
      const finish = () => {
        control.classList.remove("waiting");
        status.textContent = "";
      };
      const fade = status.getAnimations()[0];
      if (fade) fade.finished.then(finish, finish);
      else setTimeout(finish, 1920);
    });
  }
}

document.querySelector("#telegram").addEventListener("click", () => reportGoal("telegram"));

const shots = ["orpheus", "celia", "ember"];
const picture = document.querySelector("figure img");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
function glitch(art) {
  if (!motion.matches) return;
  const image = art.querySelector("img");
  if (!image.complete) return;
  art.querySelector(".slice")?.remove();
  const slice = image.cloneNode();
  slice.className = "slice";
  slice.alt = "";
  slice.loading = "eager";
  art.append(slice);
  const effect = slice.animate([
    {clipPath:"inset(21% 0 74%)", transform:"translateX(9px)", opacity:.8},
    {clipPath:"inset(64% 0 29%)", transform:"translateX(-11px)", opacity:.75},
    {clipPath:"inset(35% 0 62%)", transform:"translateX(6px)", opacity:.65},
    {clipPath:"inset(72% 0 26%)", transform:"translateX(-5px)", opacity:.45},
    {opacity:0}
  ], {duration:320, easing:"steps(8,end)"});
  effect.onfinish = () => slice.remove();
}

for (const art of document.querySelectorAll(".art")) {
  art.addEventListener("pointerenter", () => glitch(art));
  if (art !== picture.parentElement) art.querySelector("img").addEventListener("load", () => glitch(art));
}

const sectionObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    sectionObserver.unobserve(target);
    target.classList.replace("pending", "arrived");
    const art = target.matches(".art") ? target : target.querySelector(".art");
    if (art) setTimeout(() => glitch(art), 600);
  }
});
document.querySelectorAll("#about>*, #cases>.label, #cases>h2, .grid>div, figure, #play>*").forEach(block => {
  block.classList.add("pending");
  sectionObserver.observe(block);
});

const cases = document.querySelectorAll(".grid div button");
const caseList = cases[0].parentElement;
function reserveCaseHeight() {
  const headersHeight = Array.from(cases).reduce((sum, button) => sum + button.getBoundingClientRect().height, 0);
  const textHeight = Math.max(...Array.from(cases, button => button.nextElementSibling.querySelector("p").scrollHeight));
  caseList.style.minHeight = Math.ceil(headersHeight + textHeight) + 1 + "px";
}
reserveCaseHeight();
document.fonts.ready.then(reserveCaseHeight);
window.addEventListener("resize", reserveCaseHeight);

const shotImages = shots.map(name => {
  const image = new Image();
  image.src = "media/" + name + ".webp";
  return image;
});
let shotRequest = 0;
async function showShot(index, name) {
  const request = ++shotRequest;
  const next = shotImages[index];
  try {
    await next.decode();
  } catch {
    return;
  }
  if (request !== shotRequest || picture.src === next.src) return;

  const art = picture.parentElement;
  art.querySelector(".shot-previous")?.remove();
  art.querySelector(".slice")?.remove();
  if (motion.matches) {
    const previous = picture.cloneNode();
    previous.className = "shot-previous";
    previous.alt = "";
    art.append(previous);
    const fade = previous.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 650, easing: "ease-in-out", fill: "forwards"
    });
    fade.onfinish = () => previous.remove();
  }
  picture.src = next.src;
  picture.alt = "Дело пациента — " + name;
}

cases.forEach((button, index) => {
  button.onclick = () => {
    const opening = button.getAttribute("aria-expanded") !== "true";
    cases.forEach(item => {
      const active = opening && item === button;
      item.setAttribute("aria-expanded", active);
      item.nextElementSibling.inert = !active;
    });
    if (!opening) return;
    reportGoal(shots[index]);
    showShot(index, button.querySelector("span").firstChild.textContent);
  };
});

const zoom = document.querySelector("dialog");
document.querySelector("figure button").onclick = () => {
  zoom.querySelector("img").replaceWith(picture.cloneNode());
  zoom.showModal();
};
zoom.onclick = () => zoom.close();

