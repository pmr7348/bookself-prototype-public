// rv-290 재현: node design/04-build/unit/record-names-r2-fix3-repro.cjs <크기> <before|after>
const { kit, chromium } = require("./record-names-r2-fix3-lib.cjs");
const k = kit(process.argv[2] || "mobile");
const phase = process.argv[3] || "before";
(async () => {
  const browser = await chromium.launch();
  await k.run("repro", async () => {
    const r = (k.out.cases.repro = {});
    const { page, context } = await k.quickList(browser, r);
    r.before = await k.state(page);
    await k.shot(page, `repro-${phase}-list`);
    r.titleTap = await k.press(k.tid(page, "memo-list-title-row"));
    await k.wait(page, 1500);
    r.after = await k.state(page);
    r.sheet = await k.probe(page, '[data-testid="book-manage-sheet"]');
    r.x = await k.probe(page, '[data-testid="sheet-x"]');
    await k.shot(page, `repro-${phase}-title`);
    await context.close();
  });
  await browser.close();
  k.save(`repro-${phase}`);
  console.log(JSON.stringify(k.out, null, 1));
})();
