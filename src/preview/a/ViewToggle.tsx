// 시안용 임시 문구 — 목록/격자 보기 전환(목록 제목 줄 오른쪽). 눌림 영역 44, 보이는 크기 36, 선택 표시는 움직이는 연회색 면 + 진한 아이콘
import { IconViewGrid, IconViewList } from "./iconsA";

export type View = "list" | "grid";

export function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <div className="vt" role="group" aria-label="보기 방식" data-view={view}>
      <i className="vt__ind" aria-hidden="true" />
      <button type="button" className="vt__btn" data-testid="view-toggle-list" aria-pressed={view === "list"} aria-label="목록으로 보기" onClick={() => onChange("list")}>
        {IconViewList}
      </button>
      <button type="button" className="vt__btn" data-testid="view-toggle-grid" aria-pressed={view === "grid"} aria-label="격자로 보기" onClick={() => onChange("grid")}>
        {IconViewGrid}
      </button>
    </div>
  );
}
