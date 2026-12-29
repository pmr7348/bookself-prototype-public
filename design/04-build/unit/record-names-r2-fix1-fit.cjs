// record-names-r2 수정 1 (rv-282 ~ rv-285 · design-rules 0-2a · 0-18a · 1-14 C-1 · C-2)
//   ① 확인 창 · 토스트의 줄 나눔(네 크기): 「·」로 시작/끝나는 줄 · 토스트 줄 수 · 행동 버튼과 겹침 — 겹침 화면 전부 + 정해진 토스트 문구 전부(글을 바꿔 넣음)
//   ② 읽기 전 책 묶음(문장 포함) 머리의 「지난 기록」과 제목 · 날짜 겹침   ③ 처리방침 4항 · 부칙 — 문장 기능 켜짐(모의) · 꺼짐(실제 모드 · 외부 요청 차단)
// node design/04-build/unit/record-names-r2-fix1-fit.cjs  (5853 · 5873 에 개발 서버를 스스로 띄우고 끝나면 닫는다)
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `record-names-r2-fix1--${name}.png`) });
const LONG_TITLE = "아주 오래전에 우리가 함께 읽었던 그 여름의 바닷가 마을 도서관에서 빌린 두꺼운 소설책 이야기";

/** 요소마다 실제 줄 나눔 */
function probe(sel) {
  return [...document.querySelectorAll(sel)]
    .filter((e) => e.getClientRects().length)
    .map((el) => {
      const rows = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode())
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
      const lines = rows.map((x) => x.text.trim()).filter(Boolean);
      return { cls: el.className.toString().split(" ").find((c) => /description|message|__/.test(c)) ?? el.tagName, rows: lines, dot: lines.filter((t) => t.startsWith("·") || t.endsWith("·")).length, clipped: el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 };
    });
}
const action = () => {
  const msg = document.querySelector(".seed-snackbar__message").getBoundingClientRect();
  return [...document.querySelectorAll(".seed-snackbar__root button")]
    .filter((e) => e.getClientRects().length)
    .map((el) => {
      const b = el.getBoundingClientRect();
      return { w: Math.round(b.width), overlap: !(b.left >= msg.right - 0.5 || b.top >= msg.bottom - 0.5 || b.right <= msg.left + 0.5 || b.bottom <= msg.top + 0.5), inView: b.right <= innerWidth + 0.5 };
    });
};
const DIALOG = ".seed-content-dialog__description, .delete-q__memo, .return-q__memo, .logout-q__note, .return-q__choice p, .return-q__choice span:not(:has(*))";

async function open(browser, screen, state, overlay, vp) {
  const route = routes.find((r) => r.screen === screen && r.state === state);
  const context = await browser.newContext({ viewport: { width: VPS[vp][0], height: VPS[vp][1] } });
  const page = await context.newPage();
  await page.goto(BASE + route.url);
  await page.waitForLoadState("networkidle");
  await sleep(screen === "quote-pick" ? 2500 : 600);
  // 「사진 고르기」가 파일 선택 창을 열면 1px 모의 이미지로 채운다(capture 와 같은 방법)
  page.on("filechooser", (fc) => fc.setFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64") }));
  if (overlay) {
    const o = route.overlays.find((x) => x.id === overlay);
    for (const s of o.open.steps) {
      if (s.click) await page.locator(`[data-testid="${s.click}"]:visible`).first().click();
      else await page.locator(`[data-testid="${s.fill}"]:visible`).first().fill(s.value ?? "직접 쓴 글");
      await sleep(250);
    }
    await page.locator(`[data-testid="${o.open.waitFor}"]`).first().waitFor();
    await sleep(350);
  }
  return { context, page };
}

const out = { overlays: [], toastStrings: [], past: [], legal: [], errors: [], retried: [] };

/** 정해진 토스트 문구 전부 — 키에 toast 가 있는 글(행동 이름 · 읽어 주는 이름 제외) */
function toastStrings() {
  const list = [];
  const seen = new Set();
  const walk = (o, p) => {
    for (const [k, v] of Object.entries(o)) {
      const q = p ? `${p}.${k}` : k;
      if (v && typeof v === "object") walk(v, q);
      else if (typeof v === "string" && /toast/.test(q) && !/(action|aria|view|button|label|undo-button)/.test(k) && !q.startsWith("notes") && v.length >= 6 && !seen.has(v)) {
        seen.add(v);
        const text = v.replace("{status}", "없지만 읽음").replace("{title}", "밑줄 긋는 오후").replace(/\{[a-z]+\}/gi, "12");
        list.push({ key: q, text, hasTitle: v.includes("{title}"), moved: /moved-out/.test(q) });
      }
    }
  };
  walk(content, "");
  return list;
}

async function pool(jobs, n) {
  let next = 0;
  const failed = [];
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < jobs.length) {
        const [name, job] = jobs[next++];
        await job().catch(() => failed.push([name, job]));
      }
    }),
  );
  // 6개를 나란히 열 때 시간 초과가 난 것은 하나씩 한 번 더 연다
  for (const [name, job] of failed) {
    out.retried.push(name);
    await job().catch((e) => out.errors.push({ name, error: String(e).slice(0, 300) }));
  }
}

