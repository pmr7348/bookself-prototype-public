/**
 * 데이터 출처 스위치 (라운드 22)
 * - 기본(환경 변수 없음): msw 모의 응답 — 개발 · 캡처(?state=) · 기존 배포(--mode deploy)가 지금처럼 돈다
 * - VITE_DATA_SOURCE=supabase: 로그인 · 계정 · 서재 · 검색 · 등록 · 히스토리 · 의견 모두 실제 Supabase(api.ts 가 dataReal · authReal 로 보낸다).
 *   이 모드에서는 msw 워커를 켜지 않는다(main.tsx) — 모의 응답은 쓰이지 않는다.
 */
export const useSupabase = import.meta.env.VITE_DATA_SOURCE === "supabase";

/**
 * 카메라를 열 수 없을 때(없음 · 사용 중 · 모든 시도 실패) 등록 화면을 「카메라를 쓸 수 없어요 · ISBN 직접 입력」으로 넘길지.
 * 실제 모드만 — 모의 모드(개발 · 캡처 · 검수)는 카메라 없는 브라우저에서도 스캐너 화면이 그대로 보여야 한다.
 */
export const fallbackWhenNoCamera = useSupabase;
