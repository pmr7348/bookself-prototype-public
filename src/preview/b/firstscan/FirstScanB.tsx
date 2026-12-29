// 시안 B 「두 갈래 길」 — 책이 없는 순간을 위한 두 번째 길을 같은 폭의 행 카드로. 문구는 content.json 키 그대로
import { ActionButton, Icon, Text } from "@seed-design/react";
import { BooksFrame } from "../../shared/firstscan/Frame";
import { EmptyState } from "../../../components/custom/EmptyState/EmptyState";
import { HeroVisual } from "../../../components/custom/HeroVisual/HeroVisual";
import { t } from "../../../lib/content";
import { GlyphChevronRight, GlyphSearch } from "../../../lib/glyphs";
import "./b-first.css";

export default function FirstScanB() {
  return (
    <BooksFrame>
      <EmptyState className="fsb" testId="first-scan-state" art={<HeroVisual src="books--first-scan" size="hero" />} title={t("screens.books.first-scan.title")} description={t("screens.books.first-scan.description")}>
        <div className="fsb__col">
          <ActionButton variant="brandSolid" size="large" className="fsb__main" onClick={() => (location.search = "?screen=register")} data-testid="start-first-scan">
            {t("screens.books.first-scan.start-first-scan")}
          </ActionButton>
          {/* 두 번째 길: 안내가 카드 안에 들어가 한 번에 눌린다 — 면은 중립 · 초록 없음 */}
          <button type="button" className="fsb__card" onClick={() => (location.search = "?screen=search&focus=1")} data-testid="start-title-register">
            <span className="fsb__chip" aria-hidden="true">
              <Icon svg={GlyphSearch} />
            </span>
            <span className="fsb__txt">
              <Text as="span" textStyle="t5Bold" color="fg.neutral">
                {t("screens.books.first-scan.start-title-register")}
              </Text>
              <Text as="span" textStyle="t3Regular" color="fg.neutralMuted" data-testid="first-scan-title-hint">
                {t("screens.books.first-scan.first-scan-title-hint")}
              </Text>
            </span>
            <Icon className="fsb__go" svg={GlyphChevronRight} />
          </button>
        </div>
      </EmptyState>
    </BooksFrame>
  );
}
