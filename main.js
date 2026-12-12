(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LINES = window.CODE_LINES;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap;
  const root = document.documentElement;

  /* ---------- contact: a form when an email is set, GitHub otherwise ---------- */
  if (window.CONTACT_EMAIL) {
    $('.ask').hidden = false;
    $('.no-mail').hidden = true;
    $('.no-mail').style.display = 'none';
    $('.mail').textContent = window.CONTACT_EMAIL;
    $('.mail').href = 'mailto:' + window.CONTACT_EMAIL;
    $('.ask').addEventListener('submit', e => {
      e.preventDefault();
      location.href = `mailto:${window.CONTACT_EMAIL}?subject=${encodeURIComponent('I have an idea')}&body=${encodeURIComponent($('#msg').value)}`;
    });
  }

  /* ---------- play a project without leaving the page ---------- */
  let lenis;
  const player = $('.player'), frame = $('iframe', player);
  let opener;
  $$('[data-play]').forEach(b => b.addEventListener('click', () => {
    opener = b;
    $('strong', player).textContent = b.dataset.title;
    frame.title = b.dataset.title;
    frame.src = b.dataset.play;
    player.showModal();
    lenis?.stop();
  }));
  frame.addEventListener('load', () => player.open && frame.contentWindow.focus());
  $('button', player).addEventListener('click', () => player.close());
  player.addEventListener('close', () => { frame.src = 'about:blank'; lenis?.start(); opener?.focus({ preventScroll: true }); });

  /* ---------- the app window in "from what if to it works" ---------- */
  const panels = $$('.panel');
  let li = 0;
  panels.forEach(p => {
    const code = Array.from({ length: 34 }, () => LINES[li++ % LINES.length].slice(0, 60)).join('\n');
    p.innerHTML = '<i class="line"></i><pre aria-hidden="true"></pre><div class="real"></div>';
    $('pre', p).textContent = code;
  });

  /* ---------- the watermark demo: type it, size it, drag it, play the video ---------- */
  const mark = (() => {
    const view = $('.clip-view'), vid = $('video', view), wm = $('.wm'), txt = $('#wm'), siz = $('#ws'), btn = $('.clip-bar button'), bar = $('.clip-track i'), time = $('.clip-bar span');
    const pos = { x: .07, y: .1 };
    let touched = false, drag = null, wanted = !still;
    const room = () => ({ w: Math.max(1, view.clientWidth - wm.offsetWidth - 28), h: Math.max(1, view.clientHeight - wm.offsetHeight - 28) });
    const place = () => { const r = room(); wm.style.left = 14 + pos.x * r.w + 'px'; wm.style.top = 14 + pos.y * r.h + 'px'; };
    const style = () => { wm.textContent = txt.value || 'Your name'; wm.style.fontSize = siz.value * clamp(view.clientWidth / 720, .5, 1.2) + 'px'; place(); };
    txt.addEventListener('focus', () => txt.select()); txt.addEventListener('input', style); siz.addEventListener('input', style);
    wm.addEventListener('pointerdown', e => { touched = true; drag = { x: e.clientX - wm.offsetLeft, y: e.clientY - wm.offsetTop }; wm.setPointerCapture(e.pointerId); });
    wm.addEventListener('pointermove', e => {
      if (!drag) return;
      const r = room();
      pos.x = clamp((e.clientX - drag.x - 14) / r.w, 0, 1); pos.y = clamp((e.clientY - drag.y - 14) / r.h, 0, 1);
      place();
    });
    ['pointerup', 'pointercancel'].forEach(n => wm.addEventListener(n, () => { drag = null; }));
    new ResizeObserver(style).observe(view);

    const clock = s => '0:' + String(Math.floor(s || 0)).padStart(2, '0');
    const tick = () => { const d = vid.duration || 8; bar.style.transform = `scaleX(${vid.currentTime / d})`; time.textContent = clock(vid.currentTime) + ' / ' + clock(d); if (!vid.paused) requestAnimationFrame(tick); };
    const icon = () => { btn.classList.toggle('on', !vid.paused); btn.setAttribute('aria-label', vid.paused ? 'Play the video' : 'Pause the video'); if (!vid.paused) tick(); };
    vid.addEventListener('play', icon); vid.addEventListener('pause', icon);
    btn.addEventListener('click', () => { wanted = vid.paused; wanted ? vid.play().catch(() => {}) : vid.pause(); });
    new IntersectionObserver(e => { e[0].isIntersecting && wanted ? vid.play().catch(() => {}) : vid.pause(); }, { threshold: .15 }).observe(view);
    // start fetching the clip a little before it comes into view
    const near = new IntersectionObserver(e => { if (e[0].isIntersecting) { near.disconnect(); vid.preload = 'auto'; } }, { rootMargin: '150% 0px' });
    near.observe(view);
    return { walk: p => { if (touched) return; pos.x = .07 + p * .86; pos.y = .1 + Math.abs(Math.sin(p * Math.PI * 1.5)) * .78; place(); } };
  })();

  /* ---------- the desk and its code lens ---------- */
  const lens = makeLens($('.desk'));

  if (still) { lens.start(true); return; }

  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 60), { passive: true });

  root.classList.add('motion');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  lenis = new Lenis({ lerp: .11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'), to = id === '#top' ? 0 : $(id);
    if (to === null) return;
    e.preventDefault();
    lenis.scrollTo(to, { duration: 1.6 });
    if (to) { to.tabIndex = -1; to.focus({ preventScroll: true }); }
  }));

  lenis.on('scroll', ({ scroll, direction }) => nav.classList.toggle('away', scroll > 200 && direction === 1));
  nav.addEventListener('focusin', () => nav.classList.remove('away'));

  const split = el => {
    const t = el.textContent;
    el.innerHTML = '';
    return [...t].map(c => { const b = document.createElement('b'); b.textContent = c; el.append(b); return b; });
  };
  const scene = (sel, opts = {}) => gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: sel, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true, ...opts }
  });
  // position inside an ancestor, ignoring transforms
  const off = (el, to) => { let x = 0, y = 0, n = el; while (n && n !== to) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };

  document.fonts.ready.then(() => { hero(); buildScene(); bolt(); markflow(); devil(); quest(); agape(); about(); offer(); contact(); ScrollTrigger.refresh(); });

  /* ---------- 1. hero ---------- */
  function hero() {
    const say = split($('.say span')), make = split($('.make span'));
    gsap.from(say, { opacity: 0, duration: .01, stagger: .045, delay: .15 });
    gsap.from(make, { yPercent: 115, scaleX: .4, transformOrigin: '0 100%', duration: 1, ease: 'expo.out', stagger: .055, delay: .75 });
    gsap.from('.hero-text > *', { y: 30, opacity: 0, duration: .8, ease: 'power3.out', stagger: .1, delay: 1.2 });
    gsap.from('.demo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', delay: .7, clearProps: 'clipPath' });
    gsap.from('.demo-note', { scale: 0, rotate: 24, duration: .7, ease: 'back.out(1.7)', delay: 1.6 });

    const tl = scene('.hero', { start: 'top top', end: 'bottom top' });
    tl.to('.say', { xPercent: -28, rotate: -5 }, 0).to('.make', { xPercent: 12 }, 0).to('.demo', { yPercent: -14 }, 0);
    demo();
  }

  // Each project is described on the note, then assembled tile by tile out of code.
  function demo() {
    const box = $('.demo'), cv = $('canvas', box), ctx = cv.getContext('2d'), note = $('.demo-note p'), btn = $('.pause');
    const shows = [
      ['bolt-today', 'A to-do list that feels like a little RPG.'],
      ['world-3', 'A side-scroller with five worlds, all in one file.'],
      ['agape-top', 'A hoodie store that feels calm and premium.'],
      ['devil-play', 'A platformer that cheats. Every single level.'],
      ['markflow', 'Put my name on my videos. No uploading.']
    ].map(([f, text]) => ({ im: new Image(), src: `assets/img/${f}.webp`, text }));
    const load = s => { if (!s.im.src) s.im.src = s.src; };   // one at a time, so the first screen is quick on a slow line
    const C = 18, R = 11, TYPE = 36, BUILD = 1700, HOLD = 2600;
    let W, H, cur = 0, t = 0, last = 0, on = true, seen = true, tiles, glyph;
    const deal = () => {
      tiles = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++)
        tiles.push({ c, r, d: (c / C * .55 + (r / R) * .2 + Math.random() * .25) * .72, dx: rand(-1.6, 1.6), dy: rand(-2.2, -.4), l: pick(LINES).trim() });
    };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = box.clientWidth; H = box.clientHeight;
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      glyph = Math.max(8, W / 78);
    };
    const cover = im => {
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const w = W / s, h = H / s;
      return { x: (im.naturalWidth - w) / 2, y: (im.naturalHeight - h) * (im.src.includes('world') || im.src.includes('devil') ? 1 : 0), w, h };
    };
    const full = im => { if (im.complete && im.naturalWidth) { const k = cover(im); ctx.drawImage(im, k.x, k.y, k.w, k.h, 0, 0, W, H); } };
    const draw = () => {
      load(shows[cur]);
      const { im, text } = shows[cur], typed = Math.floor(t / TYPE), start = text.length * TYPE + 250;
      if (note.textContent.length !== Math.min(typed, text.length) || typed === 0) note.textContent = text.slice(0, typed);
      if (t > start && !im.complete) t = start;   // wait for the picture
      const p = (t - start) / BUILD;
      const prev = shows[(cur + shows.length - 1) % shows.length].im;
      ctx.fillStyle = '#0b0c10'; ctx.fillRect(0, 0, W, H);
      if (p >= 1) { full(im); load(shows[(cur + 1) % shows.length]); } else {
        if (shown) full(prev);
        if (p > 0 && im.naturalWidth) {
          const k = cover(im), tw = W / C, th = H / R;
          ctx.font = `${glyph}px Martian, monospace`; ctx.textBaseline = 'top';
          for (const q of tiles) {
            const a = clamp((p - q.d) / .28, 0, 1);
            if (!a) continue;
            const x = q.c * tw, y = q.r * th;
            if (a < .55) {
              ctx.fillStyle = '#07101d'; ctx.fillRect(x, y, tw + 1, th + 1);
              ctx.fillStyle = '#7fd4ff';
              ctx.save(); ctx.beginPath(); ctx.rect(x, y, tw, th); ctx.clip();
              for (let n = 0; n < 4; n++) ctx.fillText(q.l.slice((n * 3 + (t / 60 | 0)) % q.l.length), x + 3, y + 3 + n * glyph * 1.5);
              ctx.restore();
            } else {
              const e = 1 - Math.pow(1 - (a - .55) / .45, 3), o = 1 - e;
              const z = .6 + .4 * e;
              ctx.drawImage(im, k.x + q.c * k.w / C, k.y + q.r * k.h / R, k.w / C, k.h / R, x + q.dx * tw * o + tw * (1 - z) / 2, y + q.dy * th * o + th * (1 - z) / 2, tw * z + .7, th * z + .7);
            }
          }
        }
      }
      if (t > start + BUILD + HOLD) { cur = (cur + 1) % shows.length; t = 0; shown = true; deal(); }
    };
    let shown = false;
    size(); deal(); t = -900;
    new ResizeObserver(() => { size(); draw(); }).observe(box);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
    btn.addEventListener('click', () => { on = !on; btn.classList.toggle('off', !on); btn.setAttribute('aria-label', on ? 'Pause the animation' : 'Play the animation'); });
    gsap.ticker.add(now => { const dt = Math.min(60, (now - last) * 1000); last = now; if (on && seen && !player.open) { t += dt; draw(); } });
  }

  /* ---------- 2. phrases leave the note and become panels ---------- */
  function buildScene() {
    const stick = $('.build .stick'), marks = $$('.idea mark');
    const tl = scene('.build');
    gsap.set('.works', { '--fill': '0%' }); // the empty start has to be there before the scene arrives
    tl.from('.idea', { y: () => innerWidth > 900 ? 60 : 0, rotate: () => innerWidth > 900 ? -8 : -2, duration: .6, ease: 'power2.out' }, 0);
    panels.forEach((p, i) => {
      const line = $('.line', p), pre = $('pre', p), real = $('.real', p), at = p.classList.contains('extra') ? 5.6 : .6 + i;
      gsap.set(real, { clipPath: 'inset(0% 100% 0% 0%)' }); gsap.set(line, { '--d': '0%' }); gsap.set(pre, { '--code-cut': '100%' });
      let land = at;
      const mark = marks[i];
      if (mark) {
        const chip = document.createElement('div');
        chip.className = 'chip'; chip.setAttribute('aria-hidden', 'true'); chip.textContent = mark.textContent;
        stick.append(chip);
        const A = () => off(mark, stick), B = () => off(p, stick);
        const goal = () => { const b = B(); return { x: clamp(b.x + b.w / 2 - chip.offsetWidth / 2, 8, stick.clientWidth - chip.offsetWidth - 8), y: b.y + b.h / 2 - chip.offsetHeight / 2 }; };
        land = at + 1;
        tl.fromTo(mark, { '--hl': '0%' }, { '--hl': '100%', duration: .35 }, at);
        tl.set(chip, { opacity: 1 }, at + .35);
        tl.fromTo(chip, { x: () => A().x, rotate: -3 }, { x: () => goal().x, rotate: 0, duration: .75, ease: 'power1.inOut' }, at + .35);
        tl.fromTo(chip, { y: () => A().y }, { y: () => goal().y, duration: .75, ease: 'back.in(1.4)' }, at + .35);
        tl.to(chip, { scale: .6, opacity: 0, duration: .25 }, land + .75);
      }
      tl.fromTo(line, { '--d': '0%' }, { '--d': '100%', duration: .5 }, land);
      tl.fromTo(pre, { '--code-cut': '100%' }, { '--code-cut': '0%', duration: .7 }, land + .35);
      tl.fromTo(real, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .6, ease: 'steps(12)' }, land + 1.05);
      tl.set(line, { opacity: 0 }, land + 1.65);
    });
    tl.fromTo('.works', { '--fill': '0%' }, { '--fill': '100%', duration: 1 }, 6.6);
    tl.to('.app', { keyframes: { scale: [1, 1.035, 1] }, duration: .6 }, 7.4);
    tl.to({}, { duration: .7 });
  }

  /* ---------- 3. DailyBolt ---------- */
  function bolt() {
    const shots = $$('.deck img:not(.dot)'), facts = $$('.facts li'), lv = $('.xp span'), bar = $('.xp i');
    const tl = scene('.bolt', {
      onUpdate: s => {
        const p = s.progress, k = Math.min(2, p * 3.1 | 0), xp = clamp(p * 1.04, 0, 1) * 4;
        facts.forEach((f, i) => f.classList.toggle('on', i === k));
        lv.textContent = 1 + Math.min(4, Math.floor(xp));
        bar.style.setProperty('--xp', xp >= 4 ? 1 : xp % 1);
      }
    });
    facts[0].classList.add('on'); bar.style.setProperty('--xp', 0);
    shots.forEach((im, i) => {
      im.style.zIndex = i;
      if (i) tl.fromTo(im, { y: () => innerHeight, rotateX: -38, rotateZ: i % 2 ? 5 : -5 }, { y: 0, rotateX: 0, rotateZ: 0, duration: .8, ease: 'power2.out' }, i * 1.15 - .15);
      if (i < 2) tl.fromTo(im, { scale: 1, yPercent: 0, filter: 'brightness(1)' }, { scale: .9, yPercent: -7, filter: 'brightness(0.45)', duration: .8, immediateRender: false }, (i + 1) * 1.15 - .15);
    });
    tl.fromTo('.deck .dot', { y: () => innerHeight, rotate: -24 }, { y: 0, rotate: 0, duration: .7, ease: 'back.out(1.3)' }, 2.95);
    tl.to({}, { duration: .4 });
    gsap.from(shots[0], { yPercent: 40, rotateX: -30, scrollTrigger: { trigger: '.bolt', start: 'top 80%', end: 'top top', scrub: .6 } });
  }

  /* ---------- 4. MarkFlow: the watermark walks over the video until someone grabs it ---------- */
  function markflow() {
    scene('.markflow', { onUpdate: s => mark.walk(clamp(s.progress / .85, 0, 1)) });
    gsap.from('.clip', { yPercent: 26, rotate: 3, scrollTrigger: { trigger: '.markflow', start: 'top 85%', end: 'top top', scrub: .6 } });
  }

  /* ---------- Level Devil ---------- */
  function devil() {
    const stick = $('.devil .stick'), letters = split($('.fall span'));
    const tl = scene('.devil');
    tl.fromTo('.scenery img', { scale: 1.25, transformOrigin: '38% 78%' }, { scale: 1, duration: 2.4, ease: 'power1.out' }, 0);
    gsap.set(letters, { y: () => -innerHeight * .7 });
    tl.fromTo(letters, { y: () => -innerHeight * .7, rotate: () => rand(-40, 40) }, { y: 0, rotate: 0, duration: .9, ease: 'bounce.out', stagger: .07, immediateRender: false }, .1);
    tl.from('.devil-low', { yPercent: 110, duration: .5, ease: 'power2.out' }, .8);
    // trust nothing: the title falls on the spikes
    tl.to(letters, { y: () => stick.clientHeight * .5, rotate: () => rand(-110, 110), duration: .9, ease: 'power2.in', stagger: { each: .07, from: 'random' } }, 3.3);
    tl.to({}, { duration: .3 });
  }

  /* ---------- 5. run through the five worlds ---------- */
  function quest() {
    const strip = $('.strip'), no = $('.world-no span'), names = ['1-1', '1-2', '2-1', '3-1', '4-1'];
    const tl = scene('.quest', {
      onUpdate: s => { const i = Math.min(4, Math.round(s.progress * 4)); if (no.textContent !== names[i]) { no.textContent = names[i]; gsap.fromTo('.world-no', { y: -16, scale: 1.12 }, { y: 0, scale: 1, duration: .5, ease: 'bounce.out', overwrite: true }); } }
    });
    tl.to(strip, { x: () => -(strip.scrollWidth - innerWidth) });
    gsap.from('.quest-card', { y: 140, scrollTrigger: { trigger: '.quest', start: 'top 70%', end: 'top top', scrub: .6 } });
  }

  /* ---------- 6. the storefront scrolls itself ---------- */
  function agape() {
    const view = $('.browser-view'), page = $('.browser-view img');
    const tl = scene('.agape');
    tl.to(page, { y: () => -(page.offsetHeight - view.clientHeight), duration: 4 }, .25);
    $$('.hoodies img').forEach((h, i) => tl.fromTo(h, { yPercent: 70 + i * 45, rotate: (i - 1) * 16 }, { yPercent: 0, rotate: (i - 1) * 4, duration: 1.5, ease: 'power2.out' }, i * .35));
    tl.to({}, { duration: .25 });
    gsap.from('.browser', { yPercent: 30, rotate: 4, transformOrigin: '100% 100%', scrollTrigger: { trigger: '.agape', start: 'top 90%', end: 'top top', scrub: .6 } });
  }

  /* ---------- 7. the desk arrives as pure code, closes down to the lens, then the day passes ---------- */
  function about() {
    lens.start(false);
    ScrollTrigger.create({ trigger: '.about', start: 'top 45%', end: 'top top', scrub: true, onUpdate: s => lens.open(1 - s.progress), onRefresh: s => lens.open(1 - s.progress) });
    gsap.from('.about-text', { yPercent: 100, scrollTrigger: { trigger: '.about', start: 'top 30%', end: 'top top', scrub: .6 } });
    // a day at the desk: morning when it arrives, night just before it leaves
    const wide = () => innerWidth > 900, day = s => lens.day(s.progress);
    ScrollTrigger.create({ trigger: '.about', start: () => wide() ? 'top top' : 'top 50%', end: () => wide() ? 'bottom 130%' : 'top -8%', invalidateOnRefresh: true, onUpdate: day, onRefresh: day });
  }

  /* ---------- 8. rows stretch to full width as they cross the screen ---------- */
  function offer() {
    $$('.offer li').forEach(li => {
      const h = $('h3', li);
      gsap.fromTo(h, { fontStretch: '62%' }, { fontStretch: '125%', ease: 'power1.inOut', scrollTrigger: { trigger: li, start: 'top 95%', end: 'top 45%', scrub: .4 } });
      gsap.from($('p', li), { x: 120, opacity: 0, scrollTrigger: { trigger: li, start: 'top 90%', end: 'top 55%', scrub: .4 } });
    });
  }

  /* ---------- 9. contact ---------- */
  function contact() {
    const a = split($('.contact .hand')), b = split($('.wide'));
    [...a, ...b].forEach(x => { x.style.display = 'inline-block'; x.style.whiteSpace = 'pre'; x.style.fontWeight = 'inherit'; });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.contact', start: 'top 72%' } });
    tl.from(a, { opacity: 0, duration: .01, stagger: .06 }).from(b, { yPercent: 110, opacity: 0, scaleX: .4, transformOrigin: '0 100%', duration: .9, ease: 'expo.out', stagger: .05 }, '>.1')
      .from('.contact .btns, .ask', { y: 30, opacity: 0, duration: .6 }, '<.5');
  }

  /* ---------- lens ---------- */
  function makeLens(box) {
    const cv = $('canvas', box), ctx = cv.getContext('2d');
    const COLS = 160, ROWS = 48, BLOCKS = 4, BW = COLS / BLOCKS, JUNK = '{}[]()<>;=+*/&|!?#$%01';
    const OW = 1920, OH = 1080, cw = OW / COLS, ch = OH / ROWS;
    const sheet = document.createElement('canvas'); sheet.width = OW; sheet.height = OH;
    const s = sheet.getContext('2d', { alpha: false });
    const cells = Array.from({ length: BLOCKS * ROWS }, (_, i) => ({ b: i % BLOCKS, r: i / BLOCKS | 0, text: pick(LINES), t: 1 }));
    const live = new Set();
    let W = 0, H = 0, D = 1, k, cam, raw, dayTo = still ? 1 : 0, day = dayTo, lookX = 0, lookY = 0, openTo = 0, openNow = 0, seen = false, inside = false, lastMove = 0, frozen = false, n = 0;
    const at = { x: 0, y: 0 }, to = { x: 0, y: 0 };

    const tone = (word, col, row) => {
      const i = (row * COLS + col) * 4, lum = (raw[i] * .3 + raw[i + 1] * .59 + raw[i + 2] * .11) / 255;
      const v = clamp(.5 + lum * 1.1, 0, 1.25);
      const c = word === 1 ? [214, 140, 255] : word === 2 ? [255, 196, 110] : word === 3 ? [130, 245, 200] : [150, 215, 255];
      return `rgb(${c.map(q => Math.min(255, q * v) | 0).join()})`;
    };
    const KEY = /^(public|return|const|let|var|if|else|for|foreach|function|switch|case|new|static|sealed|class|void|string|int|bool|readonly|export|default|import|true|false|null|get|set|while|break|private|object|double|long)$/;
    const paint = c => {
      const x0 = c.b * BW * cw, y = c.r * ch;
      s.fillStyle = '#050a16'; s.fillRect(x0, y, BW * cw, ch + 1);
      const txt = c.text, done = c.t * txt.length;
      for (const m of txt.matchAll(/[A-Za-z_]+|\d+|"[^"]*"?|'[^']*'?|[^\sA-Za-z_\d"']/g)) {
        const w = m[0], kind = KEY.test(w) ? 1 : /^["'\d]/.test(w) ? 2 : txt[m.index + w.length] === '(' ? 3 : 0;
        for (let j = 0; j < w.length; j++) {
          const p = m.index + j;
          if (p >= BW - 2) break;
          const ok = p < done;
          s.fillStyle = ok ? tone(kind, c.b * BW + p, c.r) : '#5cf0ff';
          s.fillText(ok ? w[j] : pick(JUNK), x0 + (p + 1) * cw, y + ch * .74);
        }
      }
    };
    const all = () => { s.font = '17.5px Martian, Consolas, monospace'; cells.forEach(paint); };
    const change = c => { c.text = pick(LINES); c.t = 0; live.add(c); };
    const size = () => {
      D = Math.min(devicePixelRatio || 1, 1.5); W = box.clientWidth; H = box.clientHeight;
      cv.width = W * D; cv.height = H * D;
      const z = Math.max(W / OW, H / OH);
      k = { z, x: (W - OW * z) * .62, y: (H - OH * z) * .4 };
      // the camera: he sits in the middle on a phone, and in the space beside the text on a wide screen
      const wide = innerWidth > 900, cz = Math.max(H / 1080, W / 2060);
      cam = { z: cz, x: (wide ? (Math.min(620, W * .45) + W) / 2 - 20 : W / 2) - window.DESK_CX * cz, y: (H - 1080 * cz) * .6 };
      // how light the picture is behind every letter of the code
      const g = document.createElement('canvas'); g.width = COLS; g.height = ROWS;
      const q = g.getContext('2d', { willReadFrequently: true });
      const sx = COLS / (OW * k.z), sy = ROWS / (OH * k.z);
      q.setTransform(sx * cam.z, 0, 0, sy * cam.z, (cam.x - k.x) * sx, (cam.y - k.y) * sy);
      window.drawDesk(q, { p: 0, ...span() });
      raw = q.getImageData(0, 0, COLS, ROWS).data;
    };
    const span = () => ({ x0: -cam.x / cam.z - 60, x1: (W - cam.x) / cam.z + 60 });
    const pics = ['bolt-today', 'devil-play', 'agape-top'].map(f => Object.assign(new Image(), { file: `assets/img/${f}.webp` }));
    const scene = (t, wire) => {
      ctx.save(); ctx.transform(cam.z, 0, 0, cam.z, cam.x, cam.y);
      window.drawDesk(ctx, { t, p: day, x: lookX, y: lookY, wire, pics, type: frozen ? 0 : 1, ...span() });
      ctx.restore();
    };
    const rest = () => Math.min(W * .34, H * .2, 170);

    const draw = now => {
      const r0 = rest(), t = now / 1000;
      if (!inside && now - lastMove > 900) { // left alone, the circle wanders around him, not over his face
        const wide = innerWidth > 900;
        to.x = W * (wide ? .4 + .12 * Math.sin(t * .5) : .5 + .3 * Math.sin(t * .5)); to.y = H * (wide ? .36 + .14 * Math.sin(t * .83 + 1) : .84 + .05 * Math.sin(t * .83 + 1));
      }
      at.x += (to.x - at.x) * .16; at.y += (to.y - at.y) * .16;
      openNow += (openTo - openNow) * .2;
      day += (dayTo - day) * .14;
      const ex = window.DESK_CX * cam.z + cam.x, ey = 400 * cam.z + cam.y; // his eyes
      lookX += (clamp((at.x - ex) / (W * .34), -1, 1) - lookX) * .14; lookY += (clamp((at.y - ey) / (H * .4), -1, 1) - lookY) * .14;
      const R = r0 + Math.pow(openNow, 1.6) * Math.hypot(W, H);
      const cx = at.x, cy = at.y;

      // new random lines, mostly where the lens is
      if (!frozen && n++ % 5 === 0) {
        const gr = (cy - k.y) / k.z / ch, gb = (cx - k.x) / k.z / cw / BW;
        for (let q = 0; q < 2; q++) {
          const row = clamp(Math.round(gr + rand(-1, 1) * R / k.z / ch), 0, ROWS - 1), b = clamp(Math.floor(gb + rand(-.5, .5)), 0, BLOCKS - 1), c = cells[row * BLOCKS + b];
          if (!live.has(c)) change(c);
        }
        if (n % 2) change(pick(cells));
      }
      if (n % 2 || frozen) for (const c of live) { c.t = Math.min(1, c.t + .075); paint(c); if (c.t === 1) live.delete(c); }

      ctx.setTransform(D, 0, 0, D, 0, 0);
      if (R < Math.hypot(W, H)) scene(t);
      // torn scan lines around the ring
      if (!frozen) for (let q = 0; q < 9; q++) {
        const y = cy + rand(-R, R), half = Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)), side = Math.random() < .5 ? -1 : 1, w = rand(10, 60), h = rand(1, 5);
        const x = cx + side * half + (side < 0 ? -w * .7 : -w * .3);
        ctx.globalAlpha = rand(.25, .8); ctx.fillStyle = pick(['#48e6f7', '#48e6f7', '#d68cff', '#ffffff']); ctx.fillRect(x, y, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
      ctx.drawImage(sheet, k.x, k.y, OW * k.z, OH * k.z);
      scene(t, true); // the same drawing, as its own blueprint
      ctx.restore();
      ctx.strokeStyle = '#48e6f7'; ctx.lineWidth = 12; ctx.globalAlpha = .22; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    };
    const loop = now => { if (!seen) return; draw(now); requestAnimationFrame(loop); };
    const move = e => { const b = cv.getBoundingClientRect(); to.x = e.clientX - b.left; to.y = e.clientY - b.top; lastMove = performance.now(); if (frozen) { at.x = to.x; at.y = to.y; draw(lastMove); } };
    cv.addEventListener('pointermove', e => { inside = e.pointerType === 'mouse'; move(e); });
    cv.addEventListener('pointerdown', move);
    cv.addEventListener('pointerleave', () => { inside = false; });

    return {
      open: v => { openTo = v; },
      day: v => { dayTo = v; },
      start(f) { // f: reduced motion, so the lens only answers the pointer and the code rests
        frozen = f;
        cv.style.cursor = 'none'; // the circle is the pointer here
        const fetchPics = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; fetchPics.disconnect(); pics.forEach(i => { i.onload = () => { if (frozen && cam) draw(0); }; i.src = i.file; }); }, { rootMargin: '100% 0px' });
        fetchPics.observe(box);
        Promise.allSettled([document.fonts.load('17px Martian'), document.fonts.load('600 20px Shantell')]).then(() => {
          size(); all();
          at.x = to.x = W * (innerWidth > 900 ? .4 : .5); at.y = to.y = H * (innerWidth > 900 ? .36 : .84);
          if (f) { lastMove = Infinity; draw(0); }
          else new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) requestAnimationFrame(loop); }).observe(box);
          new ResizeObserver(() => { size(); all(); if (f) draw(0); }).observe(box);
        });
      }
    };
  }
})();
