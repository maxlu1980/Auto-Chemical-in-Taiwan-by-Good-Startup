# (v94) the guide behind the game: while the game covers the page at the start, the guide shown behind it builds no 3D views (its hero, its 3D
# model and its cross-section, and the cross-section's step pictures) — they are built when the guide is shown, as when a guide comes back after
# giving its views up. Checks: (1) at the title, no guide view is alive and the guide's page itself is built; (2) the title's technical-data button
# opens the guide, and its hero, 3D model and cross-section are then built and its step pictures made; (3) a guide opened directly by its address
# builds its views as before; (4) back into the game and out again, the views are still there, and no step pictures are made while the game
# covers the guide; no page errors anywhere.
#   python3 tests/cover_chk.py <desk|mobile> [ux,sl]
import asyncio, sys, json, time, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEV = sys.argv[1]; CATS = (sys.argv[2] if len(sys.argv) > 2 else 'ux,sl').split(','); FILE = os.environ.get('TK_FILE', 'build/test_min.html')
VP = {'desk': (1280, 760), 'mobile': (390, 780)}[DEV]
ROUTE = {'ux': '#/ureax-hg', 'po': '#/protect-one', 'sl': '#/sealant', 'ad': '#/adhesive'}
MOD = {'ux': 'UX', 'po': 'PO', 'sl': 'SL', 'ad': 'AD'}
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
VIEWS = """(c) => { const p = { ux: 'ux', po: 'po', sl: 'sl', ad: 'ad' }[c], M = window[{ ux: 'UX', po: 'PO', sl: 'SL', ad: 'AD' }[c]];
  const hp = document.getElementById(p + 'HeroPic'), st = M && M.state ? M.state() : {};
  return { all: window.CRView && CRView.all ? CRView.all.length : -1, insp: !!window[p + 'Inspector'], sec: !!window[p + 'Section'], hero: !!(hp && hp.classList.contains('is-3d')),
           snaps: st.snaps || 0, built: !!(document.getElementById({ ux: 'catUreax', po: 'catProtect', sl: 'catSealant', ad: 'catAdhesive' }[c]) || {}).innerHTML, open: document.body.classList.contains('isle-open'), hash: location.hash }; }"""
async def title_ready(pg):
    t0 = time.time()
    while time.time() - t0 < 420:
        if await pg.evaluate("() => !!(window.ISLE_x && ISLE_x.intro && ISLE_x.intro().ready)"): break
        await pg.wait_for_timeout(400)
    for _ in range(160):
        if await pg.evaluate("() => { const b = document.getElementById('acBoot'); if (!b || b.hidden) return true; const cs = getComputedStyle(b); return cs.display === 'none' || parseFloat(cs.opacity) < 0.02; }"): break
        await pg.wait_for_timeout(400)
    await pg.wait_for_timeout(1500)
async def views_built(pg, c, need_snaps=True, limit=150):
    t0 = time.time(); v = None
    while time.time() - t0 < limit:
        v = await pg.evaluate(VIEWS, c)
        if v['insp'] and v['sec'] and v['hero'] and (v['snaps'] > 0 or not need_snaps): break
        await pg.wait_for_timeout(1000)
    return v, round(time.time() - t0, 1)
async def main():
    bad = []
    def need(ok, what, got=''):
        log('OK ' if ok else 'BAD', what, json.dumps(got, ensure_ascii=False)[:400])
        if not ok: bad.append(what)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
        for c in CATS:
            ctx = await b.new_context(viewport={"width": VP[0], "height": VP[1]}, has_touch=DEV != 'desk', is_mobile=DEV != 'desk'); pg = await ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: errs.append("console.error: " + m.text[:200]) if m.type == "error" and "ERR_" not in m.text else None)
            await pg.add_init_script("window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; try { localStorage.setItem('ac-guide-lang', 'zh'); localStorage.setItem('ac-guide-cat', '" + c + "'); } catch (e) {}")
            # 1. the start, as a visitor has it: the game's title over the guide last seen
            await pg.goto("file://" + D + "/" + FILE, wait_until="commit", timeout=240000); await title_ready(pg)
            v = await pg.evaluate(VIEWS, c)
            need(v['open'] and v['built'] and v['all'] == 0 and not v['insp'] and not v['sec'] and not v['hero'], '%s %s: at the title the guide behind the game is built, with no 3D view alive' % (DEV, c), v)
            # 2. the title's technical-data button: the guide, and its views built
            await pg.evaluate("() => document.getElementById('isSkip').click()")
            v, dt = await views_built(pg, c)
            need(not v['open'] and v['insp'] and v['sec'] and v['hero'] and v['snaps'] > 0, '%s %s: shown, the guide builds its hero, 3D model and cross-section and makes its step pictures (%.1f s)' % (DEV, c, dt), v)
            # 4. into the game and out again
            await pg.evaluate("() => { try { Menu.open(false); } catch (e) {} location.hash = '#/island'; }")
            for _ in range(40):
                if await pg.evaluate("() => document.body.classList.contains('isle-open')"): break
                await pg.wait_for_timeout(250)
            o0 = await pg.evaluate(VIEWS, c); await pg.wait_for_timeout(6000); o = await pg.evaluate(VIEWS, c)
            need(o['snaps'] <= o0['snaps'] + 1, '%s %s: while the game covers the guide, no step pictures are made (at most the one under way finishes)' % (DEV, c), {'entering': o0['snaps'], 'after_6s': o['snaps']})
            await pg.evaluate("(r) => { location.hash = r; }", ROUTE[c]); await pg.wait_for_timeout(1500)
            for _ in range(60):
                if not await pg.evaluate("() => document.body.classList.contains('isle-open')"): break
                await pg.evaluate("() => { try { ISLE_x.ev('close()'); } catch (e) {} }"); await pg.wait_for_timeout(1000)
            v2, dt2 = await views_built(pg, c, False, 60)
            need(o['open'] and not v2['open'] and v2['insp'] and v2['sec'] and v2['hero'], '%s %s: into the game and back, the guide still has its views' % (DEV, c), {'in_game': o, 'back': v2})
            need(not errs, '%s %s: no page errors' % (DEV, c), errs[:3])
            await ctx.close()
            # 3. the guide by its address: no game, the views built at once as before
            ctx = await b.new_context(viewport={"width": VP[0], "height": VP[1]}, has_touch=DEV != 'desk', is_mobile=DEV != 'desk'); pg = await ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script("window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; try { localStorage.setItem('ac-guide-lang', 'zh'); } catch (e) {}")
            await pg.goto("file://" + D + "/" + FILE + ROUTE[c], wait_until="load", timeout=240000)
            v, dt = await views_built(pg, c)
            need(not v['open'] and v['insp'] and v['sec'] and v['hero'] and v['snaps'] > 0 and not errs, '%s %s: opened by its address, the guide builds its views as before (%.1f s)' % (DEV, c, dt), {'v': v, 'errs': errs[:3]})
            await ctx.close()
        await b.close()
    log('RESULT', 'PASS' if not bad else 'FAIL', bad)
asyncio.run(main())
