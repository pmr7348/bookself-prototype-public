// 앞면 × 하단 바 × 토스트 종류 — 실제 누름 + 캡처 (design-rules 0-20f)
// node design/04-build/unit/record-names-r3-faces.cjs <크기> [case]
const { kit, chromium, T, WIN } = require("./record-names-r3-lib.cjs");
const vp = process.argv[2] || "mobile";
const only = process.argv[3];
const k = kit(vp, "faces" + (only ? `-${only}` : ""));
const { go, wait, first, press, wide, shot } = k;

const NAV = ".app-nav";
const BAR = ".sticky-action";
const WINFOOT = `${WIN} .seed-bottom-sheet__footer, ${WIN} .seed-content-dialog__footer`;
const SNACK = ".seed-snackbar__root:not(.toast-ghost)";
const COL = ".books[data-panel] > .books__col, .hist-wrap[data-panel] > .hist";

async function judge(p, name, lines, face, extra = {}) {
  await wait(p, 350);
  const r = await p.evaluate(k.inspect, { lines, face });
  r.navHidden = await p.evaluate(() => document.documentElement.getAttribute("data-nav-hidden") === "true");
  r.pass = !!r.toast && !r.out && Math.abs(r.gap - 8) <= 1 && Math.abs(r.center) <= 1 && !r.covered.some((c) => c.fixed);
  k.out.cases[name] = { ...r, ...extra };
  await shot(p, name);
  return r;
}
const body = (p, name, lines = [NAV, BAR]) => judge(p, name, lines, wide ? COL : ".shell__main");
const winCount = (p) => p.locator(`${WIN}:visible`).count();
/** 토스트 행동이 실제로 눌리고 뒤 창 · 목록이 그대로인가 */
async function act(p, name, keep) {
  const before = keep ? await p.locator(`${keep}:visible`).count() : 0;
  const res = await press(first(p, `${SNACK} button`));
  await wait(p, 1200);
  const after = keep ? await p.locator(`${keep}:visible`).count() : 0;
  k.out.cases[name] = { action: res, keep: keep ? `${before}→${after}` : null, pass: res === "눌림" && (!keep || (before > 0 && after === before)) };
}
/** 목록 안 첫 기록 → 삭제 → 되돌리기 토스트 */
async function deleteMemo(p, R) {
  await go(p, `${R} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`, 800);
  await go(p, `${R} ${T("memo-delete-button")}`, 1200);
}
const scroll = async (p, dy) => {
  await p.mouse.move(k.width / 2, k.height / 2);
  for (let i = 0; i < 6; i++) {
    await p.mouse.wheel(0, dy / 6);
    await wait(p, 40);
  }
  await wait(p, 500);
};
/** 지금 화면에 보이는 책 카드를 누른다 (목록을 내린 상태에서) */
async function openVisibleCard(p) {
  const i = await p.evaluate(() => [...document.querySelectorAll("li[data-card] > button, li[data-card] button.book-card")].findIndex((e) => { const r = e.getBoundingClientRect(); return r.top > 120 && r.bottom < innerHeight - 80; }));
  const c = p.locator("li[data-card] button.book-card").nth(i);
  const r = await press(c);
  if (r !== "눌림") throw new Error("card " + r);
  await wait(p, 900);
}

