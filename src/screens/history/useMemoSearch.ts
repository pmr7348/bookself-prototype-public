import { useCallback, useEffect, useRef, useState } from "react";
import { tokenMs } from "../../lib/hooks";
import { api } from "../../lib/api";
import { termsOf } from "../../lib/memoSearch";
import { recentSearches } from "../../lib/searchRecent";
import type { FeedMemo, MemoSearchPage } from "../../lib/types";

/** 치다가 멈춘 뒤 찾기까지의 시간 [가정 · 약 0.3초] (screens.json history.purpose (2) ③) */
export const SEARCH_PAUSE_MS = 300;

/**
 * 찾은 결과 — idle(검색어 없음) · loading(이전 결과가 없는 첫 검색) · ok(0개이면 빈 결과) · error.
 * forQuery = 이 결과를 만든 검색어. 고쳐 치는 동안은 이전 결과(ok)를 그대로 두고 흐리게 보인다 — 「메모 n개」는 새 결과가 올 때만 바뀐다 (pc-199 ⓓ).
 */
export type SearchRes = { status: "idle" | "loading" | "ok" | "error"; items: FeedMemo[]; next: string | null; total: number; forQuery: string; /** 위쪽(더 최근) 이어 받기 커서 — 그 달부터 받은 구간일 때만 */ up: string | null };
const IDLE: SearchRes = { status: "idle", items: [], next: null, total: 0, forQuery: "", up: null };

export type MoreState = "idle" | "loading" | "error";

/** 메모 찾기 상태 — 검색어 · 결과 · 최근 검색어 · 이어 불러오기. 화면(MemoFeedView)이 열고 닫는 일과 겹침은 맡는다 */
export function useMemoSearch(active: boolean) {
  const [query, setQueryState] = useState("");
  const [res, setRes] = useState<SearchRes>(IDLE);
  const [pending, setPending] = useState(false);
  const [more, setMore] = useState<MoreState>("idle");
  const [recent, setRecent] = useState<string[]>(() => recentSearches.list());
  const reqId = useRef(0);
  const resRef = useRef(res);
  resRef.current = res;
  const loadingMore = useRef(false);

  const key = (q: string) => termsOf(q).join(" ");

  /** q 를 찾는다. 이전 결과(ok)가 있으면 그대로 두고 흐리게 · 없으면 자리표시. save = 끝났을 때 결과가 1개 이상이면 최근 검색어에 저장 */
  const run = useCallback((q: string, opts: { save?: boolean } = {}) => {
    if (!termsOf(q).length) return;
    const id = ++reqId.current;
    setPending(true);
    setMore("idle");
    setRes((r) => (r.status === "ok" ? r : { ...IDLE, status: "loading", forQuery: q }));
    api
      .memoSearch(q, null)
      .then((page: MemoSearchPage) => {
        if (id !== reqId.current) return;
        setRes({ status: "ok", items: page.items, next: page.next, total: page.total, forQuery: q, up: page.up ?? null });
        setPending(false);
        void api.memoEvent("search_query");
        if (opts.save && page.total > 0) setRecent(recentSearches.save(q));
      })
      .catch(() => {
        if (id !== reqId.current) return;
        setRes({ ...IDLE, status: "error", forQuery: q });
        setPending(false);
      });
  }, []);

  const setQuery = useCallback((q: string) => {
    setQueryState(q);
    if (!termsOf(q).length) {
      // 칸이 비면 최근 검색어 화면으로 — 결과 · 진행 중이던 찾기를 버린다
      reqId.current++;
      setRes(IDLE);
      setPending(false);
      setMore("idle");
    }
  }, []);

  // 치다가 잠깐 멈추면 찾는다 — 같은 검색을 다시 하지 않는다
  useEffect(() => {
    if (!active || !termsOf(query).length) return;
    if (key(query) === key(resRef.current.forQuery) && resRef.current.status !== "error") return;
    const id = window.setTimeout(() => run(query), tokenMs("--seed-duration-d6", SEARCH_PAUSE_MS));
    return () => window.clearTimeout(id);
  }, [query, active, run]);

  /** 결과가 1개 이상일 때 지금 검색어를 최근 검색어에 올린다 (결과를 누를 때) */
  const saveCurrent = useCallback(() => {
    const r = resRef.current;
    if (r.status === "ok" && r.total > 0) setRecent(recentSearches.save(r.forQuery));
  }, []);

  const removeRecent = useCallback((term: string) => setRecent(recentSearches.remove(term)), []);

  /** 이어 받은 쪽을 결과 뒤에 붙인다 (이미 있는 줄은 건너뜀) */
  const append = useCallback((page: MemoSearchPage, forQuery: string) => {
    setRes((r) => {
      if (r.forQuery !== forQuery) return r;
      const items = [...r.items, ...page.items.filter((n) => !r.items.some((c) => c.id === n.id))];
      return { ...r, items, next: page.next };
    });
  }, []);

  const loadMore = useCallback(() => {
    const r = resRef.current;
    if (r.status !== "ok" || !r.next || loadingMore.current) return;
    loadingMore.current = true;
    setMore("loading");
    api
      .memoSearch(r.forQuery, r.next)
      .then((page) => {
        append(page, r.forQuery);
        setMore("idle");
      })
      .catch(() => setMore("error"))
      .finally(() => {
        loadingMore.current = false;
      });
  }, [append]);

  /** 검색을 닫으며 버린다 — 검색어 · 결과(저장된 최근 검색어만 남는다) */
  const reset = useCallback(() => {
    reqId.current++;
    setQueryState("");
    setRes(IDLE);
    setPending(false);
    setMore("idle");
    setRecent(recentSearches.list());
  }, []);

  /** 안 묶음 책이 바뀌었을 때(사고 싶은 책 · 삭제) 결과에서도 같이 고친다 */
  const mutate = useCallback((fn: (items: FeedMemo[]) => FeedMemo[]) => setRes((r) => (r.status === "ok" ? { ...r, items: fn(r.items) } : r)), []);

  /** 모의 시작 모습 — 최근 검색어를 심고 검색어를 넣어 바로 찾는다 */
  const seed = useCallback(
    (ctx: { query?: string; recent?: string[] }) => {
      if (ctx.recent) {
        recentSearches.seed(ctx.recent);
        setRecent(recentSearches.list());
      }
      if (ctx.query) {
        setQueryState(ctx.query);
        run(ctx.query);
      }
    },
    [run],
  );

  return { query, setQuery, res, setRes, pending, more, recent, run, saveCurrent, removeRecent, append, loadMore, reset, mutate, seed, loadingMore };
}
