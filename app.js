const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('.motion-control');
let motion = !reduceMotion.matches;
try { const preference = localStorage.getItem('portfolio-motion'); if (preference !== null) motion = preference === 'on' && !reduceMotion.matches; } catch {}
function setMotion(enabled) {
  motion = enabled && !reduceMotion.matches;
  root.classList.toggle('motion-off', !motion);
  root.classList.toggle('js-motion', motion);
  motionButton.setAttribute('aria-pressed', String(motion));
  document.querySelector('#motion-state').textContent = motion ? 'on' : 'off';
}
setMotion(motion);
motionButton.addEventListener('click', () => {
  setMotion(!motion);
  try { localStorage.setItem('portfolio-motion', motion ? 'on' : 'off'); } catch {}
});
reduceMotion.addEventListener('change', () => setMotion(!reduceMotion.matches));
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); } });
  }, {threshold: 0.08});
  document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
} else document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));

const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu() { mobileNav.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open navigation'); }
menuButton.addEventListener('click', () => { const opening = mobileNav.hidden; mobileNav.hidden = !opening; menuButton.setAttribute('aria-expanded', String(opening)); menuButton.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation'); });
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuButton.focus(); } });
window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const tabs = [...document.querySelectorAll('[role=tab]')];
function showTab(tab, focus = false) {
  tabs.forEach(item => { const selected = item === tab; item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1; document.getElementById(item.getAttribute('aria-controls')).hidden = !selected; });
  document.querySelector('#run-code').innerHTML = tab.id === 'output-tab' ? 'View code <span aria-hidden="true">{ }</span>' : 'Show output <span aria-hidden="true">▶</span>';
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showTab(tab));
  tab.addEventListener('keydown', event => {
    if (['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; showTab(tabs[next], true); }
  });
});
document.querySelector('#run-code').addEventListener('click', () => showTab(tabs.find(tab => tab.getAttribute('aria-selected') === 'false')));
const codeWindow = document.querySelector('#code-window');
codeWindow.addEventListener('pointermove', event => {
  if (!motion || event.pointerType !== 'mouse') return;
  const bounds = codeWindow.getBoundingClientRect();
  codeWindow.style.setProperty('--tilt-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 5}deg`);
  codeWindow.style.setProperty('--tilt-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * -5}deg`);
});
codeWindow.addEventListener('pointerleave', () => { codeWindow.style.setProperty('--tilt-x','0deg'); codeWindow.style.setProperty('--tilt-y','0deg'); });

const copyButton = document.querySelector('#copy-email');
let statusTimer;
copyButton.addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  clearTimeout(statusTimer);
  try { await navigator.clipboard.writeText('mithilesh08012007@gmail.com'); status.textContent = 'Email copied. Say hello whenever you’re ready.'; }
  catch { status.textContent = 'Copy this address: mithilesh08012007@gmail.com'; }
  statusTimer = setTimeout(() => { status.textContent = ''; }, 7000);
});

const progress = document.querySelector('.scroll-progress');
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.desktop-nav a')];
let scrollQueued = false;
function updateScroll() {
  const available = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${available > 0 ? window.scrollY / available : 0})`;
  let active = '';
  sections.forEach(section => { if (section.getBoundingClientRect().top <= 180) active = section.id; });
  navLinks.forEach(link => { if (link.hash === `#${active}`) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
  scrollQueued = false;
}
window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); } }, {passive:true});
window.addEventListener('resize', updateScroll);
updateScroll();
function updateTime() { document.querySelector('#local-time').textContent = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()) + ' IST'; }
updateTime();
setInterval(updateTime, 60000);
document.querySelector('#year').textContent = new Date().getFullYear();
