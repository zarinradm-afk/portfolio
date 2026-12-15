// The hero as a moving night painting after Van Gogh's "Starry Night Over the Rhône" (1888, public
// domain): an impasto sky of short strokes that keeps shimmering, stars with turning rings, a town
// on the horizon whose lights fall into the river as rippling yellow dashes, a pale bank and a boat.
// The pointer stirs the strokes near it. Pauses off screen and in hidden tabs; one still frame when
// the visitor prefers less motion.
(() => {
  const canvas = document.querySelector(".night-sky");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const SKY = ["#0a1f55", "#0e2b6e", "#16388a", "#1d4aa8", "#2a5cc0", "#3f74d0", "#5a86d6", "#214bd1", "#2f6f9a"];
  const WATER = ["#0b2a66", "#103479", "#123a86", "#1a4c9e", "#0f2f6f", "#2b5fae", "#1d6a8a", "#0a2357"];
  const BANK = ["#6f9e9a", "#8fb7a6", "#4d7f87", "#a9c7a8", "#3e6c78", "#c9d8a8", "#5f8f8a"];
  const REFLECT = ["#ffe066", "#ffd23f", "#ffb020", "#fff3b0", "#ffc845", "#f59e2a"];

  let W = 0, H = 0, dpr = 1, strokes = [], groups = [], stars = [], lights = [], town = null, t = 0;
  let running = false, visible = true, last = 0;
  const stir = { x: -1e4, y: -1e4, s: 0 };

  const horizon = x => H * (W < 700 ? 0.5 : 0.52) - (x / W) * H * 0.02;
  const bank = x => H * 1.08 - (x / W) * H * 0.34; // the pale shore rises toward the right
  const region = (x, y) => (y < horizon(x) ? 0 : y < bank(x) ? 1 : 2);

  function seeded(n) { let s = n; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

  function build() {
    const rnd = seeded(11);
    // A phone paints fewer, slightly larger strokes: the same picture for a fraction of the work.
    const count = Math.round(Math.min(6500, (W * H) / (W < 700 ? 260 : 165)));
    strokes = [];
    for (let i = 0; i < count; i++) {
      const x = rnd() * W, y = rnd() * H, r = region(x, y);
      const set = r === 0 ? SKY : r === 1 ? WATER : BANK;
      strokes.push({
        x, y, r,
        c: Math.floor(rnd() * set.length),
        w: rnd() < 0.5 ? 0 : rnd() < 0.7 ? 1 : 2,
        len: 10 + rnd() * 14,
        phase: rnd() * Math.PI * 2,
        tilt: (rnd() - 0.5) * (r === 0 ? 0.7 : r === 1 ? 0.2 : 0.5),
      });
    }
    // Group by colour and width so each group is one path and one stroke call.
    const map = new Map();
    for (const s of strokes) {
      const key = s.r + "-" + s.c + "-" + s.w;
      if (!map.has(key)) map.set(key, { colour: (s.r === 0 ? SKY : s.r === 1 ? WATER : BANK)[s.c], width: [4, 5.5, 7][s.w], list: [] });
      map.get(key).list.push(s);
    }
    groups = Array.from(map.values());

    const small = W < 700;
    stars = (small
      ? [[0.12, 0.12, 0.9], [0.32, 0.07, 0.6], [0.55, 0.15, 0.8], [0.8, 0.1, 0.7], [0.68, 0.3, 0.55], [0.2, 0.34, 0.5], [0.9, 0.38, 0.6]]
      : [[0.08, 0.14, 0.8], [0.2, 0.08, 0.6], [0.31, 0.2, 0.9], [0.42, 0.1, 0.7], [0.5, 0.24, 0.6], [0.6, 0.13, 1], [0.71, 0.2, 0.75], [0.8, 0.09, 0.6], [0.9, 0.18, 0.85], [0.16, 0.36, 0.5], [0.86, 0.4, 0.55], [0.66, 0.42, 0.45]]
    ).map(([x, y, s], i) => ({ x: x * W, y: y * H, s: s * (small ? 0.8 : 1), i }));

    // The town: a ragged dark band of roofs and two spires on the left two thirds of the horizon.
    const rt = seeded(5);
    const roofs = [];
    for (let x = -10; x < W * 0.72; ) {
      const w = 14 + rt() * 34, h = 10 + rt() * 30 * (1 - x / W);
      roofs.push([x, w, h, rt() < 0.08]);
      x += w;
    }
    town = roofs;
    lights = [];
    const lr = seeded(9);
    // Bunched like the painting: many lights along the town on the left, a few far off on the right.
    const spots = small ? [0.05, 0.13, 0.2, 0.31, 0.43, 0.7, 0.88] : [0.03, 0.07, 0.12, 0.155, 0.2, 0.26, 0.31, 0.37, 0.45, 0.62, 0.74, 0.82, 0.93];
    for (const f of spots) {
      const x = W * f + (lr() - 0.5) * 18;
      lights.push({ x, y: horizon(x) - 2 - lr() * 6, size: (0.7 + lr() * 0.6) * (small ? 0.6 : 1), phase: lr() * 6 });
    }
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.25);
    W = Math.max(1, box.width); H = Math.max(1, box.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function angleFor(s) {
    let a;
    if (s.r === 0) a = 0.35 * Math.sin(s.x / 170 + t * 0.18) + 0.3 * Math.cos(s.y / 110 - t * 0.14) + s.tilt;
    else if (s.r === 1) a = 0.07 * Math.sin(s.x / 50 + t * 0.9) + s.tilt;
    else a = -0.45 + s.tilt;
    a += 0.12 * Math.sin(t * 1.6 + s.phase); // the shimmer of wet paint
    if (stir.s > 0.02) {
      const dx = s.x - stir.x, dy = s.y - stir.y, d = Math.hypot(dx, dy);
      const k = stir.s * Math.max(0, 1 - d / 170);
      if (k > 0) a = a * (1 - k) + (Math.atan2(dy, dx) + Math.PI / 2) * k;
    }
    return a;
  }

  function background() {
    const hz = horizon(W / 2);
    let g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, "#081a4a"); g.addColorStop(0.55, "#12358a"); g.addColorStop(1, "#2753b0");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 4);
    g = ctx.createLinearGradient(0, hz, 0, H);
    g.addColorStop(0, "#14409a"); g.addColorStop(1, "#07194a");
    ctx.fillStyle = g; ctx.fillRect(0, hz, W, H - hz);
    ctx.beginPath(); ctx.moveTo(0, bank(0));
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, bank(x));
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    g = ctx.createLinearGradient(W, bank(W), W * 0.6, H);
    g.addColorStop(0, "#7faaa0"); g.addColorStop(1, "#4b7c86");
    ctx.fillStyle = g; ctx.fill();
  }

  function paintStrokes() {
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.9;
    for (const group of groups) {
      ctx.strokeStyle = group.colour; ctx.lineWidth = group.width;
      ctx.beginPath();
      for (const s of group.list) {
        const a = angleFor(s), dx = Math.cos(a) * s.len / 2, dy = Math.sin(a) * s.len / 2;
        ctx.moveTo(s.x - dx, s.y - dy); ctx.lineTo(s.x + dx, s.y + dy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function paintTown() {
    ctx.fillStyle = "#091636";
    ctx.beginPath();
    for (const [x, w, h, spire] of town) {
      const base = horizon(x) + 3;
      ctx.rect(x, base - h, w + 1, h + 3);
      if (spire) { ctx.moveTo(x + w / 2 - 5, base - h); ctx.lineTo(x + w / 2, base - h - 26); ctx.lineTo(x + w / 2 + 5, base - h); }
    }
    ctx.fill();
  }

  function paintLights() {
    for (const L of lights) {
      const flick = 0.85 + 0.15 * Math.sin(t * 3 + L.phase);
      const glow = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, 24 * L.size);
      glow.addColorStop(0, "rgba(255,240,170," + 0.95 * flick + ")"); glow.addColorStop(1, "rgba(255,200,60,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(L.x, L.y, 24 * L.size, 0, Math.PI * 2); ctx.fill();
      // The reflection: a column of short horizontal dashes that ripples and thins with depth.
      const top = horizon(L.x) + 6, bottom = Math.min(bank(L.x) - 6, top + H * 0.38);
      ctx.lineCap = "round";
      let k = 0;
      for (let y = top; y < bottom; y += 6 + ((k * 5) % 5), k++) {
        const depth = (y - top) / (bottom - top);
        const wob = Math.sin(t * 2.2 + y * 0.09 + L.phase) * (3 + depth * 6);
        const half = (13 - depth * 6) * L.size * (0.7 + 0.3 * Math.sin(k * 1.7 + L.phase + t));
        ctx.strokeStyle = REFLECT[(k * 7 + Math.round(L.phase * 3)) % REFLECT.length];
        ctx.globalAlpha = (1 - depth * 0.6) * flick;
        ctx.lineWidth = 5.5 - depth * 2;
        ctx.beginPath(); ctx.moveTo(L.x + wob - half, y); ctx.lineTo(L.x + wob + half, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  function paintStars() {
    for (const s of stars) {
      const tw = 1 + 0.12 * Math.sin(t * 1.4 + s.i * 1.9);
      const r = 8.5 * s.s * tw;
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 4.5);
      g.addColorStop(0, "#fffbe0"); g.addColorStop(0.25, "rgba(255,230,120,.9)"); g.addColorStop(1, "rgba(255,210,80,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, r * 4.5, 0, Math.PI * 2); ctx.fill();
      // Rings of short strokes around each star, turning slowly, as the painting's halos.
      ctx.lineCap = "round";
      for (let ring = 0; ring < 2; ring++) {
        const R = r * (2.3 + ring * 1.3), n = 10 + ring * 6, turn = t * (ring ? -0.25 : 0.35) + s.i;
        ctx.strokeStyle = ring ? (s.i % 3 ? "#ffd23f" : "#c3ff48") : "#fff3b0";
        ctx.globalAlpha = ring ? 0.55 : 0.8;
        ctx.lineWidth = ring ? 2.4 : 2.8;
        ctx.beginPath();
        for (let j = 0; j < n; j++) {
          const a = turn + (j / n) * Math.PI * 2;
          ctx.moveTo(s.x + Math.cos(a) * R, s.y + Math.sin(a) * R);
          ctx.lineTo(s.x + Math.cos(a + 0.22) * R, s.y + Math.sin(a + 0.22) * R);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  function paintBoat() {
    const x = W * (W < 700 ? 0.3 : 0.36), y = Math.min(bank(W * 0.36) - 10, horizon(x) + H * 0.24) + Math.sin(t * 0.8) * 1.5;
    const s = Math.min(1.2, W / 1100 + 0.4);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.7) * 0.02);
    ctx.fillStyle = "#0a1840"; ctx.strokeStyle = "#5fa3b0"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-10, 16, 52, 2); ctx.lineTo(44, -6); ctx.quadraticCurveTo(-8, 4, -54, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-2, -78); ctx.moveTo(-2, -70); ctx.lineTo(30, -8); ctx.stroke();
    ctx.restore();
  }

  function draw() {
    background();
    paintStrokes();
    paintTown();
    paintLights();
    paintStars();
    paintBoat();
  }

  // On a phone the sky moves at 30 frames a second, leaving the rest of each frame to scrolling.
  let skip = false;
  function loop(now) {
    if (!running) return;
    if (W < 700 && (skip = !skip)) { requestAnimationFrame(loop); return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now; t += dt;
    stir.s *= Math.pow(0.3, dt);
    draw();
    requestAnimationFrame(loop);
  }

  function update() {
    const should = visible && !document.hidden && !still.matches;
    if (should && !running) { running = true; last = 0; requestAnimationFrame(loop); }
    if (!should) running = false;
    if (!should) draw();
  }

  canvas.parentElement.addEventListener("pointermove", e => {
    const box = canvas.getBoundingClientRect();
    stir.x = e.clientX - box.left; stir.y = e.clientY - box.top; stir.s = 1;
  }, { passive: true });

  resize();
  draw();
  new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  still.addEventListener("change", update);
  update();
})();
