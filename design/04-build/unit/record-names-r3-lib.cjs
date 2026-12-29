// record-names-r3 측정 공용 — 서버는 5853 에 떠 있어야 한다 · 판정 식은 앱 코드(toastPlacement)와 따로 쓴다
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const { chromium } = require("module").createRequire(path.join(root, "package.json"))("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const SIZES = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };
const T = (id) => `[data-testid="${id}"]`;
const WIN = '[data-testid="book-manage-sheet"]:not(.manage--panel)';

/** 화면 안에서: 토스트 상자 · 기대 기준선(lines 의 보이는 것 가운데 가장 위) · 면 가운데 · 덮은 조작 요소 */
const inspect = ({ lines, face, sel }) => {
  const vis = (e) => e.getClientRects().length && !e.closest("[inert], [data-leaving], .toast-ghost") && getComputedStyle(e).visibility !== "hidden";
  const toast = [...document.querySelectorAll(sel || ".seed-snackbar__root:not(.toast-ghost)")].filter((e) => e.getClientRects().length).pop();
  if (!toast) return { toast: null };
  const r = toast.getBoundingClientRect();
  const tops = [];
  for (const s of lines || [])
    for (const e of document.querySelectorAll(s)) {
      if (!vis(e)) continue;
      const b = e.getBoundingClientRect();
      if (e.matches(".app-nav") && (innerWidth >= 1024 || b.top > innerHeight - 8)) continue;
      if (b.top >= innerHeight) continue;
      tops.push(b.top);
    }
  const line = tops.length ? Math.min(...tops) : innerHeight;
  const f = face ? [...document.querySelectorAll(face)].filter(vis).pop() : null;
  let cx = innerWidth / 2;
  if (f) {
    const b = f.getBoundingClientRect();
    const cs = f.matches(".memo-flow__bar") ? getComputedStyle(f) : null;
    cx = cs ? (b.left + parseFloat(cs.paddingLeft) + b.right - parseFloat(cs.paddingRight)) / 2 : (b.left + b.right) / 2;
  }
  // 덮음 — 토스트를 잠깐 숨기고 겹친 자리의 맨 위가 그 조작 요소인지 본다(눈에 보이고 눌리던 것을 토스트가 가린 것)
  const covered = [];
  const prev = toast.style.visibility;
  toast.style.visibility = "hidden";
  for (const c of document.querySelectorAll('button, a[href], input, textarea, [role="button"], [role="tab"], [role="radio"]')) {
    if (toast.contains(c) || !vis(c)) continue;
    const b = c.getBoundingClientRect();
    const x0 = Math.max(b.left, r.left), x1 = Math.min(b.right, r.right), y0 = Math.max(b.top, r.top), y1 = Math.min(b.bottom, r.bottom);
    if (x1 - x0 < 2 || y1 - y0 < 2) continue;
    const top = document.elementFromPoint((x0 + x1) / 2, (y0 + y1) / 2);
    if (top && (c === top || c.contains(top))) covered.push({ what: c.getAttribute("data-testid") || (c.textContent || c.getAttribute("aria-label") || c.className).toString().trim().slice(0, 24), fixed: !!c.closest(".sticky-action, .app-nav, .seed-bottom-sheet__footer, .seed-content-dialog__footer, .memo-flow__bar, .qp-foot, .qframe__controls, .success-stage__actions, .login__actions"), w: Math.round(x1 - x0), h: Math.round(y1 - y0) });
  }
  toast.style.visibility = prev;
  return {
    toast: toast.getAttribute("data-testid"),
    box: [r.left, r.top, r.width, r.height].map(Math.round),
    gap: Math.round((line - r.bottom) * 10) / 10,
    center: Math.round(((r.left + r.right) / 2 - cx) * 10) / 10,
    out: r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5,
    covered,
  };
};

function kit(vp, name) {
  const [width, height] = SIZES[vp];
  const wide = width >= 768;
  const out = { viewport: vp, at: new Date().toISOString(), cases: {}, errors: [] };
  const press = (loc) => (wide ? loc.click({ timeout: 4000 }) : loc.tap({ timeout: 4000 })).then(() => "눌림", (e) => "안 눌림: " + e.message.split("\n").slice(0, 30).join(" ").slice(0, 900));
  const wait = (p, ms = 800) => p.waitForTimeout(ms);
  const first = (p, s) => p.locator(`${s}:visible`).first();
  /** 누르고 기다린다 — 안 눌리면 그 case 를 멈춘다 */
  const go = async (p, s, ms = 800) => {
    const r = await press(first(p, s));
    if (r !== "눌림") throw new Error(`${s} ${r}`);
    await wait(p, ms);
  };
  const shot = (p, n) => p.screenshot({ path: path.join(OUT, `record-names-r3--${n}@${vp}.png`) });
  async function ctx(browser, url, opts = {}) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: !wide, ...opts });
    const page = await context.newPage();
    page.on("pageerror", (e) => out.errors.push(url + " · " + e.message));
    page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && out.errors.push(url + " · " + m.text().slice(0, 300)));
    await page.goto(BASE + url);
    await page.waitForLoadState("networkidle");
    await wait(page, 700);
    return { context, page };
  }
  const run = async (n, fn) => {
    try {
      await fn();
    } catch (e) {
      out.errors.push(`${n} · ${e.message.split("\n").slice(0, 6).join(" ").slice(0, 500)}`);
    }
  };
  const save = () => {
    fs.writeFileSync(path.join(OUT, `record-names-r3--${name}@${vp}.json`), JSON.stringify(out, null, 1) + "\n");
    console.log(vp, name, "cases", Object.keys(out.cases).length, "errors", out.errors.length);
  };
  return { vp, width, height, wide, out, press, wait, first, go, shot, ctx, run, save, inspect };
}
module.exports = { kit, chromium, BASE, OUT, path, fs, root, T, WIN, SIZES, inspect };
