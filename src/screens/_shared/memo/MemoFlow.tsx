import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useToast } from "../../../app/ToastProvider";
import { api } from "../../../lib/api";
import { t } from "../../../lib/content";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { memoAccess, type MemoSort } from "../../../lib/memo";
import { usePhotoReturnLayer, type FlowRestore } from "../../../lib/photoReturn";
import { draftStore } from "../../../lib/memoDraft";
import { useOverlayBack } from "../../../lib/router";
import { isCaptureBrowser } from "../../../lib/captureSignal";
import { useInertBehind } from "../../../lib/useInertBehind";
import { useKeyboardFit } from "../../../lib/useKeyboardFit";
import type { Book, Memo, MemoContext } from "../../../lib/types";
import { KeyboardStandIn, standInHeight } from "../../../components/custom/KeyboardStandIn/KeyboardStandIn";
import { MemoScreenBar } from "../../../components/custom/MemoScreenBar/MemoScreenBar";
import { MemoEdit } from "./MemoEdit";
import type { RecordKind } from "../../../components/custom/RecordKindChipRow/RecordKindChipRow";
import { MemoListBody } from "./MemoList";
import "./MemoFlow.css";

/** 이 틀 안에서 메모가 바뀌었다 — 모아 보기가 카드를 그 자리에서 고친다 (design-rules 1-16 F) */
export type MemoChange = { type: "saved"; memo: Memo; created: boolean } | { type: "deleted"; memo: Memo } | { type: "restored"; memo: Memo };

/** 같은 책의 기록 목록이 둘 겹쳐 있을 수 있다(목록 → 책 제목 → 책 관리 → 「기록 n」) — 앞 목록에서 바뀐 것을 뒤 목록도 그대로 받는다. 닫고 돌아온 목록이 지운 기록을 보이지 않게 */
const peers = new Set<(bookId: string, e: MemoChange) => void>();
const applyChange = (list: Memo[], e: MemoChange): Memo[] => {
  if (e.type === "deleted") return list.filter((m) => m.id !== e.memo.id);
  if (list.some((m) => m.id === e.memo.id)) return list.map((m) => (m.id === e.memo.id ? e.memo : m));
  return [...list, e.memo];
};

export type MemoFlowStart = { stage: "list" } | { stage: "edit"; target: string };

type Props = {
  book: Book;
  /** screen = 주소로 연 한 화면 · window = 책 관리 창 위 전체 화면(모바일) · 검색 · 등록 창 안 · panel = 태블릿 패널 안 · feed = 히스토리 「메모」 보기에서 오른쪽으로 들어오는 전체 화면(모바일) */
  variant: "screen" | "window" | "panel" | "feed";
  start: MemoFlowStart;
  /** 책 관리 줄에서 곧장 입력으로 열었다 — 입력의 뒤로는 목록이 아니라 책 관리다(목록을 거치지 않았다) */
  editFirst?: boolean;
  /** 주소 ?state= 로 연 화면이 응답으로 받은 시작 값 */
  ctx?: MemoContext;
  /** 목록에서 뒤로 — 책 관리(또는 앞 화면)로 */
  onExit: () => void;
  /** 메모가 바뀌어 개수가 달라졌다 */
  onCount?: (count: number) => void;
  /** 책 제목 줄(「›」)을 눌렀다 — 그 책의 책 관리를 연다. 없으면 이 틀을 연 책 관리로 한 걸음 돌아간다(뒤로와 같음 · design-rules 1-16 G) */
  onOpenManage?: () => void;
  /** 책 관리 줄(0개 · 쓰던 메모)에서 곧장 입력을 열어 첫 메모를 저장했다 — 책 관리로 돌아온 토스트의 「보기」가 그 메모가 강조된 목록을 연다 (design-rules 0-9h) */
  onViewSaved?: (memoId: string) => void;
  /** 모아 보기에서 눌러 들어온 메모 — 그 위치로 스크롤된 채 펼쳐지고 짧게 강조된다 (design-rules 1-16 F) */
  focusMemoId?: string;
  onChange?: (e: MemoChange) => void;
  /** 처음 정렬 — 태블릿 피드에서 패널로 열면 위치 순(피드는 시간 · 패널은 장이라 같은 순서가 두 번 보이지 않게). 열려 있는 동안 직접 바꾼 정렬은 유지되고, 다른 줄을 눌러 패널을 바꾸면 다시 이 값이다 (design-rules 0-9e) */
  startSort?: MemoSort;
  /** 메모 찾기에서 눌러 열었다 — 찾은 낱말(소문자) · 그 메모(focusMemoId)의 본문 · 챕터에 강조를 칠한다. 닫으면(태블릿 검색 닫기) 비워 강조만 지운다 (design-rules 0-10d) */
  searchTerms?: string[];
  /** 브라우저 뒤로 한 칸을 쌓는가 — 태블릿 모아 보기 패널은 자기 규칙으로 돌아가 쌓지 않는다 */
  history?: boolean;
  /** 「자세히」에서 돌아와 되살리는 입력 — 이 입력 단계가 문장 모드 · 찍기 창이 열린 채로 처음부터 그려진다(열림 모션 없이 · design-rules 0-15a) */
  restore?: FlowRestore;
};

