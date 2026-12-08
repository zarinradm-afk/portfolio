const hero = document.querySelector('.home .hero');
const letters = Array.from(hero.querySelectorAll('.wordmark-row:first-child > span'));
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let frame = 0;
let pointer = null;

function resetHero() {
  cancelAnimationFrame(frame);
  frame = 0;
  pointer = null;
  hero.style.removeProperty('--pointer-x');
  hero.style.removeProperty('--pointer-y');
  hero.style.removeProperty('--hero-light-x');
  hero.style.removeProperty('--hero-light-y');
  for (const letter of letters) {
    for (const property of ['--letter-x', '--letter-y', '--letter-tilt', '--letter-scale', '--letter-highlight']) {
      letter.style.removeProperty(property);
    }
  }
}

function updatePointer() {
  frame = 0;
  if (!pointer) return;
  const bounds = hero.getBoundingClientRect();
  const x = (pointer.clientX - bounds.left) / bounds.width;
  const centers = letters.map(letter => {
    const box = letter.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  const y = (pointer.clientY - bounds.top) / bounds.height;
  hero.style.setProperty('--pointer-x', ((x - .5) * 112) + 'px');
  hero.style.setProperty('--pointer-y', ((y - .5) * 68) + 'px');
  hero.style.setProperty('--hero-light-x', (x * 100) + '%');
  hero.style.setProperty('--hero-light-y', (y * 100) + '%');

  letters.forEach((letter, index) => {
    const center = centers[index];
    const dx = pointer.clientX - center.x;
    const dy = pointer.clientY - center.y;
    const radius = Math.min(bounds.width * .22, 320);
    const influence = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
    letter.style.setProperty('--letter-x', (dx * .21 * influence) + 'px');
    letter.style.setProperty('--letter-y', (dy * .16 * influence) + 'px');
    letter.style.setProperty('--letter-tilt', (dx * .11 * influence) + 'deg');
    letter.style.setProperty('--letter-scale', String(1 + .22 * influence));
    letter.style.setProperty('--letter-highlight', (influence * 100) + '%');
  });
}

hero.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !pointerMotion.matches) return;
  pointer = event;
  if (!frame) frame = requestAnimationFrame(updatePointer);
}, { passive: true });

hero.addEventListener('pointerleave', resetHero);
pointerMotion.addEventListener('change', resetHero);
