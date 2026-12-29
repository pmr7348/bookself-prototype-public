// 기록 목록이 닫힌 뒤의 포커스(0-20d) · 기록 수(0-20e) — 실제 누름
// node design/04-build/unit/record-names-r3-focus.cjs <크기> [case]
const { kit, chromium, T, WIN } = require("./record-names-r3-lib.cjs");
const vp = process.argv[2] || "mobile";
const only = process.argv[3];
const k = kit(vp, "focus" + (only ? `-${only}` : ""));
const { go, wait, first, press, wide } = k;
const WINFOOT = wide ? `${WIN} .seed-content-dialog__footer button` : `${WIN} .seed-bottom-sheet__footer button`;

const state = (p) =>
  p.evaluate(() => {
    const a = document.activeElement;
    const r = a.getBoundingClientRect();
    const main = document.querySelector(".shell__main");
    const scroller = document.querySelector(".books")?.closest(".shell__main") ?? main;
    return {
      url: location.pathname,
      what: a === document.body ? "BODY" : a.matches("[data-group-head]") ? `head:${a.dataset.groupHead}` : a.matches("[data-memo-id]") ? `row:${a.dataset.memoId}` : a.getAttribute("data-testid") || (a.getAttribute("role") === "tab" ? `tab:${a.textContent}` : `${a.tagName}.${String(a.className).slice(0, 30)}:${a.textContent.trim().slice(0, 20)}`),
      visible: a !== document.body && a.getClientRects().length > 0 && r.top < innerHeight && r.bottom > 0 && !a.closest("[inert]"),
      ring: a !== document.body && a.matches(":focus-visible"),
      scroll: scroller ? Math.round(scroller.scrollTop) : null,
    };
  });
async function record(p, name, expect, before, extra = {}) {
  await wait(p, 1500);
  const s = await state(p);
  const ok = expect instanceof RegExp ? expect.test(s.what) : s.what === expect;
  const scrollOk = before === undefined || before === null || Math.abs(s.scroll - before) <= 1;
  k.out.cases[name] = { ...s, expect: String(expect), before, ...extra, pass: ok && s.visible && scrollOk };
  await k.shot(p, `focus-${name}`);
}
const scrollOf = async (p) => (await state(p)).scroll;
const R = wide ? ".hist__panel " + T("memo-flow") : 'body > .memo-flow[data-variant="feed"]';
const feedInfo = (p, root) =>
  p.evaluate((sel) => {
    const l = document.querySelector(sel);
    return [...l.querySelectorAll("[data-group-head]")].map((h) => ({ key: h.dataset.groupHead, rows: [...h.parentElement.querySelectorAll("[data-memo-id]")].map((e) => e.dataset.memoId), title: h.querySelector(".mfg__title").textContent }));
  }, root);
const FEED = ".hist__content .memo-feed";
const SEARCH = T("memo-search-list");

async function deleteMemoById(p, id) {
  const card = `${R} ${T(`memo-card-${id}`)}`;
  await first(p, card).scrollIntoViewIfNeeded();
  await go(p, `${card} [role="button"]:not([data-testid="memo-expand"])`, 900);
  await go(p, `${R} ${T("memo-delete-button")}`, 1200);
}
async function viaManage(p, what) {
  await go(p, `${R} ${T("memo-list-title-row")}`, 1500);
  const scope = wide ? ".hist__panel-manage" : WIN;
  if (what === "wish") {
    await go(p, `${scope} ${T("status-wish")}`, 900);
    if (!wide) await go(p, WINFOOT, 900);
  } else {
    await go(p, `${scope} ${T("delete-button")}`, 900);
    await go(p, T("delete-confirm"), 900);
  }
}

