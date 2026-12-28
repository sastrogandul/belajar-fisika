const englishUI = document.documentElement.lang === 'en';
const $ = (id) => document.getElementById(id);
const menu = $('menu-toggle'), outline = $('outline-toggle');
const dropdowns = [...document.querySelectorAll('.top-dropdown')];
function closeDropdowns() { dropdowns.forEach(item => { item.open = false; }); }
function toggle(button, panel, open = button.getAttribute('aria-expanded') !== 'true') {
  button.setAttribute('aria-expanded', String(open)); panel.hidden = !open;
}
function sidebar(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('sidebar').classList.toggle('open', open); $('backdrop').hidden = !open;
}
menu.addEventListener('click', () => sidebar(menu.getAttribute('aria-expanded') !== 'true'));
outline.addEventListener('click', () => toggle(outline, $('mobile-outline')));
dropdowns.forEach(item => item.querySelector('summary').addEventListener('click', () => {
  dropdowns.forEach(other => { if (other !== item) other.open = false; });
}));
$('backdrop').addEventListener('click', () => sidebar(false));
document.addEventListener('click', e => {
  if (!e.target.closest('.dropdown')) closeDropdowns();
  if (!e.target.closest('.mobile-bar')) toggle(outline, $('mobile-outline'), false);
  if (e.target.closest('a[href^="#"]')) { sidebar(false); closeDropdowns(); toggle(outline, $('mobile-outline'), false); }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const active = dropdowns.find(item => item.open);
  if (active) active.querySelector('summary').focus();
  else if (outline.getAttribute('aria-expanded') === 'true') outline.focus();
  else if (menu.getAttribute('aria-expanded') === 'true') menu.focus();
  closeDropdowns(); toggle(outline, $('mobile-outline'), false); sidebar(false);
});
const theme = $('theme-toggle');
function setTheme(dark) { document.documentElement.classList.toggle('dark', dark); theme.setAttribute('aria-checked', String(dark)); theme.firstElementChild.textContent = dark ? '☾' : '☼'; }
if (document.body.classList.contains('prodi')) {
  document.documentElement.classList.remove('dark');
  theme?.remove();
} else if (theme) {
try { setTheme(localStorage.getItem('vue-local-theme') === 'dark'); } catch {}
theme.addEventListener('click', () => { const dark = !document.documentElement.classList.contains('dark'); setTheme(dark); try { localStorage.setItem('vue-local-theme', dark ? 'dark' : 'light'); } catch {} });
}
const sections = [...document.querySelectorAll('main section h2')];
function updateOutline() {
  if (!sections.length) return;
  let active = sections[0].id;
  for (const s of sections) if (s.getBoundingClientRect().top <= 160) active = s.id;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) active = sections.at(-1).id;
  document.querySelectorAll('.outline a').forEach(a => {
    const current = a.hash === '#' + active; a.classList.toggle('active', current);
    if (current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', updateOutline, {passive:true});
addEventListener('resize', () => { if (innerWidth >= 960) { sidebar(false); toggle(outline, $('mobile-outline'), false); } });
updateOutline();
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    let count = 0;
    document.querySelectorAll('.course-card').forEach(card => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
      if (!card.hidden) count++;
    });
    $('course-count').textContent = `${count} ${englishUI ? "courses" : "mata kuliah"}`;
    updateOutline();
  });
});

// Semester data follows the source curriculum. No placeholder detail links.
document.querySelectorAll('[data-semester-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const value = button.dataset.semesterFilter;
    document.querySelectorAll('[data-semester-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    document.querySelectorAll('.semester-course').forEach(card => {
      card.hidden = value !== 'all' && !card.dataset.semester.split(' ').includes(value);
      if (!card.hidden) count++;
    });
    $('semester-count').textContent = `${count} ${englishUI ? "courses" : "mata kuliah"}`;
    updateOutline();
  });
});

// Home slideshow: manual controls, pausing, and reduced-motion support.
const hero = document.querySelector('.home-slideshow');
if (hero) {
  const slides = [...hero.querySelectorAll('.hero-slide')];
  const dots = [...hero.querySelectorAll('[data-hero-slide]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = hero.querySelector('.hero-slides');
  const pause = $('hero-pause');
  let current = 0, paused = motion.matches, hovered = false, focused = false, timer;
  function renderSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.setAttribute('aria-hidden', String(i !== current)); slide.inert = i !== current; });
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    hero.querySelector('.hero-counter').textContent = `${String(current + 1).padStart(2, '0')} / 03`;
  }
  function schedule() {
    clearTimeout(timer);
    const playing = !paused && !hovered && !focused && !document.hidden;
    panel.setAttribute('aria-live', playing ? 'off' : 'polite');
    pause.textContent = paused ? (englishUI ? 'Play' : 'Putar') : (englishUI ? 'Pause' : 'Jeda');
    pause.setAttribute('aria-label', paused ? (englishUI ? 'Play slideshow' : 'Putar slideshow') : (englishUI ? 'Pause slideshow' : 'Jeda slideshow'));
    if (playing) timer = setTimeout(() => { renderSlide(current + 1); schedule(); }, 7000);
  }
  function manual(index) { paused = true; schedule(); renderSlide(index); }
  dots.forEach((dot, i) => dot.addEventListener('click', () => manual(i)));
  $('hero-prev').addEventListener('click', () => manual(current - 1));
  $('hero-next').addEventListener('click', () => manual(current + 1));
  pause.addEventListener('click', () => { paused = !paused; schedule(); });
  hero.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  hero.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  hero.addEventListener('focusin', () => { focused = true; schedule(); });
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) { focused = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { if (motion.matches) paused = true; schedule(); });
  schedule();
}
