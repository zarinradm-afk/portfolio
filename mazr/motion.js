// Smooth scrolling and sideways scenes, without a library.
// 1. Mouse-wheel scrolling glides: the wheel sets a target and the page eases toward it. Touch,
//    trackpads, keys, scrollbars and anything inside a scrollable field keep their native feel.
// 2. [data-hscene] sections: on a wide screen the section pins and scrolling slides its cards
//    sideways; on a phone the cards are a native swipe row that snaps card by card.
// Both stay off for visitors who prefer less motion.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 900px) and (min-height: 560px)");
  const root = document.documentElement;

  /* ---------- Sideways scenes ---------- */
  const scenes = Array.from(document.querySelectorAll("[data-hscene]")).map(el => ({
    el,
    track: el.querySelector(".hscene-track"),
    cards: Array.from(el.querySelectorAll(".hscene-card")),
    count: el.querySelector("[data-hscene-index]"),
    pinned: false, top: 0, range: 0, distance: 0, rtl: false, active: -1,
  }));

  function show(scene, index) {
    if (index === scene.active) return;
    scene.active = index;
    scene.cards.forEach((card, i) => card.toggleAttribute("data-active", i === index));
    if (scene.count) scene.count.textContent = String(index + 1).padStart(2, "0");
  }

  // Everything that needs layout is read here, on load and resize only; scrolling reads scrollY.
  function measure() {
    for (const scene of scenes) {
      scene.pinned = wide.matches && !still.matches;
      scene.el.toggleAttribute("data-hscene-on", scene.pinned);
      scene.track.style.transform = "";
      scene.el.style.removeProperty("block-size");
      scene.rtl = getComputedStyle(scene.el).direction === "rtl";
      if (!scene.pinned) continue;
      scene.distance = Math.max(0, scene.track.scrollWidth - scene.track.clientWidth);
      // One pixel of scrolling moves the cards one pixel, plus a little hold at each end.
      const hold = innerHeight * 0.25;
      scene.el.style.blockSize = Math.round(innerHeight + scene.distance + hold * 2) + "px";
      scene.hold = hold;
      scene.top = scene.el.getBoundingClientRect().top + scrollY;
      scene.range = scene.distance + hold * 2;
    }
    update();
  }

  function update() {
    const y = scrollY;
    for (const scene of scenes) {
      if (!scene.pinned) continue;
      const into = y - scene.top;
      if (into < -innerHeight || into > scene.range + innerHeight) continue;
      const moved = Math.min(scene.distance, Math.max(0, into - scene.hold));
      const progress = scene.distance ? moved / scene.distance : 0;
      scene.track.style.transform = "translate3d(" + (scene.rtl ? moved : -moved).toFixed(1) + "px,0,0)";
      scene.el.style.setProperty("--p", progress.toFixed(4));
      show(scene, Math.round(progress * (scene.cards.length - 1)));
    }
  }

  // On a phone the row scrolls itself; the counter follows the card nearest the middle.
  for (const scene of scenes) {
    let queued = false;
    scene.track.addEventListener("scroll", () => {
      if (scene.pinned || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const step = scene.cards[1] ? Math.abs(scene.cards[1].offsetLeft - scene.cards[0].offsetLeft) : 1;
        const index = Math.round(Math.abs(scene.track.scrollLeft) / step);
        show(scene, Math.min(scene.cards.length - 1, index));
        scene.el.style.setProperty("--p", (index / Math.max(1, scene.cards.length - 1)).toFixed(4));
      });
    }, { passive: true });
    show(scene, 0);
  }

  /* ---------- Smooth wheel ---------- */
  let target = scrollY, current = scrollY, gliding = false, last = 0;

  function scrollableParent(node) {
    for (let el = node; el && el !== document.body; el = el.parentElement) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.matches("textarea, select, [data-native-scroll]")) return el;
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) return el;
    }
    return null;
  }

  // Eases by elapsed time, not by frame, so a slow frame never makes the page jump or stall.
  function glide(now) {
    const dt = Math.min(64, now - (last || now));
    last = now;
    current += (target - current) * (1 - Math.exp(-dt / 95));
    if (Math.abs(target - current) < 0.5) { current = target; gliding = false; }
    scrollTo(0, current);
    if (gliding) requestAnimationFrame(glide);
    else root.style.removeProperty("scroll-behavior");
  }

  function stop() { gliding = false; current = target = scrollY; }

  addEventListener("wheel", event => {
    if (still.matches || event.ctrlKey || event.defaultPrevented || scrollableParent(event.target)) return;
    // Horizontal wheel or a precise trackpad (pixel deltas, small steps) keeps its own feel.
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.deltaMode === 0 && Math.abs(event.deltaY) < 50) { if (gliding) stop(); return; }
    event.preventDefault();
    if (!gliding) { current = target = scrollY; }
    const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaMode === 2 ? event.deltaY * innerHeight : event.deltaY;
    target = Math.max(0, Math.min(root.scrollHeight - innerHeight, target + delta));
    if (!gliding) { gliding = true; last = 0; root.style.scrollBehavior = "auto"; requestAnimationFrame(glide); }
  }, { passive: false });

  // Anything else that moves the page (keys, scrollbar, touch, anchors) takes over from the glide.
  addEventListener("keydown", stop, { passive: true });
  addEventListener("pointerdown", stop, { passive: true });
  addEventListener("touchstart", stop, { passive: true });

  let queued = false;
  addEventListener("scroll", () => {
    if (!gliding) current = target = scrollY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }, { passive: true });

  // A phone's address bar showing or hiding changes only the height: nothing to measure again.
  let width = innerWidth, timer = 0;
  addEventListener("resize", () => {
    if (innerWidth === width && !wide.matches) return;
    width = innerWidth;
    clearTimeout(timer);
    timer = setTimeout(measure, 120);
  });
  addEventListener("load", measure);
  wide.addEventListener("change", measure);
  still.addEventListener("change", measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
})();
