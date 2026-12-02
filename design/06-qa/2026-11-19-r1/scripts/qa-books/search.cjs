// QB-23 검색 화면에서 연 책 관리 창 — 살 책으로 바꿔 값이 지워질 때 되돌리기 토스트가 있는가 (CC-05)
const L = require('./lib.cjs');
const { tid, dbBook, sheetState, done, toastInfo, sleep, ID, T } = L;
(async () => {
  const { browser, page: p, errors } = await L.start('mobile', '/search?state=results');
  const out = [];
  const log = (...a) => { out.push(a); console.log(JSON.stringify(a)); };
  try {
    log('before', await dbBook(p, ID.slow));
    await p.locator('li, button').filter({ hasText: T.slow }).last().click(); await sleep(700);
    log('sheet', await sheetState(p));
    await tid(p, 'ownership-wish').click(); await sleep(400);
    await done(p);
    await sleep(300);
    log('after', await dbBook(p, ID.slow), await toastInfo(p));
    await L.shot(p, 'QB-23-search-erased-no-undo');
  } catch (e) { log('EXCEPTION', String(e).slice(0, 300)); }
  log('console', errors.slice(0, 3));
  await browser.close();
})();
