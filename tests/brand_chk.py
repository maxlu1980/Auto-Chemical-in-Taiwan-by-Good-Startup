# (v92) competitors only by code: no other maker's brand, product or model name, and no link to another maker's documents, anywhere on the
# site — neither in the sources (src/, base64 data left out) nor in what the four guides render in the three languages (every text node and the
# titles, labels and alt texts, hidden ones included). The comparison sections must still be there, with their codes and the legend.
#   python3 brand_chk.py <out dir> [zh,en,ja]
import asyncio, sys, json, time, os, re, glob
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; LANGS = (sys.argv[2] if len(sys.argv) > 2 else 'zh,en,ja').split(','); FILE = os.environ.get('TK_FILE', 'build/test_min.html'); os.makedirs(OUT, exist_ok=True)
# brands, product families and model names that the comparisons used to name, and the makers' document hosts
NAMES = [r'Sika', r'シーカ', r'西卡', r'Fosroc', r'Mapei', r'Mapeflex', r'Mapecoat', r'Elastocolor', r'Purtop', r'Aquaflex', r'Master ?Builders', r'MasterSeal', r'MBCC',
         r'MC-Bauchemie', r'Bauchemie', r'MC-FLEX', r'MC-Proof', r'MC-DUR', r'MC-BIFI', r'Mycoflex', r'DOWSIL', r'Dow Corning', r'\bDow\b', r'Nitoproof', r'Nitoseal', r'Nitomortar',
         r'Thioflex', r'Reflectacoat', r'アスミック', r'Sharp Chemical', r'シャープ化学', r'ヘンセイ', r'i-Cure', r'Aktivator', r'WPE110', r'Sikaflex', r'Sikalastic', r'Sikacryl']
HOSTS = ['sika.com', 'mapei.com', 'fosroc', 'mc-bauchemie', 'mcbifi', 'sharpchem', 'resapol.com', 'petrolinetech', 'dow.com']
RX = re.compile('|'.join(NAMES))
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
    hits = []
    for f in sorted(glob.glob(os.path.join(D, 'src', '*'))):
        if not os.path.isfile(f): continue
        s = re.sub(r'[A-Za-z0-9+/=]{60,}', ' ', open(f, encoding='utf-8', errors='ignore').read())
        for m in RX.finditer(s): hits.append('%s: %s' % (os.path.basename(f), s[max(0, m.start() - 40):m.end() + 30].replace('\n', ' ')))
        for h in HOSTS:
            if h in s: hits.append('%s: link to %s' % (os.path.basename(f), h))
    need(not hits, 'sources: no other maker\'s brand, product, model name or document host', hits[:8])
    # 2. what the guides render
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
        for lang in LANGS:
            ctx = await b.new_context(viewport={"width": 1280, "height": 760}); pg = await ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script("window.FAST3D = true; window.NO_GOV = true; window.ISLE_TEST = 1; window.ISLE_NOFLY = true; try { localStorage.setItem('ac-guide-lang', '" + lang + "'); } catch (e) {}")
            for rt in ['#/ureax-hg', '#/protect-one', '#/sealant', '#/adhesive']:
                await pg.goto("about:blank"); await pg.goto("file://" + D + "/" + FILE + rt, wait_until="load", timeout=240000); await pg.wait_for_timeout(4000)
                r = await pg.evaluate(TEXT); found = sorted({m.group(0) for m in RX.finditer(r['text'])}); lk = [l for l in r['links'] if any(h in l for h in HOSTS)]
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