(async () => {
  const started = Date.now();
  process.chdir(root);
  const vite = await import(pathToFileURL(req.resolve("vite")).href);
  const serve = async (mode, port) => {
    const s = await vite.createServer({ root, mode, server: { port, strictPort: true }, logLevel: "error" });
    await s.listen();
    return s;
  };
  const browser = await chromium.launch();
  try {
    let server = await serve("development", 5853);
    try {
      const warm = await browser.newPage();
      await warm.goto(`${BASE}/books?state=default`);
      await sleep(3000);
      await warm.close();
      const jobs = [];
      for (const r of routes)
        for (const o of r.overlays ?? [])
          if (/toast|dialog|delete-confirm/.test(o.id))
            for (const vp of Object.keys(VPS))
              jobs.push([
                `${r.screen}.${r.state}.${o.id}@${vp}`,
                async () => {
                  const { context, page } = await open(browser, r.screen, r.state, o.id, vp);
                  const toast = /toast/.test(o.id) && (await page.locator(".seed-snackbar__message:visible").count()) > 0;
                  const found = await page.evaluate(probe, toast ? ".seed-snackbar__message" : DIALOG);
                  out.overlays.push({ at: `${r.screen}.${r.state}.${o.id}`, vp, kind: toast ? "toast" : "dialog", found, action: toast ? await page.evaluate(action) : null });
                  if (/history\.date-selected|register\.default\.register-toast|search\.results\.wish|withdraw-dialog|already-registered/.test(`${r.screen}.${r.state}.${o.id}`)) await shot(page, `${r.screen}-${o.id}@${vp}`);
                  await context.close();
                },
              ]);
      const strings = toastStrings();
      for (const vp of Object.keys(VPS))
        for (const moved of [false, true])
          jobs.push([
            `strings-${moved}@${vp}`,
            async () => {
              const { context, page } = await open(browser, "books", "default", moved ? "moved-out-toast" : "wish-undo-toast-memos", vp);
              await page.locator(".seed-snackbar__message").first().waitFor();
              for (const s of strings.filter((x) => x.moved === moved)) {
                await page.evaluate((t) => (document.querySelector(".seed-snackbar__message").textContent = t), s.text);
                const [m] = await page.evaluate(probe, ".seed-snackbar__message");
                out.toastStrings.push({ key: s.key, vp, hasTitle: s.hasTitle, rows: m.rows, dot: m.dot, action: await page.evaluate(action) });
              }
              await context.close();
            },
          ]);
      // 읽기 전 책 묶음에 문장이 있을 때 — 모의 데이터를 화면 안에서 바꾸고 보기를 다시 연다
      for (const vp of Object.keys(VPS))
        jobs.push([
          `past@${vp}`,
          async () => {
            const { context, page } = await open(browser, "history", "memos", null, vp);
            await page.evaluate(async () => {
              const db = await import("/src/mocks/data/db.ts");
              db.resetDb({ historyView: "memos", memos: [...db.feedMemos(), ...db.quoteMemos().filter((m) => m.bookId === db.MEMO_BOOK.past)] });
            });
            await page.locator('[data-testid="history-view-records"]:visible').first().click();
            await sleep(600);
            await page.locator('[data-testid="history-view-memos"]:visible').first().click();
            await page.waitForLoadState("networkidle");
            await sleep(900);
            const measure = () =>
              page.evaluate(() => {
                const mark = [...document.querySelectorAll('[data-testid="memo-feed-past-mark"]')].find((m) => m.closest('[data-testid^="memo-feed-group"]')?.textContent.includes("서점 한구석"));
                if (!mark) return null;
                const head = mark.closest(".mfg__head-line");
                head.scrollIntoView({ block: "center" });
                const box = (sel) => head.querySelector(sel).getBoundingClientRect();
                const t = box(".mfg__title");
                const b = mark.getBoundingClientRect();
                const d = box(".mfg__date");
                const hit = (a, c) => a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5;
                const r = (x) => [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)];
                return { mark: mark.textContent, title: r(t), badge: r(b), date: r(d), headWidth: Math.round(head.getBoundingClientRect().width), titleBadge: hit(t, b), badgeDate: hit(b, d), titleDate: hit(t, d) };
              });
            const actual = await measure();
            await shot(page, `past-group@${vp}`);
            await page.evaluate((title) => {
              const mark = [...document.querySelectorAll('[data-testid="memo-feed-past-mark"]')].find((m) => m.closest('[data-testid^="memo-feed-group"]')?.textContent.includes("서점 한구석"));
              mark.closest(".mfg__head-line").querySelector(".mfg__title").textContent = title;
            }, LONG_TITLE);
            out.past.push({ vp, actual, longTitle: await measure() });
            await shot(page, `past-group-long@${vp}`);
            await context.close();
          },
        ]);
      await pool(jobs, 6);
    } finally {
      await server.close();
    }
    // 처리방침 — 켜짐(모의) · 꺼짐(supabase 모드 · VITE_QUOTE_ENABLED 없음 · 바깥 요청 모두 차단)
    for (const [mode, port, on] of [["development", 5853, true], ["supabase", 5873, false]]) {
      server = await serve(mode, port);
      try {
        for (const vp of ["mobile-min", "tablet-landscape"]) {
          const context = await browser.newContext({ viewport: { width: VPS[vp][0], height: VPS[vp][1] }, serviceWorkers: on ? "allow" : "block" });
          await context.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
          const page = await context.newPage();
          await page.goto(`http://localhost:${port}/legal?tab=privacy`, { timeout: 120000, waitUntil: "domcontentloaded" });
          await page.locator('[data-testid="legal-article"]').waitFor({ timeout: 120000 });
          await sleep(500);
          const p4 = await page.locator("#privacy-4 p").first().textContent();
          const p7 = await page.locator("#privacy-7 p").first().textContent();
          const d = content.screens.legal.default;
          await page.locator("#privacy-4").scrollIntoViewIfNeeded();
          await shot(page, `privacy-${on ? "on" : "off"}@${vp}`);
          out.legal.push({ quote: on ? "on" : "off", vp, p4Key: p4 === d["privacy-4-body-with-quote"] ? "privacy-4-body-with-quote" : p4 === d["privacy-4-body"] ? "privacy-4-body" : "?", p4, p7Key: p7 === d["privacy-7-body-with-first"] ? "privacy-7-body-with-first" : "?", p7, quoteBody5: await page.locator('[data-testid="privacy-5-quote-body"]').count() });
          await context.close();
        }
      } finally {
        await server.close();
      }
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(OUT, "record-names-r2-fix1--fit.json"), JSON.stringify(out, null, 1));
  console.log(`${((Date.now() - started) / 1000).toFixed(0)}s errors`, JSON.stringify(out.errors), "retried", JSON.stringify(out.retried));
  const t = out.overlays.filter((x) => x.kind === "toast");
  const d = out.overlays.filter((x) => x.kind === "dialog");
  console.log("overlay toasts", t.length, "dialogs", d.length, "strings", out.toastStrings.length, "distinct", new Set(out.toastStrings.map((s) => s.key)).size);
  console.log("dot lines:", [...out.overlays.flatMap((x) => x.found.filter((f) => f.dot).map((f) => `${x.at}@${x.vp} ${f.cls} ${f.rows.join(" / ")}`)), ...out.toastStrings.filter((s) => s.dot).map((s) => `${s.key}@${s.vp} ${s.rows.join(" / ")}`)]);
  console.log("toast >2 lines:", [...t.filter((x) => x.found.some((f) => f.rows.length > 2)).map((x) => `${x.at}@${x.vp} ${x.found[0].rows.join(" / ")}`), ...out.toastStrings.filter((s) => s.rows.length > 2).map((s) => `${s.key}@${s.vp} ${s.rows.join(" / ")}`)]);
  console.log("overlap/out:", [...t, ...out.toastStrings].filter((x) => x.action?.some((a) => a.overlap || !a.inView)).map((x) => `${x.at ?? x.key}@${x.vp}`));
  console.log("empty:", out.overlays.filter((x) => !x.found.length).map((x) => `${x.at}@${x.vp}`), "clipped:", out.overlays.filter((x) => x.found.some((f) => f.clipped)).map((x) => `${x.at}@${x.vp}`));
  for (const x of d.filter((v) => v.vp === "mobile-min" || v.at.includes("withdraw"))) console.log("dlg", x.at, x.vp, x.found.map((f) => f.rows.join(" / ")).join(" | "));
  for (const x of t.filter((v) => v.vp === "mobile-min" && /history|register|search/.test(v.at))) console.log("tst", x.at, x.found[0]?.rows.join(" / "));
  for (const s of out.toastStrings.filter((v) => v.vp === "mobile-min" && v.rows.join("").includes("·"))) console.log("str", s.key, s.rows.join(" / "));
  for (const p of out.past) console.log("past", JSON.stringify(p));
  for (const l of out.legal) console.log("legal", l.quote, l.vp, l.p4Key, l.p7Key, l.quoteBody5, l.p7);
})();
