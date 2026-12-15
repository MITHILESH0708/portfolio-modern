(() => {
  'use strict';
  const root = document.documentElement;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const all = selector => [...document.querySelectorAll(selector)];
  const one = selector => document.querySelector(selector);
  const hero = one('#home');
  const work = one('#work');
  const stage = one('.work-stage');
  const track = one('.project-grid');
  const viewport = one('.project-viewport');
  const projects = all('.project-card');
  const rows = all('.skill-row');
  const sections = all('main section[id]');
  const navLinks = all('.desktop-nav a');
  const wide = matchMedia('(min-width: 901px) and (min-height: 700px)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let enabled = root.classList.contains('motion-on');
  let layout = {};
  let rail = null;
  let frameId = 0;
  let measureId = 0;
  let currentY = scrollY;
  let currentSkill = -1;
  let focusAnimation;
  let revealObserver;

  // Offset geometry is independent of decorative transforms and sticky positioning.
  function pageTop(element) {
    let y = 0;
    for (let node = element; node; node = node.offsetParent) y += node.offsetTop;
    return y;
  }
  function geometry(element) { return {element, top: pageTop(element), height: element.offsetHeight}; }
  function set(element, name, value) { element.style.setProperty(name, value); }
  function jumpTo(y) {
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    root.style.scrollBehavior = previous;
    currentY = window.scrollY;
    queueFrame();
  }

  function splitHeadings() {
    all('h2').forEach(heading => {
      heading.setAttribute('aria-label', heading.innerText.trim().replace(/\s+/g, ' '));
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) if (walker.currentNode.textContent.trim()) nodes.push(walker.currentNode);
      let index = 0;
      nodes.forEach(node => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(word => {
          if (!word.trim()) { fragment.append(document.createTextNode(word)); return; }
          const mask = document.createElement('span');
          const inner = document.createElement('span');
          mask.className = 'word-mask';
          mask.setAttribute('aria-hidden', 'true');
          inner.className = 'motion-word';
          inner.textContent = word;
          set(inner, '--word-index', index++);
          mask.append(inner);
          fragment.append(mask);
        });
        node.replaceWith(fragment);
      });
    });
    const lettering = one('.hero-lettering');
    const text = lettering.textContent;
    lettering.textContent = '';
    [...text].forEach((character, index) => {
      const glyph = document.createElement('span');
      const inner = document.createElement('span');
      glyph.className = 'hero-glyph';
      inner.className = 'hero-glyph-inner';
      inner.textContent = character;
      set(glyph, '--glyph-index', index);
      glyph.append(inner);
      lettering.append(glyph);
    });
  }

  function prepareReadingCopy() {
    all('.about-copy p').forEach(paragraph => {
      const text = paragraph.textContent.trim();
      const accessible = document.createElement('span');
      accessible.className = 'sr-only';
      accessible.textContent = text;
      const visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      let index = 0;
      text.split(/(\s+)/).forEach(word => {
        if (!word.trim()) { visual.append(document.createTextNode(word)); return; }
        const span = document.createElement('span');
        span.className = 'read-word';
        span.textContent = word;
        set(span, '--read-index', index++);
        visual.append(span);
      });
      paragraph.classList.add('scroll-copy');
      set(paragraph, '--word-count', index);
      paragraph.replaceChildren(accessible, visual);
    });
    one('.about-values').classList.add('reveal');
    all('.about-values span').forEach((tag, index) => set(tag, '--tag-index', index));
    projects.forEach((card, index) => set(card, '--reveal-delay', `${index * 100}ms`));
  }

  function observeReveals() {
    const elements = all('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach(element => element.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, {threshold: 0.08});
    elements.forEach(element => revealObserver.observe(element));
  }

  function measure() {
    measureId = 0;
    rail = null;
    work.classList.remove('work-is-pinned');
    set(track, '--rail-x', '0px');
    const height = innerHeight;
    const headerHeight = one('.site-header').offsetHeight;
    if (enabled && wide.matches) {
      work.classList.add('work-is-pinned');
      const stageTop = headerHeight + 16;
      set(work, '--stage-top', `${stageTop}px`);
      const viewportStyle = getComputedStyle(viewport);
      const contentWidth = viewport.clientWidth - parseFloat(viewportStyle.paddingLeft) - parseFloat(viewportStyle.paddingRight);
      const distance = Math.max(0, track.scrollWidth - contentWidth);
      const stageHeight = stage.offsetHeight;
      if (distance > 1 && stageHeight <= height - stageTop + 8) {
        const scrollDistance = Math.max(distance * 1.15, height * 0.8);
        const padding = parseFloat(getComputedStyle(work).paddingTop);
        set(work, '--work-height', `${padding + stageHeight + scrollDistance}px`);
        rail = {start: pageTop(work) + padding - stageTop, distance, scrollDistance};
      } else work.classList.remove('work-is-pinned');
    }
    layout = {
      height, headerHeight,
      maxScroll: Math.max(1, document.documentElement.scrollHeight - height),
      hero: geometry(hero), band: geometry(one('.kinetic-band')),
      about: geometry(one('#about')), copy: all('.scroll-copy').map(geometry),
      rows: rows.map(geometry), journey: geometry(one('.education-list')),
      contact: geometry(one('#contact')), sections: sections.map(geometry)
    };
    currentY = scrollY;
    queueFrame();
  }
  function queueMeasure() { if (!measureId) measureId = requestAnimationFrame(measure); }
  function queueFrame() { if (!frameId && !document.hidden) frameId = requestAnimationFrame(render); }

  function showSkill(index) {
    if (currentSkill === index) return;
    currentSkill = index;
    rows.forEach((row, rowIndex) => row.classList.toggle('is-current', rowIndex === index));
    one('.skill-visual').dataset.skill = String(index);
    const title = one('#skill-focus-name');
    title.textContent = rows[index].querySelector('h3').textContent;
    one('#skill-glyph').textContent = ['{ }', '</>', 'SQL', 'DEV'][index];
    const tags = [...rows[index].querySelectorAll('.skill-tags span')];
    all('.orb-chip').forEach((chip, chipIndex) => {
      chip.hidden = !tags[chipIndex];
      chip.textContent = tags[chipIndex]?.textContent || '';
    });
    focusAnimation?.cancel();
    if (enabled && typeof title.animate === 'function') {
      focusAnimation = title.animate([
        {opacity: 0, transform: 'translateY(10px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 420, easing: 'cubic-bezier(.16,1,.3,1)'});
    }
  }

  // One on-demand frame loop: no scroll interception and no idle render loop.
  function render() {
    frameId = 0;
    if (!layout.hero || document.hidden) return;
    const target = Math.max(0, scrollY);
    currentY = enabled ? currentY + (target - currentY) * 0.2 : target;
    if (Math.abs(target - currentY) < 0.15) currentY = target;
    const y = currentY;
    const vh = layout.height;
    one('.scroll-progress').style.transform = `scaleX(${clamp(target / layout.maxScroll)})`;
    root.classList.toggle('has-scrolled', target > 30);
    let active = '';
    layout.sections.forEach(section => { if (section.top <= target + layout.headerHeight + 90) active = section.element.id; });
    navLinks.forEach(link => {
      if (link.hash === `#${active}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (enabled) {
      set(root, '--grid-y', `${-(y * 0.045 % 90)}px`);
      set(hero, '--hero-progress', clamp((y - layout.hero.top + layout.headerHeight) / layout.hero.height));
      set(one('.kinetic-band'), '--ticker-x', `${-(y + vh - layout.band.top) * 0.2}px`);
      if (rail) {
        const progress = clamp((y - rail.start) / rail.scrollDistance);
        set(track, '--rail-x', `${-rail.distance * progress}px`);
        set(work, '--work-progress', progress);
      }
      layout.copy.forEach(copy => {
        const progress = clamp((y + vh * 0.86 - copy.top) / Math.max(vh * 0.36, copy.height));
        set(copy.element, '--read-progress', progress);
      });
      const aboutProgress = clamp((y + vh * 0.65 - layout.about.top) / layout.about.height);
      set(one('.about-symbol'), '--about-turn', `${aboutProgress * 180}deg`);
      set(one('.about-symbol'), '--about-scale', 1 + Math.sin(aboutProgress * Math.PI) * 0.12);
      let selected = 0;
      layout.rows.forEach((row, index) => {
        set(row.element, '--row-progress', clamp((y + vh * 0.88 - row.top) / (vh * 0.58)));
        if (row.top <= y + vh * 0.5) selected = index;
      });
      showSkill(selected);
      const first = layout.rows[0];
      const last = layout.rows[layout.rows.length - 1];
      set(one('.skill-visual'), '--skills-progress', clamp((y + vh * 0.5 - first.top) / Math.max(1, last.top + last.height * 0.5 - first.top)));
      set(one('.education-list'), '--journey-progress', clamp((y + vh * 0.7 - layout.journey.top) / layout.journey.height));
      set(one('#contact'), '--contact-progress', clamp((y + vh - layout.contact.top) / Math.min(vh * 0.7, layout.contact.height * 0.75)));
    }
    if (enabled && currentY !== target) queueFrame();
  }

  function changeMotion(event) {
    const anchor = [...sections].reverse().find(section => pageTop(section) <= scrollY + 1) || hero;
    const fraction = (scrollY - pageTop(anchor)) / Math.max(1, anchor.offsetHeight);
    enabled = event.detail.enabled;
    root.classList.toggle('motion-rich', enabled);
    root.classList.toggle('js-motion', enabled);
    focusAnimation?.cancel();
    resetPointerEffects();
    measure();
    jumpTo(pageTop(anchor) + anchor.offsetHeight * fraction);
  }

  function resetPointerEffects() {
    root.classList.remove('pointer-present');
    all('.project-art,.button,#code-window').forEach(element => {
      ['--card-rx','--card-ry','--magnet-x','--magnet-y','--tilt-x','--tilt-y'].forEach(property => element.style.removeProperty(property));
    });
  }
  function connectPointerEffects() {
    document.addEventListener('pointermove', event => {
      if (!enabled || !finePointer.matches || event.pointerType !== 'mouse') return;
      set(root, '--pointer-x', `${event.clientX}px`);
      set(root, '--pointer-y', `${event.clientY}px`);
      root.classList.add('pointer-present');
    }, {passive: true});
    document.addEventListener('pointerleave', () => root.classList.remove('pointer-present'));
    all('.project-art,#code-window,.button').forEach(element => {
      element.addEventListener('pointermove', event => {
        if (!enabled || !finePointer.matches || event.pointerType !== 'mouse') return;
        const bounds = element.getBoundingClientRect();
        const x = clamp((event.clientX - bounds.left) / bounds.width);
        const y = clamp((event.clientY - bounds.top) / bounds.height);
        if (element.classList.contains('button')) {
          set(element, '--magnet-x', `${(x - 0.5) * 13}px`);
          set(element, '--magnet-y', `${(y - 0.5) * 11}px`);
        } else if (element.id === 'code-window') {
          set(element, '--tilt-x', `${(x - 0.5) * 7}deg`);
          set(element, '--tilt-y', `${(y - 0.5) * -7}deg`);
        } else {
          set(element, '--card-rx', `${(y - 0.5) * -6}deg`);
          set(element, '--card-ry', `${(x - 0.5) * 6}deg`);
          set(element, '--spot-x', `${x * 100}%`);
          set(element, '--spot-y', `${y * 100}%`);
        }
      }, {passive: true});
      element.addEventListener('pointerleave', () => {
        ['--card-rx','--card-ry','--magnet-x','--magnet-y','--tilt-x','--tilt-y'].forEach(property => element.style.removeProperty(property));
      });
    });
    finePointer.addEventListener('change', resetPointerEffects);
  }

  try {
    splitHeadings();
    prepareReadingCopy();
    observeReveals();
    root.classList.toggle('motion-rich', enabled);
    root.classList.toggle('js-motion', enabled);
    connectPointerEffects();
    document.addEventListener('portfolio:motion', changeMotion);
    document.addEventListener('portfolio:layout', queueMeasure);
    window.addEventListener('scroll', queueFrame, {passive: true});
    window.addEventListener('resize', queueMeasure, {passive: true});
    window.addEventListener('pageshow', queueMeasure);
    wide.addEventListener('change', queueMeasure);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(frameId); frameId = 0; }
      else { currentY = scrollY; queueMeasure(); }
    });
    // Tabbing to an off-screen project brings that complete card into view.
    work.addEventListener('focusin', event => {
      if (!rail) return;
      const card = event.target.closest('.project-card');
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      const visibleBounds = viewport.getBoundingClientRect();
      if (bounds.left < visibleBounds.left - 1 || bounds.right > visibleBounds.right + 1) {
        const cardOffset = card.offsetLeft - projects[0].offsetLeft;
        jumpTo(rail.start + clamp(cardOffset / rail.distance) * rail.scrollDistance);
      }
    });
    document.addEventListener('focusin', event => {
      const reveal = event.target.closest('.reveal');
      if (reveal) reveal.classList.add('is-visible');
    });
    measure();
    document.fonts?.ready.then(queueMeasure);
    window.addEventListener('load', queueMeasure, {once: true});
  } catch (error) {
    root.classList.remove('motion-rich', 'js-motion');
    work.classList.remove('work-is-pinned');
    all('.reveal').forEach(element => element.classList.add('is-visible'));
    console.warn('Decorative motion is unavailable; the standard portfolio layout is active.', error);
  }
})();
