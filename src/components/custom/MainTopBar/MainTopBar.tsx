import { Text } from "@seed-design/react";
import type { ReactNode, Ref } from "react";
import { GlyphChevronLeft } from "../../../lib/glyphs";
import { StickyHead } from "../StickyHead/StickyHead";
import "./MainTopBar.css";

type Props = {
  /** default = 스크롤로 사라짐 · back = 위에 붙음(뒤로 + 제목) · camera = 카메라 미리보기 위 반투명 (design-rules 0-4) */
  variant?: "default" | "back" | "camera";
  /** 제목 글자 — 큰 글자 한 칸(t8 bold). titleSlot 이 있으면 쓰지 않는다 */
  title?: string;
  /** 제목 자리를 통째로 바꿈 — books 의 「[표식] 내 서재 N권」 묶음 */
  titleSlot?: ReactNode;
  /** 오른쪽 보조 자리(최대 1개) — 비면 폭 0 */
  right?: ReactNode;
  /** back 변형 — 뒤로 버튼의 낭독 이름 · 동작 · testid */
  backLabel?: string;
  onBack?: () => void;
  backTestId?: string;
  titleTestId?: string;
  className?: string;
  /** back 변형 — 바 아래에 함께 붙는 묶음(일괄 선택 안내) */
  below?: ReactNode;
  rootRef?: Ref<HTMLElement>;
};

/** 메인 5화면 공통 상단 바 — 높이 x14 · 왼쪽 제목 + 오른쪽 보조 자리 · 제목 baseline 은 모든 화면 같은 y (design-rules 0-4) */
export function MainTopBar({ variant = "default", title, titleSlot, right, backLabel, onBack, backTestId, titleTestId, className = "", below, rootRef }: Props) {
  const inverted = variant === "camera";
  const heading =
    titleSlot ?? (
      <Text as="h1" className="main-topbar__title" textStyle={variant === "back" ? "t6Bold" : "t8Bold"} color={inverted ? "fg.neutralInverted" : "fg.neutral"} data-testid={titleTestId}>
        {title}
      </Text>
    );
  const row = (
    <div className="main-topbar__row">
      {variant === "back" && (
        <button type="button" className="main-topbar__back" aria-label={backLabel} data-testid={backTestId} onClick={onBack}>
          {GlyphChevronLeft}
        </button>
      )}
      <div className="main-topbar__text">
        {heading}
        {right}
      </div>
    </div>
  );
  if (variant === "back")
    return (
      <StickyHead className={`main-topbar main-topbar--back ${className}`} testId="main-topbar">
        {row}
        {below}
      </StickyHead>
    );
  return (
    <header ref={rootRef} className={`main-topbar main-topbar--${variant} ${className}`} data-testid="main-topbar">
      {row}
    </header>
  );
}
