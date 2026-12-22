const { chromium } = require('playwright'); const S = process.argv[2], B = 'http://127.0.0.1:8788';
const SCREENS = [['s01','/app'],['s02','/app/peta'],['s03','/app/latihan'],['s04','/app/pembahasan?pilih=0'],['s05','/app/hasil'],['s06','/app/guru']];
(async () => { const b = await chromium.launch();
  for (const scheme of ['light','dark']) for (const w of [320,360,390,430,768,1280]) {
    const c = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: scheme }); const p = await c.newPage();
    for (const [id, path] of SCREENS) { await p.goto(B + path); await p.waitForTimeout(900);
      const h = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, 600)); await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(150); await p.screenshot({ path: `${S}/ev/${id}-${w}-${scheme}.png` }); await p.setViewportSize({ width: w, height: 800 }); }
    await c.close(); }
  await b.close(); })();
