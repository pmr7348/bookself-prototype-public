import { ActionButton, Icon, Text } from "@seed-design/react";
import { useEffect } from "react";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { HeroVisual } from "../../components/custom/HeroVisual/HeroVisual";
import { recordFirstStep } from "../../lib/firstStep";
import { t } from "../../lib/content";
import { GlyphChevronRight } from "../../lib/glyphs";
import { navigate } from "../../lib/router";

/** 첫 책 스캔 안내(books.first-scan) — 주 행동 아래 안내 한 줄 + 글자 단추 「제목으로 찾아 등록」 (design-rules 0-17b · 선택 A) */
export function FirstScanGuide() {
  // 측정: 첫 안내가 열림 — 세션마다 1번
  useEffect(() => recordFirstStep("first_guide_seen", "books", undefined, { oncePerSession: true }), []);
  return (
    <EmptyState className="first-scan" testId="first-scan-state" art={<HeroVisual src="books--first-scan" size="hero" />} title={t("screens.books.first-scan.title")} description={t("screens.books.first-scan.description")}>
      <ActionButton
        variant="brandSolid"
        size="large"
        onClick={() => {
          recordFirstStep("scan_start", "books");
          navigate("/register");
        }}
        data-testid="start-first-scan"
      >
        {t("screens.books.first-scan.start-first-scan")}
      </ActionButton>
      <div className="first-scan__side">
        <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" className="first-scan__hint" data-testid="first-scan-title-hint">
          {t("screens.books.first-scan.first-scan-title-hint")}
        </Text>
        <ActionButton
          variant="ghost"
          size="medium"
          className="first-scan__link"
          onClick={() => {
            recordFirstStep("title_find_start", "books");
            // 검색 화면으로 가서 입력 칸에 바로 커서 — 진입 표지 ?focus=1 (design-rules 0-17b 동작)
            navigate("/search?focus=1");
          }}
          data-testid="start-title-register"
        >
          <span className="first-scan__link-label">{t("screens.books.first-scan.start-title-register")}</span>
          <Icon svg={GlyphChevronRight} />
        </ActionButton>
      </div>
    </EmptyState>
  );
}

/** 측정: 등록 이력 없는 사람이 빌린 책 · 사고 싶은 책 탭의 빈 안내를 엶 — 화면에는 아무것도 그리지 않는다 */
export function EmptyTabSeen({ tab }: { tab: "borrowed" | "wish" }) {
  useEffect(() => recordFirstStep("empty_tab_seen", "books", tab), [tab]);
  return null;
}
