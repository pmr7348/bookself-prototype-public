import "./ProgressDots.css";

type Props = {
  count: number;
  current: number;
  /** 스크린리더용 이름(「n장 중 m장」 — content.json 키로 만든 문구) */
  label: string;
};

/** 진행 점 — 정보 표시 전용(누를 수 없다 · 포커스 · 눌림 · 테두리 없음) */
export function ProgressDots({ count, current, label }: Props) {
  return (
    <div className="progress-dots" role="img" aria-label={label} data-testid="progress-dots">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="progress-dots__dot" data-current={i === current ? "" : undefined} />
      ))}
    </div>
  );
}
