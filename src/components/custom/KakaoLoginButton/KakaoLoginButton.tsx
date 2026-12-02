import "./KakaoLoginButton.css";

/** 카카오 로그인 버튼 — 카카오 로그인 디자인 가이드 고정색(--op-kakao-*). 글은 content.json 키로 받은 label 만. 로그인 · 소개 마지막 장이 같은 부품을 쓴다 */
export function KakaoLoginButton({ label, onClick, testId = "kakao-login-button" }: { label: string; onClick: () => void; testId?: string }) {
  return (
    <button type="button" className="kakao-btn" onClick={onClick} data-testid={testId}>
      <span className="kakao-btn__row">
        <span className="kakao-btn__symbol" aria-hidden="true" />
        <span className="kakao-btn__label">{label}</span>
      </span>
    </button>
  );
}
