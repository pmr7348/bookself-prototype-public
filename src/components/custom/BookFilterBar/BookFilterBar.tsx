import { ActionChip, Chip, Skeleton, Tabs } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { t } from "../../../lib/content";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { GlyphClose } from "../../../lib/glyphs";
import { statusLabel, tabLabel } from "../../../lib/labels";
import type { FilterId, TabId } from "../../../lib/types";
import { StickyHead } from "../StickyHead/StickyHead";
import { TabGuideRow } from "../TabGuideRow/TabGuideRow";
import "./BookFilterBar.css";

const TABS: TabId[] = ["own", "borrowed", "wish"];
/** 독서 상태 칩 — 칩 줄은 이 다섯(전체 + 넷)만 · 「기록」은 머리 줄 토글이다 (design-rules 0-1b · 1-16 I) */
const FILTERS = ["before", "reading", "done", "read_not_owned"] as const;

type Props = {
  tab: TabId;
  onTab: (tab: TabId) => void;
  filter: FilterId | null;
  onFilter: (filter: FilterId | null) => void;
  /** 칩 줄 자리(높이 x9) — none: 자리 없음(책 0권 · 오류) · loading: 자리표시 · ready: 칩 줄 또는 안내 줄 · 칩은 「내 책」 탭에 책이 있을 때만 */
  slot: "none" | "loading" | "ready";
  hasChips: boolean;
  /** 빌린 책 안내 줄 — 내 책 「없지만 읽음」으로 옮긴다(같은 화면 안 · history 를 쌓지 않는다 · rv-77) */
  onBorrowedGuide: () => void;
  /** 「기록」 토글 켜짐 여부 — 칩 줄의 「기록 ✕」 표시 판단에만 쓴다(토글 자체는 머리 줄 · design-rules 1-16 I) */
  recordOn: boolean;
  /** 개수 줄(머리 줄)이 막대 뒤로 완전히 가려졌는가 — 감시는 책 화면이 한다 */
  headHidden: boolean;
  /** 「기록 ✕」를 눌렀을 때 — 토글을 끈다 */
  onRecordOff: () => void;
};

/** 「기록 ✕」가 떠 있는 동안 칩 줄 끝 여백 = 감싼 면(왼쪽 덮개 x2 + 표시 + 오른쪽 여백) 실측 폭 하나 — 규칙 식 16 + 표시 폭 + 8 과 같은 값(감싼 면 − x2 + x2). 안쪽 여백과 스크롤 맞춤 여백이 같은 값 (rv-193 · rv-197) */
const endStyle = (offW: number): CSSProperties => {
  const end = `${offW}px`;
  return { paddingInlineEnd: end, scrollPaddingInlineEnd: end };
};

/** 칩이 없는 탭의 안내 줄 — 빌린 책은 내 책 「없지만 읽음」 필터로 가는 링크, 사고 싶은 책은 정보 줄 (design-rules 1-2 · ft-11) */
function Guide({ tab, onBorrowedGuide }: { tab: TabId; onBorrowedGuide: () => void }) {
  if (tab === "borrowed")
    return (
      <TabGuideRow variant="link" aria-label={t("screens.books.default.guide-borrowed-aria")} testId="borrowed-guide-link" onClick={onBorrowedGuide}>
        {t("screens.books.default.guide-borrowed")}
      </TabGuideRow>
    );
  if (tab === "wish") return <TabGuideRow variant="info">{t("screens.books.default.guide-wish")}</TabGuideRow>;
  return null;
}

/** 위쪽 밑줄 탭(SEED Tabs · 소유 기준 3분할)과 칩 줄 자리를 위에 붙는(sticky) 한 막대로 — 늘 위에 붙는다. 자리 높이는 모든 탭에서 같다 */
/** 겹침 화면 조작이 누르는 data-testid 이름 (read-not-owned 처럼 하이픈) */
const TEST_ID: Record<string, string> = { read_not_owned: "read-not-owned" };

