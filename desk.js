/* The desk: the whole picture is drawn here, shape by shape. No image files except the framed projects.
   drawDesk(ctx, { t, p, x, y, wire, pics, build })
   t seconds · p 0 day … 1 night · x,y where he looks (-1…1) · wire draws the same shapes as a blueprint */
(() => {
  const CX = 1250; // where he sits; the world is 1080 high and as wide as the screen needs
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, n) => a.map((v, i) => v + (b[i] - v) * n);

  // [day, dusk, night]
  const PAL = Object.fromEntries(Object.entries({
    wall: ['#bfd5e4', '#a9a9c6', '#1b2a50'], beam: ['#dbe8f0', '#ffc9a0', '#1b2a50'],
    sky: ['#7fc0ea', '#ff9d6b', '#0c1430'], far: ['#69a5d0', '#c96f78', '#18254f'], near: ['#3c6b9b', '#6d4a78', '#080e22'],
    sun: ['#ffcf3a', '#ffe08a', '#ffe08a'], moon: ['#f4f7fb', '#f4f7fb', '#f4f7fb'],
    frame: ['#fbfcfd', '#e9dfe6', '#51649a'], frameIn: ['#d3dfe9', '#c4b4c8', '#394a7c'],
    desk: ['#f2b67c', '#d98f6a', '#8d5a52'], deskEdge: ['#cf8a51', '#b06c53', '#63404a'], under: ['#10182b', '#10182b', '#0b1120'],
    chair: ['#5a7196', '#555a86', '#33457a'], chairIn: ['#48608a', '#474c78', '#283866'],
    hood: ['#151e36', '#141b33', '#0b1228'], fold: ['#2b3859', '#2b3358', '#23315f'], cord: ['#fbfcfd', '#f2e8ea', '#c3cfe8'],
    skin: ['#f0b48e', '#eba583', '#dd9f88'], shade: ['#d9936d', '#cb7f66', '#ad6d6b'], lip: ['#9a4f3f', '#8d4439', '#74393f'],
    hair: ['#1c1a24', '#1b1824', '#120f1b'], curl: ['#4a4152', '#4c3f55', '#3b3552'], tee: ['#fbfcfd', '#f6e7e2', '#b9c6e2'],
    lid: ['#e8eef4', '#dccbd3', '#8798c4'], lidLow: ['#c3d0dc', '#b7a5b7', '#6475a6'],
    lamp: ['#ff8a3d', '#ff8a3d', '#f07a35'], metal: ['#10182b', '#171a33', '#6c7fb0'],
    pot: ['#ff8a3d', '#ee7a42', '#a8533f'], leaf: ['#2c7a27', '#2d6a35', '#1f5a3b'], leaf2: ['#43993b', '#3f8045', '#2b714a'],
    mug: ['#fbfcfd', '#f3e3df', '#a9b8dc'], mugIn: ['#d3dfe9', '#cfbcc6', '#7384b3'],
    note: ['#ffcf3a', '#ffc63a', '#e8b53a'], noteFold: ['#d9a51b', '#cf9420', '#b3842a'], ink: ['#10182b', '#10182b', '#10182b'],
    drop: ['#9db9cd', '#8c8bb0', '#131f3f']
  }).map(([k, v]) => [k, v.map(hex)]));

  // the same "random" city and curls every time
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tower = (x, w, h) => ({ x, w, h, lights: Array.from({ length: 60 }, (_, i) => ({ c: i % 4, r: i / 4 | 0, on: rnd() < .5 ? .42 + rnd() * .5 : 9 })) });
  const FAR = [[250, 90, 250], [345, 70, 330], [430, 110, 210], [560, 80, 300], [650, 100, 240], [770, 70, 350], [845, 80, 220]].map(a => tower(...a));
  const NEAR = [[235, 120, 150], [370, 96, 240], [500, 130, 130], [655, 92, 200], [775, 130, 160]].map(a => tower(...a));
  const CURLS = [ // x, y, size, turn: the mass first, the fringe last
    [-90, -84, 25, 2.5], [-99, -116, 29, 2], [-80, -152, 36, 2.4], [-44, -184, 37, 3], [0, -190, 41, 3.6], [46, -176, 36, 4.2], [80, -150, 35, 4.8], [101, -116, 29, 5.2], [90, -82, 24, 5.6],
    [-52, -136, 42, 1], [0, -142, 46, 2.2], [52, -134, 41, 3.1],
    [-74, -98, 25, 1.4], [-46, -92, 30, .4], [-12, -98, 27, 1.8], [16, -88, 31, 2.7], [50, -100, 27, .9], [74, -94, 22, 3.8]
  ];
  const STARS = Array.from({ length: 26 }, () => [250 + rnd() * 640, 80 + rnd() * 260, 1.4 + rnd() * 1.8]);
  const WALL = [ // the note is the idea, the frame is what it became
    { pic: 0, x: 1478, y: 128, w: 284, h: 185, at: .16, say: ['My to-do list,', 'but a game?'] },
    { pic: 1, x: 1500, y: 398, w: 272, h: 141, at: .4, say: ['A platformer', 'that cheats!'] },
    { pic: 2, x: 1850, y: 222, w: 272, h: 170, at: .6, say: ['A hoodie shop', 'about love'] }
  ];
  const cache = new Map(), P = d => cache.get(d) || (cache.set(d, new Path2D(d)), cache.get(d));

  window.DESK_CX = CX;
  window.drawDesk = (c, o) => {
    const { t = 0, p = 1, x: lx = 0, y: ly = 0, wire = false, pics = [], x0 = -200, x1 = 2300, type = 1 } = o;
    const n = p < .5 ? [0, 1, ease(p * 2)] : [1, 2, ease(p * 2 - 1)], K = {};
    for (const k in PAL) K[k] = `rgb(${mix(PAL[k][n[0]], PAL[k][n[1]], n[2]).map(Math.round)})`;
    const night = ease((p - .45) / .4), lampOn = p < .52 ? 0 : p < .545 ? .7 : p < .565 ? .15 : 1;
    const put = (f, w) => { if (wire) { c.globalAlpha = w || .95; c.stroke(f); } else c.fill(f); };
    const fill = (k, d, w) => { if (!wire) c.fillStyle = K[k] || k; put(typeof d === 'string' ? P(d) : d, w); };
    const line = (k, w, d) => { const q = typeof d === 'string' ? P(d) : d; if (wire) { c.globalAlpha = .95; c.stroke(q); return; } c.strokeStyle = K[k] || k; c.lineWidth = w; c.stroke(q); };
    const rect = (k, x, y, w, h, r = 0, a) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); fill(k, q, a); };
    const disc = (k, x, y, rx, ry = rx, a) => { const q = new Path2D(); q.ellipse(x, y, rx, ry, 0, 0, 7); fill(k, q, a); };
    const at = (x, y, r, f) => { c.save(); c.translate(x, y); c.rotate(r); f(); c.restore(); };
    const soft = (a, f) => { if (wire || a <= 0) return; c.globalAlpha = a; f(); c.globalAlpha = 1; };
    c.lineCap = c.lineJoin = 'round';
    if (wire) { c.strokeStyle = '#48e6f7'; c.lineWidth = 2; }

    /* ---- wall and window ---- */
    if (!wire) { c.fillStyle = K.wall; c.fillRect(x0, 0, x1 - x0, 1080); }
    soft(1 - night, () => fill('beam', 'M980 0 L1330 0 L1660 800 L1240 800Z M1400 0 L1480 0 L1810 800 L1730 800Z'));
    rect('drop', 236, 66, 700, 590, 4, .01);
    rect('frame', 222, 46, 700, 590, 6);
    c.save();
    { const q = new Path2D(); q.rect(246, 70, 652, 542); if (wire) c.stroke(q); c.clip(q); }
    if (!wire) { c.fillStyle = K.sky; c.fillRect(246, 70, 652, 542); }
    soft(night, () => STARS.forEach(([x, y, r], i) => { c.globalAlpha = night * (.55 + .45 * Math.sin(t * 1.6 + i * 2)); disc('#f4f7fb', x, y, r); }));
    disc('sun', 430 - p * 60, 190 + ease(p / .55) * 520, 58);
    disc('moon', 720, 660 - ease((p - .5) / .45) * 470, 40);
    if (!wire) disc('sky', 737, 648 - ease((p - .5) / .45) * 470, 34);
    const city = (list, k, lit) => list.forEach(b => {
      rect(k, b.x, 612 - b.h, b.w, b.h + 4);
      if (lit) b.lights.forEach(l => { const y = 612 - b.h + 18 + l.r * 24; if (y < 600 && p > l.on) rect('#ffcf3a', b.x + 14 + l.c * (b.w - 28) / 4, y, 10, 12, 1, .6); });
    });
    city(FAR, 'far'); city(NEAR, 'near', true);
    c.restore();
    rect('frame', 560, 60, 22, 560); rect('frameIn', 574, 70, 8, 542, 0, .01);
    rect('frame', 196, 630, 752, 26, 4); rect('frameIn', 206, 656, 732, 9, 0, .5);

    /* ---- plant on the sill ---- */
    const sway = Math.sin(t * .9) * .03;
    [[-.85, 92, 'leaf'], [.8, 96, 'leaf'], [-.42, 124, 'leaf2'], [.4, 118, 'leaf2'], [-.02, 142, 'leaf']].forEach(([a, h, k], i) =>
      at(322, 572, a + sway * (1 + i * .3), () => fill(k, `M0 10 C-26 ${-h * .35} -18 ${-h * .75} 0 ${-h} C18 ${-h * .75} 26 ${-h * .35} 0 10Z`)));
    fill('pot', 'M282 562 H362 L352 630 H292Z'); rect('pot', 276, 552, 92, 20, 4);

    /* ---- ideas on the wall, then the real thing ---- */
    WALL.forEach((f, i) => {
      const b = ease((p - f.at) / .16), im = pics[f.pic];
      if (wire || b > 0) {
        c.save();
        if (!wire) { const q = new Path2D(); q.rect(f.x - 20, f.y - 20, f.w + 60, (f.h + 60) * b); c.clip(q); }
        rect('drop', f.x + 10, f.y + 12, f.w, f.h, 3, .01);
        rect('ink', f.x, f.y, f.w, f.h, 3);
        if (!wire && im?.naturalWidth) {
          const s = Math.max((f.w - 16) / im.naturalWidth, (f.h - 16) / im.naturalHeight);
          c.drawImage(im, 0, 0, (f.w - 16) / s, (f.h - 16) / s, f.x + 8, f.y + 8, f.w - 16, f.h - 16);
        }
        if (wire) line('', 2, `M${f.x} ${f.y} l${f.w} ${f.h} M${f.x + f.w} ${f.y} l${-f.w} ${f.h}`);
        c.restore();
        if (!wire && b > 0 && b < 1) { c.fillStyle = '#48e6f7'; c.fillRect(f.x - 10, f.y - 20 + (f.h + 60) * b, f.w + 20, 3); }
      }
      at(f.x - 8, f.y + 12, -.09 + i * .05 + Math.sin(t * 1.1 + i * 2) * .008, () => {
        fill('note', 'M-66 -42 H92 V34 L70 56 H-66Z'); fill('noteFold', 'M92 34 H70 V56Z');
        if (!wire) { c.fillStyle = K.ink; c.font = '600 19.5px Shantell, "Segoe Print", cursive'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; f.say.forEach((s, j) => c.fillText(s, -52, -8 + j * 27)); }
        else line('', 2, 'M-48 -12 H40 M-48 14 H26');
      });
    });

    soft(lampOn * .2, () => fill('#ffd98a', 'M786 500 L880 432 L1230 870 H640Z'));

    /* ---- chair ---- */
    const breathe = Math.sin(t * 1.5) * 2.2;
    rect('chair', CX - 205, 520, 410, 330, 70); if (!wire) rect('chairIn', CX - 172, 552, 344, 300, 48);
    if (!wire) { rect('chairIn', CX - 32, 470, 64, 70); rect('chair', CX - 108, 408, 216, 92, 34); }

    /* ---- him ---- */
    c.save(); c.translate(CX, breathe);
    if (!wire) fill('fold', 'M-150 640 C-178 560 -120 500 0 500 C120 500 178 560 150 640Z');          // hood, behind
    if (!wire) fill('shade', 'M-50 478 H50 V612 C30 650 -30 650 -50 612Z');                            // neck
    fill('skin', 'M-50 566 C-20 586 10 572 50 530 V612 C30 650 -30 650 -50 612Z');
    fill('tee', 'M-74 590 C-46 646 46 646 74 590 L60 700 H-60Z');
    fill('hood', 'M-92 584 C-140 600 -206 604 -244 640 C-288 684 -292 800 -296 900 H296 C292 800 288 684 244 640 C206 604 140 600 92 584 C72 650 34 676 0 702 C-34 676 -72 650 -92 584Z');
    fill('fold', 'M-84 560 C-146 574 -152 640 -100 676 C-64 700 -24 706 0 730 C-8 694 -62 660 -84 560Z M84 560 C146 574 152 640 100 676 C64 700 24 706 0 730 C8 694 62 660 84 560Z');
    const sw = Math.sin(t * 1.5 + 1) * 3;
    line('cord', 7, `M-50 690 C-54 720 ${-50 + sw} 750 ${-52 + sw} 792 M50 690 C54 716 ${50 + sw} 740 ${50 + sw} 772`);
    c.restore();

    /* head: the parts slide over each other, so it turns towards what he looks at */
    at(CX + lx * 9, 402 + breathe * 1.3 + ly * 5, lx * .045 + Math.sin(t * .7) * .008, () => {
      const fx = lx * 15, fy = ly * 10, ear = -lx * 9;
      disc('shade', -97 + ear, 8, 18, 28); disc('skin', -99 + ear, 6, 14, 23, .5); disc('shade', 97 + ear, 8, 18, 28);
      for (const [x, y, r] of CURLS.slice(0, 9)) disc('hair', x - lx * 4, y - ly * 3, r + 5, r + 5, .35);
      const face = 'M-91 -80 C-96 10 -90 66 -64 106 C-44 134 -20 148 2 148 C24 148 48 134 67 106 C90 66 96 10 91 -80 C86 -140 -86 -140 -91 -80Z';
      fill('skin', face);
      c.save(); c.clip(P(face));
      if (!wire) at(fx, 0, 0, () => fill('shade', 'M62 -150 C70 -60 74 -10 58 40 C46 82 30 104 -20 150 L160 160 V-150Z'));
      fill('hair', `M-100 -120 H-74 C-82 -60 -80 -34 -90 -2 H-110Z M100 -120 H74 C82 -60 80 -34 90 -2 H110Z`);
      c.restore();
      c.save(); c.translate(fx, fy);
      line('shade', 6, 'M6 16 C12 34 20 46 12 54 C6 60 -6 59 -12 54');
      line('lip', 6, 'M-28 86 C-10 100 16 100 36 80'); line('shade', 5, 'M-8 112 C0 116 10 115 16 111');
      // eyes
      const b = (t + .4) % 4.3, lid = b < .16 ? Math.abs(b - .08) / .08 : 1;
      for (const s of [-1, 1]) {
        const ex = s * 45;
        if (!wire) { c.save(); c.translate(ex, 4); c.scale(1, Math.max(.08, lid)); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 19, 15, 0, 0, 7); c.fill(); c.clip(); }
        else { c.save(); c.translate(ex, 4); disc('', 0, 0, 19, 15); }
        disc('#3a2419', lx * 8, ly * 6, 10.5); disc('#0c0a10', lx * 8.6, ly * 6.4, 5.6); if (!wire) disc('#fff', lx * 8 - 3.5, ly * 6 - 4, 2.8);
        c.restore();
        line('hair', 5, lid > .5 ? `M${ex - 20} 0 C${ex - 12} -15 ${ex + 12} -15 ${ex + 20} 0` : `M${ex - 19} 6 C${ex - 8} 11 ${ex + 8} 11 ${ex + 19} 6`);
        line('hair', 11, `M${ex - s * 24} ${-38 - ly * 2} C${ex - s * 6} ${-50 - ly * 3} ${ex + s * 12} ${-49 - ly * 3} ${ex + s * 27} ${-36 - ly * 2}`);
      }
      // clear glasses
      for (const s of [-1, 1]) {
        const g = new Path2D(); g.roundRect(s * 47 - 39, -25, 78, 62, [16, 16, 30, 30]);
        soft(.16 + night * .1, () => fill(night > .5 ? '#7fd4ff' : '#ffffff', g));
        soft(.5, () => fill('#ffffff', s < 0 ? 'M-74 -14 L-62 -20 L-76 22 L-81 12Z' : 'M18 -14 L30 -20 L16 22 L11 12Z'));
        line(p < .6 ? '#e9f0f5' : '#bfcfea', 6, g);
      }
      line(p < .6 ? '#e9f0f5' : '#bfcfea', 6, `M-9 -2 C-5 -9 5 -9 9 -2 M-84 -8 L${-96 + ear - fx} ${-6 - fy} M84 -8 L${96 + ear - fx} ${-6 - fy}`);
      c.restore();
      // curls
      CURLS.forEach(([x, y, r, a], i) => {
        const f = i > 11 ? .55 : 0, px = x + fx * f - lx * 4 * (1 - f), py = y + fy * f - ly * 3 + Math.sin(t * 1.5 + i) * .7;
        disc('hair', px, py, r, r * .96, .55);
        const q = new Path2D(); q.arc(px, py, r * .58, a, a + 3.1); line('curl', 4.5, q);
      });
      // loose ends
      const hx = fx * .5, hy = fy * .5;
      line('hair', 9, `M-118 -128 C-134 -130 -140 -118 -132 -110 M-62 -212 C-72 -226 -62 -236 -52 -230 M30 -222 C34 -238 48 -238 50 -228 M112 -146 C128 -152 136 -142 130 -132 M${-28 + hx} ${-78 + hy} C${-34 + hx} ${-60 + hy} ${-20 + hx} ${-54 + hy} ${-14 + hx} ${-62 + hy} M${24 + hx} ${-70 + hy} C${24 + hx} ${-54 + hy} ${38 + hx} ${-52 + hy} ${42 + hx} ${-62 + hy}`);
    });

    /* ---- desk ---- */
    if (!wire) { c.fillStyle = K.desk; c.fillRect(x0, 812, x1 - x0, 196); c.fillStyle = K.deskEdge; c.fillRect(x0, 1000, x1 - x0, 30); c.fillStyle = K.under; c.fillRect(x0, 1030, x1 - x0, 60); }
    else line('', 2, `M${x0} 812 H${x1} M${x0} 1000 H${x1} M${x0} 1030 H${x1}`);
    soft(.28, () => { disc('deskEdge', CX, 952, 320, 24); disc('deskEdge', 1670, 950, 74, 13); disc('deskEdge', 1842, 966, 92, 14); disc('deskEdge', 724, 942, 120, 18); });
    soft(lampOn * .5, () => disc('#ffd98a', 930, 900, 250, 62));

    /* arms and hands, typing */
    const tap = s => type * (Math.max(0, Math.sin(t * 11 + s * 1.7)) * Math.max(0, Math.sin(t * 1.9 + s)) * 7);
    for (const s of [-1, 1]) {
      const k = tap(s), ax = v => CX + s * v;
      for (let f = 0; f < 4; f++) line('skin', 17, `M${ax(206)} ${892 + f * 9} C${ax(186)} ${880 + f * 12 - k} ${ax(170)} ${886 + f * 13 - k} ${ax(150)} ${898 + f * 13 - k * (f % 2 ? 1 : .3)}`);
      fill('skin', `M${ax(240)} ${880 - k * .4} C${ax(214)} ${872 - k * .6} ${ax(190)} ${874 - k * .6} ${ax(176)} ${888 - k * .6} L${ax(182)} ${934 - k * .4} C${ax(204)} 944 ${ax(226)} 940 ${ax(242)} 932Z`);
      line('hood', 88, `M${ax(236)} ${704 + breathe} C${ax(282)} 756 ${ax(318)} 812 ${ax(312)} 862 C${ax(304)} 884 ${ax(290)} 894 ${ax(274)} ${902 - k * .5}`);
      line('fold', 5, `M${ax(222)} ${748 + breathe} C${ax(236)} 784 ${ax(262)} 812 ${ax(262)} 842 M${ax(344)} 828 C${ax(336)} 846 ${ax(322)} 852 ${ax(306)} 854`);
      line('fold', 22, `M${ax(242)} ${874 - k * .5} L${ax(238)} ${934 - k * .5}`);
    }

    /* laptop, seen from the back */
    fill('lid', `M${CX - 150} 734 H${CX + 150} Q${CX + 165} 734 ${CX + 166} 749 L${CX + 176} 944 H${CX - 176} L${CX - 166} 749 Q${CX - 165} 734 ${CX - 150} 734Z`);
    soft(1, () => fill('lidLow', `M${CX + 56} 734 H${CX + 150} Q${CX + 165} 734 ${CX + 166} 749 L${CX + 176} 944 H${CX - 50}Z`));
    rect('lidLow', CX - 198, 940, 396, 17, [4, 4, 10, 10]);
    at(CX, 840, -.06, () => { rect('#ffcf3a', -40, -40, 80, 80, 4); fill('#10182b', 'M-19 -23 H1 A23 23 0 0 1 1 23 H-19Z'); });

    /* lamp */
    line('metal', 13, 'M724 926 L640 640 L812 452'); disc('metal', 640, 640, 17); disc('metal', 724, 900, 16);
    fill('metal', 'M650 940 C652 910 796 910 798 940Z');
    at(828, 444, -.66, () => { soft(lampOn, () => disc('#fff3c9', 0, 66, 34, 20)); if (wire || lampOn < .5) disc('#fbfcfd', 0, 62, 24, 18); fill('lamp', 'M-20 -38 H20 C26 -8 62 14 66 62 H-66 C-62 14 -26 -8 -20 -38Z'); rect('metal', -24, -52, 48, 20, 6); });

    /* mug, notes, books */
    c.save(); c.translate(30, 0);
    line('mug', 13, 'M1684 884 C1722 878 1722 930 1682 926'); fill('mug', 'M1598 862 H1686 L1680 936 Q1679 948 1666 948 H1618 Q1605 948 1604 936Z'); disc('mugIn', 1642, 862, 44, 9); rect('lamp', 1601, 892, 82, 16, 0, .5);
    soft(.55, () => { for (const i of [0, 1]) { const q = new Path2D(), w = t * 1.3 + i * 2; q.moveTo(1628 + i * 26, 846); for (let j = 1; j < 9; j++) q.lineTo(1628 + i * 26 + Math.sin(w + j * .8) * j * 1.1, 846 - j * 8); line(night > .5 ? '#8c9cc9' : '#fbfcfd', 5, q); } });
    c.restore();
    rect('far', 1772, 930, 150, 34, 4); rect('note', 1784, 902, 132, 28, 4); rect('leaf', 1776, 872, 124, 30, 4);
    at(1470, 972, .1, () => { fill('note', 'M-44 -15 H44 L52 16 H-52Z'); });
    c.globalAlpha = 1;
  };
})();
