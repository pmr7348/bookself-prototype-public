import { Chip } from "@seed-design/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { GlyphCheck, GlyphPlus } from "../../../lib/glyphs";
import { motionOff, tokenMs } from "../../../lib/hooks";
import "./ChapterChipRow.css";

type Props = {
  /** 앞에서부터 보이는 순서 — 최대 4개 · 최근 고친 순 · 같은 글은 하나 · 입력 중 첫 숫자가 같은 칩이 맨 앞 */
  chapters: string[];
  /** 지금 챕터 칸 값 — 같은 글 칩이 선택됨 모양 */
  value: string;
  /** 칸에 그대로 넣고 포커스는 본문 칸으로 */
  onPick: (chapter: string) => void;
  /** 이 줄 위 보조 줄이 나타나거나 사라질 때 바뀌는 값 — 줄이 자기 자리로 미끄러져 간다 */
  slideKey?: string;
  /** 「다음 장」 제안 글 — 입력을 열 때 한 번 정해져 고정된다(칸 값이 바뀌어도 이 글 · 자리 · 있고 없음이 바뀌지 않는다). 없으면 칩 · 구분선 없음 (design-rules 0-9f) */
  next?: string | null;
};

/** 다음 장 칩의 data-chip 값 — 기존 칩 글과 겹치지 않는 표시 */
const NEXT_KEY = "next-chip";

/**
 * 「이 책에서 쓴 챕터」 칩 줄 — SEED Chip(outlineWeak · medium)을 가로 한 줄로 넘기는 줄 (design-rules 1-15 E2 ④)
 * 한 줄 · 가로 넘김 · 가장자리 흐림 · 칩 경계 맞춤 · 순서가 바뀌면 가로 위치를 처음으로 되돌리고 칩이 제 자리로 미끄러진다 · 선택됨 = 옅은 면 + 선 + 앞 체크
 */
export function ChapterChipRow({ chapters, value, onPick, slideKey = "", next = null }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ more: false, less: false });
  const prev = useRef<{ order: string; value: string; slide: string; top: number; left: Map<string, number> } | null>(null);

  const sync = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const more = max > 1 && el.scrollLeft < max - 1;
    const less = el.scrollLeft > 1;
    setEdge((e) => (e.more === more && e.less === less ? e : { more, less }));
  }, []);

  // 첫 그림 뒤에만 글리프 교체 모션이 켜진다 — 입력을 처음 열 때는 칩이 갑자기 생기거나 움직이지 않는다
  const [armed, setArmed] = useState(false);
  const [snap, setSnap] = useState(false);
  useEffect(() => setArmed(true), []);
  const order = chapters.join("\u0001");
  useLayoutEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const before = prev.current;
    const orderChanged = !!before && before.order !== order;
    // 순서가 바뀌면(맞는 칩이 앞으로 올라오거나 입력을 지워 원래 순서로 돌아옴) 가로 위치를 처음으로 즉시 되돌린다 — 올라온 칩이 화면 밖에 남지 않는다
    if (orderChanged) el.scrollLeft = 0;
    const left = new Map<string, number>();
    el.querySelectorAll<HTMLElement>("[data-chip]").forEach((c) => left.set(c.dataset.chip!, c.offsetLeft));
    const top = el.offsetTop;
    if (before && !motionOff()) {
      const selectChanged = before.value !== value;
      const slideChanged = before.slide !== slideKey;
      // 순서 d5 · 선택(칩 폭이 변해 곁 칩이 밀림) d3 · 위 보조 줄이 생기거나 사라져 줄이 내려오거나 올라옴 d5 — transform 만 움직인다
      const ms = orderChanged ? tokenMs("--seed-duration-d5", 250) : tokenMs("--seed-duration-d3", 150);
      const easing = getComputedStyle(el).getPropertyValue("--seed-timing-function-easing").trim() || "ease";
      if (orderChanged || selectChanged) {
        el.querySelectorAll<HTMLElement>("[data-chip]").forEach((c) => {
          const was = before.left.get(c.dataset.chip!);
          if (was === undefined) return;
          const dx = was - c.offsetLeft;
          if (dx) c.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: ms, easing });
        });
      }
      if (slideChanged) {
        const dy = before.top - top;
        if (dy) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: tokenMs("--seed-duration-d5", 250), easing });
      }
    }
    prev.current = { order, value, slide: slideKey, top, left };
    sync();
  });

  useLayoutEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync]);

  if (!chapters.length && !next) return null;
  return (
    <div
      ref={rowRef}
      className="chapter-chips"
      role="group"
      aria-label={t("screens.memo-edit.default.chips-aria")}
      data-more={edge.more ? "" : undefined}
      data-less={edge.less ? "" : undefined}
      data-snap={snap ? "" : undefined}
      onPointerDown={() => setSnap(true)}
      onWheel={() => setSnap(true)}
      onTouchStart={() => setSnap(true)}
      onKeyDown={() => setSnap(true)}
      onScroll={sync}
      data-testid="memo-chapter-chips"
    >
      <div className="chapter-chips__track">
      {next && (
        <>
          {(() => {
            const on = next === value;
            return (
              <Chip.Root
                variant="outlineWeak"
                size="medium"
                className="chapter-chips__chip chapter-chips__chip--next"
                data-chip={NEXT_KEY}
                data-checked={on ? "" : undefined}
                aria-pressed={on}
                aria-label={t(`screens.memo-edit.default.${on ? "chapter-next-chip-selected-aria" : "chapter-next-chip-aria"}`, { chapter: next })}
                onClick={() => onPick(next)}
                data-testid="memo-chapter-chip-next"
              >
                <Chip.Label className="chapter-chips__label" data-checked={on ? "" : undefined}>
                  {/* 앞 표시 자리는 16 한 칸 — 더하기가 같은 자리에서 체크로 바뀌어 칩 폭이 변하지 않는다 */}
                  <span className="chapter-chips__lead" key={on ? "check" : "plus"} data-armed={armed ? "" : undefined} aria-hidden="true">
                    {on ? GlyphCheck : GlyphPlus}
                  </span>
                  <span className="chapter-chips__txt">{t("screens.memo-edit.default.chapter-next-chip", { chapter: next })}</span>
                </Chip.Label>
              </Chip.Root>
            );
          })()}
          <span className="chapter-chips__divider" aria-hidden="true" />
        </>
      )}
      {chapters.map((c, i) => {
        const on = c === value;
        return (
          <Chip.Root
            key={c}
            variant="outlineWeak"
            size="medium"
            className="chapter-chips__chip"
            data-chip={c}
            data-checked={on ? "" : undefined}
            aria-pressed={on}
            aria-label={t(`screens.memo-edit.default.${on ? "chip-selected-aria" : "chip-aria"}`, { chapter: c })}
            onClick={() => onPick(c)}
            data-testid={`memo-chapter-chip-${i + 1}`}
          >
            <Chip.Label className="chapter-chips__label" data-checked={on ? "" : undefined}>
              {on && (
                <span className="chapter-chips__check" aria-hidden="true">
                  {GlyphCheck}
                </span>
              )}
              <span className="chapter-chips__txt">{c}</span>
            </Chip.Label>
          </Chip.Root>
        );
      })}
      </div>
    </div>
  );
}
