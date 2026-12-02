(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(pointer: fine)');
  const root = document.documentElement;
  const sections = [...document.querySelectorAll('main > section[id]')];
  const links = [...document.querySelectorAll('.menu a, .mobile-menu a')];
  let targetX = 0, targetY = 0, x = 0, y = 0, frame = 0;
  function draw() {
    frame = 0;
    const scroll = window.scrollY;
    const max = root.scrollHeight - innerHeight;
    root.style.setProperty('--progress', max > 0 ? Math.min(1, Math.max(0, scroll / max)) : 0);
    if (hero && !reduce.matches) {
      x += (targetX - x) * .12;
      y += (targetY - y) * .12;
      hero.style.setProperty('--mx', x.toFixed(2) + 'px');
      hero.style.setProperty('--my', y.toFixed(2) + 'px');
      hero.style.setProperty('--sy', Math.min(scroll, hero.offsetHeight).toFixed(1) + 'px');
      if (Math.abs(x-targetX) + Math.abs(y-targetY) > .15) requestDraw();
    }
    let active = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= innerHeight * .38) active = '#' + section.id;
    }
    for (const link of links) {
      if (link.getAttribute('href') === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  function requestDraw() { if (!frame) frame = requestAnimationFrame(draw); }
  window.addEventListener('scroll', requestDraw, {passive:true});
  window.addEventListener('resize', requestDraw, {passive:true});
  if (hero) {
    hero.addEventListener('pointermove', event => {
      if (!pointer.matches || reduce.matches || event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left)/rect.width - .5) * 46;
      targetY = ((event.clientY - rect.top)/rect.height - .5) * 32;
      requestDraw();
    }, {passive:true});
    hero.addEventListener('pointerleave', () => {targetX = 0; targetY = 0; requestDraw();});
  }
  let observer;
  const revealItems = [...document.querySelectorAll('.section-head, .panel, .tile, .project, .contact-card')];
  function motion() {
    if (observer) observer.disconnect();
    document.body.classList.remove('motion-ready');
    if (reduce.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:0.06});
    revealItems.forEach(el => {
      el.classList.add('reveal');
      const siblings = [...el.parentElement.children].filter(item => revealItems.includes(item));
      el.style.setProperty('--delay', ((siblings.indexOf(el) % 3) * 85) + 'ms');
      if (el.getBoundingClientRect().top <= innerHeight * .95) el.classList.add('is-visible');
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });
    document.body.classList.add('motion-ready');
  }
  if (reduce.addEventListener) reduce.addEventListener('change', () => {motion(); requestDraw();});
  motion();
  requestDraw();
})();