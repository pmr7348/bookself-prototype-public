import { t } from "../../../lib/content";
import "./ListSourceNote.css";

/**
 * 목록 맨 아래 출처 글자 줄 「책 정보 제공: 카카오 · 예스24」 (design-rules 1-7a) — 링크 · 버튼 아님 · 고정하지 않고 스크롤 끝에 붙는다.
 * 책이 한 권도 없는 상태에서는 부르는 쪽이 그리지 않는다. 격자 목록 안에서는 전체 열을 차지한다.
 */
export function ListSourceNote({ testId = "list-source-note" }: { testId?: "list-source-note" | "search-source-note" }) {
  return (
    <p className="list-source-note" data-testid={testId}>
      {t("common.source.list-note")}
    </p>
  );
}
