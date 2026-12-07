/* ===== [jobsite_people.js] ===== */
/* ===== (v95) The people of the jobsites: realistic bodies and human motion =====
   The workers at the four practice sites of AUTO's training grounds (a man at the roof and the facade sites, a woman at the concrete and the
   floor sites) and the lead trainers at the offices' doors are drawn as realistic people: two original, parametric Japanese adults of 35 — a
   man of 1.71 m and a woman of 1.58 m — built with the owner's character pipeline from CC0 data (body, skeleton and skin weights MPFB2; skin,
   hair, brows, lashes, eyes, clothes MakeHuman; the skin a blend of the data set's young and middle-aged Asian skins), skinned on a 53-bone
   skeleton (tools/chars/README.md) — and moved by the motion system of the owner's character project: the limbs as two-bone chains that only bend about their own hinge,
   the legs solved towards motion-captured walking and running cycles (CMU, data_motion.js) with the planted feet held where they came down,
   the pelvis solved from the soles so the lower foot stands on the ground, the forearm turned to its relaxed rotation (palm to the thigh,
   thumb forwards) and the fingers loosely curled. Only the people and their movement are taken over: they keep the work they had (standing
   at their mock-up, at the door) and the jobsite's clothes and equipment — the work suit in its colour (the casual clothes of the model
   recoloured, long sleeves added over the bare forearms), the high-visibility vest with two reflective bands, safety boots in a dark colour,
   and the hard hat (an original shape fitted to the head, the hair hidden under it) where the figure wore one.
   The models are script files beside the page (chars/worker_m.js, worker_f.js: the binary glTF of tools/chars/ in base64, written by build.py
   — a script is served by every host of the page, the published artifact included, and loads from a page opened as a file), added when the
   first such figure is made. Until they arrive — and for good where they cannot (a network that fails, the lowest quality tier, a file over
   budget or not a glTF) — the figure keeps its drawn body, so nothing depends on the download.
   (v97) The same bodies and motion carry two more people, drawn in the stylised manner of the owner's own references: Max (in each of his
   four places) and the software company's account manager (on her bench and on the lawn). Their bodies and clothes come from the same
   pipeline (chars/max_warm.js, max_cool.js: a dark tee with joggers, or an olive jacket over a black shirt; chars/ol_casual.js, ol_day.js:
   a black top with jeans, or a black dress), the realistic head left out; their heads, hair, glasses and the rest are sculpted in code
   (people_style.js). They also sit (on a bench, on the grass), wave, hold an umbrella and turn their heads. */
