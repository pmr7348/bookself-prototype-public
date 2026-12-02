/**
 * 캡처 전용 신호 — 자동화 브라우저(navigator.webdriver)에서만 참이다. 실기기 · 일반 브라우저에서는 늘 거짓이라
 * 키보드 흉내 대역과 그 조작 요소가 사용자에게 나타나지 않는다 (design-rules 0-7c).
 */
export function isCaptureBrowser(): boolean {
  return typeof navigator !== "undefined" && navigator.webdriver === true;
}
