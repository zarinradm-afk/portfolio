// Smooth scrolling and horizontal scenes, without a library.
// 1. Mouse-wheel scrolling glides: the wheel sets a target and the page eases toward it. Touch,
//    trackpad momentum on the keyboard, scrollbars and anything inside a scrollable field keep
//    their native behaviour.
// 2. [data-wheel] sections pin to the screen while scrolling turns a wheel of cards over a dome.
// Both stay off for visitors who prefer less motion.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;

  /* ---------- Wheel scenes ---------- */
  // [data-wheel] sections pin to the screen; scrolling turns a wheel whose items ride a dome's rim,
  // rising in from one side, crossing the top and leaving by the other. The caption of the item at
  // the top is shown.
  const scenes = Array.from(document.querySelectorAll("[data-wheel]")).map(el => ({
    el,
    pin: el.querySelector(".wheel-pin"),
    dome: el.querySelector(".wheel-dome"),
    items: Array.from(el.querySelectorAll(".wheel-item")),
    captions: Array.from(el.querySelectorAll(".wheel-caption")),
    // "under": the scene shows the lower half of the disc and its items hang from the bottom rim,
    // moving the other way, as the underside of a turning wheel does.
    under: el.dataset.wheel === "under",
    active: -1,
  }));

  function layoutScenes() {
    for (const scene of scenes) {
      if (still.matches) {
        scene.el.removeAttribute("data-wheel-on");
        scene.el.style.removeProperty("--wheel-height");
        for (const item of scene.items) item.style.removeProperty("transform");
        continue;
      }
      scene.el.setAttribute("data-wheel-on", "");
      // Each step of the wheel takes most of a screen of scrolling, so the scene lingers.
      scene.el.style.setProperty("--wheel-height", "calc(100svh + " + (scene.items.length - 1) * 120 + "svh)");
      scene.active = -1;
    }
    updateScenes();
  }

  function updateScenes() {
    if (still.matches) return;
    for (const scene of scenes) {
      const box = scene.el.getBoundingClientRect();
      if (box.bottom < -innerHeight || box.top > innerHeight * 2) continue;
      const range = box.height - innerHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, -box.top / range)) : 0;
      const n = scene.items.length;
      const position = progress * (n - 1);
      const pin = scene.pin.getBoundingClientRect(), dome = scene.dome.getBoundingClientRect();
      const cx = dome.left - pin.left + dome.width / 2, cy = dome.top - pin.top + dome.height / 2;
      const radius = dome.width / 2;
      const step = innerWidth < 720 ? 0.72 : 0.6; // radians between items
      const mirror = getComputedStyle(scene.el).direction === "rtl" ? -1 : 1;
      scene.items.forEach((item, index) => {
        const angle = (index - position) * step;
        const lift = item.offsetHeight * 0.28;
        const side = scene.under ? -1 : 1;
        const x = cx + side * mirror * Math.sin(angle) * (radius + lift) - item.offsetWidth / 2;
        const y = cy - side * Math.cos(angle) * (radius + lift) - item.offsetHeight / 2;
        const near = Math.min(1, Math.abs(index - position));
        item.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + (mirror * angle * 0.85).toFixed(3) + "rad) scale(" + (1 - near * 0.16).toFixed(3) + ")";
        item.style.opacity = Math.abs(index - position) > 2.2 ? "0" : "1";
        item.style.zIndex = String(10 - Math.round(Math.abs(index - position) * 2));
      });
      scene.el.style.setProperty("--wheel-progress", progress.toFixed(4));
      const active = Math.round(position);
      if (active !== scene.active) {
        scene.active = active;
        scene.captions.forEach((caption, index) => caption.toggleAttribute("data-active", index === active));
        scene.items.forEach((item, index) => item.toggleAttribute("data-active", index === active));
      }
    }
  }

  /* ---------- Smooth wheel ---------- */
  let target = scrollY, current = scrollY, gliding = false;

  function scrollableParent(node) {
    for (let el = node; el && el !== document.body; el = el.parentElement) {
      if (!(el instanceof HTMLElement)) continue;
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) return el;
      if (el.matches("textarea, select, [data-native-scroll]")) return el;
    }
    return null;
  }

  function glide() {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.5) { current = target; gliding = false; }
    scrollTo(0, current);
    if (gliding) requestAnimationFrame(glide);
  }

  addEventListener("wheel", event => {
    if (still.matches || event.ctrlKey || event.defaultPrevented || scrollableParent(event.target)) return;
    // Horizontal wheel or a precise trackpad (pixel deltas, small steps) keeps its own feel.
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.deltaMode === 0 && Math.abs(event.deltaY) < 50) return;
    event.preventDefault();
    if (!gliding) { current = scrollY; target = scrollY; }
    const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaMode === 2 ? event.deltaY * innerHeight : event.deltaY;
    target = Math.max(0, Math.min(root.scrollHeight - innerHeight, target + delta));
    if (!gliding) { gliding = true; root.style.scrollBehavior = "auto"; requestAnimationFrame(glide); }
  }, { passive: false });

  // Anything else that moves the page (keys, scrollbar, anchors) resets the glide to where we are.
  addEventListener("scroll", () => {
    if (!gliding) { current = target = scrollY; root.style.removeProperty("scroll-behavior"); }
    updateScenes();
  }, { passive: true });
  addEventListener("keydown", () => { gliding = false; }, { passive: true });

  addEventListener("resize", layoutScenes);
  addEventListener("load", layoutScenes);
  still.addEventListener("change", layoutScenes);
  if (document.fonts) document.fonts.ready.then(layoutScenes);
  layoutScenes();
})();
