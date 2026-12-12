/* The desk scene. No picture file: desk-data.js holds the outlines and colours, this file paints them
   shape by shape, types the code on the floating panels and moves him (eyes, head, breath, fingers). */
(() => {
  const OW = 1920, OH = 1080, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) });

  /* ---------- shapes ---------- */
  let shapes = null, light = null, faceAt = 0;
  const unpack = () => {
    const bin = atob(window.DESK_SHAPES), b = Uint8Array.from(bin, c => c.charCodeAt(0)), v = new DataView(b.buffer);
    const a = [8], x = [8 + v.getUint32(0, true)], y = [x[0] + v.getUint32(4, true)];
    const num = p => { let n = 0, s = 0, q; do { q = b[p[0]++]; n |= (q & 127) << s; s += 7; } while (q > 127); return n; };
    const dif = p => { const n = num(p); return n & 1 ? -(n + 1) / 2 : n / 2; };
    let px = 0, py = 0;
    shapes = Array.from({ length: num(a) }, () => {
      const color = `rgb(${b[a[0]++]},${b[a[0]++]},${b[a[0]++]})`, path = new Path2D();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let r = num(a); r--;) {
        for (let n = num(a), i = 0; i < n; i++) {
          px += dif(x); py += dif(y);
          i ? path.lineTo(px / 2, py / 2) : path.moveTo(px / 2, py / 2);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        }
        path.closePath();
      }
      return { color, path, size: Math.max(x1 - x0, y1 - y0) / 2 };
    });
    // the moment his eyes are painted, so they never sit there empty
    const probe = canvas(1, 1).getContext('2d');
    shapes.forEach((s, i) => { if ([[1243, 333], [1147, 340]].some(p => probe.isPointInPath(s.path, ...p)) && s.color.match(/\d+/g).every(n => n > 195)) faceAt = faceAt || i; });
    if (window.DESK_LIGHT) light = window.DESK_LIGHT.data.map(s => {
      const [w, h] = window.DESK_LIGHT.size, c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = atob(s);
      for (let i = 0, j = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = d.charCodeAt(j++); im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0); return c;
    });
  };
  let loading;
  const load = () => loading ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'desk-data.js';
    s.onload = () => { unpack(); ok(); }; s.onerror = no; document.head.append(s);
  });

  /* ---------- the floating panels (points measured on a 2x sheet that starts at 430, 200) ---------- */
  const U = ([x, y]) => [430 + x / 2, 200 + y / 2];
  const PANELS = [
    { quad: [[262, 72], [886, 22], [970, 656], [358, 592]], head: [[274, 114], [894, 76]], dots: [[286, 94], [309, 92], [332, 91]], dot: 4.2, nums: [[309, 155], [388, 562], 17], size: 13.5, turn: -.02, every: 17, from: 0,
      code: [['function {', 338, 160], [376, 183, 486, 178], [508, 177, 606, 172], [';', 621, 182], [380, 210, 462, 208], [482, 206, 572, 203], [594, 201, 668, 199], [692, 198, 772, 193], [796, 193, 842, 191], [386, 237, 516, 233], [537, 233, 624, 230], [644, 230, 706, 227], [';', 713, 238], ['}', 356, 270],
        ['return {', 386, 326], [428, 349, 473, 349], [492, 349, 570, 350], [591, 350, 666, 351], [',', 679, 356], [703, 352, 784, 352], [434, 376, 549, 379], [571, 379, 648, 381], [';', 654, 390], ['} else {', 406, 412], [453, 434, 521, 435], [542, 436, 589, 438], [613, 440, 729, 444], [457, 460, 525, 463], [543, 465, 621, 468], [643, 469, 741, 474], [765, 475, 859, 481], [')', 866, 490], [461, 487, 534, 491], [554, 492, 645, 498], ['}', 432, 522], ['}', 411, 553]] },
    { quad: [[704, 700], [1212, 756], [1322, 1212], [812, 1098]], head: [[714, 748], [1224, 806]], dots: [[731, 724], [755, 727], [781, 730]], dot: 4.2, nums: [[762, 795], [832, 1058], 11], size: 13.5, turn: .13, every: 15, from: 5,
      code: [['function {', 788, 800], [837, 828, 972, 849], [';', 992, 862], [847, 857, 916, 870], [936, 873, 996, 884], [1018, 885, 1068, 893], [1090, 896, 1170, 910], [862, 887, 889, 892], [908, 895, 1046, 919], [1066, 921, 1085, 926], ['}', 832, 913],
        ['const', 866, 954], [958, 963, 992, 969], [1014, 972, 1124, 992], [892, 980, 961, 993], [984, 995, 1141, 1026], [1166, 1030, 1222, 1042], [899, 1009, 1001, 1029], [';', 1011, 1040], ['}', 872, 1036], ['}', 857, 1069]] },
    { quad: [[20, 354], [240, 358], [313, 656], [85, 632]], head: [[29, 386], [249, 393]], dots: [[33, 370], [49, 371], [66, 372]], dot: 2.6, nums: [[52, 412], [99, 610], 10], size: 9, turn: .04, every: 13, from: 9,
      code: [[68, 411, 102, 413], [90, 433, 148, 436], [108, 455, 154, 458], [168, 459, 198, 461], [211, 461, 216, 462], [113, 476, 173, 480], [190, 482, 236, 485], [118, 496, 157, 500], ['}', 97, 522], [110, 543, 175, 549], ['} {', 182, 556], [135, 567, 194, 573], [210, 575, 224, 577], [140, 587, 212, 596], [228, 598, 270, 603], ['}', 117, 612]] }
  ];
  const LOOSE = [ // small pieces of code in the air
    { size: 19, every: 11, from: 3, turn: .05, code: [['{', 988, 455], [1025, 443, 1141, 448], [')', 1156, 460], [966, 484, 1024, 487], [1040, 523, 1130, 529], ['}', 1008, 566], [1048, 559, 1088, 562], [1054, 612, 1195, 625], ['}', 1024, 657], [1064, 649, 1116, 655]] },
    { size: 17, every: 9, from: 7, turn: .12, hot: true, code: [['{', 494, 836], [524, 821, 568, 830], [586, 832, 630, 841], [649, 844, 676, 852], [534, 852, 582, 858], [551, 902, 588, 909], ['{', 530, 942], [561, 928, 645, 943], [662, 946, 682, 951], [565, 953, 608, 962], [494, 966, 558, 979], ['}', 560, 1030], [587, 1009, 646, 1023], [663, 1026, 688, 1033], [592, 1037, 620, 1043]] }
  ];
  const trace = (c, q, r) => { // a four-cornered shape with rounded corners
    c.beginPath();
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.moveTo(...m(q[3], q[0])); q.forEach((p, i) => c.arcTo(...p, ...q[(i + 1) % 4], r)); c.closePath();
  };
  const panel = (c, p) => {
    const q = p.quad.map(U), h = p.head.map(U);
    c.save(); trace(c, q, 8); c.fillStyle = '#162431'; c.fill(); c.clip();
    c.fillStyle = '#41586c'; c.beginPath(); c.moveTo(...q[0]); c.lineTo(...q[1]); c.lineTo(...h[1]); c.lineTo(...h[0]); c.fill(); c.restore();
    c.strokeStyle = '#5cc4ee'; c.globalAlpha *= .22; c.lineWidth = 9; trace(c, q, 8); c.stroke();
    c.globalAlpha /= .22; c.strokeStyle = '#86d6f4'; c.lineWidth = p.dot < 3 ? 1.8 : 2.4; c.stroke();
    p.dots.map(U).forEach(([x, y], i) => { c.fillStyle = ['#e0697a', '#f3b75c', '#4fb77e'][i]; c.beginPath(); c.arc(x, y, p.dot, 0, TAU); c.fill(); });
    const [a, b, n] = p.nums; c.fillStyle = '#6d8494';
    if (p.dot < 3) for (let i = 0; i < n; i++) { const [x, y] = U([a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]); c.fillRect(x - 1.5, y - 1.5, 3, 3); }
    else { c.font = '500 8.5px Martian, Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < n; i++) c.fillText(i + 1, ...U([a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)])); }
  };
  const arrow = c => {
    c.strokeStyle = '#7fd0f2'; c.fillStyle = '#7fd0f2'; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(...U([276, 253])); c.lineTo(...U([164, 258])); c.lineTo(...U([174, 330])); c.stroke();
    c.beginPath(); c.moveTo(...U([177, 350])); c.lineTo(...U([164, 327])); c.lineTo(...U([184, 324])); c.fill();
  };
  // types its lines one after another, rests, then starts again
  const type = (c, p, t) => {
    const len = p.code.map(k => k.length === 3 ? k[0].length * 14 : Math.hypot(k[2] - k[0], k[3] - k[1])), all = len.reduce((a, b) => a + b);
    const at = t == null ? 1 : ((t + p.from) % p.every) / p.every;
    let left = clamp(at / .62) * all, head = null;
    const gone = t == null ? 1 : 1 - clamp((at - .95) / .05);
    c.save(); const base = c.globalAlpha *= gone; c.lineCap = 'round';
    p.code.forEach((k, i) => {
      if (left <= 0) return;
      const f = clamp(left / len[i]); left -= len[i];
      if (k.length === 3) {
        const [x, y] = U([k[1], k[2]]);
        c.save(); c.translate(x, y); c.rotate(p.turn); c.font = `500 ${p.size}px Martian, Consolas, monospace`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        const s = k[0].slice(0, Math.ceil(f * k[0].length)); c.fillStyle = s.length > 2 ? '#8fb4c8' : '#c4dbe6'; c.fillText(s, 0, 0);
        head = f < .999 ? [x + c.measureText(s).width + 3, y - 4] : null; c.restore();
      } else {
        const [x0, y0] = U(k), [x1, y1] = U([k[2], k[3]]), x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, w = p.dot < 3 || y1 - y0 > 5 && x1 - x0 > 28 && p.hot ? 3.6 : p.dot ? 6 : 4.6;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y);
        c.globalAlpha = base * .18; c.strokeStyle = '#5fd0f5'; c.lineWidth = w + 7; c.stroke();
        c.globalAlpha = base; c.strokeStyle = p.hot ? '#8ff0f7' : '#79cdee'; c.lineWidth = w; c.stroke();
        head = f < .999 ? [x + 6, y] : null;
      }
    });
    if (head) { c.fillStyle = '#e8fbff'; c.fillRect(head[0], head[1] - p.size * .55, 2.4, p.size * 1.1); }
    c.restore();
  };

  /* ---------- eyes: only the whites are in the picture ---------- */
  const EYES = [
    { white: 'M1132 330 C1133 324 1137 320.5 1142 320 C1148 319.500 1153 322 1157 328 C1160 332 1161.500 336 1160.500 341 C1156 344 1151 345 1147 344.500 C1140 342 1134 338 1132 330Z', x: 1146, y: 331.5, go: 5, r: [9.6, 11.8], lid: '#dfb9a6', shut: 'M1131 333 C1139 342 1152 344 1161 339' },
    { white: 'M1217 330 C1218 322 1223 316.500 1231 314.500 C1243 313 1256 317 1265 324.500 C1260 333 1250 338.500 1238 339.500 C1228 340 1220 338 1217 330Z', x: 1236.5, y: 326, go: 9, r: [11.8, 13.2], lid: '#e2b09a', shut: 'M1216 331 C1228 340 1250 339 1266 325' }
  ].map(e => ({ ...e, white: new Path2D(e.white), shut: new Path2D(e.shut) }));
  const eyes = (c, lx, ly, t) => EYES.forEach(e => {
    const b = t == null ? 9 : (t + .5) % 4.7, shut = b < .2 ? 1 - Math.abs(b - .1) / .1 : 0;
    c.save(); c.clip(e.white);
    const x = e.x + lx * e.go + (lx > 0 ? lx * e.go * .5 : 0), y = e.y + ly * 3, [rx, ry] = e.r;
    const g = c.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#35343a'); g.addColorStop(.55, '#5d5a5c'); g.addColorStop(1, '#8b857e');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = '#232228'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#19181f'; c.beginPath(); c.ellipse(x + .4, y, rx * .52, ry * .56, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(25,24,32,.32)'; c.fillRect(x - 40, y - ry - 6, 80, ry * .75);           // shadow of the lashes
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - rx * .52, y - ry * .42, 2.7, 3.2, 0, 0, TAU); c.fill();
    c.restore();
    if (shut > .25) { c.fillStyle = e.lid; c.strokeStyle = e.lid; c.lineWidth = 2; c.fill(e.white); c.stroke(e.white); c.strokeStyle = '#2b2025'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(e.shut); }
  });

  /* ---------- movement: the finished painting is bent a little, like a puppet ---------- */
  const NECK = [1275, 485];
  const puppet = () => {
    const cv = canvas(4, 4), gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;u.y=1.-u.y;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D s;uniform vec2 size,off;uniform float z,t;uniform vec3 head;
      float w(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.72,1.1,length((p-c)/r));}
      void main(){
        vec2 p=(u*size-off)/z,d=vec2(0.);
        float h=w(p,vec2(1226.,282.),vec2(216.,262.)),c=cos(head.z)-1.,n=sin(head.z);
        vec2 q=p-vec2(${NECK[0]}.,${NECK[1]}.);
        d+=h*(vec2(c*q.x-n*q.y,n*q.x+c*q.y)+head.xy);
        d.y+=(1.-smoothstep(.2,1.1,length((p-vec2(1360.,640.))/vec2(330.,230.))))*sin(t*1.5)*-2.6;
        float go=.35+.65*smoothstep(-.1,.5,sin(t*.9));
        d.y+=w(p,vec2(922.,892.),vec2(78.,62.))*sin(t*13.+p.x*.075)*2.6*go;
        d.y+=w(p,vec2(750.,836.),vec2(66.,60.))*sin(t*11.+2.+p.x*.08)*2.4*go;
        gl_FragColor=vec4(texture2D(s,((p-d)*z+off)/size).rgb,1.);}`));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const L = n => gl.getUniformLocation(pr, n), at = { size: L('size'), off: L('off'), z: L('z'), t: L('t'), head: L('head') };
    const tex = [0, 1].map(() => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; });
    return {
      put(i, src) { if (cv.width !== src.width || cv.height !== src.height) { cv.width = src.width; cv.height = src.height; gl.viewport(0, 0, cv.width, cv.height); } gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); },
      draw(i, v, t, head) {
        if (gl.isContextLost()) return null;
        gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.uniform2f(at.size, cv.width, cv.height); gl.uniform2f(at.off, v.x, v.y); gl.uniform1f(at.z, v.z); gl.uniform1f(at.t, t); gl.uniform3f(at.head, ...head);
        gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
      }
    };
  };

  /* ---------- the scene ---------- */
  const STARS = [[242, 155], [358, 80], [512, 125], [634, 160], [566, 58], [718, 108], [180, 60], [700, 40]];
  const LAMPS = [[138, 198], [162, 264], [178, 264], [146, 307], [249, 441], [363, 446], [383, 446], [403, 446], [363, 474], [742, 172], [727, 190], [588, 455]];
  window.Desk = { load, make() {
    let W = 0, H = 0, D = 1, v, base, done, lines, gl, painted = 0, want = 0, now = 0, fresh = false;
    const world = c => c.setTransform(v.z, 0, 0, v.z, v.x, v.y);
    const paint = (c, a, b) => { for (let i = a; i < b; i++) { const s = shapes[i]; c.fillStyle = s.color; c.strokeStyle = s.color; c.fill(s.path); } };
    const finish = () => { // shapes, then panels, then the soft light of the lamp and the screens
      const c = done.getContext('2d', { alpha: false }); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(base, 0, 0);
      const a = ease((now - .72) / .28); world(c);
      if (a > 0) {
        c.globalAlpha = a; PANELS.forEach(p => panel(c, p)); arrow(c);
        if (light) {
          c.imageSmoothingQuality = 'high';
          ['multiply', 'lighter'].forEach((m, i) => { c.globalCompositeOperation = m; c.drawImage(light[i], 0, 0, OW, OH); });
          c.globalCompositeOperation = 'source-over';
        }
        c.globalAlpha = 1;
      }
      gl?.put(0, done);
    };
    const step = () => { // paints towards the wanted point, a slice per frame
      if (now >= want) return;
      now = Math.min(want, now + .035);
      const n = Math.round(Math.pow(now, 1.7) * shapes.length), c = base.getContext('2d', { alpha: false });
      world(c); paint(c, painted, n); painted = n; finish();
    };
    const head = (t, lx, ly) => [lx * 5 + Math.sin(t * .6) * 1.2, ly * 4 + Math.sin(t * 1.5) * -1.6, lx * .016 + Math.sin(t * .45) * .006];
    return {
      get ready() { return !!shapes; },
      build(p) { want = Math.max(want, p); },
      size(w, h, d, k, anim) {
        W = w; H = h; D = d; v = { z: k.z * d, x: k.x * d, y: k.y * d };
        if (!shapes) return;
        base = canvas(Math.round(W * D), Math.round(H * D)); done = canvas(base.width, base.height); lines = canvas(base.width, base.height);
        const b = base.getContext('2d', { alpha: false }); b.fillStyle = '#131a2c'; b.fillRect(0, 0, base.width, base.height);
        world(b); paint(b, 0, painted);
        const l = lines.getContext('2d', { alpha: false }); l.fillStyle = '#000'; l.fillRect(0, 0, lines.width, lines.height); world(l);
        l.strokeStyle = '#48e6f7'; l.lineWidth = 1.1;
        shapes.forEach(s => { if (s.size < 14) return; l.globalAlpha = s.size > 60 ? .5 : .28; l.stroke(s.path); });
        l.globalAlpha = 1; l.lineWidth = 2; PANELS.forEach(p => { trace(l, p.quad.map(U), 8); l.fill(); l.stroke(); });
        if (anim) gl ||= puppet();
        finish(); gl?.put(1, lines);
      },
      // how light the picture is behind every letter of the code
      tones(cols, rows) {
        const c = canvas(cols, rows), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(cols / OW, 0, 0, rows / OH, 0, 0);
        paint(g, 0, shapes.length); return g.getImageData(0, 0, cols, rows).data;
      },
      draw(c, t, lx, ly) { // t null: everything rests
        if (!shapes || !base) return;
        if (t == null) { while (now < want) step(); } else step();
        const hd = t == null ? [0, 0, 0] : head(t, lx, ly), img = t != null && gl?.draw(0, v, t, hd) || done;
        c.drawImage(img, 0, 0, W, H);
        const a = ease((now - .8) / .2);
        c.save(); c.transform(v.z / D, 0, 0, v.z / D, v.x / D, v.y / D); c.globalAlpha = a;
        if (t != null && a) {
          STARS.forEach(([x, y], i) => { c.globalAlpha = a * (.35 + .35 * Math.sin(t * 1.4 + i * 2.1)); c.fillStyle = '#dfeaff'; c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); });
          LAMPS.forEach(([x, y], i) => { if (Math.sin(t * .31 + i * 1.9) < .2) return; c.globalAlpha = a * .55; c.fillStyle = '#ffd98a'; c.fillRect(x - 5, y - 5, 10, 10); });
          const g = c.createRadialGradient(345, 350, 8, 345, 350, 250), k = .13 + .025 * Math.sin(t * 2.1) + .012 * Math.sin(t * 17);
          g.addColorStop(0, `rgba(255,214,130,${k * 1.7})`); g.addColorStop(.4, `rgba(255,200,110,${k * .5})`); g.addColorStop(1, 'rgba(255,190,90,0)');
          c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(90, 100, 520, 520); c.globalCompositeOperation = 'source-over';
          c.lineCap = 'round'; c.strokeStyle = '#d9dfee'; // steam
          for (let i = 0; i < 2; i++) for (let j = 1; j < 14; j++) { const f = w => 284 + i * 20 + Math.sin(t * 1.5 + i * 2.2 - w * .5) * w * .8; c.globalAlpha = a * .3 * Math.sin(j / 14 * Math.PI); c.lineWidth = 3 + j * .25; c.beginPath(); c.moveTo(f(j), 700 - j * 7); c.lineTo(f(j + 1), 693 - j * 7); c.stroke(); }
        }
        if (a) for (const p of [...PANELS, ...LOOSE]) { c.globalAlpha = a; type(c, p, t); }
        if (painted <= faceAt) { c.restore(); return; }
        c.globalAlpha = 1; c.translate(NECK[0] + hd[0], NECK[1] + hd[1]); c.rotate(hd[2]); c.translate(-NECK[0], -NECK[1]);
        eyes(c, lx, ly, t);
        c.restore();
      },
      wire(c, t, lx, ly) { // the same drawing as bare outlines
        if (!shapes || !base) return;
        const img = t != null && gl?.draw(1, v, t, head(t, lx, ly)) || lines;
        c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(img, 0, 0, W, H); c.restore();
      }
    };
  } };
})();
