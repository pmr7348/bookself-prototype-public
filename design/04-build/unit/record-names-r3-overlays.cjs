// routes.json 의 토스트 겹침 화면 전부 — 자리 · 덮은 조작 · 화면 밖 (design-rules 0-20f · 원래 자리 퇴행 확인)
// node design/04-build/unit/record-names-r3-overlays.cjs <크기>
const { kit, chromium, fs, path, root, T } = require("./record-names-r3-lib.cjs");
const vp = process.argv[2] || "mobile";
const k = kit(vp, "overlays");
const routes = JSON.parse(fs.readFileSync(path.join(root, "design/04-build/routes.json"), "utf8")).routes;
const list = [];
for (const r of routes) {
  const sizes = [].concat(r.viewport || "mobile");
  for (const o of r.overlays || []) if (/toast/.test(o.id + JSON.stringify(o.open.waitFor))) list.push({ r, o, sizes });
}
const LINES = [".app-nav", ".sticky-action", ".login__actions", ".success-stage__actions", ".manage-win .seed-bottom-sheet__footer", ".seed-content-dialog__content .seed-content-dialog__footer", ".qframe__controls", ".qp-foot", ".qblock__foot"];
const only = process.argv[3];
(async () => {
  const b = await chromium.launch();
  let i = 0;
  const worker = async () => {
    while (i < list.length) {
      const { r, o } = list[i++];
      const key = `${r.screen}.${r.state}.${o.id}`;
      if (only && !key.includes(only)) continue;
      let c;
      try {
        c = await k.ctx(b, r.url);
        const p = c.page;
        for (const s of o.open.steps) {
          if (s.click) await p.locator(`${T(s.click)}:visible`).first().click({ timeout: 4000 });
          else if (s.fill) await p.locator(`${T(s.fill)}:visible`).first().fill(s.value, { timeout: 4000 });
          await p.waitForTimeout(500);
        }
        await p.waitForTimeout(700);
        k.out.cases[key] = await p.evaluate(k.inspect, { lines: LINES });
        await k.shot(p, `ov-${r.screen}-${r.state}-${o.id}`);
      } catch (e) {
        k.out.cases[key] = { fail: e.message.split("\n")[0].slice(0, 200) };
      }
      await c?.context.close();
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  await b.close();
  k.save();
  for (const [n, v] of Object.entries(k.out.cases))
    if (v.fail || !v.toast || v.out || Math.abs(v.gap - 8) > 1 || Math.abs(v.center) > 1 || v.covered?.length) console.log(n, JSON.stringify(v));
  console.log(k.out.errors.slice(0, 5));
})();
