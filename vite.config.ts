import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 개발 포트는 design/config.json 의 devPort 다 — /init(또는 scaffold --migrate-port)이 server.port 에 넣는다.
// strictPort: 다른 프로젝트가 그 포트를 쓰고 있으면 다른 번호로 옮기지 않고 오류 (capture 가 이 포트로 연다)
export default defineConfig({
  server: { port: 5853, strictPort: true },
  plugins: [react()],
});
