import { ActionButton, Badge, Callout, Chip, Icon, ContentDialog, Portal, ResponsiveDialog, Text, VisuallyHidden, useBreakpointValue } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode, type RefObject } from "react";
import { api } from "../../../lib/api";
import { numberAround, t } from "../../../lib/content";
import { memoAccess } from "../../../lib/memo";
import { draftStore } from "../../../lib/memoDraft";
import { GlyphChevronLeft, GlyphChevronRight } from "../../../lib/glyphs";
import { MEMO_ICON } from "../../../lib/icons";
import { MemoFlow } from "../../../screens/_shared/memo/MemoFlow";
import { motionOff, tokenMs, useFlip } from "../../../lib/hooks";
import { useOverlayBack } from "../../../lib/router";
import { GlyphClose, GlyphInfo, GlyphTrash } from "../../../lib/glyphs";
import { RATING_ICON } from "../../../lib/icons";
import { buyLinkOf, normalizeOneLiner, ownershipLabel, pastOneLiner, pastRatingAria, pastRatingLine, priceLabel, ratePhaseOf, ratingLabel, sourceLineOf, statusLabel } from "../../../lib/labels";
import { stagger } from "../../../lib/stagger";
import { ValueSwap } from "../../../lib/ValueSwap";
import type { Book, Format, Ownership, Rating, Status } from "../../../lib/types";
import { BookCard, Cover } from "../BookCard/BookCard";
import { OneLinerField } from "./OneLinerField";
import { BookSourceLine } from "../BookSourceLine/BookSourceLine";
import type { BookManageCtl, RecordDraft } from "../../../screens/_shared/useBookManage";
import "./BookManagePanel.css";

const OWNERSHIPS: Ownership[] = ["own", "borrowed", "wish"];
const STATUS_OPTIONS: Record<Ownership, Exclude<Status, null>[]> = {
  own: ["before", "reading", "done", "read_not_owned"],
  borrowed: ["renting"],
  wish: [],
};
const RATINGS: Exclude<Rating, null>[] = ["good", "difficult", "bad"];
const FORMATS: Exclude<Format, null>[] = ["paper", "ebook"];
// 캡처 · 겹침 화면이 누르는 data-testid 이름 (status-returned-read 처럼 하이픈)
const TEST_ID: Record<string, string> = { read_not_owned: "read-not-owned" };
const kebab = (s: string) => TEST_ID[s] ?? s;
const dotted = (date: string) => date.replace(/-/g, ".");

/** 막힌 칩의 이유 한 줄 — 창 안에서 새로 생길 때만 올라오며 들어오고, 처음부터 있던 줄은 모션 없이 보인다 (한 번 정한 값 · 이후 렌더에서 바뀌지 않는다) */
function Why({ id, text, testId, animate }: { id: string; text: string; testId: string; animate: boolean }) {
  const [live] = useState(animate);
  return (
    <Text as="p" id={id} className="manage__why" data-live={live ? "" : undefined} textStyle="t3Regular" color="fg.neutralMuted" data-testid={testId}>
      {text}
    </Text>
  );
}

