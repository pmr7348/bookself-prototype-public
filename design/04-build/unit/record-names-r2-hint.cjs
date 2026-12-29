// record-names-r2 · rv-273 (design-rules 0-18b) — 검색 첫 안내 줄이 한 번만 그려지는지 브라우저에서 확인한다.
// node design/04-build/unit/record-names-r2-hint.cjs  (모의 모드는 5853, 실제 모드는 5873 에 개발 서버를 스스로 띄우고 끝나면 끈다)
//   → design/04-build/evidence/record-names-r2--search-hint.json
// 모의 모드: 페이지의 fetch 를 감싸 /api/books 를 늦추거나 500 으로 막는다. 실제 모드: Supabase 주소로 가는 요청을 전부 가로채 가짜 답을 준다(운영 DB 에는 아무것도 가지 않는다).
const { createRequire } = require("module");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const root = path.resolve(__dirname, "../../..");
const req = createRequire(path.join(root, "package.json"));
const { chromium } = req("playwright");
const content = JSON.parse(fs.readFileSync(path.join(root, "design/03-rules/content.json"), "utf8"));
const FIRST = content.screens.search["default-first"]["search-hint-first"];
const BASIC = content.screens.search.default["search-hint"];
const envText = fs.readFileSync(path.join(root, ".env.local"), "utf8");
const SB_URL = /^VITE_SUPABASE_URL=(.*)$/m.exec(envText)[1].trim().replace(/^["']|["']$/g, "");
const SB_HOST = new URL(SB_URL).host;
const SB_REF = new URL(SB_URL).hostname.split(".")[0];

/** 안내 설명 줄의 「보이는 상태」가 바뀔 때마다 적는다 */
function recorder() {
  window.__log = [];
  let last = "";
  const look = () => {
    const box = document.querySelector('[data-testid="search-start"]');
    const p = box && box.querySelectorAll(":scope > p")[1];
    const now = !box ? "no-guide" : getComputedStyle(p).visibility === "hidden" ? "blank" : p.textContent;
    if (now !== last) window.__log.push({ t: Math.round(performance.now()), v: (last = now) });
  };
  new MutationObserver(look).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
}
function mockFetch(ctl) {
  window.__ctl = ctl;
  window.__calls = [];
  const real = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input.url;
    if (new URL(url, location.origin).pathname !== "/api/books" || (init?.method ?? "GET") !== "GET") return real(input, init);
    const { delay = 0, fail = false } = window.__ctl;
    const at = performance.now();
    const res = fail ? new Response(null, { status: 500 }) : await real(input, init);
    if (delay) await new Promise((r) => setTimeout(r, delay));
    window.__calls.push({ askedAt: Math.round(at), answeredAt: Math.round(performance.now()), status: res.status });
    return res;
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = (page) =>
  page.evaluate(() => {
    const box = document.querySelector('[data-testid="search-start"]');
    if (!box) return null;
    const ps = box.querySelectorAll(":scope > p");
    const p = ps[1];
    const r = (e) => {
      const b = e.getBoundingClientRect();
      return { top: Math.round(b.top * 10) / 10, height: Math.round(b.height * 10) / 10 };
    };
    const cs = getComputedStyle(p);
    return { visibility: cs.visibility, animation: `${cs.animationName} ${cs.animationDuration} ${cs.animationTimingFunction}`, title: r(ps[0]), hint: r(p), button: r(box.querySelector('[data-testid="go-register-isbn"]')) };
  });
const spoken = (page) => page.locator('[data-testid="search-start"]').ariaSnapshot();
const log = async (page) => (await page.evaluate(() => window.__log)).filter((x) => x.v !== "no-guide").map((x) => x.v);
const clearLog = (page) => page.evaluate(() => (window.__log.length = 0));
const guide = (page) => page.waitForSelector('[data-testid="search-start"]');
const nav = (page, id) => page.locator('[data-testid="app-nav"] button, [data-testid="app-nav"] a').nth(["books", "search", "register", "history", "my"].indexOf(id)).click();
const results = [];
const check = (id, ok, detail) => results.push({ id, ok: !!ok, ...detail });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function mockCases(browser, base) {
  const open = async (url, ctl = {}) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(mockFetch, ctl);
    await page.addInitScript(recorder);
    await page.goto(base + url);
    return { context, page, errors };
  };
  // 1) 응답이 빠르다
  for (const [name, url, want] of [["no-history", "/search?state=default-first", FIRST], ["has-history", "/search?state=default", BASIC]]) {
    const { context, page } = await open(url);
    await guide(page);
    await sleep(1800);
    const seen = await log(page);
    check(`mock/1-fast/${name}`, same(seen, ["blank", want]) || same(seen, [want]), { seen, end: await state(page) });
    await context.close();
  }
  // 2) 1.2초를 넘긴다 — 기본 설명, 뒤늦은 답은 바꾸지 않고 기억만
  {
    const { context, page } = await open("/search?state=default-first", { delay: 2600 });
    await guide(page);
    await sleep(500);
    const waiting = await state(page);
    const waitingSpoken = await spoken(page);
    await sleep(2900);
    const seen = await log(page);
    const times = await page.evaluate(() => ({ log: window.__log, calls: window.__calls }));
    const end = await state(page);
    const gap = times.log.find((x) => x.v === BASIC).t - times.log.find((x) => x.v === "blank").t;
    check("mock/2-slow/default-after-1200ms", same(seen, ["blank", BASIC]) && gap >= 1100 && gap < 1600, { seen, waitedMs: gap, calls: times.calls });
    check("mock/2-slow/blank-not-spoken-and-no-move", waiting.visibility === "hidden" && !waitingSpoken.includes(BASIC) && same(waiting.title, end.title) && same(waiting.button, end.button) && same(waiting.hint, end.hint), { waiting, end, waitingSpoken });
    // 다시 그릴 때: 다른 화면에 갔다 오면 기억한 값으로 처음부터
    await page.evaluate(() => (window.__ctl = { delay: 5000 }));
    await nav(page, "my");
    await page.waitForSelector('[data-testid="search-start"]', { state: "detached" });
    await clearLog(page);
    await nav(page, "search");
    await guide(page);
    await sleep(400);
    const again = await log(page);
    check("mock/2-slow/remembered-for-next", same(again, [FIRST]), { seen: again });
    await context.close();
  }
  // 3) 실패 — 기본 설명
  {
    const { context, page } = await open("/search?state=default-first", { fail: true });
    await guide(page);
    await sleep(1800);
    const seen = await log(page);
    const calls = await page.evaluate(() => window.__calls);
    check("mock/3-fail", same(seen, ["blank", BASIC]) || same(seen, [BASIC]), { seen, calls });
    await context.close();
  }
  // 4) 이미 안다 — 서재 화면이 알려 준 값
  for (const [name, url, go, want] of [
    ["no-history", "/books?state=first-scan", (p) => p.click('[data-testid="start-title-register"]'), FIRST],
    ["has-history", "/books?state=default", (p) => nav(p, "search"), BASIC],
  ]) {
    const { context, page } = await open(url);
    await page.waitForSelector('[data-testid="app-nav"]');
    await sleep(1200);
    await page.evaluate(() => (window.__ctl = { delay: 5000 }));
    await go(page);
    await guide(page);
    await sleep(1800);
    const seen = await log(page);
    check(`mock/4-known/${name}`, same(seen, [want]), { seen });
    await context.close();
  }
  // 5) 로그아웃 뒤 다른 계정 — 이력 없던 계정의 값이 남지 않는다
  {
    const { context, page } = await open("/books?state=first-scan");
    await page.waitForSelector('[data-testid="start-title-register"]');
    await nav(page, "my");
    await page.click('[data-testid="go-settings"]');
    await page.click('[data-testid="logout-button"]');
    // 쓰던 글이 있으면 확인 창이 한 번 뜬다
    const confirm = page.locator('[data-testid="logout-confirm"]');
    await confirm.or(page.locator(".kakao-btn")).first().waitFor();
    if (await confirm.isVisible()) await confirm.click();
    await page.locator(".kakao-btn").click();
    await page.click('[data-testid="terms-all"]');
    // 새 계정의 서재 응답은 늦게 온다 — 서재 화면이 값을 알려 주기 전에 검색으로 간다
    await page.evaluate(() => (window.__ctl = { delay: 6000 }));
    await page.click('[data-testid="agree-and-signup"]');
    await page.waitForSelector('[data-testid="app-nav"]');
    await clearLog(page);
    await nav(page, "search");
    await guide(page);
    await sleep(1800);
    const seen = await log(page);
    check("mock/5-logout-other-account", same(seen, ["blank", BASIC]), { seen, note: `이전 계정 값이 남았다면 처음부터 「${FIRST}」` });
    await context.close();
  }
}

const user = (id) => ({ id, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" });
const session = (id) => {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: id, exp, role: "authenticated" })}.x`, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: exp, user: user(id) };
};

async function realCases(browser, base) {
  const open = async (url, ctl) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: "block" });
    const page = await context.newPage();
    const seenRequests = [];
    await context.route(/^https?:\/\/(?!localhost)/, async (route) => {
      const u = new URL(route.request().url());
      const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "content-range" };
      if (u.host !== SB_HOST) return route.abort();
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      seenRequests.push(`${route.request().method()} ${u.pathname}`);
      const reply = (body, extra = {}) => route.fulfill({ status: 200, contentType: "application/json", headers: { ...cors, ...extra }, body: JSON.stringify(body) });
      if (u.pathname.endsWith("/user_book_events")) {
        const { delay = 0, fail = false, count = 0 } = ctl;
        if (delay) await sleep(delay);
        if (fail) return route.fulfill({ status: 500, headers: cors, body: "" });
        return reply([], { "content-range": `*/${count}` });
      }
      if (u.pathname.endsWith("/profiles")) {
        const row = { nickname: "test", avatar_url: null, provider: "kakao", terms_agreed_at: "2026-01-01T00:00:00Z", last_view: null };
        return reply((route.request().headers().accept ?? "").includes("object") ? row : [row]);
      }
      if (u.pathname.includes("/auth/")) return route.fulfill({ status: 204, headers: cors });
      return reply([]);
    });
    await page.addInitScript(
      ([key, value]) => {
        if (sessionStorage.getItem("seeded")) return;
        sessionStorage.setItem("seeded", "1");
        localStorage.setItem(key, value);
      },
      [`sb-${SB_REF}-auth-token`, JSON.stringify(session("00000000-0000-4000-8000-000000000001"))],
    );
    await page.addInitScript(recorder);
    await page.goto(base + url);
    return { context, page, seenRequests };
  };
  for (const [id, ctl, want] of [
    ["real/1-fast/no-history", { count: 0 }, [FIRST]],
    ["real/1-fast/has-history", { count: 3 }, [BASIC]],
    ["real/2-slow", { count: 0, delay: 2600 }, [BASIC]],
    ["real/3-fail", { fail: true }, [BASIC]],
  ]) {
    const c = { ...ctl };
    const { context, page, seenRequests } = await open("/search", c);
    await guide(page);
    await sleep(3600);
    const seen = await log(page);
    check(id, same(seen, ["blank", ...want]) || (id.startsWith("real/1") && same(seen, want)), { seen, asked: seenRequests.filter((x) => x.includes("user_book_events")).length });
    if (id === "real/2-slow") {
      Object.assign(c, { delay: 5000 });
      await nav(page, "my");
      await page.waitForSelector('[data-testid="search-start"]', { state: "detached" });
      await clearLog(page);
      await nav(page, "search");
      await guide(page);
      await sleep(400);
      const again = await log(page);
      check("real/4-known", same(again, [FIRST]), { seen: again });
    }
    await context.close();
  }
  {
    const c = { count: 0 };
    const { context, page, seenRequests } = await open("/search", c);
    await guide(page);
    await sleep(800);
    const before = await log(page);
    await nav(page, "my");
    await page.click('[data-testid="go-settings"]');
    await page.click('[data-testid="logout-button"]');
    await page.locator(".kakao-btn").waitFor();
    Object.assign(c, { count: 0, delay: 2600 });
    // 같은 탭에서 다른 계정의 세션이 생긴 뒤 앱 안 이동으로 검색에 간다
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [`sb-${SB_REF}-auth-token`, JSON.stringify(session("00000000-0000-4000-8000-000000000002"))]);
    await clearLog(page);
    await page.evaluate(() => {
      history.pushState({ app: true }, "", "/search");
      dispatchEvent(new PopStateEvent("popstate"));
    });
    await guide(page);
    await sleep(1800);
    const seen = await log(page);
    check("real/5-logout-other-account", before.at(-1) === FIRST && same(seen, ["blank", BASIC]), { before, seen, signedOut: seenRequests.some((x) => x.includes("/auth/v1/logout")) });
    await context.close();
  }
}

(async () => {
  process.chdir(root);
  const vite = await import(pathToFileURL(req.resolve("vite")).href);
  const serve = async (mode, port) => {
    const server = await vite.createServer({ root, mode, server: { port, strictPort: true }, logLevel: "error" });
    await server.listen();
    return server;
  };
  const browser = await chromium.launch();
  try {
    for (const [mode, port, run] of [["development", 5853, mockCases], ["supabase", 5873, realCases]]) {
      const server = await serve(mode, port);
      try {
        // 첫 열기의 의존성 묶기 · 새로고침을 먼저 끝낸다
        const warm = await browser.newPage();
        await warm.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
        await warm.goto(`http://localhost:${port}/search?state=default`);
        await sleep(3000);
        await warm.close();
        await run(browser, `http://localhost:${port}`);
      } catch (e) {
        check(`${mode}/script-error`, false, { error: String(e).slice(0, 600) });
      } finally {
        await server.close();
      }
    }
  } finally {
    await browser.close();
  }
  const out = path.join(root, "design/04-build/evidence/record-names-r2--search-hint.json");
  fs.writeFileSync(out, JSON.stringify({ first: FIRST, basic: BASIC, results }, null, 2));
  for (const r of results) console.log(r.ok ? "ok  " : "FAIL", r.id, JSON.stringify(r.seen ?? r.error ?? ""), r.waitedMs ?? "");
  process.exit(results.every((r) => r.ok) ? 0 : 1);
})();
