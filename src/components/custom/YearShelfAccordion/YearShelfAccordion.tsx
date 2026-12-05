import { Skeleton, Text } from "@seed-design/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { formatNumber, t } from "../../../lib/content";
import { GlyphChevronDown } from "../../../lib/glyphs";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { BookSpine, spineHash, spineWidthIndex } from "../BookSpine/BookSpine";
import { scrollByApp } from "../../../lib/navScroll";
import "./YearShelfAccordion.css";

export type AccBook = { id: string; coverColor?: string | null };
export type AccYear = { year: number; count: number; price: number; /** 그 해 내 책(실물)이 한 권이라도 있는지 — 없으면 금액을 두지 않는다 (rv-119) */ hasOwn: boolean; books: AccBook[] };

type Props = {
  /** 최근 해 → 오래된 해 (등록 0권 해는 넣지 않는다) */
  years: AccYear[];
  /** 데이터의 가장 최근 해 — 판을 브랜드색으로 */
  recentYear: number;
  isOpen: (year: number) => boolean;
  onToggle: (year: number) => void;
  /** 축척(책등 1개 = k권) — 섹션 제목 줄의 범례가 쓴다 */
  onScale?: (k: number) => void;
  /** 펼친 해 아래 날짜 목록 (button 밖 형제) */
  renderPanel: (year: number, panelId: string) => ReactNode;
};

/** 치수 토큰이 지금 몇 px 인지 — 용량 계산용 (토큰 값을 읽어 쓴다) */
const TOKENS = {
  x0_5: "var(--seed-dimension-x0_5)",
  x1_5: "var(--seed-dimension-x1_5)",
  x2: "var(--seed-dimension-x2)",
  x2_5: "var(--seed-dimension-x2_5)",
  x3: "var(--seed-dimension-x3)",
  x3_5: "var(--seed-dimension-x3_5)",
  x4: "var(--seed-dimension-x4)",
  x5: "var(--seed-dimension-x5)",
} as const;
type Px = Record<keyof typeof TOKENS, number>;
function readPx(host: HTMLElement): Px {
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  host.appendChild(probe);
  const out = {} as Px;
  for (const n of Object.keys(TOKENS) as (keyof typeof TOKENS)[]) {
    probe.style.width = TOKENS[n];
    out[n] = probe.getBoundingClientRect().width;
  }
  host.removeChild(probe);
  return out;
}

type Tier = "normal" | "thin";
type Spine = { id: string; color: string | null | undefined };
type Row = { spines: Spine[]; lean: boolean };

/** 한 줄의 책등 — k=1 이면 책마다 하나 · 아니면 s=max(1, round(n/k)) 개 (i 번째 = ⌊i·n/s⌋ 번째 책의 표지색) */
function spinesFor(books: AccBook[], k: number): Spine[] {
  const n = books.length;
  const s = k === 1 ? n : Math.max(1, Math.round(n / k));
  return Array.from({ length: s }, (_, i) => {
    const b = books[k === 1 ? i : Math.floor((i * n) / s)];
    return { id: b.id, color: b.coverColor };
  });
}
const rowWidth = (list: Spine[], tier: Tier, px: Px) => {
  const table = tier === "normal" ? [px.x3, px.x3_5, px.x4] : [px.x1_5, px.x2, px.x2_5];
  return list.reduce((s, b) => s + table[spineWidthIndex(b.id)], 0) + Math.max(0, list.length - 1) * px.x0_5;
};

/** 화면 전체 한 번 — ① 일반 폭 k=1 ② 얇은 폭 k=1 ③ 얇은 폭 + k∈{2,5,10,20,50,…} 중 모든 줄이 들어가는 가장 작은 값 */
function pickScale(years: AccYear[], W: number, px: Px): { tier: Tier; k: number } {
  const fits = (tier: Tier, k: number) => years.every((y) => rowWidth(spinesFor(y.books, k), tier, px) <= W);
  if (fits("normal", 1)) return { tier: "normal", k: 1 };
  if (fits("thin", 1)) return { tier: "thin", k: 1 };
  for (let m = 1; m < 1e9; m *= 10) for (const f of [1, 2, 5]) if (f * m > 1 && fits("thin", f * m)) return { tier: "thin", k: f * m };
  return { tier: "thin", k: 1e9 };
}