/** 같은 폭 타일 격자 — 소유 · 독서 · 형식 · 평가 모두 같은 선택 표현(진한 채움 · rv-13). 막힌 칩은 흐리게 두고 이유 한 줄을 칩 줄 아래에 늘 보인다 (1-3f · PQ-02) */
function TileRow<T extends string>({
  label,
  items,
  value,
  onChange,
  cols,
  icons,
  testPrefix,
  disabledIds,
  hint,
  after,
}: {
  label: string;
  items: { id: T; label: string }[];
  value: T | null;
  onChange: (v: T | null) => void;
  cols: 2 | 3;
  icons?: Record<string, string>;
  testPrefix?: string;
  disabledIds?: readonly string[];
  hint?: { id: string; text: string; testId: string; animate: boolean };
  /** 타일 줄 · 이유 줄 바로 아래에 두는 것 (지난 평가 줄 — 1-3g A) */
  after?: ReactNode;
}) {
  return (
    <section className="manage__group">
      <Text as="h3" textStyle="t3Medium" color="fg.neutralMuted">
        {label}
      </Text>
      <div className={`manage__tiles manage__tiles--${cols}`}>
        {items.map((it, i) => {
          const blocked = !!disabledIds?.includes(it.id);
          return (
            <Chip.Root
              key={it.id}
              variant="solid"
              size="large"
              style={stagger(i, "d1")}
              disabled={blocked}
              aria-pressed={it.id === value}
              aria-describedby={blocked && hint ? hint.id : undefined}
              data-checked={it.id === value ? "" : undefined}
              data-testid={testPrefix ? `${testPrefix}-${kebab(it.id)}` : undefined}
              onClick={() => onChange(it.id === value ? null : it.id)}
            >
              {icons && <span className="manage__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[it.id] }} />}
              <Chip.Label data-checked={it.id === value ? "" : undefined}>{it.label}</Chip.Label>
            </Chip.Root>
          );
        })}
      </div>
      {hint && <Why {...hint} />}
      {after}
    </section>
  );
}

/** 아직 서재에 없는 책 — 안내 한 줄 + 소유 타일 3칸. 고르면 그 순간 등록되고 창이 닫힌다 (완료 · 삭제 없음 · design-rules 1-3a) */
function RegisterControls({ onRegister }: { onRegister: (o: Ownership) => void }) {
  // 고른 타일이 먼저 채워지고(d3) 같은 순간 등록 — 닫히는 동안 다른 타일은 반응하지 않는다
  const [picked, setPicked] = useState<Ownership | null>(null);
  return (
    <div className="manage__controls manage__controls--register">
      <Text as="p" className="manage__hint" textStyle="t5Medium" color="fg.neutral">
        {t("common.manage.unregistered-hint")}
      </Text>
      <div className="manage__tiles manage__tiles--3">
        {OWNERSHIPS.map((o) => (
          <Chip.Root
            key={o}
            variant="solid"
            size="large"
            aria-pressed={picked === o}
            data-checked={picked === o ? "" : undefined}
            data-testid={`status-${o}`}
            onClick={() => {
              if (picked) return;
              setPicked(o);
              onRegister(o);
            }}
          >
            <Chip.Label data-checked={picked === o ? "" : undefined}>{ownershipLabel(o)}</Chip.Label>
          </Chip.Root>
        ))}
      </div>
    </div>
  );
}

/** 빌린 책의 독서 상태 — 「대여중」 표시(눌러도 아무 일 없는 값이라 칩이 아니다) + 「반납하기」 보조 버튼 (design-rules 1-3a) */
function RentingRow({ onReturn }: { onReturn: () => void }) {
  return (
    <section className="manage__group">
      <Text as="h3" textStyle="t3Medium" color="fg.neutralMuted">
        {t("common.status.group-label")}
      </Text>
      <div className="manage__rent">
        <Badge variant="solid" tone="neutral" size="large" data-testid="renting-badge">
          {statusLabel("renting")}
        </Badge>
        <ActionButton variant="neutralOutline" size="medium" className="manage__return" onClick={onReturn} data-testid="return-button">
          {t("common.manage.return-button")}
        </ActionButton>
      </div>
    </section>
  );
}

/** 지난 평가 줄(past-rating-line) — 읽는 중 · 읽기 전에 남은 평가를 한 줄 글자로만 보인다. 누를 수 없다 · 면 · 테두리 · 이모지 없음 (1-3g A). 창 안에서 새로 생길 때만 올라오며 들어온다 */
function PastLine({ rating, afterHint, animate }: { rating: Exclude<Rating, null>; afterHint: boolean; animate: boolean }) {
  const [live] = useState(animate);
  return (
    <Text as="p" role="note" className="manage__past" data-live={live ? "" : undefined} data-after-hint={afterHint ? "" : undefined} textStyle="t3Regular" color="fg.neutralMuted" aria-label={pastRatingAria(rating)} data-testid="past-rating-line">
      {pastRatingLine(rating)}
    </Text>
  );
}

/** 평가 선택 칸 — 읽음 · 없지만 읽음일 때만. 창 안에서 새로 나타날 때만 위에서 내려오고(지난 평가 줄이 나간 뒤 d2 늦게), 처음부터 있던 칸은 모션이 없다 (1-3g B) */
function RateBlock({ rating, onChange, animate, afterPast, leaving }: { rating: Rating; onChange: (v: Rating) => void; animate: boolean; afterPast: boolean; leaving: boolean }) {
  const [live] = useState(animate);
  const [delayed] = useState(afterPast);
  return (
    <div className="manage__rate" key="rate" data-live={live ? "" : undefined} data-delay={live && delayed ? "" : undefined} data-out={leaving ? "" : undefined} data-testid="rating-block">
      <TileRow label={t("common.rating.group-label")} cols={3} icons={RATING_ICON} items={RATINGS.map((r) => ({ id: r, label: ratingLabel(r) }))} value={rating} onChange={onChange} testPrefix="rating" />
    </div>
  );
}

/** 지난 한 줄 평(past-one-liner-line) — 읽는 중 · 읽기 전에 남은 글. 라벨 한 줄 + 글(말줄임 없이 모두) · 칸 · 면 · 아이콘 · 커서 없음 · 누를 수 없음 · 고칠 수 없음 (design-rules 1-13 B). 창 안에서 새로 생길 때만 올라오며 들어온다 */
function PastOneLiner({ text, animate }: { text: string; animate: boolean }) {
  const [live] = useState(animate);
  return (
    <div role="note" className="manage__pastone" data-live={live ? "" : undefined} aria-label={t("common.one-liner.past-aria", { text })} data-testid="past-one-liner-line">
      <Text as="span" textStyle="t3Regular" color="fg.neutralMuted" aria-hidden="true">
        {t("common.one-liner.past-label")}
      </Text>
      <Text as="span" className="manage__pastone-text" textStyle="t3Regular" color="fg.neutralMuted" aria-hidden="true">
        {text}
      </Text>
    </div>
  );
}

/** 질문 → 기록 단계 교체 — 옛 본문이 투명도로 나간 뒤(d3) 단계가 들어온다. 움직임 줄이기 · 상태 주소로 연 캡처는 모션 없이 바로 */
function useStepSwap(active: boolean) {
  const [step, setStep] = useState(false);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (!active) {
      setStep(false);
      setOut(false);
      return;
    }
    if (motionOff()) {
      setStep(true);
      return;
    }
    setOut(true);
    const id = window.setTimeout(() => {
      setStep(true);
      setOut(false);
    }, tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [active]);
  return { step, out };
}

/**
 * 키보드가 올라오면(visualViewport 가 줄어듦) 보이는 높이를 돌려준다 — 창 높이를 그 값으로 맞춰 아래 고정 영역(「완료」 · 「남기기」)이 키보드 윗변에 붙고 칸이 가려지지 않는다 (design-rules 1-13 A-2 ①).
 * 키보드가 내려가면 null(원래 높이로 즉시 돌아온다 — 높이 애니메이션 없음). 키보드는 보이는 영역이 80 넘게 줄어들 때만 키보드로 본다.
 */
function useKeyboardFit(active: boolean): number | null {
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!active || !vv) {
      setHeight(null);
      return;
    }
    const sync = () => setHeight(window.innerHeight - vv.height - vv.offsetTop > 80 ? vv.height : null);
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      setHeight(null);
    };
  }, [active]);
  return height;
}

/** 반납 기록 단계 본문(return-record-step) — 완료 한 줄 → 제목 · 설명 → 책 한 줄(읽기 전용 BookCard) → 평가 → 한 줄 평. 아래 「남기기」 · 「건너뛰기」는 RecordActions (design-rules 1-13 C) */
function RecordStep({ ctl, rec, mode, className = "" }: { ctl: BookManageCtl; rec: RecordDraft; mode: "sheet" | "panel"; className?: string }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // 처음 포커스는 단계 제목 — 칸에 자동으로 두지 않는다(키보드가 평가 · 책 · 완료 한 줄을 덮지 않게)
    const id = window.setTimeout(() => titleRef.current?.focus({ preventScroll: true }), 0);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <div className={`manage manage--record ${className}`} data-mode={mode} data-testid="return-record-step">
      <div className="rec__done" data-testid="return-record-done-line">
        <span className="rec__check" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M6.5 12.5l3.8 3.8 7.2-8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <Text as="p" textStyle="t3Medium" color="fg.neutralMuted">
          {t("common.return-record.done-line")}
        </Text>
      </div>
      <div className="rec__head">
        <h2 id="return-record-title" ref={titleRef} tabIndex={-1} className="rec__title" data-testid="return-record-title">
          {t("common.return-record.title")}
        </h2>
        <Text as="p" className="rec__desc" textStyle="t3Regular" color="fg.neutralMuted" data-testid="return-record-description">
          {t("common.return-record.description")}
        </Text>
      </div>
      <ul className="rec__book" data-testid="return-record-book">
        <BookCard book={rec.book} readOnly />
      </ul>
      <RateBlock rating={rec.rating} onChange={(v) => ctl.setRecordDraft({ rating: v })} animate={false} afterPast={false} leaving={false} />
      <OneLinerField value={rec.oneLiner} mode={mode} onChange={(text) => ctl.setRecordDraft({ oneLiner: text })} />
    </div>
  );
}

