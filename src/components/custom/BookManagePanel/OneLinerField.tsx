import { Field, Text, TextField, VisuallyHidden } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from "react";
import { t } from "../../../lib/content";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { flattenLines, graphemesOf, normalizeOneLiner, ONE_LINER_MAX, sliceGraphemes } from "../../../lib/labels";

/** 줄 수 — 모바일 창 두 줄(높이 72 덮어쓰기) · 태블릿 패널 세 줄(SEED 기본 94). SEED 타입이 rows 를 내놓지 않아 속성으로 펼쳐 넘긴다 */
const ROWS = { sheet: { rows: 2 }, panel: { rows: 3 } } as Record<"sheet" | "panel", object>;

type Props = {
  /** 저장된(또는 창 초안의) 한 줄 평 */
  value: string;
  /** sheet = 모바일 창 · 검색 · 등록 창(두 줄 높이 72 · 닫는 순간 확정) / panel = 태블릿 패널(세 줄 94 · 칸을 벗어날 때 확정) */
  mode: "sheet" | "panel";
  /** 글이 바뀔 때마다(초안) */
  onChange?: (text: string) => void;
  /** 확정 — 칸을 벗어날 때 · 칸이 사라질 때(다른 책 · 탭 · 화면 이동) (패널) */
  onCommit?: (text: string) => void;
  /** 창 안에서 새로 나타날 때만 올라오며 들어온다(처음부터 있던 칸은 모션 없음) */
  animate?: boolean;
  /** 평가 타일이 먼저 들어오는 중이면 d3 뒤에 */
  afterRate?: boolean;
  /** 읽는 중 · 읽기 전으로 바뀌어 나가는 중 */
  leaving?: boolean;
};

/**
 * 한 줄 평 칸 (design-rules 1-13 A · A-2) — SEED Field > TextField(outline · large) > Textarea 로 만든 높이 고정 입력 칸.
 * 줄바꿈 입력 없음(Enter = 키보드 내리기 · 붙여 넣은 줄바꿈 = 공백) · 50자(글자 단위) · 한글 조합 중 Enter 는 조합 확정이라 막지 않는다 ·
 * 아래 줄: 왼쪽 한도 안내(늘 보임 · 꽉 차면 한 단계 진해짐) / 오른쪽 남은 글자 수(포커스 중에만).
 */
