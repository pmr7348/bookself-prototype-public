// search.default-first — 등록 이력이 없는 동안 안내 한 줄만 search-hint-first 로 바뀐다 (새 레이아웃 없음 · 두 안 공통)
import { ActionButton, Icon, TextField } from "@seed-design/react";
import { AppShell } from "../../../app/AppShell";
import { EmptyState } from "../../../components/custom/EmptyState/EmptyState";
import { MainTopBar } from "../../../components/custom/MainTopBar/MainTopBar";
import { StickyHead } from "../../../components/custom/StickyHead/StickyHead";
import { t } from "../../../lib/content";
import { GlyphScanFrame, GlyphSearch } from "../../../lib/glyphs";
import { PeakArt } from "../../../lib/PeakArt";
import "../../../screens/search/search.css";

/** ?focus=1 — 책 화면의 「제목으로 찾아 등록」에서 넘어오면 입력 칸에 커서가 들어간다 */
const focused = new URLSearchParams(location.search).has("focus");

export default function SearchFirst() {
  return (
    <AppShell current="search">
      <div className="screen screen--bar search">
        <MainTopBar title={t("screens.search.default.screen-title")} />
        <StickyHead className="search__sticky" showLine={false}>
          <div className="search__bar">
            <TextField.Root className="search__field" size="large">
              <TextField.PrefixIcon svg={GlyphSearch} />
              <TextField.Input type="search" enterKeyHint="search" autoFocus={focused} aria-label={t("screens.search.default.search-placeholder")} placeholder={t("screens.search.default.search-placeholder")} />
            </TextField.Root>
            <ActionButton variant="neutralWeak" size="medium" layout="iconOnly" aria-label={t("screens.search.default.scan-entry")}>
              <Icon svg={GlyphScanFrame} />
            </ActionButton>
          </div>
        </StickyHead>
        <div className="search__start-wrap">
          <EmptyState className="search__start" testId="search-start" art={<PeakArt art="start" />} title={t("screens.search.default.start-title")} description={t("screens.search.default-first.search-hint-first")}>
            <ActionButton variant="neutralWeak" size="medium">
              {t("screens.search.empty.go-register-isbn")}
            </ActionButton>
          </EmptyState>
        </div>
      </div>
    </AppShell>
  );
}
