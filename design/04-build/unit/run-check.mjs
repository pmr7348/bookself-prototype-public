// 단위 확인 실행기 — vite 로 src 의 .ts(확장자 없는 import 포함)를 불러와 한 번 돌린다. 프로젝트 루트에서: node design/04-build/unit/run-check.mjs
import { createServer } from "vite";

const server = await createServer({ appType: "custom", logLevel: "error", server: { middlewareMode: true, hmr: false, watch: null } });
let code = 0;
try {
  await server.ssrLoadModule("/design/04-build/unit/sort-position.check.mjs");
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await server.close();
}
process.exitCode = process.exitCode ?? code;
