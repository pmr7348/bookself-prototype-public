import { ActionButton, ProgressCircle, Text, TextField } from "@seed-design/react";
import type { KeyboardEvent, RefObject } from "react";
import { t } from "../../../lib/content";
import { GlyphClose, GlyphMemoFind } from "../../../lib/glyphs";
import { StickyHead } from "../StickyHead/StickyHead";
import "./MemoSearchBar.css";

export type CountSlot = { kind: "recent-label" } | { kind: "count"; count: number } | { kind: "none" };

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Enter — 찾기 확정(키보드 내려감 · 입력 · 검색어 그대로) */
  onSubmit: () => void;
  /** 칸만 비우고 입력에 포커스를 남긴다 */
  onClear: () => void;
  onClose: () => void;
  /** 고쳐 치는 중 — 0.3초 뒤에 입력 칸 안에 진행 표시가 나타난다 */
  busy: boolean;
  /** 개수 칸의 쓰임 — 결과 = 「메모 n개」 · 최근 = 「최근 검색어」 · 그 밖 = 비움 (높이는 늘 같다) */
  slot: CountSlot;
  inputRef: RefObject<HTMLInputElement | null>;
  /** 닫히는 중 — 투명도로 나간다 */
  leaving?: boolean;
};

/**
 * 메모 찾기 고정 머리 — 검색 줄(입력 · 칸 안 지우기 · 「닫기」 글자) + 아래 개수 칸을 한 덩어리로 위에 붙인다 (design-rules 0-10a · 0-10b).
 * 높이 = 56 + 34 = --op-search-head-h 로 상태가 바뀌어도 변하지 않는다. 결과가 그 밑으로 스크롤되면 아래 1px 선이 켜진다(StickyHead).
 */
export function MemoSearchBar({ value, onChange, onSubmit, onClear, onClose, busy, slot, inputRef, leaving = false }: Props) {
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSubmit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };
  return (
    <StickyHead className="msb" testId="memo-search-head">
      <div className="msb__inner" data-leaving={leaving ? "" : undefined}>
        <div className="msb__bar" role="search" data-testid="memo-search-bar">
          <div className="msb__field-wrap">
            <TextField.Root className="msb__field" size="large">
              <TextField.PrefixIcon svg={GlyphMemoFind} />
              <TextField.Input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label={t("common.memo-search.input-aria")}
                placeholder={t("common.memo-search.input-placeholder")}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={onKey}
                data-testid="memo-search-input"
              />
            </TextField.Root>
            {busy && value && (
              <span className="msb__busy" aria-hidden="true">
                <ProgressCircle.Root tone="neutral" size="24">
                  <ProgressCircle.Track />
                  <ProgressCircle.Range />
                </ProgressCircle.Root>
              </span>
            )}
            {value && (
              <button type="button" className="msb__clear" aria-label={t("common.memo-search.clear-aria")} onClick={onClear} onMouseDown={(e) => e.preventDefault()} data-testid="memo-search-clear">
                <span className="msb__clear-ico" aria-hidden="true">
                  {GlyphClose}
                </span>
              </button>
            )}
          </div>
          <ActionButton variant="ghost" size="medium" className="msb__close" onClick={onClose} aria-label={t("common.memo-search.close-aria")} data-testid="memo-search-close">
            {t("common.action.close")}
          </ActionButton>
        </div>
        <div className="msb__count" aria-live={slot.kind === "count" ? "polite" : undefined}>
          {slot.kind === "recent-label" && (
            <Text as="span" textStyle="t3Medium" color="fg.neutralMuted" data-testid="memo-search-recent-title">
              {t("common.memo-search.recent-title")}
            </Text>
          )}
          {slot.kind === "count" && (
            <Text as="span" className="msb__count-txt" textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-search-count">
              {t("common.memo-search.count", { count: slot.count })}
            </Text>
          )}
        </div>
      </div>
    </StickyHead>
  );
}
