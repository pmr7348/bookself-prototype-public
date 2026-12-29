// record-names-r2 — 바뀐 문구의 줄 수(360×800) · 늘어난 토스트 두 줄 기준(design-rules 1-6) · 확인 창 설명 · 토스트 글의 balance(0-18a)를 잰다.
// node design/04-build/unit/record-names-r2-fit.cjs  (개발 서버를 스스로 5853 에 띄우고 끝나면 닫는다)
//   → design/04-build/evidence/record-names-r2--fit.json + record-names-r2--*.png
const { createRequire } = require("module");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const root = path.resolve(__dirname, "../../..");
const req = createRequire(path.join(root, "package.json"));
const { chromium } = req("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const content = JSON.parse(fs.readFileSync(path.join(root, "design/03-rules/content.json"), "utf8"));
const routes = JSON.parse(fs.readFileSync(path.join(root, "design/04-build/routes.json"), "utf8")).routes;
const VPS = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };
const LONG_TITLE = "아주 오래전에 우리가 함께 읽었던 그 여름의 바닷가 마을 도서관에서 빌린 두꺼운 소설책 이야기";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r1 = (n) => Math.round(n * 10) / 10;

function probe(sel) {
  const r1 = (n) => Math.round(n * 10) / 10;
  return [...document.querySelectorAll(sel)]
    .filter((e) => e.getClientRects().length)
    .map((el) => {
      const rows = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        for (let i = 0; i < n.textContent.length; i++) {
          const r = document.createRange();
          r.setStart(n, i);
          r.setEnd(n, i + 1);
          const q = r.getClientRects()[0];
          if (!q || q.width <= 0) continue;
          const mid = q.top + q.height / 2;
          let row = rows.find((x) => Math.abs(x.mid - mid) < q.height / 2);
          if (!row) rows.push((row = { mid, text: "" }));
          row.text += n.textContent[i];
        }
      }
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        width: r1(b.width),
        height: r1(b.height),
        lineHeight: cs.lineHeight,
        textWrap: `${cs.textWrapMode ?? ""} ${cs.textWrapStyle ?? ""}`.trim(),
        whiteSpace: cs.whiteSpace,
        textOverflow: cs.textOverflow,
        lines: rows.length,
        rows: rows.map((x) => x.text.trim()),
        clipped: el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0,
      };
    });
}

async function open(browser, screen, state, overlay, vp) {
  const route = routes.find((r) => r.screen === screen && r.state === state);
  const context = await browser.newContext({ viewport: { width: VPS[vp][0], height: VPS[vp][1] } });
  const page = await context.newPage();
  await page.goto(BASE + route.url);
  // 문장 고르기는 사진 인식이 끝난 뒤에야 뒤로가 확인 창을 연다
  await page.waitForLoadState("networkidle");
  await sleep(screen === "quote-pick" ? 2500 : 700);
  if (overlay) {
    const o = route.overlays.find((x) => x.id === overlay);
    for (const s of o.open.steps) {
      if (s.click) await page.locator(`[data-testid="${s.click}"]:visible`).first().click();
      else await page.locator(`[data-testid="${s.fill}"]:visible`).first().fill(s.value ?? "직접 쓴 글");
      await sleep(250);
    }
    await page.locator(`[data-testid="${o.open.waitFor}"]`).first().waitFor();
    await sleep(500);
  }
  return { context, page };
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `record-names-r2--${name}.png`) });

