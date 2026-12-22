// 시안용 — 넓은 화면에서 패널 뒤에 보이는 목록(흐린 2D 자리표시) — 빈 공간이 늘어나 보이지 않게
export function Backdrop() {
  return (
    <div className="q-back" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div className="q-back__row" key={i}>
          <span className="q-back__cover" />
          <span className="q-back__lines"><i /><i /><i /></span>
        </div>
      ))}
    </div>
  );
}
