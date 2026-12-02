const L = require("./lib");
(async () => {
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  for (const [vp,isbn] of [["tablet-landscape","97911942100009"],["tablet-landscape","9788912345678"],["mobile","97911942100009"]]) {
    const { page } = await L.open(browser, vp, "/register?state=default");
    await L.isbn(page, isbn);
    if (await L.visible(page,"open-book-manage",800)) { await L.tid(page,"open-book-manage").click(); }
    await L.wait(page,800);
    const r = await page.evaluate(()=>{const x=document.querySelector('[data-testid="sheet-x"]'); if(!x) return null; const b=x.getBoundingClientRect(); const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2); return {rect:[b.x,b.y,b.width,b.height].map(Math.round), hit: el && (el.closest('[data-testid]')?.getAttribute('data-testid')+' / '+el.className)};});
    console.log(vp,isbn,JSON.stringify(r));
    await L.shot(page,"QR-21",`x-${vp}-${isbn.slice(-4)}`);
    await page.context().close();
  }
  await browser.close();
})();