const cases = {
  async "feed-back"(b) {
    const c = await k.ctx(b, "/history?state=memos");
    const p = c.page;
    const g = await feedInfo(p, FEED);
    const row = g[0].rows[0];
    let before = await scrollOf(p);
    await go(p, `[data-memo-id="${row}"]`, 1500);
    await go(p, `${R} ${T("memo-list-back")}`);
    await record(p, "feed-back-row", `row:${row}`, before);
    await go(p, `[data-group-head="${g[1].key}"]`, 1500);
    await go(p, `${R} ${T("memo-list-back")}`);
    await record(p, "feed-back-head", `head:${g[1].key}`, before);
    // 키보드 — 줄에 포커스를 두고 Enter · ‹ 에서 Enter → 링이 보인다
    await p.locator(`[data-memo-id="${row}"]`).focus();
    await p.keyboard.press("Enter");
    await wait(p, 1500);
    await p.locator(`${R} ${T("memo-list-back")}`).focus();
    await p.keyboard.press("Enter");
    await record(p, "feed-back-keyboard", `row:${row}`, before);
    k.out.cases["feed-back-keyboard"].pass &&= k.out.cases["feed-back-keyboard"].ring;
    // 연 줄을 지움 → 같은 묶음의 다음 줄, 없으면 이전 줄 → 묶음이 없어지면 다음 머리
    const multi = g.find((x) => x.rows.length >= 2);
    if (multi) {
      await go(p, `[data-memo-id="${multi.rows[0]}"]`, 1500);
      await deleteMemoById(p, multi.rows[0]);
      await go(p, `${R} ${T("memo-list-back")}`);
      await record(p, "feed-row-deleted-next", `row:${multi.rows[1]}`);
    }
    const single = (await feedInfo(p, FEED)).map((x, i, all) => ({ ...x, next: all[i + 1] })).find((x) => x.rows.length === 1 && x.next);
    if (single) {
      await p.locator(`[data-memo-id="${single.rows[0]}"]`).scrollIntoViewIfNeeded();
      await go(p, `[data-memo-id="${single.rows[0]}"]`, 1500);
      await deleteMemoById(p, single.rows[0]);
      await go(p, `${R} ${T("memo-list-back")}`);
      await record(p, "feed-group-gone", new RegExp(`^head:`), null, { wantHead: single.next.key });
    }
    await c.context.close();
  },
  async "feed-gone"(b) {
    for (const what of ["delete", "wish"]) {
      const c = await k.ctx(b, "/history?state=memos");
      const p = c.page;
      const g = await feedInfo(p, FEED);
      const next = g.slice(1).find((x) => x.title !== g[0].title);
      await go(p, `[data-memo-id="${g[0].rows[0]}"]`, 1500);
      await viaManage(p, what);
      await record(p, `feed-${what}`, `head:${next.key}`);
      await c.context.close();
    }
  },
  async search(b) {
    const c = await k.ctx(b, "/history?state=memos");
    const p = c.page;
    await go(p, T("memo-find-field"), 900);
    await first(p, T("memo-search-input")).fill("책");
    await wait(p, 1500);
    const g = await feedInfo(p, SEARCH);
    const row = g[0].rows[0];
    await go(p, `${SEARCH} [data-memo-id="${row}"]`, 1500);
    await go(p, `${R} ${T("memo-list-back")}`);
    await record(p, "search-back", `row:${row}`);
    for (const what of ["delete"]) {
      const next = g.slice(1).find((x) => x.title !== g[0].title);
      await go(p, `${SEARCH} [data-memo-id="${row}"]`, 1500);
      await viaManage(p, what);
      await record(p, `search-${what}`, next ? `head:${next.key}` : /memo-search/);
    }
    await c.context.close();
  },
  async quick(b) {
    for (const what of ["back", "delete", "wish"]) {
      const c = await k.ctx(b, "/books?view=reading");
      const p = c.page;
      await go(p, T("quote-quick-entry"), 1500);
      const png = await p.screenshot();
      await p.locator(T("quote-file-input")).first().setInputFiles({ name: "page.png", mimeType: "image/png", buffer: png });
      await first(p, T("quote-pick-done")).waitFor({ timeout: 20000 });
      await wait(p, 800);
      await go(p, `${T("quote-lines")} button, ${T("quote-lines")} [role="checkbox"], ${T("quote-lines")} label`, 500);
      await go(p, T("quote-pick-done"), 1300);
      if (await p.locator(`${T("quote-book-choose")}:visible`).count()) {
        await go(p, T("quote-book-choose"), 900);
        await go(p, T("quote-book-option-first"), 900);
      }
      await go(p, T("memo-save"), 1200);
      await go(p, T("quote-quick-saved-view"), 1800);
      const L = '.memo-flow[data-variant="feed"]';
      if (what === "back") await go(p, `${L} ${T("memo-list-back")}`);
      else {
        await go(p, `${L} ${T("memo-list-title-row")}`, 1500);
        if (what === "wish") {
          await go(p, `${WIN} ${T("status-wish")}`, 900);
          await go(p, WINFOOT, 900);
        } else {
          await go(p, `${WIN} ${T("delete-button")}`, 900);
          await go(p, T("delete-confirm"), 900);
        }
      }
      await record(p, `quick-${what}`, "quote-quick-entry");
      await c.context.close();
    }
  },
  async route(b) {
    for (const what of ["back", "delete", "wish"]) {
      const c = await k.ctx(b, "/memo-list?state=default");
      const p = c.page;
      const L = T("memo-screen");
      if (what === "back") await go(p, `${L} ${T("memo-list-back")}`);
      else {
        await go(p, T("memo-list-title-row"), 1500);
        if (what === "wish") {
          await go(p, `${WIN} ${T("status-wish")}`, 900);
          await go(p, WINFOOT, 900);
        } else {
          await go(p, `${WIN} ${T("delete-button")}`, 900);
          await go(p, T("delete-confirm"), 900);
        }
      }
      await record(p, `route-${what}`, what === "back" ? /^(book-card|tab-)/ : /^tab-/);
      await c.context.close();
    }
  },
  // ── 개수: 삭제 → 제목 › → 창이 열린 채 되돌리기 → 「기록 n」 · 삭제 확인 창의 수 ──
  async count(b) {
    const read = (p, scope) =>
      p.evaluate((s) => document.querySelector(`${s} [data-testid="memo-row"] .manage__memo-count`)?.textContent ?? document.querySelector(`${s} [data-testid="memo-row-empty"]`) ? (document.querySelector(`${s} [data-testid="memo-row"] .manage__memo-count`)?.textContent ?? "0") : null, scope);
    const flows = {
      history: { url: "/history?state=memos", L: R, open: async (p) => go(p, T("memo-feed-card-first"), 1500), scope: wide ? ".hist__panel-manage" : WIN },
      route: { url: "/memo-list?state=default", L: T("memo-screen"), open: async () => {}, scope: WIN },
      quick: {
        url: "/books?view=reading",
        L: '.memo-flow[data-variant="feed"]',
        scope: WIN,
        open: async (p) => {
          await go(p, T("quote-quick-entry"), 1500);
          const png = await p.screenshot();
          await p.locator(T("quote-file-input")).first().setInputFiles({ name: "page.png", mimeType: "image/png", buffer: png });
          await first(p, T("quote-pick-done")).waitFor({ timeout: 20000 });
          await wait(p, 800);
          await go(p, `${T("quote-lines")} button, ${T("quote-lines")} [role="checkbox"], ${T("quote-lines")} label`, 500);
          await go(p, T("quote-pick-done"), 1300);
          if (await p.locator(`${T("quote-book-choose")}:visible`).count()) {
            await go(p, T("quote-book-choose"), 900);
            await go(p, T("quote-book-option-first"), 900);
          }
          await go(p, T("memo-save"), 1200);
          await go(p, T("quote-quick-saved-view"), 1800);
        },
      },
    };
    for (const [name, f] of Object.entries(flows)) {
      for (const mode of ["window-open", "list-closed"]) {
        const c = await k.ctx(b, f.url);
        const p = c.page;
        await f.open(p);
        // 삭제 전 수
        await go(p, `${f.L} ${T("memo-list-title-row")}`, 1500);
        const n0 = await read(p, f.scope);
        const closeWin = async () => {
          if (name === "history" && wide) await go(p, `.hist__panel-manage ${T("book-manage-back-to-memo-list")}`, 900);
          else await go(p, WINFOOT, 900);
        };
        await closeWin();
        await go(p, `${f.L} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`, 900);
        await go(p, `${f.L} ${T("memo-delete-button")}`, 1200);
        await go(p, `${f.L} ${T("memo-list-title-row")}`, 1200);
        const n1 = await read(p, f.scope);
        if (mode === "list-closed") {
          // 창을 닫고 목록에서 되돌린 경우가 아니라, 목록 → 창 → 되돌리기를 두 번째 누름으로 본다
          await closeWin();
          await go(p, ".seed-snackbar__root:not(.toast-ghost) button", 1000);
          await go(p, `${f.L} ${T("memo-list-title-row")}`, 1500);
        } else await go(p, ".seed-snackbar__root:not(.toast-ghost) button", 1500);
        const n2 = await read(p, f.scope);
        await go(p, `${f.scope} ${T("delete-button")}`, 900);
        const dlg = await p.locator(T("delete-dialog")).innerText();
        const n3 = (dlg.match(/(\d[\d,]*)개/) || [])[1];
        await k.shot(p, `count-${name}-${mode}`);
        k.out.cases[`${name}-${mode}`] = { before: n0, deleted: n1, undone: n2, dialog: n3, pass: n0 !== null && n2 === n0 && n3 === n0 && Number(n1) === Number(n0) - 1 };
        await c.context.close();
      }
    }
  },
};
(async () => {
  const browser = await chromium.launch();
  for (const [n, fn] of Object.entries(cases)) if (!only || only.split(",").includes(n)) await k.run(n, () => fn(browser));
  await browser.close();
  k.save();
  for (const [n, v] of Object.entries(k.out.cases)) console.log(v.pass ? "PASS" : "FAIL", n, JSON.stringify(v));
  console.log(k.out.errors.join("\n"));
})();
