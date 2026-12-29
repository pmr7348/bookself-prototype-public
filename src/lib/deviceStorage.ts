import { draftStore } from "./memoDraft";
import { forgetHistory } from "./firstStep";
import { clearSearchMemory } from "./searchMemory";
import { recentSearches } from "./searchRecent";
import { hintStore } from "./memoHint";

/** 이 기기에 남기는 앱 값 — 책 화면 보기 방식(목록 · 격자) · 쓰던 의견 초안 */
const DEVICE_KEYS = ["bookself.books.view", "bookself.feedback-draft"];

/**
 * 로그아웃 · 탈퇴 뒤에는 이전 사람의 값이 같은 기기의 다음 계정에 보이지 않게 정리한다 (Q-28 · CC-15)
 * 온보딩을 본 기록은 기기 기준(계정 아님)이라 남긴다.
 */
export function clearDeviceData() {
  try {
    DEVICE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    // 저장소를 못 써도 로그아웃 · 탈퇴는 그대로 끝난다
  }
  clearSearchMemory();
  forgetHistory();
  // 이 계정의 이 기기 메모 최근 검색어도 함께 (screens.json history.purpose (11) ⓔ)
  recentSearches.clearAccount();
  hintStore.clearAll();
  // 이 계정의 이 기기 쓰던 메모도 함께 — 서버에 없는 글이라 다시 로그인해도 돌아오지 않는다 (다른 계정 것은 건드리지 않는다)
  draftStore.clearAccount();
}
