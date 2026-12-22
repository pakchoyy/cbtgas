const { chromium } = require('playwright'); const fs = require('fs');
const S = process.argv[2], B = 'http://127.0.0.1:8788';
const axeSrc = fs.readFileSync(S + '/node_modules/axe-core/axe.min.js', 'utf8');
const SCREENS = [['s01','/app'],['s02','/app/peta'],['s02d','/app/peta?lihat=daftar'],['s03','/app/latihan'],['s04','/app/pembahasan?pilih=0'],['s04b','/app/pembahasan?pilih=1'],['s05','/app/hasil'],['s06','/app/guru'],['tryout','/app/tryout'],['indeks','/app/indeks'],['landing','/']];
const WIDTHS = [320,360,390,430,768,1280];
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const scheme of ['light','dark']) for (const w of WIDTHS) {
    const c = await b.newContext({ viewport: { width: w, height: w >= 768 ? 900 : 800 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const p = await c.newPage();
    for (const [id, path] of SCREENS) {
      await p.goto(B + path, { waitUntil: 'load' }); await p.waitForTimeout(900);
      const m = await p.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
        const small = []; const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n; while ((n = walker.nextNode())) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (!vis(e) || e.closest('.sr')) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 12) small.push(e.tagName + ':' + n.textContent.trim().slice(0, 20) + ':' + fs); }
        const targets = []; document.querySelectorAll('a[href],button,summary,label.opt,input:not([type=hidden])').forEach((e) => { if (!vis(e) || e.closest('.sr') || e.classList.contains('skip')) return; const t = e.matches('input') ? e.closest('label') || e : e; const r = t.getBoundingClientRect(); if (r.height < 44 || r.width < 44) targets.push((e.tagName + ':' + (e.textContent || e.name || '').trim().slice(0, 24)) + ':' + Math.round(r.width) + 'x' + Math.round(r.height)); });
        const lab = [...document.querySelectorAll('.tabs a span')].filter(vis).filter((e) => e.scrollWidth > e.parentElement.clientWidth + 1).map((e) => e.textContent);
        const nodes = [...document.querySelectorAll('.node')].map((e) => e.getBoundingClientRect()); let overlap = 0;
        for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], c2 = nodes[j]; if (a.left < c2.right && c2.left < a.right && a.top < c2.bottom && c2.top < a.bottom) overlap++; }
        const tabs = document.querySelector('.tabs'); const main = document.querySelector('main'); let hidesLast = false;
        if (tabs && getComputedStyle(tabs).position === 'fixed' && innerWidth < 900) { const last = main.lastElementChild.getBoundingClientRect().bottom + scrollY; const tt = tabs.getBoundingClientRect().height; hidesLast = (document.documentElement.scrollHeight - tt) < last - 1; }
        return { overflow: document.documentElement.scrollWidth > innerWidth, small, targets, lab, overlap, hidesLast, h: document.documentElement.scrollHeight };
      });
      await p.addScriptTag({ content: axeSrc });
      const ax = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice'] }); return r.violations.map((v) => v.id + '(' + v.nodes.length + '):' + v.nodes[0].target.join(' ').slice(0, 50)); });
      out.push({ scheme, w, id, ...m, ax });
      if (id !== 'landing' && ((scheme === 'light') || (w === 390 || w === 1280))) await p.screenshot({ path: `${S}/ev/${id}-${w}-${scheme}.png`, fullPage: true });
    }
    await c.close();
  }
  await b.close(); fs.writeFileSync(S + '/audit.json', JSON.stringify(out));
  const bad = out.filter((r) => r.overflow || r.small.length || r.lab.length || r.overlap || r.hidesLast || r.ax.length);
  console.log('halaman x lebar x mode diperiksa:', out.length, '| bermasalah (overflow/teks<12/label nav/tumpang tindih/tertutup bilah/axe):', bad.length);
  for (const r of bad.slice(0, 25)) console.log(r.scheme, r.w, r.id, JSON.stringify({ o: r.overflow, small: r.small.slice(0, 3), lab: r.lab, ov: r.overlap, hid: r.hidesLast, ax: r.ax }));
  const tg = {}; out.filter((r) => r.id !== 'landing').forEach((r) => r.targets.forEach((t) => { tg[t.split(':').slice(0, 2).join(':')] = (tg[t.split(':').slice(0, 2).join(':')] || 0) + 1; }));
  console.log('target sentuh <44px (layar app, semua kombinasi):', JSON.stringify(tg));
})();
