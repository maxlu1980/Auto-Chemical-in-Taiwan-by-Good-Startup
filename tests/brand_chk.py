# (v92) competitors only by code: no other maker's brand, product or model name, and no link to another maker's documents (v93: nor the name of
# the tool maker whose caulking gun the animations once copied — the gun is now an unbranded design), anywhere on the site — neither in the sources
# (src/, base64 data left out) nor in what the four guides render in the three languages (every text node and the titles, labels and alt texts, hidden ones included). The comparison sections must still be there, with their codes and the legend.
#   python3 brand_chk.py <out dir> [zh,en,ja]
import asyncio, sys, json, time, os, re, glob, hashlib
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; LANGS = (sys.argv[2] if len(sys.argv) > 2 else 'zh,en,ja').split(','); FILE = os.environ.get('TK_FILE', 'build/test_min.html'); os.makedirs(OUT, exist_ok=True)
# brands, product families, model names and the makers' document hosts that must not appear — kept here only as truncated SHA-256 digests of the
# lower-cased names, so this public test does not itself carry them; every word (and word pair) of the text, every 2–8 character run of kana or
# kanji, and every label of a link's host is hashed and looked up
BAD = {'09d74a95afa21bc3', '0b31f2bc1f9b9731', '0bfda6517215b59c', '10f1946e90931f03', '17f5114879731b4e', '1e7cb4643b84de4a', '2667290dab0e20bc', '268362ec7196f49c', '337cc38c4e915612', '41f9c63ef074290a', '427a687691b024a7', '475cab362d66f34f', '47e10bf38da5fcde', '4821b5c436c9cc94', '53166776c6353e28', '56dc1a011eb4606c', '5cf983ce2315bee9', '628007afc1f28162', '66fe817dba65bf33', '678e47e51b8bd1a2', '6f001ef037733b0e', '83b5bae5f088f438', '8eb9e468659b2010', '926e7d54e7311000', '946e72a459264d0c', '9590651f2922660f', '986743d3942c0f9b', '9878ad567ee4da07', '98de79489bbe3288', 'a04db00def1c9c48', 'b0bb4c0fd114da89', 'b42439044aa3c5c2', 'b46a7efef3de00fc', 'b53201ea5994e3a4', 'b58ce5eaff032bfa', 'c904fc9e9f128927', 'cb1a05bd5a412dc5', 'cec9a6815b332b59', 'da1377f069d2e979', 'dca2d6649112e184', 'eee99e1537045b49', 'f7b7153f3a8262fd', 'f8792d20da7a0a39', 'fd268f96fe96b70e', 'fd4319bfc5ecf125', 'fdc34a13a445c1d7', 'ff6b1c44fb9488ad'}
def h16(t): return hashlib.sha256(t.encode('utf-8')).hexdigest()[:16]
def hits(text):
    out = set(); lat = re.findall(r'[A-Za-z][A-Za-z0-9\-]*', text)
    toks = [t.lower() for t in lat]
    for i, t in enumerate(toks):
        cands = [t] + t.split('-') + ([t + ' ' + toks[i + 1]] if i + 1 < len(toks) else [])
        for c in cands:
            if c and h16(c) in BAD: out.add(lat[i] if c in (t,) or '-' in t else c)
    for run in re.findall(r'[\u3040-\u30ff\u4e00-\u9fff]+', text):
        for L in range(2, 9):
            for i in range(0, len(run) - L + 1):
                if h16(run[i:i + L]) in BAD: out.add(run[i:i + L])
    return out
def host_hits(urls):
    out = set()
    for u in urls:
        m = re.match(r'[a-z]+://([^/:?#]+)', u.lower())
        if m:
            for lab in m.group(1).split('.'):
                if h16(lab) in BAD: out.add(m.group(1))
    return out
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
TEXT = r"""() => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  let n; while ((n = w.nextNode())) out.push(n.nodeValue);
  document.querySelectorAll('[title],[aria-label],[alt],[placeholder]').forEach(e => ['title', 'aria-label', 'alt', 'placeholder'].forEach(a => { const v = e.getAttribute(a); if (v) out.push(v); }));
  return { text: out.join('\n'), links: [...document.querySelectorAll('a[href]')].map(a => a.href), src: [...document.querySelectorAll('.vs-src__list li')].map(li => li.textContent.slice(0, 80)), vs: document.querySelectorAll('.vs-card').length }; }"""
async def main():
    bad = []
    def need(ok, what, info=''):
        log(('OK  ' if ok else 'BAD ') + what, info if (not ok or len(str(info)) < 300) else str(info)[:300])
        if not ok: bad.append(what)
    # 1. the sources (long base64 runs left out: embedded audio, images and fonts)
    found = []
    for f in sorted(glob.glob(os.path.join(D, 'src', '*'))):
        if not os.path.isfile(f): continue
        s = re.sub(r'[A-Za-z0-9+/=]{60,}', ' ', open(f, encoding='utf-8', errors='ignore').read())
        for w in sorted(hits(s) | host_hits(re.findall(r'https?://[^\s\'"<>)]+', s))): found.append('%s: %s' % (os.path.basename(f), w))
    need(not found, 'sources: no other maker\'s brand, product, model name or document host', found[:8])
    # 2. what the guides render
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
        for lang in LANGS:
            ctx = await b.new_context(viewport={"width": 1280, "height": 760}); pg = await ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script("window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; window.ISLE_NOFLY = true; try { localStorage.setItem('ac-guide-lang', '" + lang + "'); } catch (e) {}")
            for rt in ['#/ureax-hg', '#/protect-one', '#/sealant', '#/adhesive']:
                await pg.goto("about:blank"); await pg.goto("file://" + D + "/" + FILE + rt, wait_until="load", timeout=240000); await pg.wait_for_timeout(4000)
                r = await pg.evaluate(TEXT); found = sorted(hits(r['text'])); lk = sorted(host_hits(r['links']))
                need(not found and not lk, '%s %s: no other maker\'s name on the page, no link to their documents' % (lang, rt), {'names': found, 'links': lk[:4]})
                if rt in ('#/ureax-hg', '#/sealant'):
                    legend = {'zh': '製造商與產品以代號表示', 'en': 'shown by code', 'ja': '記号で表示'}[lang]
                    codes = re.findall(r'\b[A-G]-\d+\b', r['text'])
                    need(r['vs'] >= 6 and len(codes) >= 20 and legend in r['text'] and any(re.match(r'[A-G][A-G]-\d', x.replace(' ', '')) or re.search(r'[A-G]-\d', x) for x in r['src']),
                         '%s %s: the comparison is there, by code, with the legend' % (lang, rt), {'cards': r['vs'], 'codes': len(codes), 'legend': legend in r['text'], 'sources': r['src'][:3]})
            need(not errs, lang + ': no page errors', errs[:3])
            await ctx.close()
        await b.close()
    log('RESULT', 'PASS' if not bad else 'FAIL', bad)
asyncio.run(main())
