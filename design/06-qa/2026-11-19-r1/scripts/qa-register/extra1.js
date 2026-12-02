const L = require("./lib");
const fs=require("fs");const out={};const log=(id,k,v)=>((out[id]??={})[k]=v);
(async () => {
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  // QR-12b: 삭제 뒤 남은 카드로 상태 바꾸기
  { const id="QR-12b"; const { page } = await L.open(browser, "mobile", "/register?state=default");
    await L.isbn(page, "97911942100009");
    await L.tid(page, "open-book-manage").click(); await L.wait(page,600);
    await L.tid(page, "book-manage-sheet").getByText("읽음", { exact: true }).click(); await L.wait(page,200);
    await L.tid(page, "sheet-x").click(); await L.wait(page,1000);
    log(id,"cardAfterChange", await L.text(page,"registered-card"));
    log(id,"shotStale", await L.shot(page,"QR-12","stale-after-change"));
    await L.tid(page, "open-book-manage").click(); await L.wait(page,600);
    log(id,"sheetReopen", await L.text(page,"book-manage-sheet"));
    const pressed = await L.tid(page,"book-manage-sheet").locator('[aria-pressed="true"]').allInnerTexts();
    log(id,"reopenPressed", pressed);
    await L.tid(page,"delete-button").click(); await L.wait(page,300); await L.tid(page,"delete-confirm").click(); await L.wait(page,1500);
    await L.tid(page, "open-book-manage").click(); await L.wait(page,600);
    log(id,"sheetAfterDelete", await L.text(page,"book-manage-sheet"));
    await L.tid(page, "book-manage-sheet").getByText("빌린 책", { exact: true }).click(); await L.wait(page,200);
    await L.tid(page, "sheet-x").click(); await L.wait(page,1500);
    log(id,"toasts", await page.locator('[data-testid$="-toast"]').allInnerTexts());
    log(id,"shotGhost", await L.shot(page,"QR-12","ghost-edit"));
    log(id,"api", (await L.api(page)).library.filter(x=>x.startsWith("97911942100009")));
    log(id,"errors",page._errors); await page.context().close(); }
  // QR-11b: 같은 ISBN 두 번 — 첫 토스트 사라진 뒤
  { const id="QR-11b"; const { page } = await L.open(browser, "mobile", "/register?state=default");
    await L.isbn(page, "9788912345678"); await L.tid(page,"sheet-x").click(); await L.wait(page,600);
    await L.tid(page,"queue-added-toast").waitFor({state:"hidden",timeout:15000}).catch(()=>{});
    log(id,"firstToastGone", !(await L.visible(page,"queue-added-toast",200)));
    await L.isbn(page, "9788912345678");
    log(id,"secondOpensUnregisteredSheet", await L.text(page,"book-manage-sheet"));
    await L.tid(page,"sheet-x").click(); await L.wait(page,1200);
    log(id,"toastAfterSecond", await page.locator('[data-testid$="-toast"]').allInnerTexts());
    log(id,"entry", await L.text(page,"queue-entry"));
    log(id,"shot", await L.shot(page,"QR-11","second-same-isbn"));
    await page.context().close(); }
  // QR-13b: 조회 오류 뒤 이동 복구
  { const id="QR-13b"; const { page } = await L.open(browser, "mobile", "/register?state=error");
    await L.nav(page,"books"); await L.nav(page,"register");
    log(id,"shot", await L.shot(page,"QR-13","after-nav"));
    log(id,"state",{scanner: await L.visible(page,"barcode-scanner",500), loading: await page.locator(".reg__lookup").count(), entry: await L.visible(page,"isbn-entry-button",300)});
    try { await L.tid(page,"isbn-entry-button").click({timeout:4000}); } catch(e){ log(id,"clickErr", String(e).split("\n").slice(0,8).join(" | ")); }
    await L.wait(page,500);
    await L.tid(page,"isbn-input").fill("9788912345678").catch(e=>log(id,"fillErr",String(e).slice(0,200)));
    await L.tid(page,"isbn-submit").click({timeout:4000}).catch(e=>log(id,"submitErr",String(e).slice(0,200)));
    await L.wait(page,1000);
    log(id,"after",{sheet: await L.visible(page,"book-manage-sheet",800), err: await L.visible(page,"lookup-error-banner",300)});
    await page.context().close(); }
  await browser.close(); fs.writeFileSync("out-extra1.json",JSON.stringify(out,null,1)); console.log(JSON.stringify(out,null,1));
})();
