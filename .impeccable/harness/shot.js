const { chromium } = require('/home/ikazimov7/projects/opagram/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const dir = __dirname + '/out';
  const srv = http.createServer((q, r) => { let f = path.join(dir, q.url.split('?')[0]); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = dir + '/index.html';
    r.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch();
  const [name = 'home', route = '/'] = process.argv.slice(2);
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    await p.addInitScript((r) => { window.__path = r; const m = r.match(/^\/c\/([^?]+)/); window.__params = m ? { id: m[1] } : {}; }, route);
    await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'networkidle', timeout: 30000 }).catch((e) => errs.push(e.message.slice(0, 100)));
    await p.waitForTimeout(2500);
    if (process.env.CLICK) { await p.click(process.env.CLICK).catch((e) => errs.push(e.message.slice(0, 100))); await p.waitForTimeout(800); }
    if (process.env.CALLS && tag === 'desktop') console.log([...(await p.evaluate(() => [...(window.__calls || [])]))].join('\n'));
    const wide = await p.evaluate(() => document.documentElement.scrollWidth);
    console.log(tag, 'width', wide, 'errors', errs.length, [...new Set(errs)].slice(0, 5));
    await p.screenshot({ path: `${dir}/${name}-${tag}.png` });
    await p.close();
  }
  await b.close(); srv.close();
})();
