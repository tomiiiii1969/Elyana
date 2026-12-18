const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const f of ['crucigrama','crucigrama-solucion']) {
    const p = await b.newPage({ viewport: { width: 816, height: 1056 } });
    await p.goto('file://' + __dirname + '/' + f + '.html', { waitUntil: 'networkidle' });
    await p.pdf({ path: f + '.pdf', width: '8.5in', height: '11in', printBackground: true });
    await p.screenshot({ path: f + '.png' });
  }
  await b.close();
})();
