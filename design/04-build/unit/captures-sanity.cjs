// rv-280 — 캡처 전수 점검: 잘못 찍힌 장을 찾는다 (capture 뒤에 돌린다 · 1분 안팎)
// node design/04-build/unit/captures-sanity.cjs  → design/04-build/evidence/captures-sanity.json · 걸리면 exit 1
//   ① 흰 화면: 한 색(16단계로 묶은 대표색)에서 벗어난 화소가 0.1% 미만
//   ② 불러오는 중으로 잘못 찍힌 장: 같은 화면 · 같은 크기의 불러오는 중 상태 캡처와 다른 화소가 1% 미만
//      원래 닮은 부분 불러오기 상태(아래 LOOKALIKE · 그 겹침 화면 포함)는 걸지 않고 값만 적는다
//   ③ 한 크기만 다른 상태로 찍힌 장(rv-287): 같은 화면의 두 캡처가 한 크기에서만 거의 같고(0.1% 미만), 둘 다 있는 다른 크기(2곳 이상)에서는 모두 5% 넘게 다르면 건다
//      크기에 따라 정말 같아지는 쌍이 생기면 열어 보고 SAME_AT_ONE_SIZE 에 까닭과 함께 적는다
//      한계: 겹침 화면 안의 목록이 따로 불러오는 중인 것(다른 화면의 불러오는 중)은 ②로 못 찾는다
const { createRequire } = require("module");
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const req = createRequire(path.join(root, "package.json"));
const { chromium } = req("playwright");

/** 첫 화면에 보이는 내용이 전체 불러오는 중 · 다 불러온 화면과 같을 수 있는 상태 — 「불러오는 중」이 화면 아래(또는 월 이동 자리)에만 있다 */
const LOOKALIKE = ["history.memos-month-loading", "history.memos-loading-more", "history.memos-month-jump-loading"];
/** ③ 에서 열어 보고 정상으로 판정한 쌍 — "이름A|이름B@크기" (크기 없이 이름은 캡처 파일 이름의 @ 앞) */
const SAME_AT_ONE_SIZE = [
  // 768 에서는 처리방침이 짧아 5항 앵커 · 탭 · 부칙이 모두 문서 끝까지 스크롤한 같은 화면이 된다 (2026-12-27 열어 확인)
  "legal--default--privacy-tab-addendum|legal--privacy-anchor@tablet",
  "legal--default--privacy-tab|legal--privacy-anchor@tablet",
];
const SAME = 0.001;
const DIFFERENT = 0.05;
const BLANK = 0.001;
const ALIKE = 0.01;

const index = JSON.parse(fs.readFileSync(path.join(root, "design/04-build/captures/index.json"), "utf8"));
const listed = index.captures.map((c) => ({ ...c, name: path.basename(c.file, ".png") }));
const missing = listed.filter((c) => !fs.existsSync(path.join(root, c.file))).map((c) => c.name);
const items = listed.filter((c) => !missing.includes(c.name));
const isLoading = (c) => /(^|-)loading(-|$)/.test(c.state);
const groupOf = (c) => `${c.screen}@${c.viewport}`;

// 브라우저 안: png 를 그려 대표색 밖 비율을 세고, 비교용으로 2칸 간격 표본을 돌려주거나(기준) 기준과 견준다
async function inspect({ data, refs, isRef, name }) {
  const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
  const canvas = new OffscreenCanvas(bmp.width, bmp.height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0);
  const px = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
  const count = new Map();
  let top = 0;
  let total = 0;
  const sample = new Uint8Array(Math.ceil(bmp.width / 2) * Math.ceil(bmp.height / 2) * 3);
  let j = 0;
  for (let y = 0; y < bmp.height; y += 2)
    for (let x = 0; x < bmp.width; x += 2) {
      const i = (y * bmp.width + x) * 4;
      const key = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
      const n = (count.get(key) ?? 0) + 1;
      count.set(key, n);
      if (n > top) top = n;
      total++;
      sample[j++] = px[i];
      sample[j++] = px[i + 1];
      sample[j++] = px[i + 2];
    }
  window.refs ??= {};
  const against = (refs ?? []).map((name) => {
    const other = window.refs[name];
    if (!other || other.length !== sample.length) return { name, diff: 1 };
    let changed = 0;
    for (let k = 0; k < sample.length; k += 3) if (Math.abs(sample[k] - other[k]) > 8 || Math.abs(sample[k + 1] - other[k + 1]) > 8 || Math.abs(sample[k + 2] - other[k + 2]) > 8) changed++;
    return { name, diff: changed / total };
  });
  if (isRef) window.refs[isRef] = sample;
  (window.all ??= {})[name] = sample;
  return { outside: 1 - top / total, against };
}

