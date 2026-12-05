import type { RequestHandler } from "msw";
import { setupWorker } from "msw/browser";
import { onBeforeNavigate } from "../lib/router.ts";
import { db, resetDb } from "./data/db.ts";
import { handlers } from "./handlers.ts";
import { scenarios, seeds, variantSeeds, variants } from "./scenarios.ts";

export const worker = setupWorker(...handlers);

const table: Partial<Record<string, Partial<Record<string, RequestHandler[]>>>> = scenarios;

function split(to: string) {
  const url = new URL(to, location.origin);
  return { screen: url.pathname.split("/").filter(Boolean)[0] ?? "", state: url.searchParams.get("state") ?? "default", variant: url.searchParams.get("variant") };
}

/** 그 화면 · 상태의 시나리오를 건다. 없는 조합이면 콘솔 오류 + default */
function apply(screen: string, state: string, seed: boolean, variant?: string | null) {
  const byScreen = table[screen];
  if (!byScreen) return;
  let chosen = byScreen[state];
  let used = state;
  if (!chosen) {
    console.error(`[msw] 시나리오 없음: ${screen}.${state} — default 로 엽니다`);
    chosen = byScreen.default ?? [];
    used = "default";
  }
  worker.resetHandlers();
  if (seed) {
    resetDb();
    seeds[`${screen}.${used}`]?.();
  }
  worker.use(...chosen);
  if (seed && variant) variantSeeds[`${screen}.${variant}`]?.();
  // 같은 상태 위에 얹는 응답 변형(예: 탈퇴 실패) — 첫 주소에서만
  const extra = variant ? variants[`${screen}.${variant}`] : undefined;
  if (extra) worker.use(...extra);
}

/** 현재 경로의 screen id 와 ?state= 로 시나리오를 건 뒤 워커를 켠다 */
export async function startMocking() {
  await worker.start({ onUnhandledRequest: "bypass", quiet: true });
  // 서비스 워커가 이 페이지를 아직 맡지 못했으면(같은 브라우저에서 이전 페이지가 닫히는 중 · 첫 열기) 맡을 때까지 잠깐 기다린다 — 안 맡은 채 그리면 모의 응답 대신 개발 서버 404 를 받아 목록이 비는 일이 생긴다 (캡처 간헐 실패 · rv-229)
  if (!navigator.serviceWorker.controller) {
    await new Promise<void>((done) => {
      const timer = window.setTimeout(done, 3000);
      navigator.serviceWorker.addEventListener("controllerchange", () => { window.clearTimeout(timer); done(); }, { once: true });
    });
  }
  const { screen, state, variant } = split(location.pathname + location.search);
  // 모의 모드에서만 불린다(main.tsx 가 실제 모드에서는 워커를 켜지 않는다)
  apply(screen, state, true, variant);
  // 앱 안에서 이동하면 ?state= 없이 그 화면의 기본 응답으로 돈다 (데이터는 이어서 쓴다)
  onBeforeNavigate((to) => {
    // 화면을 떠나면 의견 남기기의 완료 화면은 끝난다 — 다시 열면 빈 입력칸 (ft-02)
    db.feedback = { ...db.feedback, sent: false };
    // 히스토리는 새로 열 때마다 「등록 기록」으로 시작한다 — 시나리오가 건 「메모」 시작 보기는 그 주소에서만 (design-rules 1-16 A)
    db.historyView = "records";
    db.historyScroll = undefined;
    const next = split(to);
    apply(next.screen, next.state, false);
  });
}
