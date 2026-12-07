/* ===== [people_style.js] ===== */
/* ===== (v97, v98) STYH: the heads of Max and the account manager, after the owner's reference pictures =====
   (v98) The pictures show figures about five heads tall with a large, round, smooth head: full cheeks, a small soft chin, a tiny nose, large
   ears; the eyes, the brows, the mouth and the blush are painted on the face — his: dark almond eyes under a heavy lid line, short thick
   brows, a quiet closed smile; hers: large brown eyes with a winged liner and lashes, thin arched brows, an open smile showing the upper
   teeth, a pink blush. His hair is a thick black quiff of waved locks swept up and back over short sides; hers is chestnut, to the
   shoulders in layers that turn in at the ends, with thin see-through bangs. So the head is a sculpted shell with the face painted on a
   decal over its front (two paintings: eyes open, eyes closed — the blink), a nose and ears of their own, hair sculpted from round locks
   over a cap, and his glasses (thin round black ones, or the silver half-rim). Frame: the middle of the cranium, y up, z forward (the
   face), x to the person's left; metres before the fitting scale. */
var STYH = (function () {
  var PI = Math.PI, V = function (x, y, z) { return new THREE.Vector3(x || 0, y || 0, z || 0); };
  function ss(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function gs(x, s) { return Math.exp(-x * x / (2 * s * s)); }
  function col(h) { return new THREE.Color(h); }
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- a tapered tube along a curve (a lock of hair, the rim of the glasses): wFn its half width, o.thick its half thickness ---------- */
  function tube(pts, seg, rad, wFn, o) {
    o = o || {}; var cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), fr = cv.computeFrenetFrames(seg, false), P = V(), T = V(), up = V(), b = V(), n = V(), N = V();
    var pos = [], nor = [], cl = [], idx = [], c = new THREE.Color(), i, j;
    for (i = 0; i <= seg; i++) { var t = i / seg; cv.getPointAt(t, P); cv.getTangentAt(t, T); var w = wFn(t), th = (o.thick ? o.thick(t) : w);
      if (o.up) { up.copy(typeof o.up === 'function' ? o.up(t, P) : o.up); b.copy(T).cross(up).normalize(); n.copy(b).cross(T).normalize(); } else { n.copy(fr.normals[i]); b.copy(fr.binormals[i]); }
      if (o.color) o.color(t, c);
      for (j = 0; j <= rad; j++) { var a = j / rad * PI * 2, ca = Math.cos(a), sa = Math.sin(a); N.copy(n).multiplyScalar(ca * th).addScaledVector(b, sa * w); pos.push(P.x + N.x, P.y + N.y, P.z + N.z);
        N.copy(n).multiplyScalar(ca / Math.max(1e-6, th)).addScaledVector(b, sa / Math.max(1e-6, w)).normalize(); nor.push(N.x, N.y, N.z); if (o.color) cl.push(c.r, c.g, c.b); } }
    for (i = 0; i < seg; i++) for (j = 0; j < rad; j++) { var a1 = i * (rad + 1) + j, b1 = (i + 1) * (rad + 1) + j; idx.push(a1, b1, a1 + 1, b1, b1 + 1, a1 + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); if (cl.length) g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); return g;
  }
  function merge(list) { var P = [], N = [], C = [], I = [], off = 0; list.forEach(function (g) { var p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, k;
      for (k = 0; k < p.count; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(n.getX(k), n.getY(k), n.getZ(k)); if (c) C.push(c.getX(k), c.getY(k), c.getZ(k)); else C.push(1, 1, 1); }
      var ix = g.index ? g.index.array : null; if (ix) for (k = 0; k < ix.length; k++) I.push(ix[k] + off); else for (k = 0; k < p.count; k++) I.push(k + off); off += p.count; });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }

  /* ---------- the two people: the head's half measures, how the jaw narrows, the eyes' place and size on the face ---------- */
  var KIND = {
    max: { R: [0.104, 0.104, 0.1], jaw: 0.1, chin: 0.004, cheek: 0.009, skin: '#eeb891', eye: { x: 0.043, y: -0.016, w: 0.0215, h: 0.0138, ir: 0.0128 }, brow: '#1b1513', ear: [0.022, 0.031, 0.012], earOut: 0.62, nose: [0.0125, 0.0105, 0.012], male: true },
    ol: { R: [0.1, 0.102, 0.097], jaw: 0.17, chin: 0.006, cheek: 0.008, skin: '#f2c09c', eye: { x: 0.041, y: -0.018, w: 0.022, h: 0.0176, ir: 0.0155 }, brow: '#6a4631', ear: [0.017, 0.024, 0.01], earOut: 0.35, nose: [0.0095, 0.0085, 0.0095] }
  };
  /* the head's surface: the unit sphere's direction d -> the point on the head */
  function surf(K, d, out) {
    var R = K.R, x = d.x * R[0], y = d.y * R[1], z = d.z * R[2], t = ss(0, 1, -d.y), f = ss(-0.3, 0.7, d.z);
    x *= 1 - K.jaw * Math.pow(t, 1.4) * (0.55 + 0.45 * f); y -= K.chin * t * t * f; z += 0.006 * t * f;
    if (d.y < 0 && d.z < 0) y *= 1 - 0.35 * t * ss(0, -0.8, d.z);
    var cb = 0; [-1, 1].forEach(function (sx) { cb += gs(Math.hypot(d.x - sx * 0.56, d.y + 0.36, d.z - 0.72), 0.24); });
    var n = V(x, y, z).normalize(); return out.set(x, y, z).addScaledVector(n, K.cheek * cb); }
  function at(K, x, y) { var d = V(x / K.R[0], y / K.R[1], 0); d.z = Math.sqrt(Math.max(0.04, 1 - d.x * d.x - d.y * d.y)); return surf(K, d.normalize(), V()); }

  /* ---------- the face, painted: x, y in metres on a front projection DS wide ---------- */
  var DS = 0.26, FTX = {};
  function faceTex(kind, closed) { var key = kind + (closed ? 'c' : 'o'); if (FTX[key]) return FTX[key];
    var S = 1024, c = document.createElement('canvas'); c.width = c.height = S; var g = c.getContext('2d'), K = KIND[kind], E = K.eye, px = S / DS;
    function X(x) { return (0.5 + x / DS) * S; } function Y(y) { return (0.5 - y / DS) * S; }
    function glow(x, y, rx, ry, rgb, a) { var cx = X(x), cy = Y(y), r = rx * px, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.translate(-cx, -cy); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill(); g.restore(); }
    function dot(x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(X(x), Y(y), r * px, 0, PI * 2); g.fill(); }
    g.lineCap = 'round'; g.lineJoin = 'round'; var his = kind === 'max', cy = E.y, w = E.w, h = E.h;
    [-1, 1].forEach(function (sx) { glow(sx * (his ? 0.066 : 0.064), cy - 0.035, his ? 0.03 : 0.032, 0.021, his ? '238,138,116' : '246,124,118', his ? 0.2 : 0.36); });
    [-1, 1].forEach(function (sx) { var cx = sx * E.x, xi = cx - sx * w, xo = cx + sx * w;
      function upper() { g.moveTo(X(xi), Y(cy - 0.0018)); g.bezierCurveTo(X(xi + sx * w * (his ? 0.45 : 0.36)), Y(cy + h * (his ? 1.25 : 1.32)), X(xo - sx * w * 0.52), Y(cy + h * (his ? 1.2 : 1.3)), X(xo), Y(cy + (his ? 0.001 : 0.003))); }
      if (!his) glow(cx, cy + h * 0.95, w * 1.5, h * 0.95, '182,104,84', 0.26);
      if (closed) { g.strokeStyle = '#17110f'; g.lineWidth = (his ? 0.0034 : 0.0038) * px; g.beginPath(); g.moveTo(X(xi), Y(cy + 0.001)); g.quadraticCurveTo(X(cx), Y(cy - h * 0.7), X(xo), Y(cy + 0.003)); g.stroke(); }
      else { g.save(); g.beginPath(); upper(); g.quadraticCurveTo(X(cx + sx * 0.001), Y(cy - h * (his ? 1.15 : 1.25)), X(xi), Y(cy - 0.0018)); g.closePath(); g.fillStyle = his ? '#f8f3ee' : '#fbf7f3'; g.fill(); g.clip();
        var iy = cy + 0.0006, gr = g.createRadialGradient(X(cx), Y(iy - E.ir * 0.35), 0, X(cx), Y(iy), E.ir * px); gr.addColorStop(0, his ? '#4d2f1d' : '#8d5932'); gr.addColorStop(0.55, his ? '#2a1810' : '#4c2b18'); gr.addColorStop(1, his ? '#0e0806' : '#1c0f09');
        g.fillStyle = gr; g.beginPath(); g.arc(X(cx), Y(iy), E.ir * px, 0, PI * 2); g.fill(); dot(cx, iy, E.ir * (his ? 0.52 : 0.47), '#050303');
        g.fillStyle = 'rgba(20,10,8,.26)'; g.fillRect(X(cx - w), Y(cy + h * 1.35), 2 * w * px, h * 0.8 * px);
        dot(cx - E.ir * 0.36, iy + E.ir * 0.4, E.ir * 0.28, '#ffffff'); g.globalAlpha = 0.72; dot(cx + E.ir * 0.38, iy - E.ir * 0.36, E.ir * 0.13, '#ffffff'); g.globalAlpha = 1; g.restore();
        g.strokeStyle = '#15100e'; g.lineWidth = (his ? 0.0036 : 0.0042) * px; g.beginPath(); upper(); g.stroke();
        g.strokeStyle = 'rgba(120,70,52,.5)'; g.lineWidth = 0.0012 * px; g.beginPath(); g.moveTo(X(xi + sx * w * 0.25), Y(cy - h * 0.84)); g.quadraticCurveTo(X(cx), Y(cy - h * 1.14), X(xo - sx * w * 0.2), Y(cy - h * 0.72)); g.stroke(); }
      if (!his) { /* her liner's wing, three lashes, the lid's crease */ g.fillStyle = '#15100e'; g.beginPath(); g.moveTo(X(xo - sx * 0.005), Y(cy + 0.0045)); g.lineTo(X(xo + sx * 0.0078), Y(cy + 0.0086)); g.lineTo(X(xo - sx * 0.0005), Y(cy - 0.0002)); g.closePath(); g.fill();
        g.strokeStyle = '#15100e'; g.lineWidth = 0.0011 * px; [0.55, 0.72, 0.88].forEach(function (q) { var x0 = xi + (xo - xi) * q, y0 = cy + h * (closed ? 0.05 : 1.12 - Math.abs(q - 0.5) * 1.4); g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x0 + sx * 0.0024), Y(y0 + 0.0042)); g.stroke(); });
        if (!closed) { g.strokeStyle = 'rgba(150,90,70,.45)'; g.lineWidth = 0.0012 * px; g.beginPath(); g.moveTo(X(xi + sx * w * 0.3), Y(cy + h * 1.25)); g.quadraticCurveTo(X(cx), Y(cy + h * 1.62), X(xo - sx * w * 0.1), Y(cy + h * 1.05)); g.stroke(); } }
      /* the brow */ var by = cy + h + (his ? 0.021 : 0.023);
      if (his) { var b0 = cx - sx * 0.023, b1 = cx + sx * 0.026; g.fillStyle = K.brow; g.strokeStyle = K.brow; g.lineWidth = 0.0014 * px; g.beginPath(); g.moveTo(X(b0), Y(by - 0.0024)); g.quadraticCurveTo(X((b0 + b1) / 2), Y(by + 0.0086), X(b1), Y(by - 0.0012)); g.quadraticCurveTo(X((b0 + b1) / 2), Y(by + 0.0004), X(b0), Y(by - 0.0104)); g.closePath(); g.fill(); g.stroke(); }
      else { g.strokeStyle = K.brow; g.lineWidth = 0.0031 * px; g.beginPath(); g.moveTo(X(cx - sx * 0.02), Y(by - 0.0022)); g.quadraticCurveTo(X(cx + sx * 0.003), Y(by + 0.0064), X(cx + sx * 0.02), Y(by + 0.0012)); g.stroke(); g.lineWidth = 0.0017 * px; g.beginPath(); g.moveTo(X(cx + sx * 0.019), Y(by + 0.0015)); g.lineTo(X(cx + sx * 0.027), Y(by - 0.0018)); g.stroke(); } });
    /* under the nose */ var ny = cy - (his ? 0.031 : 0.03); g.strokeStyle = 'rgba(168,98,78,.5)'; g.lineWidth = 0.0015 * px; g.beginPath(); g.moveTo(X(-0.0062), Y(ny - 0.0082)); g.quadraticCurveTo(X(0), Y(ny - 0.0118), X(0.0062), Y(ny - 0.0082)); g.stroke();
    var my = cy - (his ? 0.058 : 0.056);
    if (his) { /* a quiet smile, a touch higher on his left */ g.strokeStyle = '#7a3a2c'; g.lineWidth = 0.0027 * px; g.beginPath(); g.moveTo(X(-0.0195), Y(my + 0.0042)); g.quadraticCurveTo(X(0.001), Y(my - 0.0088), X(0.0208), Y(my + 0.006)); g.stroke();
      g.lineWidth = 0.0014 * px; [[-0.0195, 0.0042, -1], [0.0208, 0.006, 1]].forEach(function (q) { g.beginPath(); g.moveTo(X(q[0]), Y(my + q[1])); g.lineTo(X(q[0] + q[2] * 0.0026), Y(my + q[1] + 0.0022)); g.stroke(); }); glow(0, my - 0.0115, 0.013, 0.0052, '190,110,96', 0.4); }
    else { /* her smile: the lips parted over the upper teeth */ var mw = 0.0215;
      var top = function () { g.moveTo(X(-mw), Y(my + 0.0048)); g.quadraticCurveTo(X(0), Y(my + 0.0002), X(mw), Y(my + 0.0048)); };
      g.save(); g.beginPath(); top(); g.quadraticCurveTo(X(0), Y(my - 0.0225), X(-mw), Y(my + 0.0048)); g.closePath(); g.fillStyle = '#6a2422'; g.fill(); g.clip();
      glow(0, my - 0.0125, 0.012, 0.006, '226,120,124', 0.9);
      g.fillStyle = '#fdfbf7'; g.beginPath(); top(); g.lineTo(X(mw * 0.84), Y(my - 0.0012)); g.quadraticCurveTo(X(0), Y(my - 0.0088), X(-mw * 0.84), Y(my - 0.0012)); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(190,180,170,.45)'; g.lineWidth = 0.0005 * px; [-0.66, -0.33, 0, 0.33, 0.66].forEach(function (q) { g.beginPath(); g.moveTo(X(q * mw * 0.8), Y(my + 0.003 - Math.abs(q) * 0.0016)); g.lineTo(X(q * mw * 0.78), Y(my - 0.0052 + Math.abs(q) * 0.003)); g.stroke(); }); g.restore();
      g.strokeStyle = '#cf6a70'; g.lineWidth = 0.0026 * px; g.beginPath(); g.moveTo(X(-mw - 0.001), Y(my + 0.0052)); g.quadraticCurveTo(X(-mw * 0.4), Y(my + 0.0052), X(0), Y(my + 0.0022)); g.quadraticCurveTo(X(mw * 0.4), Y(my + 0.0052), X(mw + 0.001), Y(my + 0.0052)); g.stroke();
      g.strokeStyle = '#dc7a80'; g.lineWidth = 0.0032 * px; g.beginPath(); g.moveTo(X(-mw * 0.93), Y(my + 0.0022)); g.quadraticCurveTo(X(0), Y(my - 0.0238), X(mw * 0.93), Y(my + 0.0022)); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(X(0.004), Y(my - 0.0128), 0.0042 * px, 0.0011 * px, 0, 0, PI * 2); g.fill();
      [-1, 1].forEach(function (sx) { g.strokeStyle = 'rgba(165,92,82,.5)'; g.lineWidth = 0.0012 * px; g.beginPath(); g.moveTo(X(sx * (mw + 0.0022)), Y(my + 0.0075)); g.quadraticCurveTo(X(sx * (mw + 0.0046)), Y(my + 0.0035), X(sx * (mw + 0.0028)), Y(my - 0.0005)); g.stroke(); }); }
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return (FTX[key] = t); }

  /* ---------- the hair ---------- */
  function ell(K, th, ph, lift, out) { /* a point over the cranium: th from the crown (0) down, ph round from the face (0) towards the person's left */
    var R = K.R, s = Math.sin(th); return out.set(Math.sin(ph) * s * (R[0] + lift), Math.cos(th) * (R[1] + lift), Math.cos(ph) * s * (R[2] + lift)); }
  /* the same by the sagittal angle al (0 the crown, + towards the face) and the lateral angle la (+ the person's left) */
  function sag(K, al, la, lift, out) { var R = K.R, d = V(Math.sin(la), Math.cos(al) * Math.cos(la), Math.sin(al) * Math.cos(la)); return out.set(d.x * (R[0] + lift), d.y * (R[1] + lift), d.z * (R[2] + lift)); }
  function thph(al, la) { var d = V(Math.sin(la), Math.cos(al) * Math.cos(la), Math.sin(al) * Math.cos(la)); return [Math.acos(Math.max(-1, Math.min(1, d.y))), Math.atan2(d.x, d.z)]; }
  function edgeOf(E, ph) { var a = Math.abs(ph); return a < PI * 0.5 ? E[0] + (E[1] - E[0]) * ss(0.3, 1.45, a) : E[1] + (E[2] - E[1]) * ss(PI * 0.55, PI * 0.95, a); }
  function capLift(E, lift, th, ph) { var e = edgeOf(E, ph); return lift(th, ph) * ss(e + 0.01, e - 0.3, th) + 0.0025; }
  function capGeo(K, E, lift, colr) { /* a shell over the cranium down to the hairline E = [front, sides, back] (th of the edge), on a grid whose last row is the hairline */
    var NP = 120, NS = 44, P = [], C = [], I = [], c = new THREE.Color(colr), o = V(), i, j;
    for (i = 0; i <= NP; i++) { var ph = -PI + i / NP * PI * 2, edge = edgeOf(E, ph);
      for (j = 0; j <= NS + 1; j++) { var th = j <= NS ? edge * Math.pow(j / NS, 0.85) : edge + 0.01; ell(K, th, ph, j <= NS ? capLift(E, lift, th, ph) : -0.004, o); P.push(o.x, o.y, o.z); C.push(c.r, c.g, c.b); } }
    var W = NS + 2; for (i = 0; i < NP; i++) for (j = 0; j < NS + 1; j++) { var a0 = i * W + j, b0 = (i + 1) * W + j; I.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); return G; }
  function outw(t, P) { return P.clone().normalize(); }

  /* his: a full black quiff of thick waved locks, swept up from the brow and back, a little to his left; short sides */
  function hairMax(K) { var L = [], r = rnd(7), o = V(), base = col('#0e0b0a'), hi = col('#3d332d'), E = [0.74, 1.4, 2.3], k, i;
    function vol(th, ph) { var a = Math.abs(ph); return 0.009 + 0.021 * ss(1.35, 0.45, th) * ss(1.7, 0.4, a) + 0.007 * ss(1.8, 0.9, th); }
    function lf(al, la) { var q = thph(al, la); return capLift(E, vol, q[0], q[1]); }
    L.push(capGeo(K, E, vol, '#0e0b0a'));
    function lock(al0, la0, len, sweep, w0, rise, kk) { var pts = [], n = 14, amp = 0.06 + r() * 0.05, fq = 1.5 + r() * 0.7, ph0 = r() * 6;
      for (i = 0; i <= n; i++) { var t = i / n, al = al0 - t * len, la = la0 + sweep * t + amp * Math.sin(t * PI * fq + ph0) * (1 - 0.4 * t);
        sag(K, al, la, lf(al, la) - 0.004 + rise * ss(0, 0.14, t) * (1 - 0.8 * ss(0.3, 1, t)) + 0.003 * Math.sin(t * PI * 3 + kk), o); pts.push(o.clone()); }
      L.push(tube(pts, 34, 8, function (t) { return w0 * (0.5 + 0.5 * ss(0, 0.12, t)) * (1 - 0.7 * Math.pow(t, 2.2)) + 0.002; }, { thick: function (t) { return w0 * 0.78 * (0.5 + 0.5 * ss(0, 0.12, t)) * (1 - 0.72 * Math.pow(t, 2)) + 0.0018; }, up: outw, color: function (t, c) { c.copy(base).lerp(hi, 0.55 * Math.pow(Math.sin((t * 2.1 + kk * 0.23) * PI), 2) * (1 - 0.5 * t)); } })); }
    for (k = 0; k < 13; k++) { var u = k / 12, la0 = -0.62 + u * 1.42 + (r() - 0.5) * 0.05; lock(0.74 - 0.22 * Math.pow(Math.abs(la0 - 0.08), 1.3), la0, 1.9 + r() * 0.3, 0.16 + r() * 0.1, 0.0165 + r() * 0.004, 0.013, k); }
    for (k = 0; k < 8; k++) lock(0.2 - r() * 0.3, -0.5 + k / 7 * 1.15, 1.55, 0.1, 0.016, 0.008, k + 20);
    /* over the temples and behind the ears: shorter locks lying back */
    for (k = 0; k < 10; k++) { var sx = k % 2 ? 1 : -1, j = Math.floor(k / 2), pts2 = []; for (i = 0; i <= 7; i++) { var t2 = i / 7, th2 = 0.95 + j * 0.07 + t2 * 0.42, ph2 = sx * (0.92 + j * 0.3 + t2 * 0.55); ell(K, th2, ph2, capLift(E, vol, th2, ph2) + 0.001 + 0.003 * Math.sin(t2 * PI), o); pts2.push(o.clone()); }
      L.push(tube(pts2, 16, 6, function (t) { return 0.014 * (1 - 0.7 * t * t) + 0.0015; }, { thick: function (t) { return 0.006 * (1 - 0.6 * t) + 0.0012; }, up: outw, color: function (t, c) { c.copy(base).lerp(hi, 0.25 * Math.sin(t * PI)); } })); }
    return merge(L); }

  /* hers: chestnut, to the shoulders in layers whose ends turn in; a part a little to her left; thin bangs that let the forehead show */
  function hairOL(K) { var L = [], r = rnd(11), o = V(), root = col('#4d2713'), mid = col('#7d4726'), tip = col('#a0602f'), E = [0.6, 1.5, 2.45], k, i;
    function hc(k2) { var m = 0.9 + 0.2 * (((k2 * 37) % 10) / 10); return function (t, c) { c.copy(root).lerp(mid, Math.min(1, t * 1.7)); if (t > 0.55) c.lerp(tip, ss(0.55, 1, t) * 0.8); c.multiplyScalar(m); }; }
    function vol(th, ph) { return 0.012 + 0.008 * ss(1.4, 0.3, th); }
    L.push(capGeo(K, E, vol, '#5a2f18'));
    var NL = 30, part = 0.07;
    for (k = 0; k < NL; k++) { var sx = k % 2 ? 1 : -1, j = Math.floor(k / 2), u = j / (NL / 2 - 1), pts = [], front = u < 0.2;
      var phS = sx * (part + u * (PI - part)) + 0.06, phE = sx * (1.12 + u * (PI - 1.12)), len = (front ? 0.18 : 0.2) + r() * 0.03 - (k % 3 === 0 && !front ? 0.03 : 0) /* layered */;
      for (i = 0; i <= 8; i++) { var t = i / 8, th = 0.1 + 1.45 * Math.pow(t, 0.9), ph = phS + (phE - phS) * ss(0, 0.8, t); ell(K, th, ph, capLift(E, vol, th, ph) + 0.004 + 0.018 * ss(0.3, 1, t), o); pts.push(o.clone()); }
      var last = pts[pts.length - 1], dir = V(last.x, 0, last.z).normalize(), y0 = last.y;
      for (i = 1; i <= 8; i++) { var q = i / 8, ou = front ? 0.014 * Math.sin(q * PI * 0.7) - 0.022 * q * q * q : 0.016 * Math.sin(q * PI * 0.75) - 0.02 * ss(0.35, 0.75, q) + 0.036 * ss(0.62, 1, q) /* in at the neck, the ends turned out on the shoulders */; pts.push(V(last.x + dir.x * ou, y0 - len * q, last.z + dir.z * ou + (front ? 0.006 * q : 0))); }
      L.push(tube(pts, 44, 8, function (t) { return 0.031 * (1 - 0.88 * Math.pow(t, 3.2)) + 0.002; }, { thick: function (t) { return 0.0085 * (1 - 0.5 * t) + 0.0015; }, up: function (t, P) { return V(P.x, P.y * 0.25, P.z).normalize(); }, color: hc(k) })); }
    /* the bangs: thin wisps from the part to just over the brows, the forehead showing between them */
    for (k = 0; k < 7; k++) { var ph3 = -0.52 + k / 6 * 1.1, pts3 = []; for (i = 0; i <= 7; i++) { var t3 = i / 7, th3 = 0.26 + t3 * 0.9; ell(K, th3, 0.06 + (ph3 - 0.06) * (0.25 + 0.75 * t3), capLift(E, vol, Math.min(th3, 0.58), ph3) * (1 - 0.5 * ss(0.5, 1, t3)) + 0.005, o); pts3.push(o.clone()); }
      var e = pts3[pts3.length - 1]; pts3.push(V(e.x * 0.985, e.y - 0.012, e.z + 0.002));
      L.push(tube(pts3, 26, 6, function (t) { return (k === 3 ? 0.0035 : 0.0062) * (1 - 0.8 * t * t) + 0.001; }, { thick: function () { return 0.002; }, up: outw, color: hc(k + 3) })); }
    return merge(L); }

  /* ---------- his glasses: thin round black ones, or the rectangular silver half-rim ---------- */
  function glasses(K, kind) { var G = new THREE.Group(), E = K.eye, round = kind === 'round', metal = new THREE.MeshStandardMaterial({ color: round ? 0x1c1a19 : 0xaeb3ba, roughness: 0.3, metalness: round ? 0.5 : 0.9 }), L = [];
    var lensM = new THREE.MeshBasicMaterial({ color: 0xeaf2f8, transparent: true, opacity: 0.1, depthWrite: false }), z = at(K, E.x, E.y).z + 0.017, rw = round ? 0.03 : 0.032, rh = round ? 0.029 : 0.0195;
    [1, -1].forEach(function (sx) { var cx = sx * (E.x + 0.001), cy = E.y + 0.002, pts = [], k, n = 48;
      for (k = 0; k <= n; k++) { var a = k / n * PI * 2, ca = Math.cos(a), sa = Math.sin(a), p = round ? 2 : 4.5, x = (ca < 0 ? -1 : 1) * Math.pow(Math.abs(ca), 2 / p) * rw, y = (sa < 0 ? -1 : 1) * Math.pow(Math.abs(sa), 2 / p) * rh; pts.push(V(cx + x, cy + y, z - Math.abs(cx + x) * 0.1)); }
      L.push(tube(pts, 72, 6, function (t) { return round ? 0.0014 : (Math.sin(t * PI * 2) > 0.2 ? 0.002 : 0.0007); }));
      var lens = new THREE.Mesh(new THREE.CircleGeometry(1, 36), lensM); lens.scale.set(rw * 0.98, rh * 0.98, 1); lens.position.set(cx, cy, z - Math.abs(cx) * 0.1 - 0.0006); lens.renderOrder = 5; G.add(lens);
      L.push(tube([V(cx + sx * rw, cy + 0.006, z - Math.abs(cx + sx * rw) * 0.1), V(sx * (K.R[0] * 0.93), cy + 0.008, z - 0.03), V(sx * (K.R[0] + 0.004), cy + 0.006, 0.01), V(sx * (K.R[0] + 0.005), cy - 0.004, -0.03)], 18, 5, function () { return 0.0012; })); });
    var bx = E.x + 0.001 - rw; L.push(tube([V(bx, E.y + 0.008, z - bx * 0.1), V(0.005, E.y + 0.0125, z + 0.002), V(-0.005, E.y + 0.0125, z + 0.002), V(-bx, E.y + 0.008, z - bx * 0.1)], 14, 5, function () { return 0.0013; }));
    G.add(new THREE.Mesh(merge(L), metal)); return G; }

  /* ---------- the whole head ---------- */
  function build(kind, opt) {
    opt = opt || {}; var K = KIND[kind], G = new THREE.Group(), skinM = new THREE.MeshStandardMaterial({ color: K.skin, roughness: 0.62, metalness: 0 }); skinM.name = 'skin';
    var hg = new THREE.SphereGeometry(1, 96, 72), p = hg.attributes.position, d = V(), o = V(), i;
    for (i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); surf(K, d, o); p.setXYZ(i, o.x, o.y, o.z); } hg.computeVertexNormals();
    var head = new THREE.Mesh(hg, skinM); head.name = 'styHead'; G.add(head);
    /* the face: the front of the head again, a hair's breadth out, the painting on it */
    var ix = hg.index.array, I = [], uv = new Float32Array(p.count * 2), n2 = hg.attributes.normal, dp = new Float32Array(p.count * 3);
    for (i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + p.getX(i) / DS; uv[i * 2 + 1] = 0.5 + p.getY(i) / DS; dp[i * 3] = p.getX(i) + n2.getX(i) * 0.0004; dp[i * 3 + 1] = p.getY(i) + n2.getY(i) * 0.0004; dp[i * 3 + 2] = p.getZ(i) + n2.getZ(i) * 0.0004; }
    for (i = 0; i < ix.length; i += 3) { var ok = true; for (var k = 0; k < 3; k++) { var v = ix[i + k]; if (p.getZ(v) < 0.018 || Math.abs(p.getX(v)) > 0.098) ok = false; } if (ok) I.push(ix[i], ix[i + 1], ix[i + 2]); }
    var dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('normal', n2.clone()); dg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); dg.setIndex(I);
    var open = faceTex(kind, false), shut = faceTex(kind, true), dm = new THREE.MeshStandardMaterial({ map: open, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), dec = new THREE.Mesh(dg, dm); dec.renderOrder = 1; dec.name = 'styFace'; G.add(dec);
    /* the nose */ var np = at(K, 0, K.eye.y - 0.03), nose = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skinM); nose.scale.set(K.nose[0], K.nose[1], K.nose[2]); nose.position.set(0, np.y, np.z - K.nose[2] * 0.3); G.add(nose);
    /* the ears */ [-1, 1].forEach(function (sx) { var ep = surf(K, V(sx, -0.2, -0.06).normalize(), V()), ear = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), skinM); ear.scale.set(K.ear[2], K.ear[1], K.ear[0]); ear.position.set(ep.x + sx * K.ear[0] * 0.3, ep.y, ep.z - 0.004); ear.rotation.y = sx * (PI / 2 - K.earOut); G.add(ear);
      var inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color(K.skin).multiplyScalar(0.84), roughness: 0.65 })); inner.scale.set(K.ear[2] * 0.5, K.ear[1] * 0.62, K.ear[0] * 0.58); inner.position.copy(ear.position).add(V(sx * 0.0052, 0, 0.004)); inner.rotation.copy(ear.rotation); G.add(inner); });
    /* the hair */ var hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'ol' ? 0.5 : 0.45, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.25 }); hm.name = 'hair'; var hair = new THREE.Mesh(kind === 'ol' ? hairOL(K) : hairMax(K), hm); hair.name = 'styHair'; G.add(hair);
    var gl = null; if (opt.glasses) { gl = glasses(K, opt.glasses); G.add(gl); }
    G.traverse(function (m) { if (m.isMesh) { m.castShadow = m !== dec; m.receiveShadow = true; } });
    return { group: G, face: dec, open: open, shut: shut, hair: hair, glasses: gl, K: K, chin: K.R[1] + K.chin + 0.004, eyes: [], lids: [] };
  }
  function blink(H, k) { var want = k > 0.5 ? H.shut : H.open; if (H.face.material.map !== want) { H.face.material.map = want; H.face.material.needsUpdate = true; } }
  return { build: build, blink: blink, KIND: KIND, tube: tube, merge: merge };
})();

