import { ActionButton, Badge, ContentDialog, Field, Icon, InlineBanner, Portal, ProgressCircle, Text, TextField } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useToast } from "../../../app/ToastProvider";
import { ApiError } from "../../../lib/apiError";
import { api } from "../../../lib/api";
import { t } from "../../../lib/content";
import { GlyphClose, GlyphTrash } from "../../../lib/glyphs";
import { graphemesOf } from "../../../lib/labels";
import { CHAPTER_MAX, MEMO_COUNTER_AT, MEMO_MAX, PAGE_DIGITS, chapterChips, lastChapter, liftMatchingChips, normChapter, parsePage } from "../../../lib/memo";
import { draftStore } from "../../../lib/memoDraft";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { useOverlayBack } from "../../../lib/router";
import type { Book, Memo, MemoContext } from "../../../lib/types";
import { ChapterChipRow } from "../../../components/custom/ChapterChipRow/ChapterChipRow";
import { nextChapterChip } from "../../../lib/chapterNext";
import { MemoScreenBar } from "../../../components/custom/MemoScreenBar/MemoScreenBar";
import { StateIllustration } from "../../../components/custom/StateIllustration/StateIllustration";
import { StickyActionBar } from "../../../components/custom/StickyActionBar/StickyActionBar";

const E = "screens.memo-edit";
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const clampTo = (raw: string, max: number) => {
  const g = graphemesOf(raw);
  return g.length > max ? g.slice(0, max).join("") : raw;
};
const clamp = (raw: string) => clampTo(raw, MEMO_MAX);
/** 챕터 칸은 한 줄 — 줄바꿈은 공백으로 · 20자에서 자른다 (붙여넣기도 같다) */
const clampChapter = (raw: string) => clampTo(raw.replace(/[\r\n]+/g, " "), CHAPTER_MAX);
/** 본문 칸 상자가 이보다 작으면 묶음 사이를 줄인다 — 4줄(t5 줄 높이 × 4 + 칸 안 위 x3_5 + 아래 줄 · 1-15 E2) */
const TIGHT_FIELD = 136;
const tokenEase = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "ease";

type Props = {
  book: Book;
  /** "new" 또는 고칠 메모 id */
  target: string;
  memos: Memo[];
  /** 그 책의 메모 목록을 받았다 — 챕터 미리 채움 · 칩이 이 값으로 정해진다 */
  ready: boolean;
  /** 화면 키보드가 올라와 있다(보이는 높이가 줄어든 상태) */
  kb: boolean;
  /** 주소 ?state= 로 연 화면이 응답으로 받은 시작 입력 */
  ctx?: MemoContext;
  onBack: () => void;
  onSaved: (memo: Memo, created: boolean) => void;
  onDeleted: (memo: Memo) => void;
};

type Init = { body: string; chapter: string; page: string; loaded: boolean; conflict: boolean; base?: string; prefill: string | null; needPrefill: boolean };
type NoteKind = "prefill" | "limit";

/** 보조 줄 자리 — 바뀔 때 옛 줄이 투명도로 나간 뒤 새 줄이 들어온다 (design-rules 1-15 E2 ③) */
function useNoteSlot(kind: NoteKind | null): { shown: NoteKind | null; leaving: boolean } {
  const [shown, setShown] = useState<NoteKind | null>(kind);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (kind === shown) {
      setLeaving(false);
      return;
    }
    if (shown === null || motionOff()) {
      setShown(kind);
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const id = window.setTimeout(() => {
      setShown(kind);
      setLeaving(false);
    }, tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(id);
  }, [kind, shown]);
  return { shown, leaving };
}

