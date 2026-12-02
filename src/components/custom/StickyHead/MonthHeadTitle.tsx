import { Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { GlyphChevronDown } from "../../../lib/glyphs";

type Props = {
  year: number;
  month: number;
  /** 월 구간 키(「2026-11」) — 시트 · 이동이 이 값으로 머리를 찾는다 */
  monthKey: string;
  /** 누를 수 있는가 — 메모가 있는 달이 2개 이상일 때만 (usability:행동유도성 · design-rules 0-10e) */
  openable: boolean;
  /** 이 머리가 위에 붙어 있다 — testid 가 memo-month-open-stuck 으로 바뀐다(복제 없음) */
  stuck: boolean;
  /** 달 목록 시트가 이 머리에서 열려 있다 — 펼침 표시가 돈다 */
  sheetOpen: boolean;
  /** 방금 이동해 도착한 머리 — 면이 잠깐 강조되고 data-landed 가 남는다 */
  landed: boolean;
  /** 가려진 보기 — 같은 testid 가 둘 겹치지 않게 testid 를 달지 않는다 */
  quiet?: boolean;
  onOpen: (button: HTMLButtonElement) => void;
};

/** 월 머리 안의 글 — 달이 2개 이상이면 글 + 펼침 표시가 한 덩어리 버튼, 달이 하나뿐이면 글만 (design-rules 0-10e) */
export function MonthHeadTitle({ year, month, monthKey, openable, stuck, sheetOpen, landed, quiet = false, onOpen }: Props) {
  const label = t("common.memo-feed.month-head", { year, month });
  return (
    <Text as="h2" className="memo-feed__month-title" textStyle="t4Regular" color="fg.neutral">
      {openable ? (
        <span className="mk-month" data-landed={landed ? "" : undefined} data-testid={landed && !quiet ? "memo-month-landed" : undefined}>
          <button
            type="button"
            className="mk-month__btn"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            aria-label={t("common.memo-month.open-aria", { year, month })}
            data-testid={quiet ? undefined : stuck ? "memo-month-open-stuck" : "memo-month-open"}
            data-month={monthKey}
            onClick={(e) => onOpen(e.currentTarget)}
          >
            <span>{label}</span>
            <span className="mk-month__chev" data-open={sheetOpen ? "" : undefined} aria-hidden="true">
              {GlyphChevronDown}
            </span>
          </button>
        </span>
      ) : (
        label
      )}
    </Text>
  );
}
