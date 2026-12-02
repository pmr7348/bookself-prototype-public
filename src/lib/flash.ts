// 화면을 건너 한 번만 전하는 값 — 탈퇴 뒤 로그인 화면의 토스트 · 토스트 행동으로 옮겨 간 책 강조
type Flash = { withdrawn?: boolean; highlight?: string };
const slot: Flash = {};

export function setFlash<K extends keyof Flash>(key: K, value: NonNullable<Flash[K]>) {
  slot[key] = value;
}

/** 값을 꺼내고 비운다 */
export function takeFlash<K extends keyof Flash>(key: K): Flash[K] {
  const v = slot[key];
  delete slot[key];
  return v;
}
