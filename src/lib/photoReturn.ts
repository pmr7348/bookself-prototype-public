import { useEffect, useRef } from "react";
import { useToast } from "../app/ToastProvider";
import { t } from "./content";
import { adoptOverlays, navigate, overlayCount } from "./router";

/**
 * 「자세히」 왕복 복원 (design-rules 0-15a · 0-15c) — 찍기 창의 「자세히」로 처리방침에 갔다가 뒤로 오면
 * 출발 화면 → 패널 → 찍기 창 → 포커스 「자세히」 순으로 되살린다.
 * 복원 정보는 떠나는 방문 기록 항목(history.state)에만 붙고 주소에는 쓰지 않는다. 쓰던 글은 쓰던 글 보관 칸(memoDraft)이 되살린다.
 * 출발 화면의 겹침 · 패널은 각자 「층」으로 자기 모습을 알려 주고(떠날 때 한 번 모은다), 돌아오면 각자 자기 몫을 되살린다.
 * 패널을 못 되살리면(책이 지워짐 · 목록에 없음) 출발 화면만 열고 찍기 창은 열지 않는다.
 * 복원하지 않는 입구 두 곳(history 「등록 기록」 패널 · 「보기」 목록 위 입력)은 복원 정보를 남기지 않고(패널 · 창 · 스크롤 없음)
 * 보관할 글이 있을 때만 출발 화면이 열린 순간 입구의 보관 토스트를 한 번 띄운다 (design-rules 0-15a 「복원하지 않는 입구 · 보관 토스트」).
 */

/** 메모 틀(입력 단계)을 되살리는 값 */
export type FlowRestore = {
  /** 입력 대상 — "new" 또는 고치던 메모 id */
  target: string;
  /** 목록에서 입력으로 들어왔는가(아니면 책 관리에서 곧장 입력을 열었다) */
  editFromList: boolean;
  /** 문장 모드였는가 */
  quote: boolean;
  /** 빠른 입구로 열린 찍기 창이었는가 — 닫으면 입력을 거치지 않고 입력까지 닫힌다 */
  entry: boolean;
};

export type PhotoReturn = {
  /** 이 이동의 표지 — 같은 복원 정보를 두 번 처리하지 않는다 */
  id: string;
  origin: "books" | "history" | "books.reading-now";
  /** 떠날 때 쌓여 있던 겹침 항목 수 */
  overlays: number;
  /** 처음 쓸 때 안내 줄이 있었는가 */
  firstUse: boolean;
  scroll: { main: number; win: number };
  /** books — 패널(태블릿) · 시트(모바일)로 열려 있던 책 */
  books?: { selectedId: string | null; memoBookId: string | null; editFirst: boolean };
  /** 빠른 입구 · 빠른 담기 창 */
  quick?: { entry: boolean };
  /** history — 메모 모아 보기에서 열려 있던 목록 */
  history?: { kind: "row" | "head"; itemId: string; groupKey: string };
  flow?: FlowRestore;
  /** 복원하지 않는 입구에서 쓰던 글이 보관되었는가 — 출발 화면이 열릴 때 보관 토스트를 한 번 띄운다 */
  kept?: boolean;
};

type Getter = () => Record<string, unknown> | null;
const layers = new Map<string, Getter>();

/** 이 층이 떠 있는 동안 자기 모습을 알려 준다 — get 은 떠나는 순간의 값을 돌려준다 */
export function usePhotoReturnLayer(name: string, get: Getter) {
  const ref = useRef(get);
  ref.current = get;
  useEffect(() => {
    const fn: Getter = () => ref.current();
    layers.set(name, fn);
    return () => {
      if (layers.get(name) === fn) layers.delete(name);
    };
  }, [name]);
}

const scrollMain = () => document.querySelector<HTMLElement>(".shell__main");
const scrollWin = () => document.querySelector<HTMLElement>('[data-testid="quote-capture-window"]');

/** 「자세히」로 떠나는 중인가 — 입력 칸이 사라지면서 띄우던 「쓰던 글 보관」 토스트를 처리방침 위에 띄우지 않는다(보관 토스트는 출발 화면이 다시 열린 순간 한 번) */
let leaving = false;
export const leavingForPrivacy = () => leaving;

