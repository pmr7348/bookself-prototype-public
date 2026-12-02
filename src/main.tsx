import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@seed-design/css/all.css";
import "./styles/layout.css";
import "./styles/brand.css";
import "./styles/base.css";
import App from "./App.tsx";
import { initAuth } from "./lib/authReal.ts";
import { useSupabase } from "./lib/dataSource.ts";

// 상태 주소(?state=)로 연 화면은 들어오기 모션을 건너뛴다 (캡처 · 검수는 모션이 끝난 모습) — 앱 안에서 이동하면 모션이 돈다
if (new URLSearchParams(location.search).has("state")) document.documentElement.dataset.instant = "";

// msw 워커는 개발·캡처 모드(vite dev 서버)에서만 켠다 — 실제 모드(VITE_DATA_SOURCE=supabase)는 모든 화면이 실제 API 라 켜지 않는다
async function enableMocking() {
  if (!import.meta.env.DEV || useSupabase) return;
  const { startMocking } = await import("./mocks/browser.ts");
  await startMocking();
}

// 실제 모드: 카카오에서 돌아온 주소(?code=)를 앱이 주소를 바꾸기 전에 세션으로 바꾼다
async function prepare() {
  await enableMocking();
  if (useSupabase) await initAuth();
}

prepare().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
