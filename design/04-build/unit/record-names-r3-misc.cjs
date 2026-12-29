// 창 크기 변화 · 움직임 줄이기 · 가만히 있을 때 다시 재는 횟수 · 확인 창 중 토스트 누름(참고) · 처음 뜰 때 제자리
const { kit, chromium, T, WIN } = require("./record-names-r3-lib.cjs");
const k = kit("mobile", "misc");
const { go, wait, first, press } = k;
const BAR = ".seed-snackbar__root:not(.toast-ghost)";
(async () => {
  const b = await chromium.launch();
  await k.run("resize+idle", async () => {
    const c = await k.ctx(b, "/books");
    const p = c.page;
    await p.evaluate((sel) => {
      window.__ys = [];
      const tick = () => {
        const t = document.querySelector(sel);
        if (t && window.__ys.length < 12) window.__ys.push(Math.round(t.getBoundingClientRect().top));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, BAR);
    await go(p, T("book-card-first"));
    await go(p, T("status-wish"));
    await go(p, `${WIN} .seed-bottom-sheet__footer button`, 1200);
    const first12 = await p.evaluate(() => window.__ys);
    const idle = await p.evaluate(
      () =>
        new Promise((res) => {
          const raw = window.requestAnimationFrame;
          let n = 0;
          window.requestAnimationFrame = (f) => (n++, raw(f));
          setTimeout(() => ((window.requestAnimationFrame = raw), res(n)), 1500);
        }),
    );
    const before = await p.evaluate(k.inspect, { lines: [".app-nav"], face: ".shell__main" });
    await p.setViewportSize({ width: 1024, height: 768 });
    await wait(p, 900);
    const after = await p.evaluate(k.inspect, { lines: [".sticky-action"], face: ".books[data-panel] > .books__col" });
    k.out.cases.resize = { before, after, pass: before.gap === 8 && Math.abs(after.gap - 8) <= 1 && Math.abs(after.center) <= 1 };
    // 함께 도는 rAF 는 위 표본 수집(1.5초 ≈ 90)뿐이어야 한다
    k.out.cases.idle = { rafIn1500ms: idle, pass: idle < 130 };
    k.out.cases.enter = { tops: first12, pass: Math.max(...first12) - Math.min(...first12) <= 12 };
    await c.context.close();
  });
  for (const reducedMotion of ["no-preference", "reduce"])
    await k.run("motion-" + reducedMotion, async () => {
      // ?state= 주소는 캡처용으로 전환을 끄므로(data-instant) 평소 주소로 연다
      const c = await k.ctx(b, "/books", { reducedMotion });
      const p = c.page;
      await go(p, T("book-card-first"));
      await go(p, T("delete-button"));
      await go(p, T("delete-confirm"), 900);
      const v = await p.evaluate((s) => {
        const cs = getComputedStyle(document.querySelector(s));
        return { instant: "instant" in document.documentElement.dataset, property: cs.transitionProperty, duration: cs.transitionDuration, region: getComputedStyle(document.querySelector(".seed-snackbar-region")).transitionProperty };
      }, BAR);
      k.out.cases["motion-" + reducedMotion] = { ...v, pass: reducedMotion === "reduce" ? !v.property.includes("translate") : v.property.includes("translate") };
      await c.context.close();
    });
  await k.run("confirm-press", async () => {
    const c = await k.ctx(b, "/history?state=memos");
    const p = c.page;
    const R = 'body > .memo-flow[data-variant="feed"]';
    await go(p, T("memo-feed-card-first"), 1500);
    await go(p, `${R} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`);
    await go(p, `${R} ${T("memo-delete-button")}`, 1200);
    await go(p, `${R} ${T("memo-list-title-row")}`, 1500);
    await go(p, `${WIN} ${T("delete-button")}`, 900);
    const r = await press(first(p, `${BAR} button`));
    await wait(p, 900);
    const win = await p.locator(`${WIN}:visible`).count();
    const dlg = await p.locator(`${T("delete-dialog")}:visible`).count();
    // 규칙이 요구하지 않는 동작 — 기록만 한다. 뒤 창은 닫히지 않아야 한다
    k.out.cases["confirm-press"] = { action: r.slice(0, 200), windowAfter: win, dialogAfter: dlg, pass: win === 1 };
    await c.context.close();
  });
  await b.close();
  k.save();
  for (const [n, v] of Object.entries(k.out.cases)) console.log(v.pass ? "PASS" : "FAIL", n, JSON.stringify(v));
  console.log(k.out.errors.join("\n"));
})();
