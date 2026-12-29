// 시안 A 「곁길 한 줄」 — 주 행동 아래에 조용한 글자 단추 하나. 문구는 content.json 키 그대로
import { ActionButton, Icon, Text } from "@seed-design/react";
import { BooksFrame } from "../../shared/firstscan/Frame";
import { EmptyState } from "../../../components/custom/EmptyState/EmptyState";
import { HeroVisual } from "../../../components/custom/HeroVisual/HeroVisual";
import { t } from "../../../lib/content";
import { GlyphChevronRight } from "../../../lib/glyphs";
import "./a-first.css";

export default function FirstScanA() {
  return (
    <BooksFrame>
      <EmptyState className="fsa" testId="first-scan-state" art={<HeroVisual src="books--first-scan" size="hero" />} title={t("screens.books.first-scan.title")} description={t("screens.books.first-scan.description")}>
        <ActionButton variant="brandSolid" size="large" onClick={() => (location.search = "?screen=register")} data-testid="start-first-scan">
          {t("screens.books.first-scan.start-first-scan")}
        </ActionButton>
        {/* 곁길: 안내 한 줄(왜 이 길이 있나) → 글자 단추(눌러서 가는 곳). 면 · 테두리 없음 — 초록은 주 행동 하나뿐 */}
        <div className="fsa__side">
          <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" data-testid="first-scan-title-hint">
            {t("screens.books.first-scan.first-scan-title-hint")}
          </Text>
          <ActionButton variant="ghost" size="medium" className="fsa__link" onClick={() => (location.search = "?screen=search&focus=1")} data-testid="start-title-register">
            {t("screens.books.first-scan.start-title-register")}
            <Icon svg={GlyphChevronRight} />
          </ActionButton>
        </div>
      </EmptyState>
    </BooksFrame>
  );
}
