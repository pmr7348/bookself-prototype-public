import type { SearchResponse } from "./types";

export type ResultTab = "owned" | "not-owned";
/** 외부(카카오 · 예스24) 조회 상태 — loading: 권수 자리 로딩 점 · failed: 권수 「–」 + 안내 줄 */
export type ExternalState = "loading" | "ok" | "failed";
/** 검색을 떠났다 돌아오면 마지막 검색어 · 결과 · 고른 탭 · 탭별 스크롤 위치를 그대로 열기 위해 기억한다 (design-rules 1-7 · ft-18) */
export type SearchMemory = { query: string; data: SearchResponse; tab: ResultTab | null; scrolls: Record<ResultTab, number>; ext?: ExternalState };

let memory: SearchMemory | null = null;

export const readSearchMemory = () => memory;
export const writeSearchMemory = (m: SearchMemory | null) => {
  memory = m;
};
/** 새 로그인 · 탈퇴 뒤에는 남지 않는다 */
export const clearSearchMemory = () => {
  memory = null;
};