/** 찍기 창의 「자세히」 — 복원 정보를 지금 방문 기록 항목에 남기고 처리방침으로 간다. 복원하지 않는 입구는 복원 정보 없이 간다 */
export function leaveForPrivacy(to: string) {
  const all: Record<string, unknown> = {};
  layers.forEach((get) => Object.assign(all, get()));
  const { flow, edit, ...rest } = all as { flow?: Partial<FlowRestore>; edit?: Partial<FlowRestore> & { kept?: boolean } } & Record<string, unknown>;
  const merged = flow || edit ? ({ target: "new", editFromList: false, quote: true, entry: false, ...flow, ...edit } as FlowRestore) : undefined;
  // 복원하는 입구는 4가지뿐 — books 책 관리 패널(시트) · history 메모 패널 · 빠른 입구 · 단독 찍기 화면. 입력 단계(edit)가 있는데 이 넷에 안 드는 곳(history 「등록 기록」 패널 · 「보기」 목록 위 입력)은 복원하지 않는다
  const books = rest.books as { memoBookId?: string | null } | undefined;
  const restorable = !merged || !!rest.quick || !!rest.history || !!books?.memoBookId;
  const origin: PhotoReturn["origin"] = rest.quick ? "books.reading-now" : rest.history ? "history" : "books";
  const base = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, origin, overlays: overlayCount() };
  const snap = (
    restorable
      ? {
          ...rest,
          ...base,
          firstUse: !!rest.firstUse,
          scroll: { main: scrollMain()?.scrollTop ?? 0, win: scrollWin()?.scrollTop ?? 0 },
          ...(merged ? { flow: merged } : null),
          ...(rest.quick ? { quick: { entry: !!merged?.entry } } : null),
        }
      : { ...base, firstUse: false, scroll: { main: 0, win: 0 }, ...(edit?.kept ? { kept: true } : null) }
  ) as PhotoReturn;
  leaving = true;
  window.setTimeout(() => (leaving = false), 1000);
  history.replaceState({ ...(history.state as object | null), photoReturn: snap }, "");
  navigate(to);
}

const keptShown = new Set<string>();
/**
 * 출발 화면이 열린 순간 — 복원하지 않는 입구에서 보관할 글이 있었으면 보관 토스트를 한 번 띄운다 (글이 없으면 없음 · 새 요소 · 새 문구 없음).
 * 두 입구(① history 「등록 기록」 ② 「보기」 목록 위 입력)는 모두 책 쓰던 글 보관 칸에 글을 남기므로 같은 토스트 memo-draft-kept-toast(단추 없음) 하나다 (design-rules 0-15a · rv-267).
 * quote-quick-draft-kept-toast(단추 있음)는 빠른 담기 흐름 안에서 빠른 담기 보관 칸에 글이 남을 때만 MemoEdit 이 쓴다 — 이름 하나에 모양 하나.
 */
export function useKeptReturnToast(_entry: "memo" | "quick") {
  const toast = useToast();
  useEffect(() => {
    const snap = peekReturn();
    if (!snap?.kept || keptShown.has(snap.id)) return;
    keptShown.add(snap.id);
    toast.show({ message: t("screens.memo-edit.typing.draft-kept-toast"), testId: "memo-draft-kept-toast" });
  }, []);
}

const seen = new Set<string>();

/**
 * 이 방문 기록 항목에 복원 정보가 있으면 돌려준다(없으면 null). 화면이 열릴 때 읽는다 — 여러 곳이 읽어도 같은 값이다.
 * 처음 읽을 때 한 번만: 움직임을 끄고(?state= 와 같은 방식) · 떠날 때 쌓아 둔 겹침 항목을 되살리는 겹침이 쓰게 하고 · 잠시 뒤 정리한다.
 */
export function peekReturn(): PhotoReturn | null {
  const st = history.state as { photoReturn?: PhotoReturn } | null;
  const snap = st?.photoReturn;
  if (!snap) return null;
  if (!seen.has(snap.id)) {
    seen.add(snap.id);
    document.documentElement.dataset.instant = "";
    adoptOverlays(snap.overlays, 2500);
    window.setTimeout(() => {
      delete document.documentElement.dataset.instant;
      const cur = history.state as { photoReturn?: unknown } | null;
      if (cur?.photoReturn) {
        const { photoReturn: _gone, ...next } = cur;
        history.replaceState(next, "");
      }
    }, 2500);
  }
  return snap;
}

/** 떠난 자리의 스크롤을 되찾는다(모션 없이) */
export function restoreScroll(snap: PhotoReturn) {
  const apply = () => {
    const main = scrollMain();
    if (main && snap.scroll.main > 0) main.scrollTo({ top: snap.scroll.main, behavior: "instant" });
  };
  requestAnimationFrame(() => {
    apply();
    requestAnimationFrame(apply);
  });
}

/** 창 안 스크롤을 되찾고 포커스를 「자세히」 링크로 돌려준다 — 링크가 그려질 때까지 잠깐 기다린다 */
export function restoreWindow(snap: PhotoReturn) {
  const t0 = performance.now();
  const tick = () => {
    const link = document.querySelector<HTMLElement>('[data-testid="quote-privacy-link"]');
    if (link && link.getClientRects().length > 0) {
      const win = scrollWin();
      if (win && snap.scroll.win > 0) win.scrollTop = snap.scroll.win;
      link.focus({ preventScroll: true });
      return;
    }
    if (performance.now() - t0 < 1500) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