/** 기록 단계 아래 영역 — 세로로 주 행동 「남기기」(brandSolid · 평가나 한 줄 평이 하나라도 있을 때만 활성 · 화면의 유일한 초록) → 보조 「건너뛰기」(ghost · 늘 활성). 처리 중에는 두 버튼 모두 반응하지 않는다 */
function RecordActions({ ctl, rec }: { ctl: BookManageCtl; rec: RecordDraft }) {
  const [busy, setBusy] = useState(false);
  const can = !!rec.rating || !!normalizeOneLiner(rec.oneLiner);
  const go = (m: "submit" | "skip") => {
    if (busy) return;
    setBusy(true);
    void ctl.finishRecord(m);
  };
  return (
    <div className="rec__actions" data-busy={busy ? "" : undefined} data-testid="return-record-footer">
      <ActionButton variant="brandSolid" size="large" disabled={!can} aria-describedby="return-record-title" onClick={() => go("submit")} data-testid="return-record-submit">
        {t("common.return-record.submit")}
      </ActionButton>
      <ActionButton variant="ghost" size="medium" className="rec__skip" aria-label={t("common.return-record.skip-aria")} onClick={() => go("skip")} data-testid="return-record-skip">
        {t("common.return-record.skip")}
      </ActionButton>
    </div>
  );
}

/**
 * 메모 줄 — 한 줄 평 칸 아래 · 정보 줄 위의 「가는 곳」 줄 (design-rules 1-15 A). 창 안 값(칩)이 바뀌면 그 자리에서 바뀐다.
 * 메모 n(쓸 수 있는 책 · 메모 있음) / 메모 쓰기(0개) / 쓰던 메모(0개 + 새 메모 쓰던 글) / 지난 기록 n(읽기 전) · 사고 싶은 책 · 메모 없는 읽기 전 책은 줄이 없다
 */
/** 메모 첫 안내를 보이던 줄이 바로 다시 그려질 때 이어 보이려는 표시 */
const hintCarry = { book: "", until: 0 };
/** 패널에서 상태를 읽는 중으로 바꾼 책 — 줄이 다시 그려져도 자격을 잃지 않는다 */
const hintAllowedBooks = new Set<string>();

