// quote-r6 파생 거리 측정(0-16h ⓛ ⓜ ⓝ ⓞ) — measure 가 주는 rect · 색 값으로는 모자란 「글 줄 사이 거리」 「눌림 확장 면」 「[UI 이름] 줄 수」를 잰다.
// 개발 서버(모의 모드)를 띄운 뒤: node design/04-build/unit/q6-geometry.cjs → design/04-build/evidence/q6--geometry.json
const { createRequire } = require("module");
const fs = require("fs");
const req = createRequire("c:/Users/user/Downloads/book/package.json");
const { chromium } = req("playwright");
const BASE = "http://localhost:5853";
const VPS = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };
const r1 = (n) => Math.round(n * 10) / 10;

// 글줄 사각형(첫 줄 · 마지막 줄) — 요소 안 글 마디를 Range 로 잰다
const textRects = `
function textRects(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const rects = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (!n.textContent.trim()) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    for (const q of r.getClientRects()) if (q.width > 0 && q.height > 0) rects.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
  }
  return rects;
}
`;

async function ellFor(page, state, vpName) {
  await page.goto(`${BASE}/quote-pick?state=${state}`, { waitUntil: "load" });
  await page.waitForSelector('[data-testid="quote-lines"]', { timeout: 10000 });
  await page.waitForTimeout(1600);
}

async function measureL(browser, state, vpName) {
  const [w, h] = VPS[vpName];
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await ellFor(page, state, vpName);
  const out = await page.evaluate(`(() => { ${textRects}
    const q = (id) => document.querySelector('[data-testid="' + id + '"]');
    const all = q("quote-line-all");
    const toggles = [...document.querySelectorAll('[data-testid^="quote-para-toggle"]')];
    const cs = (el) => getComputedStyle(el);
    const res = { allRect: all ? all.getBoundingClientRect().toJSON() : null, allWeight: all ? cs(all).fontWeight : null, allColor: all ? cs(all).color : null, toggles: [] };
    const allText = all ? textRects(all) : [];
    const allRight = allText.length ? Math.max(...allText.map((x) => x.right)) : null;
    toggles.forEach((tg, i) => {
      const li = tg.closest("li.qpg");
      const rect = tg.getBoundingClientRect();
      const tt = textRects(tg);
      const textTop = Math.min(...tt.map((x) => x.top));
      const textBottom = Math.max(...tt.map((x) => x.bottom));
      const textRight = Math.max(...tt.map((x) => x.right));
      const firstRow = li.querySelector(".qp-line__text");
      const fr = textRects(firstRow);
      const rowTextTop = Math.min(...fr.map((x) => x.top));
      const prevLi = li.previousElementSibling;
      let prevBottom = null;
      if (prevLi) {
        const rows = [...prevLi.querySelectorAll(".qp-line__text")];
        const last = rows[rows.length - 1];
        if (last) prevBottom = Math.max(...textRects(last).map((x) => x.bottom));
      }
      res.toggles.push({
        i, id: tg.getAttribute("data-testid"),
        rect: rect.toJSON(), weight: cs(tg).fontWeight, color: cs(tg).color, fontSize: cs(tg).fontSize,
        textRight, rightGapToAll: allRight === null ? null : textRight - allRight,
        gapAllToToggle: all ? rect.top - all.getBoundingClientRect().bottom : null,
        gapPrevTextToHeadText: prevBottom === null ? null : textTop - prevBottom,
        gapHeadTextToFirstRowText: rowTextTop - textBottom,
        prevIsSingleOrGroup: prevLi ? (prevLi.classList.contains("qpg") ? "group" : "row") : null,
      });
    });
    // 눌림 겹침 — 머리 단추 rect 와 이웃 문장 행 rect
    const overlaps = [];
    toggles.forEach((tg) => {
      const a = tg.getBoundingClientRect();
      const li = tg.closest("li.qpg");
      const near = [li.previousElementSibling, ...li.querySelectorAll(".qp-line")].filter(Boolean);
      near.forEach((n) => { const b = n.getBoundingClientRect(); const ov = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); const oh = Math.min(a.right, b.right) - Math.max(a.left, b.left); if (ov > 0.5 && oh > 0.5 && !n.contains(tg)) overlaps.push({ a: tg.getAttribute("data-testid"), ov }); });
    });
    res.overlaps = overlaps;
    return res;
  })()`);
  await page.close();
  return out;
}