const L = "screens.memo-list";

/**
 * 메모 화면 틀 — 책 관리 → 메모 목록 → 메모 입력이 한 틀 안에서 바뀐다 (design-rules 1-15 B · G).
 * 모바일은 책 관리 창 위의 전체 화면(가로 이동) · 태블릿은 패널 안(교체 페이드) · 주소로 열면 이동 없이 처음부터 열린 모습.
 */
export function MemoFlow({ book, variant, start, editFirst = false, ctx, onExit, onCount, onOpenManage, onViewSaved, focusMemoId, startSort, history = true, onChange, searchTerms, restore }: Props) {
  const toast = useToast();
  const [stage, setStage] = useState<"list" | "edit">(restore ? "edit" : start.stage);
  const [target, setTarget] = useState(restore ? restore.target : start.stage === "edit" ? start.target : draftStore.NEW);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [memos, setMemos] = useState<Memo[]>([]);
  const [sort, setSort] = useState<MemoSort>(startSort ?? ctx?.sort ?? "recent");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(focusMemoId ? [focusMemoId] : []));
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [enteringId, setEnteringId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [kind, setKind] = useState<RecordKind>(ctx?.kind ?? "all");
  /** 입력을 문장 모드로 열기 · 사진 흐름까지 같이 열기 */
  const [startQuote, setStartQuote] = useState(!!restore?.quote);
  const [startPhoto, setStartPhoto] = useState(!!restore);
  const [listScrolled, setListScrolled] = useState(false);
  const [editFromList, setEditFromList] = useState(restore ? restore.editFromList : !editFirst);
  // 「자세히」 왕복 복원 — 지금 입력 단계의 대상 · 어디서 들어왔는지 (lib/photoReturn.ts)
  usePhotoReturnLayer("flow", () => (stage === "edit" ? { flow: { target, editFromList } } : null));
  const writeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // 전체 덮는 변형(창 · 피드)이 떠 있는 동안 뒤 본문 · 탭바는 inert (design-rules 0-10k ②)
  useInertBehind(rootRef, variant === "feed" || variant === "window", { appRootOnly: variant === "feed" });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const undone = useRef(new Set<string>());
  const past = memoAccess(book) === "past";
  // 실제 키보드(visualViewport) — 화면 · 패널 모두 같은 값 하나로 같은 접힘을 만든다 (design-rules 0-7c)
  const fit = useKeyboardFit(variant === "screen" || variant === "panel");
  // 패널 변형 캡처 전용 — 자동화 브라우저에서만 보이지 않는 조작 요소를 두고, 눌리면 키보드 흉내 대역을 켠다
  const captureTool = variant === "panel" && stage === "edit" && isCaptureBrowser();
  const [captureKb, setCaptureKb] = useState(false);
  // 캡처 전용 — keyboard-open 상태는 앱이 키보드 자리를 스스로 흉내 낸다(보이는 높이를 줄이고 그 아래에 회색 면을 그린다 · 실기기에서는 쓰지 않는다 · design-rules 1-15 E2 ⑨)
  const standIn = stage === "edit" && ((variant === "screen" && ctx?.keyboard) || (variant === "panel" && captureTool && captureKb)) ? standInHeight() : null;
  const kb = standIn !== null ? window.innerHeight - standIn : fit;
  // 패널 높이 상한 = 보이는 높이 − x8 — 패널을 담은 aside 에 직접 건다(키보드가 내려가면 즉시 되돌린다)
  useEffect(() => {
    const aside = rootRef.current?.closest("aside");
    if (variant !== "panel" || kb === null || !aside) return;
    aside.style.maxHeight = `calc(${kb}px - var(--seed-dimension-x8))`;
    return () => {
      aside.style.maxHeight = "";
    };
  }, [variant, kb]);

  const peer = useRef<(bookId: string, e: MemoChange) => void>(() => {});
  peer.current = (bookId, e) => {
    if (bookId !== book.id) return;
    setMemos((cur) => applyChange(cur, e));
    onChange?.(e);
  };
  const mine = useRef((bookId: string, e: MemoChange) => peer.current(bookId, e)).current;
  useEffect(() => {
    peers.add(mine);
    return () => {
      peers.delete(mine);
    };
  }, [mine]);
  /** 이 목록에서 바뀌었다 — 호스트와 뒤에 겹친 같은 책 목록에 알린다 */
  const changed = (e: MemoChange) => {
    onChange?.(e);
    peers.forEach((p) => p !== mine && p(book.id, e));
  };

  const load = useCallback(() => {
    setStatus("loading");
    api
      .memos(book.id)
      .then((list) => {
        setMemos(list);
        setStatus("ok");
        onCount?.(list.length);
      })
      .catch(() => setStatus("error"));
  }, [book.id]);
  useEffect(load, [load]);

  // 이 틀이 열려 있는 동안 history 한 칸(뒤로 = 한 단계씩) — 입력은 한 칸 더
  useOverlayBack(variant !== "screen" && history, () => exit());
  useOverlayBack(variant !== "screen" && history && stage === "edit" && editFromList, () => backToList());

  const later = (fn: () => void) => window.setTimeout(fn, motionOff() ? 0 : tokenMs("--seed-duration-d4", 200));

  function exit() {
    if (variant === "panel" || variant === "screen" || motionOff()) {
      onExit();
      return;
    }
    setLeaving(true);
    window.setTimeout(onExit, tokenMs("--seed-duration-d5", 250));
  }
  function backToList() {
    setStage("list");
    // 창이 단계를 바꾸면 새 단계의 머리 제목으로 포커스
    window.setTimeout(() => titleRef.current?.focus({ preventScroll: true }), 0);
  }
  function openEdit(id: string, opts?: { quote?: boolean; photo?: boolean }) {
    setStartQuote(!!opts?.quote);
    setStartPhoto(!!opts?.photo);
    setTarget(id);
    setEditFromList(true);
    setStage("edit");
  }
  /** 「메모 쓰기」 — 새 메모 보관 글이 있으면 그 글이 채워진 입력이 열린다(새 칸을 또 만들지 않는다) */
  const write = () => openEdit(draftStore.NEW);
  const writeQuote = () => openEdit(draftStore.NEW, { quote: true });
  const writePhoto = () => openEdit(draftStore.NEW, { quote: true, photo: true });

  const settle = (id: string, isNew: boolean) => {
    setHighlightId(id);
    if (isNew) setEnteringId(id);
    window.setTimeout(() => {
      setHighlightId((c) => (c === id ? null : c));
      setEnteringId((c) => (c === id ? null : c));
    }, tokenMs("--seed-duration-d4", 200) + tokenMs("--seed-duration-d6", 300) * 4 + 100);
    // 쪽수 순 · 긴 목록에서는 카드 자리까지 부드럽게 스크롤한다
    window.setTimeout(() => rootRef.current?.querySelector<HTMLElement>(`[data-testid="memo-card-${id}"]`)?.scrollIntoView({ block: "nearest", behavior: motionOff() ? "auto" : "smooth" }), tokenMs("--seed-duration-d5", 250));
  };

  const onSaved = (memo: Memo, created: boolean, extra?: { quoteKept?: boolean }) => {
    const next = created ? [...memos, memo] : memos.map((m) => (m.id === memo.id ? memo : m));
    setMemos(next);
    onCount?.(next.length);
    changed({ type: "saved", memo, created });
    // 저장 뒤: 목록으로 돌아오고 토스트 + 방금 쓴 카드 강조 (확인 창 없음)
    if (editFromList) setStage("list");
    else exit();
    setStatus("ok");
    // 첫 메모(책 관리에서 곧장 입력을 열었던 경우)는 책 관리로 돌아오므로 토스트에 「보기」가 붙는다 — 누르면 방금 쓴 메모가 강조된 목록이 열린다
    const viewable = !editFromList && !!onViewSaved;
    const isQuote = memo.kind === "quote";
    later(() =>
      extra?.quoteKept
        ? toast.show({ message: t("screens.memo-edit.quote-from-photo.memo-quote-kept-toast"), testId: "memo-quote-kept-toast" })
        : toast.show({
            message: t(isQuote ? "screens.memo-edit.quote-typing.saved-toast" : "screens.memo-edit.typing.saved-toast"),
            testId: isQuote ? "quote-saved-toast" : "memo-saved-toast",
            ...(viewable
              ? isQuote
                ? { action: t("common.toast.quote-saved-action"), actionAria: t("common.toast.quote-saved-action-aria"), actionTestId: "quote-saved-view", onAction: () => onViewSaved?.(memo.id) }
                : { action: t("common.toast.memo-saved-action"), actionAria: t("common.toast.memo-saved-action-aria"), actionTestId: "memo-saved-view", onAction: () => onViewSaved?.(memo.id) }
              : null),
          }),
    );
    later(() => {
      settle(memo.id, created);
      window.setTimeout(() => writeRef.current?.focus({ preventScroll: true }), 0);
    });
  };

  const onDeleted = (memo: Memo) => {
    const next = memos.filter((m) => m.id !== memo.id);
    setMemos(next);
    onCount?.(next.length);
    changed({ type: "deleted", memo });
    if (editFromList) setStage("list");
    else exit();
    undone.current.delete(memo.id);
    // 쓰던 글은 되돌리기 토스트가 닫힌 뒤 지운다 (그 전에 되돌리면 그대로)
    const wait = 8000 + tokenMs("--seed-duration-d4", 200) + 100;
    window.setTimeout(() => {
      if (!undone.current.has(memo.id)) draftStore.remove(book.id, memo.id);
    }, wait);
    later(() =>
      toast.show({
        message: t(memo.kind === "quote" ? "screens.memo-edit.quote-editing.delete-undo-toast" : "screens.memo-edit.editing.delete-undo-toast"),
        action: t(memo.kind === "quote" ? "screens.memo-edit.quote-editing.delete-undo-action" : "screens.memo-edit.editing.delete-undo-action"),
        actionTestId: memo.kind === "quote" ? "quote-delete-undo" : "memo-delete-undo",
        testId: memo.kind === "quote" ? "quote-delete-undo-toast" : "memo-delete-undo-toast",
        onAction: () => {
          undone.current.add(memo.id);
          api
            .restoreMemo(memo)
            .then((m) => {
              changed({ type: "restored", memo: m });
              setMemos((cur) => (cur.some((x) => x.id === m.id) ? cur : [...cur, m]));
              // 개수는 저장소에서 다시 센다 — 되돌릴 때 이 목록이 이미 닫혔어도 열려 있는 창 · 패널 · 카드가 같은 수를 보인다 (design-rules 0-20e)
              void api.memos(book.id).then((all) => onCount?.(all.length)).catch(() => {});
              setStatus("ok");
              settle(m.id, true);
            })
            .catch(() => toast.show({ message: t("common.toast.undo-error"), action: t("common.toast.undo-error-action"), testId: "undo-error-toast" }));
        },
      }),
    );
  };

  const toggle = (id: string) =>
    setExpanded((cur) => {
      const n = new Set(cur);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  // 처음 열 때 단계 제목으로 포커스(상태 주소로 열 때는 두지 않는다) — 모아 보기에서 들어왔으면 누른 메모로 (아래)
  const focused = useRef(false);
  useEffect(() => {
    if (focused.current || "instant" in document.documentElement.dataset) return;
    focused.current = true;
    if (stage === "list" && !focusMemoId) titleRef.current?.focus({ preventScroll: true });
  }, []);

  // 모아 보기에서 눌러 들어왔다: 누른 메모는 5줄 접힘 없이 펼치고 → 목록이 처음 그려지기 전에 바 아래 x4 에 오도록 맞추고(첫 화면 안이면 그대로) → 이동이 끝난 뒤 짧게 강조 · 포커스는 누른 카드로 (design-rules 1-16 F)
  // 같은 책 패널에서 다른 카드를 누르면 틀은 그대로 두고 위치 · 펼침 · 강조만 옮겨 간다
  const handled = useRef<string | null>(null);
  useEffect(() => {
    if (!focusMemoId) return;
    setExpanded((cur) => (cur.has(focusMemoId) ? cur : new Set(cur).add(focusMemoId)));
    // 다른 줄을 눌러 패널을 바꾸면 정렬이 처음 값(위치 순)으로 돌아간다 — 같은 줄을 다시 누르면 그대로
    if (startSort && handled.current && handled.current !== focusMemoId) setSort(startSort);
    if (handled.current && handled.current !== focusMemoId && stage === "edit") setStage("list");
  }, [focusMemoId]);
  useLayoutEffect(() => {
    if (!focusMemoId || handled.current === focusMemoId || status !== "ok" || stage !== "list" || !expanded.has(focusMemoId)) return;
    const body = rootRef.current?.querySelector<HTMLElement>(".memo-flow__body");
    const card = rootRef.current?.querySelector<HTMLElement>(`[data-testid="memo-card-${focusMemoId}"]`);
    if (!body || !card) return;
    const again = handled.current !== null;
    handled.current = focusMemoId;
    // 목표 자리 = 카드의 scroll-margin-top(패널은 고정 머리 줄 48 + x4 = 52) · 없으면 본문 위 안 여백
    const pad = parseFloat(getComputedStyle(card).scrollMarginTop) || parseFloat(getComputedStyle(body).paddingTop) || 0;
    const at = (c: HTMLElement, b: HTMLElement) => c.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop;
    const top = at(card, body);
    const inFirst = !again && top >= 0 && top + card.offsetHeight <= body.clientHeight;
    if (!inFirst) {
      body.scrollTo({ top: Math.max(0, top - pad), behavior: again && !motionOff() ? "smooth" : "auto" });
      // 첫 그림 뒤 카드 안 「더보기」 줄이 생겨 위 카드 높이가 늘어나면 누른 카드가 밀린다 — 그림이 자리 잡은 다음 프레임에 한 번 더 같은 선에 맞춘다(부드러운 이동 없이)
      if (!again) {
        const settle = () => {
          const c = rootRef.current?.querySelector<HTMLElement>(`[data-testid="memo-card-${focusMemoId}"]`);
          const bd = rootRef.current?.querySelector<HTMLElement>(".memo-flow__body");
          if (c && bd) bd.scrollTo({ top: Math.max(0, at(c, bd) - pad), behavior: "auto" });
        };
        const list = card.parentElement;
        if (list) {
          const ro = new ResizeObserver(settle);
          ro.observe(list);
          requestAnimationFrame(() => requestAnimationFrame(settle));
          window.setTimeout(() => ro.disconnect(), 600);
        }
      }
    }
    // 강조 시작 = 화면 전환이 끝난 뒤 + d2 — 모바일 전체 화면 d6 · 태블릿 패널 내용 페이드 d4 (design-rules 0-9e · 0-9h)
    const wait = motionOff() ? 0 : again ? 0 : tokenMs(variant === "panel" ? "--seed-duration-d4" : "--seed-duration-d6", 300) + tokenMs("--seed-duration-d2", 100);
    window.setTimeout(() => {
      setHighlightId(focusMemoId);
      window.setTimeout(() => setHighlightId((c) => (c === focusMemoId ? null : c)), tokenMs("--seed-duration-d4", 200) + tokenMs("--seed-duration-d6", 300) * 4 + 100);
    }, wait);
    if (!("instant" in document.documentElement.dataset)) {
      const target = card.querySelector<HTMLElement>('[role="button"]') ?? rootRef.current?.querySelector<HTMLElement>('[data-testid="memo-list-title-row"]');
      target?.focus({ preventScroll: true });
    }
  }, [status, stage, focusMemoId, expanded]);

  // 본문이 아래 고정 영역 밑으로 이어지면 막대 위에 선이 나타난다
  useEffect(() => {
    const el = rootRef.current;
    const body = el?.querySelector<HTMLElement>(".memo-flow__body");
    if (!el || !body) return;
    const sync = () => (body.scrollHeight - body.clientHeight > 1 ? el.setAttribute("data-overflow", "") : el.removeAttribute("data-overflow"));
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(body);
    return () => ro.disconnect();
  });
  const editWaiting = stage === "edit" && target !== draftStore.NEW && status === "loading";
  return (
    <div
      ref={rootRef}
      className="memo-flow"
      data-variant={variant}
      data-stage={stage}
      data-leaving={leaving ? "" : undefined}
      data-enter={(variant === "window" || variant === "feed") && !motionOff() ? "" : undefined}
      data-kb={kb !== null ? "" : undefined}
      style={variant === "screen" && kb !== null ? { height: kb } : undefined}
      data-testid={variant === "screen" ? "memo-screen" : "memo-flow"}
    >
      {stage === "list" ? (
        <div className="memo-flow__stage" key="list" data-fresh={editFromList ? "" : undefined}>
          <MemoScreenBar
            title={book.title}
            onBack={() => (variant === "screen" ? onExit() : exit())}
            backLabel={t(`${L}.default.back-aria`)}
            backTestId="memo-list-back"
            scrolled={listScrolled}
            titleRef={titleRef}
            onTitlePress={onOpenManage ?? (variant === "screen" ? undefined : () => exit())}
          />
          <MemoListBody
              bookId={book.id}
              status={status}
              memos={memos}
              past={past}
              sort={sort}
              onSort={setSort}
              expanded={expanded}
              onToggle={toggle}
              highlightId={highlightId}
              enteringId={enteringId}
              newDraft={draftStore.get(book.id, draftStore.NEW)}
              editDrafts={draftStore.editTargets(book.id)}
              onWrite={write}
              onOpen={openEdit}
              onRetry={load}
              writeRef={writeRef}
              onScrolled={setListScrolled}
              sticky={variant === "panel"}
              markTerms={searchTerms}
              markId={focusMemoId}
              kind={kind}
              onKind={setKind}
              onWriteQuote={writeQuote}
              onPhoto={writePhoto}
            />
        </div>
      ) : (
        <div className="memo-flow__stage" key={`edit-${target}`} data-fresh="">
          {editWaiting ? (
            <MemoScreenBar title={t("screens.memo-edit.editing.title")} subtitle={book.title} onBack={() => backToList()} backLabel={t("screens.memo-edit.default.back-aria")} backTestId="memo-back-button" />
          ) : (
            <MemoEdit
              book={book}
              target={target}
              memos={memos}
              ready={status === "ok"}
              kb={kb !== null}
              startQuote={startQuote}
              startPhoto={startPhoto}
              ctx={ctx && (ctx.edit ? ctx.edit === target : target === draftStore.NEW) ? ctx : undefined}
              onBack={() => (editFromList ? backToList() : exit())}
              onSaved={onSaved}
              onDeleted={onDeleted}
            />
          )}
        </div>
      )}
      {standIn !== null && <KeyboardStandIn height={standIn} />}
      {captureTool && (
        <button
          type="button"
          className="memo-kb-capture-toggle"
          aria-hidden="true"
          tabIndex={-1}
          data-testid="memo-keyboard-capture-toggle"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setCaptureKb((v) => !v);
            // 키보드가 올라온 모습 = 본문 칸에 포커스가 있다 — 주소로 열어 포커스가 없었다면 본문 칸에 둔다(있으면 그대로)
            const body = rootRef.current?.querySelector<HTMLTextAreaElement>('[data-testid="memo-input"]');
            if (body && document.activeElement !== body) body.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
