import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { bodySnippet, lineClip, segments, squash } from "../../../lib/memoSearch";

type Props = {
  text: string;
  /** 찾은 낱말들(소문자) — 비면 강조 없이 글 그대로 */
  terms: string[];
  /**
   * 걸린 낱말이 가려질 때 줄이는 방식 (design-rules 0-10d)
   * line3 = 본문 3줄 안에 없으면 낱말 앞 약 20자 조각(앞 「…」) · line1 = 한 줄 말줄임 글(챕터 · 책 제목)에서 낱말이 말줄임에 가려지면 낱말 앞 약 4자부터(앞 「…」) · none = 줄이지 않음(열린 메모 목록 · 패널)
   * 판정은 글자 수 어림이 아니라 렌더 뒤 낱말 요소의 위치로 한다(첫 그림 전에 끝낸다 · 깜박임 없음).
   */
  fit?: "none" | "line3" | "line1";
  /** 줄였는가 알린다(조각 줄에 testid 를 달 때) */
  onCut?: (cut: boolean) => void;
  /** 줄임 판정을 하는 글 칸 — 비우면 바로 위 부모 */
  boxRef?: React.RefObject<HTMLElement | null>;
};

/**
 * 찾은 낱말에 <mark>(옅은 노랑 면 + 1px 밑줄)를 칠한 글 — 읽는 도구에는 mark 요소로 전달된다 (design-rules 0-10d · vis-16).
 * 낱말 위치를 렌더 뒤에 재서, 줄 · 말줄임에 가려지면 낱말이 보이게 앞을 「…」로 줄인다.
 */
export function MarkedText({ text, terms, fit = "none", onCut, boxRef }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const sig = `${text}\u0002${terms.join("\u0001")}\u0002${fit}`;
  /** 줄여 그리는 글(신호가 같을 때만 유효) */
  const [cutSig, setCutSig] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const cut = cutSig === sig;
  const whole = fit === "line3" ? squash(text) : text;

  useLayoutEffect(() => {
    if (fit === "none" || cut) return;
    const el = ref.current;
    const box = boxRef?.current ?? el?.parentElement;
    if (!el || !box) return;
    const first = el.querySelector("mark");
    if (!first) return;
    const b = box.getBoundingClientRect();
    const m = first.getBoundingClientRect();
    const hidden = fit === "line3" ? m.bottom > b.bottom + 1 : m.right > b.right + 0.5 && box.scrollWidth > box.clientWidth;
    if (hidden) setCutSig(sig);
  }, [sig, tick, cut, fit, boxRef]);

  // 글 칸 폭이 바뀌면(창 · 글자 크기) 처음부터 다시 판정 — 줄였던 글도 넓어지면 되돌아온다
  useEffect(() => {
    if (fit === "none") return;
    const box = boxRef?.current ?? ref.current?.parentElement;
    if (!box) return;
    let w = box.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(box.clientWidth - w) < 1) return;
      w = box.clientWidth;
      setCutSig(null);
      setTick((n) => n + 1);
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, [fit, boxRef]);

  const shown = cut ? (fit === "line3" ? bodySnippet(text, terms, 20) : lineClip(text, terms, 4)) : null;
  useEffect(() => {
    onCut?.(!!shown);
  }, [!!shown]);

  const body = shown ? shown.text : whole;
  const parts = segments(body, terms);
  return (
    <span ref={ref} className="mk-text" data-testid={shown && fit === "line3" ? "memo-search-snippet" : undefined}>
      {/* 앞 「…」는 읽는 도구에는 이어진 글로 읽힌다(장식) */}
      {shown?.leading && (
        <span className="mk-text__ellipsis" aria-hidden="true">
          {t("common.memo-search.snippet-ellipsis")}
        </span>
      )}
      {parts.map((p, i) =>
        p.mark ? (
          <mark key={i} className="mk" data-testid="memo-search-mark">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </span>
  );
}
