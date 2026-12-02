import { Skeleton, Text } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { formatNumber, numberAround, t } from "../../../lib/content";
import { GlyphChevronRight } from "../../../lib/glyphs";
import { motionOff, tokenMs, toMs, useCountUp } from "../../../lib/hooks";
import { MainTopBar } from "../MainTopBar/MainTopBar";
import "./BookListHeader.css";

type Props = {
  /** 서재 전체 권수 (탭과 무관) — null 이면 불러오는 중 */
  total: number | null;
  /** 지금 읽는 중 권수 — 0 이면 진입점을 그리지 않는다 */
  readingCount: number;
  /** 진입점 — books ?view=reading */
  onOpenReading: () => void;
  /** 권수를 모를 때(불러오기 실패) — 표식 + 라벨 「내 서재」를 큰 글자 한 칸으로 · 숫자 · 단위 · 진입점 없음 (design-rules 0-4b) */
  labelOnly?: boolean;
};

type Phase = "none" | "shown" | "out";

/** 화면 머리 — 한 줄(높이 x12): 「내 서재 N권」(아랫선 정렬) + 오른쪽 「지금 읽는 중 N권 ›」 진입점. 그림 없음 (design-rules 0-1a) */
export function BookListHeader({ total, readingCount, onOpenReading, labelOnly = false }: Props) {
  const shown = useCountUp(total ?? 0, total !== null);
  const unit = t("screens.books.default.list-header-unit");
  const around = numberAround("screens.books.default.reading-entry", "count");
  const rootRef = useRef<HTMLElement>(null);

  // 진입점 — N 이 0 이 되면 토스트 다음 순서로 접히며 사라지고(숫자가 0 으로 바뀌어 보이는 단계 없음), 0 → 1 은 거꾸로 들어온다
  const [phase, setPhase] = useState<Phase>(readingCount > 0 ? "shown" : "none");
  const [enter, setEnter] = useState(false);
  const lastN = useRef(readingCount);
  if (readingCount > 0) lastN.current = readingCount;
  const prev = useRef({ total, count: readingCount });
  const heightBefore = useRef(0);
  useEffect(() => {
    const was = prev.current;
    prev.current = { total, count: readingCount };
    // 불러오기가 끝나는 순간(total null → 값)은 변화가 아니다 — 모션 없이 바로 그린다
    if (was.total === null || total === null) {
      setPhase(readingCount > 0 ? "shown" : "none");
      return;
    }
    if (readingCount > 0) {
      if (was.count === 0 && !motionOff()) {
        setEnter(true);
        const id = window.setTimeout(() => setEnter(false), tokenMs("--seed-duration-d5", 250) + 50);
        setPhase("shown");
        return () => window.clearTimeout(id);
      }
      setPhase("shown");
      return;
    }
    if (was.count > 0) {
      if (motionOff()) {
        setPhase("none");
        return;
      }
      heightBefore.current = rootRef.current?.offsetHeight ?? 0;
      setPhase("out");
      // 지연(토스트가 먼저 들어온 뒤 d3) + 나가는 길이 d4
      const ms = tokenMs("--seed-duration-d4", 200) + tokenMs("--seed-duration-d3", 150) + tokenMs("--seed-duration-d4", 200);
      const id = window.setTimeout(() => setPhase("none"), ms);
      return () => window.clearTimeout(id);
    }
    setPhase("none");
  }, [total, readingCount]);

  // 진입점이 다음 줄에 있었다면 그 줄이 접히는 순간 아래 요소가 FLIP 으로 올라온다(transform 만 · d5 · easing). 한 줄이었으면 높이가 그대로라 움직임 없음
  useLayoutEffect(() => {
    if (phase !== "none" || !heightBefore.current) return;
    const root = rootRef.current;
    const delta = heightBefore.current - (root?.offsetHeight ?? 0);
    heightBefore.current = 0;
    if (!root || delta <= 0 || motionOff()) return;
    const cs = getComputedStyle(root);
    const duration = toMs(cs.getPropertyValue("--seed-duration-d5"), 250);
    const easing = cs.getPropertyValue("--seed-timing-function-easing").trim() || "ease";
    for (let el = root.nextElementSibling; el; el = el.nextElementSibling) el.animate([{ transform: `translateY(${delta}px)` }, { transform: "none" }], { duration, easing });
  }, [phase]);

  const go = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onOpenReading();
  };

  const txt = (
    <div className="list-header__txt">
      <span className="list-header__mark" aria-hidden="true" />
      {labelOnly ? (
        <Text as="span" textStyle="t8Bold" color="fg.neutral" data-testid="list-header-label">
          {t("screens.books.default.list-header-label")}
        </Text>
      ) : (
        <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
          {t("screens.books.default.list-header-label")}
        </Text>
      )}
      {!labelOnly &&
        (total === null ? (
          <span className="list-header__num list-header__num--sk op-display-number" aria-hidden="true">
            <Skeleton className="list-header__sk" width="var(--seed-dimension-x16)" height="lineHeight.t8" radius="8" />
          </span>
        ) : (
          <>
            <span className="list-header__num op-display-number" data-testid="shelf-count">
              {formatNumber(shown)}
            </span>
            <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
              {unit}
            </Text>
          </>
        ))}
    </div>
  );
  const entry =
    !labelOnly && total !== null && phase !== "none" ? (
      <a
        className="reading-entry"
        href="/books?view=reading"
        data-testid="reading-entry"
        data-phase={phase === "out" ? "out" : enter ? "in" : undefined}
        aria-label={t("screens.books.default.reading-entry-aria", { count: lastN.current })}
        aria-hidden={phase === "out" ? true : undefined}
        tabIndex={phase === "out" ? -1 : undefined}
        onClick={go}
      >
        <Text as="span" textStyle="t4Medium" color="fg.neutral" className="reading-entry__label">
          {around.pre}
          <b key={lastN.current} className="reading-entry__n num">
            {formatNumber(lastN.current)}
          </b>
          {around.post}
        </Text>
        <span className="reading-entry__chev" aria-hidden="true">
          {GlyphChevronRight}
        </span>
      </a>
    ) : null;
  return <MainTopBar rootRef={rootRef} titleSlot={txt} right={entry} />;
}
