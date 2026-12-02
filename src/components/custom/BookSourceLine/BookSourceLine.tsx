import { t } from "../../../lib/content";
import { GlyphChevronRight } from "../../../lib/glyphs";
import "./BookSourceLine.css";

type Props = {
  variant: "yes24" | "kakao" | "plain";
  /** 링크 주소 — plain 은 없다 */
  href?: string;
  /** plain 의 저장된 출처 이름 (content common.provider.*) */
  sourceName: string;
};

/**
 * 책 관리 창(시트 · 패널) 맨 아래 출처 한 줄 (design-rules 1-3e) — 예스24 · 카카오는 새 탭 링크, plain 은 링크 없는 글자.
 * 눌러도 창 · 고른 값이 그대로다(preventDefault 없이 새 탭만). 세 변형이 같은 자리 · 같은 높이를 쓴다.
 */
export function BookSourceLine({ variant, href, sourceName }: Props) {
  const testId = `book-source-${variant}`;
  if (variant === "plain" || !href) {
    return (
      <div className="source-line" data-testid={testId} data-variant="plain">
        <span className="source-line__text">{t("common.manage.source-plain", { source: sourceName })}</span>
      </div>
    );
  }
  return (
    <div className="source-line" data-testid={testId} data-variant={variant}>
      <a className="source-line__link" href={href} target="_blank" rel="noopener noreferrer" aria-label={t(`common.manage.source-${variant}-aria`)}>
        <span className="source-line__text">{t(`common.manage.source-${variant}`)}</span>
        <span className="source-line__arrow" aria-hidden="true">
          {GlyphChevronRight}
        </span>
      </a>
    </div>
  );
}
