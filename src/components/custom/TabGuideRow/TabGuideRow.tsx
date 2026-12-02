import { GlyphChevronRight } from "../../../lib/glyphs";
import "./TabGuideRow.css";

type Props =
  | { variant: "info"; children: string }
  | { variant: "link"; children: string; onClick: () => void; "aria-label": string; testId?: string };

/** 책 목록 막대 안 칩 줄 자리(높이 x9)를 칩이 없는 탭에서 채우는 한 줄 — 글자만 = 안내(눌림 없음) · 글자 + › = 링크 (design-rules 1-2) */
export function TabGuideRow(props: Props) {
  if (props.variant === "info")
    return (
      <p className="tab-guide tab-guide--info" data-testid="tab-guide">
        <span className="tab-guide__text">{props.children}</span>
      </p>
    );
  return (
    <div className="tab-guide tab-guide--link">
      <button type="button" className="tab-guide__btn" onClick={props.onClick} aria-label={props["aria-label"]} data-testid={props.testId ?? "tab-guide"}>
        <span className="tab-guide__text">{props.children}</span>
        <span className="tab-guide__chev" aria-hidden="true">
          {GlyphChevronRight}
        </span>
      </button>
    </div>
  );
}
