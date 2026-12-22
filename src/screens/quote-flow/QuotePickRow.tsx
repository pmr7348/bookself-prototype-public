import { Badge, Checkbox } from "@seed-design/react";
import type { CSSProperties } from "react";
import { GlyphCheck } from "../../lib/glyphs";

/** Shift 를 누른 채 눌렀는가 — 누르기 직전에 읽어 둔다(Shift 범위는 읽은 순서로 사이 모두 · 같은 묶음 안에서만 · design-rules 0-15b ⑤ · 0-16c) */
export const SHIFT = { current: false };

type Props = {
  text: string;
  on: boolean;
  /** 고른 면이 이어지는 경계 — 같은 문단 · 같은 묶음 안에서만 센다 */
  first: boolean;
  last: boolean;
  kind: "body" | "header" | "faint";
  aria: string;
  testId: string;
  /** 「이어지는 글」 표시 (본문 문장만) */
  cut?: { label: string; testId: string };
  style?: CSSProperties;
  /** 문단 전체 고르기 계단 — 늦추는 단계(0~3) */
  sweep?: number;
  onToggle: () => void;
};

/** 고르는 행 하나 — 본문 문장 · 쪽 머리말 조각 · 흐린 조각이 같은 부품 · 같은 크기다 (글자 크기 · 굵기를 줄이지 않는다 · design-rules 0-16c) */
export function QuotePickRow({ text, on, first, last, kind, aria, testId, cut, style, sweep, onToggle }: Props) {
  return (
    <li className="qp-row" style={style}>
      <Checkbox.Root
        className="qp-line"
        variant="square"
        tone="neutral"
        checked={on}
        data-faint={kind === "faint" ? "" : undefined}
        data-first={on && first ? "" : undefined}
        data-last={on && last ? "" : undefined}
        data-sweep={sweep}
        onClickCapture={(e) => {
          SHIFT.current = e.shiftKey;
        }}
        onCheckedChange={onToggle}
        aria-label={aria}
        data-testid={testId}
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control>
          <Checkbox.Indicator checked={<span className="qp-tick">{GlyphCheck}</span>} />
        </Checkbox.Control>
        <span className="qp-line__col">
          <Checkbox.Label className="qp-line__text">{text}</Checkbox.Label>
          {cut && (
            <Badge variant="outline" tone="neutral" size="medium" className="qp-cut" data-testid={cut.testId}>
              {cut.label}
            </Badge>
          )}
        </span>
      </Checkbox.Root>
    </li>
  );
}
