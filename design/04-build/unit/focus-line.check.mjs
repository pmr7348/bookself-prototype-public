// 입력 칸 포커스 선 확인 (design-rules 0-5 · 앱 전체 한 값) — 칸을 눌러 포커스를 준 뒤 SEED 입력 상자의 포커스 선(::after)과 기본 선을 읽는다.
// measure 는 테두리(의사 요소)를 읽지 못해 이 확인으로 대신한다. 프로젝트 루트에서: node design/04-build/unit/focus-line.check.mjs (파이프 없이)
// 결과: design/04-build/unit/focus-line.result.json — 기대: 포커스 두께 1px · 색 = --seed-color-stroke-neutral-solid · 기본 선 1px = --seed-color-stroke-neutral-weak
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const H = "C:/Users/user/Downloads/하네스구축 실험/my-design-harness/scripts";
const { ensureServer, loadPlaywright, stopServer, newMotionContext, motionOptions } = await import(pathToFileURL(`${H}/lib/browser.mjs`).href);
const { readStack } = await import(pathToFileURL(`${H}/lib/stack.mjs`).href);
const { readIdentity } = await import(pathToFileURL(`${H}/lib/dev-port.mjs`).href);

const cfg = JSON.parse(readFileSync("design/config.json", "utf8"));
const stack = readStack();
const ident = readIdentity(stack.stack);
const baseUrl = `http://localhost:${cfg.devPort}`;
const server = await ensureServer(baseUrl, ident.projectId, stack.stack, "/");
if (server.error) {
  console.error(server.error);
  process.exit(1);
}
const pw = await loadPlaywright();
const browser = await pw.chromium.launch();

const targets = [
  { name: "메모 본문 칸", url: "/memo-edit?state=default", testid: "memo-input" },
  { name: "메모 챕터 칸", url: "/memo-edit?state=default", testid: "memo-chapter-input" },
  { name: "메모 쪽수 칸", url: "/memo-edit?state=default", testid: "memo-page-input" },
  { name: "검색 칸", url: "/search?state=default", testid: "search-input" },
  { name: "의견 남기기 칸", url: "/feedback?state=default", testid: "feedback-field" },
  { name: "등록 ISBN 직접 입력 칸", url: "/register?state=not-found", testid: "isbn-input" },
];
const rows = [];
try {
  for (const t of targets) {
    const context = await newMotionContext(browser, { viewport: cfg.viewports.mobile, deviceScaleFactor: 2 }, motionOptions(stack.stack, { screen: "x", state: "y" }));
    const page = await context.newPage();
    await page.goto(baseUrl + t.url, { waitUntil: "load" });
    await page.waitForTimeout(1000);
    const sel = `[data-testid="${t.testid}"]`;
    await page.waitForSelector(sel, { timeout: 8000 });
    // 포커스를 다른 곳에 둔 모습(기본 선)과 눌러 포커스를 준 모습(포커스 선)을 각각 읽는다
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.waitForTimeout(400);
    const read = (s) =>
      page.evaluate((q) => {
        const el = document.querySelector(q);
        const root = el.closest(".seed-text-input__root");
        const a = getComputedStyle(root, "::after");
        const probe = document.createElement("i");
        probe.style.color = "var(--seed-color-stroke-neutral-solid)";
        document.body.appendChild(probe);
        const solid = getComputedStyle(probe).color;
        probe.style.color = "var(--seed-color-stroke-neutral-weak)";
        const weak = getComputedStyle(probe).color;
        probe.remove();
        return { focus: root.matches(":focus-within"), afterWidth: a.borderTopWidth, afterColor: a.borderTopColor, insetShadow: getComputedStyle(root).boxShadow, tokenSolid: solid, tokenWeak: weak };
      }, s);
    const idle = await read(sel);
    await page.click(sel);
    await page.waitForTimeout(500);
    const focused = await read(sel);
    rows.push({
      field: t.name,
      url: t.url,
      idle: { ...idle, rule: idle.insetShadow.includes(idle.tokenWeak) ? "기본 1px = stroke-neutral-weak" : "확인 필요" },
      focused: { ...focused, ok: focused.focus && focused.afterWidth === "1px" && focused.afterColor === focused.tokenSolid },
    });
    await context.close();
  }
} finally {
  await browser.close();
  stopServer(server?.proc, server?.stack);
}
const verdict = rows.every((r) => r.focused.ok) ? "PASS" : "FAIL";
writeFileSync("design/04-build/unit/focus-line.result.json", JSON.stringify({ verdict, ranAt: new Date().toISOString(), rows }, null, 2) + "\n");
console.log(verdict, rows.map((r) => `${r.field}: ${r.focused.afterWidth} ${r.focused.afterColor} ${r.focused.ok ? "ok" : "NO"}`).join(" | "));
process.exit(verdict === "PASS" ? 0 : 1);
