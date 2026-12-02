import { ActionButton, Text } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { formatNumber, numberAround, t } from "../../../lib/content";
import { GlyphBook, GlyphChevronRight } from "../../../lib/glyphs";
import { motionOff, tokenMs, useCountUp } from "../../../lib/hooks";
import { navigate } from "../../../lib/router";
import type { ShelfCounts } from "../../../lib/types";
import "./ShelfSummary.css";

type Group = "own" | "borrowed" | "wish";
const GROUPS: Group[] = ["own", "borrowed", "wish"];

type Props = {
  status: "ok" | "error";
  counts?: ShelfCounts;
  /** 서재 전체 0권 — 숫자 0 그대로 · 카운트업 없음 · 보조 링크 */
  empty?: boolean;
  onRetry?: () => void;
  /** 카운트업 · 등장을 건너뜀 — 기본은 ?state= 주소 · 움직임 줄이기 · 이미 한 번 본 방문 */
  skipMotion?: boolean;
};

// 이 세션에서 카운트업을 한 번 보였는가 — 다시 방문하면 최종값 즉시
let countSeen = false;

const go = (to: string) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  navigate(to);
};

/** 칸 세 개 묶음 — 숫자 + 「권」은 한 줄 · 넘치면 숫자 글자를 한 단계씩 줄이고(t11 → t9 → t8 → t7 + 칸 안 좌우 여백 x2) 그래도 넘으면 「권」을 아래 줄로. 세 칸은 같은 단계 (design-rules 0-7a) */
function useTileFit(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const nums = Array.from(el.querySelectorAll<HTMLElement>(".shelf-tile__num"));
      for (let step = 0; step <= 4; step++) {
        el.dataset.step = String(step);
        if (nums.every((n) => n.scrollWidth <= n.clientWidth + 0.5)) break;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [ref]);
}

function TileNum({ children }: { children: ReactNode }) {
  return <span className="shelf-tile__num num">{children}</span>;
}

/** 올라가는 숫자 — 읽기용 최종값(시각적으로 숨김) + 화면용 애니메이션 숫자(aria-hidden). 자리 폭은 최종값 기준 */
function Count({ value, play, order }: { value: number; play: boolean; order: number }) {
  const delay = play ? tokenMs("--seed-duration-d2", 100) * order : 0;
  const shown = useCountUp(value, play, delay);
  return (
    <>
      <span className="sr-only">{formatNumber(value)}</span>
      <span className="shelf-count__live" aria-hidden="true">
        <span className="shelf-count__ghost">{formatNumber(value)}</span>
        <span className="shelf-count__now">{formatNumber(shown)}</span>
      </span>
    </>
  );
}

/** 내 서재 요약 — 칸 3(내 책 · 빌린 책 · 살 책) + 읽는 중 한 줄. 영역 오류일 때는 같은 높이의 오류 면으로 바뀐다 */
export function ShelfSummary({ status, counts, empty = false, onRetry, skipMotion }: Props) {
  if (status === "error" || !counts)
    return (
      <section className="shelf-summary" data-testid="summary-error" aria-labelledby="shelf-title">
        <h2 id="shelf-title" className="sr-only">
          {t("screens.my.summary-error.summary-title")}
        </h2>
        <div className="shelf-error" role="alert">
          <Text as="p" textStyle="t5Medium" color="fg.neutral">
            {t("screens.my.summary-error.title")}
          </Text>
          <ActionButton variant="neutralOutline" size="small" onClick={onRetry} data-testid="retry-summary">
            {t("screens.my.summary-error.retry-summary")}
          </ActionButton>
        </div>
      </section>
    );
  return <ShelfOk counts={counts} empty={empty} skipMotion={skipMotion} />;
}

function ShelfOk({ counts, empty, skipMotion }: { counts: ShelfCounts; empty: boolean; skipMotion?: boolean }) {
  const [still] = useState(() => skipMotion ?? (motionOff() || countSeen || empty));
  useEffect(() => {
    if (!still) countSeen = true;
  }, [still]);
  const play = !still;
  const unit = numberAround("screens.my.default.shelf-count", "count").post;
  const reading = numberAround("screens.my.default.reading-link", "count");
  const tilesRef = useRef<HTMLDivElement>(null);
  useTileFit(tilesRef);
  const emptyAria = (label: string) => t("screens.my.shelf-empty.shelf-aria", { label });
  return (
    <section className="shelf-summary" data-testid="shelf-summary" data-still={still ? "" : undefined} aria-labelledby="shelf-title">
      <h2 id="shelf-title" className="sr-only">
        {t("screens.my.default.summary-title")}
      </h2>
      <div className="shelf-tiles" ref={tilesRef}>
        {GROUPS.map((g, i) => {
          const label = t(`screens.my.default.shelf-${g}-label`);
          return (
            <a
              key={g}
              className="shelf-tile"
              href={empty ? "/books" : `/books?tab=${g}`}
              data-group={g}
              data-testid={`shelf-${g}`}
              style={{ animationDelay: play ? `calc(var(--seed-duration-d2) * ${i})` : undefined }}
              aria-label={empty ? emptyAria(label) : t(`screens.my.default.shelf-${g}-aria`, { count: counts[g] })}
              onClick={go(empty ? "/books" : `/books?tab=${g}`)}
            >
              <span className="shelf-tile__label">
                <span className="shelf-tile__dot" aria-hidden="true" />
                <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                  {label}
                </Text>
              </span>
              <TileNum>
                <Count value={counts[g]} play={play} order={i} />
                <Text as="span" className="shelf-tile__unit" textStyle="t5Medium" color="fg.neutralMuted" aria-hidden="true">
                  {unit}
                </Text>
              </TileNum>
            </a>
          );
        })}
      </div>
      <a
        className="shelf-reading"
        href={empty ? "/books" : "/books?view=reading"}
        data-testid="reading-link"
        style={{ animationDelay: play ? `calc(var(--seed-duration-d2) * 3)` : undefined }}
        aria-label={empty ? t("screens.my.shelf-empty.reading-link-aria") : t("screens.my.default.reading-link-aria", { count: counts.reading })}
        onClick={go(empty ? "/books" : "/books?view=reading")}
      >
        <span className="shelf-reading__ico">
          {GlyphBook}
        </span>
        <Text as="span" className="shelf-reading__label" textStyle="t4Medium" color="fg.neutral">
          {reading.pre.trim()}
        </Text>
        <span className="shelf-reading__num num">
          <Text as="span" textStyle="t4Bold" color="fg.neutral">
            <Count value={counts.reading} play={play} order={3} />
          </Text>
          <Text as="span" textStyle="t4Medium" color="fg.neutralMuted" aria-hidden="true">
            {reading.post}
          </Text>
        </span>
        <span className="shelf-reading__chev" aria-hidden="true">
          {GlyphChevronRight}
        </span>
      </a>
      {empty && (
        <div className="shelf-empty">
          <Text as="p" textStyle="t3Regular" color="fg.neutralMuted">
            {t("screens.my.shelf-empty.hint")}
          </Text>
          <ActionButton variant="ghost" size="small" onClick={() => navigate("/register")} data-testid="go-register">
            {t("screens.my.shelf-empty.go-register")}
          </ActionButton>
        </div>
      )}
    </section>
  );
}
