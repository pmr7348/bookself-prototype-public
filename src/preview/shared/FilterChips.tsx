// 시안용 임시 문구 — 「내 책」 탭의 상태 필터 칩 줄 (선택 = 중립 채움 · 한 번 더 누르면 해제)
import { Chip } from "@seed-design/react";
import { OWN_FILTERS, type FilterId } from "./data";

export function FilterChips({ value, onChange, className = "" }: { value: FilterId | null; onChange: (v: FilterId | null) => void; className?: string }) {
  const items = [{ id: null, label: "전체" }, ...OWN_FILTERS] as { id: FilterId | null; label: string }[];
  return (
    <div className={`flt ${className}`} role="group" aria-label="독서 상태 필터">
      {items.map((it) => {
        const on = it.id === value;
        return (
          <Chip.Root key={it.label} variant="solid" size="medium" aria-pressed={on} data-checked={on ? "" : undefined} onClick={() => onChange(it.id === value ? null : it.id)}>
            <Chip.Label data-checked={on ? "" : undefined}>{it.label}</Chip.Label>
          </Chip.Root>
        );
      })}
    </div>
  );
}
