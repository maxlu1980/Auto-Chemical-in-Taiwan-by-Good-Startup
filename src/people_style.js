/* ===== [people_style.js] ===== */
/* ===== (v97) STYH: the stylised heads of Max and the account manager — sculpted in code, in the manner of the owner's references =====
   A round cranium with full cheeks and a soft, short lower face; large eyes (a glossy eyeball with its painted iris, the lids as shells over
   it, so the eye can blink); a small rounded nose; the ears; the brows, the mouth, the blush and the lids' colour painted on a decal that
   lies on the face; and the hair sculpted as locks over a cap. Frame: the middle of the cranium, y up, z forward (the face), x to the
   person's left; metres. */
var STYH = (function () {
  var PI = Math.PI, V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  function ss(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function gs(x, s) { return Math.exp(-x * x / (2 * s * s)); }
  function col(h) { return new THREE.Color(h); }

  /* ---------- a tapered, flattened tube along a curve (a lock of hair, a lid's line, a temple of the glasses) ---------- */
  function tube(pts, seg, rad, wFn, o) {
    o = o || {}; var cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), fr = cv.computeFrenetFrames(seg, false), P = V(0, 0, 0), T = V(0, 0, 0), up = V(0, 0, 0), b = V(0, 0, 0), n = V(0, 0, 0), N = V(0, 0, 0);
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

  /* ---------- the people ---------- */
  var KIND = {
    max: { R: [0.085, 0.1, 0.093], jaw: 0.12, chin: 0.012, cheek: 0.012, eye: { x: 0.032, y: -0.008, r: 0.0156, out: 0.36, up: 0.5, lo: 0.4, tilt: 0.03 }, skin: '#e6ad88', lip: '#b56a5c', brow: '#17110f',
      ear: [0.0175, 0.028, 0.012], earOut: 0.42, nose: [0.0105, 0.0105, 0.0105], blush: 0.16, mouth: 'smile', male: true },
    ol: { R: [0.078, 0.097, 0.09], jaw: 0.2, chin: 0.01, cheek: 0.014, eye: { x: 0.031, y: -0.01, r: 0.0172, out: 0.38, up: 0.58, lo: 0.46, tilt: 0.05 }, skin: '#eeb998', lip: '#d36f70', brow: '#4a2c1e',
      ear: [0.015, 0.024, 0.01], earOut: 0.25, nose: [0.009, 0.0092, 0.0095], blush: 0.36, mouth: 'teeth', liner: true }
  };

  /* the head's surface: the unit sphere's direction d -> the point on the stylised head */
  function surf(K, d, out) {
    var R = K.R, x = d.x * R[0], y = d.y * R[1], z = d.z * R[2], t = ss(0, 1, -d.y), f = ss(-0.3, 0.7, d.z);
    x *= 1 - K.jaw * Math.pow(t, 1.4) * (0.55 + 0.45 * f);
    y -= K.chin * t * t * f; z += 0.006 * t * f;
    if (d.y < 0 && d.z < 0) { y *= 1 - 0.35 * t * ss(0, -0.8, d.z); }
    var cb = 0; [-1, 1].forEach(function (sx) { cb += gs(Math.hypot(d.x - sx * 0.56, d.y + 0.36, d.z - 0.72), 0.24); });
    var n = V(x, y, z).normalize(); out.set(x, y, z).addScaledVector(n, K.cheek * cb); return out;
  }
  function eyeAt(K, sx) { var E = K.eye, d = V(sx * E.x / K.R[0], E.y / K.R[1], 0); d.z = Math.sqrt(Math.max(0.05, 1 - d.x * d.x - d.y * d.y)); var p = surf(K, d.normalize(), V(0, 0, 0)); p.z -= E.r * (1 - E.out); return p; }

  /* ---------- the eyes: a texture for the eyeball (an equirectangular map, the iris at the front) ---------- */
  var ETX = {};
  function eyeTex(kind) { if (ETX[kind]) return ETX[kind]; var W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    var sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#d9d2cc'); sg.addColorStop(0.35, '#f7f3ef'); sg.addColorStop(0.65, '#f7f3ef'); sg.addColorStop(1, '#e4ddd6'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
    var cx = W * 0.25, cy = H * 0.5, ri = 0.62 / PI * H, rp = 0.29 / PI * H; /* angular radii -> pixels (vertical); horizontally the map is stretched x2 */
    g.save(); g.translate(cx, cy); g.scale(1, 1);
    function el(r, fill) { g.beginPath(); g.ellipse(0, 0, r * 2 * 0.5 * 2 / 2 * 1, r, 0, 0, PI * 2); g.fillStyle = fill; g.fill(); }
    var ig = g.createRadialGradient(0, 0, rp * 0.6, 0, 0, ri); ig.addColorStop(0, kind === 'ol' ? '#8a5a36' : '#6e4a32'); ig.addColorStop(0.55, kind === 'ol' ? '#5a3520' : '#4a2e1e'); ig.addColorStop(0.86, '#2a170e'); ig.addColorStop(1, '#120a06');
    g.save(); g.scale(1, 1); g.beginPath(); g.ellipse(0, 0, ri, ri, 0, 0, PI * 2); g.fillStyle = ig; g.fill();
    g.globalAlpha = 0.16; g.strokeStyle = '#000'; g.lineWidth = 1; for (var k = 0; k < 40; k++) { var a = k / 40 * PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * rp, Math.sin(a) * rp); g.lineTo(Math.cos(a) * ri * 0.92, Math.sin(a) * ri * 0.92); g.stroke(); } g.globalAlpha = 1;
    g.beginPath(); g.ellipse(0, 0, rp, rp, 0, 0, PI * 2); g.fillStyle = '#060404'; g.fill();
    g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.ellipse(-ri * 0.36, -ri * 0.4, ri * 0.26, ri * 0.22, 0, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(ri * 0.34, ri * 0.36, ri * 0.11, ri * 0.09, 0, 0, PI * 2); g.fill();
    g.restore(); g.restore();
    /* the map is 2:1 over 2pi x pi: the iris drawn as a circle in pixels covers a circle on the ball only if stretched x2 horizontally */
    var c2 = document.createElement('canvas'); c2.width = W; c2.height = H; var g2 = c2.getContext('2d'); g2.drawImage(c, 0, 0);
    var t = new THREE.CanvasTexture(c2); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return (ETX[kind] = t); }

  /* ---------- the decal: brows, lids' colour, blush, nose shading, mouth — painted over a front projection of the face ---------- */
  var DS = 0.2; /* the decal covers x, y in [-0.1, 0.1] m */
  function decalTex(K, kind) { var S = 1024, c = document.createElement('canvas'); c.width = S; c.height = S; var g = c.getContext('2d');
    function X(x) { return (0.5 + x / DS) * S; } function Y(y) { return (0.5 - y / DS) * S; } var px = S / DS;
    var E = K.eye;
    /* blush */ [-1, 1].forEach(function (sx) { var cx = X(sx * 0.044), cy = Y(E.y - 0.03), r = 0.026 * px, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(240,120,110,' + K.blush + ')'); gr.addColorStop(1, 'rgba(240,120,110,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill(); });
    /* the lids' warm colour (hers), a soft shade in the crease (his) */ [-1, 1].forEach(function (sx) { var cx = X(sx * E.x), cy = Y(E.y + E.r * 0.95), r = E.r * 1.6 * px, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, kind === 'ol' ? 'rgba(170,92,70,.38)' : 'rgba(150,90,70,.18)'); gr.addColorStop(1, 'rgba(170,92,70,0)'); g.save(); g.translate(cx, cy); g.scale(1, 0.55); g.translate(-cx, -cy); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill(); g.restore(); });
    /* the brows */ g.lineCap = 'round'; [-1, 1].forEach(function (sx) { var by = E.y + E.r * (kind === 'ol' ? 2.05 : 1.85), x0 = sx * (E.x - E.r * 1.0), x1 = sx * (E.x + E.r * 1.25);
      for (var k = 0; k < 14; k++) { var q = k / 13, w = (kind === 'ol' ? 0.0036 : 0.0058) * (1 - 0.65 * q * q) * px; g.strokeStyle = K.brow; g.globalAlpha = 0.9; g.lineWidth = w; var xa = x0 + (x1 - x0) * q, ya = by + (kind === 'ol' ? 0.006 * Math.sin(q * PI * 0.9) : 0.0035 * Math.sin(q * PI * 0.8)) - (kind === 'ol' ? 0.002 * q : 0.0015 * q);
        if (k) { g.beginPath(); g.moveTo(X(xp), Y(yp)); g.lineTo(X(xa), Y(ya)); g.stroke(); } var xp = xa, yp = ya; } g.globalAlpha = 1; });
    /* the nose's shading: the tip's shadow, the nostrils */ var ny = -0.034 - (K.male ? 0.0 : 0.002); g.fillStyle = 'rgba(170,100,80,.35)'; [-1, 1].forEach(function (sx) { g.beginPath(); g.ellipse(X(sx * 0.0058), Y(ny - 0.0052), 0.0024 * px, 0.0014 * px, sx * 0.4, 0, PI * 2); g.fill(); });
    /* the mouth */ var my = -0.055, mw = kind === 'ol' ? 0.019 : 0.0155;
    if (K.mouth === 'smile') { g.strokeStyle = '#6a2f24'; g.lineWidth = 0.0022 * px; g.beginPath(); g.moveTo(X(-mw), Y(my + 0.0035)); g.quadraticCurveTo(X(0), Y(my - 0.0055), X(mw), Y(my + 0.0035)); g.stroke();
      g.lineWidth = 0.0013 * px; [-1, 1].forEach(function (sx) { g.beginPath(); g.moveTo(X(sx * mw), Y(my + 0.0035)); g.lineTo(X(sx * (mw + 0.0022)), Y(my + 0.0052)); g.stroke(); });
      var lg = g.createRadialGradient(X(0), Y(my - 0.008), 0, X(0), Y(my - 0.008), 0.012 * px); lg.addColorStop(0, 'rgba(190,110,96,.45)'); lg.addColorStop(1, 'rgba(190,110,96,0)'); g.fillStyle = lg; g.beginPath(); g.ellipse(X(0), Y(my - 0.008), 0.012 * px, 0.005 * px, 0, 0, PI * 2); g.fill(); }
    else { /* her smile: the lips parted over the upper teeth */ var md = 0.0105;
      g.fillStyle = '#5a1e1c'; g.beginPath(); g.moveTo(X(-mw), Y(my + 0.004)); g.quadraticCurveTo(X(0), Y(my - md * 1.5), X(mw), Y(my + 0.004)); g.quadraticCurveTo(X(0), Y(my + 0.0005), X(-mw), Y(my + 0.004)); g.fill();
      g.fillStyle = '#fbf8f2'; g.beginPath(); g.moveTo(X(-mw * 0.8), Y(my + 0.0032)); g.quadraticCurveTo(X(0), Y(my + 0.0008), X(mw * 0.8), Y(my + 0.0032)); g.lineTo(X(mw * 0.62), Y(my - 0.0034)); g.quadraticCurveTo(X(0), Y(my - 0.0052), X(-mw * 0.62), Y(my - 0.0034)); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(180,170,160,.5)'; g.lineWidth = 0.0004 * px; [-0.6, -0.3, 0, 0.3, 0.6].forEach(function (q) { g.beginPath(); g.moveTo(X(q * mw * 0.75), Y(my + 0.0014 - Math.abs(q) * 0.0006)); g.lineTo(X(q * mw * 0.72), Y(my - 0.003 + Math.abs(q) * 0.0012)); g.stroke(); });
      g.fillStyle = '#e07c80'; g.beginPath(); g.moveTo(X(-mw * 0.9), Y(my - 0.0008)); g.quadraticCurveTo(X(0), Y(my - md * 1.62), X(mw * 0.9), Y(my - 0.0008)); g.quadraticCurveTo(X(0), Y(my - md * 1.2), X(-mw * 0.9), Y(my - 0.0008)); g.fill();
      g.strokeStyle = K.lip; g.lineWidth = 0.0018 * px; g.beginPath(); g.moveTo(X(-mw - 0.0008), Y(my + 0.0044)); g.quadraticCurveTo(X(-mw * 0.4), Y(my + 0.0058), X(0), Y(my + 0.0047)); g.quadraticCurveTo(X(mw * 0.4), Y(my + 0.0058), X(mw + 0.0008), Y(my + 0.0044)); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(X(0.004), Y(my - md * 1.35), 0.004 * px, 0.0012 * px, 0, 0, PI * 2); g.fill();
      [-1, 1].forEach(function (sx) { g.strokeStyle = 'rgba(160,90,80,.45)'; g.lineWidth = 0.0011 * px; g.beginPath(); g.arc(X(sx * (mw + 0.003)), Y(my + 0.001), 0.003 * px, sx > 0 ? -0.6 : PI - 0.9, sx > 0 ? 0.9 : PI + 0.6); g.stroke(); }); }
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }

  /* ---------- the hair ---------- */
  function ell(K, th, ph, lift, out) { /* a point over the cranium: th from the crown (0) down, ph round from the face (0) towards the person's left */
    var R = K.R, s = Math.sin(th); out.set(Math.sin(ph) * s * (R[0] + lift), Math.cos(th) * (R[1] + lift), Math.cos(ph) * s * (R[2] + lift)); return out; }
  function edgeOf(E, ph) { var a = Math.abs(ph); return a < PI * 0.5 ? E[0] + (E[1] - E[0]) * ss(0.3, 1.45, a) : E[1] + (E[2] - E[1]) * ss(PI * 0.55, PI * 0.95, a); }
  function capLift(E, lift, th, ph) { var e = edgeOf(E, ph); return lift(th, ph) * ss(e + 0.01, e - 0.3, th) + 0.0025; }
  function capGeo(K, E, lift, colr) { /* a shell over the cranium down to a hairline E = [front, sides, back] (th of the edge), rounded off at the hairline;
       built on a grid of (round, down to the edge) so that the hairline is one smooth row, with a rolled edge tucked in under it */
    var NP = 120, NS = 44, P = [], C = [], I = [], c = new THREE.Color(colr), o = V(0, 0, 0), i, j;
    for (i = 0; i <= NP; i++) { var ph = -PI + i / NP * PI * 2, edge = edgeOf(E, ph);
      for (j = 0; j <= NS + 1; j++) { var th = j <= NS ? edge * Math.pow(j / NS, 0.85) : edge + 0.01; ell(K, th, ph, j <= NS ? capLift(E, lift, th, ph) : -0.004, o); P.push(o.x, o.y, o.z); C.push(c.r, c.g, c.b); } }
    var W = NS + 2; for (i = 0; i < NP; i++) for (j = 0; j < NS + 1; j++) { var a0 = i * W + j, b0 = (i + 1) * W + j; I.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); return G; }
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* a point over the cranium by the sagittal angle al (0 the crown, + towards the face, - towards the back) and the lateral angle la (+ the person's left) */
  function sag(K, al, la, lift, out) { var R = K.R, d = V(Math.sin(la), Math.cos(al) * Math.cos(la), Math.sin(al) * Math.cos(la)); out.set(d.x * (R[0] + lift), d.y * (R[1] + lift), d.z * (R[2] + lift)); return out; }
  function thph(al, la) { var d = V(Math.sin(la), Math.cos(al) * Math.cos(la), Math.sin(al) * Math.cos(la)); return [Math.acos(Math.max(-1, Math.min(1, d.y))), Math.atan2(d.x, d.z)]; }
  function hairMax(K) { var L = [], r = rnd(7), o = V(0, 0, 0), base = '#121010', hi = col('#4a403a'), E = [0.62, 1.4, 2.3];
    /* the mass: full over the top and the front, short at the sides; waves run through it from the front back */
    function vol(th, ph) { var a = Math.abs(ph), top = ss(1.4, 0.4, th) * ss(1.6, 0.25, a), d = V(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)), la = Math.asin(Math.max(-1, Math.min(1, d.x))), al = Math.atan2(d.z, d.y);
      var wave = Math.sin(la * 10 + 1.6 * Math.sin(al * 2.2 + 0.4) + 0.3) ; return 0.006 + 0.02 * top + 0.006 * ss(1.7, 0.8, th) * ss(PI, 1.7, a) + 0.003 * ss(1.7, 1.1, th) + 0.0024 * wave * top * ss(-1.6, 0.2, al); }
    function lf(al, la) { var q = thph(al, la); return capLift(E, vol, q[0], q[1]); }
    L.push(capGeo(K, E, vol, base));
    /* the front: a few broad locks rising from the hairline and sweeping back to his left, the part on his right */
    for (var k = 0; k < 9; k++) { var u = k / 8, la0 = -0.42 + u * 1.0, pts = [], n = 14, w0 = 0.03 + r() * 0.006, al0 = 0.55 - 0.12 * Math.abs(la0 - 0.1);
      for (var i = 0; i <= n; i++) { var t = i / n, al = al0 - t * 1.25, la = la0 + 0.22 * t + 0.05 * Math.sin(t * PI * 1.6 + k);
        sag(K, al, la, lf(al, la) - 0.006 + 0.011 * Math.sin(Math.min(1, t * 1.3) * PI) * (1 - 0.5 * t), o); pts.push(o.clone()); }
      L.push(tube(pts, 36, 8, function (t) { return w0 * (1 - 0.55 * Math.pow(t, 1.6)) + 0.002; }, { thick: function (t) { return 0.011 * Math.sin(Math.min(1, t * 1.5 + 0.08) * PI) * (1 - 0.3 * t) + 0.002; }, up: function (t, P) { return P.clone().normalize(); }, color: function (t, c) { c.set(base).lerp(hi, 0.4 * Math.pow(Math.sin((t * 1.6 + k * 0.17) * PI), 2)); } })); }
    /* the part's side: locks swept down and back over his right temple */
    for (k = 0; k < 3; k++) { var la1 = -0.6 - k * 0.16, pts1 = []; for (i = 0; i <= 10; i++) { var t1 = i / 10, al1 = 0.5 - t1 * 1.4, la11 = la1 - 0.4 * t1; sag(K, al1, la11, lf(al1, la11) - 0.004 + 0.007 * Math.sin(Math.min(1, t1 * 1.4) * PI), o); pts1.push(o.clone()); }
      L.push(tube(pts1, 24, 6, function (t) { return 0.026 * (1 - 0.6 * t * t) + 0.0015; }, { thick: function (t) { return 0.007 * Math.sin(Math.min(1, t * 1.2 + 0.1) * PI) + 0.0015; }, up: function (t, P) { return P.clone().normalize(); }, color: function (t, c) { c.set(base).lerp(hi, 0.25 * Math.sin(t * PI)); } })); }
    return merge(L); }

  function hairOL(K) { var L = [], r = rnd(11), o = V(0, 0, 0), root = col('#2a140b'), mid = col('#552914'), tip = col('#6e3a1a'), E = [0.5, 1.45, 2.2];
    function hc(t, c) { c.copy(root).lerp(mid, Math.min(1, t * 1.8)); if (t > 0.6) c.lerp(tip, ss(0.6, 1, t) * 0.8); }
    function vol(th, ph) { return 0.008 + 0.009 * ss(1.4, 0.3, th); }
    L.push(capGeo(K, E, vol, '#2e170c'));
    var part = 0.05, NL = 56;
    for (var k = 0; k < NL; k++) { var sxs = k % 2 ? 1 : -1, j = Math.floor(k / 2), u = j / (NL / 2 - 1), pts = [];
      var phS = sxs * (part + u * (PI - part)), phE = sxs * (1.0 + u * (PI - 1.0)), front = u < 0.2, drop = front ? 0.13 + r() * 0.03 : 0.15 + r() * 0.045;
      for (var i = 0; i <= 8; i++) { var t = i / 8, th = 0.1 + (1.62 - 0.1) * Math.pow(t, 0.9), ph = phS + (phE - phS) * ss(0, 0.8, t); ell(K, th, ph, capLift(E, vol, th, ph) + 0.002 + 0.016 * ss(0.2, 1, t), o); pts.push(o.clone()); }
      var last = pts[pts.length - 1], dir = V(last.x, 0, last.z).normalize(), y0 = last.y;
      for (i = 1; i <= 8; i++) { var q = i / 8, ou = 0.01 + 0.016 * Math.sin(q * PI * 0.6) - (front ? 0.022 * q * q * q : 0.016 * q * q * q); pts.push(V(last.x + dir.x * ou, y0 - drop * q, last.z + dir.z * ou + (front ? 0.004 * q : 0))); }
      L.push(tube(pts, 44, 6, function (t) { return (0.021 + 0.005 * Math.sin(k * 1.7)) * (1 - 0.9 * Math.pow(t, 3)) + 0.001; }, { thick: function (t) { return 0.0055 * (1 - 0.45 * t) + 0.001; }, up: function (t, P) { return V(P.x, P.y * 0.3, P.z).normalize(); }, color: hc })); }
    /* the bangs: thin, apart, falling to the brows */
    for (k = 0; k < 15; k++) { var ph3 = -0.5 + k / 14 * 1.0, pts3 = []; for (i = 0; i <= 6; i++) { var t3 = i / 6, th3 = 0.32 + t3 * 0.34; ell(K, th3, ph3 * (0.3 + 0.7 * t3) - 0.05 * t3, capLift(E, vol, th3, ph3) + 0.003 + 0.004 * Math.sin(t3 * PI), o); pts3.push(o.clone()); }
      var e = pts3[pts3.length - 1], nrm = e.clone().normalize(); pts3.push(V(e.x + nrm.x * 0.004 - 0.002, e.y - 0.024, e.z + nrm.z * 0.007)); pts3.push(V(e.x + nrm.x * 0.005 - 0.003, e.y - 0.034, e.z + nrm.z * 0.005));
      L.push(tube(pts3, 22, 5, function (t) { return 0.009 * (1 - 0.85 * t * t) + 0.0008; }, { thick: function () { return 0.0018; }, up: function (t, P) { return P.clone().normalize(); }, color: function (t, c) { hc(t * 0.5, c); } })); }
    return merge(L); }

  /* ---------- the glasses: round wire (dark) or a rectangular half-rim (silver) ---------- */
  function glasses(K, kind) { var G = new THREE.Group(), E = K.eye, el = eyeAt(K, 1), er = eyeAt(K, -1), z = el.z + E.r + 0.009, metal = new THREE.MeshStandardMaterial({ color: kind === 'round' ? 0x2a2624 : 0xb8bcc2, roughness: 0.28, metalness: 0.9 }), L = [];
    var lensM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.12, depthWrite: false });
    [el, er].forEach(function (c, i) { var sx = i ? -1 : 1, pts = [], k, n = 40;
      for (k = 0; k <= n; k++) { var a = k / n * PI * 2, x, y; if (kind === 'round') { x = Math.cos(a) * 0.0215; y = Math.sin(a) * 0.0205; } else { var sgn = function (v) { return v < 0 ? -1 : 1; }, ca = Math.cos(a), sa = Math.sin(a), p = 4; x = sgn(ca) * Math.pow(Math.abs(ca), 2 / p) * 0.0245; y = sgn(sa) * Math.pow(Math.abs(sa), 2 / p) * 0.0155; }
        pts.push(V(c.x + x, c.y + y + 0.001, z - Math.abs(x + c.x - sx * 0.0) * 0.05)); }
      L.push(tube(pts, 64, 5, function (t) { return kind === 'round' ? 0.0010 : (Math.sin(t * PI * 2) > 0.1 ? 0.0017 : 0.0007); }));
      var lens = new THREE.Mesh(new THREE.CircleGeometry(1, 32), lensM); lens.scale.set(kind === 'round' ? 0.021 : 0.024, kind === 'round' ? 0.02 : 0.015, 1); lens.position.set(c.x, c.y + 0.001, z - 0.0006); lens.renderOrder = 5; G.add(lens);
      var tx = c.x + sx * (kind === 'round' ? 0.0215 : 0.0245); L.push(tube([V(tx, c.y + 0.006, z - 0.002), V(sx * (K.R[0] + 0.004), c.y + 0.008, z - 0.03), V(sx * (K.R[0] + 0.006), c.y + 0.004, 0.0), V(sx * (K.R[0] + 0.002), c.y - 0.012, -0.022)], 16, 5, function () { return 0.0009; })); });
    L.push(tube([V(el.x - (kind === 'round' ? 0.0205 : 0.0235), el.y + 0.005, z), V(0.004, el.y + 0.009, z + 0.003), V(-0.004, el.y + 0.009, z + 0.003), V(er.x + (kind === 'round' ? 0.0205 : 0.0235), er.y + 0.005, z)], 14, 5, function () { return 0.0009; }));
    G.add(new THREE.Mesh(merge(L), metal)); return G; }

  /* ---------- the whole head ---------- */
  function build(kind, opt) {
    opt = opt || {}; var K = KIND[kind], G = new THREE.Group(), skinM = new THREE.MeshStandardMaterial({ color: K.skin, roughness: 0.58, metalness: 0 }); skinM.name = 'skin';
    var hg = new THREE.SphereGeometry(1, 96, 72), p = hg.attributes.position, d = V(0, 0, 0), o = V(0, 0, 0), i;
    for (i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); surf(K, d, o); p.setXYZ(i, o.x, o.y, o.z); } hg.computeVertexNormals();
    var head = new THREE.Mesh(hg, skinM); head.name = 'styHead'; G.add(head);
    /* the decal: the front of the head again, a hair's breadth out, the painting on it */
    var ix = hg.index.array, I = [], uv = new Float32Array(p.count * 2), n2 = hg.attributes.normal, dp = new Float32Array(p.count * 3);
    for (i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + p.getX(i) / DS; uv[i * 2 + 1] = 0.5 + p.getY(i) / DS; dp[i * 3] = p.getX(i) + n2.getX(i) * 0.0003; dp[i * 3 + 1] = p.getY(i) + n2.getY(i) * 0.0003; dp[i * 3 + 2] = p.getZ(i) + n2.getZ(i) * 0.0003; }
    for (i = 0; i < ix.length; i += 3) { var ok = true; for (var k = 0; k < 3; k++) { var v = ix[i + k]; if (p.getZ(v) < 0.02 || Math.abs(p.getX(v)) > 0.075) ok = false; } if (ok) I.push(ix[i], ix[i + 1], ix[i + 2]); }
    var dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('normal', n2.clone()); dg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); dg.setIndex(I);
    var dm = new THREE.MeshStandardMaterial({ map: decalTex(K, kind), transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); var dec = new THREE.Mesh(dg, dm); dec.renderOrder = 1; G.add(dec);
    /* the nose */ var nd = V(0, -0.03 / K.R[1], 0); nd.z = Math.sqrt(1 - nd.y * nd.y); var np = surf(K, nd.normalize(), V(0, 0, 0)); var nose = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skinM); nose.scale.set(K.nose[0], K.nose[1], K.nose[2]); nose.position.set(0, np.y + 0.001, np.z - K.nose[2] * 0.35); G.add(nose);
    /* the ears */ [-1, 1].forEach(function (sx) { var ed = V(sx, -0.12, -0.05).normalize(), ep = surf(K, ed, V(0, 0, 0)), ear = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), skinM); ear.scale.set(K.ear[2], K.ear[1], K.ear[0]); ear.position.set(ep.x + sx * 0.002, ep.y, ep.z - 0.004); ear.rotation.y = sx * (PI / 2 - K.earOut); G.add(ear);
      var inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color(K.skin).multiplyScalar(0.8), roughness: 0.6 })); inner.scale.set(K.ear[2] * 0.5, K.ear[1] * 0.62, K.ear[0] * 0.6); inner.position.copy(ear.position).add(V(sx * 0.0045, 0, 0.002)); inner.rotation.copy(ear.rotation); G.add(inner); });
    /* the eyes and their lids */ var eyes = [], lids = [], et = eyeTex(kind), eM = new THREE.MeshPhysicalMaterial({ map: et, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    [1, -1].forEach(function (sx) { var E = K.eye, c = eyeAt(K, sx), eye = new THREE.Mesh(new THREE.SphereGeometry(E.r, 32, 24), eM); eye.position.copy(c); G.add(eye); eyes.push(eye);
      var AW = 1.2, eu = function (a) { return Math.asin(E.up) * Math.pow(Math.cos(Math.min(1, Math.abs(a) / AW) * PI * 0.5), 0.7); }, el = function (a) { return Math.asin(E.lo) * Math.pow(Math.cos(Math.min(1, Math.abs(a) / AW) * PI * 0.5), 0.9); };
      var up = new THREE.Mesh(lidGeo(E.r * 1.06, eu, 1), skinM), lo = new THREE.Mesh(lidGeo(E.r * 1.05, el, -1), skinM);
      var pu = new THREE.Group(), pl = new THREE.Group(); pu.position.copy(c); pl.position.copy(c); pu.rotation.z = sx * E.tilt; pl.rotation.z = sx * E.tilt; G.add(pu); G.add(pl); pu.add(up); pl.add(lo);
      /* the line of the upper lid (a lash line; her liner with its wing) */ var LP = [], nL = 18; for (var k2 = 0; k2 <= nL; k2++) { var a = -AW + k2 / nL * AW * 2, e2 = eu(a) - 0.03, q = V(Math.cos(e2) * Math.sin(a) * E.r * 1.075, Math.sin(e2) * E.r * 1.075, Math.cos(e2) * Math.cos(a) * E.r * 1.075); LP.push(q); }
      if (K.liner) { var tipP = LP[sx > 0 ? LP.length - 1 : 0].clone(); var wing = V(tipP.x + sx * 0.0055, tipP.y + 0.0035, tipP.z - 0.003); if (sx > 0) LP.push(wing); else LP.unshift(wing); }
      var lm = new THREE.Mesh(tube(LP, 30, 5, function (t) { var e = K.liner ? (sx > 0 ? t : 1 - t) : 0.5; return (K.liner ? 0.0011 + 0.0011 * Math.sin(Math.min(1, e * 1.1) * PI * 0.8) : 0.0009) * (K.liner && e > 0.9 ? (1 - (e - 0.9) * 8) : 1) + 0.0002; }, { thick: function () { return 0.0006; } }), new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.6 })); pu.add(lm);
      lids.push({ up: up, lo: lo, base: 0, shut: Math.asin(E.up) + Math.asin(E.lo) * 0.8, line: lm }); });
    /* the hair */ var hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'ol' ? 0.42 : 0.36, metalness: 0, side: THREE.DoubleSide }); hm.name = 'hair'; var hair = new THREE.Mesh(kind === 'ol' ? hairOL(K) : hairMax(K), hm); hair.name = 'styHair'; G.add(hair);
    var gl = null; if (opt.glasses) { gl = glasses(K, opt.glasses); G.add(gl); }
    G.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return { group: G, eyes: eyes, lids: lids, hair: hair, glasses: gl, K: K, chinY: -K.R[1] - K.chin, eyeY: K.eye.y };
  }
  function blink(H, k) { H.lids.forEach(function (L) { L.up.rotation.x = L.shut * k; L.line.visible = k < 0.5; }); }
  /* a lid: a shell over the eyeball, its edge along e(a) (a round from the front), covering from there to the pole (sg 1 up, -1 down) */
  function lidGeo(r, eFn, sg) { var NA = 48, NE = 10, P = [], I = [], i, j; for (i = 0; i <= NA; i++) { var a = -PI + i / NA * PI * 2, e0 = eFn(a) * sg;
      for (j = 0; j <= NE; j++) { var e = (e0 + (PI * 0.5 - e0) * Math.pow(j / NE, 1.3)) * sg; P.push(Math.cos(e) * Math.sin(a) * r, Math.sin(e) * r, Math.cos(e) * Math.cos(a) * r); } }
    for (i = 0; i < NA; i++) for (j = 0; j < NE; j++) { var A0 = i * (NE + 1) + j, B0 = (i + 1) * (NE + 1) + j; if (sg > 0) I.push(A0, A0 + 1, B0, B0, A0 + 1, B0 + 1); else I.push(A0, B0, A0 + 1, B0, B0 + 1, A0 + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  return { build: build, blink: blink, KIND: KIND, tube: tube, merge: merge };
})();


/* ===== (v97) PSTY: what Max and the account manager wear besides their clothes, and the hooks that give the drawn figures their bodies =====
   Max: his watch (a steel band, a white dial) on the left wrist; in the cool weather the hood of his olive jacket lying round the back of the
   neck; at the bar a black apron (its strap round the neck). She: the camel cardigan over her top (knitted, its ribbed edges, buttons down
   her left front edge), her black watch; by day the tan crossbody bag and her coffee. The fitting comes from the body (jobsite_people.js). */
var PSTY = (function () {
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); }, PI = Math.PI;
  var FIT = { max: { dy: 0.008, dz: 0.004, s: 1.2 }, ol: { dy: 0.008, dz: 0.004, s: 1.18 } };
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
  /* the hood of his jacket, lying round the back of the neck */
  function hood(bone, N) { if (!bone || !N) return; var m = std(0x5d6034, 0.92), r = N.r + 0.035, b = N.base, P = [];
    for (var k = 0; k <= 16; k++) { var a = -1.3 + k / 16 * 2.6; P.push(V(b.x + Math.sin(a) * r, b.y - 0.018 - 0.01 * Math.cos(a * 0.8), b.z - Math.cos(a) * r * 0.95)); }
    var roll = new THREE.Mesh(STYH.tube(P, 40, 10, function (t) { return 0.022 * (0.6 + 0.4 * Math.sin(t * PI)); }, { thick: function (t) { return 0.016 * (0.6 + 0.4 * Math.sin(t * PI)); }, up: V(0, 1, 0) }), m); bone.add(roll);
    var sack = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); sack.scale.set(0.1, 0.075, 0.03); sack.position.set(b.x, b.y - 0.07, b.z - r - 0.004); sack.rotation.x = 0.25; bone.add(sack); }
  function apronStrap(bone, N) { if (!bone || !N) return; var r = N.r + 0.012, b = N.base, P = []; for (var k = 0; k <= 14; k++) { var a = -1.6 + k / 14 * 3.2; P.push(V(b.x + Math.sin(a) * r, b.y - 0.02 + 0.01 * Math.cos(a), b.z - Math.cos(a) * r)); }
    P.unshift(V(b.x + 0.075, b.y - 0.1, b.z + N.r + 0.03)); P.push(V(b.x - 0.075, b.y - 0.1, b.z + N.r + 0.03)); bone.add(new THREE.Mesh(STYH.tube(P, 40, 5, function () { return 0.009; }, { thick: function () { return 0.002; }, up: function (t, p) { return V(p.x - b.x, 0, p.z - b.z).normalize(); } }), std(0x17171a, 0.8))); }
  /* the cardigan's knit: a soft jersey of the camel wool, the ribbing darker */
  var KT = null;
  function knit() { if (KT) return KT; var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
    for (var j = 0; j < 128; j += 4) for (var i = 0; i < 128; i += 4) { g.strokeStyle = 'rgba(80,50,20,0.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(i + 0.5, j + 0.5); g.lineTo(i + 2, j + 3.5); g.lineTo(i + 3.5, j + 0.5); g.stroke(); }
    KT = new THREE.CanvasTexture(c); KT.wrapS = KT.wrapT = THREE.RepeatWrapping; KT.repeat.set(14, 10); KT.encoding = THREE.sRGBEncoding; return KT; }
  function cardiButtons(sp2, sp1, prep) { (prep.btn || []).forEach(function (b) { var m = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.003, 14), std(0x6a4528, 0.45)); m.rotation.x = PI / 2; m.position.copy(b.p); (b.bone === 'spine_01' ? sp1 : sp2).add(m); }); }
  function bag(pel, sp3, prep) { if (prep.strap && prep.strap.length > 2) sp3.add(new THREE.Mesh(STYH.tube(prep.strap, 30, 5, function () { return 0.0085; }, { thick: function () { return 0.0018; }, up: V(0, 0, 1) }), std(0x8a5a32, 0.55)));
    if (!prep.bagAt) return; var g = new THREE.Group(), mb = std(0xb07a4a, 0.5); var body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.05), mb); g.add(body); var flap = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.07, 0.052), std(0xa06c3e, 0.5)); flap.position.set(0, 0.026, 0.001); g.add(flap);
    var clasp = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.004), std(0xc9a65a, 0.3, 0.8)); clasp.position.set(0, -0.006, 0.028); g.add(clasp); g.position.copy(prep.bagAt); g.rotation.y = -0.25; pel.add(g); }
  /* her coffee: the cup with its sleeve and lid, in the right hand */
  function cup(hand) { var g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.115, 20), std(0xf3f0e9, 0.45)));
    var sl = new THREE.Mesh(new THREE.CylinderGeometry(0.0368, 0.0322, 0.045, 20, 1, true), std(0x9a6c40, 0.8)); g.add(sl); var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.01, 20), std(0xfafaf8, 0.4)); lid.position.y = 0.062; g.add(lid);
    g.position.set(0.0, 0.07, 0.04); g.rotation.set(0, 0, 0); g.name = 'cup'; hand.add(g); return g; }
  /* every frame: the blink, the eyes following the head's turn */
  function tick(H, dt, pz) { H.bt = (H.bt == null ? 2 + Math.random() * 3 : H.bt) - dt; var k = 0; if (H.bt < 0.16) k = H.bt > 0.08 ? (0.16 - H.bt) / 0.08 : Math.max(0, H.bt / 0.08); if (H.bt <= 0) H.bt = 2.5 + Math.random() * 3.5; STYH.blink(H, k);
    var la = (pz && pz.look) || 0; H.eyes.forEach(function (e) { e.rotation.y = la * 0.25; }); if (H.cup) H.cup.visible = true; }
  return { FIT: FIT, skin: skin, head: head, watch: watch, hood: hood, apronStrap: apronStrap, knit: knit, cardiButtons: cardiButtons, bag: bag, cup: cup, tick: tick };
})();

/* the drawn Max and the drawn account manager get their bodies (the drawn ones stay where the models cannot be had) */
(function () {
  if (typeof MAX === 'undefined' || typeof JOBP === 'undefined' || !JOBP.realize) return;
  var _b = MAX.build, _bo = MAX.buildOL, _so = MAX.setOutfit;
  MAX.build = function (opt) { var A = _b.apply(this, arguments); try { JOBP.realize(A, { key: opt && opt.outfit === 'jacket' ? 'max_cool' : 'max_warm', apron: !!(opt && opt.apron) }); } catch (e) { if (window.ISLE_TEST) throw e; } return A; };
  MAX.buildOL = function (opt) { var A = _bo.apply(this, arguments); try { JOBP.realize(A, { key: opt && opt.look === 'casual' ? 'ol_casual' : 'ol_day' }); } catch (e) { if (window.ISLE_TEST) throw e; } return A; };
  MAX.setOutfit = function (A, k) { var r = _so.apply(this, arguments); try { if (A && A.real && /^max_/.test(A.real.key)) JOBP.relook(A, k === 'jacket' ? 'max_cool' : 'max_warm'); } catch (e) { if (window.ISLE_TEST) throw e; } return r; };
})();
