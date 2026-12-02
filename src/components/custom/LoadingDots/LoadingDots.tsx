import "./LoadingDots.css";

/** 탭 라벨 안 권수 자리의 「불러오는 중」 점 세 개 — 장식(aria-hidden) · 접근성 이름은 탭 쪽 content 키가 맡는다 */
export function LoadingDots({ className = "" }: { className?: string }) {
  return (
    <span className={`loading-dots ${className}`} aria-hidden="true" data-testid="tab-count-loading">
      <i />
      <i />
      <i />
    </span>
  );
}
