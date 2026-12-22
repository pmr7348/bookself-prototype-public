// 쪽 머리말 판정 실사진 증거 — 사진 5장을 운영 함수와 같은 방식으로 읽은 항목 기록(저장소 밖)을 받아, 항목마다 읽은 순서 · 첫/마지막 · n · 숫자 · 끝 부호 · 판정을 숫자로만 남긴다.
// 사진 · 글은 저장소에 넣지 않는다(출력에 글이 없다). 사용: node design/04-build/unit/quote-header-real-run.mjs <lines.json 경로>
import fs from "node:fs";
import { createServer } from "vite";

const src = process.argv[2];
if (!src) {
  console.error("usage: node design/04-build/unit/quote-header-real-run.mjs <lines.json>");
  process.exit(1);
}
const rows = JSON.parse(fs.readFileSync(src, "utf8"));
const server = await createServer({ appType: "custom", logLevel: "error", server: { middlewareMode: true, hmr: false, watch: null } });
let code = 0;
try {
  const { isFaintLine, judgeItems, headerShape, endsWithEndMark, QUOTE_HEADER, QUOTE_FAINT, paragraphOf } = await server.ssrLoadModule("/src/lib/quoteJudge.ts");
  const out = [];
  const photos = [...new Set(rows.map((r) => r.photo))];
  for (const photo of photos) {
    const items = rows.filter((r) => r.photo === photo).map((r, i) => ({ id: `${photo}:${i}`, text: r.text, top: r.top, height: 0.04, confidence: r.conf }));
    const j = judgeItems(items);
    const faintIds = new Set(j.faints.map((l) => l.id));
    const rest = j.ordered.filter((l) => !isFaintLine(l));
    const firstId = rest[0]?.id;
    const lastId = rest[rest.length - 1]?.id;
    const headerIds = new Set(j.headers.map((l) => l.id));
    const paraById = new Map(j.paras.map((p) => [p.item.id, p]));
    j.ordered.forEach((l, k) => {
      const h = headerShape(l.text);
      const faint = isFaintLine(l);
      const verdict = faint ? "흐림" : headerIds.has(l.id) ? "쪽 머리말" : "본문";
      const para = paraById.get(l.id);
      out.push({
        photo,
        order: k + 1,
        top: Math.round(l.top * 1000) / 1000,
        conf: l.confidence,
        n: h.n,
        faint,
        firstOfRest: l.id === firstId,
        lastOfRest: l.id === lastId,
        digit: h.digit,
        endMark: h.endMark,
        n_le_max: h.n <= QUOTE_HEADER.maxChars,
        verdict,
        sentences: para ? para.sentences.length : null,
        cutMarks: para ? para.sentences.filter((s) => s.cut).length : null,
      });
    });
  }
  const sum = (v) => out.filter((r) => r.verdict === v).length;
  const dest = new URL("../evidence/q5-build--header-judge--real-photos.json", import.meta.url);
  fs.writeFileSync(
    dest,
    JSON.stringify({ note: "실사진 5장 항목 판정 — 글 · 사진 없음(숫자만) · quote-r5 0-16h ⓗ · 흐림 상수 QUOTE_FAINT 그대로", constants: { QUOTE_HEADER, QUOTE_FAINT }, total: out.length, 흐림: sum("흐림"), 쪽머리말: sum("쪽 머리말"), 본문: sum("본문"), items: out }, null, 2),
  );
  console.log(`항목 ${out.length} · 흐림 ${sum("흐림")} · 쪽 머리말 ${sum("쪽 머리말")} · 본문 ${sum("본문")} → ${dest.pathname}`);
  console.table(out.filter((r) => r.verdict === "쪽 머리말").map((r) => ({ photo: r.photo, order: r.order, top: r.top, n: r.n, first: r.firstOfRest, last: r.lastOfRest })));
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await server.close();
}
process.exitCode = code;
