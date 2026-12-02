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
  const compact=matchMedia('(max-width:760px)');
  const sky=document.querySelector('.sky-layer');
  function updateScene() {
    if(sky) sky.setAttribute('preserveAspectRatio',compact.matches?'xMaxYMid slice':'xMidYMid slice');
  }
  updateScene();
  if(compact.addEventListener) compact.addEventListener('change',updateScene);
})();

/* Touch devices have no reliable hover: animate the visible project cover. */
(() => {
  const cards = [...document.querySelectorAll('.project')];
  const touch = matchMedia('(hover: none), (pointer: coarse), (max-width: 960px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  function update() {
    frame = 0;
    let active = null, best = Infinity;
    if (touch.matches && !reduce.matches) {
      const center = innerHeight * .46;
      for (const card of cards) {
        const visual = card.querySelector('.project-visual');
        if (!visual) continue;
        const rect = visual.getBoundingClientRect();
        const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 65);
        if (visible < Math.min(rect.height * .35, 65)) continue;
        const distance = Math.abs((rect.top + rect.bottom) / 2 - center);
        if (distance < best) { best = distance; active = card; }
      }
    }
    cards.forEach(card => card.classList.toggle('project-in-view', card === active));
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('hashchange', schedule);
  touch.addEventListener?.('change', schedule);
  reduce.addEventListener?.('change', schedule);
  schedule();
})();


/* Cinematic opening and chapter thresholds; no scroll interception. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let seen = false;
  try {seen = sessionStorage.getItem('portfolioIntroSeen') === '1';} catch {}
  if (!seen && !reduce.matches && !location.hash && window.scrollY < 10) {
    const intro = document.createElement('div');
    intro.className = 'opening-sequence';
    intro.setAttribute('aria-hidden','true');
    intro.innerHTML = '<div class="opening-mark"><strong>AB<span style="color:#a1dfed">.</span></strong><small>DESIGN / DEVELOPMENT</small></div>';
    document.body.appendChild(intro);
    try {sessionStorage.setItem('portfolioIntroSeen','1');} catch {}
    const close = () => intro.remove();
    intro.addEventListener('animationend', event => {if(event.target===intro)close();});
    setTimeout(close, 1500);
    window.addEventListener('keydown', close, {once:true});
    window.addEventListener('pointerdown', close, {once:true});
  }
  const chapters = [...document.querySelectorAll('main > section[id]')];
  const paths = ['M7 35 L34 11 L64 37 L92 17 L110 33','M7 27 L36 42 L58 13 L83 35 L110 20','M7 38 L32 18 L59 32 L84 10 L110 29','M7 20 L35 38 L58 16 L85 37 L110 19'];
  const points = [[[7,35],[34,11],[64,37],[92,17],[110,33]],[[7,27],[36,42],[58,13],[83,35],[110,20]],[[7,38],[32,18],[59,32],[84,10],[110,29]],[[7,20],[35,38],[58,16],[85,37],[110,19]]];
  const separators = chapters.map((chapter,i) => {
    const el = document.createElement('div');
    el.className = 'chapter-transition';
    el.setAttribute('aria-hidden','true');
    el.innerHTML = '<svg class="chapter-constellation" viewBox="0 0 116 58" focusable="false"><path d="'+paths[i]+'"/>'+points[i].map(([x,y],j)=>'<circle class="chapter-star" style="animation-delay:'+j*.12+'s" cx="'+x+'" cy="'+y+'" r="'+(j===2?2.5:1.5)+'"/>').join('')+'</svg>';
    chapter.before(el);
    return el;
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('chapter-visible',entry.isIntersecting);
      });
    },{threshold:.25});
    separators.forEach(el=>observer.observe(el));
  }
  let frame=0;
  function update() {
    frame=0;
    separators.forEach(el=>{
      const rect=el.getBoundingClientRect();
      if(rect.bottom<0||rect.top>innerHeight)return;
      const shift=reduce.matches?0:Math.max(-13,Math.min(13,(innerHeight/2-rect.top-rect.height/2)*.035));
      el.style.setProperty('--chapter-shift',shift.toFixed(1)+'px');
    });
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  reduce.addEventListener?.('change',schedule);
  schedule();
})();