function buildRow(y: AccYear, tier: Tier, k: number, W: number, px: Px): Row {
  const spines = spinesFor(y.books, k);
  const w = rowWidth(spines, tier, px);
  const plain = tier === "normal" && k === 1;
  // 기울어진 책: 약 3개 선반 중 1개(연도 해시) · 오른쪽에 기울기 자리가 남을 때만
  // W 는 북엔드 몫(x5)을 뺀 W′ — 북엔드는 모든 줄에 그린다
  const lean = plain && spines.length >= 2 && spineHash(String(y.year)) % 3 === 0 && w + px.x3 <= W;
  return { spines, lean };
}

type AnimKind = "off" | "wait" | "drop" | "enter" | "fade";
type Anim = { kind: AnimKind; order: number; first: boolean };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 권수 — 낙하 중에는 책이 착지할 때마다 올라간다(읽기용 최종값은 처음부터 맞음). 낙하가 아니면 값 그대로 */
function Count({ n, s, k, drop, lead, step }: { n: number; s: number; k: number; drop: boolean; lead: number; step: number }) {
  const [landed, setLanded] = useState(0);
  useEffect(() => {
    if (!drop || reduced()) return;
    setLanded(0);
    const d1 = tokenMs("--seed-duration-d1", 50);
    const d2 = tokenMs("--seed-duration-d2", 100);
    const d6 = tokenMs("--seed-duration-d6", 300);
    const timers: number[] = [];
    for (let i = 0; i < s; i++) timers.push(window.setTimeout(() => setLanded(i + 1), lead + d2 + i * step * d1 + d6 * 0.75));
    return () => timers.forEach(clearTimeout);
  }, [drop, s, lead, step]);
  const value = drop && !reduced() ? (landed >= s ? n : k === 1 ? landed : Math.round((landed * n) / s)) : n;
  const text = (v: number) => t("screens.history.default.year-chart-count", { count: v });
  return (
    <span className="acc-row__count">
      <span className="sr-only">{text(n)}</span>
      <Text as="span" className="num" textStyle="t4Medium" color="fg.neutralMuted" aria-hidden="true">
        {text(value)}
      </Text>
    </span>
  );
}

