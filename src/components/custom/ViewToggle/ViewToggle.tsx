import { t } from "../../../lib/content";
import { GlyphViewGrid, GlyphViewList } from "../../../lib/glyphs";
import "./ViewToggle.css";

export type View = "list" | "grid";

/** 목록 제목 줄 오른쪽 보기 전환 — 보이는 36 · 눌림 영역 44 · 선택 = 움직이는 연회색 면 + 진한 아이콘.
 *  hidden: 결과 0권일 때 자리는 두고 안 보이게(visibility · 누름 · 낭독 없음 · rv-194) / divider: 아이콘만 형태일 때 토글과의 사이 세로선(장식 · rv-195) */
export function ViewToggle({ view, onChange, hidden = false, divider = false }: { view: View; onChange: (v: View) => void; hidden?: boolean; divider?: boolean }) {
  return (
    <div className="view-toggle" role="group" aria-label={t("common.view-toggle.group-label")} aria-hidden={hidden ? true : undefined} data-view={view} data-hidden={hidden ? "" : undefined} data-divider={divider ? "" : undefined}>
      <i className="view-toggle__ind" aria-hidden="true" />
      <button type="button" className="view-toggle__btn" data-testid="view-toggle-list" aria-pressed={view === "list"} tabIndex={hidden ? -1 : undefined} aria-label={t("common.view-toggle.list")} onClick={() => onChange("list")}>
        {GlyphViewList}
      </button>
      <button type="button" className="view-toggle__btn" data-testid="view-toggle-grid" aria-pressed={view === "grid"} tabIndex={hidden ? -1 : undefined} aria-label={t("common.view-toggle.grid")} onClick={() => onChange("grid")}>
        {GlyphViewGrid}
      </button>
    </div>
  );
}