(async () => {
  const started = Date.now();
  const groups = new Map();
  for (const c of items) (groups.get(groupOf(c)) ?? groups.set(groupOf(c), []).get(groupOf(c))).push(c);
  const browser = await chromium.launch();
  const results = [];
  const pairs = new Map(); // "이름A|이름B" → { 크기: 다른 화소 비율 }
  const read = (c) => fs.readFileSync(path.join(root, c.file)).toString("base64");
  const queue = [...groups.values()];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const page = await browser.newPage();
      for (let group = queue.pop(); group; group = queue.pop()) {
        await page.evaluate(() => ((window.refs = {}), (window.all = {})));
        const refs = group.filter(isLoading);
        for (const c of refs) await page.evaluate(inspect, { data: read(c), isRef: c.name, name: c.name }).then((r) => results.push({ c, ...r }));
        for (const c of group.filter((x) => !isLoading(x))) await page.evaluate(inspect, { data: read(c), refs: refs.map((r) => r.name), name: c.name }).then((r) => results.push({ c, ...r }));
        // ③ 의 재료 — 같은 화면 · 같은 크기의 모든 쌍(4칸마다 한 점)
        const diffs = await page.evaluate(() => {
          const names = Object.keys(window.all).sort();
          const list = [];
          for (let a = 0; a < names.length; a++)
            for (let b = a + 1; b < names.length; b++) {
              const p = window.all[names[a]];
              const q = window.all[names[b]];
              let changed = 0;
              let n = 0;
              for (let k = 0; k < p.length; k += 12, n++) if (p.length !== q.length || Math.abs(p[k] - q[k]) > 8 || Math.abs(p[k + 1] - q[k + 1]) > 8 || Math.abs(p[k + 2] - q[k + 2]) > 8) changed++;
              list.push([names[a], names[b], changed / n]);
            }
          return list;
        });
        for (const [a, b, d] of diffs) {
          const key = `${a.split("@")[0]}|${b.split("@")[0]}`;
          (pairs.get(key) ?? pairs.set(key, {}).get(key))[group[0].viewport] = d;
        }
      }
    }),
  );
  await browser.close();

  const blank = results.filter((r) => r.outside < BLANK).map((r) => ({ name: r.c.name, outside: r.outside }));
  const alike = results.flatMap((r) =>
    r.against.filter((a) => a.diff < ALIKE).map((a) => ({ name: r.c.name, state: `${r.c.screen}.${r.c.state}`, ref: a.name, diff: Math.round(a.diff * 100000) / 100000 })),
  );
  // 상태 이름은 파일 이름의 앞 두 토막 — 겹침 화면 캡처(화면--상태--겹침@크기)도 그 상태로 본다. 겹침이 화면을 덮으면 밑의 상태와 상관없이 같게 찍힌다
  const stateOf = (name) => name.split("@")[0].split("--").slice(0, 2).join(".");
  const wrong = alike.filter((a) => !LOOKALIKE.includes(a.state) && !LOOKALIKE.includes(stateOf(a.ref)));
  const expected = alike.filter((a) => !wrong.includes(a));
  const oneSize = [];
  for (const [key, by] of pairs) {
    const same = Object.keys(by).filter((v) => by[v] < SAME);
    const others = Object.keys(by).filter((v) => !same.includes(v));
    if (same.length === 1 && others.length >= 2 && others.every((v) => by[v] > DIFFERENT) && !SAME_AT_ONE_SIZE.includes(`${key}@${same[0]}`))
      oneSize.push({ pair: key, viewport: same[0], diff: Math.round(by[same[0]] * 100000) / 100000, others: Object.fromEntries(others.map((v) => [v, Math.round(by[v] * 1000) / 1000])) });
  }
  const faintest = [...results].sort((a, b) => a.outside - b.outside).slice(0, 8).map((r) => ({ name: r.c.name, outside: Math.round(r.outside * 100000) / 100000 }));
  const out = { codeHash: index.codeHash, captures: listed.length, missing, checked: results.length, comparedWithLoading: results.filter((r) => r.against.length).length, lookalikeStates: LOOKALIKE, blank, wrongLoading: wrong, sameAtOneSizeOnly: oneSize, expectedLookalikes: expected, faintest };
  fs.writeFileSync(path.join(root, "design/04-build/evidence/captures-sanity.json"), JSON.stringify(out, null, 1));
  console.log(`점검 ${results.length}/${listed.length}장 · 파일 없음 ${missing.length} · 불러오는 중과 견준 ${out.comparedWithLoading}장 · ${((Date.now() - started) / 1000).toFixed(0)}s`);
  console.log(`흰 화면 ${blank.length}`, blank.map((b) => b.name).join(" "));
  console.log(`불러오는 중으로 보이는 장 ${wrong.length}`, wrong.map((w) => `${w.name}≈${w.ref}(${w.diff})`).join(" "));
  console.log(`한 크기만 다른 상태와 같은 쌍 ${oneSize.length}`, oneSize.map((o) => `${o.pair}@${o.viewport}`).join(" "));
  console.log(`원래 닮은 부분 불러오기 ${expected.length}`, expected.map((w) => `${w.name}≈${w.ref}`).join(" "));
  console.log("가장 옅은 장", faintest.map((f) => `${f.name} ${(f.outside * 100).toFixed(2)}%`).join(" · "));
  process.exit(blank.length || wrong.length || oneSize.length || missing.length || results.length !== items.length ? 1 : 0);
})();