/** 메모 입력 (새로 쓰기 · 수정) — design-rules 1-15 E · E2 · F · J. 쓰던 글은 입력마다 이 기기에 적고, 떠날 때만 토스트로 알린다 */
export function MemoEdit({ book, target, memos, ready, kb, ctx, onBack, onSaved, onDeleted }: Props) {
  const toast = useToast();
  const isNew = target === draftStore.NEW;
  const orig = isNew ? null : (memos.find((m) => m.id === target) ?? null);
  const init = useRef<Init | null>(null);
  if (!init.current) {
    const draft = draftStore.get(book.id, target);
    const pre = ctx?.prefill;
    const auto = ready ? lastChapter(memos) : "";
    if (draft) {
      // 고치던 메모가 그 사이 바뀌었거나 지워졌으면 보관 글로 덮어쓰지 않는다 — 충돌 처리 (새 메모로 저장). 보관 글의 챕터 · 쪽수가 빈 값이어도 보관 글이 우선한다(일부러 지운 값을 다시 채우지 않음)
      const conflict = !isNew && (!orig || (!!draft.baseWrittenAt && draft.baseWrittenAt !== (orig.editedAt ?? orig.writtenAt)));
      init.current = { body: draft.body, chapter: draft.chapter ?? "", page: draft.page, loaded: true, conflict, base: draft.baseWrittenAt, prefill: null, needPrefill: false };
    } else if (pre && isNew) {
      const want = pre.chapter === undefined;
      init.current = { body: pre.body, chapter: want ? auto : pre.chapter!, page: pre.page, loaded: false, conflict: false, prefill: want && auto ? auto : null, needPrefill: want && !ready };
    } else if (pre && orig) {
      init.current = { body: pre.body, chapter: pre.chapter ?? orig.chapter ?? "", page: pre.page, loaded: false, conflict: false, base: orig.editedAt ?? orig.writtenAt, prefill: null, needPrefill: false };
    } else if (isNew) {
      init.current = { body: "", chapter: auto, page: "", loaded: false, conflict: false, prefill: auto || null, needPrefill: !ready };
    } else {
      init.current = { body: orig?.body ?? "", chapter: orig?.chapter ?? "", page: orig?.page != null ? String(orig.page) : "", loaded: false, conflict: false, base: orig ? (orig.editedAt ?? orig.writtenAt) : undefined, prefill: null, needPrefill: false };
    }
  }
  const [body, setBody] = useState(init.current.body);
  const [chapter, setChapter] = useState(init.current.chapter);
  const [page, setPage] = useState(init.current.page);
  const [prefillNote, setPrefillNote] = useState<string | null>(init.current.prefill);
  // 「다음 장」 제안 — 미리 채운 값이 정해지는 순간 한 번만 정하고 고정한다(수정 · 보관 글 · 직접 입력한 값은 미리 채움이 아니라 만들지 않는다 · design-rules 0-9f)
  const chaptersOf = (list: Memo[]) => list.map((m) => normChapter(m.chapter)).filter(Boolean);
  const [nextChip, setNextChip] = useState<string | null>(() => (init.current && init.current.prefill !== null && ready ? nextChapterChip(init.current.prefill, chaptersOf(memos)) : null));
  /** 챕터 칸에 직접 입력하는 중 — 첫 숫자가 같은 칩을 앞으로 올린다 (모의 주소는 응답이 정한 시작 입력도 같다) */
  const [typing, setTyping] = useState(ctx?.focus === "chapter" && !!init.current.chapter);
  const [loaded, setLoaded] = useState(init.current.loaded);
  const [conflict, setConflict] = useState(init.current.conflict);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quote, setQuote] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(0);
  const [bodyFocus, setBodyFocus] = useState(false);
  const [fold, setFold] = useState<0 | 1 | 2 | 3>(0);
  /** 키보드가 열려 본문 칸이 4줄(136)에 못 미치는 동안 묶음 사이를 24 → 16 으로 줄인다 */
  const [tight, setTight] = useState(false);
  const base = useRef(init.current.base);
  const touched = useRef(false);
  const chapterTouched = useRef(false);
  const needPrefill = useRef(init.current.needPrefill);
  const done = useRef(false);
  const clearToast = useRef(false);
  const typedSince = useRef(true);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const chapterRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const chapterComposing = useRef(false);
  const alive = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useOverlayBack(quote, () => closeQuote(false));

  const pageNum = parsePage(page);
  const chapterNorm = normChapter(chapter);
  const editingExisting = !isNew && !!orig && !conflict;
  const createMode = isNew || conflict || !orig;
  const filled = body.trim() !== "";
  // 본문이 비어 있으면 챕터 · 쪽수만 바뀌었거나 지웠어도 쓰던 메모로 보관하지 않는다 (저장할 수 없는 글을 남기지 않음 · 값 정리 규칙 (a))
  const dirty = filled && (createMode || body !== orig.body || chapterNorm !== normChapter(orig.chapter) || pageNum !== orig.page);
  const canSave = filled && (createMode || body.trim() !== orig.body.trim() || chapterNorm !== normChapter(orig.chapter) || pageNum !== orig.page);
  const count = graphemesOf(body).length;
  const remaining = MEMO_MAX - count;
  const chapterCount = graphemesOf(chapter).length;

  // 최신 값 — 떠날 때 · 창이 닫힐 때 쓴다
  const live = useRef({ body, chapter, page, dirty });
  live.current = { body, chapter, page, dirty };

  const persist = () => {
    const { body: b, chapter: c, page: p, dirty: d } = live.current;
    if (done.current || !touched.current) return;
    if (d) draftStore.set(book.id, target, { body: b, chapter: c, page: p, baseWrittenAt: base.current });
    else draftStore.remove(book.id, target);
  };
  // 입력마다 이 기기에 적어 둔다(짧게 모아) — 앱 닫기 · 탭 종료에도 남도록 숨김 · 닫힘 때도 적는다
  useEffect(() => {
    if (!touched.current) return;
    const id = window.setTimeout(persist, 300);
    return () => window.clearTimeout(id);
  }, [body, chapter, page]);
  useEffect(() => {
    const flush = () => persist();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, []);
  // 떠날 때만 알린다 — 앱 안에서 뒤로 · 다른 책 · 탭 · 화면 (개발 모드의 effect 재실행은 떠난 것이 아니다)
  useEffect(() => {
    alive.current = true;
    void api.memoEvent("edit_open");
    return () => {
      alive.current = false;
      const kept = touched.current && live.current.dirty && !done.current;
      persist();
      if (kept)
        window.setTimeout(() => {
          if (!alive.current) toast.show({ message: t(`${E}.typing.draft-kept-toast`), testId: "memo-draft-kept-toast" });
        }, 0);
    };
  }, []);

  // 그 책 메모를 늦게 받았다 — 새 메모의 챕터 칸을 그 책 마지막 고친 메모의 챕터로 미리 채운다 (칸을 건드리지 않았을 때만)
  useEffect(() => {
    if (!ready || !needPrefill.current) return;
    needPrefill.current = false;
    if (chapterTouched.current) return;
    const c = lastChapter(memos);
    if (c) {
      setChapter(c);
      setPrefillNote(c);
      setNextChip(nextChapterChip(c, chaptersOf(memos)));
    }
  }, [ready]);

  // 열 때 포커스 — 새 메모만 본문 칸에 자동으로(쓰러 들어온 사람이 한 번 덜 누름) · 수정은 포커스 없이 열린다(키보드는 내려가 있고 삭제 줄이 보인다)
  // 주소(?state=)로 열 때는 평소 주지 않는다(캡처에 키보드 · 포커스 선이 안 찍히게) — 포커스가 모습의 일부인 상태만 응답이 정한다(ctx.focus)
  useEffect(() => {
    const want = ctx?.focus ?? (isNew && !(motionOff() && "instant" in document.documentElement.dataset) ? "body" : null);
    const el = want === "chapter" ? chapterRef.current : want === "body" ? bodyRef.current : null;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  // 응답이 정한 저장 실패 모습 — 열자마자 저장을 한 번 시도한다
  const autoSaved = useRef(false);
  useEffect(() => {
    if (!ctx?.autoSave || autoSaved.current) return;
    autoSaved.current = true;
    touched.current = true;
    void save();
  }, []);

  // 키보드가 올라오며 본문 영역 높이가 바뀌면(패널 높이는 키보드 높이를 읽은 뒤 CSS 가 줄인다) 아래 접힘 계산을 다시 돌린다
  const [, setBodyH] = useState(0);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBodyH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // 키보드가 올라와 본문 칸에 포커스가 있는 동안 — ① 본문 칸 상자가 4줄(136)에 못 미치면 묶음 사이를 24 → 16 으로 줄인다 ② 그래도 최소 높이에 닿고 위쪽이 넘치면 칩 줄 → 글 종류 줄 순으로 접는다 (챕터 칸에 있으면 접지 않는다 — 칩이 그 칸을 돕는다 · 1-15 E2 ⑨)
  useLayoutEffect(() => {
    const want = kb && bodyFocus;
    if (!want) {
      if (fold !== 0) setFold(0);
      if (tight) setTight(false);
      return;
    }
    const el = scrollRef.current;
    const field = el?.querySelector<HTMLElement>(".memo-edit__field");
    if (el && field) {
      // 줄이지 않았을 때의 본문 칸 높이 — 지금 모습의 남는 높이에 줄인 만큼을 되돌려 계산한다(줄임 여부와 관계없이 같은 값이라 깜빡이지 않는다)
      const fixed = el.scrollHeight - field.offsetHeight;
      const shrunk = tight ? (banner === "loaded" ? 3 : 2) * 8 : 0;
      const free = el.clientHeight - fixed - shrunk;
      const needTight = free < TIGHT_FIELD;
      if (needTight !== tight) {
        setTight(needTight);
        return;
      }
    }
    // 넘침 = 스크롤이 생기거나, 본문 상자 아랫변 + 본문 아래 여백이 본문 영역 아랫변을 넘을 때(저장 바와 닿음 · E2 ⑨ 기준 ①)
    const fieldEl = el?.querySelector<HTMLElement>(".memo-edit__field");
    const crowded = !!el && !!fieldEl && fieldEl.getBoundingClientRect().bottom + parseFloat(getComputedStyle(el).paddingBottom) > el.getBoundingClientRect().bottom + 0.5;
    if (el && fold < 3 && (el.scrollHeight - el.clientHeight > 1 || crowded)) setFold((f) => (f === 3 ? 3 : ((f + 1) as 1 | 2 | 3)));
  });

  const onType = (setter: (v: string) => void) => (v: string) => {
    touched.current = true;
    setter(v);
    // 지우기 토스트가 떠 있는 동안 새로 입력하면 그 되돌리기는 거둔다 — 새 입력이 우선 (입력이 생긴 뒤에는 지운 글로 덮어쓰지 않는다)
    if (clearToast.current) {
      clearToast.current = false;
      typedSince.current = true;
      toast.dismiss();
    }
    if (error) setError(false);
  };
  const handleBody = (v: string) => {
    if (composing.current) {
      onType(setBody)(v);
      return;
    }
    onType(setBody)(clamp(v));
    if (graphemesOf(v).length > MEMO_MAX) setBump((n) => n + 1);
  };
  const handlePage = (v: string) => onType(setPage)(v.replace(/\D/g, "").slice(0, PAGE_DIGITS));
  const handleChapter = (v: string) => {
    chapterTouched.current = true;
    setTyping(true);
    onType(setChapter)(chapterComposing.current ? v : clampChapter(v));
  };
  /** 칩 → 그 글이 그대로 칸에 들어가고 포커스는 본문 칸으로 (같은 값 칩이면 포커스만 · 칸 · 보조 줄 그대로) */
  const pickChapter = (c: string) => {
    if (c !== chapterNorm) {
      chapterTouched.current = true;
      onType(setChapter)(c);
      setTyping(false);
      if (!motionOff()) chapterRef.current?.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: tokenMs("--seed-duration-d3", 150), easing: tokenEase("--seed-timing-function-enter") });
    }
    bodyRef.current?.focus({ preventScroll: true });
  };
  /** 지우기 단추 → 칸이 한 번에 비고 포커스는 챕터 칸에 머문다 (글이 투명도로 사라진 뒤 비운다) */
  const clearChapter = () => {
    chapterRef.current?.focus({ preventScroll: true });
    const apply = () => {
      chapterTouched.current = true;
      onType(setChapter)("");
      setTyping(false);
      setPrefillNote(null);
    };
    const el = chapterRef.current;
    if (!el || motionOff()) {
      apply();
      return;
    }
    const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: tokenMs("--seed-duration-d3", 150), easing: tokenEase("--seed-timing-function-exit"), fill: "forwards" });
    a.onfinish = () => {
      apply();
      a.cancel();
    };
  };

  async function save() {
    const { body: b, chapter: c, page: p } = live.current;
    const text = b.trim();
    const pn = parsePage(p);
    const ch = normChapter(c) || null;
    if (!text || saving) return;
    setSaving(true);
    setError(false);
    // 실패해도 글은 이 기기에 남는다
    touched.current = true;
    draftStore.set(book.id, target, { body: b, chapter: c, page: p, baseWrittenAt: base.current });
    try {
      let memo: Memo;
      const create = isNew || conflict || !orig;
      if (create) memo = await api.createMemo(book.id, text, ch, pn);
      else {
        // 바뀐 칸만 보낸다 (CR-03)
        const patch: { body?: string; chapter?: string | null; page?: number | null } = {};
        if (text !== orig.body.trim()) patch.body = text;
        if (ch !== (normChapter(orig.chapter) || null)) patch.chapter = ch;
        if (pn !== orig.page) patch.page = pn;
        memo = await api.updateMemo(orig.id, patch);
      }
      done.current = true;
      draftStore.remove(book.id, target);
      onSaved(memo, create);
    } catch (e) {
      setSaving(false);
      // 다른 기기에서 지워진 메모 — 몇 번을 눌러도 성공할 수 없는 「다시 저장」 대신 충돌 처리(새 메모로 저장)
      if (e instanceof ApiError && e.status === 404 && !isNew) setConflict(true);
      else setError(true);
    }
  }

  async function del() {
    if (!orig || saving) return;
    try {
      await api.deleteMemo(orig.id);
    } catch {
      setError(true);
      return;
    }
    done.current = true;
    onDeleted(orig);
  }

  function clearDraft() {
    const prev = draftStore.get(book.id, target);
    const before = { body, chapter, page, note: prefillNote };
    draftStore.remove(book.id, target);
    setBody(isNew ? "" : (orig?.body ?? ""));
    if (isNew) {
      // 비운 새 메모는 새 메모와 같게 챕터를 다시 미리 채운다 (값 정리 규칙 (c))
      const c = lastChapter(memos);
      setChapter(c);
      setPrefillNote(c || null);
    } else {
      setChapter(orig?.chapter ?? "");
      setPrefillNote(null);
    }
    setTyping(false);
    setPage(isNew ? "" : orig?.page != null ? String(orig.page) : "");
    setLoaded(false);
    setConflict(false);
    touched.current = false;
    typedSince.current = false;
    clearToast.current = true;
    toast.show({
      message: t(`${E}.draft-loaded.${isNew ? "draft-clear-toast" : "draft-clear-toast-edit"}`),
      action: t(`${E}.draft-loaded.draft-clear-undo`),
      actionTestId: "memo-draft-clear-undo",
      testId: "memo-draft-clear-toast",
      onAction: () => {
        if (typedSince.current) return;
        clearToast.current = false;
        setBody(before.body);
        setChapter(before.chapter);
        setPrefillNote(before.note);
        setPage(before.page);
        setLoaded(true);
        if (prev) draftStore.put(book.id, target, prev);
      },
    });
  }

  function openQuote() {
    void api.memoEvent("quote_coming_tap");
    setQuote(true);
  }
  function closeQuote(focusBody: boolean) {
    setQuote(false);
    if (focusBody) window.setTimeout(() => bodyRef.current?.focus(), 0);
  }

  const onKey = (e: KeyboardEvent) => {
    // 태블릿 · PC — Ctrl(맥 Cmd) + Enter 로 저장 (활성일 때만 · Enter 는 줄바꿈)
    if (e.key === "Enter" && (isMac ? e.metaKey : e.ctrlKey) && canSave && !saving) {
      e.preventDefault();
      void save();
    }
  };
  /** 챕터 칸 Enter — 한 줄 칸이라 줄바꿈 대신 본문 칸으로 */
  const onChapterKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      bodyRef.current?.focus({ preventScroll: true });
    }
  };
  /** 본문 밖 빈 곳을 누르면 키보드가 내려간다 (입력 칸 · 단추를 누른 것이 아닐 때) */
  const onBlankClick = (e: MouseEvent) => {
    const tg = e.target as HTMLElement;
    if (tg.closest("input, textarea, button, a, label, [role='button']")) return;
    const a = document.activeElement as HTMLElement | null;
    if (a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT")) a.blur();
  };

  const saveLabel = conflict ? t(`${E}.draft-conflict.save-as-new`) : error ? t(`${E}.save-error.save-retry`) : t(`${E}.default.save`);
  const titleKey = !isNew || conflict ? `${E}.editing.title` : `${E}.default.title`;
  const showDelete = editingExisting && !kb;
  // 안내 줄은 한 번에 하나 — 저장 실패 > 충돌 > 불러온 글. 저장 실패 · 충돌은 아래 고정 「저장」 바로 위(md-18) · 불러온 글만 위쪽 바 아래
  const banner = error ? "error" : conflict ? "conflict" : loaded ? "loaded" : null;
  const keyHint = t(`${E}.default.save-hint`, { key: isMac ? "Cmd" : "Ctrl" });

  // 칩 줄 · 보조 줄 — 보조 줄은 한 번에 하나(한도 줄이 우선)
  const chips = liftMatchingChips(chapterChips(memos), typing ? chapter : "");
  const showChips = (chips.length > 0 || !!nextChip) && fold === 0;
  const limitNow = chapterCount >= CHAPTER_MAX;
  const noteKind: NoteKind | null = limitNow ? "limit" : prefillNote !== null && chapter === prefillNote ? "prefill" : null;
  const note = useNoteSlot(noteKind);

  return (
    <>
      <MemoScreenBar
        title={t(titleKey)}
        subtitle={book.title}
        onBack={onBack}
        backLabel={t(`${E}.default.back-aria`)}
        backTestId="memo-back-button"
        scrolled={scrolled}
        titleRef={titleRef}
      />
      <div
        ref={scrollRef}
        className="memo-flow__body memo-edit"
        data-delete={showDelete ? "" : undefined}
        data-fold={fold || undefined}
        data-chips={showChips ? "" : undefined}
        data-tight={tight ? "" : undefined}
        data-testid="memo-edit-body"
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
        onClick={onBlankClick}
      >
        <div className="inset-column memo-edit__upper">
        {banner === "loaded" && (
          <div className="memo-edit__banner" key={banner}>
            <InlineBanner.Root variant="neutralWeak" data-testid="memo-draft-loaded-line">
              <InlineBanner.Content>
                <InlineBanner.Description>{t(`${E}.draft-loaded.draft-loaded-line`)}</InlineBanner.Description>
              </InlineBanner.Content>
              <InlineBanner.Link aria-label={t(`${E}.draft-loaded.draft-clear-aria`)} onClick={clearDraft} data-testid="memo-draft-clear" asChild>
                <button type="button" className="memo-edit__clear">
                  {t(`${E}.draft-loaded.draft-clear`)}
                </button>
              </InlineBanner.Link>
            </InlineBanner.Root>
          </div>
        )}
        <div className="memo-edit__kind" role="group" aria-label={t(`${E}.default.kind-group-aria`)} data-testid="memo-kind-row">
          <span className="memo-edit__memo-mark" data-testid="memo-kind-memo">
            {t(`${E}.default.kind-memo`)}
          </span>
          <ActionButton
            type="button"
            variant="neutralOutline"
            size="medium"
            className="memo-edit__quote"
            aria-label={t(`${E}.default.kind-quote-aria`)}
            aria-haspopup="dialog"
            onClick={openQuote}
            data-testid="memo-kind-quote"
          >
            {t(`${E}.default.kind-quote`)}
            <Badge variant="weak" tone="neutral" size="medium" className="memo-edit__soon">
              {t(`${E}.default.kind-quote-badge`)}
            </Badge>
          </ActionButton>
        </div>
        <div className="memo-edit__where">
          <div className="memo-edit__position" role="group" aria-label={t(`${E}.default.position-aria`)} data-testid="memo-position-row">
            <Field.Root className="memo-edit__cell">
              <Text as="span" className="memo-edit__label" textStyle="t3Medium" color="fg.neutralMuted" aria-hidden="true">
                {t(`${E}.default.chapter-label`)}
              </Text>
              <TextField.Root variant="outline" size="large" className="memo-edit__chapter-box" value={chapter} onValueChange={handleChapter}>
                <TextField.Input
                  ref={chapterRef}
                  autoComplete="off"
                  enterKeyHint="next"
                  spellCheck={false}
                  placeholder={t(`${E}.default.chapter-placeholder`)}
                  aria-label={t(`${E}.default.chapter-aria`)}
                  aria-describedby={note.shown ? "memo-chapter-note" : undefined}
                  className="memo-edit__chapter-input"
                  onKeyDown={onChapterKey}
                  onCompositionStart={() => {
                    chapterComposing.current = true;
                  }}
                  onCompositionEnd={(ev) => {
                    chapterComposing.current = false;
                    handleChapter(ev.currentTarget.value);
                  }}
                  data-testid="memo-chapter-input"
                />
                <ActionButton
                  type="button"
                  variant="ghost"
                  size="small"
                  layout="iconOnly"
                  className="memo-edit__chapter-clear"
                  data-on={chapter !== "" ? "" : undefined}
                  aria-label={t(`${E}.default.chapter-clear-aria`)}
                  inert={chapter === ""}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={clearChapter}
                  data-testid="memo-chapter-clear"
                >
                  <Icon svg={GlyphClose} />
                </ActionButton>
              </TextField.Root>
            </Field.Root>
            <Field.Root className="memo-edit__cell">
              <Text as="span" className="memo-edit__label" textStyle="t3Medium" color="fg.neutralMuted" aria-hidden="true">
                {t(`${E}.default.page-label`)}
              </Text>
              <TextField.Root variant="outline" size="large" className="memo-edit__page-box" data-empty={page === "" ? "" : undefined} value={page} onValueChange={handlePage}>
                <TextField.Input
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={t(`${E}.default.page-placeholder`)}
                  aria-label={t(`${E}.default.page-aria`)}
                  className="memo-edit__page-input"
                  data-testid="memo-page-input"
                />
                <TextField.SuffixText className="memo-edit__page-suffix">{t(`${E}.default.page-suffix`)}</TextField.SuffixText>
              </TextField.Root>
            </Field.Root>
          </div>
          <div className="memo-edit__note-slot" aria-live="polite">
            {note.shown === "limit" && (
              <Text as="p" id="memo-chapter-note" className="memo-edit__note" data-leaving={note.leaving ? "" : undefined} textStyle="t3Medium" color="fg.neutral" data-testid="memo-chapter-limit-note">
                {t(`${E}.chapter-limit.chapter-limit-note`, { max: CHAPTER_MAX })}
              </Text>
            )}
            {note.shown === "prefill" && (
              <Text as="p" id="memo-chapter-note" className="memo-edit__note" data-leaving={note.leaving ? "" : undefined} textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-chapter-prefill-note">
                {t(`${E}.chapter-prefilled.chapter-prefill-note`)}
              </Text>
            )}
          </div>
        </div>
        </div>
        {/* 칩 줄 — 바깥 전폭(스크롤 영역 = 창 폭) · 열 위치는 안쪽 줄이 만든다 (design-rules 0-7b) */}
        {showChips && <ChapterChipRow chapters={chips} value={chapterNorm} onPick={pickChapter} slideKey={note.shown ?? ""} next={nextChip} />}
        <div className="inset-column memo-edit__lower">
        <Field.Root className="memo-edit__field">
          <TextField.Root variant="outline" size="large" value={body} onValueChange={handleBody}>
            <TextField.Textarea
              ref={bodyRef}
              autoresize={false}
              autoComplete="off"
              spellCheck={false}
              className="memo-edit__input"
              placeholder={t(`${E}.default.input-placeholder`)}
              aria-label={t(`${E}.default.input-aria`)}
              aria-describedby="memo-footer-note"
              onKeyDown={onKey}
              onFocus={() => setBodyFocus(true)}
              onBlur={() => setBodyFocus(false)}
              onCompositionStart={() => {
                composing.current = true;
              }}
              onCompositionEnd={(ev) => {
                composing.current = false;
                handleBody(ev.currentTarget.value);
              }}
              data-testid="memo-input"
            />
            <div className="memo-edit__foot" id="memo-footer-note" data-testid="memo-footer">
              <div className="memo-edit__foot-note">
                {remaining <= 0 ? (
                  <Text as="span" textStyle="t3Medium" color="fg.neutral" data-testid="memo-limit-note">
                    {t(`${E}.near-limit.limit-note`, { max: MEMO_MAX.toLocaleString("ko-KR") })}
                  </Text>
                ) : (
                  <Text as="span" className="memo-edit__hint" textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-save-hint">
                    {keyHint}
                  </Text>
                )}
              </div>
              <Text
                key={bump}
                as="span"
                className="memo-edit__counter"
                data-on={remaining <= MEMO_COUNTER_AT ? "" : undefined}
                data-bump={bump ? "" : undefined}
                textStyle={remaining <= 10 ? "t3Medium" : "t3Regular"}
                color={remaining <= 10 ? "fg.neutral" : "fg.neutralMuted"}
                aria-live="polite"
                data-testid="memo-counter"
              >
                {remaining <= MEMO_COUNTER_AT ? t(`${E}.near-limit.counter`, { remaining: remaining.toLocaleString("ko-KR") }) : ""}
              </Text>
            </div>
          </TextField.Root>
        </Field.Root>
        {showDelete && (
          <ActionButton variant="ghost" size="medium" className="memo-edit__delete" data-testid="memo-delete-button" onClick={() => void del()}>
            {GlyphTrash}
            {t(`${E}.editing.delete-button`)}
          </ActionButton>
        )}
        </div>
      </div>
      <StickyActionBar testId="memo-action-bar" className="memo-flow__bar">
        {(banner === "error" || banner === "conflict") && (
          <div className="memo-edit__alert" key={banner}>
            {banner === "error" ? (
              <InlineBanner.Root variant="warningWeak" data-testid="memo-save-error-line" role="alert">
                <InlineBanner.Content>
                  <InlineBanner.Description>{t(`${E}.save-error.save-error-line`)}</InlineBanner.Description>
                </InlineBanner.Content>
              </InlineBanner.Root>
            ) : (
              <InlineBanner.Root variant="warningWeak" data-testid="memo-draft-conflict-line" role="status">
                <InlineBanner.Content>
                  <InlineBanner.Description>{t(`${E}.draft-conflict.conflict-line`)}</InlineBanner.Description>
                </InlineBanner.Content>
              </InlineBanner.Root>
            )}
          </div>
        )}
        <ActionButton variant="brandSolid" size="large" disabled={!canSave && !saving} data-saving={saving ? "" : undefined} aria-describedby="memo-footer-note" onClick={() => void save()} data-testid="memo-save">
          {saving && (
            <ProgressCircle.Root tone="staticWhite" size="24" aria-hidden="true">
              <ProgressCircle.Track />
              <ProgressCircle.Range />
            </ProgressCircle.Root>
          )}
          {saveLabel}
        </ActionButton>
      </StickyActionBar>
      <ContentDialog.Root open={quote} onOpenChange={(o) => !o && closeQuote(true)}>
        <Portal>
          <ContentDialog.Backdrop />
          <ContentDialog.Positioner>
            <ContentDialog.Content data-testid="memo-quote-coming-dialog" className="memo-quote">
              <StateIllustration art="memo-edit--quote-coming" className="memo-quote__art" />
              <ContentDialog.Header>
                <ContentDialog.Title>{t(`${E}.default.quote-dialog-title`)}</ContentDialog.Title>
                <ContentDialog.Description>{t(`${E}.default.quote-dialog-description`)}</ContentDialog.Description>
              </ContentDialog.Header>
              <ContentDialog.Footer>
                <ActionButton variant="brandSolid" size="large" onClick={() => closeQuote(true)} data-testid="memo-quote-dialog-write">
                  {t(`${E}.default.quote-dialog-write`)}
                </ActionButton>
              </ContentDialog.Footer>
            </ContentDialog.Content>
          </ContentDialog.Positioner>
        </Portal>
      </ContentDialog.Root>
    </>
  );
}
