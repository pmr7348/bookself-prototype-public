import { Chip } from "@seed-design/react";
import { t } from "../../../lib/content";
import "./RecordKindChipRow.css";

export type RecordKind = "all" | "quote" | "memo";
const KINDS: RecordKind[] = ["all", "quote", "memo"];

type Props = {
  value: RecordKind;
  onChange: (v: RecordKind) => void;
};

/** 「전체 · 책 속 문장 · 내 메모」 칩 줄 — 한 번에 하나 · 선택 필수(고른 칩을 다시 눌러도 「전체」) · 건수 없음 (design-rules 0-14e) */
export function RecordKindChipRow({ value, onChange }: Props) {
  return (
    <div className="kind-chips" role="group" aria-label={t("common.record-filter.group-aria")} data-testid="record-kind-chips">
      {KINDS.map((k) => {
        const on = value === k;
        return (
          <Chip.Root
            key={k}
            variant="solid"
            size="medium"
            aria-pressed={on}
            aria-label={t(`common.record-filter.${k}-aria`)}
            data-checked={on ? "" : undefined}
            data-testid={`record-chip-${k}`}
            onClick={() => onChange(on && k !== "all" ? "all" : k)}
          >
            <Chip.Label data-checked={on ? "" : undefined}>{t(`common.record-filter.${k}`)}</Chip.Label>
          </Chip.Root>
        );
      })}
    </div>
  );
}