function MemoRow({ book, ctl }: { book: Book; ctl: BookManageCtl }) {
  const access = memoAccess(book);
  const count = book.memoCount ?? 0;
  const newDraft = draftStore.hasNew(book.id);
  const anyDraft = draftStore.hasAny(book.id);
  const kind = access === "write" ? (count > 0 ? "count" : newDraft ? "draft" : "write") : access === "past" && count > 0 ? "past" : null;
  const ref = useRef<HTMLButtonElement>(null);
  // 메모 화면에서 뒤로 오면 포커스가 누른 줄로 돌아온다
  const open = !!ctl.memoStage;
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !open) window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 0);
    was.current = open;
  }, [open]);

  // ── 메모 첫 안내 (design-rules 0-11b) — 읽는 중 · 대여중 + 메모 0개 + 안내를 안 본 계정(메모도 없음)일 때 「메모 쓰기」 줄 아래에 한 번 ──
  const reading = book.status === "reading" || book.status === "renting";
  const eligible = kind === "write" && reading;
  // 패널은 칩을 바꿀 때 줄이 다시 그려질 수 있다 — 바로 이어 다시 그려지면(0.5초 안 · 같은 책 · 닫지 않음) 안내를 그대로 이어 보인다
  const carried = hintCarry.book === book.id && Date.now() < hintCarry.until;
  const [hint, setHint] = useState<"none" | "show" | "leaving">(carried ? "show" : "none");
  const hintOn = useRef(hint === "show");
  hintOn.current = hint === "show";
  useEffect(
    () => () => {
      if (hintOn.current) {
        hintCarry.book = book.id;
        hintCarry.until = Date.now() + 500;
      }
    },
    [book.id],
  );
  const hintRoot = useRef<HTMLDivElement>(null);
  const recorded = useRef(carried);
  // 태블릿 패널은 처음부터 책 하나가 골라져 있어 「연 것」이 아니다 — 패널에서는 이 창에서 상태를 읽는 중으로 바꾼 순간에만 뜬다 · 모바일 모달은 열 때도 뜬다
  const isPanel = useBreakpointValue({ base: false, md: true }) ?? false;
  const prevReading = useRef(reading);
  const justChanged = reading && !prevReading.current;
  useEffect(() => {
    prevReading.current = reading;
  });
  const allowed = !isPanel || justChanged || hintAllowedBooks.has(book.id);
  if (justChanged) hintAllowedBooks.add(book.id);
  useEffect(() => {
    if (carried) return;
    if (!eligible || !allowed) {
      setHint((h) => (h === "show" ? "none" : h));
      return;
    }
    let dead = false;
    api
      .memoHint()
      .then((h) => !dead && !h.seen && h.total === 0 && !recorded.current && setHint("show"))
      .catch(() => undefined);
    return () => {
      dead = true;
    };
  }, [book.id, eligible, allowed]);

  /** 스크롤하는 가장 가까운 조상(창 본문 · 패널 본문) */
  const scroller = (el: HTMLElement | null): HTMLElement | null => {
    for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight - 1) return p;
    }
    return null;
  };
  // 뜰 때 「메모 쓰기」 줄 + 안내가 함께 보이게 창 본문을 스크롤한다(둘이 안 들어가면 줄 우선 · 이미 보이면 움직이지 않음 · 사용자가 직접 스크롤하면 이어서 움직이지 않는다)
  useLayoutEffect(() => {
    if (hint !== "show") return;
    const sc = scroller(hintRoot.current);
    const row = ref.current;
    const box = hintRoot.current;
    if (!sc || !row || !box) return;
    let touched = false;
    const stop = () => (touched = true);
    sc.addEventListener("wheel", stop, { once: true, passive: true });
    sc.addEventListener("touchmove", stop, { once: true, passive: true });
    const id = window.setTimeout(() => {
      if (touched) return;
      const x4 = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--seed-dimension-x4")) || 16;
      const s0 = sc.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(sc).scrollPaddingBottom) || 0;
      const bottomLimit = s0.bottom - pad - x4;
      const rr = row.getBoundingClientRect();
      const hr = box.getBoundingClientRect();
      let delta = hr.bottom - bottomLimit;
      delta = Math.min(delta, rr.top - (s0.top + x4));
      if (delta > 1) sc.scrollBy({ top: delta, behavior: motionOff() ? "auto" : "smooth" });
    }, 0);
    return () => window.clearTimeout(id);
  }, [hint]);

  // 「보였을 때 기록」 — 안내가 절반 이상 보이고 · 나타남 모션이 끝났고 · 문서가 보이고 · 창이 열려 있을 때 한 번만 본 것으로 기록한다(가려진 채 닫히면 기록 안 함 · 다음에 다시 뜬다)
  useEffect(() => {
    if (hint !== "show" || recorded.current) return;
    const el = hintRoot.current;
    if (!el) return;
    let ratio = 0;
    let ready = false;
    const rec = () => {
      if (recorded.current || !ready || ratio < 0.5 || document.visibilityState !== "visible") return;
      recorded.current = true;
      void api.memoHintSeen();
      void api.memoEvent("memo_first_hint_shown");
    };
    const io = new IntersectionObserver(
      ([e]) => {
        ratio = e.intersectionRatio;
        rec();
      },
      { root: scroller(el), threshold: [0, 0.5, 1] },
    );
    io.observe(el);
    const id = window.setTimeout(() => {
      ready = true;
      rec();
    }, motionOff() ? 0 : tokenMs("--seed-duration-d4", 200));
    document.addEventListener("visibilitychange", rec);
    return () => {
      io.disconnect();
      window.clearTimeout(id);
      document.removeEventListener("visibilitychange", rec);
    };
  }, [hint]);

  // 안내가 나타나거나 사라질 때 아래 요소가 밀리는 것을 FLIP(밀린 높이 → 0 · d5 · easing)으로 이어 보인다 — 높이는 애니메이션하지 않는다 · 움직임 줄이기 · ?state= 면 즉시 (design-rules 0-11b)
  const wrapRef = useRef<HTMLDivElement>(null);
  const shift = useRef(0);
  const prevHint = useRef<"none" | "show" | "leaving">(hint);
  useLayoutEffect(() => {
    const was = prevHint.current;
    prevHint.current = hint;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const below = (dy: number) => {
      if (motionOff() || !dy) return;
      // 줄 아래에 있는 모든 요소(줄의 다음 형제 + 조상들의 다음 형제 · 창 본문 스크롤 영역 안까지)가 같이 밀린다
      const sc = scroller(wrap);
      const moved: HTMLElement[] = [];
      for (let up: HTMLElement | null = wrap; up && up !== sc && up.parentElement; up = up.parentElement)
        for (let el = up.nextElementSibling as HTMLElement | null; el; el = el.nextElementSibling as HTMLElement | null) moved.push(el);
      for (const el of moved)
        el.animate([{ translate: `0 ${-dy}px` }, { translate: "0 0" }], { duration: tokenMs("--seed-duration-d5", 250), easing: getComputedStyle(el).getPropertyValue("--seed-timing-function-easing").trim() || "ease" });
    };
    if (was === "none" && hint === "show") {
      const box = hintRoot.current;
      if (!box) return;
      shift.current = box.offsetHeight + (parseFloat(getComputedStyle(box).marginTop) || 0);
      below(shift.current);
    } else if (was !== "none" && hint === "none") below(-shift.current);
  }, [hint]);

  const closeHint = () => {
    if (hint !== "show") return;
    hintCarry.until = 0;
    void api.memoEvent("memo_first_hint_closed");
    // 닫으면 포커스는 「메모 쓰기」 줄로
    ref.current?.focus({ preventScroll: true });
    if (motionOff()) return setHint("none");
    setHint("leaving");
    window.setTimeout(() => setHint("none"), tokenMs("--seed-duration-d3", 150));
  };

  if (!kind) return null;
  const testId = kind === "count" ? "memo-row" : kind === "write" ? "memo-row-empty" : kind === "draft" ? "memo-row-draft" : "past-memo-row";
  const key = kind === "count" ? "row-count" : kind === "write" ? "row-write" : kind === "draft" ? "row-draft" : "row-past";
  const { pre, post } = numberAround(`common.memo.${kind === "past" ? "row-past" : "row-count"}`, "count");
  const title = kind === "count" || kind === "past" ? `${pre}${post}`.trim() : t(`common.memo.${key}`);
  return (
    <div className="manage__memo-wrap" key={kind} data-kind={kind} ref={wrapRef}>
      <button
        ref={ref}
        type="button"
        className="manage__memo"
        data-past={kind === "past" ? "" : undefined}
        aria-label={t(`common.memo.${key}-aria`, { count })}
        onClick={() => void ctl.openMemo()}
        data-testid={testId}
      >
        <span className="manage__memo-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: kind === "draft" ? MEMO_ICON.draft : MEMO_ICON.line }} />
        <Text as="span" className="manage__memo-title" textStyle="t5Medium" color={kind === "past" ? "fg.neutralMuted" : "fg.neutral"}>
          {title}
        </Text>
        {(kind === "count" || kind === "past") && (
          <>
            {kind === "count" && anyDraft && (
              <Badge variant="outline" tone="neutral" size="medium" className="manage__memo-mark" data-testid="memo-row-draft-mark">
                {t("common.memo.row-draft-mark")}
              </Badge>
            )}
            <Text as="span" className="manage__memo-count" textStyle="t5Medium" color={kind === "past" ? "fg.neutralMuted" : "fg.neutral"}>
              {count.toLocaleString("ko-KR")}
            </Text>
          </>
        )}
        <span className="manage__memo-chev" aria-hidden="true">
          {GlyphChevronRight}
        </span>
      </button>
      {/* 읽어 주는 영역 — 포커스를 빼앗지 않고 알린다 */}
      <span className="sr-only" role="status" aria-live="polite">
        {hint === "show" ? t("screens.books.memo-first-hint.hint-status") : ""}
      </span>
      {hint !== "none" && (
        <Callout.Root tone="informative" className="manage__hint" data-leaving={hint === "leaving" ? "" : undefined} data-testid="memo-first-hint" onClick={closeHint} ref={hintRoot}>
          <span className="manage__hint-tail" aria-hidden="true" />
          <span className="manage__hint-ico" aria-hidden="true">
            {GlyphInfo}
          </span>
          <Callout.Content>
            <Callout.Description className="manage__hint-txt">{t("screens.books.memo-first-hint.hint")}</Callout.Description>
          </Callout.Content>
          <Callout.CloseButton
            className="manage__hint-close"
            aria-label={t("screens.books.memo-first-hint.hint-close-aria")}
            onClick={(e) => {
              e.stopPropagation();
              closeHint();
            }}
            data-testid="memo-first-hint-close"
          >
            <Icon svg={GlyphClose} size="x4" />
          </Callout.CloseButton>
        </Callout.Root>
      )}
    </div>
  );
}

/** 메모 화면 — 책 관리 창 위(모바일 · 검색 · 등록 창) 또는 패널 안 */
function MemoStageView({ ctl, variant }: { ctl: BookManageCtl; variant: "window" | "panel" }) {
  const s = ctl.memoStage;
  if (!s) return null;
  return (
    <MemoFlow
      key={s.book.id}
      book={s.book}
      variant={variant}
      start={s.mode === "list" ? { stage: "list" } : { stage: "edit", target: draftStore.NEW }}
      editFirst={s.editFirst}
      restore={s.restore}
      focusMemoId={s.focus}
      onViewSaved={(memoId) => ctl.viewMemo(s.book.id, memoId)}
      onExit={ctl.closeMemo}
      onCount={(n) => ctl.memoChanged(s.book.id, n)}
    />
  );
}

