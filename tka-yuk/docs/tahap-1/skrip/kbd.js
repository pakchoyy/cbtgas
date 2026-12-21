const { chromium } = require('playwright'); const B = 'http://127.0.0.1:8788';
(async () => { const b = await chromium.launch(); const R = {};
  // ---- keyboard-only di S03 ----
  let c = await b.newContext({ viewport: { width: 390, height: 800 } }); let p = await c.newPage(); await p.goto(B + '/app/latihan');
  const focusInfo = () => p.evaluate(() => { const e = document.activeElement; const t = e.matches('input[type=radio]') ? e.closest('label') : e; const s = getComputedStyle(t); const fv = e.matches(':focus-visible');
    return { el: (e.tagName + ':' + (e.getAttribute('aria-label') || e.value || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26)), fv, ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 }; });
  const seq = []; for (let i = 0; i < 16; i++) { await p.keyboard.press('Tab'); seq.push(await focusInfo()); if (seq[i].el.startsWith('BODY')) break; }
  R.urutanTab = seq.map((x) => x.el + (x.ring ? '' : ' [TANPA RING]'));
  R.semuaPunyaRing = seq.every((x) => x.ring || x.el.startsWith('BODY'));
  // kembali ke radio pertama, ubah dengan panah
  await p.goto(B + '/app/latihan'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); // skip, brand, semua layar
  await p.keyboard.press('Tab'); R.fokusRadio = (await focusInfo()).el;
  await p.keyboard.press('ArrowDown'); R.sesudahPanah = await p.evaluate(() => document.querySelector('input[name=pilih]:checked')?.value);
  await p.keyboard.press('Tab'); R.fokusSetelahGrup = (await focusInfo()).el; // harus summary (grup radio = satu tab stop)
  await p.keyboard.press('Enter'); R.detailsTerbuka = await p.evaluate(() => document.querySelector('details').open);
  await p.keyboard.press('Tab'); R.fokusTombol = (await focusInfo()).el; await p.keyboard.press('Enter'); await p.waitForURL('**/pembahasan**');
  R.hasilSubmit = { url: p.url().replace(B, ''), tepat: await p.locator('text=Jawabanmu tepat').count() };
  // submit tanpa memilih -> ditahan validasi
  await p.goto(B + '/app/latihan'); await p.locator('button[type=submit]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  R.tanpaPilihanTetapDiHalaman = p.url().endsWith('/app/latihan'); R.validasi = await p.evaluate(() => document.querySelector('input[name=pilih]').validity.valueMissing);
  // skip link
  await p.goto(B + '/app'); await p.keyboard.press('Tab'); R.skipPertama = (await focusInfo()).el; await p.keyboard.press('Enter'); R.skipMemindahkanFokus = await p.evaluate(() => document.activeElement.id);
  await c.close();
  // ---- reduced motion ----
  const anim = async (rm) => { const cx = await b.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: rm }); const pg = await cx.newPage(); await pg.goto(B + '/app/hasil', { waitUntil: 'domcontentloaded' });
    const r = await pg.evaluate(() => { const a = document.getAnimations().length; const t = [...document.querySelectorAll('.btn,.tabs a')].map((e) => parseFloat(getComputedStyle(e).transitionDuration)); return { animasiBerjalan: a, transisiMaks: Math.max(...t) }; }); await cx.close(); return r; };
  R.motionNormal = await anim('no-preference'); R.motionReduce = await anim('reduce');
  // ---- performa dengan throttling ----
  const perf = [];
  for (const [w, label] of [[360, 'HP 360'], [1280, 'laptop 1280']]) for (const path of ['/', '/app', '/app/peta', '/app/latihan', '/app/pembahasan?pilih=0', '/app/hasil', '/app/guru']) {
    const cx = await b.newContext({ viewport: { width: w, height: w > 600 ? 800 : 740 }, deviceScaleFactor: 1 }); const pg = await cx.newPage(); const cdp = await cx.newCDPSession(pg);
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await pg.addInitScript(() => { window.__m = { lcp: 0, cls: 0, lt: 0 }; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true }); });
    let bytes = 0, reqs = 0; pg.on('response', async (r) => { reqs++; try { bytes += (await r.body()).length; } catch (e) {} });
    await pg.goto(B + path, { waitUntil: 'load' }); await pg.waitForTimeout(1500); const m = await pg.evaluate(() => window.__m);
    perf.push({ w: label, path, lcp: Math.round(m.lcp), cls: +m.cls.toFixed(4), tbt: Math.round(m.lt), kb: +(bytes / 1024).toFixed(1), reqs }); await cx.close(); }
  R.perf = perf;
  // INP proxy di satu-satunya layar dengan interaksi di halaman (S03): radio + details, throttle 4x
  { const cx = await b.newContext({ viewport: { width: 360, height: 740 } }); const pg = await cx.newPage(); const cdp = await cx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await pg.addInitScript(() => { window.__e = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__e.push(e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); });
    await pg.goto(B + '/app/latihan'); await pg.waitForTimeout(500);
    for (const v of ['0', '1', '2', '3']) { await pg.locator(`input[value="${v}"]`).click(); await pg.waitForTimeout(120); } await pg.locator('summary').click(); await pg.waitForTimeout(150); await pg.keyboard.press('Tab'); await pg.waitForTimeout(150);
    const e = await pg.evaluate(() => window.__e); R.inpProxy = { interaksi: 7, entriLambat: e.length, terlama_ms: e.length ? Math.round(Math.max(...e)) : '<16' }; await cx.close(); }
  await b.close(); console.log(JSON.stringify(R, null, 1));
})();
