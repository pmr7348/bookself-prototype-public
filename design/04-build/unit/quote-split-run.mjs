// 문장 나누기 · 쪽 머리말 판별 단위 확인 실행기 — vite 로 src 의 .ts 를 불러와 한 번 돌린다. 프로젝트 루트에서: node design/04-build/unit/quote-split-run.mjs
import { createServer } from "vite";

const server = await createServer({ appType: "custom", logLevel: "error", server: { middlewareMode: true, hmr: false, watch: null } });
let code = 0;
try {
  await server.ssrLoadModule("/design/04-build/unit/quote-split.check.mjs");
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await server.close();
}
process.exitCode = code;
