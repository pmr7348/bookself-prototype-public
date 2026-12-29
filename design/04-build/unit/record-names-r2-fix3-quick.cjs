// rv-290: 책 화면의 빠른 담기 → 「보기」 목록의 책 제목 「›」
// node design/04-build/unit/record-names-r2-fix3-quick.cjs <크기> [case]
const { kit, chromium } = require("./record-names-r2-fix3-lib.cjs");
const k = kit(process.argv[2] || "mobile");
const only = process.argv[3];
const { tid, press, wait, probe, state, shot, panel } = k;

/** 목록이 스크롤되도록 그 책에 메모를 더해 둔다(모의 응답) — 저장 전에 */
const seed = (page) =>
  page.evaluate(async () => {
    const lib = await (await fetch("/api/books")).json().catch(() => null);
    const book = lib?.books?.find((b) => b.title === "바다가 보이는 부엌");
    if (!book) return "책 없음";
    for (let i = 0; i < 10; i++) await fetch(`/api/books/${book.id}/memos`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body: `scroll fixture ${i} — line\nline\nline`, chapter: null, page: null }) });
    return book.id;
  });
async function open(browser, r, opts = {}) {
  const log = (r.path = {});
  // quickList 와 같되 첫 화면에서 자료를 더한다
  const made = await k.quickList(browser, log, async (p) => {
    r.seed = await seed(p);
    if (opts.before) await opts.before(p, r);
  });
  return made;
}
const scrollList = (page) =>
  page.evaluate(() => {
    const b = [...document.querySelectorAll('[data-testid="memo-flow"] .memo-flow__body')].find((e) => e.getClientRects().length);
    if (b) b.scrollTop = Math.min(150, b.scrollHeight - b.clientHeight);
  });
const openManage = async (page, c) => {
  k.manageOpen.add(page);
  c.titleTap = await press(tid(page, "memo-list-title-row"));
  await wait(page, 1200);
  c.sheet = await probe(page, k.WIN);
  c.x = await probe(page, '[data-testid="sheet-x"]');
  c.sheetTitle = await page.locator(`${k.WIN} h2:visible, ${k.WIN} .manage__title:visible`).first().innerText().catch(() => null);
  c.memoRow = await page.locator(`${k.WIN} [data-testid="memo-row"]:visible`).first().innerText().catch(() => null);
};

