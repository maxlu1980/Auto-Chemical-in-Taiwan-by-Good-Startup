# (v99) the finder and the evolved interface of the technical-data pages (src/evo.js, src/css_evo.css):
#   the page is no wider than the screen; the header carries the finder's button, the search and the reading's progress; under the cover of
#   the guide stand the four ways in (jobsite, product, advantage, procedure) and the search; the finder opens as a dialog (by its button,
#   by "/" and by Ctrl+K), keeps the focus, closes with Esc; each way in shows everything the guides hold for it (every scenario, every
#   product of the Products menu, every key fact, every section of the four headers); a card leads to the guide, the section and the
#   scenario it names; the search finds, moves with the arrow keys and goes with Enter; the long tables are folded and open on demand;
#   on a phone a dock stands at the thumb and the sections come in a sheet; in the three languages, with no page errors.
#   python3 evo_chk.py <out dir> <desk|mobile> [zh,en,ja]      (BASEURL=http://127.0.0.1:8766/ to test over http)
import asyncio, sys, json, time, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, DEV = sys.argv[1], sys.argv[2]; LANGS = (sys.argv[3] if len(sys.argv) > 3 else 'zh,en,ja').split(','); os.makedirs(OUT, exist_ok=True)
FILE = os.environ.get('TK_FILE', 'build/test_min.html'); BASE = os.environ.get('BASEURL') or ('file://' + D + '/')
VP = {'desk': (1280, 760), 'mobile': (390, 780)}[DEV]
H = {'zh': ('導覽', '今天要解決什麼？', '顯示完整表格', '防水'), 'en': ('Finder', 'What are you solving today?', 'Show the whole table', 'roof'), 'ja': ('ナビ', '今日は何を解決しますか？', '表をすべて表示', '防水')}
bad = []
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
def need(ok, what, info=''):
    log('OK ' if ok else 'BAD', what, info if isinstance(info, str) else json.dumps(info, ensure_ascii=False)[:420])
    if not ok: bad.append(what)
