import { useEffect, useState } from "react";
import { useSupabase } from "./dataSource";
import { useRoute } from "./router";

/**
 * 의견 남기기 이벤트 설정값 — 이 파일 한 곳에만 둔다 (design-rules 1-14 B).
 * 날짜는 한국 날짜(YYYY-MM-DD). 바꾸면 content.json 문구 속 날짜도 ux-writer 가 같이 바꾼다.
 */
export const FEEDBACK_EVENT = { endDate: "2026-12-31", purgeDate: "2027-01-31", timeZone: "Asia/Seoul" } as const;

export type EventPhase = "active" | "ended";

/** 한국 날짜가 endDate 를 지나면 ended — 2026-12-31 23:59:59 까지 active · 2027-01-01 00:00:00(한국)부터 ended */
export function getEventPhase(now: Date = new Date()): EventPhase {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: FEEDBACK_EVENT.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return today > FEEDBACK_EVENT.endDate ? "ended" : "active";
}

/** setTimeout 이 받는 가장 큰 값(2^31-1ms · 약 24.8일) 안쪽 */
const MAX_TIMER_MS = 2_000_000_000;
/** 이벤트가 끝나는 순간 — 한국 시간으로 endDate 다음 날 00:00 */
const endInstant = (): number => Date.parse(`${FEEDBACK_EVENT.endDate}T00:00:00+09:00`) + 24 * 60 * 60 * 1000;

/**
 * 화면이 읽는 단계. 모의(msw · 캡처 · measure) 모드는 늘 active — 확인 주소 ?variant=event-ended 만 ended 로 고정한다.
 * 실제 모드는 날짜로 판단(화면이 열릴 때 · 탭이 다시 보일 때 · 종료 시각이 되는 순간 다시 계산).
 */
export function useFeedbackEventPhase(): EventPhase {
  const route = useRoute();
  const forced = !useSupabase && route.search.get("variant") === "event-ended";
  const [phase, setPhase] = useState<EventPhase>(() => (useSupabase ? getEventPhase() : "active"));
  useEffect(() => {
    if (!useSupabase) return;
    let timer = 0;
    const sync = () => {
      setPhase(getEventPhase());
      // 종료 시각(한국 시간 endDate 다음 날 00:00)까지 남은 시간에 맞춰 다시 계산한다 — 화면을 계속 열어 둬도 자정에 안내가 사라진다.
      // setTimeout 한도(약 24.8일)를 넘으면 한도 안에서 걸고 그때 다시 건다
      window.clearTimeout(timer);
      const left = endInstant() - Date.now();
      if (left > 0 && getEventPhase() === "active") timer = window.setTimeout(sync, Math.min(left + 50, MAX_TIMER_MS));
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return forced ? "ended" : phase;
}
