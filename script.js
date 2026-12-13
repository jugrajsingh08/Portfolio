const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const sketchToggle = document.querySelector('.sketch-toggle');
const sketchLabel = document.querySelector('.sketch-label');
const progressBar = document.querySelector('.page-progress span');

function closeNavigation() {
  if (!navToggle || !navLinks) return;
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation');
  navLinks.classList.remove('is-open');
}

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navLinks.classList.toggle('is-open', !isOpen);
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNavigation);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNavigation();
  });
}

// The sketch control toggles a subtle annotated-paper treatment.
if (sketchToggle) {
  sketchToggle.addEventListener('click', () => {
    const sketchOn = document.body.classList.toggle('sketch-mode');
    sketchToggle.setAttribute('aria-pressed', String(sketchOn));
    sketchToggle.setAttribute('aria-label', sketchOn ? 'Turn sketch mode off' : 'Turn sketch mode on');
    if (sketchLabel) sketchLabel.textContent = sketchOn ? 'clean' : 'sketch';
  });
}

// Reading progress indicator.
function updateProgress() {
  if (!progressBar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.width = String(Math.min(100, Math.max(0, ratio * 100))) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

// Highlight the navigation item for the section currently in view.
const sections = document.querySelectorAll('main section[id]');
const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
if ('IntersectionObserver' in window && sections.length && sectionLinks.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        const isCurrent = link.getAttribute('href') === '#' + entry.target.id;
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-28% 0px -62% 0px' });

  sections.forEach((section) => observer.observe(section));
}

// Keep the footer year current.
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());