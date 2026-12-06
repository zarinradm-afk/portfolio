const hero = document.querySelector('.home .hero');
const letters = Array.from(hero.querySelectorAll('.wordmark-row:first-child span'));
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let frame = 0;

function resetHero() {
  cancelAnimationFrame(frame);
  frame = 0;
  hero.style.removeProperty('--pointer-x');
  hero.style.removeProperty('--pointer-y');
  for (const letter of letters) letter.style.removeProperty('--pointer-scale');
}

hero.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !pointerMotion.matches || frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const nearest = Math.min(letters.length - 1, Math.max(0, Math.floor(x * letters.length)));
    hero.style.setProperty('--pointer-x', ((x - .5) * 64) + 'px');
    hero.style.setProperty('--pointer-y', ((y - .5) * 48) + 'px');
    letters.forEach((letter, index) => {
      letter.style.setProperty('--pointer-scale', index === nearest ? '1.085' : '1');
    });
  });
}, { passive: true });

hero.addEventListener('pointerleave', resetHero);
pointerMotion.addEventListener('change', resetHero);
