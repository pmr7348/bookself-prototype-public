import { Text } from "@seed-design/react";
import { GlyphEqual, GlyphSpark, GlyphTrendDown, GlyphTrendUp } from "../../../lib/glyphs";
import "./YearInsightCard.css";

export type InsightVariant = "up" | "same" | "down" | "single";
type Props = { variant: InsightVariant; text: string };

const GLYPH = { up: GlyphTrendUp, same: GlyphEqual, down: GlyphTrendDown, single: GlyphSpark } as const;

/** 해석 한 줄 카드 — 아이콘 원 + 비교 문장. 늘었을 때만 브랜드 톤, 나머지는 중립(경고색 없음) */
export function YearInsightCard({ variant, text }: Props) {
  return (
    <div className="year-insight" data-variant={variant} data-testid="year-insight-card">
      <span className="year-insight__icon">{GLYPH[variant]}</span>
      <Text as="p" className="year-insight__text" textStyle="t4Medium" color="fg.neutral">
        {text}
      </Text>
    </div>
  );
}
