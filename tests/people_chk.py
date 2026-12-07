# (v95, v96) the people of the jobsites: at the Taipei training ground the four practice sites' workers (a man at UREAX-HG and at the sealant
# site, a woman at PROTECT ONE and at the adhesive site) are the realistic people (chars/worker_m.js, worker_f.js) — the drawn figure hidden,
# the model's height (1.71 / 1.58 m), the soles on the ground, nothing non-finite, the jobsite's clothes on (long sleeves, the vest, the hard
# hat over the hidden hair); walking with the captured gait: the feet planted in turn, the legs reaching, the soles on the ground. Then (v96)
# a page opened from a file brings them too; a model file that cannot be loaded, and the lowest quality tier, keep the drawn figures.
# Over http first: start `python3 -m http.server 8766` in the repository.
#   BASEURL=http://127.0.0.1:8766/ python3 tests/people_chk.py <out dir> [desk|mobile]      SHOTS=1 for pictures
import asyncio, sys, json, time, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1]); DEV = sys.argv[2] if len(sys.argv) > 2 else 'desk'; FILE = os.environ.get('TK_FILE', 'build/test_min.html'); BASE = os.environ.get('BASEURL', 'http://127.0.0.1:8766/'); SHOTS = os.environ.get('SHOTS', '') == '1'
VP = {'desk': (1280, 760), 'mobile': (390, 780)}[DEV]; os.makedirs(OUT, exist_ok=True)
EV = "(c) => { try { return ISLE_x.ev(c); } catch (e) { return 'ERR ' + e; } }"
H = {'m': 1.71, 'f': 1.58}; SEX = {'ux': 'm', 'po': 'f', 'sl': 'm', 'ad': 'f'}
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
TAIPEI = "(function(){ if (TKW) tkWalkLeave(); cityArrive('taipei', 'fly', [0, 76, 0.12]); fall = null; travel = null; mode = 'walk'; document.getElementById('isTitle').hidden = true; enterHud(); root.classList.add('is-shot'); return TK && TK.id; })()"
CAM = "(function(){ var A = %s, p = A.root.getWorldPosition(new THREE.Vector3()), f = new THREE.Vector3(0, 0, 1).applyQuaternion(A.root.getWorldQuaternion(new THREE.Quaternion())); var e = p.clone().addScaledVector(f, %f); e.y += %f; luna.root.visible = false; ISLE_x.camHold([e.x, e.y, e.z], [p.x, p.y + %f, p.z]); return 1; })()"
INIT = "window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; window.ISLE_NOFLY = true; window.JOBP_FORCE = true; try { localStorage.setItem('ac-guide-lang', 'zh'); } catch (e) {}"
async def ready(pg):
    t0 = time.time()
    while time.time() - t0 < 300:
        if await pg.evaluate("() => !!(window.ISLE_x && ISLE_x.intro && ISLE_x.intro().ready) ? 1 : 0"): break
        await pg.wait_for_timeout(400)
async def shot(pg, name):
    if SHOTS:
        try: await pg.screenshot(path=os.path.join(OUT, name + '.png'), timeout=200000)
        except Exception: log('shot skipped', name)