/** 소유 상태에 따라 고를 값이 달라진다 — 독서 · 형식 · 평가 묶음은 소유 상태를 key 로 통째 교체된다(옛 묶음 d3 나감 → 새 묶음 d5 들어옴 · ft-24) */
function Controls({ book, ctl, onReturn, flipRoot, mode }: { book: Book; ctl: BookManageCtl; onReturn: () => void; flipRoot: RefObject<HTMLElement | null>; mode: "sheet" | "panel" }) {
  const own = book.ownership!;
  const [shown, setShown] = useState<Ownership>(own);
  const lastShown = useRef(book);
  const swapping = own !== shown;
  // 교체 중에는 옛 묶음을 그 모습 그대로 두고 나가게 한다
  const bundle = swapping ? lastShown.current : book;
  useEffect(() => {
    if (!swapping) {
      lastShown.current = book;
      return;
    }
    if (motionOff()) {
      setShown(own);
      return;
    }
    const id = window.setTimeout(() => setShown(own), tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [swapping, own, book]);

  const format = bundle.format ?? "paper";
  const bOwn = bundle.ownership!;
  // 처음 열 때 이미 막힌 조합이면 이유 줄은 모션 없이 처음부터 보인다 — 창 안에서 새로 생길 때만 들어오는 모션
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  // 내 책의 형식 · 독서 상태 조합 규칙: 없지만 읽음은 종이책만 (PQ-02) — 두 막힘은 동시에 생기지 않는다
  const statusBlocked = bOwn === "own" && format === "ebook";
  const formatBlocked = bOwn === "own" && bundle.status === "read_not_owned";
  const id = book.id;

  // 평가 자리(선택 칸 · 지난 평가 줄 · 없음)는 독서 상태만 따른다 (PQ-05). 읽음 → 읽는 중 · 읽기 전이면 칸이 먼저 한 덩어리로 사라진 뒤(d3) 줄이 들어오고,
  // 읽는 중 · 읽기 전 → 읽음이면 줄이 제자리에서 사라지고 칸이 d2 늦게 내려온다. 처음 열 때는 어느 쪽이든 모션 없이 그 상태
  const phase = ratePhaseOf(bundle);
  const [shownPhase, setShownPhase] = useState(phase);
  const [ghost, setGhost] = useState<Exclude<Rating, null> | null>(null);
  const prevPhase = useRef(shownPhase);
  useLayoutEffect(() => {
    if (shownPhase === phase) return;
    if (motionOff() || bOwn !== "own") {
      setShownPhase(phase);
      return;
    }
    if (shownPhase === "choose") {
      const tid = window.setTimeout(() => setShownPhase(phase), tokenMs("--seed-duration-d3", 150));
      return () => window.clearTimeout(tid);
    }
    if (shownPhase === "past" && phase === "choose" && bundle.rating) setGhost(bundle.rating);
    setShownPhase(phase);
  }, [phase, shownPhase, bOwn, bundle.rating]);
  useEffect(() => {
    prevPhase.current = shownPhase;
  }, [shownPhase]);
  useEffect(() => {
    if (!ghost) return;
    const tid = window.setTimeout(() => setGhost(null), tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(tid);
  }, [ghost]);
  // 칸 ↔ 줄로 바뀌면 아래 블록(형식 · 정보 줄 · 삭제 · 완료)이 FLIP 으로 자리를 옮긴다
  useFlip(flipRoot, bOwn === "own" ? shownPhase : "none", id, true);
  const rating = bundle.rating;
  // 읽는 중 · 읽기 전에 남은 한 줄 평 = 지난 한 줄 평(고칠 수 없음) — 칸(평가 블록)이 다 나간 뒤에 들어온다 (design-rules 1-13 B · G)
  const pastOne = bOwn === "own" && shownPhase !== "choose" ? pastOneLiner(bundle) : null;
  const pastLine =
    bOwn === "own" && shownPhase === "past" && rating ? (
      <PastLine rating={rating} afterHint={statusBlocked} animate={mounted.current} />
    ) : ghost ? (
      <span className="manage__past-slot" aria-hidden="true" data-after-hint={statusBlocked ? "" : undefined}>
        <span className="manage__past manage__past--ghost">{pastRatingLine(ghost)}</span>
      </span>
    ) : undefined;
  return (
    <div className="manage__controls">
      <TileRow label={t("common.ownership.group-label")} cols={3} items={OWNERSHIPS.map((o) => ({ id: o, label: ownershipLabel(o) }))} value={own} onChange={(v) => v && ctl.setOwnership(v, id)} testPrefix="status" />
      {bOwn !== "wish" && (
        <div className="manage__bundle" key={shown} data-out={swapping ? "" : undefined}>
          {bOwn === "borrowed" ? (
            <RentingRow onReturn={onReturn} />
          ) : (
            <TileRow
              label={t("common.status.group-label")}
              cols={2}
              items={STATUS_OPTIONS[bOwn].map((s) => ({ id: s, label: statusLabel(s) }))}
              value={bundle.status as Exclude<Status, null> | null}
              onChange={(v) => v && ctl.patch({ status: v }, id)}
              testPrefix="status"
              disabledIds={statusBlocked ? ["read_not_owned"] : undefined}
              hint={statusBlocked ? { id: "status-read-not-owned-why", text: t("common.manage.status-read-not-owned-hint"), testId: "status-read-not-owned-hint", animate: mounted.current } : undefined}
              after={
                <>
                  {pastLine}
                  {pastOne && <PastOneLiner text={pastOne} animate={mounted.current} />}
                </>
              }
            />
          )}
          <TileRow
            label={t("common.format.group-label")}
            cols={2}
            items={FORMATS.map((f) => ({ id: f, label: t(`common.format.${f}`) }))}
            value={format}
            onChange={(v) => v && ctl.patch({ format: v }, id)}
            testPrefix="format"
            disabledIds={formatBlocked ? ["ebook"] : undefined}
            hint={formatBlocked ? { id: "format-ebook-why", text: t("common.manage.format-ebook-hint"), testId: "format-ebook-hint", animate: mounted.current } : undefined}
          />
          {bOwn === "own" && shownPhase === "choose" && (
            <RateBlock rating={rating} onChange={(v) => ctl.patch({ rating: v }, id)} animate={mounted.current} afterPast={prevPhase.current === "past"} leaving={phase !== "choose"} />
          )}
          {bOwn === "own" && shownPhase === "choose" && (
            <OneLinerField
              key="one-liner"
              value={bundle.oneLiner ?? ""}
              mode={mode}
              onChange={mode === "sheet" ? (text) => ctl.patch({ oneLiner: text }, id) : undefined}
              onCommit={mode === "panel" ? (text) => void ctl.commitOneLiner(text, id) : undefined}
              animate={mounted.current}
              afterRate
              leaving={phase !== "choose"}
            />
          )}
        </div>
      )}
      {bOwn !== "wish" && !swapping && <MemoRow book={book} ctl={ctl} />}
    </div>
  );
}

/** 살 책 구매 링크 — 라벨 「구매」는 하나, 행선지(예스24 상품 페이지 · 예스24 ISBN 검색)는 버튼 바로 아래 서점 이름 보조 글자로 보인다 (design-rules 7-2) */
function Buy({ book }: { book: Book }) {
  const { href, dest } = buyLinkOf(book);
  return (
    <div className="manage__buy">
      <ActionButton asChild variant="neutralWeak" size="xsmall">
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t(`screens.books.wish-tab.buy-link-${dest}-aria`)} aria-describedby="buy-link-hint" data-testid="buy-link" data-dest={dest}>
          {t("screens.books.wish-tab.buy-link")}
        </a>
      </ActionButton>
      <ValueSwap id={dest} className="manage__storeswap">
        <Text as="span" className="manage__buy-store" textStyle="t3Regular" color="fg.neutralMuted" aria-hidden="true" data-testid="buy-store-caption">
          {t(`screens.books.wish-tab.buy-link-store-${dest}`)}
        </Text>
      </ValueSwap>
      <VisuallyHidden id="buy-link-hint">{t("screens.books.wish-tab.buy-link-hint")}</VisuallyHidden>
    </div>
  );
}

/** 맨 아래 출처 한 줄 — 저장된 출처 · 링크에 따라 예스24 · 카카오 링크 또는 글자만 (design-rules 1-3e) */
function SourceLine({ book }: { book: Book }) {
  const line = sourceLineOf(book);
  // 상품 링크가 채워져 줄이 바뀔 때(카카오 · 글자 → 예스24) 같은 자리에서 교차 페이드 — 줄 높이는 처음부터 같다 (7-2)
  return (
    <ValueSwap id={`${line.variant}|${line.href ?? ""}`} className="manage__srcswap">
      <BookSourceLine variant={line.variant} href={line.href} sourceName={line.sourceName} />
    </ValueSwap>
  );
}

function Delete({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="manage__delete" data-flip="delete" data-testid="delete-button" onClick={onClick}>
      {GlyphTrash}
      <span>{t("common.manage.delete")}</span>
    </button>
  );
}

function DeleteConfirm({ open, onCancel, onConfirm, memoCount = 0, hasDraft = false }: { open: boolean; onCancel: () => void; onConfirm: () => void; memoCount?: number; hasDraft?: boolean }) {
  useOverlayBack(open, onCancel);
  // 지워지는 것을 결정 전에 보인다 — 메모와 이 기기의 쓰던 글이 함께 지워진다 (design-rules 1-15 I)
  const noteKey = memoCount > 0 ? (hasDraft ? "delete-note-with-draft" : "delete-note") : hasDraft ? "delete-note-draft-only" : null;
  return (
    <ContentDialog.Root open={open} onOpenChange={(o) => !o && onCancel()}>
      <Portal>
        <ContentDialog.Backdrop />
        <ContentDialog.Positioner>
          <ContentDialog.Content data-testid="delete-dialog">
            <ContentDialog.Header>
              <ContentDialog.Title>{t("common.delete-confirm.title")}</ContentDialog.Title>
              <ContentDialog.Description>{t("common.delete-confirm.description")}</ContentDialog.Description>
              {noteKey && (
                <Text as="p" className="delete-q__memo" textStyle="t3Medium" color="fg.critical" data-testid="delete-memo-note">
                  {t(`common.memo.${noteKey}`, { count: memoCount })}
                </Text>
              )}
            </ContentDialog.Header>
            <ContentDialog.Footer>
              <ActionButton variant="neutralWeak" size="large" onClick={onCancel}>
                {t("common.delete-confirm.cancel")}
              </ActionButton>
              <ActionButton variant="criticalSolid" size="large" onClick={onConfirm} data-testid="delete-confirm">
                {t("common.delete-confirm.confirm")}
              </ActionButton>
            </ContentDialog.Footer>
          </ContentDialog.Content>
        </ContentDialog.Positioner>
      </Portal>
    </ContentDialog.Root>
  );
}

/** 반납 질문 — 확인이 아니라 결과가 둘인 선택 질문. 고르면 질문과 책 관리 창이 함께 닫힌다 (design-rules 1-3c) */
function ReturnDialog({ open, title, onClose, onChoose, memoCount = 0 }: { open: boolean; title: string; onClose: () => void; onChoose: (read: boolean) => void; memoCount?: number }) {
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useOverlayBack(open, onClose);
  useEffect(() => {
    if (!open) return;
    setBusy(false);
    // 처음 포커스는 제목 — 안전하지 않은 쪽에 포커스가 가지 않게
    const id = window.setTimeout(() => titleRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open]);
  const choose = (read: boolean) => {
    if (busy) return;
    setBusy(true);
    onClose();
    onChoose(read);
  };
  return (
    <ContentDialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Portal>
        <ContentDialog.Backdrop />
        <ContentDialog.Positioner>
          <ContentDialog.Content data-testid="return-dialog" className="return-q">
            <ContentDialog.Header>
              <ContentDialog.Title ref={titleRef} tabIndex={-1}>
                {t("common.return-dialog.title")}
              </ContentDialog.Title>
              <ContentDialog.Description className="return-q__book">{title}</ContentDialog.Description>
            </ContentDialog.Header>
            <ContentDialog.Body>
              <div className="return-q__choice">
                <ActionButton variant="brandSolid" size="large" disabled={busy} onClick={() => choose(true)} data-testid="return-read-button">
                  {t("common.return-dialog.read-button")}
                </ActionButton>
                <Text as="p" textStyle="t3Regular" color="fg.neutralMuted">
                  {t("common.return-dialog.read-caption")}
                </Text>
              </div>
              <div className="return-q__choice">
                <ActionButton variant="neutralOutline" size="large" disabled={busy} onClick={() => choose(false)} data-testid="return-unread-button">
                  {t("common.return-dialog.unread-button")}
                </ActionButton>
                <Text as="p" textStyle="t3Regular" color="fg.neutralMuted">
                  {t("common.return-dialog.unread-caption")}
                </Text>
                {memoCount > 0 && (
                  <Text as="p" className="return-q__memo" textStyle="t3Medium" color="fg.neutral" data-testid="return-memo-note">
                    {t("common.memo.return-note", { count: memoCount })}
                  </Text>
                )}
              </div>
            </ContentDialog.Body>
            <ContentDialog.Footer>
              <ActionButton variant="ghost" size="medium" className="return-q__close" onClick={onClose} data-testid="return-cancel">
                {t("common.return-dialog.cancel")}
              </ActionButton>
            </ContentDialog.Footer>
          </ContentDialog.Content>
        </ContentDialog.Positioner>
      </Portal>
    </ContentDialog.Root>
  );
}

/** 삭제 확인 · 반납 질문을 묶어 두는 상태 — 시트 · 패널이 같이 쓴다 */
function useAsk() {
  const [asking, setAsking] = useState(false);
  const [returning, setReturning] = useState(false);
  return { asking, setAsking, returning, setReturning };
}

/** 오른쪽 패널(768~): 표지 왼쪽 · 제목 · 저자 · 출판 오른쪽 2단 머리 → 타일 격자 → 정보 줄 → 삭제 */
export function BookManagePanel({ ctl, book, onBackToMemoList }: { ctl: BookManageCtl; book: Book; /** 메모 목록 제목 줄 「›」로 들어온 책 관리일 때만 — 패널 맨 위 뒤로 줄 (design-rules 1-16 G · rv-187) */ onBackToMemoList?: () => void }) {
  const ask = useAsk();
  const rootRef = useRef<HTMLDivElement>(null);
  useFlip(rootRef, `${book.ownership}`, book.id);
  const registered = book.ownership !== null;
  // 반납 기록 단계 — 같은 패널 안에서 내용만 바뀐다(나감 d3 → 들어옴 d4 · 위쪽 바 · X 없음)
  const rec = ctl.record && ctl.record.book.id === book.id ? ctl.record : null;
  const swap = useStepSwap(!!rec);
  const showStep = !!rec && swap.step;
  // 키보드가 올라오면 패널 최대 높이를 보이는 높이 − x8 로 줄인다(패널이 안에서 스크롤 — 칸 블록이 가려지지 않게 · design-rules 1-13 A-2 ⑦)
  const kbHeight = useKeyboardFit(true);
  useEffect(() => {
    const host = rootRef.current?.closest<HTMLElement>(".books__panel, .hist__panel");
    if (!host) return;
    if (kbHeight !== null) host.style.maxHeight = `calc(${kbHeight}px - var(--seed-dimension-x8))`;
    return () => {
      host.style.removeProperty("max-height");
    };
  }, [kbHeight]);
  if (ctl.memoStage && ctl.memoStage.book.id === book.id) return <MemoStageView ctl={ctl} variant="panel" />;
  return (
    <>
      <div className="manage manage--panel" ref={rootRef} data-testid="book-manage-sheet" key={book.id} data-out={swap.out ? "" : undefined} data-step={showStep ? "" : undefined}>
        {showStep && rec ? (
          <>
            {/* 단계 중 패널의 보이지 않는 닫기 — 쓰던 값이 있으면 남기고 단계를 끝낸다(키보드 · 보조 기기 · 겹침 화면 조작). 눈에는 보이지 않는다 */}
            <button type="button" className="manage__done" data-testid="sheet-close" onClick={() => void ctl.finishRecord("close")}>
              {t("common.return-record.close-aria")}
            </button>
            <RecordStep ctl={ctl} rec={rec} mode="panel" />
            <RecordActions ctl={ctl} rec={rec} />
          </>
        ) : (
          <>
        {/* 패널에는 시트의 「완료」가 없다 — 화면 낭독기 · 키보드 사용자가 목록으로 돌아가는 자리이자 겹침 화면 조작(sheet-close)이 누르는 곳. 눈에는 보이지 않는다 */}
        <button type="button" className="manage__done" data-testid="sheet-close" onClick={(e) => e.currentTarget.blur()}>
          {t("common.manage.sheet-done")}
        </button>
        {onBackToMemoList && (
          <div className="manage__back-row">
            <button type="button" className="manage__back" aria-label={t("common.memo.book-manage-back-aria")} data-testid="book-manage-back-to-memo-list" onClick={onBackToMemoList}>
              {GlyphChevronLeft}
            </button>
          </div>
        )}
        <div className="manage__head manage__head--row">
          <Cover book={book} className="manage__cover" eager />
          <div className="manage__head-txt">
            <h2 className="manage__title">{book.title}</h2>
            <Text as="p" textStyle="t5Regular" color="fg.neutralMuted">
              {book.author}
            </Text>
            <Text as="p" className="num" textStyle="t3Regular" color="fg.neutralMuted">
              {book.publisher} {book.pubDate}
            </Text>
            {book.ownership === "wish" && <Buy book={book} />}
          </div>
        </div>
        {registered ? <Controls book={book} ctl={ctl} mode="panel" onReturn={() => ask.setReturning(true)} flipRoot={rootRef} /> : <RegisterControls onRegister={(o) => void ctl.register(o)} />}
        <dl className="manage__info num" data-flip="info">
          <div>
            <dt>{t("common.manage.info-price")}</dt>
            <dd>{priceLabel(book.price)}</dd>
          </div>
          {book.registeredAt && (
            <div>
              <dt>{t("common.manage.info-registered")}</dt>
              <dd>{dotted(book.registeredAt)}</dd>
            </div>
          )}
        </dl>
        {registered && <Delete onClick={() => ask.setAsking(true)} />}
        <SourceLine book={book} />
          </>
        )}
      </div>
      <DeleteConfirm
        open={ask.asking}
        onCancel={() => ask.setAsking(false)}
        memoCount={book.memoCount ?? 0}
        hasDraft={draftStore.hasAny(book.id)}
        onConfirm={async () => {
          ask.setAsking(false);
          await ctl.remove();
        }}
      />
      <ReturnDialog open={ask.returning} title={book.title} memoCount={book.memoCount ?? 0} onClose={() => ask.setReturning(false)} onChoose={(read) => void ctl.returnBook(read)} />
    </>
  );
}

/** 정보 줄 — 정가 · 등록일(라벨 왼쪽 · 값 오른쪽 · 위 1px 선). 살 책은 머리에 정가가 이미 있어 정가 행을 뺀다 (design-rules 1-3 · 10절 41번 b) */
function InfoRows({ book }: { book: Book }) {
  const showPrice = book.ownership !== "wish";
  if (!showPrice && !book.registeredAt) return null;
  return (
    <dl className="manage__info num" data-flip="info">
      {showPrice && (
        <div>
          <dt>{t("common.manage.info-price")}</dt>
          <dd>{priceLabel(book.price)}</dd>
        </div>
      )}
      {book.registeredAt && (
        <div>
          <dt>{t("common.manage.info-registered")}</dt>
          <dd>{dotted(book.registeredAt)}</dd>
        </div>
      )}
    </dl>
  );
}

/**
 * 책 관리 창(~767 · 375 · 360)은 아래에서 올라와 화면 전체를 덮는 창이다 — 모서리 · 딤 · 손잡이 · 끌어내려 닫기 · 바깥 누르기가 없고, 위쪽 고정 바(제목 + X) · 아래 고정 「완료」가 있다 (design-rules 1-3).
 * 768~ 는 가운데 창 그대로(검색 · 등록 화면). 바탕은 SEED ResponsiveDialog 그대로 두고 모양만 덮어쓴다 — 끌기는 `handleOnly`(손잡이를 그리지 않으므로 끌 곳이 없다)로 끈다.
 */
export function BookManageSheet({ ctl }: { ctl: BookManageCtl }) {
  const ask = useAsk();
  const rootRef = useRef<HTMLDivElement>(null);
  // 닫히는 동안에도 내용이 남아 있게 마지막 책을 붙잡아 둔다
  const last = useRef<Book | null>(null);
  if (ctl.book) last.current = ctl.book;
  const book = ctl.book ?? last.current;
  const isOpen = !!ctl.book;
  // 768(md) 아래 = 화면 전체 창 · 그 위 = 가운데 창 (ResponsiveDialog 의 기본 경계와 같다)
  const mobile = useBreakpointValue({ base: true, md: false }) ?? false;
  // 본문이 스크롤돼 첫 줄이 위쪽 바 밑으로 들어가기 시작하면 바 아래에 1px 선이 나타난다
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (isOpen) setScrolled(false);
  }, [isOpen, book?.id]);
  // 열린 동안 history 한 칸 — 뒤로는 창만 닫고, 뒤로가 아닌 모든 닫기는 그 칸을 지운다 (useOverlayBack · 1-3d)
  useOverlayBack(isOpen, ctl.close);
  useFlip(rootRef, `${book?.ownership}`, book?.id ?? "");
  // 반납 기록 단계 — 질문이 닫히고 같은 창에서 이어진다(위쪽 바 · 창 면은 그대로 · 본문 · 아래 영역만 바뀐다). 닫히는 동안에는 단계 모습을 그대로 둔다
  const rec = ctl.record;
  const swap = useStepSwap(!!rec);
  const lastStep = useRef(false);
  const lastRec = useRef<RecordDraft | null>(null);
  if (rec) lastRec.current = rec;
  if (isOpen && !rec) lastStep.current = false;
  if (rec && swap.step) lastStep.current = true;
  const stepRec = rec ?? lastRec.current;
  const showStep = !!stepRec && ((!!rec && swap.step) || (!isOpen && lastStep.current));
  const kbHeight = useKeyboardFit(isOpen && mobile);
  const Title: ElementType = ResponsiveDialog.Title;
  const Description: ElementType = ResponsiveDialog.Description;
  return (
    <>
      <ResponsiveDialog.Root open={isOpen} onOpenChange={(o) => !o && ctl.close()} bottomSheetRootProps={{ handleOnly: true }}>
        <Portal>
          {!mobile && <ResponsiveDialog.Backdrop className="manage-layer" />}
          <ResponsiveDialog.Positioner className={mobile ? "manage-win-pos" : "manage-layer"}>
            <ResponsiveDialog.Content data-testid="book-manage-sheet" className={mobile ? "manage-win" : undefined} style={mobile && kbHeight !== null ? { height: kbHeight } : undefined}>
              {book && (
                <>
                  {mobile ? (
                    <div className="manage-topbar" data-testid="manage-topbar" data-scrolled={scrolled ? "" : undefined}>
                      <Title className="manage-topbar__title">{t("common.manage.title")}</Title>
                      <ResponsiveDialog.CloseButton aria-label={rec ? t("common.return-record.close-aria") : t("common.manage.close")} data-testid={rec ? "sheet-close" : "sheet-x"}>
                        {GlyphClose}
                      </ResponsiveDialog.CloseButton>
                    </div>
                  ) : (
                    <>
                      <ResponsiveDialog.Handle />
                      <ResponsiveDialog.CloseButton aria-label={t("common.action.close")} data-testid="sheet-x">
                        {GlyphClose}
                      </ResponsiveDialog.CloseButton>
                    </>
                  )}
                  <ResponsiveDialog.Body onScroll={mobile ? (e) => setScrolled(e.currentTarget.scrollTop > 0) : undefined}>
                    {showStep && stepRec ? (
                      <RecordStep key="record" ctl={ctl} rec={stepRec} mode="sheet" className="manage--sheet" />
                    ) : (
                    <div className="manage manage--sheet" ref={rootRef} key={book.id} data-register={book.ownership === null ? "" : undefined} data-out={swap.out ? "" : undefined}>
                      <div className="manage__head manage__head--col">
                        <Cover book={book} className="manage__cover" eager />
                        {mobile ? <h2 className="manage__title">{book.title}</h2> : <Title className="manage__title">{book.title}</Title>}
                        <Description className="manage__sub">
                          <span>{book.author}</span>
                          <i aria-hidden="true" />
                          <span>{book.publisher}</span>
                        </Description>
                        {book.ownership === "wish" && (
                          <div className="manage__price">
                            <Text as="span" className="num" textStyle="t7Bold" color="fg.neutral">
                              {priceLabel(book.price)}
                            </Text>
                            <Buy book={book} />
                          </div>
                        )}
                      </div>
                      {book.ownership !== null ? <Controls book={book} ctl={ctl} mode="sheet" onReturn={() => ask.setReturning(true)} flipRoot={rootRef} /> : <RegisterControls onRegister={(o) => void ctl.register(o)} />}
                      {mobile && book.ownership !== null && <InfoRows book={book} />}
                      {book.ownership !== null && <Delete onClick={() => ask.setAsking(true)} />}
                      <SourceLine book={book} />
                      <span className="manage__end" data-testid="manage-scroll-end" aria-hidden="true" />
                    </div>
                    )}
                  </ResponsiveDialog.Body>
                  {showStep && stepRec ? (
                    <ResponsiveDialog.Footer className="rec__foot" data-enter="" data-toast-anchor="">
                      <RecordActions ctl={ctl} rec={stepRec} />
                    </ResponsiveDialog.Footer>
                  ) : book.ownership !== null ? (
                    <ResponsiveDialog.Footer data-out={swap.out ? "" : undefined} data-toast-anchor="">
                      <ResponsiveDialog.Action asChild>
                        <ActionButton variant="brandSolid" size="large" data-testid="sheet-close">
                          {t("common.manage.sheet-done")}
                        </ActionButton>
                      </ResponsiveDialog.Action>
                    </ResponsiveDialog.Footer>
                  ) : (
                    !mobile && <div className="manage__foot-space" aria-hidden="true" />
                  )}
                  <MemoStageView ctl={ctl} variant="window" />
                </>
              )}
            </ResponsiveDialog.Content>
          </ResponsiveDialog.Positioner>
        </Portal>
      </ResponsiveDialog.Root>
      <DeleteConfirm
        open={ask.asking}
        onCancel={() => ask.setAsking(false)}
        memoCount={book?.memoCount ?? 0}
        hasDraft={book ? draftStore.hasAny(book.id) : false}
        onConfirm={async () => {
          ask.setAsking(false);
          await ctl.remove();
        }}
      />
      <ReturnDialog open={ask.returning} title={book?.title ?? ""} memoCount={book?.memoCount ?? 0} onClose={() => ask.setReturning(false)} onChoose={(read) => void ctl.returnBook(read)} />
    </>
  );
}
