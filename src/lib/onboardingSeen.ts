/** 이 기기에서 온보딩(첫 방문 소개)을 봤는가 — 기기 저장소(localStorage). 로그아웃 · 탈퇴로 지우지 않는다 (flows F7) */
const KEY = "bookself.onboarding-seen";

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    // 저장소를 못 쓰면 매번 나오지 않게 본 것으로 본다
    return true;
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // 저장하지 못해도 이번 이동은 그대로다
  }
}
