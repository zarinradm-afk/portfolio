const progress = document.querySelector('.reading-progress');
const chapters = Array.from(document.querySelectorAll('[data-chapter]'));
const chapterLinks = document.querySelectorAll('nav a[href^="#"]');
let scheduled = false;

function updateChapter() {
  const readingLine = window.innerHeight * 0.35;
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  const atBottom = scrollRange > 0 && window.scrollY >= scrollRange - 2;
  const active = atBottom ? chapters.at(-1) : (
    chapters.reduce((current, chapter) => chapter.getBoundingClientRect().top <= readingLine ? chapter : current, chapters[0])
  );

  document.querySelector('[data-portfolio]').dataset.activeChapter = active.id;

  for (const link of chapterLinks) {
    if (link.hash === '#' + active.id) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  const fraction = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
  progress.style.transform = 'scaleX(' + fraction + ')';
  scheduled = false;
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateChapter);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('load', scheduleUpdate);
scheduleUpdate();