async def main():
    bad = []
    def need(ok, what, got=''):
        log('OK ' if ok else 'BAD', what, got if isinstance(got, str) else json.dumps(got, ensure_ascii=False)[:600])
        if not ok: bad.append(what)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
        ctx = await b.new_context(viewport={"width": VP[0], "height": VP[1]}, has_touch=DEV != 'desk', is_mobile=DEV != 'desk'); pg = await ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.add_init_script(INIT)
        await pg.goto(BASE + FILE + "#/island", wait_until="commit", timeout=240000); await ready(pg)
        await pg.evaluate(EV, TAIPEI)
        st = {}
        for _ in range(90):
            st = json.loads(await pg.evaluate("() => JSON.stringify(JOBP.state())"))
            if all(st.get(k, {}).get('st') in ('ok', 'fail') for k in ('m', 'f')): break
            await pg.wait_for_timeout(1000)
        await pg.wait_for_timeout(1500)
        need(all(st.get(k, {}).get('st') == 'ok' for k in ('m', 'f')), 'both models loaded and accepted (budget, bones, rig)', {k: {x: st.get(k, {}).get(x) for x in ('st', 'why', 'tris', 'vest', 'sleeves')} for k in ('m', 'f')})
        P = json.loads(await pg.evaluate(EV, "JSON.stringify({ sites: TRS.sites.map(function (s) { return { cat: s.cat, p: JOBP.probe(s.A) }; }), hatTop: TRS.sites.map(function (s) { var h = s.A.real && s.A.real.body && s.A.real.body.hat; return h ? +new THREE.Box3().setFromObject(h).max.y.toFixed(4) : null; }) })"))
        for k, s in enumerate(P['sites']):
            p = s['p'] or {}; sx = SEX[s['cat']]
            if not p.get('on'): need(False, s['cat'] + ': the worker is the realistic person', p); continue
            h = p['maxY'] - p['root'][1]; feet = p['minY'] - p['root'][1]
            need(p['sex'] == sx and not p['drawn'] and p['finite'], '%s: a %s, the drawn figure hidden, every vertex finite' % (s['cat'], {'m': 'man', 'f': 'woman'}[sx]), {k2: p[k2] for k2 in ('sex', 'drawn', 'finite')})
            need(abs(h - H[sx]) < 0.03 and abs(feet) < 0.02, '%s: %.2f m tall (model %.2f m), the soles on the ground (%.3f m)' % (s['cat'], h, H[sx], feet), {'h': round(h, 3), 'feet': round(feet, 4)})
            need(p['hat'] and 'vest' in p['meshes'] and 'sleeves' in p['meshes'] and 'hair(hidden)' in p['meshes'] and P['hatTop'][k] and P['hatTop'][k] > p['maxY'], '%s: the jobsite clothes: long sleeves, the vest, the hard hat over the hair' % s['cat'], {'meshes': p['meshes'], 'hatTop': P['hatTop'][k], 'maxY': p['maxY']})
        need(sorted(s['cat'] for s in P['sites']) == ['ad', 'po', 'sl', 'ux'], 'the centre has its four practice sites, each with its worker', [s['cat'] for s in P['sites']])
        if SHOTS:
            await pg.evaluate(EV, CAM % ('TRS.sites[0].A', 3.0, 1.2, 0.95)); await pg.wait_for_timeout(4500); await shot(pg, 'worker_m_' + DEV)
            await pg.evaluate(EV, CAM % ('TRS.sites[1].A', 3.0, 1.1, 0.88)); await pg.wait_for_timeout(4500); await shot(pg, 'worker_f_' + DEV)
        # walking: the root moved forwards at 1.3 m/s, the figure updated at 30 frames a second for 3 s
        W = json.loads(await pg.evaluate(EV, """(function(){ var A = TRS.sites[0].A, f = new THREE.Vector3(0, 0, 1).applyQuaternion(A.root.quaternion), sp = 1.3, dt = 1 / 30, out = { locks: [], low: [], miss: 0, m: 0 }, prev = null; LUNA.setMode(A, 'walk'); A.speed = sp;
          for (var i = 0; i < 90; i++) { A.root.position.addScaledVector(f, sp * dt / (A.root.parent ? A.root.parent.getWorldScale(new THREE.Vector3()).x : 1)); A.root.updateMatrixWorld(true); LUNA.update(A, dt, {}); var g = A.real.body.drv.info(); out.m = g.m; out.miss = Math.max(out.miss, g.miss[0], g.miss[1]); var key = JSON.stringify(g.lock); if (key !== prev) { out.locks.push(key); prev = key; }
            if (i % 9 === 8) { var p = JOBP.probe(A); out.low.push(+(p.minY - p.root[1]).toFixed(4)); out.finite = p.finite; } }
          LUNA.setMode(A, 'idle'); A.speed = 0; for (var j = 0; j < 30; j++) LUNA.update(A, dt, {}); var q = JOBP.probe(A); out.after = +(q.minY - q.root[1]).toFixed(4); return JSON.stringify(out); })()"""))
        lows = W['low'][2:]
        need(W['m'] > 0.9 and W['finite'], 'walking: the captured gait carries the legs (weight %.2f), every vertex finite' % W['m'], {'m': W['m']})
        need(len(W['locks']) >= 4, 'walking: the feet are planted in turn (heel and ball locks change %d times)' % len(W['locks']), W['locks'][:6])
        need(W['miss'] < 0.03 and all(abs(x) < 0.03 for x in lows) and abs(W['after']) < 0.02, 'walking: the legs reach their feet (miss %.3f m) and the lower sole stays on the ground; standing again afterwards' % W['miss'], {'low': lows, 'after': W['after']})
        need(not errs, 'no page errors', errs[:3])
        await ctx.close()
        SITES = "JSON.stringify(TRS.sites.map(function (s) { return [s.cat, !!(s.A.real && s.A.real.on), s.A.real && s.A.real.why, s.A.body.visible]; }).concat([JOBP.state(), LUNA.quality()]))"
        async def other(url, init, route=None, wait=60):
            ctx = await b.new_context(viewport={"width": VP[0], "height": VP[1]}); pg = await ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: errs.append("console.error: " + m.text[:200]) if m.type == "error" and "ERR_" not in m.text else None)
            if route: await pg.route(route, lambda r: r.abort())
            await pg.add_init_script(init); await pg.goto(url, wait_until="commit", timeout=240000); await ready(pg)
            await pg.evaluate(EV, TAIPEI); F = None
            for _ in range(wait):
                await pg.wait_for_timeout(1000); F = json.loads(await pg.evaluate(EV, SITES))
                if all(x[1] or x[2] for x in F[:-2]): break
            await ctx.close(); return F, errs
        # a page opened from a file: the model files are scripts beside it, so the people come too
        F, errs = await other("file://" + D + "/" + FILE + "#/island", INIT)
        need(all(x[1] and not x[3] for x in F[:-2]) and not errs, 'a page opened from a file: the four workers are the realistic people, no errors', F[:-2] + [errs[:2]])
        # a model file that cannot be loaded: those figures stay drawn, the others are unaffected
        F, errs = await other(BASE + FILE + "#/island", INIT, route="**/chars/worker_f.js")
        need(all((x[1] and not x[3]) if SEX[x[0]] == 'm' else (not x[1] and 'could not load' in (x[2] or '') and x[3]) for x in F[:-2]) and not errs, 'the woman\'s model file cannot be loaded: those two stay drawn, the men are realistic, no errors', F[:-2] + [errs[:2]])
        # the lowest quality tier (software drawing here, without JOBP_FORCE): nothing is loaded, the drawn figures stay
        F, errs = await other(BASE + FILE + "#/island", INIT.replace(" window.JOBP_FORCE = true;", ""), wait=6)
        need(F[-1] < 1 and all(not x[1] and x[2] == 'off' and x[3] for x in F[:-2]) and F[-2] == {} and not errs, 'the lowest quality tier (%s): nothing loaded, the drawn figures stay, no errors' % F[-1], F)
        await b.close()
    log('RESULT', 'PASS' if not bad else 'FAIL', bad)
asyncio.run(main())
