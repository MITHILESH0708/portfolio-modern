(() => {
  'use strict';
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.motion-control');
  let preference = true;
  try { preference = localStorage.getItem('portfolio-motion') !== 'off'; } catch {}

  function syncMotion() {
    const enabled = preference && !reducedMotion.matches;
    root.classList.toggle('motion-on', enabled);
    root.classList.toggle('motion-off', !enabled);
    motionButton.setAttribute('aria-pressed', String(enabled));
    motionButton.disabled = reducedMotion.matches;
    motionButton.title = reducedMotion.matches
      ? 'Animations are off because your device prefers reduced motion.'
      : 'Turn decorative animations on or off';
    document.querySelector('#motion-state').textContent = enabled ? 'on' : 'off';
    document.dispatchEvent(new CustomEvent('portfolio:motion', {detail: {enabled}}));
  }
  motionButton.addEventListener('click', () => {
    preference = !preference;
    try { localStorage.setItem('portfolio-motion', preference ? 'on' : 'off'); } catch {}
    syncMotion();
  });
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();

  const menuButton = document.querySelector('.menu-button');
  const mobileNav = document.querySelector('#mobile-nav');
  function closeMenu() {
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
  menuButton.addEventListener('click', () => {
    const opening = mobileNav.hidden;
    mobileNav.hidden = !opening;
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
  });
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuButton.focus(); }
  });
  matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  const tabs = [...document.querySelectorAll('[role=tab]')];
  const runButton = document.querySelector('#run-code');
  function showTab(tab, focus = false) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    runButton.textContent = tab.id === 'output-tab' ? 'View code' : 'Show output';
    if (focus) tab.focus();
    document.dispatchEvent(new Event('portfolio:layout'));
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showTab(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      showTab(tabs[next], true);
    });
  });
  runButton.addEventListener('click', () => showTab(tabs.find(tab => tab.getAttribute('aria-selected') === 'false')));

  let statusTimer;
  document.querySelector('#copy-email').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    clearTimeout(statusTimer);
    try {
      await navigator.clipboard.writeText('mithilesh08012007@gmail.com');
      status.textContent = 'Email copied. Say hello whenever you are ready.';
    } catch { status.textContent = 'Copy this address: mithilesh08012007@gmail.com'; }
    statusTimer = setTimeout(() => { status.textContent = ''; }, 7000);
  });
  function updateTime() {
    document.querySelector('#local-time').textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
    }).format(new Date()) + ' IST';
  }
  updateTime();
  setInterval(updateTime, 60000);
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
