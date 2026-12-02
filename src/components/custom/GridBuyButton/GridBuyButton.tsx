import { ActionButton, Icon } from "@seed-design/react";
import { t } from "../../../lib/content";
import { GlyphBag } from "../../../lib/glyphs";
import { stagger } from "../../../lib/stagger";
import "./GridBuyButton.css";

/** 살 책 격자 카드의 구매 버튼 — 보이는 32 · 눌림 영역 44×44 · 새 탭 링크. 카드 본체의 형제 요소라 책 관리 창을 열지 않는다 */
export function GridBuyButton({ index, bookId, title, href, destination }: { index: number; bookId: string; title: string; href: string; /** 행선지 — 아이콘은 같고 접근성 이름만 다르다 */ destination: "yes24" | "yes24-search" }) {
  const hintId = `buy-hint-${bookId}`;
  return (
    <ActionButton asChild variant="neutralSolid" size="xsmall" layout="iconOnly" className="grid-buy" style={stagger(index, "d1", "d4")}>
      <a href={href} target="_blank" rel="noopener noreferrer" data-testid="buy-link" aria-label={t(`screens.books.wish-tab-grid.buy-link-${destination}`, { title })} aria-describedby={hintId}>
        <Icon svg={GlyphBag} />
        <span id={hintId} className="sr-only">
          {t("screens.books.wish-tab-grid.buy-link-hint")}
        </span>
      </a>
    </ActionButton>
  );
}