/** 연도마다 한 줄 — 머리(연도 · 권수 · 금액 · 화살표) + 접힘 미니 책등 띠 / 펼침 선반 + 날짜 목록. 모든 줄 같은 축척 */
export function YearShelfAccordion({ years, recentYear, isOpen, onToggle, onScale, renderPanel }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [W, setW] = useState<number | null>(null);
  const [px, setPx] = useState<Px | null>(null);
  const instant = useRef(motionOff() && !reduced());
  const [anims, setAnims] = useState<Record<number, Anim>>(() =>
    Object.fromEntries(years.map((y) => [y.year, { kind: instant.current ? "off" : "wait", order: 0, first: true } as Anim])),
  );
  const animsRef = useRef(anims);
  animsRef.current = anims;
  // 낙하를 이미 보여 준 해 — 업데이트 함수 밖에서만 기록한다 (StrictMode 가 함수를 두 번 불러도 결과가 같게)
  const dropped = useRef(new Set<number>());
  const rowEls = useRef(new Map<number, HTMLLIElement>());
  const openRef = useRef(isOpen);
  openRef.current = isOpen;

  // 선반 폭을 잰 뒤에만 책등을 그린다 (재는 동안 넘치는 첫 그림을 막는다)
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const p = readPx(el);
    setPx(p);
    // 안쪽 폭 − 북엔드 몫(x5) = W′ (좌우 안 여백 x3 은 판이 책 앞으로 · 꼬리로 나오는 자리)
    const measure = () => setW(el.clientWidth - 2 * p.x3 - p.x5);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => {
    if (W === null || !px || !years.length) return null;
    const { tier, k } = pickScale(years, W, px);
    return { tier, k, list: years.map((y) => buildRow(y, tier, k, W, px)) };
  }, [years, W, px]);
  const k = rows?.k ?? 1;
  useEffect(() => {
    if (rows) onScale?.(rows.k);
  }, [rows?.k]);

  // 줄이 40% 이상 보일 때 한 번 시작 — 한꺼번에 들어오면 순번(상한 3)대로 차례
  useEffect(() => {
    if (instant.current || !rows) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting);
        if (!hit.length) return;
        const ys = hit.map((e) => Number((e.target as HTMLElement).dataset.year)).sort((a, b) => b - a);
        const plan: Record<number, Anim> = {};
        ys.forEach((y, j) => {
          if (animsRef.current[y]?.kind !== "wait") return;
          const open = openRef.current(y);
          if (open) dropped.current.add(y);
          plan[y] = { kind: open ? "drop" : "enter", order: Math.min(j, 3), first: true };
        });
        setAnims((prev) => {
          const next = { ...prev };
          for (const y of Object.keys(plan).map(Number)) if (next[y]?.kind === "wait") next[y] = plan[y];
          return next;
        });
        hit.forEach((e) => io.unobserve(e.target));
      },
      { threshold: 0.4 },
    );
    rowEls.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [!!rows, years.length]);

  const click = (y: number, e: MouseEvent<HTMLButtonElement>) => {
    const opening = !isOpen(y);
    if (!instant.current) {
      const firstDrop = opening && !dropped.current.has(y);
      if (firstDrop) dropped.current.add(y);
      const nextAnim: Anim = firstDrop ? { kind: "drop", order: 0, first: false } : { kind: "fade", order: 0, first: false };
      setAnims((prev) => (prev[y] ? { ...prev, [y]: nextAnim } : prev));
    }
    const btn = e.currentTarget;
    // 열 때 머리가 화면 아래쪽 절반이면 위로 부드럽게 (포커스는 머리 버튼에 남는다)
    if (opening && btn.getBoundingClientRect().top > window.innerHeight / 2) requestAnimationFrame(() => scrollByApp(btn.closest<HTMLElement>(".shell__main"), () => btn.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "start" }), { smooth: true }));
    onToggle(y);
  };

  return (
    <div className="acc" ref={host} data-testid="year-shelf-accordion">
      <ul className="acc__list">
        {years.map((y, yi) => {
          const recent = y.year === recentYear;
          const open = isOpen(y.year);
          const a = anims[y.year] ?? { kind: "off" as AnimKind, order: 0, first: false };
          const row = rows?.list[yi];
          const tier = rows?.tier ?? "normal";
          const s = row?.spines.length ?? 0;
          const step = Math.min(1, 8 / Math.max(1, s));
          // 시작 지연 식(CSS calc 안) — 첫 진입이면 d3 + 순번 × d2, 사용자가 펼친 경우는 순번 0
          const lead = a.first ? `var(--seed-duration-d3) + var(--seed-duration-d2) * ${a.order}` : `var(--seed-duration-d2) * ${a.order}`;
          const leadMs = (a.first ? tokenMs("--seed-duration-d3", 150) : 0) + tokenMs("--seed-duration-d2", 100) * a.order;
          const panelId = `year-days-${y.year}`;
          const tail = (s * step).toFixed(3);
          return (
            <li
              key={y.year}
              className="acc-row"
              ref={(el) => void (el ? rowEls.current.set(y.year, el) : rowEls.current.delete(y.year))}
              data-year={y.year}
              data-open={open ? "" : undefined}
              data-recent={recent ? "" : undefined}
              data-anim={a.kind}
              data-testid="year-row"
            >
              <button type="button" className="acc-row__btn" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={(e) => click(y.year, e)} data-testid="year-shelf-toggle">
                <span className="acc-row__head" style={{ animationDelay: `calc(${lead})` }}>
                  <Text as="span" className="num" textStyle={recent ? "t6Bold" : "t6Medium"} color="fg.neutral">
                    {t("screens.history.default.year-label", { year: y.year })}
                  </Text>
                  <Count n={y.count} s={s} k={k} drop={a.kind === "drop" && open} lead={leadMs} step={step} />
                  {y.hasOwn && (
                    <Text as="span" className="acc-row__price num" textStyle="t5Bold" color="fg.neutral">
                      {t("screens.history.default.year-price", { price: formatNumber(y.price) })}
                    </Text>
                  )}
                  <span className="acc-row__chev" aria-hidden="true">
                    {GlyphChevronDown}
                  </span>
                </span>
                {row &&
                  (open ? (
                    <span className="acc-shelf" aria-hidden="true">
                      <span className="acc-shelf__spines" data-tier={tier}>
                        {row.spines.map((sp, j) => (
                          <BookSpine
                            key={`${sp.id}-${j}`}
                            id={sp.id}
                            color={sp.color}
                            tier={tier}
                            variant="full"
                            lean={row.lean && j === s - 1}
                            delay={`calc(${lead} + var(--seed-duration-d2) + var(--seed-duration-d1) * ${(j * step).toFixed(3)})`}
                          />
                        ))}
                        <i className="acc-shelf__bookend" data-lean={row.lean ? "" : undefined} style={{ animationDelay: `calc(${lead} + var(--seed-duration-d2) + var(--seed-duration-d1) * ${tail} + var(--seed-duration-d6) * 1.5)` }} />
                      </span>
                      <i className="acc-shelf__plate" style={{ animationDelay: `calc(${lead})` }} />
                    </span>
                  ) : (
                    <span className="acc-strip" aria-hidden="true">
                      <span className="acc-strip__spines" data-tier={tier} data-lean={row.lean ? "" : undefined} style={{ animationDelay: `calc(${lead})` }}>
                        {row.spines.map((sp, j) => (
                          <BookSpine key={`${sp.id}-${j}`} id={sp.id} color={sp.color} tier={tier} variant="mini" />
                        ))}
                      </span>
                      <i className="acc-strip__plate" style={{ animationDelay: `calc(${lead})` }} />
                    </span>
                  ))}
              </button>
              {open && renderPanel(y.year, panelId)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 로딩 — 실제와 같은 모양 줄 3개(펼친 1 · 접힌 2 · 중립 · 모션 없음). 펼친 줄 아래에 날짜 줄 자리표시를 끼운다 */
const SK_W = ["var(--seed-dimension-x3)", "var(--seed-dimension-x3_5)", "var(--seed-dimension-x4)"] as const;
const SK_FULL_H = ["var(--seed-dimension-x8)", "var(--seed-dimension-x9)", "var(--seed-dimension-x10)", "var(--seed-dimension-x12)"] as const;
const SK_MINI_H = ["var(--seed-dimension-x2)", "var(--seed-dimension-x2_5)", "var(--seed-dimension-x3)"] as const;
export function YearShelfAccordionSkeleton({ afterFirst }: { afterFirst?: ReactNode }) {
  return (
    <div className="acc" aria-hidden="true" data-testid="year-shelf-accordion-skeleton">
      <ul className="acc__list">
        {[7, 5, 5].map((n, i) => (
          <li className="acc-row acc-row--sk" key={i} data-open={i === 0 ? "" : undefined}>
            <span className="acc-row__btn">
              <span className="acc-row__head">
                <Skeleton width="24%" height="lineHeight.t4" radius="8" />
                <Skeleton width="28%" height="lineHeight.t4" radius="8" />
              </span>
              {i === 0 ? (
                <span className="acc-shelf">
                  <span className="acc-shelf__spines">
                    {Array.from({ length: n }, (_, j) => (
                      <Skeleton key={j} className="acc-sk-spine" width={SK_W[j % 3]} height={SK_FULL_H[j % 4]} radius="0" />
                    ))}
                  </span>
                  <i className="acc-shelf__plate acc-shelf__plate--sk" />
                </span>
              ) : (
                <span className="acc-strip">
                  <span className="acc-strip__spines">
                    {Array.from({ length: n }, (_, j) => (
                      <Skeleton key={j} className="acc-sk-spine" width={SK_W[j % 3]} height={SK_MINI_H[j % 3]} radius="0" />
                    ))}
                  </span>
                  <i className="acc-strip__plate acc-strip__plate--sk" />
                </span>
              )}
            </span>
            {i === 0 && afterFirst}
          </li>
        ))}
      </ul>
    </div>
  );
}
