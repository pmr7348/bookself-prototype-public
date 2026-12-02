import type { FilterId, TabId } from "./types";

/** 「지금 읽는 중」 목록으로 들어가기 직전의 책 화면 자리 — 돌아올 때 그 탭 · 필터 · 스크롤로 (design-rules 0-1e). 마이에서 들어왔으면 비어 있다(저장된 마지막 탭) */
export type ReadingFrom = { tab: TabId; filter: FilterId | null; /** 「기록」 토글 켜짐 — 화면을 쓰는 동안만 기억한다 */ record?: boolean; scroll: number };

let from: ReadingFrom | null = null;

export const readingMemory = {
  set: (f: ReadingFrom) => {
    from = f;
  },
  peek: () => from,
  /** 책 화면이 열리며 꺼낸다(한 번) */
  take: () => {
    const f = from;
    from = null;
    return f;
  },
  clear: () => {
    from = null;
  },
};
