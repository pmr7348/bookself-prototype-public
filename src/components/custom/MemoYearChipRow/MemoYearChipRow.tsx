import { ActionChip } from "@seed-design/react";
import { useLayoutEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { GlyphChevronLeft, GlyphChevronRight } from "../../../lib/glyphs";
import "./MemoYearChipRow.css";

type Props = {
  /** 메모가 있는 해(최근 해부터) */
  years: number[];
  /** 지금 위치 — 맨 위 연도 머리의 해 · 칩을 눌러 이동한 뒤 직접 스크롤하기 전까지는 누른 칩(pinned) */
  current: number;
  pinned: boolean;
  onPick: (year: number) => void;
};

/**
 * 달 목록 시트 제목 아래 고정 연도 칩 줄 — 거르기가 아니라 색인: 지금 위치는 옅은 면 + 글자 아래 띠(체크 · 선 없음) · aria-current="location" (design-rules 0-10m ①).
 * 가로 스크롤 · 끝에 닿지 않은 쪽에 흐림 + 화살표 · 열릴 때 지금 위치 칩이 보이게 즉시 맞춘다.
 */
export function MemoYearChipRow({ years, current, pinned, onPick }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  /** 칩이 줄 폭을 넘는가 — 넘을 때만 양쪽에 화살표 자리(32)를 따로 두어 칩 글자 위에 겹치지 않게 한다 */
  const [over, setOver] = useState(false);
  const measure = () => {
    const el = ref.current;
    if (!el) return;
    setOver(el.scrollWidth > (box.current?.clientWidth ?? el.clientWidth) + 1);
    setEdge({ left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 });
  };
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.querySelector<HTMLElement>('[aria-current="location"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" as ScrollBehavior });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  // 지금 위치가 바뀌면 그 칩이 보이게 줄을 옮긴다
  useLayoutEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-current="location"]')?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }, [current]);
  const oldest = years[years.length - 1];
  const nudge = (dir: -1 | 1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div className="myc" ref={box} data-over={over ? "" : undefined} data-pinned={pinned ? "" : undefined}>
      <div className="myc__row" ref={ref} role="group" aria-label={t("common.memo-month.year-chips-aria")} onScroll={measure} data-testid="memo-month-year-chips">
        {years.map((y) => {
          const here = y === current;
          return (
            <ActionChip
              key={y}
              size="medium"
              className="myc__chip"
              aria-current={here ? "location" : undefined}
              aria-label={t(here ? "common.memo-month.year-chip-current-aria" : "common.memo-month.year-chip-aria", { year: y })}
              data-here={here ? "" : undefined}
              data-testid={y === oldest ? "memo-month-year-chip-oldest" : here ? "memo-month-year-chip-current" : "memo-month-year-chip"}
              onClick={() => onPick(y)}
            >
              <span className="myc__txt">{t("common.memo-month.year-chip", { year: y })}</span>
            </ActionChip>
          );
        })}
      </div>
      {over && (
        <button type="button" className="myc__arrow" data-side="left" data-off={edge.left ? undefined : ""} aria-hidden="true" tabIndex={-1} onClick={() => nudge(-1)}>
          {GlyphChevronLeft}
        </button>
      )}
      {over && (
        <button type="button" className="myc__arrow" data-side="right" data-off={edge.right ? undefined : ""} aria-hidden="true" tabIndex={-1} onClick={() => nudge(1)}>
          {GlyphChevronRight}
        </button>
      )}
    </div>
  );
}