export function OneLinerField({ value, mode, onChange, onCommit, animate = false, afterRate = false, leaving = false }: Props) {
  const [text, setText] = useState(value);
  const [focus, setFocus] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [bump, setBump] = useState(0);
  const [clip, setClip] = useState(false);
  const [live] = useState(animate);
  const [delayed] = useState(afterRate);
  const ref = useRef<HTMLTextAreaElement>(null);
  const wrap = useRef<HTMLElement>(null);
  const composing = useRef(false);
  /** 조합이 시작될 때의 원문 · 선택 범위 — 조합 끝에 한도를 넘으면 이 기준으로 새로 들어간 부분만 줄인다 (CR-06) */
  const compOrigin = useRef<{ value: string; start: number; end: number } | null>(null);
  /** 포커스 스크롤 대기(visualViewport resize 리스너 + 350ms 타이머) 취소 함수 — 하나만 두고 blur · 언마운트 · 다음 포커스에서 취소 (CR-09) */
  const cancelScroll = useRef<(() => void) | null>(null);
  const lastBump = useRef(0);
  const textRef = useRef(text);
  textRef.current = text;
  const valueRef = useRef(value);
  valueRef.current = value;
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;
  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  const count = graphemesOf(text).length;
  const remaining = Math.max(0, ONE_LINER_MAX - count);
  const full = count >= ONE_LINER_MAX;

  /** 밖에서 값이 바뀌면(저장 결과 · 되돌리기) 칸에 포커스가 없을 때만 따라간다 */
  useEffect(() => {
    if (!focus && normalizeOneLiner(value) !== normalizeOneLiner(textRef.current)) setText(value);
  }, [value, focus]);

  const apply = (next: string) => {
    setText(next);
    changeRef.current?.(next);
  };
  /** 한도에서 더 쓰려는 시도 — 숫자가 한 번 크기 반응(연속 시도는 이전 반응이 끝난 뒤에만 · d3) */
  const tryBump = () => {
    const now = performance.now();
    if (now - lastBump.current < tokenMs("--seed-duration-d3", 150)) return;
    lastBump.current = now;
    setBump((n) => n + 1);
  };

  const handleValue = (v: string) => {
    let next = flattenLines(v);
    if (!composing.current) {
      const g = graphemesOf(next);
      if (g.length > ONE_LINER_MAX) {
        next = g.slice(0, ONE_LINER_MAX).join("");
        tryBump();
      }
    }
    apply(next);
  };

  /** 조합이 끝났다 — 한도를 넘으면 기존 글은 두고 새로 들어간 부분만 남은 자리만큼 남긴다(붙여 넣기와 같은 원칙) · 캐럿은 남긴 글 끝에 */
  const endComposition = (el: HTMLTextAreaElement) => {
    const origin = compOrigin.current;
    compOrigin.current = null;
    const v = flattenLines(el.value);
    if (graphemesOf(v).length <= ONE_LINER_MAX || !origin) {
      handleValue(el.value);
      return;
    }
    const head = origin.value.slice(0, origin.start);
    const tail = origin.value.slice(origin.end);
    if (!(v.length >= head.length + tail.length && v.startsWith(head) && v.endsWith(tail))) {
      handleValue(el.value); // 원문과 맞춰 볼 수 없으면 예전처럼 앞 50자
      return;
    }
    let add = v.slice(head.length, v.length - tail.length);
    const room = ONE_LINER_MAX - graphemesOf(head + tail).length;
    add = sliceGraphemes(add, Math.max(0, room));
    tryBump();
    const caret = (head + add).length;
    apply(head + add + tail);
    requestAnimationFrame(() => el.setSelectionRange(caret, caret));
  };

  /** 붙여 넣기 · 끌어다 놓기 — 줄바꿈은 공백 하나로 · 50자에서 자른다 */
  const insert = (raw: string) => {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart ?? text.length;
    const e = el.selectionEnd ?? s;
    const head = text.slice(0, s);
    const tail = text.slice(e);
    let add = flattenLines(raw);
    const room = ONE_LINER_MAX - graphemesOf(head + tail).length;
    if (graphemesOf(add).length > room) {
      add = sliceGraphemes(add, Math.max(0, room));
      tryBump();
    }
    const caret = (head + add).length;
    apply(head + add + tail);
    requestAnimationFrame(() => el.setSelectionRange(caret, caret));
  };
  const insertRef = useRef(insert);
  insertRef.current = insert;
  const onPaste = (ev: ClipboardEvent<HTMLTextAreaElement>) => {
    ev.preventDefault();
    insert(ev.clipboardData.getData("text"));
  };
  const onDrop = (ev: DragEvent<HTMLTextAreaElement>) => {
    ev.preventDefault();
    insert(ev.dataTransfer.getData("text"));
  };
  /** Enter 는 줄을 나누지 않고 키보드만 내린다(Shift + Enter 포함) · 한글 조합 중 Enter 는 조합 확정이라 막지 않는다 */
  const onKeyDown = (ev: KeyboardEvent<HTMLTextAreaElement>) => {
    if (ev.key !== "Enter" || ev.nativeEvent.isComposing || ev.keyCode === 229) return;
    ev.preventDefault();
    ev.currentTarget.blur();
  };

  /** beforeinput — 줄 나눔 입력 막기 · 50자에서 더 쓰려는 입력 막기(캐럿이 끝으로 튀지 않게 입력 전에 막는다) */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = (ev: Event) => {
      const e = ev as InputEvent;
      if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") {
        e.preventDefault();
        return;
      }
      if (e.inputType === "insertText" && !e.isComposing && e.data) {
        const s = el.selectionStart ?? 0;
        const en = el.selectionEnd ?? s;
        const after = graphemesOf(el.value.slice(0, s) + e.data + el.value.slice(en)).length;
        if (after > ONE_LINER_MAX) {
          e.preventDefault();
          // 한 글자씩 치는 입력은 막기만 · 여러 글자가 한꺼번에 들어오면(받아쓰기 · 자동 완성) 50자에서 잘라 넣는다
          if (graphemesOf(e.data).length > 1) insertRef.current(e.data);
          else tryBump();
        }
      }
    };
    el.addEventListener("beforeinput", h);
    return () => el.removeEventListener("beforeinput", h);
  }, []);

  // 칸 밖(포커스 없음)에서 값이 두 줄을 넘으면 맨 위부터 보이고 셋째 줄 윗부분을 가린다 (clip-path · textarea 는 줄 말줄임이 안 된다)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!focus) el.scrollTop = 0;
    setClip(!focus && el.scrollHeight > el.clientHeight + 1);
  }, [text, focus]);

  // 낭독: 남은 수 10 · 0 에 닿는 순간에만 (글자마다 읽지 않는다)
  const prevRemaining = useRef(remaining);
  useEffect(() => {
    if (focus && prevRemaining.current !== remaining && (remaining === 10 || remaining === 0)) setAnnounce(t("common.one-liner.counter-aria", { remaining }));
    prevRemaining.current = remaining;
  }, [remaining, focus]);
  useEffect(() => {
    if (!focus) setAnnounce("");
  }, [focus]);

  // 패널: 칸이 사라질 때(다른 책 · 탭 · 화면 이동) 확정
  useEffect(
    () => () => {
      cancelScroll.current?.();
      if (commitRef.current && normalizeOneLiner(textRef.current) !== normalizeOneLiner(valueRef.current)) commitRef.current(textRef.current);
    },
    [],
  );

  /** 포커스 — 키보드 높이가 정해진 뒤(visualViewport resize 한 번) 칸 블록 전체가 보이는 가장 적은 만큼만 스크롤한다 (A-2 ②) */
  const onFocus = () => {
    setFocus(true);
    cancelScroll.current?.();
    const block = wrap.current;
    if (!block) return;
    const vv = window.visualViewport;
    let timer = 0;
    const cancel = () => {
      window.clearTimeout(timer);
      vv?.removeEventListener("resize", go);
      if (cancelScroll.current === cancel) cancelScroll.current = null;
    };
    const go = () => {
      cancel();
      block.scrollIntoView({ block: "nearest", behavior: motionOff() ? "instant" : "smooth" });
    };
    cancelScroll.current = cancel;
    vv?.addEventListener("resize", go, { once: true });
    timer = window.setTimeout(go, 350);
  };
  const onBlur = () => {
    cancelScroll.current?.();
    setFocus(false);
    // 앞뒤 공백 정리 — 확정 때 지운다
    const trimmed = normalizeOneLiner(textRef.current) ?? "";
    if (trimmed !== textRef.current) apply(trimmed);
    commitRef.current?.(trimmed);
  };

  return (
    <section ref={wrap} className="manage__group manage__one" data-mode={mode} data-live={live ? "" : undefined} data-delay={live && delayed ? "" : undefined} data-out={leaving ? "" : undefined} data-testid="one-liner-field">
      <Text as="h3" textStyle="t3Medium" color="fg.neutralMuted">
        {t("common.one-liner.label")}
      </Text>
      <Field.Root>
        <TextField.Root variant="outline" size="large" value={text} onValueChange={handleValue}>
          <TextField.Textarea
            ref={ref}
            {...ROWS[mode]}
            autoresize={false}
            autoComplete="off"
            enterKeyHint="done"
            spellCheck={false}
            className="manage__one-input"
            data-clip={clip ? "" : undefined}
            placeholder={t("common.one-liner.placeholder")}
            aria-label={t("common.one-liner.input-aria")}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onDrop={onDrop}
            onFocus={onFocus}
            onBlur={onBlur}
            onCompositionStart={(ev) => {
              composing.current = true;
              const el = ev.currentTarget;
              compOrigin.current = { value: el.value, start: el.selectionStart ?? el.value.length, end: el.selectionEnd ?? el.selectionStart ?? el.value.length };
            }}
            onCompositionEnd={(ev) => {
              composing.current = false;
              endComposition(ev.currentTarget);
            }}
            data-testid="one-liner-input"
          />
        </TextField.Root>
      </Field.Root>
      <div className="manage__one-foot">
        <Text as="span" className="manage__one-hint" textStyle={full ? "t3Medium" : "t3Regular"} color={full ? "fg.neutral" : "fg.neutralMuted"} data-full={full ? "" : undefined} data-testid={full ? "one-liner-limit-note" : "one-liner-hint"}>
          {t("common.one-liner.limit-note", { max: ONE_LINER_MAX })}
        </Text>
        <Text as="span" className="manage__one-count num" textStyle={remaining <= 10 ? "t3Medium" : "t3Regular"} color={remaining <= 10 ? "fg.neutral" : "fg.neutralMuted"} data-visible={focus ? "" : undefined} data-testid="one-liner-counter" aria-hidden="true">
          <span key={bump} className="manage__one-num" data-bump={bump ? "" : undefined}>
            {t("common.one-liner.counter", { remaining })}
          </span>
        </Text>
      </div>
      <VisuallyHidden aria-live="polite" role="status">
        {announce}
      </VisuallyHidden>
    </section>
  );
}