var JOBP = (function () {
  var FILES = { m: 'chars/worker_m.js', f: 'chars/worker_f.js', max_warm: 'chars/max_warm.js', max_cool: 'chars/max_cool.js', ol_casual: 'chars/ol_casual.js', ol_day: 'chars/ol_day.js' }, WALK = { m: 'walkA', f: 'walkB' };
  var SEXOF = { m: 'm', f: 'f', max_warm: 'm', max_cool: 'm', ol_casual: 'f', ol_day: 'f' }, STYLOF = { max_warm: 'max', max_cool: 'max', ol_casual: 'ol', ol_day: 'ol' };
  var BUDGET = { tris: 40000, bones: 70, bytes: 3 * 1024 * 1024 };
  var NEED = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'];
  ['l', 'r'].forEach(function (s) { ['clavicle_', 'upperarm_', 'lowerarm_', 'hand_', 'middle_01_', 'index_01_', 'pinky_01_', 'thigh_', 'calf_', 'foot_'].forEach(function (b) { NEED.push(b + s); }); });
  var FINGERS = ['index', 'middle', 'ring', 'pinky'], NO_SHADOW = { eyes: 1, brows: 1, lashes: 1 };
  var ST = {}, LOG = [];
  function log(w) { if (LOG.length < 60) LOG.push([Math.round(performance.now()), w]); }

  /* ---------- small maths ---------- */
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function damp(a, b, l, dt) { return a + (b - a) * (1 - Math.exp(-l * dt)); }
  function V() { return new THREE.Vector3(); } function Q() { return new THREE.Quaternion(); }
  var AX = new THREE.Vector3(1, 0, 0);
  var _d = V(), _p = V(), _n = V(), _c = V(), _v = V(), _w = V(), _q = Q(), _m = new THREE.Matrix4(), _e = new THREE.Euler();
  function rotX(out, v, a) { var c = Math.cos(a), s = Math.sin(a); return out.set(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }

  /* ---------- the captured cycles (data_motion.js): decoded once, sampled by phase ---------- */
  var N = JOBP_MOTION.samples, CLIPS = {};
  function f32(a) { return new Float32Array(a); }
  function decode(key, c) {
    function side(s) { var o = {}; ['ank', 'knee', 'foot', 'toe', 'heel', 'ball', 'upper', 'fore'].forEach(function (k) { o[k] = f32(c[s][k]); });
      /* mean arm directions over the stride: shorter steps swing the arms less */
      o.meanU = V(); o.meanF = V(); for (var i = 0; i < N; i++) { o.meanU.x += o.upper[i * 3]; o.meanU.y += o.upper[i * 3 + 1]; o.meanU.z += o.upper[i * 3 + 2]; o.meanF.x += o.fore[i * 3]; o.meanF.y += o.fore[i * 3 + 1]; o.meanF.z += o.fore[i * 3 + 2]; }
      o.meanU.normalize(); o.meanF.normalize(); return o; }
    return { key: key, id: c.id, T: c.T, v: c.v, ankleFlat: c.ankleFlat, hip: f32(c.hip), pelvis: f32(c.pelvis), spine: f32(c.spine), l: side('l'), r: side('r') };
  }
  Object.keys(JOBP_MOTION.clips).forEach(function (k) { CLIPS[k] = decode(k, JOBP_MOTION.clips[k]); });
  function poseSide() { return { ank: V(), knee: V(), foot: Q(), toe: 0, heel: 0, ball: 0, upper: V(), fore: V() }; }
  function makePose() { return { hip: V(), pelvis: Q(), spine: [Q(), Q(), Q(), Q(), Q()], l: poseSide(), r: poseSide() }; }
  /* Catmull-Rom through the samples (the stride loops); quaternions: normalised linear blend between neighbours */
  function cr(a, i0, i1, i2, i3, k, t) { var p0 = a[i0 + k], p1 = a[i1 + k], p2 = a[i2 + k], p3 = a[i3 + k], t2 = t * t, t3 = t2 * t;
    return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3); }
  var _qa = Q(), _qb = Q();
  function vec(out, a, idx, t) { var w = 3; return out.set(cr(a, idx[0] * w, idx[1] * w, idx[2] * w, idx[3] * w, 0, t), cr(a, idx[0] * w, idx[1] * w, idx[2] * w, idx[3] * w, 1, t), cr(a, idx[0] * w, idx[1] * w, idx[2] * w, idx[3] * w, 2, t)); }
  function quat(out, a, i1, i2, t, w, off) { w = w || 4; off = off || 0; _qa.fromArray(a, i1 * w + off); _qb.fromArray(a, i2 * w + off); if (_qa.dot(_qb) < 0) _qb.set(-_qb.x, -_qb.y, -_qb.z, -_qb.w);
    return out.set(_qa.x + (_qb.x - _qa.x) * t, _qa.y + (_qb.y - _qa.y) * t, _qa.z + (_qb.z - _qa.z) * t, _qa.w + (_qb.w - _qa.w) * t).normalize(); }
  function lin(a, i1, i2, t) { return a[i1] + (a[i2] - a[i1]) * t; }
  /* the pose of clip c at phase u (0..1, one stride from a left foot strike); amp: step length relative to the capture */
  function samplePose(c, u, out, amp) {
    if (amp == null) amp = 1; var x = (((u % 1) + 1) % 1) * N, i1 = Math.floor(x) % N, t = x - Math.floor(x), i0 = (i1 + N - 1) % N, i2 = (i1 + 1) % N, i3 = (i1 + 2) % N, idx = [i0, i1, i2, i3];
    vec(out.hip, c.hip, idx, t); out.hip.z *= amp; quat(out.pelvis, c.pelvis, i1, i2, t);
    for (var k = 0; k < 5; k++) quat(out.spine[k], c.spine, i1, i2, t, 20, k * 4);
    ['l', 'r'].forEach(function (s) { var S = c[s], o = out[s];
      vec(o.ank, S.ank, idx, t); o.ank.z *= amp; vec(o.knee, S.knee, idx, t).normalize(); quat(o.foot, S.foot, i1, i2, t);
      o.toe = lin(S.toe, i1, i2, t); o.heel = lin(S.heel, i1, i2, t); o.ball = lin(S.ball, i1, i2, t);
      vec(o.upper, S.upper, idx, t); vec(o.fore, S.fore, idx, t);
      if (amp !== 1) { o.upper.sub(S.meanU).multiplyScalar(amp).add(S.meanU); o.fore.sub(S.meanF).multiplyScalar(amp).add(S.meanF); }
      o.upper.normalize(); o.fore.normalize(); });
    return out;
  }
  function blendPose(a, b, w, out) {
    out.hip.copy(a.hip).lerp(b.hip, w); out.pelvis.copy(a.pelvis).slerp(b.pelvis, w); for (var k = 0; k < 5; k++) out.spine[k].copy(a.spine[k]).slerp(b.spine[k], w);
    ['l', 'r'].forEach(function (s) { var A = a[s], B = b[s], o = out[s]; o.ank.copy(A.ank).lerp(B.ank, w); o.knee.copy(A.knee).lerp(B.knee, w).normalize(); o.foot.copy(A.foot).slerp(B.foot, w);
      o.toe = A.toe + (B.toe - A.toe) * w; o.heel = A.heel + (B.heel - A.heel) * w; o.ball = A.ball + (B.ball - A.ball) * w; o.upper.copy(A.upper).lerp(B.upper, w).normalize(); o.fore.copy(A.fore).lerp(B.fore, w).normalize(); });
    return out;
  }
  function contactAt(c, s, u) { var i = Math.round((((u % 1) + 1) % 1) * N) % N; return Math.max(c[s].heel[i], c[s].ball[i]); }

  /* ---------- the files ---------- */
  function canLoad() { return !window.JOBP_OFF && !!THREE.GLTFLoader && !!THREE.SkeletonUtils && (!!window.JOBP_FORCE || !(window.LUNA && LUNA.quality && LUNA.quality() < 1)); } // the lowest quality tier keeps the drawn figures (JOBP_FORCE: the tests, which run at that tier)
  function load(key, cb) { var sex = key;
    var S = ST[key] || (ST[key] = { st: 'idle', cbs: [] }); if (S.st === 'ok' || S.st === 'fail') return cb(S);
    S.cbs.push(cb); if (S.st === 'loading') return; S.st = 'loading'; log('load ' + sex);
    function done(err, gltf) { if (err) { S.st = 'fail'; S.why = String(err && err.message || err); log('fail ' + sex + ' ' + S.why); } else { try { S.prep = prepModel(gltf, sex); S.st = 'ok'; log('ok ' + sex); } catch (e) { S.st = 'fail'; S.why = String(e && e.message || e); log('refused ' + sex + ' ' + S.why); } }
      var L = S.cbs; S.cbs = []; L.forEach(function (f) { try { f(S); } catch (e) { if (window.ISLE_TEST) throw e; } }); }
    var tm = setTimeout(function () { done(new Error('timed out')); done = function () {}; }, 120000);
    function got() { clearTimeout(tm); if (this && this.parentNode) this.parentNode.removeChild(this); try { var b64 = window.JOBP_GLB && JOBP_GLB[sex]; if (!b64) throw new Error('the model file brought no model'); if (b64.length * 0.75 > BUDGET.bytes) throw new Error('model file too large');
      var bin = atob(b64), n = bin.length, u8 = new Uint8Array(n); for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i); JOBP_GLB[sex] = null; var buf = u8.buffer;
      var dv = new DataView(buf); if (n < 20 || dv.getUint32(0, true) !== 0x46546C67 || dv.getUint32(4, true) !== 2) throw new Error('not a glTF 2 binary file');
      if (dv.getUint32(8, true) !== n) throw new Error('incomplete file');
      new THREE.GLTFLoader().parse(buf, '', function (g) { done(null, g); }, function (e) { done(e || new Error('parse')); }); } catch (e) { done(e); } }
    try { var s = document.createElement('script'); s.src = FILES[sex]; s.async = true; s.onload = got; s.onerror = function () { clearTimeout(tm); done(new Error('could not load ' + FILES[sex])); }; document.head.appendChild(s); } catch (e) { clearTimeout(tm); done(e); }
  }

  /* ---------- materials ---------- */
  /* skin: wrapped diffuse per colour channel, a cheap stand-in for subsurface scattering — light reaches a little past the terminator, red furthest */
  var SKIN_DIFFUSE = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );';
  var SKIN_WRAP = '#ifdef SKIN_WRAP\n\tvec3 wrapW = vec3( 0.40, 0.17, 0.11 );\n\tvec3 wrapIrr = clamp( ( vec3( dot( geometry.normal, directLight.direction ) ) + wrapW ) / ( ( 1.0 + wrapW ) * ( 1.0 + wrapW ) ), 0.0, 1.0 ) * directLight.color;\n\treflectedLight.directDiffuse += wrapIrr * BRDF_Lambert( material.diffuseColor );\n\t#else\n\t' + SKIN_DIFFUSE + '\n\t#endif';
  function tuneMaterial(mt) {
    if (!mt) return; if (mt.alphaTest > 0) mt.alphaToCoverage = true;
    if (mt.name === 'hair') { mt.shadowSide = THREE.DoubleSide; mt.envMapIntensity = 0.6; }
    if (mt.name === 'skin') { mt.envMapIntensity = 0.7; var ch = THREE.ShaderChunk.lights_physical_pars_fragment;
      if (ch.indexOf(SKIN_DIFFUSE) >= 0) { mt.defines = Object.assign({}, mt.defines || {}, { SKIN_WRAP: '' }); mt.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', ch.replace(SKIN_DIFFUSE, SKIN_WRAP)); }; mt.customProgramCacheKey = function () { return 'jobp-skin-wrap-1'; }; } }
  }
  /* the vest's fabric: fluorescent orange with two bands of silver-grey reflective tape round the body (v from the hem up) */
  /* u: how far round the body from the middle of the front (0) to the middle of the back (1), the same on both sides (no seam); v: the height from
     the hem. The alpha cuts a clean hem and a V-neck that rises to the shoulders (the clothes' own triangles leave a ragged edge there), soft over
     a texel so the cut is smooth */
  var VEST_TEX = {};
  function vestTex(hex) { if (VEST_TEX[hex]) return VEST_TEX[hex]; var W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'), col = new THREE.Color(hex), x, y;
    g.fillStyle = '#' + col.getHexString(); g.fillRect(0, 0, W, H); g.fillStyle = '#cfd3d6'; [[0.2, 0.29], [0.56, 0.65]].forEach(function (b) { g.fillRect(0, Math.round(H * (1 - b[1])), W, Math.round(H * (b[1] - b[0]))); });
    g.fillStyle = 'rgba(0,0,0,.05)'; for (y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
    var im = g.getImageData(0, 0, W, H), D = im.data; for (x = 0; x < W; x++) { var d = (x + 0.5) / W / 2, top = d <= 0.25 ? 0.72 + 1.12 * d : 1.0 - (d - 0.25) * 0.4;
      for (y = 0; y < H; y++) { var v = 1 - (y + 0.5) / H, a = clamp(Math.min(top - v, v - 0.035) * H + 0.5, 0, 1); D[(y * W + x) * 4 + 3] = Math.round(255 * a); } } g.putImageData(im, 0, 0);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return (VEST_TEX[hex] = t); }

  /* ---------- the jobsite's clothes, made once per model from its own meshes ---------- */
  function boneIdx(mesh, names) { var o = {}; mesh.skeleton.bones.forEach(function (b, i) { names.forEach(function (n) { if (b.name.indexOf(n) === 0) o[i] = 1; }); }); return o; }
  function comp(attr, i, k) { return k === 0 ? attr.getX(i) : k === 1 ? attr.getY(i) : k === 2 ? attr.getZ(i) : attr.getW(i); }
  function weightOf(geo, i, set) { var si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, s = 0; for (var k = 0; k < 4; k++) if (set[comp(si, i, k)]) s += comp(sw, i, k); return s; }
  /* where a vertex is in the rest pose, in the world: the skinning applied (three r147's boneTransform takes the vertex position in `target`).
     The models are quantised: their vertices are kept in grid units and the skin's inverse bind matrices carry the scale back to metres */
  function restAt(mesh, i, out) { out.fromBufferAttribute(mesh.geometry.attributes.position, i); mesh.boneTransform(i, out); return out.applyMatrix4(mesh.matrixWorld); }
  function unitScale(mesh) { var n = mesh.geometry.attributes.position.count, a = V(), b = V(), c = V(), d = V(), j = Math.floor(n / 2); restAt(mesh, 0, a); restAt(mesh, j, b); c.fromBufferAttribute(mesh.geometry.attributes.position, 0); d.fromBufferAttribute(mesh.geometry.attributes.position, j); return a.distanceTo(b) / Math.max(1e-9, c.distanceTo(d)); }
  /* a shell over chosen triangles of a skinned mesh: the same skinning, pushed out along the normals by `off` metres. alphaOf (optional) gives
     each vertex an alpha that runs smoothly across the edge wanted (from the skin weights, which change smoothly over the body): the triangles
     the edge crosses are kept and cut inside by the alpha test, so the edge is a smooth line, not the steps of whole triangles */
  function soft(x, w) { return clamp(x / w + 0.5, 0, 1); }
  function shell(mesh, keep, off, uvOf, alphaOf) {
    var geo = mesh.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, ix = geo.index, nT = (ix ? ix.count : pos.count) / 3;
    var map = {}, P = [], Nn = [], UV = [], SI = [], SW = [], CO = [], I = [], n = 0, sc = unitScale(mesh), p = V(), q = V(), wp = V(), al = {};
    function aOf(v) { if (al[v] == null) al[v] = alphaOf(v); return al[v]; }
    for (var t = 0; t < nT; t++) { var a = ix ? ix.getX(t * 3) : t * 3, b = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, c = ix ? ix.getX(t * 3 + 2) : t * 3 + 2; if (!keep(a) || !keep(b) || !keep(c)) continue; if (alphaOf && Math.max(aOf(a), aOf(b), aOf(c)) < 0.5) continue;
      [a, b, c].forEach(function (v) { if (map[v] == null) { map[v] = n++; p.fromBufferAttribute(pos, v); q.fromBufferAttribute(nor, v).normalize(); p.addScaledVector(q, off / sc); P.push(p.x, p.y, p.z); Nn.push(q.x, q.y, q.z);
        if (uvOf) { var uv = uvOf(restAt(mesh, v, wp)); UV.push(uv[0], uv[1]); } if (alphaOf) CO.push(1, 1, 1, aOf(v));
        for (var k = 0; k < 4; k++) { SI.push(comp(si, v, k)); SW.push(comp(sw, v, k)); } } I.push(map[v]); }); }
    if (!I.length) return null; var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); if (UV.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); if (CO.length) g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 4));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  function prepModel(gltf, key) { var sex = SEXOF[key] || key;
    var scene = gltf.scene, B = {}, tris = 0, bones = 0, meshes = {}; scene.updateMatrixWorld(true); scene.traverse(function (o) { if (o.isSkinnedMesh) o.skeleton.update(); });
    scene.traverse(function (o) { if (o.isBone) { B[o.name] = o; bones++; } if (o.isSkinnedMesh) { meshes[o.name] = o; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
    NEED.forEach(function (n) { if (!B[n]) throw new Error('model has no bone "' + n + '"'); });
    if (!meshes.body) throw new Error('model has no body'); if (tris > BUDGET.tris) throw new Error('model has ' + tris + ' triangles'); if (bones > BUDGET.bones) throw new Error('model has ' + bones + ' bones');
    var pelvisY = B.pelvis.getWorldPosition(V()).y, out = { gltf: gltf, tris: tris, bones: bones, height: (gltf.parser && gltf.parser.json.extras && gltf.parser.json.extras.height_m) || (sex === 'f' ? 1.64 : 1.76) };
    /* the vest: the torso of the clothes from the belt up — no sleeves (arm holes), no collar — 9 mm out */
    var O = meshes.outfit; if (O) { var cx = B.spine_02.getWorldPosition(V()).x, cz = B.spine_02.getWorldPosition(V()).z, g = O.geometry, ARM = boneIdx(O, ['upperarm_', 'lowerarm_', 'hand_']), LEG = boneIdx(O, ['thigh_', 'calf_', 'foot_']), NECK = boneIdx(O, ['neck_', 'head']), wp = V(), y0 = pelvisY + 0.03, y1 = -1e9;
      var ok = function (v) { if (weightOf(g, v, ARM) > 0.22 || weightOf(g, v, LEG) > 0.3 || weightOf(g, v, NECK) > 0.25) return false; return restAt(O, v, wp).y >= y0; };
      for (var v = 0; v < g.attributes.position.count; v++) if (ok(v)) y1 = Math.max(y1, wp.y);
      out.vest = shell(O, function (v) { return weightOf(g, v, ARM) <= 0.6 && weightOf(g, v, LEG) <= 0.7 && restAt(O, v, wp).y >= y0 - 0.04; }, 0.009, function (p) { return [Math.abs(Math.atan2(p.x - cx, p.z - cz)) / Math.PI, clamp((p.y - y0) / Math.max(0.05, y1 - y0), 0, 1)]; }, function (v) { return Math.min(soft(0.3 - weightOf(g, v, ARM), 0.12), soft(0.45 - weightOf(g, v, LEG), 0.15)); }); out.vestRange = [y0, y1]; }
    /* long sleeves: the bare arm between the short sleeve and the wrist, 4 mm out */
    var Bd = meshes.body; { var gb = Bd.geometry, AR = boneIdx(Bd, ['upperarm_', 'lowerarm_']), HA = boneIdx(Bd, ['hand_', 'thumb_', 'index_', 'middle_', 'ring_', 'pinky_']);
      out.sleeves = shell(Bd, function (v) { return weightOf(gb, v, AR) >= 0.35 && weightOf(gb, v, HA) < 0.7; }, 0.004, null, function (v) { return Math.min(soft(weightOf(gb, v, AR) - 0.5, 0.1), soft(0.3 - weightOf(gb, v, HA), 0.12)); }); }
    /* the hard hat, fitted to the skull: the head's vertices in the head bone's frame */
    var HD = boneIdx(Bd, ['head']), hinv = new THREE.Matrix4().copy(B.head.matrixWorld).invert(), bb = new THREE.Box3(), pp = V(); for (var i = 0; i < Bd.geometry.attributes.position.count; i++) { if (weightOf(Bd.geometry, i, HD) < 0.6) continue; restAt(Bd, i, pp).applyMatrix4(hinv); bb.expandByPoint(pp); }
    out.head = bb.isEmpty() ? null : { cx: (bb.min.x + bb.max.x) / 2, cz: (bb.min.z + bb.max.z) / 2, rx: (bb.max.x - bb.min.x) / 2, rz: (bb.max.z - bb.min.z) / 2, top: bb.max.y, bottom: bb.min.y };
    if (STYLOF[key]) prepStyl(out, key, B, meshes, pelvisY);
    return out;
  }
  /* (v97, v98) the stylised people: the realistic head taken out of the body (the sculpted head takes its place on the head bone), and what
     their clothes need from the body: the wrist for the watch, the neck for the hood and the apron's strap, the cardigan's shells, the apron,
     the dress's skirt, where the tee's mark, the pocket, the buttons and the bag's strap lie */
  function prepStyl(out, key, B, meshes, pelvisY) {
    var Bd = meshes.body, g = Bd.geometry, HD = boneIdx(Bd, ['head']), ix = g.index, keep = [], i, k;
    for (i = 0; i < ix.count; i += 3) { var a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (Math.min(weightOf(g, a, HD), weightOf(g, b, HD), weightOf(g, c, HD)) > 0.45) continue; keep.push(a, b, c); }
    g.setIndex(keep); out.headHidden = (ix.count - keep.length) / 3;
    var wp = V(), inv = function (bn) { return new THREE.Matrix4().copy(B[bn].matrixWorld).invert(); };
    /* the wrists: the radius of the arm just above the hand, in the forearm's frame */
    out.wrist = {}; ['l', 'r'].forEach(function (sd) { var HA = boneIdx(Bd, ['hand_' + sd]), mi = inv('lowerarm_' + sd), L = B['hand_' + sd].position.length(), ax = B['hand_' + sd].position.clone().normalize(), rr = [], p = V();
      for (var v = 0; v < g.attributes.position.count; v++) { var w = weightOf(g, v, HA); if (w < 0.05 || w > 0.45) continue; restAt(Bd, v, p).applyMatrix4(mi); var along = p.dot(ax); if (along < L * 0.86 || along > L * 1.02) continue; rr.push(p.clone().addScaledVector(ax, -along).length()); }
      rr.sort(function (x, y) { return x - y; }); out.wrist[sd] = { r: rr.length ? rr[Math.floor(rr.length * 0.75)] : 0.03, len: L, axis: ax }; });
    /* the neck: its base and radius in the upper chest's frame */
    var NK = boneIdx(Bd, ['neck_']), m3 = inv('spine_03'), nb = B.neck_01.position.clone(), nr = [], q = V();
    for (i = 0; i < g.attributes.position.count; i++) { if (weightOf(g, i, NK) < 0.5) continue; restAt(Bd, i, q).applyMatrix4(m3); nr.push(Math.hypot(q.x - nb.x, q.z - nb.z)); }
    nr.sort(function (x, y) { return x - y; }); out.neck = { base: nb, r: nr.length ? nr[Math.floor(nr.length * 0.6)] : 0.06 };
    /* her ankles are bare (the references): the socks of the shoes' model, a patch of their own on its sheet, are taken out */
    if (STYLOF[key] === 'ol' && meshes.shoes && meshes.shoes.geometry.attributes.uv && meshes.shoes.geometry.index) { var gs = meshes.shoes.geometry, uvs = gs.attributes.uv, is = gs.index, ks = [], sock = function (v) { return uvs.getX(v) > 0.772 && uvs.getY(v) > 0.85; };
      for (i = 0; i < is.count; i += 3) { var s0 = is.getX(i), s1 = is.getX(i + 1), s2 = is.getX(i + 2); if (sock(s0) && sock(s1) && sock(s2)) continue; ks.push(s0, s1, s2); } out.socksOut = (is.count - ks.length) / 3; gs.setIndex(ks); }
    var O = meshes.outfit; if (!O) return; var go = O.geometry, nO = go.attributes.position.count, cx = B.spine_02.getWorldPosition(V()).x, cz = B.spine_02.getWorldPosition(V()).z, ARM = boneIdx(O, ['upperarm_', 'lowerarm_', 'hand_']), LEG = boneIdx(O, ['thigh_', 'calf_', 'foot_']), NECK = boneIdx(O, ['neck_', 'head']);
    var sh = B.upperarm_l.getWorldPosition(V()).y, kn = B.calf_l.getWorldPosition(V()).y, hipY = B.thigh_l.getWorldPosition(V()).y;
    /* the rest positions of the clothes, once */ var RP = []; for (i = 0; i < nO; i++) RP.push(restAt(O, i, V()));
    function pick(test, score) { var best = null, bs = -1e9; for (var v = 0; v < nO; v++) { var p = RP[v]; if (!test(p, v)) continue; var sc = score(p, v); if (sc > bs) { bs = sc; best = p; } } return best ? best.clone() : null; }
    function front(x, y, off) { var p = pick(function (p, v) { return Math.abs(p.x - x) < 0.014 && Math.abs(p.y - y) < 0.014 && weightOf(go, v, ARM) < 0.3; }, function (p) { return p.z; }); return p ? p.add(V().set(0, 0, off)) : null; }
    if (STYLOF[key] === 'ol') { /* the cardigan: over the top from the hips up (its sleeves included), and over the bare arms down to the wrists. u: round the body from the middle of the front, v: up from below the hem to the shoulders — its front opening and its hem are cut by the cloth's painting */
      var day = key === 'ol_day', co = day ? 0.015 : 0.011, y0 = day ? hipY + 0.078 : pelvisY - 0.005, y1 = sh + 0.075, u = function (p) { return [Math.abs(Math.atan2(p.x - cx, p.z - cz)) / Math.PI, clamp((p.y - y0) / (y1 - y0), 0, 1)]; };
      /* over the dress it ends at the waist, on the skirt's top; its hem is the painting's (the triangles run on below it, so the edge is not theirs) */
      out.cardigan = shell(O, function (v) { return weightOf(go, v, NECK) < 0.5 && RP[v].y >= y0 - 0.075; }, co, u, function (v) { return soft(0.42 - weightOf(go, v, NECK), 0.15); });
      var gb = Bd.geometry, AR = boneIdx(Bd, ['upperarm_', 'lowerarm_']), HA2 = boneIdx(Bd, ['hand_', 'thumb_', 'index_', 'middle_', 'ring_', 'pinky_']);
      out.cardArms = shell(Bd, function (v) { return weightOf(gb, v, AR) >= 0.3 && weightOf(gb, v, HA2) < 0.75; }, 0.01, null, function (v) { return Math.min(soft(weightOf(gb, v, AR) - 0.45, 0.1), soft(0.28 - weightOf(gb, v, HA2), 0.1)); });
      /* the buttons down her left front edge, and the bag's strap from her left shoulder across to her right hip */
      var m2 = inv('spine_02'), m1 = inv('spine_01'); out.btn = [];
      for (k = 0; k < 4; k++) { var yb2 = y0 + 0.07 + k * (sh - 0.2 - y0 - 0.07) / 3, rb = pick(function (p) { return Math.abs(p.y - yb2) < 0.014 && p.z > cz; }, function (p) { return -Math.abs(Math.abs(Math.atan2(p.x - cx, p.z - cz)) / Math.PI - 0.105) + (p.x > cx ? 0 : -9); }); if (rb) out.btn.push({ bone: k < 2 ? 'spine_01' : 'spine_02', p: rb.add(V().set(0, 0, co + 0.003)).applyMatrix4(k < 2 ? m1 : m2) }); }
      var ls = B.upperarm_l.getWorldPosition(V()), rh = B.thigh_r.getWorldPosition(V()), m3b = inv('spine_03'); out.strap = [];
      for (k = 0; k <= 8; k++) { var tt = k / 8, x2 = ls.x - 0.05 + (rh.x - 0.03 - (ls.x - 0.05)) * tt, y2 = ls.y + 0.02 + (rh.y + 0.1 - ls.y - 0.02) * tt, f2 = front(x2, y2, 0.02); if (f2) out.strap.push(f2.applyMatrix4(m3b)); }
      out.bagAt = V(rh.x - 0.08, rh.y + 0.06, cz + 0.03).applyMatrix4(inv('pelvis'));
      if (key === 'ol_day') out.skirt = skirtGeo(O, B, RP, go, cx, cz, hipY + 0.11, kn + 0.04); }
    else { /* the bar's apron: the front of the clothes from the chest down to the knees, its outline cut by the cloth's painting (u across the front, v up) */
      var ya = kn + 0.05, yb = sh - 0.08;
      out.apron = shell(O, function (v) { var p = RP[v]; return p.y >= ya - 0.03 && p.y <= yb + 0.03 && p.z > cz - 0.04 && weightOf(go, v, ARM) < 0.5; }, 0.012, function (p) { return [0.5 + 0.5 * Math.atan2(p.x - cx, p.z - cz) / Math.PI, clamp((p.y - ya) / (yb - ya), 0, 1)]; }, function (v) { return soft(0.3 - weightOf(go, v, ARM), 0.1); });
      /* the mark on the tee's left chest, the pocket on the outside of the right leg */
      var mk = front(cx + 0.062, sh - 0.105, 0.004); if (mk) out.mark = mk.applyMatrix4(inv('spine_03'));
      var TR = boneIdx(O, ['thigh_r']), ym = (hipY + kn) / 2 - 0.01, pk = pick(function (p, v) { return Math.abs(p.y - ym) < 0.02 && weightOf(go, v, TR) > 0.6; }, function (p) { return -p.x; }); if (pk) out.pocket = pk.add(V().set(-0.004, 0, 0.005)).applyMatrix4(inv('thigh_r')); }
  }
  /* (v98) the skirt of her dress: a flared cone from the waist to above the knees, hung on the pelvis at the waist and more and more on the two
     thighs towards the hem, so it lies over her legs when she sits. Built in the rest pose, then taken into the clothes' own vertex space
     (their vertices are quantised; the bones' inverse bind matrices carry the scale) so that it binds to the same skeleton */
  function skirtGeo(O, B, RP, go, cx, cz, yw, yh) {
    var rx = 0.01, rz = 0.01, i, j, NA = 40, NR = 9; var ARM = boneIdx(O, ['upperarm_', 'lowerarm_', 'hand_']); RP.forEach(function (p, v) { if (Math.abs(p.y - yw) < 0.025 && weightOf(go, v, ARM) < 0.2) { rx = Math.max(rx, Math.abs(p.x - cx)); rz = Math.max(rz, Math.abs(p.z - cz)); } });
    var M = new THREE.Matrix4().copy(O.matrixWorld).multiply(O.bindMatrixInverse).multiply(O.skeleton.bones[0].matrixWorld).multiply(O.skeleton.boneInverses[0]).multiply(O.bindMatrix), Mi = M.clone().invert();
    var bi = {}; O.skeleton.bones.forEach(function (b, k) { bi[b.name] = k; }); var P = [], SI = [], SW = [], I = [], p = V();
    for (j = 0; j <= NR; j++) { var f = j / NR, y = yw + (yh - yw) * f, fl = Math.pow(f, 0.8);
      for (i = 0; i <= NA; i++) { var a = i / NA * Math.PI * 2, pleat = 1 + 0.03 * Math.sin(a * 11) * f, x = Math.sin(a) * (rx + 0.008) * (1 + 0.5 * fl) * pleat, z = Math.cos(a) * (rz + 0.008) * (1 + (Math.cos(a) > 0 ? 0.22 : 0.4) * fl) * pleat, sl = 0.5 + 0.5 * Math.tanh(3 * Math.sin(a)), wp = 1 - (0.3 + 0.63 * smoothstep(-0.35, 0.25, Math.cos(a))) * smoothstep(0.12, 0.8, f); /* the front follows the thighs, the back hangs from the hips */
        p.set(cx + x, y, cz + z).applyMatrix4(Mi); P.push(p.x, p.y, p.z); SI.push(bi.pelvis, bi.thigh_l, bi.thigh_r, 0); SW.push(wp, (1 - wp) * sl, (1 - wp) * (1 - sl), 0); } }
    for (j = 0; j < NR; j++) for (i = 0; i < NA; i++) { var a0 = j * (NA + 1) + i, b0 = a0 + NA + 1; I.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
  /* an original hard hat: a smooth shell over the suspension, a raised crown rib, a narrow rim and a short peak at the front */
  function hardHat(H, hex) {
    var g = new THREE.Group(), mt = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.42, metalness: 0 }), rx = H.rx + 0.016, rz = H.rz + 0.018, h = 0.118, y0 = H.top + 0.02 - h;
    var sh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mt); sh.scale.set(rx, h, rz); sh.position.set(H.cx, y0, H.cz); g.add(sh);
    var rim = new THREE.Shape(), hole = new THREE.Path(), K = 48, k; for (k = 0; k <= K; k++) { var a = k / K * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), front = Math.pow(Math.max(0, c), 3); var x = s * (rx + 0.012), z = c * (rz + 0.012 + 0.045 * front); if (k) rim.lineTo(x, z); else rim.moveTo(x, z); }
    for (k = 0; k <= K; k++) { var a2 = k / K * Math.PI * 2; if (k) hole.lineTo(Math.sin(a2) * (rx - 0.004), Math.cos(a2) * (rz - 0.004)); else hole.moveTo(Math.sin(a2) * (rx - 0.004), Math.cos(a2) * (rz - 0.004)); }
    rim.holes.push(hole); var rg = new THREE.ExtrudeGeometry(rim, { depth: 0.004, bevelEnabled: false, curveSegments: 4 }); rg.rotateX(Math.PI / 2); var rm = new THREE.Mesh(rg, mt); rm.position.set(H.cx, y0 + 0.004, H.cz); g.add(rm);
    var pts = []; for (k = 0; k <= 16; k++) { var u = 0.2 + k / 16 * (Math.PI - 0.4); pts.push(new THREE.Vector3(H.cx, y0 + (h + 0.003) * Math.sin(u), H.cz + (rz + 0.002) * Math.cos(u))); }
    var rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0075, 6, false), mt); g.add(rib);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.name = 'hardhat'; return g;
  }

  /* ---------- one person: a copy of the model with its own skeleton, dressed for the site, and its driver ---------- */
  function makeBody(prep, key, opt) {
    var sex = SEXOF[key] || key, scene = THREE.SkeletonUtils.clone(prep.gltf.scene), B = {}, meshes = [], M = {}, shadows = LUNA.quality() >= 2 || !!window.JOBP_FORCE;
    scene.traverse(function (o) { if (o.isBone) B[o.name] = o; if (o.isSkinnedMesh) { meshes.push(o); M[o.name] = o; } });
    if (STYLOF[key]) return makeStyl(prep, key, opt, scene, B, meshes, M, shadows);
    var suit = (opt.pal && (opt.pal.suit || opt.pal.pants)) || 0x2b3550;
    meshes.forEach(function (m) { m.material = m.material.clone(); tuneMaterial(m.material); m.receiveShadow = true; m.castShadow = shadows && !NO_SHADOW[m.name]; m.frustumCulled = false; });
    if (M.outfit) { var om = M.outfit.material; om.map = null; om.color.setHex(suit); om.roughness = 0.86; om.metalness = 0; om.needsUpdate = true; } // the work suit: the casual clothes in the suit's colour (their folds and seams kept in the normal and occlusion maps)
    if (M.shoes) { M.shoes.material.color.setHex(0x3a3a3c); M.shoes.material.roughness = 0.7; } // safety boots, dark
    function dress(src, geo, mat, name) { if (!src || !geo) return null; var sm = new THREE.SkinnedMesh(geo, mat); sm.name = name; sm.position.copy(src.position); sm.quaternion.copy(src.quaternion); sm.scale.copy(src.scale); src.parent.add(sm); sm.bindMode = src.bindMode; sm.bind(src.skeleton, src.bindMatrix); sm.castShadow = shadows; sm.receiveShadow = true; sm.frustumCulled = false; meshes.push(sm); return sm; }
    dress(M.body, prep.sleeves, new THREE.MeshStandardMaterial({ color: suit, roughness: 0.88, side: THREE.DoubleSide, vertexColors: true, alphaTest: 0.5 }), 'sleeves');
    if (opt.vest != null) dress(M.outfit, prep.vest, new THREE.MeshStandardMaterial({ map: vestTex(opt.vest), vertexColors: true, alphaTest: 0.5, roughness: 0.72, side: THREE.DoubleSide }), 'vest');
    var hat = null; if (opt.hatKind === 'hard' && prep.head) { hat = hardHat(prep.head, opt.hat != null ? opt.hat : 0xffffff); hat.traverse(function (o) { if (o.isMesh) o.castShadow = shadows; }); B.head.add(hat); if (M.hair) M.hair.visible = false; }
    scene.updateMatrixWorld(true);
    var drv = driver(scene, B, prep, sex);
    return { scene: scene, bones: B, meshes: meshes, hat: hat, drv: drv, sex: sex };
  }
  /* (v97, v98) Max and the account manager: the body as built, the skin one smooth colour (the sculpted head's), the head and what they wear
     from people_style.js on their bones */
  function makeStyl(prep, key, opt, scene, B, meshes, M, shadows) {
    var who = STYLOF[key], sex = SEXOF[key], P = window.PSTY, look = key.split('_')[1];
    meshes.forEach(function (m) { m.material = m.material.clone(); tuneMaterial(m.material); m.receiveShadow = true; m.castShadow = shadows; m.frustumCulled = false; });
    if (M.body) { var bm = M.body.material; bm.map = null; bm.color.set(P.skin(who)); bm.roughness = 0.62; bm.needsUpdate = true; }
    function dress(src, geo, mat, name) { if (!src || !geo) return null; var sm = new THREE.SkinnedMesh(geo, mat); sm.name = name; sm.position.copy(src.position); sm.quaternion.copy(src.quaternion); sm.scale.copy(src.scale); src.parent.add(sm); sm.bindMode = src.bindMode; sm.bind(src.skeleton, src.bindMatrix); sm.castShadow = shadows; sm.receiveShadow = true; sm.frustumCulled = false; meshes.push(sm); return sm; }
    scene.updateMatrixWorld(true);
    var F = P.FIT[who], H = P.head(who, { glasses: who === 'max' ? (look === 'cool' ? 'rect' : 'round') : null }), h = prep.head;
    H.group.scale.setScalar(F.s); H.group.position.set(h.cx, h.bottom + F.dy + H.chin * F.s, h.cz + F.dz); B.head.add(H.group);
    /* the top of the neck, where the realistic head was taken out: closed by a plug of skin under the sculpted jaw */ if (M.body) { var nr = (prep.neck && prep.neck.r) || 0.05, plug = new THREE.Mesh(new THREE.CylinderGeometry(nr * 0.92, nr * 0.96, 0.12, 24, 1, false), M.body.material); plug.position.set(h.cx, h.bottom + 0.03, h.cz - 0.012); plug.name = 'neckPlug'; B.head.add(plug); }
    if (who === 'max') { P.watch(B.lowerarm_l, prep.wrist.l, false);
      if (look === 'cool') P.hood(B.spine_03, prep.neck); else { P.teeMark(B.spine_03, prep.mark); P.pocket(B.thigh_r, prep.pocket); }
      if (opt.apron && prep.apron) { dress(M.outfit, prep.apron, new THREE.MeshStandardMaterial({ map: P.clothTex('apron'), roughness: 0.82, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), 'apron'); P.apronStrap(B.spine_03, prep.neck); } }
    else { P.watch(B.lowerarm_l, prep.wrist.l, true);
      if (prep.skirt) dress(M.outfit, prep.skirt, new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86, side: THREE.DoubleSide }), 'skirt');
      dress(M.outfit, prep.cardigan, new THREE.MeshStandardMaterial({ map: P.clothTex('cardigan'), roughness: 0.9, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), 'cardigan');
      dress(M.body, prep.cardArms, new THREE.MeshStandardMaterial({ color: 0xdba76c, roughness: 0.9, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), 'cardigan_arms'); P.cardiButtons(B.spine_02, B.spine_01, prep);
      if (look === 'day') { P.bag(B.pelvis, B.spine_03, prep); H.cup = P.cup(B.hand_r); } }
    scene.traverse(function (o) { if (o.isMesh && !o.isSkinnedMesh && o.name !== 'styFace') { o.castShadow = shadows; o.receiveShadow = true; } });
    scene.updateMatrixWorld(true);
    var drv = driver(scene, B, prep, sex); drv.styl = H;
    return { scene: scene, bones: B, meshes: meshes, hat: null, drv: drv, sex: sex, who: who, key: key, head: H };
  }

  /* the motion: the standing and walking pose parameters of the character project, and the bone driver that turns them into the skeleton's pose */
  function driver(scene, B, prep, sex) {
    var T = {}; for (var n in B) T[n] = B[n].position.clone(); // rest translations (parent frame = model axes)
    var rootOff = B.pelvis.parent && B.pelvis.parent.isBone ? B.pelvis.parent.position.clone() : V(), sw0 = scene.getWorldPosition(V());
    var ankleH = B.foot_l.getWorldPosition(V()).y - sw0.y, standH = B.pelvis.getWorldPosition(V()).y - sw0.y, height = prep.height;
    function limbRest(a, b, e) {
      var dA = b.position.clone().normalize(), dB = e.position.clone().normalize(), n0 = dA.clone().cross(dB), restAngle = Math.atan2(n0.length(), dA.dot(dB)); n0.normalize();
      var restInv = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(dA, n0, dA.clone().cross(n0))).invert();
      return { a: a, b: b, e: e, dA: dA, dB: dB, n0: n0, restAngle: restAngle, restInv: restInv, lenA: b.position.length(), lenB: e.position.length(), QA: Q(), QB: Q(), dirA: V(), dirB: V(), hint: V(), ikA: V(), ikB: V(), ikN: V(), root: V(), end: V() };
    }
    /* a limb oriented so that bone a points along dirA and bone b along dirB: the rest pose's bend plane is mapped onto theirs, the lower bone turns about the hinge only */
    function orient(L, parentQ, dirA, dirB, hint, twist) {
      _n.crossVectors(dirA, dirB); if (_n.lengthSq() < 1e-5) _n.copy(hint).addScaledVector(dirA, -hint.dot(dirA)); if (_n.lengthSq() < 1e-10) _n.set(dirA.y, -dirA.x, 0).addScaledVector(AX, 1e-3); _n.normalize();
      _c.crossVectors(dirA, _n); L.QA.setFromRotationMatrix(_m.makeBasis(dirA, _n, _c)).multiply(L.restInv); L.a.quaternion.copy(parentQ).invert().multiply(L.QA);
      var ang = Math.atan2(_v.crossVectors(dirA, dirB).dot(_n), dirA.dot(dirB)); L.b.quaternion.setFromAxisAngle(L.n0, ang - L.restAngle);
      if (twist) L.b.quaternion.multiply(_q.setFromAxisAngle(L.dB, twist)); L.QB.copy(L.QA).multiply(L.b.quaternion);
    }
    /* analytic two-bone reach from s to t, the middle joint towards pole; returns how far the target is out of reach */
    function reach(L, s, t, pole) {
      _d.subVectors(t, s); var raw = _d.length() || 1e-6, dist = clamp(raw, Math.abs(L.lenA - L.lenB) + 1e-3, (L.lenA + L.lenB) * 0.999); _d.multiplyScalar(1 / raw);
      var a = (L.lenA * L.lenA - L.lenB * L.lenB + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L.lenA * L.lenA - a * a));
      _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); L.ikA.copy(_d).multiplyScalar(a).addScaledVector(_p, h);
      L.ikB.copy(_d).multiplyScalar(dist).sub(L.ikA).normalize(); L.ikA.normalize(); L.ikN.crossVectors(_p, _d).normalize(); return Math.max(0, raw - dist);
    }
    function side(s) { var sg = s === 'l' ? 1 : -1, arm = limbRest(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s]), leg = limbRest(B['thigh_' + s], B['calf_' + s], B['foot_' + s]);
      var hDir = T['middle_01_' + s].clone().normalize(), kDir = T['pinky_01_' + s].clone().sub(T['index_01_' + s]).normalize(), palmN = hDir.clone().cross(kDir).multiplyScalar(-sg).normalize();
      var fingers = FINGERS.map(function (f) { return [1, 2, 3].map(function (i) { return B[f + '_0' + i + '_' + s]; }).filter(Boolean); }), thumb = [1, 2, 3].map(function (i) { return B['thumb_0' + i + '_' + s]; }).filter(Boolean);
      return { s: s, sg: sg, arm: arm, leg: leg, hand: B['hand_' + s], foot: B['foot_' + s], ball: B['ball_' + s] || null, Ap: V(), Qfp: Q(), A: V(), Qf: Q(), pole: V(), cw: 1, clav: T['clavicle_' + s].clone().add(T['upperarm_' + s]), hip: T['thigh_' + s].clone(), palmN: palmN, kDir: kDir, hDir: hDir, fingers: fingers, thumb: thumb, key: -1, twist: 0, QH: Q(), shoulder: V(), miss: 0 }; }
    var SIDES = [side('l'), side('r')];
    var SOLE = [new THREE.Vector3(0, -ankleH, -0.75 * ankleH), new THREE.Vector3(0, -ankleH, 1.75 * ankleH), new THREE.Vector3(0, -ankleH + 0.004, 2.65 * ankleH)];
    var Qp = Q(), Q1 = Q(), Q2 = Q(), Qc = Q(), Qf = Q(), chest = V(), Pp = V(), hintA = V(), tgt = V(), want = V(), S = { first: true };
    /* ---- the captured gait, retargeted by leg length ---- */
    var legLen = SIDES[0].leg.lenA + SIDES[0].leg.lenB, midHipOff = SIDES[0].hip.clone().add(SIDES[1].hip).multiplyScalar(0.5);
    var WK = CLIPS[WALK[sex]] || CLIPS.walkA, RUN = CLIPS.run, GP = { w: makePose(), r: makePose(), p: makePose() };
    var G = { phase: 0.3, m: 0, wr: 0, ks: 1, drop: 0, speed: 0 }, PpM = V(), AM = V(), rootQi = Q(), _g = V();
    function lockOf() { return { h: V(), b: V(), hOn: false, bOn: false, d: V() }; } var LOCK = { l: lockOf(), r: lockOf() };
    function resetLocks() { for (var k in LOCK) { var o = LOCK[k]; o.hOn = o.bOn = false; o.d.set(0, 0, 0); } }
    function gaitStep(dt, sp) {
      G.speed = sp; G.wr = damp(G.wr, smoothstep(2.4, 3.6, sp), 5, dt);
      var vw = WK.v * legLen, vr = RUN.v * legLen, vn = vw + (vr - vw) * G.wr;
      var ksW = clamp(1.2 * Math.sqrt(Math.max(sp, 1e-3)) * (legLen / 0.9) / (vw * WK.T), 0.5, 1.25), ksR = clamp(Math.pow(Math.max(sp, 1e-3) / vn, 0.6), 0.5, 1.25); G.ks = ksW + (ksR - ksW) * G.wr;
      var stride = (vw * WK.T + (vr * RUN.T - vw * WK.T) * G.wr) * G.ks, mT = smoothstep(0.05, 0.5, sp);
      if (G.m < 0.02 && mT > 0) { G.phase = 0.3; resetLocks(); }
      G.m = damp(G.m, mT, mT > G.m ? 6 : 8, dt); if (G.m < 1e-3 && mT === 0) G.m = 0; G.phase = (G.phase + dt * sp / stride) % 1;
      samplePose(WK, G.phase, GP.w, G.ks); samplePose(RUN, G.phase, GP.r, G.ks); blendPose(GP.w, GP.r, G.wr, GP.p); return G.m;
    }
    function gaitLegs(dt, m, Qp, root, ground) {
      var pose = GP.p, c = ankleH - legLen * (WK.ankleFlat + (RUN.ankleFlat - WK.ankleFlat) * G.wr);
      PpM.copy(pose.hip).multiplyScalar(legLen); PpM.y += c; PpM.sub(_g.copy(midHipOff).applyQuaternion(pose.pelvis));
      root.updateWorldMatrix(true, false); var rootY = root.matrixWorld.elements[13]; rootQi.setFromRotationMatrix(root.matrixWorld).invert();
      function gAt(p) { if (!ground) return 0; _g.copy(p).applyMatrix4(root.matrixWorld); return ground(_g.x, _g.z) - rootY; }
      SIDES.forEach(function (D) { var Sd = pose[D.s], L = D.leg, lk = LOCK[D.s], k;
        AM.copy(D.hip).applyQuaternion(pose.pelvis).add(PpM).addScaledVector(Sd.ank, legLen);
        D.A.copy(D.Ap).add(Pp).lerp(AM, m); D.Qf.copy(D.Qfp).slerp(Sd.foot, m); D.pole.set(0, 0, 1).lerp(_g.copy(Sd.knee).add(_v.set(0, 0, 0.3)), m);
        _v.set(0, 0, 1).applyQuaternion(D.Qf); var toeOff = smoothstep(0.5, 0.8, Math.atan2(-_v.y, Math.hypot(_v.x, _v.z)));
        D.cw = 1 - m + m * Math.max(Sd.heel, Sd.ball * (1 - toeOff));
        if (m > 0.5) D.A.y += Math.max(0, gAt(D.A)) * (1 - D.cw);
        var lead = contactAt(WK, D.s, G.phase + 0.05) * (1 - G.wr) + contactAt(RUN, D.s, G.phase + 0.05) * G.wr, eLow = 1e9, low = 0;
        for (k = 0; k < 3; k++) { _p.copy(SOLE[k]).applyQuaternion(D.Qf).add(D.A); var cl = _p.y - gAt(_p); if (cl < eLow) { eLow = cl; low = k; } }
        var on = m > 0.5, landing = on && lead > 0.5 && eLow < 0.01, hOn = on && (Sd.heel > 0.5 || (landing && low === 0)), bOn = on && ((Sd.ball > 0.5 && toeOff < 0.5) || (landing && low > 0));
        var Hw = _p.copy(SOLE[0]).applyQuaternion(D.Qf).add(D.A).applyMatrix4(root.matrixWorld), Bw = _c.copy(SOLE[1]).applyQuaternion(D.Qf).add(D.A).applyMatrix4(root.matrixWorld);
        if (hOn && !lk.hOn) lk.h.copy(Hw).add(lk.d); if (bOn && !lk.bOn) lk.b.copy(Bw).add(lk.d); lk.hOn = hOn; lk.bOn = bOn;
        if (hOn || bOn) { var nn = 0; _w.set(0, 0, 0); if (hOn) { _w.add(_v.copy(lk.h).sub(Hw)); nn++; } if (bOn) { _w.add(_v.copy(lk.b).sub(Bw)); nn++; } lk.d.copy(_w).multiplyScalar(1 / nn); lk.d.y = 0; }
        else lk.d.multiplyScalar(Math.exp(-dt * 12));
        if (lk.d.lengthSq() > 0.16) { lk.hOn = lk.bOn = false; lk.d.set(0, 0, 0); }
        D.A.add(_v.copy(lk.d).applyQuaternion(rootQi));
        var e = 1e9; SOLE.forEach(function (sp) { _p.copy(sp).applyQuaternion(D.Qf).add(D.A); e = Math.min(e, _p.y - gAt(_p)); });
        if (e > 0 && m > 0.5 && Sd.ball > 0.5 && Sd.heel < 0.5) { _p.copy(SOLE[2]).applyQuaternion(D.Qf); var reachT = Math.hypot(_p.x, _p.z); if (reachT > 0.02) { D.Qf.multiply(_q.setFromAxisAngle(AX, Math.min(0.6, Math.atan2(e * D.cw, reachT))));
          e = 1e9; SOLE.forEach(function (sp) { _p.copy(sp).applyQuaternion(D.Qf).add(D.A); e = Math.min(e, _p.y - gAt(_p)); }); } }
        D.A.y -= e < 0 ? e : e * D.cw; });
      Pp.lerp(PpM, m); var drop = 0;
      SIDES.forEach(function (D) { var L = D.leg, R = (L.lenA + L.lenB) * 0.995; _d.copy(D.hip).applyQuaternion(Qp).add(Pp); _d.subVectors(D.A, _d); var h2 = _d.x * _d.x + _d.z * _d.z; drop = Math.max(drop, h2 < R * R ? -Math.sqrt(R * R - h2) - _d.y : 0.3); });
      drop = clamp(drop, 0, 0.3); G.drop = damp(G.drop, drop, drop > G.drop ? 30 : 8, dt); Pp.y -= G.drop;
      SIDES.forEach(function (D) { var L = D.leg; L.root.copy(D.hip).applyQuaternion(Qp); tgt.copy(D.A).sub(Pp); D.miss = reach(L, L.root, tgt, D.pole);
        orient(L, Qp, L.ikA, L.ikB, L.ikN, 0); D.foot.quaternion.copy(L.QB).invert().multiply(D.Qf); if (D.ball) D.ball.quaternion.setFromAxisAngle(AX, pose[D.s].toe * m);
        L.end.copy(L.root).addScaledVector(L.ikA, L.lenA).addScaledVector(L.ikB, L.lenB); });
    }
    /* fingers: curl closes all four (0 = open rest pose); thumb at rest */
    var JOINT = [0.95, 1.0, 0.7];
    function setHand(D, curl) { var key = Math.round(curl * 100); if (key === D.key) return; D.key = key;
      D.fingers.forEach(function (bones) { bones.forEach(function (b, i) { b.quaternion.setFromAxisAngle(D.kDir, D.sg * curl * JOINT[i]); }); }); D.thumb.forEach(function (b) { b.quaternion.identity(); }); }
    /* the pose parameters of the standing and walking figure (character project, on foot): angles about the lateral axis, + = backwards */
    var P = { torsoX: 0, armL: 0, armR: 0, foreL: 0, foreR: 0, legL: 0, legR: 0, shinL: 0, shinR: 0, headX: 0, armZ: 0.06 }, TP = Object.assign({}, P), st = { phase: 0, amp: 0, t: Math.random() * 20 };
    function params(dt, speed) {
      var run = speed > 2.6; st.t += dt; st.phase += dt * (run ? 9.5 : 3.2 + speed * 1.9) * (speed > 0.05 ? 1 : 0); var amp = Math.min(1, speed / (run ? 4.4 : 1.6)) * (run ? 1.0 : 0.62), s = Math.sin(st.phase), c = Math.cos(st.phase);
      st.amp = amp; TP.torsoX = run ? 0.2 : 0.03 + (speed > 0.05 ? 0.03 : Math.sin(st.t * 1.6) * 0.008); // standing: the slow sway of breathing
      TP.legL = s * 0.62 * amp; TP.legR = -s * 0.62 * amp; TP.shinL = Math.max(0, -c) * 1.15 * amp + (run ? 0.25 * amp : 0); TP.shinR = Math.max(0, c) * 1.15 * amp + (run ? 0.25 * amp : 0);
      TP.armL = -s * 0.55 * amp; TP.armR = s * 0.55 * amp; TP.foreL = -(run ? 1.25 : 0.18) * Math.max(amp, 0.2); TP.foreR = TP.foreL; TP.headX = 0; TP.armZ = 0.07;
      for (var k in P) P[k] = S.first ? TP[k] : damp(P[k], TP[k], 16, dt);
    }
    /* root: the group whose space is the model's (metres, +z forward); gin: { speed, ground(x, z) } */
    /* (v97) poses beyond standing and walking: seated on a bench (and sipping), seated on the grass, waving, holding something up (an
       umbrella), the head turned; the arms and legs reach their targets by the same two-bone solution as the feet */
    var PZ = { look: 0, wave: 0, hold: 0, sit: 0, t: 0, blink: 2 + Math.random() * 3, bk: 0 }, tA = V(), tB = V(), poleA = V();
    function armTo(D, target, pole, Qc, curl) { var L = D.arm; L.root.copy(D.shoulder); D.miss = reach(L, L.root, target, pole); orient(L, Qc, L.ikA, L.ikB, L.ikN, 0); D.hand.quaternion.identity(); D.QH.copy(L.QB); D.key = -1; setHand(D, curl); }
    function headPose(dt, look, lift) { PZ.look = damp(PZ.look, clamp(look || 0, -0.9, 0.9), 6, dt); _q.setFromEuler(_e.set(lift * 0.4, PZ.look * 0.4, 0, 'YXZ')); B.neck_01.quaternion.premultiply(_q); _q.setFromEuler(_e.set(lift * 0.6, PZ.look * 0.6, 0, 'YXZ')); B.head.quaternion.multiply(_q); }
    function seated(dt, root, pz) {
      var lawn = pz.mode === 'lawn', t = (PZ.t += dt), first = S.first; S.first = false; st.t += dt;
      var breath = Math.sin(t * 1.6) * 0.008;
      Qp.setFromEuler(_e.set(lawn ? -0.12 : -0.04, lawn ? 0.06 : 0, 0, 'YXZ')); B.pelvis.quaternion.copy(Qp);
      B.spine_01.quaternion.setFromEuler(_e.set((lawn ? 0.02 : 0.05) + breath, 0, 0, 'YXZ')); B.spine_02.quaternion.setFromEuler(_e.set((lawn ? 0.04 : 0.06) + breath, 0, 0, 'YXZ')); B.spine_03.quaternion.setFromEuler(_e.set(lawn ? 0.05 : 0.04, 0, 0, 'YXZ'));
      B.neck_01.quaternion.setFromEuler(_e.set(lawn ? 0.06 : 0.0, 0, 0, 'YXZ')); B.head.quaternion.setFromEuler(_e.set(lawn ? 0.02 : 0.03, 0, 0, 'YXZ'));
      Q1.copy(Qp).multiply(B.spine_01.quaternion); Q2.copy(Q1).multiply(B.spine_02.quaternion); Qc.copy(Q2).multiply(B.spine_03.quaternion);
      chest.copy(T.spine_01).applyQuaternion(Qp).add(_v.copy(T.spine_02).applyQuaternion(Q1)).add(_v.copy(T.spine_03).applyQuaternion(Q2));
      Pp.set(0, pz.seatH != null ? pz.seatH : (lawn ? 0.12 : 0.53), lawn ? -0.02 : 0); B.pelvis.position.copy(Pp).sub(rootOff);
      SIDES.forEach(function (D) { var L = D.leg; L.root.copy(D.hip).applyQuaternion(Qp);
        if (lawn) { tgt.set(D.sg * (0.15 + (D.sg > 0 ? 0.02 : -0.01)), ankleH + 0.005, 0.5 + (D.sg > 0 ? 0.0 : -0.06)); poleA.set(D.sg * 0.25, 1, 0.35).normalize(); }
        else { tgt.set(D.sg * 0.11, ankleH, 0.44 + (D.sg > 0 ? 0.0 : 0.03)); poleA.set(0, 0.15, 1).normalize(); }
        tgt.sub(Pp); D.miss = reach(L, L.root, tgt, poleA); orient(L, Qp, L.ikA, L.ikB, L.ikN, 0); D.foot.quaternion.copy(L.QB).invert(); if (D.ball) D.ball.quaternion.identity();
        L.end.copy(L.root).addScaledVector(L.ikA, L.lenA).addScaledVector(L.ikB, L.lenB); D.knee = (D.knee || V()).copy(L.root).addScaledVector(L.ikA, L.lenA); });
      SIDES.forEach(function (D) { D.shoulder.copy(D.clav).applyQuaternion(Qc).add(chest); });
      var Ls = SIDES[0], Rs = SIDES[1], wave = pz.wave ? 1 : 0; PZ.wave = damp(PZ.wave, wave, 8, dt);
      if (lawn) { tA.copy(Ls.knee).add(_v.set(-0.01, 0.06, 0.03)); armTo(Ls, tA, poleA.set(1, -0.4, -0.6).normalize(), Qc, 0.35);
        if (PZ.wave > 0.05) { tB.copy(Rs.shoulder).add(_v.set(-0.13 + Math.sin(t * 9) * 0.045, 0.24, 0.1)); tB.lerp(_v.set(-0.26, 0.04 - Pp.y, -0.2), 1 - PZ.wave); armTo(Rs, tB, poleA.set(-1, -0.6, -0.2).normalize(), Qc, 0.05); }
        else { tB.set(-0.27, 0.035, -0.2).sub(Pp); armTo(Rs, tB, poleA.set(-0.6, 0.2, -1).normalize(), Qc, 0.15); } }
      else { tA.copy(Ls.knee).lerp(_v.copy(Ls.leg.root), 0.45).add(_v.set(-0.03, 0.075, 0.02)); armTo(Ls, tA, poleA.set(1, -0.5, -0.4).normalize(), Qc, 0.4);
        var sip = pz.mode === 'sip' ? (function () { var c = t % 8; return c < 0.5 ? smoothstep(0, 0.5, c) : c < 1.6 ? 1 : c < 2.1 ? 1 - smoothstep(1.6, 2.1, c) : 0; })() : 0; PZ.sit = sip;
        tB.copy(Rs.knee).lerp(_v.copy(Rs.leg.root), 0.55).add(_v.set(0.05, 0.13, 0.03)); if (sip > 0) { _w.copy(chest).add(_v.copy(T.neck_01).applyQuaternion(Qc)).add(_v.set(-0.01, 0.07, 0.09)); tB.lerp(_w, sip); }
        if (PZ.wave > 0.05) { _w.copy(Rs.shoulder).add(_v.set(-0.12 + Math.sin(t * 9) * 0.045, 0.24, 0.1)); tB.lerp(_w, PZ.wave); }
        armTo(Rs, tB, poleA.set(-1, -0.7, -0.1).normalize(), Qc, 0.62); }
      headPose(dt, pz.look, lawn ? -0.06 : 0.02 - 0.18 * PZ.sit);
    }
    function update(dt, root, speed, ground, pz) {
      pz = pz || {}; if (pz.mode === 'sit' || pz.mode === 'sip' || pz.mode === 'lawn') { seated(dt, root, pz); return; }
      params(dt, speed); var m = gaitStep(dt, speed), first = S.first; S.first = false;
      var leanS = P.torsoX, sway = 0.07 * st.amp * Math.sin(st.phase);
      Qp.setFromEuler(_e.set(0, sway, 0, 'YXZ')); B.pelvis.quaternion.copy(Qp);
      B.spine_01.quaternion.setFromEuler(_e.set(leanS * 0.3, -sway * 0.5, 0, 'YXZ')); B.spine_02.quaternion.setFromEuler(_e.set(leanS * 0.35, -sway * 0.6, 0, 'YXZ')); B.spine_03.quaternion.setFromEuler(_e.set(leanS * 0.35, -sway * 0.5, 0, 'YXZ'));
      B.neck_01.quaternion.setFromAxisAngle(AX, P.headX * 0.4); B.head.quaternion.setFromEuler(_e.set(P.headX * 0.6, 0, 0, 'YXZ'));
      if (m > 0.001) { var sp = GP.p.spine, chain = [B.spine_01, B.spine_02, B.spine_03, B.neck_01, B.head], prev = GP.p.pelvis; Qp.slerp(GP.p.pelvis, m); B.pelvis.quaternion.copy(Qp);
        for (var k = 0; k < 5; k++) { _q.copy(prev).invert().multiply(sp[k]); chain[k].quaternion.slerp(_q, m); prev = sp[k]; } }
      Q1.copy(Qp).multiply(B.spine_01.quaternion); Q2.copy(Q1).multiply(B.spine_02.quaternion); Qc.copy(Q2).multiply(B.spine_03.quaternion);
      chest.copy(T.spine_01).applyQuaternion(Qp).add(_v.copy(T.spine_02).applyQuaternion(Q1)).add(_v.copy(T.spine_03).applyQuaternion(Q2));
      /* legs, relative to the pelvis joint; the pelvis height follows from the soles */
      var lowest = 1e9;
      SIDES.forEach(function (D) { var L = D.leg, left = D.sg > 0, ang = left ? P.legL : P.legR, knee = left ? P.shinL : P.shinR;
        L.root.copy(D.hip).applyQuaternion(Qp); rotX(L.dirA, L.dA, ang).applyQuaternion(Qp); rotX(L.dirB, L.dB, ang + knee).applyQuaternion(Qp); rotX(L.hint, L.n0, ang).applyQuaternion(Qp);
        var c = Math.cos(st.phase), pitch = smoothstep(-0.35, 0.35, left ? -c : c) * 0.65 * (ang + knee); Qf.setFromAxisAngle(AX, pitch);
        orient(L, Qp, L.dirA, L.dirB, L.hint, 0); D.foot.quaternion.copy(L.QB).invert().multiply(Qf);
        L.end.copy(L.root).addScaledVector(L.dirA, L.lenA).addScaledVector(L.dirB, L.lenB);
        SOLE.forEach(function (sp) { lowest = Math.min(lowest, L.end.y + _v.copy(sp).applyQuaternion(Qf).y); }); D.Ap.copy(L.end); D.Qfp.copy(Qf); });
      Pp.set(0, -lowest, T.pelvis.z);
      if (m > 0.001) gaitLegs(dt, m, Qp, root, ground); else SIDES.forEach(function (D) { if (D.ball) D.ball.quaternion.identity(); });
      B.pelvis.position.copy(Pp).sub(rootOff);
      /* arms: hanging by the sides, swinging with the walk; the forearm in its relaxed rotation, the fingers loosely curled */
      hintA.set(-1, 0, 0).applyQuaternion(Qc);
      SIDES.forEach(function (D) { var L = D.arm, left = D.sg > 0, sw = left ? P.armL : P.armR, el = left ? P.foreL : P.foreR, spr = 0.12 + P.armZ;
        D.shoulder.copy(D.clav).applyQuaternion(Qc).add(chest);
        rotX(L.dirA, _v.set(D.sg * Math.sin(spr), -Math.cos(spr), 0), sw).applyQuaternion(Qc); rotX(L.dirB, _v.set(D.sg * 0.04, -0.9992, 0), sw + el).applyQuaternion(Qc); L.hint.copy(hintA);
        if (m > 0.001) { var Sd = GP.p[D.s]; L.dirA.lerp(Sd.upper, m).normalize(); L.dirB.lerp(Sd.fore, m).normalize(); }
        orient(L, Qc, L.dirA, L.dirB, L.hint, 0);
        _w.copy(D.palmN).applyQuaternion(L.QB); _w.addScaledVector(L.dirB, -_w.dot(L.dirB)).normalize(); want.set(-D.sg, 0, 0.25).applyQuaternion(Qc); want.addScaledVector(L.dirB, -want.dot(L.dirB)).normalize();
        var twist = clamp(Math.atan2(_c.crossVectors(_w, want).dot(L.dirB), _w.dot(want)), -1.6, 1.6);
        D.twist = first ? twist : damp(D.twist, twist, 14, dt);
        if (Math.abs(D.twist) > 1e-3) { L.b.quaternion.multiply(_q.setFromAxisAngle(L.dB, D.twist * 0.5)); L.QB.copy(L.QA).multiply(L.b.quaternion); D.hand.quaternion.setFromAxisAngle(L.dB, D.twist * 0.5); } else D.hand.quaternion.identity();
        D.QH.copy(L.QB).multiply(D.hand.quaternion); setHand(D, 0.22 + 0.55 * G.wr * G.m); });
      /* (v97) the overlays: a wave of the right hand, a raised right hand holding something up, the head turned */
      PZ.t += dt; PZ.wave = damp(PZ.wave, pz.mode === 'wave' ? 1 : 0, 9, dt); PZ.hold = damp(PZ.hold, pz.hold ? 1 : 0, 6, dt); var Rs = SIDES[1];
      if (PZ.hold > 0.02 || PZ.wave > 0.02) { tB.copy(Rs.shoulder).add(_v.set(-0.02, -0.33, 0.06)).lerp(_w.copy(Rs.shoulder).add(_v.set(0.02, -0.12, 0.3)), PZ.hold);
        if (PZ.wave > 0.02) tB.lerp(_w.copy(Rs.shoulder).add(_v.set(-0.14 + Math.sin(PZ.t * 9) * 0.05, 0.25, 0.08)), PZ.wave);
        armTo(Rs, tB, poleA.set(-1, -0.8, PZ.hold > 0.5 ? -0.3 : 0.1).normalize(), Qc, PZ.hold > 0.5 ? 0.92 : 0.1); }
      if (pz.look || PZ.look) headPose(dt, pz.look || 0, 0);
    }
    function info() { return { m: +G.m.toFixed(3), phase: +G.phase.toFixed(3), contact: SIDES.map(function (D) { return +D.cw.toFixed(2); }), lock: SIDES.map(function (D) { return [LOCK[D.s].hOn, LOCK[D.s].bOn]; }), miss: SIDES.map(function (D) { return +D.miss.toFixed(4); }), twist: SIDES.map(function (D) { return +D.twist.toFixed(3); }) }; }
    function handAt(sd, out) { var D = SIDES[sd === 'l' ? 0 : 1]; return D.hand.getWorldPosition(out || V()); }
    return { update: update, info: info, height: height, standH: standH, hand: handAt, pz: PZ };
  }

  /* ---------- the figures: a drawn worker becomes a realistic one once the model is in ---------- */
  function realize(A, opt) {
    var key = opt.key || (opt.real === 'f' ? 'f' : 'm'), R = A.real = { sex: key, key: key, on: false, why: '' };
    if (!canLoad()) { R.why = 'off'; return; }
    R.opt = opt; load(key, function (S) { if (R.key !== key) return; if (S.st !== 'ok') { R.why = S.why || 'failed'; return; } if (shown(A.root)) dressUp(A); else R.pending = true; });
  }
  /* (v97) another file for the same figure (Max's clothes follow the weather): the figure keeps what it wears until the other is in */
  function relook(A, key) { var R = A.real; if (!R || R.key === key) return; var old = R.hold; R.key = key; R.sex = key; R.pending = false;
    if (!canLoad()) return; load(key, function (S) { if (R.key !== key || S.st !== 'ok') return; if (old && old.parent) old.parent.remove(old); R.on = false; R.hold = null; if (shown(A.root)) dressUp(A); else { R.pending = true; A.body.visible = true; } }); }
  /* a figure is dressed when the model is in and the figure is in the drawn scene; one put away or hidden meanwhile (a city's old practice
     sites, replaced by its training centre) waits for its first update instead, and is never built if it has none */
  function shown(o) { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; }
  function dressUp(A) { var R = A.real, S = ST[R.key]; R.pending = false; var body;
    try { body = makeBody(S.prep, R.sex, R.opt); } catch (e) { R.why = String(e && e.message || e); if (window.ISLE_TEST) throw e; return; }
    var hold = new THREE.Group(); hold.name = 'realBody'; hold.add(body.scene); A.root.add(hold); R.hold = hold; R.body = body; R.on = true; A.body.visible = false;
    hold.scale.setScalar(1 / (A.root.scale.x || 1)); hold.updateMatrixWorld(true); for (var i = 0; i < 3; i++) body.drv.update(1 / 30, hold, 0, null); // the standing pose at once: some figures are only moved when the player is near
  }
  var PZI = {};
  function step(A, dt, o) { var R = A.real; R.hold.scale.setScalar(1 / (A.root.scale.x || 1)); var sp = (A.mode === 'walk' || A.mode === 'run') ? (A.speed || 0) : 0; dt = Math.min(0.1, dt || 0);
    PZI.mode = A.mode; PZI.hold = !!A.holdR; PZI.look = o && o.look || 0; PZI.wave = !!(o && o.lawn && o.lawn.wave) || A.mode === 'wave'; PZI.seatH = A.seatH3 != null ? A.seatH3 : null;
    R.body.drv.update(dt, R.hold, sp, null, PZI);
    var H = R.body.head; if (H && window.PSTY) PSTY.tick(H, dt, PZI); }
  var _build = LUNA.build, _update = LUNA.update;
  LUNA.build = function (kind, opt) { var A = _build.apply(this, arguments); if (kind === 'worker' && opt && opt.real) { try { realize(A, opt); } catch (e) { if (window.ISLE_TEST) throw e; } } return A; };
  LUNA.update = function (A, dt, o) { if (A && A.real && A.real.pending && shown(A.root)) { try { dressUp(A); } catch (e) { if (window.ISLE_TEST) throw e; } } if (A && A.real && A.real.on) { try { step(A, dt, o); return; } catch (e) { if (window.ISLE_TEST) throw e; A.real.on = false; A.body.visible = true; if (A.real.hold) A.real.hold.visible = false; } } return _update.apply(this, arguments); };

  /* measurements for the checks: each realistic figure's joints, its lowest vertex and how the clothes sit */
  function probe(A) { var R = A && A.real; if (!R || !R.on) return R ? { on: false, why: R.why } : null; var b = R.body, B = b.bones; A.root.updateWorldMatrix(true, true); var wp = function (n) { return B[n].getWorldPosition(V()).toArray().map(function (x) { return +x.toFixed(4); }); };
    var o = { on: true, sex: b.sex, key: R.key, bkey: b.key || null, who: b.who || null, root: A.root.getWorldPosition(V()).toArray().map(function (x) { return +x.toFixed(4); }), head: wp('head'), pelvis: wp('pelvis'), hand_l: wp('hand_l'), hand_r: wp('hand_r'), foot_l: wp('foot_l'), foot_r: wp('foot_r'), meshes: b.meshes.map(function (m) { return m.name + (m.visible ? '' : '(hidden)'); }), hat: !!b.hat, drawn: A.body.visible, gait: b.drv.info() };
    var minY = 1e9, maxY = -1e9, finite = true, p = V(); b.meshes.forEach(function (m) { if (!m.visible) return; m.skeleton.update(); var n = m.geometry.attributes.position.count; for (var i = 0; i < n; i += 3) { restAt(m, i, p); if (!isFinite(p.x + p.y + p.z)) finite = false; minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); } });
    o.minY = +minY.toFixed(4); o.maxY = +maxY.toFixed(4); o.finite = finite; if (b.hat) o.hatY = +b.hat.getWorldPosition(V()).y.toFixed(4);
    if (b.head) { var hb = new THREE.Box3().setFromObject(b.head.group); o.headTop = +hb.max.y.toFixed(4); o.headLow = +hb.min.y.toFixed(4); o.glasses = !!b.head.glasses; o.parts = []; b.scene.traverse(function (q) { if (q.name && /^(watch|cup|cardigan|cardigan_arms|apron|skirt|bag|mark|pocket)$/.test(q.name)) o.parts.push(q.name); }); o.mode = A.mode; o.wave = +b.drv.pz.wave.toFixed(2); }
    return o; }
  function handOf(A, sd) { var R = A && A.real; return R && R.on ? R.body.drv.hand(sd) : null; }
  return { realize: realize, relook: relook, hand: handOf, files: FILES, state: function () { var o = {}; for (var k in ST) { var P = ST[k].prep; o[k] = { st: ST[k].st, why: ST[k].why || '' }; if (P) { o[k].tris = P.tris; o[k].vest = P.vest ? P.vest.index.count / 3 : 0; o[k].sleeves = P.sleeves ? P.sleeves.index.count / 3 : 0; o[k].head = P.head; o[k].vestRange = P.vestRange; } } return o; }, log: function () { return LOG; }, probe: probe, canLoad: canLoad };
})();