const CASES = {
  async close(browser, r) {
    const { page, context } = await open(browser, r);
    const more = page.locator('[data-testid="memo-flow"] [data-testid="memo-expand"]:visible').first();
    if (await more.count()) await press(more);
    await wait(page, 500);
    await scrollList(page);
    await wait(page, 400);
    const before = (r.before = await state(page));
    for (const how of ["x", "done", "browser-back"]) {
      const c = (r[how] = {});
      await openManage(page, c);
      if (how === "x") {
        await shot(page, "quick-manage");
        c.close = await press(tid(page, "sheet-x"));
      } else if (how === "done") {
        // 「완료」(sheet-close) — 모바일은 아래 고정 단추
        c.close = await press(tid(page, "sheet-close"));
      } else await page.goBack().then(() => (c.close = "뒤로"));
      await wait(page, 1200);
      const a = await state(page);
      c.after = { lists: a.lists, sheet: a.sheet, scroll: [before.listScroll, a.listScroll], expanded: [before.expanded, a.expanded], focus: a.focus, url: a.url };
    }
    await shot(page, "quick-list-after-close");
    r.listBack = await press(tid(page, "memo-list-back"));
    await wait(page, 1200);
    r.end = await state(page);
    await context.close();
  },
  async nested(browser, r) {
    const { page, context } = await open(browser, r);
    await openManage(page, (r.manage = {}));
    r.rowTap = await press(tid(page, "memo-row"));
    await wait(page, 1300);
    r.nested = await probe(page, `${k.WIN} [data-testid="memo-flow"]`);
    r.nestedState = await state(page);
    await shot(page, "quick-nested-list");
    r.nestedTitle = await press(page.locator(`${k.WIN} [data-testid="memo-list-title-row"]`).first());
    await wait(page, 1200);
    r.afterNestedTitle = await state(page);
    r.x = await press(tid(page, "sheet-x"));
    await wait(page, 1200);
    r.end = await state(page);
    await context.close();
  },
  async rapidBack(browser, r) {
    const { page, context } = await open(browser, r);
    await openManage(page, (r.manage = {}));
    await page.evaluate(() => history.back());
    await page.evaluate(() => history.back());
    await wait(page, 1500);
    r.two = await state(page);
    await context.close();
    const d = await open(browser, (r.second = {}));
    await openManage(d.page, (r.second.manage = {}));
    await press(tid(d.page, "delete-button"));
    await wait(d.page, 900);
    r.second.dialog = await probe(d.page, '[data-testid="delete-dialog"]');
    await d.page.goBack();
    await wait(d.page, 700);
    r.second.back1 = await state(d.page);
    r.second.dialogGone = (await d.page.locator('[data-testid="delete-dialog"]:visible').count()) === 0;
    await d.page.goBack();
    await wait(d.page, 900);
    r.second.back2 = await state(d.page);
    await d.page.goBack();
    await wait(d.page, 900);
    r.second.back3 = await state(d.page);
    // 닫은 뒤 다시 열고 닫기가 그대로 되는가(history 항목이 어긋나지 않았는가)
    await d.context.close();
  },
  async remove(browser, r) {
    const { page, context } = await open(browser, r);
    await openManage(page, (r.manage = {}));
    await tid(page, "delete-button").scrollIntoViewIfNeeded();
    r.deleteTap = await press(tid(page, "delete-button"));
    await wait(page, 900);
    r.confirm = await probe(page, '[data-testid="delete-dialog"]');
    await shot(page, "quick-delete-dialog");
    r.confirmTap = await press(tid(page, "delete-confirm"));
    await wait(page, 1600);
    r.after = await state(page);
    r.toast = await probe(page, '[data-testid="delete-done-toast"]');
    r.cardTap = await press(page.locator(".books__list button, .books__list [role=button]").first());
    await wait(page, 900);
    r.afterCard = await state(page);
    if (!panel) {
      await page.goBack();
      await wait(page, 900);
      r.afterCardBack = await state(page);
    }
    await context.close();
  },
  async wish(browser, r) {
    const { page, context } = await open(browser, r);
    await openManage(page, (r.manage = {}));
    r.wishTap = await press(tid(page, "status-wish"));
    await wait(page, 900);
    r.close = await press(tid(page, "sheet-x"));
    await wait(page, 1600);
    r.after = await state(page);
    await shot(page, "quick-after-wish");
    const undo = page.locator('[class*="snackbar"] button:visible').first();
    r.toast = await probe(page, '[class*="snackbar__root"]');
    r.undo = (await undo.count()) ? await press(undo) : "없음";
    await wait(page, 1600);
    r.afterUndo = await state(page);
    r.afterUndo.titles = await page.locator(".books__list").innerText().catch(() => null);
    await context.close();
  },
  async status(browser, r) {
    const { page, context } = await open(browser, r);
    await openManage(page, (r.manage = {}));
    r.chipTap = await press(tid(page, "status-done"));
    await wait(page, 900);
    r.close = await press(tid(page, "sheet-x"));
    await wait(page, 1600);
    r.after = await state(page);
    r.toast = await probe(page, '[data-testid="moved-out-toast"]');
    await shot(page, "quick-moved-out-toast");
    const act = page.locator('[data-testid="moved-out-toast"] button:visible').first();
    r.actionTap = (await act.count()) ? await press(act) : "없음";
    await wait(page, 2000);
    r.afterAction = await state(page);
    await context.close();
  },
  // 768~: 패널에 다른 책이 골라져 있을 때 · 같은 책이 골라져 있을 때
  async panelSel(browser, r) {
    if (!panel) return;
    for (const which of ["other", "same"]) {
      const s = (r[which] = {});
      const panelState = (p) =>
        p.evaluate(() => {
          const a = document.querySelector(".books__panel");
          return { title: a?.querySelector(".manage__title")?.textContent ?? null, memoList: !!a?.querySelector('[data-testid="memo-flow"]'), checked: [...(a?.querySelectorAll('[data-testid^="format-"][aria-pressed="true"], [data-testid^="status-"][data-checked], [data-testid^="status-"] input:checked, [data-testid^="status-"][aria-pressed="true"]') ?? [])].map((e) => e.getAttribute("data-testid")) };
        });
      const { page, context } = await open(browser, s, {
        before: async (p) => {
          const card = p.locator(".books__list > li").filter({ hasText: "바다가 보이는 부엌" });
          const other = p.locator(".books__list > li").filter({ hasNotText: "바다가 보이는 부엌" }).first();
          await press((which === "same" ? card.first() : other).locator("button, [role=button]").first());
          await wait(p, 800);
          s.panelBefore = await panelState(p);
        },
      });
      await openManage(page, (s.manage = {}));
      s.panelWhileOpen = await panelState(page);
      s.formatTap = await press(page.locator(`${k.WIN} [data-testid="format-ebook"]`).first());
      await wait(page, 600);
      s.close = await press(page.locator(`${k.WIN} [data-testid="sheet-x"]:visible`).first());
      await wait(page, 1500);
      s.afterClose = await state(page);
      s.panelAfter = await panelState(page);
      // 같은 책: 패널에서 이어서 값을 눌러도 창에서 바꾼 형식이 옛 값으로 덮이지 않는다
      if (which === "same") {
        await press(tid(page, "memo-list-back"));
        await wait(page, 900);
        s.panelChip = await press(page.locator('.books__panel [data-testid="status-done"]').first());
        await wait(page, 1200);
        s.panelAfterChip = await panelState(page);
        s.saved = await page.evaluate(async () => (await (await fetch("/api/books")).json()).books.filter((b) => b.title === "바다가 보이는 부엌").map((b) => ({ format: b.format, status: b.status }))[0]);
        await context.close();
        continue;
      }
      await openManage(page, (s.reopen = {}));
      s.reopenFormat = await page.locator(`${k.WIN} [data-testid^="format-"]`).evaluateAll((l) => l.filter((e) => e.matches('[data-checked], [aria-checked="true"]') || e.querySelector("input:checked, [data-checked]")).map((e) => e.getAttribute("data-testid")));
      await press(page.locator(`${k.WIN} [data-testid="sheet-x"]:visible`).first());
      await wait(page, 900);
      await context.close();
    }
  },
};

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries(CASES).filter(([n]) => !only || only.split(",").includes(n)).map(([n, fn]) => k.run(n, () => fn(browser, (k.out.cases[n] = {})))));
  await browser.close();
  k.save(only ? `quick-${only.replace(/,/g, "-")}` : "quick");
})();