/** 확인 창 · 토스트: balance 를 끈 모습(앞)과 켠 모습(뒤)을 같은 화면에서 잰다 */
async function compare(page, sel, boxes) {
  const read = async () => ({ text: await page.evaluate(probe, sel), boxes: await page.evaluate((list) => list.map((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => { const b = e.getBoundingClientRect(); return [s, Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; })).flat(), boxes) });
  const style = await page.addStyleTag({ content: `${sel} { text-wrap: wrap !important; }` });
  await sleep(150);
  const before = await read();
  await style.evaluate((e) => e.remove());
  await sleep(150);
  return { before, after: await read() };
}

const out = { lines: [], toasts: [], balance: [], bookTitle: [] };

/** 360 한 줄 확인 — 글을 바꿔 넣어 볼 수도 있다(경로가 없는 문구) */
async function oneLine(browser, id, [screen, state, overlay], sel, replace) {
  const { context, page } = await open(browser, screen, state, overlay, "mobile-min");
  if (replace) await page.evaluate(([s, t]) => (document.querySelector(s).textContent = t), [sel, replace]);
  const found = await page.evaluate(probe, sel);
  out.lines.push({ id, sel, substituted: !!replace, found });
  await shot(page, `${id}@mobile-min`);
  await context.close();
}

(async () => {
  process.chdir(root);
  const vite = await import(pathToFileURL(req.resolve("vite")).href);
  const server = await vite.createServer({ root, server: { port: 5853, strictPort: true }, logLevel: "error" });
  await server.listen();
  const browser = await chromium.launch();
  try {
    const warm = await browser.newPage();
    await warm.goto(`${BASE}/books?state=default`);
    await sleep(3000);
    await warm.close();
    const books = content.screens.books["filter-record-empty"];
    const jobs = [
      () => oneLine(browser, "history-memos-empty", ["history", "memos-empty"], ".empty-state > p"),
      () => oneLine(browser, "memo-list-empty", ["memo-list", "empty"], ".empty-state > p"),
      () => oneLine(browser, "memo-list-empty-draft", ["memo-list", "empty-draft"], ".empty-state > p"),
      () => oneLine(browser, "books-filter-record-empty", ["books", "filter-record-empty"], '[data-testid="filter-empty-text"]'),
      () => oneLine(browser, "books-filter-record-hint", ["books", "filter-record-empty"], '[data-testid="filter-empty-hint"]'),
      // 빌린 책 탭의 안내는 경로가 없어 같은 줄에 글만 바꿔 넣어 잰다
      () => oneLine(browser, "books-filter-record-hint-borrowed", ["books", "filter-record-empty"], '[data-testid="filter-empty-hint"]', books["filter-empty-hint-borrowed"]),
      () => oneLine(browser, "manage-row-past", ["books", "default", "book-manage-sheet-past-memos"], '[data-testid="past-memo-row"]'),
      () => oneLine(browser, "manage-keep-memo", ["books", "default", "wish-undo-toast-memos"], '[data-testid="wish-memo-keep-note"]'),
      () => oneLine(browser, "manage-keep-memo-draft", ["books", "default", "wish-undo-toast-memos-draft"], '[data-testid="wish-memo-draft-keep-note"]'),
      () => oneLine(browser, "manage-keep-draft", ["books", "default", "wish-undo-toast-draft"], '[data-testid="wish-draft-keep-note"]'),
    ];
    // 토스트 — 실제 「되돌리기」 토스트를 띄워 두고 글만 바꿔 넣는다(1-6 확인 기준 · {title} 이 들어가는 글은 뺀다)
    jobs.push(async () => {
      const { context, page } = await open(browser, "books", "default", "wish-undo-toast-memos", "mobile-min");
      await page.locator(".seed-snackbar__message").first().waitFor();
      out.toasts.push({ id: "actual-wish-undo-memos", message: await page.evaluate(probe, ".seed-snackbar__message") });
      await shot(page, "toast-actual@mobile-min");
      const list = Object.entries(content.common)
        .filter(([k, v]) => /^toast\.wish/.test(k) && typeof v === "string" && !v.includes("{"))
        .map(([k, v]) => [k, v]);
      for (const [key, text] of list) {
        await page.evaluate((t) => (document.querySelector(".seed-snackbar__message").textContent = t), text);
        const [m] = await page.evaluate(probe, ".seed-snackbar__message");
        const action = await page.evaluate(() => {
          const msg = document.querySelector(".seed-snackbar__message").getBoundingClientRect();
          const el = document.querySelector(".seed-snackbar__action");
          if (!el) return null;
          const b = el.getBoundingClientRect();
          return { width: Math.round(b.width), height: Math.round(b.height), overlap: !(b.left >= msg.right - 0.5 || b.top >= msg.bottom - 0.5), inView: b.right <= innerWidth };
        });
        const actionLines = (await page.evaluate(probe, ".seed-snackbar__action"))[0]?.lines;
        const lh = parseFloat(m.lineHeight);
        // balance 를 끄면 어디서 끊기는지 함께 적는다
        const off = await page.addStyleTag({ content: ".seed-snackbar__message { text-wrap: wrap !important; }" });
        const [plain] = await page.evaluate(probe, ".seed-snackbar__message");
        await off.evaluate((e) => e.remove());
        out.toasts.push({ id: key, chars: text.length, lines: m.lines, heightRatio: r1(m.height / lh), rows: m.rows, rowsWithoutBalance: plain.rows, action: action && { ...action, lines: actionLines } });
        if (/rating-oneliner-keep-memo-draft$/.test(key)) await shot(page, "toast-longest@mobile-min");
      }
      await context.close();
    });
    // 0-18a — 확인 창 설명(balance 앞 · 뒤)
    const DESC = ".seed-content-dialog__description:not(.return-q__book)";
    for (const [id, where, vps] of [
      ["withdraw", ["settings", "default", "withdraw-dialog"], Object.keys(VPS)],
      ["delete", ["books", "default", "delete-confirm-memos"], Object.keys(VPS)],
      ["logout", ["settings", "memo-drafts", "logout-dialog"], Object.keys(VPS)],
      ["quote-leave", ["quote-pick", "selected", "quote-pick-leave-dialog"], Object.keys(VPS)],
    ])
      for (const vp of vps)
        jobs.push(async () => {
          const { context, page } = await open(browser, ...where, vp);
          out.balance.push({ id, vp, ...(await compare(page, DESC, [".seed-content-dialog__content", ".seed-content-dialog__footer button"])) });
          await shot(page, `${id}-dialog@${vp}`);
          await context.close();
        });
    // 저장 토스트 · 긴 제목
    for (const vp of Object.keys(VPS))
      jobs.push(async () => {
        const { context, page } = await open(browser, "memo-edit", "quote-quick-from-photo", "memo-quote-kept-toast-quick", vp);
        await page.locator(".seed-snackbar__message").first().waitFor();
        const actual = await compare(page, ".seed-snackbar__message", [".seed-snackbar__root", ".seed-snackbar__action"]);
        out.balance.push({ id: "save-toast-actual", vp, ...actual });
        await page.evaluate((title) => {
          const el = document.querySelector(".seed-snackbar__message");
          el.textContent = el.textContent.replace("밑줄 긋는 오후", title);
        }, LONG_TITLE);
        out.balance.push({ id: "save-toast-long-title", vp, ...(await compare(page, ".seed-snackbar__message", [".seed-snackbar__root", ".seed-snackbar__action"])) });
        await shot(page, `save-toast-long@${vp}`);
        await context.close();
      });
    // 반납 질문의 책 제목 — 긴 제목으로 바꿔 넣어도 한 줄 말줄임
    for (const vp of Object.keys(VPS))
      jobs.push(async () => {
        const { context, page } = await open(browser, "books", "default", "return-dialog", vp);
        await page.evaluate((title) => (document.querySelector(".return-q__book").textContent = title), LONG_TITLE);
        const [m] = await page.evaluate(probe, ".return-q__book");
        const ellipsis = await page.evaluate(() => { const e = document.querySelector(".return-q__book"); return e.scrollWidth > e.clientWidth; });
        out.bookTitle.push({ vp, height: m.height, lineHeight: m.lineHeight, whiteSpace: m.whiteSpace, textOverflow: m.textOverflow, textWrap: m.textWrap, overflowing: ellipsis });
        await shot(page, `return-title@${vp}`);
        await context.close();
      });
    const errors = [];
    let next = 0;
    await Promise.all(Array.from({ length: 3 }, async () => {
      while (next < jobs.length) {
        const i = next++;
        await jobs[i]().catch((e) => errors.push({ job: i, error: String(e).slice(0, 300) }));
      }
    }));
    out.errors = errors;
  } finally {
    await browser.close();
    await server.close();
  }
  fs.writeFileSync(path.join(OUT, "record-names-r2--fit.json"), JSON.stringify(out, null, 1));
  console.log("errors", JSON.stringify(out.errors));
  for (const l of out.lines) console.log("line", l.id, l.found.map((f) => `${f.lines}:${f.rows.join("/")}${f.clipped ? " CLIP" : ""}`).join(" | "));
  for (const t of out.toasts) console.log("toast", t.id, t.lines ?? t.message[0].lines, t.heightRatio ?? "", t.chars ?? "", JSON.stringify(t.rows ?? t.message[0].rows), t.action ? `a${t.action.width}x${t.action.height} L${t.action.lines} ov=${t.action.overlap}` : "");
  for (const t of out.toasts) if (t.rowsWithoutBalance && t.lines > 1) console.log("off", t.id, JSON.stringify(t.rowsWithoutBalance));
  for (const b of out.balance) console.log("bal", b.id, b.vp, "|", b.before.text.map((x) => x.rows.join("/")).join(";"), "=>", b.after.text.map((x) => `${x.rows.join("/")} [${x.textWrap}]`).join(";"), "| sameBoxes", JSON.stringify(b.before.boxes) === JSON.stringify(b.after.boxes), "w", b.before.text.map((x) => x.width), b.after.text.map((x) => x.width));
  for (const t of out.bookTitle) console.log("title", JSON.stringify(t));
})();