/* ===== (v97, v98) PSTY: what Max and the account manager wear besides their clothes, and the hooks that give the drawn figures their bodies =====
   Max: his watch (a steel band, a white dial) on the left wrist, a small mark of our own on the tee's chest, the cargo pocket on the right
   leg; in the cool weather the hood of his olive jacket behind the neck; at the bar a black apron (its strap round the neck). She: the
   camel cardigan over her top (knitted, its ribbed front edges and hem, buttons down her left edge), her black watch; by day the black
   dress's flared skirt, the tan crossbody bag and her coffee. The fitting comes from the body (jobsite_people.js). */
var PSTY = (function () {
  var V = function (x, y, z) { return new THREE.Vector3(x || 0, y || 0, z || 0); }, PI = Math.PI;
  var FIT = { max: { s: 1.35, dy: -0.004, dz: 0.012 }, ol: { s: 1.3, dy: -0.004, dz: 0.012 } };
  function std(c, r, m) { return new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0 }); }
  function skin(who) { return STYH.KIND[who].skin; }
  function head(who, opt) { return STYH.build(who, opt); }
  /* the watch: a ring round the forearm just above the wrist, the case on the back of the wrist */
  function watch(bone, W, smart) { if (!bone || !W) return; var g = new THREE.Group(), ax = W.axis.clone().normalize(), r = W.r + 0.0035;
    var band = new THREE.Mesh(new THREE.TorusGeometry(r, smart ? 0.0035 : 0.0042, 8, 32), std(smart ? 0x16161a : 0xc3c7cd, smart ? 0.5 : 0.25, smart ? 0 : 0.9)); band.scale.set(1, 0.82, 1); g.add(band);
    var out = V(1, 0, 0), bw = new THREE.Quaternion(); bone.getWorldQuaternion(bw); out.applyQuaternion(bw.clone().invert()); out.addScaledVector(ax, -out.dot(ax)).normalize();
    var q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), ax); g.quaternion.copy(q); var outL = out.clone().applyQuaternion(q.clone().invert());
    var cs = smart ? new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.026, 0.009), std(0x141418, 0.35)) : new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.007, 28), std(0xc3c7cd, 0.22, 0.95));
    var face = smart ? new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.02, 0.001), std(0x0e1a26, 0.15)) : new THREE.Mesh(new THREE.CylinderGeometry(0.0112, 0.0112, 0.0012, 28), std(0xf3f0e8, 0.4));
    var hold = new THREE.Group(); hold.position.copy(outL).multiplyScalar(r * 0.92); hold.quaternion.setFromUnitVectors(V(0, 1, 0), outL); if (smart) { cs.rotation.x = PI / 2; face.rotation.x = PI / 2; face.position.y = 0.0048; } else { face.position.y = 0.0036; } hold.add(cs); hold.add(face); g.add(hold);
    g.position.copy(ax).multiplyScalar(W.len * 0.9); g.name = 'watch'; bone.add(g); }
  /* the hood of his jacket, lying behind the neck */
  function hood(bone, N) { if (!bone || !N) return; var m = std(0x5d6034, 0.92), r = N.r + 0.035, b = N.base, P = [];
    for (var k = 0; k <= 16; k++) { var a = -1.3 + k / 16 * 2.6; P.push(V(b.x + Math.sin(a) * r, b.y - 0.018 - 0.01 * Math.cos(a * 0.8), b.z - Math.cos(a) * r * 0.95)); }
    bone.add(new THREE.Mesh(STYH.tube(P, 40, 10, function (t) { return 0.022 * (0.6 + 0.4 * Math.sin(t * PI)); }, { thick: function (t) { return 0.016 * (0.6 + 0.4 * Math.sin(t * PI)); }, up: V(0, 1, 0) }), m));
    var sack = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); sack.scale.set(0.1, 0.075, 0.03); sack.position.set(b.x, b.y - 0.07, b.z - r - 0.004); sack.rotation.x = 0.25; bone.add(sack); }
  function apronStrap(bone, N) { if (!bone || !N) return; var r = N.r + 0.012, b = N.base, P = []; for (var k = 0; k <= 14; k++) { var a = -1.6 + k / 14 * 3.2; P.push(V(b.x + Math.sin(a) * r, b.y - 0.02 + 0.01 * Math.cos(a), b.z - Math.cos(a) * r)); }
    P.unshift(V(b.x + 0.06, b.y - 0.1, b.z + N.r + 0.03)); P.push(V(b.x - 0.06, b.y - 0.1, b.z + N.r + 0.03)); bone.add(new THREE.Mesh(STYH.tube(P, 40, 5, function () { return 0.009; }, { thick: function () { return 0.002; }, up: function (t, p) { return V(p.x - b.x, 0, p.z - b.z).normalize(); } }), std(0x17171a, 0.8))); }
  /* a painted cloth whose outline is cut by its alpha (a smooth edge at any size of triangle). The cardigan: u from the middle of the front
     (0) round to the middle of the back (1), v up from the hem; the apron: u across the front (0.5 its middle), v up from its hem */
  var CT = {};
  function clothTex(kind) { if (CT[kind]) return CT[kind]; var W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'), i, j;
    if (kind === 'cardigan') { g.fillStyle = '#dba76c'; g.fillRect(0, 0, W, H); for (j = 0; j < H; j += 5) for (i = 0; i < W; i += 5) { g.strokeStyle = 'rgba(110,70,30,0.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(i + 0.5, j + 0.5); g.lineTo(i + 2.5, j + 4.5); g.lineTo(i + 4.5, j + 0.5); g.stroke(); }
      var ue = function (v) { var t = Math.min(1, Math.max(0, (v - 0.5) / 0.45)); return 0.085 + 0.1 * t * t * (3 - 2 * t); };
      /* the ribbed front edge and hem */ g.fillStyle = 'rgba(150,100,50,0.34)'; g.beginPath(); g.moveTo((ue(1) + 0.038) * W, 0); for (j = 0; j <= H; j += 4) g.lineTo((ue(1 - j / H) + 0.038) * W, j); for (j = H; j >= 0; j -= 4) g.lineTo(ue(1 - j / H) * W, j); g.closePath(); g.fill(); g.fillRect(0, H * 0.905, W, H * 0.06);
      g.strokeStyle = 'rgba(90,55,20,0.25)'; g.lineWidth = 1; for (i = 0; i < W; i += 6) { g.beginPath(); g.moveTo(i, H * 0.905); g.lineTo(i, H * 0.965); g.stroke(); }
      /* the opening, and below the hem: cut away */ g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 0); for (j = 0; j <= H; j += 4) g.lineTo(ue(1 - j / H) * W, j); g.lineTo(0, H); g.closePath(); g.fill(); g.fillRect(0, H * 0.965, W, H * 0.04); }
    else { /* the apron: a bib, then its skirt to the knees */ g.clearRect(0, 0, W, H); g.fillStyle = '#19191c';
      g.beginPath(); g.moveTo(W * 0.42, H * 0.03); g.lineTo(W * 0.58, H * 0.03); g.lineTo(W * 0.585, H * 0.2); g.quadraticCurveTo(W * 0.6, H * 0.27, W * 0.685, H * 0.3); g.lineTo(W * 0.685, H * 0.97); g.lineTo(W * 0.315, H * 0.97); g.lineTo(W * 0.315, H * 0.3); g.quadraticCurveTo(W * 0.4, H * 0.27, W * 0.415, H * 0.2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2; g.strokeRect(W * 0.44, H * 0.5, W * 0.12, H * 0.12); }
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return (CT[kind] = t); }
  function cardiButtons(sp2, sp1, prep) { (prep.btn || []).forEach(function (b) { var m = new THREE.Mesh(new THREE.CylinderGeometry(0.0058, 0.0058, 0.003, 14), std(0x6a4528, 0.45)); m.rotation.x = PI / 2; m.position.copy(b.p); (b.bone === 'spine_01' ? sp1 : sp2).add(m); }); }
  function bag(pel, sp3, prep) { if (prep.strap && prep.strap.length > 2) sp3.add(new THREE.Mesh(STYH.tube(prep.strap, 30, 5, function () { return 0.0085; }, { thick: function () { return 0.0018; }, up: V(0, 0, 1) }), std(0x8a5a32, 0.55)));
    if (!prep.bagAt) return; var g = new THREE.Group(), mb = std(0xb07a4a, 0.5); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.115, 0.05), mb)); var flap = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.066, 0.052), std(0xa06c3e, 0.5)); flap.position.set(0, 0.026, 0.001); g.add(flap);
    var clasp = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.004), std(0xc9a65a, 0.3, 0.8)); clasp.position.set(0, -0.006, 0.028); g.add(clasp); g.position.copy(prep.bagAt); g.rotation.y = -0.25; g.name = 'bag'; pel.add(g); }
  /* her coffee: the cup with its sleeve and lid, in the right hand */
  function cup(hand) { var g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.027, 0.108, 20), std(0xf3f0e9, 0.45)));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0348, 0.0305, 0.042, 20, 1, true), std(0x9a6c40, 0.8))); var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.01, 20), std(0xfafaf8, 0.4)); lid.position.y = 0.058; g.add(lid);
    g.position.set(0.0, 0.066, 0.038); g.name = 'cup'; hand.add(g); return g; }
  /* (v98) a small mark of our own on the tee's left chest: a four-pointed spark (the mark in the references is a maker's, and is not copied) */
  function teeMark(bone, at) { if (!bone || !at) return; var s = new THREE.Shape(), n = 8, i; for (i = 0; i < n; i++) { var a = i / n * PI * 2, r = i % 2 ? 0.0022 : 0.0075; if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r); else s.moveTo(Math.sin(a) * r, Math.cos(a) * r); }
    var m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7, side: THREE.DoubleSide })); m.position.copy(at); m.name = 'mark'; bone.add(m); }
  /* the cargo pocket on his right leg */
  function pocket(bone, at) { if (!bone || !at) return; var g = new THREE.Group(), m = std(0x151517, 0.86); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.1, 0.085), m)); var fl = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.032, 0.089), std(0x1b1b1e, 0.86)); fl.position.set(-0.001, 0.037, 0); g.add(fl);
    var tab = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.012, 0.016), std(0xe9e9e4, 0.6)); tab.position.set(-0.001, 0.012, 0.02); g.add(tab); g.position.copy(at); g.name = 'pocket'; bone.add(g); }
  /* every frame: the blink */
  function tick(H, dt) { H.bt = (H.bt == null ? 2 + Math.random() * 3 : H.bt) - dt; STYH.blink(H, H.bt < 0.13 && H.bt > 0 ? 1 : 0); if (H.bt <= 0) H.bt = 2.5 + Math.random() * 3.5; }
  return { FIT: FIT, skin: skin, head: head, watch: watch, hood: hood, apronStrap: apronStrap, clothTex: clothTex, cardiButtons: cardiButtons, bag: bag, cup: cup, teeMark: teeMark, pocket: pocket, tick: tick };
})();

/* the drawn Max and the drawn account manager get their bodies (the drawn ones stay where the models cannot be had) */
(function () {
  if (typeof MAX === 'undefined' || typeof JOBP === 'undefined' || !JOBP.realize) return;
  var _b = MAX.build, _bo = MAX.buildOL, _so = MAX.setOutfit;
  MAX.build = function (opt) { var A = _b.apply(this, arguments); try { JOBP.realize(A, { key: opt && opt.outfit === 'jacket' ? 'max_cool' : 'max_warm', apron: !!(opt && opt.apron) }); } catch (e) { if (window.ISLE_TEST) throw e; } return A; };
  MAX.buildOL = function (opt) { var A = _bo.apply(this, arguments); try { JOBP.realize(A, { key: opt && opt.look === 'casual' ? 'ol_casual' : 'ol_day' }); } catch (e) { if (window.ISLE_TEST) throw e; } return A; };
  MAX.setOutfit = function (A, k) { var r = _so.apply(this, arguments); try { if (A && A.real && /^max_/.test(A.real.key)) JOBP.relook(A, k === 'jacket' ? 'max_cool' : 'max_warm'); } catch (e) { if (window.ISLE_TEST) throw e; } return r; };
})();
