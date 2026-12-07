# (v91) the copyright declaration, shown and express: at the foot of every page the © line is always visible and the full notice (whose each
# part of the site is, the third-party licences, the voice credits as their terms ask) opens in place; an address ending in #rights opens it;
# the game's title card shows the © line and its link leaves the game for the open notice; the opening film's credit names every voice in full.
# In the three languages, on a desktop and a phone; the notice must fit the width (no sideways scroll).
#   python3 rights_chk.py <out dir> [desk,mobile] [zh,en,ja]
import asyncio, sys, json, time, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; DEVS = (sys.argv[2] if len(sys.argv) > 2 else 'desk,mobile').split(','); LANGS = (sys.argv[3] if len(sys.argv) > 3 else 'zh,en,ja').split(',')
FILE = os.environ.get('TK_FILE', 'build/test_min.html'); os.makedirs(OUT, exist_ok=True)
VP = {'desk': (1280, 760), 'mobile': (390, 780)}
MUST = ['© 2026 Good Startup LTD.', 'AUTO CHEMICAL INDUSTRY CO., LTD.', 'VOICEVOX:春日部つむぎ', 'VOICEVOX:後鬼', 'VOICEVOX:玄野武宏', 'Kokoro-82M', 'three.js r147', 'three-mesh-bvh', 'docx', 'pdfmake', 'SIL Open Font License 1.1', 'CC0 1.0', 'CC BY 4.0', 'Open-Meteo', 'AccuWeather', 'MPFB2', 'MakeHuman', 'mocap.cs.cmu.edu', 'NSF EIA-0196217', 'GLTFLoader']
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
NOTE = r"""() => { const R = document.getElementById('rights'), C = R && R.querySelector('.rights__copy'), M = document.getElementById('rightsMore'), B = document.getElementById('rightsBody'); if (!R) return null; const r = R.getBoundingClientRect(), cs = getComputedStyle(C);
  return { copy: C.textContent, copyVis: cs.display !== 'none' && cs.visibility !== 'hidden' && C.getBoundingClientRect().height > 0, open: !!(M && M.open), sum: M ? M.querySelector('summary').textContent : '', items: B ? B.querySelectorAll('dt').length : 0, text: B ? B.textContent : '',
    links: B ? [...B.querySelectorAll('a')].map(a => a.href) : [], top: Math.round(r.top), vh: innerHeight, sw: document.documentElement.scrollWidth, vw: innerWidth, hash: location.hash, lang: document.documentElement.lang,
    over: B ? [...B.querySelectorAll('dt, dd, a')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).length : -1 }; }"""
async def ready(pg):
    t0 = time.time()
    while time.time() - t0 < 300:
        if await pg.evaluate("() => !!(window.ISLE_x && ISLE_x.intro && ISLE_x.intro().ready) ? 1 : 0"): return True
        await pg.wait_for_timeout(400)
    return False
