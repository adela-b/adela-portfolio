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

/* Lightweight continuous stars; no canvas or per-frame JS required. */
(() => {
  const field = document.createElement('div');
  field.className = 'starfield';
  field.setAttribute('aria-hidden','true');
  const fragment = document.createDocumentFragment();
  for (let i=0;i<48;i++) {
    const star = document.createElement('span');
    star.className = 'drift-star';
    const duration = 16+(i*13%25);
    const values = {
      '--x': ((i*37+11)%100)+'%',
      '--y': ((i*53+7)%100)+'%',
      '--size': (i%7===0?3: i%3===0?2:1.4)+'px',
      '--dx': (i%2===0?1:-1)*(50+i*17%100)+'px',
      '--dy': (-60-i*11%120)+'px',
      '--duration': duration+'s',
      '--delay': -(i*7%39)+'s',
      '--alpha': (.4+(i%5)*.12).toFixed(2)
    };
    Object.entries(values).forEach(([key,value])=>star.style.setProperty(key,value));
    fragment.appendChild(star);
  }
  for (let i=0;i<3;i++) {
    const star=document.createElement('i');
    star.className='shooting-star';
    star.style.setProperty('--x',[8,42,72][i]+'%');
    star.style.setProperty('--y',[15,34,8][i]+'%');
    star.style.setProperty('--duration',[13,19,23][i]+'s');
    star.style.setProperty('--delay',[-4,-10,-19][i]+'s');
    fragment.appendChild(star);
  }
  field.appendChild(fragment);
  document.body.prepend(field);
  const button=document.createElement('button');
  button.className='motion-toggle';
  button.type='button';
  button.innerHTML='<span class="motion-symbol" aria-hidden="true">Ⅱ</span><span class="motion-label">Stars</span>';
  const toggle=document.getElementById('themeToggle');
  let paused=false;
  try {paused=localStorage.getItem('starsPaused')==='true';}catch {}
  function setPaused(value) {
    paused=value;
    document.body.classList.toggle('stars-paused',paused);
    button.setAttribute('aria-pressed',String(paused));
    button.setAttribute('aria-label',paused?'Resume star animation':'Pause star animation');
    button.title=paused?'Resume star animation':'Pause star animation';
    button.querySelector('.motion-symbol').textContent=paused?'▶':'Ⅱ';
    try {localStorage.setItem('starsPaused',String(paused));}catch {}
  }
  if(toggle) {
    toggle.before(button);
    button.addEventListener('click',()=>setPaused(!paused));
    setPaused(paused);
  }
  const compact=matchMedia('(max-width:760px)');
  const sky=document.querySelector('.sky-layer');
  function updateScene() {
    if(sky) sky.setAttribute('preserveAspectRatio',compact.matches?'xMaxYMid slice':'xMidYMid slice');
  }
  updateScene();
  if(compact.addEventListener) compact.addEventListener('change',updateScene);
  const menu=document.getElementById('mobileMenu');
  const burger=document.getElementById('burger');
  const desktop=matchMedia('(min-width:961px)');
  function closeMenu() {
    if(!menu||!burger) return;
    menu.classList.remove('show');
    menu.setAttribute('aria-hidden','true');
    burger.setAttribute('aria-expanded','false');
  }
  if(desktop.addEventListener) desktop.addEventListener('change',event=>{if(event.matches)closeMenu();});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && menu?.classList.contains('show')) {closeMenu();burger?.focus();}
  });
})();
