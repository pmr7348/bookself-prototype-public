import { useEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { tokenMs } from "../../../lib/hooks";
import { RECORD_MARK_ICON } from "../../../lib/icons";

/**
 * 「기록 있음」 표시 — 목록 · 격자 · 히스토리 카드의 작은 선 아이콘(글은 보이지 않는다 · design-rules 1-15 H).
 * 카드가 그려진 뒤 기록(한 줄 평 · 메모)이 생기면 작게 → 제자리로 팝(d5), 없어질 때는 투명도로 나간다(d3). 처음부터 있던 표시는 모션이 없다.
 */
export function RecordMark({ present }: { present: boolean }) {
  const [phase, setPhase] = useState<"none" | "idle" | "in" | "out">(present ? "idle" : "none");
  // 이전 값 비교로만 변화를 안다 (StrictMode 의 이펙트 두 번 실행에서도 가짜 팝이 나지 않게)
  const prev = useRef(present);
  useEffect(() => {
    if (present === prev.current) return;
    prev.current = present;
    if (present) {
      setPhase("in");
      return;
    }
    setPhase("out");
    const id = window.setTimeout(() => setPhase("none"), tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [present]);
  if (phase === "none") return null;
  return <span className="one-mark" data-phase={phase} role="img" aria-label={t("common.record.mark-aria")} data-testid="record-mark" dangerouslySetInnerHTML={{ __html: RECORD_MARK_ICON }} />;
}