ST = "() => { const s = EVO.state(), h = document.getElementById('evoHub'), a = document.activeElement; return Object.assign(s, { hidden: h.getAttribute('aria-hidden'), role: h.getAttribute('role'), modal: h.getAttribute('aria-modal'), focusIn: !!(a && h.contains(a)), focus: a ? (a.id || a.className || a.tagName) : '', lock: document.documentElement.style.overflow, cat: Menu.cat(), hash: location.hash, y: Math.round(pageYOffset), q: (document.getElementById('evoQ') || {}).value, res: document.querySelectorAll('#evoRes [role=option]').length, sel: [].findIndex.call(document.querySelectorAll('#evoRes [role=option]'), x => x.getAttribute('aria-selected') === 'true'), none: !!document.querySelector('#evoRes p'), ext: document.querySelectorAll('#evoHub a.evo-card--ext[target=_blank][rel=noopener]').length, head: (document.querySelector('.evo-hub__h') || {}).textContent }); }"
DATA = "() => { const c = ['ux', 'po', 'sl', 'ad']; return { scn: AC_ORDER.length + PO_ORDER.length + SL_ORDER.length + AD_ORDER.length, prod: c.reduce((n, k) => n + (Menu.home(k).products || []).filter(p => p.anchor || p.url).length, 0) + 4, ext: c.reduce((n, k) => n + (Menu.home(k).products || []).filter(p => !p.anchor && p.url).length, 0), adv: c.reduce((n, k) => n + tr(k + '.strip').length, 0), links: c.reduce((n, k) => n + NAVS[k].links.length, 0) + (NAVS.po.links.some(l => l[0] === '#po-scenarios') ? 0 : 1), ux: NAVS.ux.links.map(l => l[0]), calc: NAVS.ux.calc }; }"
async def run(pw, lang):
    b = await pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
    ctx = await b.new_context(viewport={"width": VP[0], "height": VP[1]}, has_touch=DEV != 'desk', is_mobile=DEV == 'mobile', device_scale_factor=1); pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    await pg.add_init_script("window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; try { localStorage.setItem('ac-guide-lang', '%s'); localStorage.setItem('ac-guide-theme', 'light'); } catch (e) {}" % lang)
    await pg.goto(BASE + FILE + '#/ureax-hg', wait_until="load", timeout=240000); await pg.wait_for_timeout(4500); T = lang + '/' + DEV + ': '
    hub, head, fopen, word = H[lang]; d = await pg.evaluate(DATA)
    w = await pg.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, hdr: Math.round(document.getElementById('siteHeader').getBoundingClientRect().height) })")
    need(w['sw'] <= w['iw'] + 1 and w['iw'] == VP[0], T + 'the page is no wider than the screen', w)
    hd = await pg.evaluate("() => { const b = document.getElementById('evoHubBtn'), s = document.getElementById('evoSearchBtn'), r = b && b.getBoundingClientRect(); return { btn: b ? b.innerText.trim() : null, label: b ? b.getAttribute('aria-label') : null, seen: !!r && r.width > 0 && r.right <= innerWidth && r.top >= 0, h: r ? Math.round(r.height) : 0, search: !!s && !!s.getAttribute('aria-label'), bar: !!document.querySelector('#siteHeader .evo-progress i'), menu: !!document.getElementById('pmenuBtn') }; }")
    need((hd['btn'] == hub or (lang == 'en' and DEV == 'mobile')) and hd['seen'] and hd['h'] >= 36 and hd['search'] and hd['bar'] and hd['menu'] and bool(hd['label']), T + "the header: the finder's button, the search, the progress, and the Products menu still there", hd)
    if DEV == 'mobile': need(w['hdr'] <= 200, T + 'the header of a phone is short', w)
    st = await pg.evaluate("() => { const s = document.querySelector('main:not([hidden]) .evo-strip'); return s ? { n: s.querySelectorAll('.evo-lens').length, after: !!(s.previousElementSibling && s.previousElementSibling.classList.contains('cover')), min: Math.min.apply(null, [].map.call(s.querySelectorAll('.evo-lens'), x => Math.round(x.getBoundingClientRect().height))) } : null; }")
    need(bool(st) and st['n'] == 5 and st['after'] and st['min'] >= 44, T + 'under the cover: the four ways in and the search', st)
    # ---- the dialog: its button, its lenses, the keys
    await pg.click('#evoHubBtn'); await pg.wait_for_timeout(500); s = await pg.evaluate(ST)
    need(s['open'] and s['hidden'] == 'false' and s['role'] == 'dialog' and s['modal'] == 'true' and s['focusIn'] and s['lock'] == 'hidden' and s['head'] == head, T + 'the button opens the finder: a dialog, the focus inside, the page behind held', s)
    await pg.screenshot(path=os.path.join(OUT, 'hub_%s_%s.png' % (lang, DEV)))
    for l, key, n in (('site', 'cards', d['scn']), ('prod', 'cards', d['prod']), ('adv', 'cards', d['adv']), ('flow', 'chips', d['links'])):
        await pg.evaluate("(l) => document.getElementById('evoTab-' + l).click()", l); await pg.wait_for_timeout(250); s = await pg.evaluate(ST)
        need(s['lens'] == l and s[key] == n, T + 'by %s: everything the guides hold for it (%d)' % (l, n), {k: s[k] for k in ('lens', 'cards', 'chips', 'ext')})
        if l == 'prod': need(s['ext'] == d['ext'], T + "the products without a section of their own: the maker's page in a new tab", [s['ext'], d['ext']])
    await pg.focus('#evoTab-flow'); await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(200); s = await pg.evaluate(ST)
    need(s['lens'] == 'site' and 'evoTab-site' in s['focus'], T + 'the arrow keys move between the ways in', [s['lens'], s['focus']])
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); s = await pg.evaluate(ST)
    need(not s['open'] and s['hidden'] == 'true' and s['lock'] == '' and 'evoHubBtn' in s['focus'], T + 'Esc closes it, the focus back on its button', {k: s[k] for k in ('open', 'hidden', 'lock', 'focus')})
    await pg.keyboard.press('/'); await pg.wait_for_timeout(400); s = await pg.evaluate(ST); need(s['open'], T + '"/" opens it', s['open'])
    await pg.focus('#evoQ'); await pg.keyboard.type(word); await pg.wait_for_timeout(300); s = await pg.evaluate(ST)
    need(s['res'] >= 3 and s['sel'] == 0, T + 'the search finds ("%s")' % word, {k: s[k] for k in ('res', 'sel', 'q')})
    await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(120); s2 = await pg.evaluate(ST); tgt = await pg.evaluate("() => { const x = document.querySelector('#evoRes [aria-selected=true]'); return [x.getAttribute('data-evo-go'), x.getAttribute('data-a')]; }")
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1800); s = await pg.evaluate(ST)
    need(s2['sel'] == 1 and not s['open'] and s['cat'] == tgt[0] and (s['hash'] == tgt[1] or (not tgt[1] and s['hash'] == '#' + tgt[0] + '-top')), T + 'the arrow keys choose, Enter goes there', [s2['sel'], tgt, s['cat'], s['hash']])
    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(400); await pg.focus('#evoQ'); await pg.keyboard.type('zzqqxv'); await pg.wait_for_timeout(250); s = await pg.evaluate(ST)
    need(s['open'] and s['res'] == 0 and s['none'], T + 'Ctrl+K opens it; nothing found says so', {k: s[k] for k in ('open', 'res', 'none')})
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200); s1 = await pg.evaluate(ST); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); s = await pg.evaluate(ST)
    need(s1['open'] and s1['q'] == '' and not s['open'], T + 'Esc clears the search first, then closes', [s1['open'], s1['q'], s['open']])
    # ---- a card leads to the guide, the section and the scenario it names
    SYS = {'ux': '#ux-system', 'po': '#po-scenarios', 'sl': '#sl-system', 'ad': '#ad-system'}
    for i, c in enumerate(('ux', 'po', 'sl', 'ad')):
        await pg.evaluate("EVO.open('site')"); await pg.wait_for_timeout(300)
        scn = await pg.evaluate("(c) => { const x = [].filter.call(document.querySelectorAll('#evoPanel .evo-card'), e => e.getAttribute('data-evo-go') === c); const y = x[x.length - 1]; const s = y.getAttribute('data-s'); y.click(); return s; }", c); await pg.wait_for_timeout(2600 if i else 1500)
        r = await pg.evaluate("(c) => { const t = document.querySelector('[data-' + c + 'scn][aria-selected=\"true\"]'), el = document.getElementById(location.hash.slice(1)), top = el ? Math.round(el.getBoundingClientRect().top) : null; return { cat: Menu.cat(), hash: location.hash, sel: t && t.getAttribute('data-' + c + 'scn'), open: EVO.isOpen(), top: top, ih: innerHeight, strip: document.querySelectorAll('main:not([hidden]) .evo-strip .evo-lens').length }; }", c)
        need(r['cat'] == c and r['hash'] == SYS[c] and r['sel'] == scn and not r['open'] and r['top'] is not None and -40 <= r['top'] <= r['ih'] * 0.75 and r['strip'] == 5, T + 'a jobsite card of %s: its guide, its section, its scenario chosen' % c, dict(r, scn=scn))
    miss = await pg.evaluate("() => ['ux', 'po', 'sl', 'ad'].map(c => { Menu.show(c, { scroll: false }); return NAVS[c].links.concat(c === 'po' ? [['#po-scenarios']] : []).filter(l => !document.getElementById(l[0].slice(1))).map(l => l[0]); })")
    need(all(len(m) == 0 for m in miss), T + 'every section the finder names is on its page', miss)
    await pg.evaluate("EVO.open('prod')"); await pg.wait_for_timeout(300)
    pr = await pg.evaluate("() => { const x = [].filter.call(document.querySelectorAll('#evoPanel .evo-card[data-p]'), e => e.getAttribute('data-evo-go') === 'ux'); const y = x[x.length - 1]; const o = [y.getAttribute('data-a'), y.getAttribute('data-p')]; y.click(); return o; }"); await pg.wait_for_timeout(1800); s = await pg.evaluate(ST)
    need(s['cat'] == 'ux' and s['hash'] == pr[0] and not s['open'], T + 'a product card: its place in its guide', [pr, s['cat'], s['hash']])
    # ---- the long tables: folded, opened on demand
    await pg.evaluate("Menu.show('ux', { anchor: '#ux-vs' })"); await pg.wait_for_timeout(2600)
    F = "() => { const w = document.querySelector('#ux-vs .evo-fold'), b = w && w.nextElementSibling; return w && b ? { ch: w.clientHeight, sh: w.scrollHeight, ex: b.getAttribute('aria-expanded'), txt: b.textContent.trim(), btn: b.classList.contains('evo-foldbtn') } : null; }"
    f0 = await pg.evaluate(F); need(bool(f0) and f0['btn'] and f0['ex'] == 'false' and f0['ch'] <= 470 < f0['sh'] and f0['txt'] == fopen, T + 'the long comparison table is folded, with its button', f0)
    if f0:
        await pg.evaluate("document.querySelector('#ux-vs .evo-foldbtn').click()"); await pg.wait_for_timeout(250); f1 = await pg.evaluate(F)
        need(f1['ex'] == 'true' and f1['ch'] >= f1['sh'] - 2, T + 'the button shows the whole table', f1)
        await pg.evaluate("document.querySelector('#ux-vs .evo-foldbtn').click()"); await pg.wait_for_timeout(250); f2 = await pg.evaluate(F); need(f2['ex'] == 'false' and f2['ch'] <= 470, T + 'and folds it again', f2)
    if DEV == 'desk':
        await pg.evaluate("window.scrollTo(0, 400)"); await pg.wait_for_timeout(250); await pg.evaluate("window.scrollTo(0, 1800)"); await pg.wait_for_timeout(500)
        a = await pg.evaluate("() => ({ compact: document.getElementById('siteHeader').classList.contains('evo-compact'), bar: document.querySelector('.evo-progress i').style.transform })")
        await pg.evaluate("window.scrollTo(0, 1500)"); await pg.wait_for_timeout(500); c2 = await pg.evaluate("() => document.getElementById('siteHeader').classList.contains('evo-compact')")
        sc = float(a['bar'].replace('scaleX(', '').replace(')', '') or 0) if a['bar'] else 0
        need(a['compact'] and 0 < sc < 1 and not c2, T + "reading down draws the distributor's line up and moves the progress; reading up brings it back", [a, c2])
    else:
        await pg.evaluate("Menu.show('ux', { anchor: '#ux-top' })"); await pg.wait_for_timeout(2200)
        dk = await pg.evaluate("() => { const d = document.getElementById('evoDock'), r = d.getBoundingClientRect(); return { n: d.children.length, bottom: Math.round(r.bottom), ih: innerHeight, minH: Math.min.apply(null, [].map.call(d.children, x => Math.round(x.getBoundingClientRect().height))), disp: getComputedStyle(d).display }; }")
        need(dk['n'] == 4 and dk['disp'] != 'none' and dk['bottom'] <= dk['ih'] and dk['bottom'] > dk['ih'] - 60 and dk['minH'] >= 44, T + 'the dock stands at the thumb: four buttons a thumb can hit', dk); await pg.screenshot(path=os.path.join(OUT, 'page_%s_%s.png' % (lang, DEV)))
        await pg.evaluate("document.querySelector('#evoDock [data-evo=sheet]').click()"); await pg.wait_for_timeout(600)
        sh = await pg.evaluate("() => { const s = document.getElementById('evoSheet'); return { open: s.classList.contains('is-open'), links: [].map.call(s.querySelectorAll('.evo-sheet__p > a'), a => a.getAttribute('href')), guides: s.querySelectorAll('.evo-sheet__seg a').length }; }")
        need(sh['open'] and sh['links'] == d['ux'] and sh['guides'] == 4, T + 'the sheet: the sections of the guide in view, and the four guides', sh)
        await pg.evaluate("document.querySelectorAll('#evoSheet .evo-sheet__p > a')[2].click()"); await pg.wait_for_timeout(1500); r = await pg.evaluate("() => ({ open: document.getElementById('evoSheet').classList.contains('is-open'), hash: location.hash })")
        need(not r['open'] and r['hash'] == d['ux'][2], T + 'a section of the sheet: there, the sheet away', r)
        await pg.evaluate("document.querySelector('#evoDock [data-evo=calc]').click()"); await pg.wait_for_timeout(1500); hc = await pg.evaluate("location.hash"); need(hc == d['calc'], T + "the dock's estimate button: the calculator", hc)
    w2 = await pg.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth })"); need(w2['sw'] <= w2['iw'] + 1, T + 'still no wider than the screen at the end', w2)
    need(len(errs) == 0, T + 'no page errors', errs[:4]); await b.close()
async def main():
    async with async_playwright() as pw:
        for lang in LANGS: await run(pw, lang)
    log('RESULT', 'PASS' if not bad else 'FAIL', bad)
asyncio.run(main()); sys.exit(1 if bad else 0)
