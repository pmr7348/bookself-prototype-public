import { ActionButton, PageBanner, Portal, ProgressCircle, ResponsiveDialog, Skeleton, Text } from "@seed-design/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { GlyphCheck, GlyphClose } from "../../../lib/glyphs";
import { groupYears, yearsOf, type MonthCount } from "../../../lib/memoSearch";
import { motionOff } from "../../../lib/hooks";
import { MemoYearChipRow } from "../MemoYearChipRow/MemoYearChipRow";
import "./MemoMonthSheet.css";

export type MonthSheetRow = MonthCount & { /** 이미 불러온 달(near) — 아니면 이어 불러온 뒤 이동(far) */ loaded: boolean };

type Props = {
  open: boolean;
  /** 닫힘 요청 — 닫기 X · 바깥 · Esc · 끌어 내리기 · 뒤로 모두 이동 없는 닫기다 */
  onClose: () => void;
  /** feed = 「메모가 있는 달」 · 「메모 n개」 / search = 「찾은 메모가 있는 달」 · 「찾은 메모 n개」 */
  mode: "feed" | "search";
  /** 기록 종류 칩 — 책 속 문장 · 내 메모를 골랐으면 건수 글이 그 종류로 바뀐다 (design-rules 0-14e) */
  kind?: "all" | "quote" | "memo";
  status: "loading" | "ready" | "error";
  rows: MonthSheetRow[];
  /** 지금 보는 달(맨 위에 보이는 월 머리) */
  currentKey: string | null;
  /** 이어 불러오는 중인 달 */
  loadingKey: string | null;
  /** 약 5초를 넘겨 「불러오는 중」 글자가 더해진다 */
  slow: boolean;
  /** 이동 중 불러오기 실패 / 한 번에 갈 수 있는 상한 초과(실제 계정 전용) */
  jump: "none" | "error";
  /** 이동하려던 달 — 실패 문구에 달 이름이 들어간다 */
  jumpYM?: { year: number; month: number };
  onPick: (row: MonthSheetRow) => void;
  onRetryList: () => void;
  onRetryJump: () => void;
};

/**
 * 달 목록 시트 — SEED ResponsiveDialog(모바일 아래에서 올라오는 시트 · 768 이상 가운데 창) 안의 달 줄 목록 (design-rules 0-10f · 0-10g).
 * 메모가 있는 달만 최근 달부터 · 지금 보는 달은 면 + 「지금」 글자 + 체크 · 12줄을 넘으면 연도 머리 · 열릴 때 지금 줄이 보이도록 즉시 스크롤하고 포커스.
 */
