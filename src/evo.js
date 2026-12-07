/* ===== [evo.js] ===== */
/* ===== (v99) EVO: the technical-data pages, evolved — a finder, a lighter header, a dock for the thumb =====
   People come to these pages from different sides: with a jobsite in mind (a balcony to renew, a joint to seal), with a product's name,
   asking what is better about it, or asking how the work goes and how much it takes. The finder answers each of them the same way: one
   sheet over the page with four ways in — jobsite, product, advantage, procedure — and a search across all of it, every card leading
   straight to the guide, the section and the scenario it names. Everything it shows is read from what the guides already hold (the
   catalogue of the Products menu, each guide's scenarios, its key facts and its sections), so the finder says nothing the pages do not.
   Besides: the header's section links become pills under a translucent bar with the reading's progress on its edge; on a phone the
   header is shorter, and a dock at the thumb opens the finder, the sections, the estimate and the hands-on simulator; the long tables
   of the comparison and product sections are folded to a first screenful until asked for. Nothing is removed from the pages. */
var EVO = (function () {
  var TX = {
    zh: { scn: '工地情境', ssite: '選情境，看系統與做法', sprod: '找產品，看資料與用量', sadv: '看優勢，再看數據與比較', sflow: '依工作先後找章節', strip: '從哪個面向開始？', title: '解決方案導覽', h: '今天要解決什麼？', sub: '從工地、產品、優勢或工序任一個面向進入，直接到需要的資訊。', qph: '搜尋產品、工地情境、章節…', q: '搜尋', none: '找不到符合的項目，換個說法試試。',
      site: '工地', prod: '產品', adv: '優勢', flow: '工序', sec: '章節', guide: '指南',
      qsite: '我的工地是哪一種？選一個情境，直接看它的系統構成與做法。', qprod: '已經知道要找哪支產品？直接到它的資料、型錄與用量。', qadv: '它好在哪裡？從關鍵優勢進入，再看數據與比較。', qflow: '怎麼做、做多久、要多少？依工作的先後找到對應的章節。',
      plan: '規劃・選型', apply: '施工', check: '檢核・時程', data: '用量・資料', dplan: '系統、適用範圍、比較', dapply: '步驟、3D、親手模擬', dcheck: '檢核表、硬化與時程', ddata: '產品資料、估算與報價',
      open: '開啟指南', whole: '整份指南', nscn: '{n} 個情境', nprod: '{n} 支產品', hub: '導覽', dsec: '章節', dcalc: '試算', dhand: '模擬', ssec: '本指南的章節', sguides: '其他指南',
      fopen: '顯示完整表格', fclose: '收合表格', close: '關閉', tip: '提示：按 <kbd>/</kbd> 或 <kbd>Ctrl</kbd> <kbd>K</kbd> 隨時開啟導覽，<kbd>Esc</kbd> 關閉。', step: '步驟' },
    en: { scn: 'Jobsite scenarios', ssite: 'Pick a scenario — its system and method', sprod: 'Find a product — its data and quantities', sadv: 'Start from an advantage — then the figures', sflow: 'Find the section by the order of the work', strip: 'Where do you want to start?', title: 'Solution finder', h: 'What are you solving today?', sub: 'Come in by the jobsite, the product, the advantage or the procedure — and go straight to what you need.', qph: 'Search products, jobsites, sections…', q: 'Search', none: 'Nothing matches — try other words.',
      site: 'Jobsite', prod: 'Product', adv: 'Advantage', flow: 'Procedure', sec: 'Section', guide: 'Guide',
      qsite: 'Which jobsite is yours? Pick a scenario and see its system and method.', qprod: 'Know the product already? Go to its data, catalogue and quantities.', qadv: 'Why this system? Start from a key advantage, then the figures and the comparison.', qflow: 'How, how long, how much? Find the section by the order of the work.',
      plan: 'Plan & select', apply: 'Apply', check: 'Check & schedule', data: 'Quantities & data', dplan: 'system, scope, comparison', dapply: 'steps, 3D, hands-on', dcheck: 'checklists, cure and schedule', ddata: 'product data, estimate and quotation',
      open: 'Open the guide', whole: 'The whole guide', nscn: '{n} scenarios', nprod: '{n} products', hub: 'Finder', dsec: 'Sections', dcalc: 'Estimate', dhand: 'Hands-on', ssec: 'Sections of this guide', sguides: 'Other guides',
      fopen: 'Show the whole table', fclose: 'Fold the table', close: 'Close', tip: 'Tip: press <kbd>/</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd> to open the finder anywhere, <kbd>Esc</kbd> to close.', step: 'Step' },
    ja: { scn: '現場シーン', ssite: 'シーンを選んで構成と施工方法へ', sprod: '製品から資料・数量へ', sadv: '強みから数値と比較へ', sflow: '作業の順に章を探す', strip: 'どこから始めますか？', title: 'ソリューションナビ', h: '今日は何を解決しますか？', sub: '現場・製品・強み・工程のどこからでも入って、必要な情報へまっすぐ進めます。', qph: '製品・現場・章を検索…', q: '検索', none: '該当する項目がありません。別の言葉でお試しください。',
      site: '現場', prod: '製品', adv: '強み', flow: '工程', sec: '章', guide: 'ガイド',
      qsite: 'どの現場ですか。シーンを選ぶと、その構成と施工方法へ進みます。', qprod: '製品が決まっている方は、資料・カタログ・数量へ。', qadv: 'どこが優れているか。強みから入り、数値と比較へ。', qflow: 'どう施工し、どれだけかかり、どれだけ必要か。作業の順に章を探せます。',
      plan: '計画・選定', apply: '施工', check: '確認・工程', data: '数量・資料', dplan: '構成・適用範囲・比較', dapply: '手順・3D・施工体験', dcheck: 'チェックリスト・硬化と工程', ddata: '製品資料・数量と見積',
      open: 'ガイドを開く', whole: 'ガイド全体', nscn: '{n} シーン', nprod: '{n} 製品', hub: 'ナビ', dsec: '章', dcalc: '見積', dhand: '体験', ssec: 'このガイドの章', sguides: 'ほかのガイド',
      fopen: '表をすべて表示', fclose: '表を折りたたむ', close: '閉じる', tip: 'ヒント：<kbd>/</kbd> または <kbd>Ctrl</kbd> <kbd>K</kbd> でいつでもナビを開けます。<kbd>Esc</kbd> で閉じます。', step: '手順' }
  };
  function t(k) { return (TX[LANG] || TX.en)[k] || TX.en[k] || k; }
  function sv(d, o) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (o || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>'; }
  var IC = { hub: sv('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><circle cx="17" cy="17" r="3.5"/>'),
    q: sv('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), x: sv('<path d="M5 5l14 14M19 5L5 19"/>', 2.2),
    site: sv('<path d="M3 20h18M5 20V9l7-5 7 5v11M10 20v-6h4v6"/>'), prod: sv('<path d="M7 3h10v4l2 3v11H5V10l2-3z"/><path d="M8 13h8"/>'), adv: sv('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>'),
    flow: sv('<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><path d="M5 8v8M10 6h10M10 18h10M10 12h7"/>'), sec: sv('<path d="M5 6h14M5 12h14M5 18h9"/>'), calc: sv('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>', 2),
    hand: sv('<path d="M8 12V5.5a1.5 1.5 0 013 0V11m0-1.5a1.5 1.5 0 013 0V11m0-.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-.6a6 6 0 01-4.9-2.5L5 14.5a1.6 1.6 0 012.6-1.8L8 13"/>'), dn: sv('<path d="M5 9l7 7 7-7"/>', 2.2),
    go: '<svg class="evo-card__go" viewBox="0 0 54 54" aria-hidden="true"><circle class="r" cx="27" cy="27" r="22"/><path class="c" d="M22 16 L33 27 L22 38"/></svg>',
    gen: '<svg viewBox="0 0 56 40" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="8" width="44" height="24" rx="3"/><path d="M6 18h44M20 8v10M36 8v10M12 18v14M28 18v14M44 18v14"/></svg>' };
  var CATS = ['ux', 'po', 'sl', 'ad'], ADV = { ux: '#ux-advantages', po: '#po-points', sl: '#sl-advantages', ad: '#ad-advantages' }, SYS = { ux: '#ux-system', po: '#po-scenarios', sl: '#sl-system', ad: '#ad-system' };
  var PH = [['plan', /-(system|points|substrates|scenarios|advantages|vs|tests|compare)$/], ['apply', /-(procedure|model3d|handson)$/], ['check', /-(qa|simulator)$/], ['data', /-(products|calculator)$/]];
  var LENS = ['site', 'prod', 'adv', 'flow'], lens = 'site', isOpen = false, hub = null, sheet = null, dock = null, lastFocus = null, sel = -1, found = [], ready = false;
  function L2(o) { return o ? (o[LANG] || o.en || '') : ''; }
  function bare(s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, ''); }
  function fam(cat) { var h = Menu.home(cat); return { name: L2(h.name), group: L2(h.group.name), lead: L2(h.lead), hash: h.hash }; }
  function links(cat) { var L = NAVS[cat].links.map(function (l) { return { anchor: l[0], name: bare(tr(l[1])) }; }); if (cat === 'po' && !L.some(function (l) { return l.anchor === '#po-scenarios'; })) L.splice(2, 0, { anchor: '#po-scenarios', name: t('scn') }); return L; } /* PROTECT ONE's scenarios: a section of its page that its header does not list */
  function scns(cat) { try {
      if (cat === 'ux') return AC_ORDER.map(function (id) { return { id: id, name: bare((ACS_T[LANG] || ACS_T.en)[id].name), ic: AC_ICON[id] }; });
      if (cat === 'po') { var T = tr('po.scn'); return PO_ORDER.map(function (id) { return { id: id, name: bare(T[id].short || T[id].name), ic: window.PO && PO.scnIcon ? PO.scnIcon(id) : '' }; }); }
      if (cat === 'sl') return SL_ORDER.map(function (id) { return { id: id, name: bare((SLS_T[LANG] || SLS_T.en)[id].name), ic: SL_ICON[id] }; });
      var A = ADS_T[LANG] || ADS_T.en; return AD_ORDER.map(function (id) { return { id: id, name: bare(A[id].short || A[id].name), ic: AD_ICON[id] }; });
    } catch (e) { return []; } }
  function prods(cat) { var h = Menu.home(cat); return (h.products || []).filter(function (p) { return p.anchor || p.url; }).map(function (p) { return { key: p.key, anchor: p.anchor || '', url: p.anchor ? '' : p.url, html: pn(p.key), text: pnPlain(p.key), d: L2(p.d) }; }); } /* without a section of their own in the guide: the maker's page, as in the Products menu */
  function strips(cat) { var s = tr(cat + '.strip'); return (s && s.map ? s : []).map(function (x) { return { t: bare(tx(x[0])), d: bare(tx(x[1])) }; }); }
  function at(cat, anchor, scn, prod) { return ' data-evo-go="' + cat + '" data-a="' + (anchor || '') + '"' + (scn ? ' data-s="' + scn + '"' : '') + (prod ? ' data-p="' + prod + '"' : ''); }
  function card(o) { if (o.url) return '<a class="evo-card evo-card--ext" href="' + esc(o.url) + '" target="_blank" rel="noopener" title="' + esc(tr('menu.ext')) + '"><span class="evo-card__t">' + o.t + ' <i aria-hidden="true">↗</i></span>' + (o.d ? '<span class="evo-card__d">' + esc(o.d) + '</span>' : '') + '<span class="evo-card__x">' + esc(tr('menu.ext')) + '</span></a>';
    return '<button type="button" class="evo-card' + (o.lead ? ' evo-card--lead' : '') + '"' + at(o.cat, o.anchor, o.scn, o.prod) + '>' + (o.ic != null ? '<span class="evo-card__ic">' + (o.ic ? '<svg viewBox="0 0 56 40" aria-hidden="true">' + o.ic + '</svg>' : IC.gen) + '</span>' : '') + '<span class="evo-card__t">' + o.t + '</span>' + (o.d ? '<span class="evo-card__d">' + esc(o.d) + '</span>' : '') + IC.go + '</button>'; }
  function group(cat, small, body) { var f = fam(cat); return '<section class="evo-group"><h3 class="evo-group__h"><i></i>' + esc(f.name) + '<small>' + esc(small) + '</small><button type="button"' + at(cat, '') + '>' + esc(t('open')) + ' ›</button></h3>' + body + '</section>'; }

  /* ---------- the four ways in ---------- */
  function vSite() { return CATS.map(function (c) { var S = scns(c); return group(c, t('nscn').replace('{n}', S.length), '<div class="evo-grid">' + S.map(function (s) { return card({ cat: c, anchor: SYS[c], scn: s.id, ic: s.ic || '', t: esc(s.name), d: fam(c).group }); }).join('') + '</div>'); }).join(''); }
  function vProd() { return CATS.map(function (c) { var P = prods(c), f = fam(c); return group(c, t('nprod').replace('{n}', P.length), '<div class="evo-grid">' + card({ cat: c, anchor: '', t: esc(t('whole')), d: f.lead, lead: true }) + P.map(function (p) { return card({ cat: c, anchor: p.anchor, prod: p.key, t: p.html, d: p.d, url: p.url }); }).join('') + '</div>'); }).join(''); }
  function vAdv() { return CATS.map(function (c) { var more = links(c).filter(function (l) { return /-(vs|tests|compare|advantages|points)$/.test(l.anchor); });
      return group(c, '', '<div class="evo-grid">' + strips(c).map(function (s) { return card({ cat: c, anchor: ADV[c], t: esc(s.t), d: s.d }); }).join('') + '</div><div class="evo-links">' + more.map(function (l) { return '<button type="button" class="evo-chip"' + at(c, l.anchor) + '>' + esc(l.name) + ' <span aria-hidden="true">›</span></button>'; }).join('') + '</div>'); }).join(''); }
  function vFlow() { var h = '<div class="evo-mx"><span></span>' + CATS.map(function (c) { return '<div class="evo-mx__h">' + esc(fam(c).name) + '</div>'; }).join('');
    PH.forEach(function (p, i) { h += '<div class="evo-mx__ph"><b>' + esc(t('step')) + ' ' + (i + 1) + '</b>' + esc(t(p[0])) + '<small>' + esc(t('d' + p[0])) + '</small></div>';
      CATS.forEach(function (c) { var ls = links(c).filter(function (l) { return p[1].test(l.anchor); }); h += '<div class="evo-mx__c' + (ls.length ? '' : ' is-none') + '"><span class="evo-mx__g">' + esc(fam(c).name) + '</span>' + (ls.length ? ls.map(function (l) { return '<button type="button" class="evo-chip"' + at(c, l.anchor) + '>' + esc(l.name) + ' <span aria-hidden="true">›</span></button>'; }).join('') : '<span class="evo-mx__0" aria-hidden="true">—</span>') + '</div>'; }); });
    return h + '</div>'; }
  /* ---------- the search: every card and every section of the four guides ---------- */
  function index() { var I = []; CATS.forEach(function (c) { var f = fam(c);
      I.push({ ty: 'guide', t: f.name, s: f.group, cat: c, a: '', hay: f.name + ' ' + f.group + ' ' + f.lead });
      scns(c).forEach(function (s) { I.push({ ty: 'site', t: s.name, s: f.name, cat: c, a: SYS[c], scn: s.id, hay: s.name + ' ' + f.name + ' ' + f.group }); });
      prods(c).forEach(function (p) { I.push({ ty: 'prod', t: p.text, s: p.url ? tr('menu.ext') : f.name, cat: c, a: p.anchor, prod: p.key, url: p.url, hay: p.text + ' ' + p.d + ' ' + f.name }); });
      strips(c).forEach(function (s) { I.push({ ty: 'adv', t: s.t, s: f.name, cat: c, a: ADV[c], hay: s.t + ' ' + s.d + ' ' + f.name }); });
      links(c).forEach(function (l) { I.push({ ty: 'sec', t: l.name, s: f.name, cat: c, a: l.anchor, hay: l.name + ' ' + f.name + ' ' + f.group }); }); });
    I.forEach(function (x) { x.hay = x.hay.toLowerCase(); }); return I; }
  function search(q) { var ws = q.toLowerCase().split(/\s+/).filter(Boolean); if (!ws.length) return []; return index().filter(function (x) { return ws.every(function (w) { return x.hay.indexOf(w) >= 0; }); }).slice(0, 14); }
  function body() { var q = $('evoQ').value.trim(), B = $('evoBody');
    if (q) { found = search(q); sel = found.length ? 0 : -1; B.innerHTML = '<div class="evo-res" role="listbox" id="evoRes">' + (found.length ? found.map(function (x, i) { var inn = '<em>' + esc(t(x.ty)) + '</em>' + esc(x.t) + (x.url ? ' ↗' : '') + '<small>' + esc(x.s) + '</small>'; return x.url ? '<a role="option" aria-selected="' + (i === 0) + '" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + inn + '</a>' : '<button type="button" role="option" aria-selected="' + (i === 0) + '"' + at(x.cat, x.a, x.scn, x.prod) + '>' + inn + '</button>'; }).join('') : '<p>' + esc(t('none')) + '</p>') + '</div>'; return; }
    found = []; sel = -1;
    B.innerHTML = '<div class="evo-seg" role="tablist" id="evoSeg"><i></i>' + LENS.map(function (l) { return '<button type="button" role="tab" id="evoTab-' + l + '" data-evo-lens="' + l + '" aria-selected="' + (l === lens) + '" aria-controls="evoPanel" tabindex="' + (l === lens ? 0 : -1) + '">' + IC[l] + esc(t(l)) + '</button>'; }).join('') + '</div>' +
      '<p class="evo-lensq">' + esc(t('q' + lens)) + '</p><div id="evoPanel" role="tabpanel" aria-labelledby="evoTab-' + lens + '">' + ({ site: vSite, prod: vProd, adv: vAdv, flow: vFlow })[lens]() + '</div>'; pill(); }
  function pill() { var s = $('evoSeg'); if (!s) return; var b = s.querySelector('[aria-selected="true"]'), i = s.querySelector('i'); if (b && i) { i.style.width = b.offsetWidth + 'px'; i.style.transform = 'translateX(' + b.offsetLeft + 'px)'; } }
  function shell() { hub.innerHTML = '<div class="evo-hub__scroll"><div class="evo-hub__in"><div class="evo-hub__top"><div class="evo-hub__brand"><i>' + logoMarkup('logo', '', 22, false) + '</i><span>' + esc(t('title')) + '</span></div><button type="button" class="evo-x" data-evo="close" aria-label="' + esc(t('close')) + '">' + IC.x + '</button></div>' +
      '<h2 class="evo-hub__h" id="evoHubH">' + esc(t('h')) + '</h2><p class="evo-hub__sub">' + esc(t('sub')) + '</p><div class="evo-search">' + IC.q + '<input id="evoQ" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="' + esc(t('q')) + '" placeholder="' + esc(t('qph')) + '"><kbd>Esc</kbd></div><div id="evoBody"></div><p class="evo-hub__foot">' + t('tip') + '</p></div></div>'; body(); }

  function open(l, q) { var mv = $('modalOv'); if (!ready || document.body.classList.contains('isle-open') || (mv && !mv.hidden)) return false; if (l && LENS.indexOf(l) >= 0) lens = l; if (!isOpen) lastFocus = document.activeElement; isOpen = true; if (typeof Menu !== 'undefined' && Menu.open) Menu.open(false); closeSheet();
    shell(); hub.classList.add('is-open'); hub.setAttribute('aria-hidden', 'false'); document.documentElement.style.overflow = 'hidden'; var i = $('evoQ'); if (q) { i.value = q; body(); } var fin = function () { if (!isOpen || hub.contains(document.activeElement)) return; var el = (q || !COARSE_PTR) ? $('evoQ') : hub.querySelector('.evo-x'); if (el) { try { el.focus({ preventScroll: true }); } catch (e) {} } }; setTimeout(function () { pill(); fin(); }, 60); setTimeout(fin, 320); setTimeout(fin, 700); return true; } /* the panel takes the focus as soon as it can be focused (it is fading in) */
  function close() { if (!isOpen) return; isOpen = false; hub.classList.remove('is-open'); hub.setAttribute('aria-hidden', 'true'); document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} } }
  function go(cat, anchor, scn, prod) { close(); closeSheet(); setTimeout(function () { Menu.show(cat, { anchor: anchor || ('#' + cat + '-top'), product: prod || null });
      if (scn) setTimeout(function () { var b = document.querySelector('[data-' + cat + 'scn="' + scn + '"]'); if (b) b.click(); var back = function () { var el = anchor && $(anchor.slice(1)); if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - Menu.headerH())); }; setTimeout(back, 60); setTimeout(back, 420); }, 180); after(); }, 20); } /* choosing a scenario moves the focus to its tile, and the page with it: the section's head is brought back under the header */
  function setLens(l, focus) { lens = l; body(); if (focus) { var b = $('evoTab-' + l); if (b) b.focus(); } hub.querySelector('.evo-hub__scroll').scrollTop = Math.min(hub.querySelector('.evo-hub__scroll').scrollTop, 260); }

  /* ---------- the sections in a sheet, the dock (a phone) ---------- */
  function openSheet() { var c = Menu.cat(), cur = document.querySelector('#nav a[aria-current="true"]'), ca = cur ? cur.getAttribute('href') : '';
    sheet.querySelector('.evo-sheet__p').innerHTML = '<div class="evo-sheet__grab"></div><h3>' + esc(t('ssec')) + ' · ' + esc(fam(c).name) + '</h3>' + links(c).map(function (l) { return '<a href="' + l.anchor + '"' + at(c, l.anchor) + (l.anchor === ca ? ' aria-current="true"' : '') + '>' + esc(l.name) + '</a>'; }).join('') +
      '<h3>' + esc(t('sguides')) + '</h3><div class="evo-sheet__seg">' + CATS.map(function (k) { return '<a href="' + fam(k).hash + '"' + at(k, '') + (k === c ? ' aria-current="true"' : '') + '>' + esc(fam(k).name) + '</a>'; }).join('') + '</div>';
    sheet.classList.add('is-open'); sheet.setAttribute('aria-hidden', 'false'); }
  function closeSheet() { if (sheet) { sheet.classList.remove('is-open'); sheet.setAttribute('aria-hidden', 'true'); } }
  function dockHtml() { dock.innerHTML = '<button type="button" class="is-main" data-evo="hub">' + IC.hub + '<span>' + esc(t('hub')) + '</span></button><button type="button" data-evo="sheet">' + IC.sec + '<span>' + esc(t('dsec')) + '</span></button><button type="button" data-evo="calc">' + IC.calc + '<span>' + esc(t('dcalc')) + '</span></button><button type="button" data-evo="hand">' + IC.hand + '<span>' + esc(t('dhand')) + '</span></button>'; }

  /* ---------- the long tables of the comparison and product sections: folded to a first screenful ---------- */
  var foldT = 0, opened = {};
  function secOf(w) { var s = w.closest('section[id]'); return s ? s.id : ''; }
  function fold() { var m = [].filter.call(document.querySelectorAll('main[data-cat]'), function (x) { return !x.hidden; })[0]; if (!m) return;
    [].forEach.call(m.querySelectorAll('.evo-foldbtn'), function (b) { var w = b.previousElementSibling; if (!w || !w.classList.contains('evo-fold')) b.parentNode.removeChild(b); });
    [].forEach.call(m.querySelectorAll('[id$="-vs"] .sb-table-wrap, [id$="-vs"] .vs-wrap, [id$="-products"] .sb-table-wrap, [id$="-compare"] .sb-table-wrap'), function (w) { if (w.classList.contains('evo-fold') || w.scrollHeight < 760 || w.closest('.a4, .modal')) return;
      w.classList.add('evo-fold'); var b = document.createElement('button'); b.type = 'button'; b.className = 'evo-foldbtn'; b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<span>' + esc(t('fopen')) + '</span>' + IC.dn; w.parentNode.insertBefore(b, w.nextSibling); if (opened[secOf(w)]) unfold(w, true); }); }
  function unfold(w, on) { var b = w.nextElementSibling; w.classList.toggle('is-open', on); opened[secOf(w)] = on; if (b && b.classList.contains('evo-foldbtn')) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.firstChild.textContent = t(on ? 'fclose' : 'fopen'); } }
  /* ---------- on the page itself: the four ways in, under the cover of the guide in view ---------- */
  function strip() { var m = [].filter.call(document.querySelectorAll('main[data-cat]'), function (x) { return !x.hidden; })[0]; if (!m) return; var c = m.querySelector('.cover'); if (!c) return; var s = m.querySelector('.evo-strip');
    var h = '<div class="wrap"><p class="evo-strip__h">' + esc(t('strip')) + '</p><div class="evo-strip__g">' + LENS.map(function (l) { return '<button type="button" class="evo-lens" data-evo-open="' + l + '">' + IC[l] + '<b>' + esc(t(l)) + '</b><span>' + esc(t('s' + l)) + '</span>' + IC.go + '</button>'; }).join('') + '<button type="button" class="evo-lens evo-lens--q" data-evo="search">' + IC.q + '<b>' + esc(t('q')) + '</b><span>' + esc(t('qph')) + '</span></button></div></div>';
    if (s) { if (s.getAttribute('data-l') !== LANG) { s.innerHTML = h; s.setAttribute('data-l', LANG); } return; }
    s = document.createElement('section'); s.className = 'evo-strip'; s.setAttribute('data-l', LANG); s.setAttribute('aria-label', t('title')); s.innerHTML = h; c.parentNode.insertBefore(s, c.nextSibling); }
  function foldSoon() { clearTimeout(foldT); foldT = setTimeout(function () { strip(); fold(); }, 700); }

  /* ---------- the header: the finder's button, the search, the progress, the distributor's line drawn up while reading down ---------- */
  var io = null, lastY = 0, tick = false, idleT = 0;
  function chrome() { var w = document.querySelector('.mainbar .wrap'), H = $('siteHeader'); if (!w || $('evoHubBtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'evoHubBtn'; b.className = 'evo-hubbtn'; b.setAttribute('data-evo', 'hub'); b.setAttribute('aria-haspopup', 'dialog'); w.insertBefore(b, $('pmenu'));
    var s = document.createElement('button'); s.type = 'button'; s.id = 'evoSearchBtn'; s.className = 'evo-iconbtn evo-search-btn'; s.setAttribute('data-evo', 'search'); s.innerHTML = IC.q; w.insertBefore(s, $('navCta'));
    var p = document.createElement('div'); p.className = 'evo-progress'; p.innerHTML = '<i></i>'; H.appendChild(p); labels(); }
  function labels() { var b = $('evoHubBtn'), s = $('evoSearchBtn'); if (b) { b.innerHTML = IC.hub + '<span>' + esc(t('hub')) + '</span>'; b.setAttribute('aria-label', t('title')); } if (s) { s.setAttribute('aria-label', t('q')); s.title = t('q') + ' ( / )'; } if (dock) dockHtml(); if (hub) hub.setAttribute('aria-label', t('title')); strip();
    [].forEach.call(document.querySelectorAll('.evo-foldbtn'), function (x) { x.firstChild.textContent = t(x.getAttribute('aria-expanded') === 'true' ? 'fclose' : 'fopen'); }); if (isOpen) { var q = $('evoQ').value; shell(); $('evoQ').value = q; body(); } }
  function onScroll() { clearTimeout(idleT); idleT = setTimeout(function () { if (dock) dock.classList.remove('is-away'); }, 900); /* the dock comes back when the reading stops */ if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var H = $('siteHeader'), y = window.pageYOffset, d = document.documentElement, max = Math.max(1, d.scrollHeight - window.innerHeight), i = H.querySelector('.evo-progress i'); if (i) i.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
      var u = H.querySelector('.util'); if (u) H.style.setProperty('--evo-util-h', u.offsetHeight + 'px'); if (y > 220 && y > lastY + 4) H.classList.add('evo-compact'); else if (y < lastY - 4 || y < 120) H.classList.remove('evo-compact');
      if (dock) { if (y > lastY + 6 && y > 400 && y < max - 200) dock.classList.add('is-away'); else if (y < lastY - 4 || y <= 400 || y >= max - 200) dock.classList.remove('is-away'); } lastY = y; }); }
  function watch() { if (!window.IntersectionObserver) return; if (!io) { document.documentElement.classList.add('evo-anim'); io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { var sc = x.target.closest('.sec'); if (sc) sc.classList.add('evo-in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -4% 0px', threshold: 0.05 }); } /* the heading itself is watched: a tall section would hold its heading back until a good part of it was in view */
    [].forEach.call(document.querySelectorAll('main[data-cat] .sec:not(.evo-in)'), function (s) { var h = s.querySelector('.sec-head'); if (!h) { s.classList.add('evo-in'); return; } if (!h.__evo) { h.__evo = 1; io.observe(h); } }); }
  function after() { setTimeout(function () { strip(); watch(); fold(); }, 250); setTimeout(function () { strip(); watch(); fold(); }, 1600); }

  function boot() { if (ready || typeof Menu === 'undefined' || !document.body) return; ready = true;
    hub = document.createElement('div'); hub.className = 'evo-hub'; hub.id = 'evoHub'; hub.setAttribute('role', 'dialog'); hub.setAttribute('aria-modal', 'true'); hub.setAttribute('aria-hidden', 'true'); document.body.appendChild(hub);
    sheet = document.createElement('div'); sheet.className = 'evo-sheet'; sheet.id = 'evoSheet'; sheet.setAttribute('aria-hidden', 'true'); sheet.innerHTML = '<div class="evo-sheet__bg" data-evo="sheetx"></div><div class="evo-sheet__p" role="dialog" aria-modal="true"></div>'; document.body.appendChild(sheet);
    dock = document.createElement('nav'); dock.className = 'evo-dock'; dock.id = 'evoDock'; document.body.appendChild(dock); chrome();
    document.addEventListener('click', function (e) { var g = e.target.closest('[data-evo-go]'); if (g) { e.preventDefault(); go(g.getAttribute('data-evo-go'), g.getAttribute('data-a'), g.getAttribute('data-s'), g.getAttribute('data-p')); return; }
      var l = e.target.closest('[data-evo-lens]'); if (l) { setLens(l.getAttribute('data-evo-lens')); return; }
      var ol = e.target.closest('[data-evo-open]'); if (ol) { open(ol.getAttribute('data-evo-open')); return; }
      var f = e.target.closest('.evo-foldbtn'); if (f) { var w = f.previousElementSibling; if (w) { var on = !w.classList.contains('is-open'); unfold(w, on); if (!on) w.scrollIntoView({ block: 'nearest' }); } return; }
      var b = e.target.closest('[data-evo]'); if (!b) return; var k = b.getAttribute('data-evo'), c = Menu.cat();
      if (k === 'hub') open(); else if (k === 'search') open(null, ''), setTimeout(function () { var i = $('evoQ'); if (i) i.focus(); }, 80); else if (k === 'close') close(); else if (k === 'sheet') openSheet(); else if (k === 'sheetx') closeSheet();
      else if (k === 'calc') go(c, NAVS[c].calc); else if (k === 'hand') go(c, '#' + c + '-handson'); });
    document.addEventListener('input', function (e) { if (e.target.id === 'evoQ') body(); });
    document.addEventListener('keydown', function (e) { var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable;
      if (!isOpen) { var mo2 = $('modalOv'); if (document.body.classList.contains('isle-open') || (mo2 && !mo2.hidden)) return; if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); } else if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet(); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if ($('evoQ').value) { $('evoQ').value = ''; body(); $('evoQ').focus(); } else close(); return; }
      if (e.target.id === 'evoQ' && found.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) { e.preventDefault(); var R = $('evoRes').querySelectorAll('[role="option"]'); if (e.key === 'Enter') { if (R[sel]) R[sel].click(); return; } sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + R.length) % R.length; [].forEach.call(R, function (x, i) { x.setAttribute('aria-selected', i === sel ? 'true' : 'false'); }); R[sel].scrollIntoView({ block: 'nearest' }); return; }
      var tab = e.target.closest && e.target.closest('[data-evo-lens]'); if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); setLens(LENS[(LENS.indexOf(lens) + (e.key === 'ArrowRight' ? 1 : -1) + LENS.length) % LENS.length], true); return; }
      if (e.key === 'Tab') { var F = [].filter.call(hub.querySelectorAll('button, input, a[href]'), function (x) { return x.offsetParent !== null && x.tabIndex >= 0; }); if (!F.length) return; var a = F[0], z = F[F.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }, true);
    document.addEventListener('focusin', function (e) { var w = e.target.closest && e.target.closest('.evo-fold:not(.is-open)'); if (w && e.target !== w) unfold(w, true); });
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', function () { pill(); onScroll(); foldSoon(); });
    window.addEventListener('hashchange', function () { var h = location.hash; if (h.length > 1 && h.charAt(1) !== '/') { var el = document.getElementById(h.slice(1)), w = el && el.closest('.evo-fold:not(.is-open)'); if (w) unfold(w, true); } after(); });
    window.addEventListener('beforeprint', function () { [].forEach.call(document.querySelectorAll('.evo-fold'), function (w) { unfold(w, true); }); });
    if (window.MutationObserver) { var mo = new MutationObserver(foldSoon); [].forEach.call(document.querySelectorAll('main[data-cat]'), function (m) { mo.observe(m, { childList: true, subtree: true }); }); }
    /* the language, and a guide shown: the labels, the folds and the sections to watch follow */
    var _al = applyLang; applyLang = function () { var r = _al.apply(this, arguments); try { labels(); after(); } catch (e) { if (window.ISLE_TEST) throw e; } return r; };
    var _show = Menu.show; Menu.show = function () { var r = _show.apply(this, arguments); try { strip(); after(); onScroll(); } catch (e) { if (window.ISLE_TEST) throw e; } return r; }; /* the strip at once: the page settles on its anchor a moment later, with the strip already in place */
    after(); onScroll(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', function () { boot(); after(); });
  return { open: open, close: close, go: go, isOpen: function () { return isOpen; }, lens: function () { return lens; }, search: search, fold: fold, state: function () { return { open: isOpen, lens: lens, cards: hub ? hub.querySelectorAll('.evo-card').length : 0, chips: hub ? hub.querySelectorAll('.evo-chip').length : 0, folds: document.querySelectorAll('.evo-fold').length, strip: document.querySelectorAll('main:not([hidden]) .evo-strip .evo-lens').length, dock: !!dock && getComputedStyle(dock).display !== 'none' }; } };
})();
