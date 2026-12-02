import { forwardRef, useEffect, useState } from "react";
import { t } from "../../../lib/content";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { RECORD_MARK_FILLED_ICON, RECORD_MARK_ICON } from "../../../lib/icons";
import "./RecordFilterToggle.css";

type Props = {
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  /** 머리 줄이 폭을 재서 정한다 — 글자 라벨은 화면에서만 빠지고 낭독 이름은 그대로 (design-rules 1-16 I 줄이기 ③) */
  iconOnly?: boolean;
  /** 사고 싶은 책 탭 · 로딩 · 빈 서재 · 탭 빈 · 오류에서는 그리지 않는다 — 사라질 때 d3 로 투명해진 뒤 뺀다 */
  hidden?: boolean;
  /** 폭을 재기 위한 숨은 복제 — 누를 수 없다 */
  ghost?: boolean;
};

/**
 * 목록 머리 줄 「기록」 토글 — 보기 버튼과 같은 크기 · 모양의 형제 부품 (보이는 36 · 눌림 영역 44).
 * 꺼짐 = 면 없음 · 선 아이콘 / 켜짐 = 진한 중립 면 + 채운 아이콘 + aria-pressed. 아이콘 둘은 투명도 교차 (design-rules 1-16 I)
 */
export const RecordFilterToggle = forwardRef<HTMLButtonElement, Props>(function RecordFilterToggle({ pressed, onChange, iconOnly = false, hidden = false, ghost = false }, ref) {
  // 숨김 → 투명도 1 → 0(d3) 뒤에 뺀다 · 돌아올 때 0 → 1(d4)
  const [mounted, setMounted] = useState(!hidden);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!hidden) {
      setMounted(true);
      setLeaving(false);
      return;
    }
    if (!mounted) return;
    if (motionOff()) {
      setMounted(false);
      return;
    }
    setLeaving(true);
    const id = window.setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [hidden]);
  if (!mounted && !ghost) return null;
  return (
    <button
      ref={ref}
      type="button"
      className="record-toggle"
      aria-pressed={pressed}
      aria-label={t("common.record.filter-toggle-aria")}
      aria-hidden={ghost ? true : undefined}
      tabIndex={ghost || leaving ? -1 : undefined}
      data-testid={ghost ? undefined : "filter-record-toggle"}
      data-icon-only={iconOnly ? "" : undefined}
      data-leaving={leaving ? "" : undefined}
      data-ghost={ghost ? "" : undefined}
      onClick={() => onChange(!pressed)}
    >
      <span className="record-toggle__ico" aria-hidden="true">
        <span className="record-toggle__line" dangerouslySetInnerHTML={{ __html: RECORD_MARK_ICON }} />
        <span className="record-toggle__fill" dangerouslySetInnerHTML={{ __html: RECORD_MARK_FILLED_ICON }} />
      </span>
      {!iconOnly && <span className="record-toggle__label">{t("common.record.filter-toggle")}</span>}
    </button>
  );
});
