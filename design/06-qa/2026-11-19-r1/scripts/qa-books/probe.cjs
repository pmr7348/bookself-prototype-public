const { chromium } = require('C:/Users/user/Downloads/book/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 375, height: 812 } });
  p.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text()); });
  await p.goto('http://localhost:5181/books?state=default');
  await p.waitForSelector('[data-testid=book-card-first]', { timeout: 15000 });
  console.log(await p.locator('[data-testid=list-count]').innerText());
  console.log((await p.locator('main').innerText()).slice(0, 600));
  const res = await p.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).filter(n => n.includes('msw') || n.includes('mocks')));
  console.log(res);
  await b.close();
})();