const WINLIST = `${WIN} ${T("memo-flow")}`;
const cases = {
  // ── 책 목록 본문 ──
  async "body-shown"(b) {
    const c = await k.ctx(b, "/books?state=default");
    const p = c.page;
    if (!wide) {
      await go(p, T("book-card-first"));
      await go(p, T("delete-button"));
      await go(p, T("delete-confirm"), 1200);
      await body(p, "body-shown-N");
      await p.reload(); await wait(p, 1500);
      await go(p, T("tab-borrowed"));
      await go(p, T("book-card-first"));
      await go(p, T("return-button"));
      await go(p, T("return-read-button"));
      await go(p, T("return-record-skip"), 1200);
      await body(p, "body-shown-T");
      await act(p, "body-shown-T-action", null);
    } else {
      await go(p, T("delete-button"));
      await go(p, T("delete-confirm"), 1200);
      await body(p, "body-col-N");
      await p.reload(); await wait(p, 1500);
      await go(p, T("status-wish"), 1200);
      await body(p, "body-col-A");
      await act(p, "body-col-A-action", null);
    }
    await c.context.close();
  },
  async "body-follow"(b) {
    if (wide) return;
    // 숨은 채 뜬 N → 위로 올려 바가 나타남 → 다시 내려 숨음
    const c = await k.ctx(b, "/books?state=nav-hidden");
    const p = c.page;
    await openVisibleCard(p);
    await go(p, T("delete-button"));
    await go(p, T("delete-confirm"), 1200);
    await body(p, "body-hidden-N");
    await scroll(p, -300);
    await body(p, "body-hidden-then-shown-N");
    // 행동 없는 토스트는 4초 — 다시 띄워서 보임 → 숨음을 본다
    await openVisibleCard(p);
    await go(p, T("delete-button"));
    await go(p, T("delete-confirm"), 900);
    await scroll(p, 300);
    await body(p, "body-shown-then-hidden-N");
    await c.context.close();
  },
  async "body-hidden-A"(b) {
    if (wide) return;
    const c = await k.ctx(b, "/books?state=nav-hidden");
    const p = c.page;
    await openVisibleCard(p);
    await go(p, T("status-wish"));
    await go(p, `${WINFOOT.split(", ")[0]} button`, 1200);
    await body(p, "body-hidden-A");
    await act(p, "body-hidden-A-action", null);
    await c.context.close();
    const d = await k.ctx(b, "/books?state=nav-hidden-borrowed");
    const q = d.page;
    await openVisibleCard(q);
    await go(q, T("return-button"));
    await go(q, T("return-read-button"));
    await go(q, T("return-record-skip"), 1200);
    await body(q, "body-hidden-T");
    await d.context.close();
  },
  // ── 책 관리 창 (폰 = 책 목록 · 768~ = /memo-list 의 창) · 창 안 기록 목록 ──
  async window(b) {
    for (const nav of wide ? ["-"] : ["shown", "hidden"]) {
      const c = await k.ctx(b, wide ? "/memo-list?state=default" : nav === "hidden" ? "/books?state=nav-hidden" : "/books?state=default");
      const p = c.page;
      if (wide) await go(p, T("memo-list-title-row"), 1200);
      else if (nav === "shown") await go(p, T("book-card-memos"));
      else {
        // 내린 목록에 기록 있는 책이 보이지 않을 수 있다 — 그 책 창은 바를 숨긴 채 연다
        await p.evaluate(() => document.querySelector('[data-testid="book-card-memos"]')?.scrollIntoView({ block: "center" }));
        await openVisibleCard(p);
        if (!(await p.locator(`${T("memo-row")}:visible`).count())) {
          await press(first(p, T("sheet-x")));
          await wait(p, 800);
          await p.locator(T("book-card-memos")).first().evaluate((e) => e.click());
          await wait(p, 900);
        }
      }
      const tag = `win-${nav}`;
      if (!(await p.locator(`${WIN} ${T("memo-row")}:visible`).count())) await go(p, `${WIN} ${T("memo-row-empty")}`, 1200);
      else await go(p, `${WIN} ${T("memo-row")}`, 1200);
      await deleteMemo(p, WINLIST);
      await judge(p, `${tag}-list-A`, [`${WIN} .memo-flow__bar`], WIN);
      await act(p, `${tag}-list-A-undo`, WINLIST);
      await deleteMemo(p, WINLIST);
      await go(p, `${WINLIST} ${T("memo-list-back")}`, 1000);
      await judge(p, `${tag}-done-A`, [WINFOOT], WIN);
      // 뜬 채 삭제 확인 창
      await go(p, `${WIN} ${T("delete-button")}`, 900);
      const d = await judge(p, `${tag}-confirm-A`, [WINFOOT], WIN);
      const dlg = await p.locator(`${T("delete-dialog")}`).boundingBox();
      const overlap = d.box && dlg && d.box[1] + d.box[3] > dlg.y && d.box[1] < dlg.y + dlg.height;
      const pr = await press(first(p, `${T("delete-dialog")} button:not(${T("delete-confirm")})`));
      await wait(p, 900);
      k.out.cases[`${tag}-confirm-A`] = { ...d, overlapDialog: overlap, cancel: pr, winAfter: await winCount(p), pass: !overlap && pr === "눌림" && (await winCount(p)) === 1 };
      await act(p, `${tag}-done-A-undo`, WIN);
      // 뜬 채 창을 닫음 → 연다
      await go(p, `${WIN} ${T("memo-row")}`, 1200);
      await deleteMemo(p, WINLIST);
      await go(p, `${WINLIST} ${T("memo-list-back")}`, 1000);
      await go(p, WINFOOT.split(", ")[wide ? 1 : 0] + " button", 1200);
      if (wide) await judge(p, `${tag}-closed-A`, [".memo-flow__bar"], '.memo-flow[data-variant="screen"]');
      else await body(p, `${tag}-closed-A`);
      if (wide) await go(p, T("memo-list-title-row"), 1200);
      else {
        await p.locator(T("book-card-memos")).first().evaluate((e) => e.click());
        await wait(p, 1200);
      }
      await judge(p, `${tag}-reopened-A`, [WINFOOT], WIN);
      // 창 안 N — 쓰던 글 보관 토스트
      await go(p, `${WIN} ${T("memo-row")}`, 1200);
      await go(p, `${WINLIST} ${T("memo-write-button")}`, 900);
      if (!(await p.locator(`${WINLIST} ${T("memo-input")}:visible`).count())) await go(p, `${WINLIST} ${T("memo-kind-memo")}`, 400);
      await first(p, `${WINLIST} ${T("memo-input")}`).fill("draft text");
      await go(p, `${WINLIST} ${T("memo-back-button")}`, 1300);
      await judge(p, `${tag}-list-N`, [`${WIN} .memo-flow__bar`], WIN);
      await go(p, `${WINLIST} ${T("memo-list-back")}`, 1000);
      await judge(p, `${tag}-done-N`, [WINFOOT], WIN);
      await c.context.close();
    }
  },
  // ── 반납 질문과 만남 ──
  async return(b) {
    const c = await k.ctx(b, "/books?state=default");
    const p = c.page;
    await go(p, T("book-card-first"));
    if (wide) await go(p, T("status-wish"), 1200);
    else {
      await go(p, T("status-wish"));
      await go(p, WINFOOT.split(", ")[0] + " button", 1200);
    }
    await go(p, T("tab-borrowed"));
    if (!wide) await go(p, T("book-card-first"));
    await go(p, T("return-button"), 900);
    const r = await p.evaluate(k.inspect, { lines: [], face: null });
    const dlg = await p.locator(T("return-dialog")).boundingBox();
    const overlap = !!r.box && r.box[1] + r.box[3] > dlg.y && r.box[1] < dlg.y + dlg.height;
    await shot(p, "return-dialog-A");
    const rr = await press(first(p, T("return-read-button")));
    k.out.cases["return-dialog-A"] = { toast: r.toast, box: r.box, overlapDialog: overlap, dialogPress: rr, pass: !overlap && rr === "눌림" };
    await c.context.close();
  },
  // ── 히스토리에서 연 목록(폰) · /memo-list(전 크기) · 패널 목록(768~) ──
  async full(b) {
    const c = await k.ctx(b, "/memo-list?state=default");
    const p = c.page;
    const R = T("memo-screen");
    await deleteMemo(p, R);
    await judge(p, "screen-A", [`${R} .memo-flow__bar`], R);
    await act(p, "screen-A-undo", R);
    // 뜬 채 문장 찍기 창
    await deleteMemo(p, R);
    await go(p, `${R} ${T("memo-write-button")}`, 900);
    await judge(p, "screen-write-A", [`${R} .memo-flow__bar`], R);
    if (!(await p.locator(`${T("quote-photo-button")}:visible`).count())) await go(p, T("memo-kind-quote"), 400);
    await go(p, T("quote-photo-button"), 1500);
    await judge(p, "quote-window-A", [".qframe__controls", ".qframe__manual--area", ".qblock__foot"], wide ? ".qf__window" : ".qf");
    await act(p, "quote-window-A-undo", T("quote-window-root"));
    await c.context.close();
  },
  async history(b) {
    const c = await k.ctx(b, "/history?state=memos");
    const p = c.page;
    await go(p, T("memo-feed-card-first"), 1500);
    if (wide) {
      const R = ".hist__panel " + T("memo-flow");
      await deleteMemo(p, R);
      await judge(p, "panel-A", [".hist__panel .memo-flow__bar"], ".hist__panel .memo-flow__bar");
      await act(p, "panel-A-undo", R);
      await deleteMemo(p, R);
      await go(p, `${R} ${T("memo-list-title-row")}`, 1500);
      await judge(p, "panel-manage-A", [NAV], COL);
      await act(p, "panel-manage-A-undo", ".hist__panel-manage");
    } else {
      const R = 'body > .memo-flow[data-variant="feed"]';
      await deleteMemo(p, R);
      await judge(p, "feed-A", [`${R} .memo-flow__bar`], R);
      await act(p, "feed-A-undo", R);
      await deleteMemo(p, R);
      await go(p, `${R} ${T("memo-list-title-row")}`, 1500);
      await judge(p, "feed-window-A", [WINFOOT], WIN);
      await go(p, WINFOOT.split(", ")[0] + " button", 1200);
      await judge(p, "feed-closed-A", [`${R} .memo-flow__bar`], R);
      await go(p, `${R} ${T("memo-list-back")}`, 1200);
      await body(p, "history-body-A");
      // 뜬 채 달 목록 시트 — 새 토스트를 띄워 두고 연다
      await go(p, T("memo-feed-card-first"), 1200);
      await deleteMemo(p, R);
      await go(p, `${R} ${T("memo-list-back")}`, 900);
      await go(p, T("memo-month-open"), 1000);
      const r = await p.evaluate(k.inspect, { lines: [], face: null });
      const sheet = await p.locator(".seed-bottom-sheet__content:visible").first().boundingBox();
      const overlap = !!r.box && r.box[1] + r.box[3] > sheet.y;
      await shot(p, "month-sheet-A");
      k.out.cases["month-sheet-A"] = { toast: r.toast, box: r.box, sheetTop: sheet.y, gap: Math.round(sheet.y - r.box[1] - r.box[3]), pass: !overlap };
      await act(p, "month-sheet-A-undo", ".seed-bottom-sheet__content");
    }
    await c.context.close();
  },
  // ── 책 화면 「보기」 목록 ──
  async quick(b) {
    const c = await k.ctx(b, "/books?view=reading");
    const p = c.page;
    await go(p, T("quote-quick-entry"), 1200);
    const png = await p.screenshot();
    await p.locator(T("quote-file-input")).first().setInputFiles({ name: "page.png", mimeType: "image/png", buffer: png });
    await first(p, T("quote-pick-done")).waitFor({ timeout: 20000 });
    await wait(p, 800);
    await go(p, `${T("quote-lines")} button, ${T("quote-lines")} [role="checkbox"], ${T("quote-lines")} label`, 500);
    await judge(p, "quick-pick-none", [], null).then(() => delete k.out.cases["quick-pick-none"]);
    await go(p, T("quote-pick-done"), 1300);
    if (await p.locator(`${T("quote-book-choose")}:visible`).count()) {
      await go(p, T("quote-book-choose"), 900);
      await go(p, T("quote-book-option-first"), 900);
    }
    await go(p, T("memo-save"), 1200);
    await body(p, "quick-saved-body-A");
    await go(p, T("quote-quick-saved-view"), 1800);
    const R = '.memo-flow[data-variant="feed"]';
    await deleteMemo(p, R);
    await judge(p, "quick-list-A", [`${R} .memo-flow__bar`], R);
    await act(p, "quick-list-A-undo", R);
    await deleteMemo(p, R);
    await go(p, `${R} ${T("memo-list-title-row")}`, 1500);
    await judge(p, "quick-window-A", [WINFOOT], WIN);
    await act(p, "quick-window-A-undo", WIN);
    await c.context.close();
  },
};

(async () => {
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  await Promise.all(Object.entries(cases).filter(([n]) => !only || only.split(",").includes(n)).map(([n, fn]) => k.run(n, () => fn(browser))));
  await browser.close();
  k.save();
  for (const [n, v] of Object.entries(k.out.cases)) console.log(v.pass ? "PASS" : "FAIL", n, v.pass ? "" : JSON.stringify(v));
  console.log(k.out.errors.join("\n"));
})();
