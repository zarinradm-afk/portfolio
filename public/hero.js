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
    for (const property of ['--letter-x', '--letter-y', '--letter-tilt', '--letter-scale', '--letter-image-x', '--letter-image-y']) {
      letter.style.removeProperty(property);
    }
  }
}

function updatePointer() {
  frame = 0;
  if (!pointer) return;
  const bounds = hero.getBoundingClientRect();
  const x = (pointer.clientX - bounds.left) / bounds.width;
  const y = (pointer.clientY - bounds.top) / bounds.height;
  hero.style.setProperty('--pointer-x', ((x - .5) * 112) + 'px');
  hero.style.setProperty('--pointer-y', ((y - .5) * 68) + 'px');
  hero.style.setProperty('--hero-light-x', (x * 100) + '%');
  hero.style.setProperty('--hero-light-y', (y * 100) + '%');

  letters.forEach((letter, index) => {
    const center = (index + .5) / letters.length;
    const distance = x - center;
    const influence = Math.max(0, 1 - Math.abs(distance) * 3);
    letter.style.setProperty('--letter-x', (distance * 80 * influence) + 'px');
    letter.style.setProperty('--letter-y', ((y - .5) * 44 * influence) + 'px');
    letter.style.setProperty('--letter-tilt', (distance * 32 * influence) + 'deg');
    letter.style.setProperty('--letter-scale', String(1 + .16 * influence));
    letter.style.setProperty('--letter-image-x', (distance * 30) + '%');
    letter.style.setProperty('--letter-image-y', ((y - .5) * 45) + '%');
  });
}

hero.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !pointerMotion.matches) return;
  pointer = event;
  if (!frame) frame = requestAnimationFrame(updatePointer);
}, { passive: true });

hero.addEventListener('pointerleave', resetHero);
pointerMotion.addEventListener('change', resetHero);