export function BookFilterBar({ tab, onTab, filter, onFilter, slot, hasChips, onBorrowedGuide, recordOn, headHidden, onRecordOff }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  // 큰 글씨 · 좁은 폭에서 「사고 싶은 책」이 칸을 넘으면 세 탭이 같이 한 단계 작은 글자로 내려간다(줄바꿈 · 줄임 없음 · 한 탭만 줄이지 않는다 · design-rules 0-1b)
  const [small, setSmall] = useState(false);
  useLayoutEffect(() => {
    const list = tabsRef.current?.querySelector<HTMLElement>(".seed-tabs__list");
    if (!list) return;
    const sync = () => {
      const trig = [...list.querySelectorAll<HTMLElement>(".seed-tabs__trigger")];
      // 한 칸의 글자가 칸 폭에 들어가는가 — 큰 글씨면 작은 글자 단계로
      const over = list.scrollWidth - list.clientWidth > 1 || trig.some((el) => el.scrollWidth - el.clientWidth > 1);
      setSmall((cur) => (over ? true : cur));
    };
    sync();
    const ro = new ResizeObserver(() => {
      setSmall(false);
      requestAnimationFrame(sync);
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  // 탭을 바꾸면 옛 줄이 투명도로 나간 뒤(d3 exit) 새 줄이 올라온다 — 자리 높이가 같아 레이아웃은 움직이지 않는다
  const [shown, setShown] = useState<TabId>(tab);
  useEffect(() => {
    if (tab === shown) return;
    if (motionOff()) {
      setShown(tab);
      return;
    }
    const id = window.setTimeout(() => setShown(tab), tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [tab, shown]);
  const leaving = tab !== shown;
  const showChips = slot === "ready" && shown === "own" && hasChips;
  // 「기록 ✕」(filter-record-sticky-off) — 토글이 켜져 있고 머리 줄이 막대 뒤로 가려졌을 때만 칩 줄 위 오른쪽 끝에 겹친다 (design-rules 1-16 I · 나타남 d4 · 사라짐 d3)
  const wantOff = recordOn && headHidden && slot === "ready" && (shown === "own" || shown === "borrowed");
  const [offMounted, setOffMounted] = useState(wantOff);
  const [offLeaving, setOffLeaving] = useState(false);
  const offRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (wantOff) {
      setOffMounted(true);
      setOffLeaving(false);
      return;
    }
    if (!offMounted) return;
    if (motionOff()) {
      setOffMounted(false);
      return;
    }
    setOffLeaving(true);
    const id = window.setTimeout(() => {
      setOffMounted(false);
      setOffLeaving(false);
    }, tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [wantOff]);
  // 떠 있는 동안 칩을 고르면 이 표시 밑에 숨지 않고 완전히 보이게 맞춘다(scroll-padding-inline-end = 표시 폭 + x2)
  const [offW, setOffW] = useState(0);
  useLayoutEffect(() => {
    const el = offRef.current;
    if (!el || !offMounted) {
      setOffW(0);
      return;
    }
    const sync = () => setOffW(el.getBoundingClientRect().width);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [offMounted]);
  // 상태 칩을 고르면(또는 주소 표지로 들어오면) 고른 칩이 줄 안에서 완전히 보이게 맞춘다 — 가로 스크롤만(scrollIntoView · focus 를 부르지 않는다 · 0-5a). 첫 그리기 전에 맞추면 움직임이 보이지 않는다 (design-rules 0-2e 1)
  const placed = useRef(false);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const chip = el.querySelector<HTMLElement>("[data-checked]");
    if (!chip) return;
    const cs = getComputedStyle(el);
    const padStart = parseFloat(cs.paddingLeft) || 0;
    const padEnd = offW > 0 ? offW : parseFloat(cs.paddingRight) || 0;
    const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
    const cur = el.scrollLeft;
    const needLeft = Math.max(0, chip.offsetLeft - padStart);
    const needRight = Math.min(maxLeft, chip.offsetLeft + chip.offsetWidth + padEnd - el.clientWidth);
    const to = cur > needLeft ? needLeft : cur < needRight ? needRight : cur;
    if (Math.abs(to - cur) >= 1) el.scrollTo({ left: to, behavior: placed.current && !motionOff() ? "smooth" : "auto" });
    placed.current = true;
  }, [filter, showChips, offW]);
  // 「기록 ✕」가 나타날 때 마지막 칩이 표시 밑에 들어가면 줄 끝까지 한 번 민다(d4 · enter · 줄인 움직임은 즉시) — 줄 끝 여백이 이미 늘어 있어 끝에서는 마지막 칩이 표시 앞에 온전히 선다 (rv-193)
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const off = offRef.current;
    if (!el || !off || offW <= 0) return;
    const last = el.lastElementChild as HTMLElement | null;
    const slot = off.parentElement;
    if (!last || !slot) return;
    const overlap = last.getBoundingClientRect().right - slot.getBoundingClientRect().left > off.offsetLeft;
    if (!overlap) return;
    const from = el.scrollLeft;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    // 고른 상태 칩이 있으면 그 칩이 왼쪽 밖으로 나가지 않는 데까지만 민다
    const picked = filter ? el.querySelector<HTMLElement>("[data-checked]") : null;
    const to = picked ? Math.min(max, Math.max(from, picked.offsetLeft - (parseFloat(getComputedStyle(el).paddingLeft) || 0))) : max;
    if (Math.abs(to - from) < 1) return;
    if (motionOff()) {
      el.scrollLeft = to;
      return;
    }
    // 규칙 1-16 I ⑤ — 브라우저 부드러운 스크롤(그동안 snap 은 브라우저가 맡는다)
    el.scrollTo({ left: to, behavior: "smooth" });
  }, [offW]); // 고른 칩 맞춤 효과보다 뒤에 둬서 마지막 위치를 이 효과가 정한다
  // 빌린 책 · 사고 싶은 책의 안내 줄은 막대 밖 — 막대 바로 아래 흐름 안의 줄이라 목록과 함께 지나가고 위로 올려도 내려오지 않는다 (design-rules 0-13h)
  const guideOut = slot === "ready" && shown !== "own";
  return (
    <>
    <StickyHead className={`filter-bar__sticky${guideOut ? " filter-bar__sticky--tabs" : ""}`} showLine={!guideOut}>
      <div className="filter-bar" data-testid="book-filter-bar">
        <Tabs.Root ref={tabsRef} className="filter-bar__tabs" data-small={small ? "" : undefined} value={tab} onValueChange={(v) => onTab(v as TabId)} triggerLayout="fill" size="medium">
          <Tabs.List aria-label={t("common.ownership.group-label")}>
            {TABS.map((id) => (
              <Tabs.Trigger key={id} value={id} data-testid={`tab-${id}`}>
                {tabLabel(id)}
              </Tabs.Trigger>
            ))}
            <Tabs.Indicator />
          </Tabs.List>
        </Tabs.Root>
        {slot !== "none" && !guideOut && (
          <div className="filter-bar__slot" data-leaving={leaving ? "" : undefined}>
            {slot === "loading" ? (
              shown === "own" && (
                <div className="filter-bar__chips filter-bar__chips--sk" aria-hidden="true">
                  {Array.from({ length: 4 }, (_, i) => (
                    <Skeleton key={i} width="var(--seed-dimension-x16)" height="var(--seed-dimension-x9)" radius="full" />
                  ))}
                </div>
              )
            ) : showChips ? (
              <div ref={scrollRef} className="filter-bar__chips" role="group" aria-label={t("common.status.group-label")} data-testid="filter-bar-scroll" data-off={offMounted && offW > 0 ? "" : undefined} style={offW > 0 ? endStyle(offW) : undefined}>
                <Chip.Root variant="solid" size="medium" aria-pressed={filter === null} data-checked={filter === null ? "" : undefined} onClick={() => onFilter(null)}>
                  <Chip.Label data-checked={filter === null ? "" : undefined}>{t("screens.books.default.status-filter-all")}</Chip.Label>
                </Chip.Root>
                {FILTERS.map((id) => {
                  const on = filter === id;
                  return (
                    <Chip.Root key={id} variant="solid" size="medium" aria-pressed={on} data-checked={on ? "" : undefined} data-testid={`filter-${TEST_ID[id] ?? id}`} onClick={() => onFilter(on ? null : id)}>
                      <Chip.Label data-checked={on ? "" : undefined}>{statusLabel(id)}</Chip.Label>
                    </Chip.Root>
                  );
                })}
              </div>
            ) : (
              <Guide tab={shown} onBorrowedGuide={onBorrowedGuide} />
            )}
            {offMounted && (
              <div ref={offRef} className="filter-bar__off" data-leaving={offLeaving ? "" : undefined}>
                <ActionChip size="small" layout="withText" className="filter-bar__off-chip" aria-label={t("common.record.filter-clear-aria")} data-testid="filter-record-sticky-off" onClick={onRecordOff} tabIndex={offLeaving ? -1 : undefined}>
                  <span className="filter-bar__off-label">{t("common.record.filter-clear")}</span>
                  <span className="filter-bar__off-x" aria-hidden="true">
                    {GlyphClose}
                  </span>
                </ActionChip>
              </div>
            )}
          </div>
        )}
      </div>
    </StickyHead>
    {guideOut && (
      <div className="filter-bar__guide" data-leaving={leaving ? "" : undefined}>
        <Guide tab={shown} onBorrowedGuide={onBorrowedGuide} />
      </div>
    )}
    </>
  );
}
