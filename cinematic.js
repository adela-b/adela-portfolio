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
    if (hero) hero.classList.toggle('hero-offscreen',hero.getBoundingClientRect().bottom <= 0);
    if (hero && !reduce.matches && !hero.classList.contains('hero-offscreen')) {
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


/* Short opening on every document load, with no scroll interception. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduce.matches) {
    const intro = document.createElement('div');
    intro.className = 'opening-sequence';
    intro.setAttribute('aria-hidden','true');
    intro.innerHTML = '<div class="opening-mark"><strong>AB<span style="color:#a1dfed">.</span></strong><small>DESIGN / DEVELOPMENT</small></div>';
    document.body.appendChild(intro);
    const close = () => {
      intro.remove();
      window.removeEventListener('keydown',close);
      window.removeEventListener('pointerdown',close);
    };
    intro.addEventListener('animationend', event => {if(event.target===intro)close();});
    setTimeout(close,2100);
    window.addEventListener('keydown',close,{once:true});
    window.addEventListener('pointerdown',close,{once:true});
  }
})();

/* Additional motion only while relevant content is visible. */
(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const projects=[...document.querySelectorAll('.project')];
  const active=[...projects,...document.querySelectorAll('.skill-tile')];
  const details=[...document.querySelectorAll('.journey-panel, .journey-item, .about-education, .skill-tile .chips, .project-copy, .closing-card .contact-actions')];
  projects.forEach(card=>{
    const cover=card.querySelector('.project-visual');
    if(!cover)return;
    for(let i=0;i<2;i++){
      const satellite=document.createElement('i');
      satellite.className='cover-satellite';
      satellite.setAttribute('aria-hidden','true');
      cover.appendChild(satellite);
    }
    cover.addEventListener('pointermove',event=>{
      if(reduce.matches||!fine.matches||event.pointerType==='touch')return;
      const r=cover.getBoundingClientRect();
      const x=(event.clientX-r.left)/r.width-.5;
      const y=(event.clientY-r.top)/r.height-.5;
      cover.style.setProperty('--tilt-x',(-y*18).toFixed(1)+'deg');
      cover.style.setProperty('--tilt-y',(x*18).toFixed(1)+'deg');
      cover.style.setProperty('--cover-x',(x*16).toFixed(1)+'px');
      cover.style.setProperty('--cover-y',(y*12).toFixed(1)+'px');
    },{passive:true});
    cover.addEventListener('pointerleave',()=>{
      ['--tilt-x','--tilt-y','--cover-x','--cover-y'].forEach(k=>cover.style.removeProperty(k));
    });
  });
  if(!('IntersectionObserver' in window))return;
  const visibility=new IntersectionObserver(entries=>{
    entries.forEach(e=>e.target.classList.toggle('motion-active',e.isIntersecting&&!reduce.matches));
  },{threshold:.08});
  active.forEach(el=>visibility.observe(el));
  const detailObserver=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting||reduce.matches)return;
      e.target.classList.add('detail-enter');
      detailObserver.unobserve(e.target);
    });
  },{threshold:.12});
  details.forEach(el=>{
    const siblings=[...el.parentElement.children].filter(x=>details.includes(x));
    el.style.setProperty('--detail-delay',Math.max(0,siblings.indexOf(el))*110+'ms');
    detailObserver.observe(el);
  });
  function preferences(){
    document.body.classList.toggle('detail-motion',!reduce.matches);
    if(reduce.matches)active.forEach(el=>el.classList.remove('motion-active'));
    else {
      active.forEach(el=>{visibility.unobserve(el);visibility.observe(el);});
      details.filter(el=>!el.classList.contains('detail-enter')).forEach(el=>{detailObserver.unobserve(el);detailObserver.observe(el);});
    }
  }
  reduce.addEventListener?.('change',preferences);
  preferences();
})();

/* Contact scene parallax: layered landscape, with the moon anchored above the text. */
(() => {
  const section=document.getElementById('contact');
  if(!section)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  let px=0,py=0,frame=0;
  function draw(){
    frame=0;
    const r=section.getBoundingClientRect();
    const visible=r.bottom>0 && r.top<innerHeight;
    section.classList.toggle('contact-in-view',visible&&!reduce.matches);
    if(!visible)return;
    const p=Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/(innerHeight*.7)));
    section.style.setProperty('--contact-x',(reduce.matches?0:px).toFixed(1)+'px');
    section.style.setProperty('--contact-y',(reduce.matches?0:py+p*18).toFixed(1)+'px');
    if(r.top<innerHeight*.82&&r.bottom>0&&!reduce.matches)section.classList.add('contact-enter');
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
  section.addEventListener('pointermove',event=>{
    if(!fine.matches||reduce.matches||event.pointerType==='touch')return;
    const r=section.getBoundingClientRect();
    px=((event.clientX-r.left)/r.width-.5)*32;
    py=((event.clientY-r.top)/r.height-.5)*18;
    schedule();
  },{passive:true});
  section.addEventListener('pointerleave',()=>{px=0;py=0;schedule();});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  reduce.addEventListener?.('change',schedule);
  schedule();
})();