async def main():
    bad = []
    def need(ok, what, info=''):
        log(('OK  ' if ok else 'BAD ') + what, info if (not ok or len(str(info)) < 300) else str(info)[:300])
        if not ok: bad.append(what)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
        for dev in DEVS:
            for lang in LANGS:
                tag = dev + '/' + lang
                ctx = await b.new_context(viewport={"width": VP[dev][0], "height": VP[dev][1]}, has_touch=dev != 'desk', is_mobile=dev != 'desk'); pg = await ctx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
                await pg.add_init_script("window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; window.ISLE_NOFLY = true; try { localStorage.setItem('ac-guide-lang', '" + lang + "'); } catch (e) {}")
                # 1. an address ending in #rights: the guide, the notice open and in view
                await pg.goto("file://" + D + "/" + FILE + "#rights", wait_until="load", timeout=240000); await pg.wait_for_timeout(2500)
                n = await pg.evaluate(NOTE)
                need(n and n['copyVis'] and n['copy'].startswith('© 2026 Good Startup LTD.') and len(n['copy']) > 120, tag + ': the © declaration is shown at the foot', n and n['copy'][:90])
                need(n and n['open'] and n['items'] == 11 and 0 <= n['top'] < n['vh'] * 0.6, tag + ': #rights opens the full notice in view (11 parts, v95: the people and their motion)', n and {k: n[k] for k in ('open', 'items', 'top', 'vh', 'hash')})
                miss = [m for m in MUST if n and m not in (n['copy'] + n['text'])]
                need(not miss, tag + ': the notice names every right holder and licence', miss)
                need(n and any(l.endswith('/LICENSE') for l in n['links']) and any(l.endswith('/THIRD_PARTY_NOTICES.md') for l in n['links']), tag + ': links to LICENSE and THIRD_PARTY_NOTICES', n and n['links'])
                need(n and n['sw'] <= n['vw'] + 1 and n['over'] == 0, tag + ': the notice fits the width', n and (n['sw'], n['vw'], n['over']))
                await pg.screenshot(path=OUT + '/rights_%s_%s.png' % (dev, lang))
                # 2. the game's title card: the © line, and its link to the notice
                await pg.goto("about:blank"); await pg.goto("file://" + D + "/" + FILE, wait_until="commit", timeout=240000); ok = await ready(pg)  # a fresh load: the title card
                for _ in range(120):
                    if await pg.evaluate("() => { const b = document.getElementById('acBoot'); if (!b || b.hidden) return true; const cs = getComputedStyle(b); return cs.display === 'none' || parseFloat(cs.opacity) < 0.02; }"): break
                    await pg.wait_for_timeout(500)
                await pg.wait_for_timeout(1200)
                tc = await pg.evaluate("""() => { const c = document.getElementById('isCopy'), l = document.getElementById('isRights'); if (!c || !l) return null; const r = l.getBoundingClientRect(), rc = c.getBoundingClientRect(), tin = document.querySelector('.isle__tin'), rt = tin ? tin.getBoundingClientRect() : null;
                  return { copy: c.textContent, link: l.textContent, lh: Math.round(r.height), inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth + 0.5, copyIn: rc.bottom <= innerHeight && rc.right <= innerWidth + 0.5, inCard: !rt || (r.bottom - 5 <= rt.bottom - 3 && r.top >= rt.top), cIn: !rt || (rc.bottom <= rt.bottom - 3), credit: document.getElementById('isCredit').textContent }; }""")
                need(ok and tc and tc['copy'].startswith('© 2026 Good Startup LTD.') and tc['link'] and tc['inView'] and tc['copyIn'] and tc['inCard'] and tc['cIn'] and tc['lh'] >= 24, tag + ': the title card shows the © line and the link to the notice (in the card, unclipped; the link a 24 px target)', tc)
                need(tc and 'VOICEVOX:春日部つむぎ' in tc['credit'] and 'VOICEVOX:後鬼' in tc['credit'] and 'VOICEVOX:玄野武宏' in tc['credit'], tag + ': the title card credits every voice in full', tc and tc['credit'][:120])
                await pg.screenshot(path=OUT + '/title_%s_%s.png' % (dev, lang))
                await pg.click('#isRights'); await pg.wait_for_timeout(2500)
                n2 = await pg.evaluate(NOTE); gone = await pg.evaluate("() => { const r = document.querySelector('.isle'); return !r || r.hidden || getComputedStyle(r).display === 'none'; }")
                need(gone and n2 and n2['open'] and n2['hash'] == '#rights' and 0 <= n2['top'] < n2['vh'] * 0.6, tag + ': the link leaves the game for the open notice, in view', n2 and {k: n2[k] for k in ('open', 'top', 'vh', 'hash')})
                # 3. the opening film's credit
                fc = await pg.evaluate("() => { try { return ISLE_x.ev(\"opx('credit')\"); } catch (e) { return 'ERR ' + e; } }")
                need(isinstance(fc, str) and all(v in fc for v in ('VOICEVOX:春日部つむぎ', 'VOICEVOX:後鬼', 'VOICEVOX:玄野武宏', '© 2026 Good Startup LTD.')), tag + ': the opening film credits every voice in full and carries the © line', fc)
                need(not errs, tag + ': no page errors', errs[:3])
                await ctx.close()
        await b.close()
    log('RESULT', 'PASS' if not bad else 'FAIL', bad)
asyncio.run(main())
