import type { Ref } from "react";
import { t } from "../../../lib/content";
import { GlyphChevronLeft, GlyphChevronRight } from "../../../lib/glyphs";
import "./MemoScreenBar.css";

type Props = {
  /** 목록 = 책 제목 · 입력 = 모드 제목 */
  title: string;
  /** 입력 = 책 제목(한 줄 말줄임) */
  subtitle?: string;
  onBack: () => void;
  backLabel: string;
  backTestId: string;
  /** 본문이 바 밑으로 들어가면 아래 1px 선 */
  scrolled?: boolean;
  titleRef?: Ref<HTMLHeadingElement>;
  /** 목록 변형만 — 책 제목 줄을 누르면 그 책의 책 관리 (제목 + 「›」 한 묶음 · design-rules 1-16 G) */
  onTitlePress?: () => void;
};

/** 메모 화면 위쪽 바 — 왼쪽 뒤로 화살표 · 가운데 제목(한 줄 또는 두 줄) · 오른쪽 비움 (design-rules 1-15 B) */
export function MemoScreenBar({ title, subtitle, onBack, backLabel, backTestId, scrolled = false, titleRef, onTitlePress }: Props) {
  return (
    <header className="memo-bar" data-scrolled={scrolled ? "" : undefined} data-testid="memo-screen-bar">
      <div className="memo-bar__in inset-column">
      <button type="button" className="memo-bar__back" aria-label={backLabel} data-testid={backTestId} onClick={onBack}>
        {GlyphChevronLeft}
      </button>
      <div className="memo-bar__titles">
        <h1 className="memo-bar__title" ref={titleRef} tabIndex={-1}>
          {onTitlePress ? (
            <button type="button" className="memo-bar__title-row" aria-label={t("common.memo.title-row-aria", { title })} onClick={onTitlePress} data-testid="memo-list-title-row">
              <span className="memo-bar__title-txt">{title}</span>
              <span className="memo-bar__title-chev" aria-hidden="true">
                {GlyphChevronRight}
              </span>
            </button>
          ) : (
            title
          )}
        </h1>
        {subtitle && <p className="memo-bar__sub">{subtitle}</p>}
      </div>
      </div>
    </header>
  );
}
