import { Text } from "@seed-design/react";
import type { ReactNode } from "react";
import { useCountUp } from "../../../lib/hooks";
import "./StatSummary.css";

type Value = { label: string; value: number; /** 숫자 뒤 단위 (content.json 문구에서 나눈 값) */ unit: string; /** 숫자 앞 글자 (예: 「총 」 — content.json 문구에서 나눈 값) */ prefix?: string };

type Props = Value & {
  /** 숫자가 0 에서 올라가는 모션 (히스토리 · 서재 권수) */
  countUp?: boolean;
  /** 큰 숫자 크기 — 히스토리 요약 t13 · 살 책 합계 t12 */
  size?: "t12" | "t13";
  /** 히스토리 둘째 줄 (정가 누적 금액) */
  /** value 가 null 이면 금액 숫자를 비운다(라벨 · 줄 높이는 그대로) — 책은 있으나 합칠 책이 없을 때 */
  secondary?: Omit<Value, "value"> & { value: number | null };
  /** 오른쪽 아래 2D 그림 (히스토리만 · 1곳) */
  art?: ReactNode;
  /** 라벨 옆 보조 글자 (히스토리 기록 시작 시점) */
  labelAside?: string;
  testId?: string;
};

const fmt = (n: number) => n.toLocaleString("ko-KR");

/** 면(bg-neutral-weak · r5) 안 라벨 → 큰 숫자 + 단위(연하게) → (히스토리) 둘째 줄 + 오른쪽 아래 2D 연도 요약 */
export function StatSummary({ label, value, unit, prefix, countUp = false, size = "t12", secondary, art, labelAside, testId }: Props) {
  const shown = useCountUp(value, countUp);
  const second = useCountUp(secondary?.value ?? 0, countUp);
  return (
    <section className="stat-summary" data-testid={testId} aria-label={label || undefined}>
      <div className="stat-summary__txt">
        {label && (
          <p className="stat-summary__label">
            <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
              {label}
            </Text>
            {labelAside && (
              <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
                {labelAside}
              </Text>
            )}
          </p>
        )}
        <p className="stat-summary__num num" data-size={size}>
          {prefix && (
            <Text as="span" textStyle="t6Medium" color="fg.neutralMuted">
              {prefix}
            </Text>
          )}
          <span className="op-display-number">{fmt(shown)}</span>
          <Text as="span" textStyle="t6Medium" color="fg.neutralMuted">
            {unit}
          </Text>
        </p>
        {secondary && (
          <div className="stat-summary__second">
            <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
              {secondary.label}
            </Text>
            {secondary.value === null ? (
              // 금액 숫자를 비운다 — 같은 글자 크기의 보이지 않는 숫자가 줄 높이를 지킨다
              <p className="num stat-summary__blank" aria-hidden="true">
                <Text as="span" textStyle="t7Bold" color="fg.neutral">
                  {fmt(0)}
                </Text>
              </p>
            ) : (
              <p className="num">
                <Text as="span" textStyle="t7Bold" color="fg.neutral">
                  {fmt(second)}
                </Text>
                <Text as="span" textStyle="t5Medium" color="fg.neutral">
                  {secondary.unit}
                </Text>
              </p>
            )}
          </div>
        )}
      </div>
      {art}
    </section>
  );
}