export function MemoMonthSheet({ open, onClose, mode, kind = "all", status, rows, currentKey, loadingKey, slow, jump, jumpYM = { year: 0, month: 0 }, onPick, onRetryList, onRetryJump }: Props) {
  const search = mode === "search";
  const bodyRef = useRef<HTMLDivElement>(null);
  const groups = groupYears(rows);
  const years = yearsOf(rows);
  /** 연도 칩 줄 = 해가 2개 이상 + 목록이 시트 본문 첫 화면을 넘을 때만 (design-rules 0-10m) */
  const [overflow, setOverflow] = useState(false);
  const [curYear, setCurYear] = useState(0);
  /** 칩을 눌러 이동한 해 — 직접 스크롤하기 전까지 위치 표시가 누른 칩에 머문다(목록 끝 짧은 해 · pc-218) */
  const [pinned, setPinned] = useState<number | null>(null);
  const [landedYear, setLandedYear] = useState<number | null>(null);
  const [yearStatus, setYearStatus] = useState("");
  const pinnedRef = useRef<number | null>(null);
  pinnedRef.current = pinned;
  const progScroll = useRef(false);

  const topYear = useCallback(() => {
    const body = bodyRef.current;
    if (!body) return 0;
    let y = 0;
    body.querySelectorAll<HTMLElement>("[data-year-group]").forEach((g) => {
      if (g.offsetTop <= body.scrollTop + 2) y = Number(g.dataset.yearGroup);
    });
    return y || Number(body.querySelector<HTMLElement>("[data-year-group]")?.dataset.yearGroup ?? 0);
  }, []);

  // 열릴 때 지금 줄이 보이도록 본문 스크롤을 즉시 맞추고 포커스(시트가 올라오기 전에)
  useLayoutEffect(() => {
    if (!open || status !== "ready") return;
    const cur = bodyRef.current?.querySelector<HTMLElement>('[data-current="true"]') ?? bodyRef.current?.querySelector<HTMLElement>(".mms__row");
    if (!cur) return;
    cur.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
    cur.focus({ preventScroll: true });
    const body = bodyRef.current!;
    setOverflow(years.length >= 2 && body.scrollHeight > body.clientHeight + 1);
    setPinned(null);
    setLandedYear(null);
    setCurYear(Number(cur.closest<HTMLElement>("[data-year-group]")?.dataset.yearGroup ?? topYear()));
  }, [open, status]);

  // 스크롤을 따라 지금 위치(맨 위 연도 머리의 해)가 바뀐다 — 직접 스크롤(터치 · 휠 · 키)이면 누른 칩 고정(pinned)을 푼다
  useEffect(() => {
    const body = bodyRef.current;
    if (!open || !body) return;
    const onScroll = () => {
      if (pinnedRef.current === null) setCurYear(topYear());
    };
    const user = () => {
      if (!progScroll.current) setPinned(null);
    };
    body.addEventListener("scroll", onScroll, { passive: true });
    body.addEventListener("wheel", user, { passive: true });
    body.addEventListener("touchmove", user, { passive: true });
    body.addEventListener("keydown", user);
    return () => {
      body.removeEventListener("scroll", onScroll);
      body.removeEventListener("wheel", user);
      body.removeEventListener("touchmove", user);
      body.removeEventListener("keydown", user);
    };
  }, [open, status, topYear]);
  // 고정이 풀리면 지금 맨 위 해를 따라간다
  useEffect(() => {
    if (pinned === null && open) setCurYear(topYear());
  }, [pinned, open, topYear]);

  /** 칩 → 시트 본문이 그 해 머리로 부드럽게 이동(시트는 닫히지 않는다) · 끝나면 그 해 머리에 포커스 · 강조 */
  const pickYear = (y: number) => {
    const body = bodyRef.current;
    const group = body?.querySelector<HTMLElement>(`[data-year-group="${y}"]`);
    if (!body || !group) return;
    setPinned(y);
    setCurYear(y);
    setLandedYear(null);
    progScroll.current = true;
    const target = Math.max(0, group.offsetTop);
    const fin = () => {
      progScroll.current = false;
      group.querySelector<HTMLElement>(".mms__year-head")?.focus({ preventScroll: true });
      setLandedYear(y);
      setYearStatus(t("common.memo-month.year-jump-status", { year: y }));
    };
    if (motionOff()) {
      body.scrollTop = target;
      window.setTimeout(fin, 0);
      return;
    }
    if (Math.abs(target - body.scrollTop) > body.clientHeight * 3) body.scrollTop = target + (target > body.scrollTop ? -body.clientHeight : body.clientHeight);
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      body.removeEventListener("scrollend", end);
      window.setTimeout(fin, 0);
    };
    body.addEventListener("scrollend", end);
    window.setTimeout(end, 900);
    body.scrollTo({ top: target, behavior: "smooth" });
  };
  const oldestYear = years[years.length - 1];
  const oldFar = rows.find((r) => r.year === oldestYear && !r.loaded)?.key;

  return (
    <ResponsiveDialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Portal>
        <ResponsiveDialog.Backdrop />
        <ResponsiveDialog.Positioner>
          <ResponsiveDialog.Content className="mms" data-testid="memo-month-sheet">
            <ResponsiveDialog.Handle />
            <ResponsiveDialog.CloseButton aria-label={t("common.memo-month.sheet-close-aria")} data-testid="memo-month-sheet-close">
              {GlyphClose}
            </ResponsiveDialog.CloseButton>
            <ResponsiveDialog.Body className="mms__body-wrap">
              <div className="sheet-frame mms__frame">
                <ResponsiveDialog.Title className="sheet-title">{t(search ? "common.memo-month.sheet-title-search" : "common.memo-month.sheet-title")}</ResponsiveDialog.Title>
                {status === "ready" && overflow && years.length >= 2 && <MemoYearChipRow years={years} current={pinned ?? curYear} pinned={pinned !== null} onPick={pickYear} />}
                <div className="sr-only" role="status" aria-live="polite">
                  {yearStatus}
                </div>
                <div className="mms__body" ref={bodyRef}>
                  {jump !== "none" && (
                    <div className="mms__jump" role="status" data-testid="memo-month-jump-error">
                      <PageBanner.Root variant="weak" tone="warning">
                        <PageBanner.Content>
                          <PageBanner.Body>
                            <PageBanner.Title>{t("common.memo-month.jump-error", { year: jumpYM.year, month: jumpYM.month })}</PageBanner.Title>
                          </PageBanner.Body>
                          <PageBanner.Button type="button" className="mms__jump-btn" onClick={onRetryJump} data-testid="memo-month-jump-retry">
                            {t("common.memo-month.jump-retry")}
                          </PageBanner.Button>
                        </PageBanner.Content>
                      </PageBanner.Root>
                    </div>
                  )}
                  {status === "loading" && (
                    <div className="mms__sk" role="status" aria-label={t("common.memo-month.sheet-loading")} data-testid="memo-month-sheet-loading">
                      {Array.from({ length: 6 }, (_, i) => (
                        <div key={i} className="mms__sk-row" aria-hidden="true">
                          <Skeleton width="calc(var(--seed-dimension-x16) * 2)" height="lineHeight.t5" radius="8" />
                          <Skeleton width="var(--seed-dimension-x10)" height="lineHeight.t5" radius="8" />
                        </div>
                      ))}
                    </div>
                  )}
                  {status === "error" && (
                    <div className="mms__err" data-testid="memo-month-sheet-error" role="alert">
                      <Text as="p" textStyle="t4Regular" color="fg.neutral">
                        {t("common.memo-month.sheet-error")}
                      </Text>
                      <ActionButton variant="neutralWeak" size="medium" className="mms__retry" onClick={onRetryList} data-testid="memo-month-retry">
                        {t("common.memo-month.sheet-retry")}
                      </ActionButton>
                    </div>
                  )}
                  {status === "ready" &&
                    groups.map((g) => {
                      const list = (
                        <ul className="mms__list">
                          {g.rows.map((r) => {
                            const row = rows.find((x) => x.key === r.key)!;
                            const current = r.key === currentKey;
                            const loading = r.key === loadingKey;
                            // 연도 머리 아래 줄은 연도를 되풀이하지 않는 「11월」(row-month-short) · 12줄 이하는 「2026년 11월」
                            const name = g.year === null ? t("common.memo-month.row-month", { year: r.year, month: r.month }) : t("common.memo-month.row-month-short", { month: r.month });
                            const aria = t(search ? "common.memo-month.row-aria-search" : kind !== "all" ? `common.memo-month.row-aria-${kind}` : "common.memo-month.row-aria", { year: r.year, month: r.month, count: r.count });
                            return (
                              <li key={r.key} className="mms__item" data-testid="memo-month-row">
                                <button
                                  type="button"
                                  className="mms__row"
                                  data-current={current ? "true" : undefined}
                                  aria-current={current ? "true" : undefined}
                                  aria-label={loading ? t("common.memo-month.row-loading-aria", { year: r.year, month: r.month }) : aria}
                                  aria-busy={loading ? "true" : undefined}
                                  onClick={() => onPick(row)}
                                  data-testid={current ? "memo-month-row-current" : undefined}
                                  data-month={r.key}
                                >
                                  <span className="mms__row-in" data-testid={current ? undefined : r.key === oldFar ? "memo-month-row-old" : `memo-month-row-${row.loaded ? "near" : "far"}`}>
                                    <Text as="span" className="mms__name" textStyle="t5Regular" color="fg.neutral" data-current={current ? "" : undefined}>
                                      {name}
                                    </Text>
                                    {current && (
                                      <span className="mms__now">
                                        <Text as="span" textStyle="t3Medium" color="fg.neutral">
                                          {t("common.memo-month.current")}
                                        </Text>
                                        <span className="mms__check" aria-hidden="true">
                                          {GlyphCheck}
                                        </span>
                                      </span>
                                    )}
                                    <span className="mms__end">
                                      {loading ? (
                                        <span className="mms__wait" data-testid="memo-month-row-loading">
                                          {slow && (
                                            <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
                                              {t("common.memo-month.row-loading-slow")}
                                            </Text>
                                          )}
                                          <ProgressCircle.Root tone="neutral" size="24" aria-hidden="true">
                                            <ProgressCircle.Track />
                                            <ProgressCircle.Range />
                                          </ProgressCircle.Root>
                                        </span>
                                      ) : (
                                        <Text as="span" className="mms__count" textStyle="t3Regular" color="fg.neutralMuted">
                                          {t(search ? "common.memo-month.row-count-search" : kind !== "all" ? `common.memo-month.row-count-${kind}` : "common.memo-month.row-count", { count: r.count })}
                                        </Text>
                                      )}
                                    </span>
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      );
                      return g.year === null ? (
                        <div key="all">{list}</div>
                      ) : (
                        <div key={g.year} className="mms__year" role="group" aria-label={t("common.memo-month.year-head", { year: g.year })} data-year-group={g.year}>
                          <Text as="span" className="mms__year-head" textStyle="t3Medium" color="fg.neutralMuted" tabIndex={-1} data-landed={landedYear === g.year ? "" : undefined} data-testid={landedYear === g.year ? "memo-month-year-head-landed" : "memo-month-year"}>
                            {t("common.memo-month.year-head", { year: g.year })}
                          </Text>
                          {list}
                        </div>
                      );
                    })}
                </div>
              </div>
            </ResponsiveDialog.Body>
          </ResponsiveDialog.Content>
        </ResponsiveDialog.Positioner>
      </Portal>
    </ResponsiveDialog.Root>
  );
}