async function measureM(browser, vpName) {
  const [w, h] = VPS[vpName];
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(`${BASE}/quote-capture?state=first-use`, { waitUntil: "load" });
  await page.waitForSelector('[data-testid="quote-privacy-link"]', { timeout: 10000 });
  await page.waitForTimeout(1600);
  const out = await page.evaluate(`(() => { ${textRects}
    const q = (id) => document.querySelector('[data-testid="' + id + '"]');
    const link = q("quote-privacy-link"), take = q("quote-take"), row = q("quote-privacy-row"), win = q("quote-capture-window") || document.documentElement;
    const lr = link.getBoundingClientRect();
    const af = getComputedStyle(link, "::after");
    const top = parseFloat(af.top), bottom = parseFloat(af.bottom), h2 = parseFloat(af.height), left = parseFloat(af.left), right = parseFloat(af.right);
    // 확장 면 = 링크 rect 에 ::after 의 inset 을 더한다(::after 는 position:absolute · inset-block 위 = line-height − 48, 아래 0)
    const cb = link.getBoundingClientRect();
    const padTop = parseFloat(af.insetBlockStart) || top;
    const afTop = cb.top + (isNaN(parseFloat(af.insetBlockStart)) ? 0 : parseFloat(af.insetBlockStart));
    const afBottom = cb.bottom - (isNaN(parseFloat(af.insetBlockEnd)) ? 0 : parseFloat(af.insetBlockEnd));
    const afLeft = cb.left + (parseFloat(af.insetInlineStart) || 0);
    const afRight = cb.right - (parseFloat(af.insetInlineEnd) || 0);
    const tr = take ? take.getBoundingClientRect() : null;
    const rr = row.getBoundingClientRect();
    const win2 = win.getBoundingClientRect();
    const rows = Math.round(rr.height / parseFloat(getComputedStyle(row).lineHeight));
    return {
      link: lr.toJSON(), after: { top: afTop, bottom: afBottom, left: afLeft, right: afRight, height: afBottom - afTop, width: afRight - afLeft, cssInsetBlockStart: af.insetBlockStart, cssInsetBlockEnd: af.insetBlockEnd, cssPosition: af.position },
      take: tr && tr.toJSON(), row: rr.toJSON(), rowLines: rows, scrollOk: row.scrollHeight <= row.clientHeight + 1,
      gapTakeBottomToAfterTop: tr ? afTop - tr.bottom : null,
      gapTakeToRow: tr ? rr.top - tr.bottom : null,
      afterHeight: afBottom - afTop, afterWidth: afRight - afLeft,
      windowBottom: win2.bottom, viewportH: innerHeight, takeBottom: tr && tr.bottom, rowBottom: rr.bottom,
    };
  })()`);
  await page.close();
  return out;
}

async function measureN(browser, state, vpName) {
  const [w, h] = VPS[vpName];
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(`${BASE}/quote-pick?state=${state}`, { waitUntil: "load" });
  await page.waitForSelector('.qp-guide, [data-testid="quote-header-only-note"], [data-testid="quote-faint-only-note"]', { timeout: 10000 });
  await page.waitForTimeout(1600);
  const out = await page.evaluate(`(() => {
    const note = document.querySelector('[data-testid="quote-header-only-note"], [data-testid="quote-faint-only-note"]');
    if (!note) return { noteFound: false };
    const spans = [...note.querySelectorAll(".ui-name")].map((s) => ({ text: s.textContent, rects: s.getClientRects().length, ws: getComputedStyle(s).whiteSpace }));
    const nr = note.getBoundingClientRect();
    const p = note.querySelector("p") || note;
    const cs = getComputedStyle(note);
    return { noteFound: true, testid: note.getAttribute("data-testid"), spans, overflowX: note.scrollWidth - note.clientWidth, right: nr.right, viewportW: innerWidth, plain: note.textContent.trim() };
  })()`);
  await page.close();
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const result = { measuredAt: new Date().toISOString(), L: {}, M: {}, N: {} };
  for (const state of ["default", "long-result", "selected-too-long"]) {
    for (const vp of Object.keys(VPS)) result.L[`${state}@${vp}`] = await measureL(browser, state, vp);
  }
  for (const vp of ["tablet", "tablet-landscape", "mobile", "mobile-min"]) result.M[vp] = await measureM(browser, vp);
  // ⓝ — 안내 노트(머리말만 · 흐린 것만 · 흐린 것만 + 머리말)
  for (const state of ["header-only", "faint-only"]) for (const vp of Object.keys(VPS)) result.N[`${state}@${vp}`] = await measureN(browser, state, vp);
  await browser.close();
  fs.writeFileSync("c:/Users/user/Downloads/book/design/04-build/evidence/q6--geometry.json", JSON.stringify(result, null, 1));
  // 요약
  const sum = [];
  for (const [k, v] of Object.entries(result.L)) {
    const tg = v.toggles || [];
    sum.push(`L ${k}: toggles=${tg.length} allW=${v.allWeight} ` + tg.map((t) => `[${t.id.replace("quote-para-toggle", "tg")} w${t.weight} ${t.color} h${r1(t.rect.height)} rightGap=${t.rightGapToAll === null ? "-" : r1(t.rightGapToAll)} allGap=${t.gapAllToToggle === null ? "-" : r1(t.gapAllToToggle)} prev→head=${t.gapPrevTextToHeadText === null ? "-" : r1(t.gapPrevTextToHeadText)} head→row=${r1(t.gapHeadTextToFirstRowText)}]`).join(" ") + ` overlaps=${v.overlaps.length}`);
  }
  for (const [k, v] of Object.entries(result.M)) sum.push(`M ${k}: afterTop-takeBottom=${v.gapTakeBottomToAfterTop === null ? "-" : r1(v.gapTakeBottomToAfterTop)} afterH=${r1(v.afterHeight)} afterW=${r1(v.afterWidth)} takeToRow=${v.gapTakeToRow === null ? "-" : r1(v.gapTakeToRow)} rowLines=${v.rowLines} scrollOk=${v.scrollOk} takeBottom=${r1(v.takeBottom || 0)} vh=${v.viewportH}`);
  for (const [k, v] of Object.entries(result.N)) sum.push(`N ${k}: ${v.noteFound ? v.spans.map((s) => `${s.text} rects=${s.rects} ws=${s.ws}`).join(" | ") + ` overflowX=${v.overflowX}` : "노트 없음"}`);
  console.log(sum.join("\n"));
})();
