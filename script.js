const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const progressBar = document.querySelector('.reading-progress span');
const scrollContainer = document.querySelector('.portfolio-scroll');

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

  navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNavigation));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNavigation();
  });
}

function updateProgress() {
  if (!progressBar) return;
  const viewport = scrollContainer || document.documentElement;
  const scrollable = viewport.scrollHeight - (scrollContainer ? scrollContainer.clientHeight : window.innerHeight);
  const offset = scrollContainer ? scrollContainer.scrollTop : window.scrollY;
  const ratio = scrollable > 0 ? offset / scrollable : 0;
  progressBar.style.width = String(Math.min(100, Math.max(0, ratio * 100))) + '%';
}
if (scrollContainer) scrollContainer.addEventListener('scroll', updateProgress, { passive: true });
else window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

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
  }, { root: scrollContainer || null, rootMargin: '-25% 0px -65% 0px' });
  sections.forEach((section) => observer.observe(section));
}

function formatActivityDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function intensityLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function renderLeetCodeHeatmap(profile) {
  const grid = document.getElementById('leetcode-grid');
  const months = document.getElementById('leetcode-months');
  const status = document.getElementById('leetcode-status');
  const totalLabel = document.getElementById('heatmap-total');
  if (!grid || !months || !status || !profile?.submissionCalendar) return;

  const calendar = profile.submissionCalendar;
  const entries = Object.entries(calendar)
    .map(([timestamp, count]) => [Number(timestamp), Number(count)])
    .filter(([timestamp, count]) => Number.isFinite(timestamp) && Number.isFinite(count))
    .sort((a, b) => a[0] - b[0]);

  if (!entries.length) {
    status.textContent = 'No public submission history was returned by LeetCode.';
    return;
  }

  const activity = new Map(entries.map(([timestamp, count]) => [timestamp, count]));
  const lastDate = profile.asOfDate
    ? new Date(profile.asOfDate + 'T00:00:00Z')
    : new Date(entries[entries.length - 1][0] * 1000);
  const firstDate = new Date(lastDate);
  firstDate.setUTCDate(firstDate.getUTCDate() - 364);
  const dayMs = 24 * 60 * 60 * 1000;
  const firstWeek = new Date(firstDate);
  firstWeek.setUTCDate(firstWeek.getUTCDate() - ((firstWeek.getUTCDay() + 6) % 7));
  const lastWeek = new Date(lastDate);
  lastWeek.setUTCDate(lastWeek.getUTCDate() + (6 - ((lastWeek.getUTCDay() + 6) % 7)));

  const weeks = [];
  for (let cursor = new Date(firstWeek); cursor <= lastWeek; cursor = new Date(cursor.getTime() + 7 * dayMs)) {
    const days = [];
    for (let offset = 0; offset < 7; offset += 1) {
      const date = new Date(cursor.getTime() + offset * dayMs);
      const timestamp = Math.floor(date.getTime() / 1000);
      const isInsideRange = date >= firstDate && date <= lastDate;
      const count = isInsideRange ? (activity.get(timestamp) ?? 0) : null;
      days.push({ date, count, isInsideRange });
    }
    weeks.push(days);
  }

  months.style.gridTemplateColumns = 'repeat(' + weeks.length + ', 13px)';
  months.innerHTML = weeks.map((week, index) => {
    const firstOfMonth = week.find((day) => day.date.getUTCDate() === 1);
    const labelDate = firstOfMonth?.date ?? (index === 0 ? firstDate : null);
    const label = labelDate ? new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(labelDate) : '';
    return '<span>' + label + '</span>';
  }).join('');

  grid.style.gridTemplateColumns = 'repeat(' + weeks.length + ', 13px)';
  grid.innerHTML = weeks.map((week) => {
    const cells = week.map(({ date, count, isInsideRange }) => {
      if (!isInsideRange) return '<span class="heatmap-day is-outside" aria-hidden="true"></span>';
      const level = intensityLevel(count);
      const dateText = formatActivityDate(date);
      const label = count === 1 ? '1 submission' : count + ' submissions';
      return '<span class="heatmap-day" role="gridcell" tabindex="0" data-level="' + level +
        '" title="' + dateText + ': ' + label +
        '" aria-label="' + dateText + ': ' + label + '"></span>';
    }).join('');
    return '<div class="heatmap-week" role="row">' + cells + '</div>';
  }).join('');

  const totalSubmissions = entries.reduce((total, [, count]) => total + count, 0);
  totalLabel.textContent = totalSubmissions.toLocaleString('en-IN') + ' submissions recorded in this calendar';
  const updatedAt = profile.updatedAt
    ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(profile.updatedAt))
    : 'latest saved snapshot';
  status.textContent = 'Source: public LeetCode profile calendar · snapshot updated ' + updatedAt + '. Hover or focus a square to see the daily count.';
}

async function loadLeetCodeHistory() {
  const status = document.getElementById('leetcode-status');
  const source = document.getElementById('leetcode-source');
  try {
    const response = await fetch('leetcode-calendar.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Could not load the saved LeetCode calendar.');
    const profile = await response.json();

    const totalSubmissions = Object.values(profile.submissionCalendar ?? {}).reduce(
      (total, count) => total + Number(count || 0),
      0,
    );
    const values = {
      solved: profile.stats?.solved,
      submissions: totalSubmissions,
      activeDays: profile.stats?.totalActiveDays,
      maxStreak: profile.stats?.maxStreak,
    };
    Object.entries(values).forEach(([key, value]) => {
      const target = document.querySelector('[data-stat="' + key + '"]');
      if (target && Number.isFinite(Number(value))) target.textContent = Number(value).toLocaleString('en-IN');
    });

    renderLeetCodeHeatmap(profile);
    if (source) source.textContent = 'LEETCODE PUBLIC PROFILE · SNAPSHOT';
  } catch (error) {
    if (source) source.textContent = 'PROFILE SNAPSHOT UNAVAILABLE';
    if (status) status.textContent = 'The saved LeetCode activity snapshot could not be loaded. Open the public profile to view the latest history.';
    const grid = document.getElementById('leetcode-grid');
    if (grid) grid.innerHTML = '<p class="heatmap-error">Submission history is temporarily unavailable.</p>';
  }
}

loadLeetCodeHistory();

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
