import { ActionButton, Callout, ContentDialog, ProgressCircle, ResponsiveDialog, Text, useBreakpointValue } from "@seed-design/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QuotePhotoStrip, type StripBand } from "../../components/custom/QuotePhotoStrip/QuotePhotoStrip";
import { QuoteHeaderGroup } from "../../components/custom/QuoteHeaderGroup/QuoteHeaderGroup";
import { QuoteParaGroup } from "../../components/custom/QuoteParaGroup/QuoteParaGroup";
import { QuoteCaptureFrame } from "../../components/custom/QuoteCaptureFrame/QuoteCaptureFrame";
import { QuoteFaintGroup } from "../../components/custom/QuoteFaintGroup/QuoteFaintGroup";
import { QuoteWindowLayer } from "../../components/custom/QuoteWindowLayer/QuoteWindowLayer";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";
import { api, ApiError } from "../../lib/api";
import { t } from "../../lib/content";
import { GlyphChevronLeft, GlyphClose } from "../../lib/glyphs";
import { motionOff, tokenMs } from "../../lib/hooks";
import { stagger } from "../../lib/stagger";
import { QUOTE_MAX, appendText, mockPhoto, photoSent, quoteLen, shrinkPhoto } from "../../lib/quote";
import { renderUiNames } from "../../lib/uiNames";
import { bodySentences, joinPicked, judgeItems, type QuotePara } from "../../lib/quoteJudge";
import { leaveForPrivacy, peekReturn, restoreWindow, usePhotoReturnLayer } from "../../lib/photoReturn";
import { useOverlayBack } from "../../lib/router";
import type { QuoteLine, QuoteOcrResponse, QuoteUsage } from "../../lib/types";
import { QuotePickRow, SHIFT } from "./QuotePickRow";
import "./quote-flow.css";

const C = "screens.quote-capture";
const P = "screens.quote-pick";

export type QuoteInsertMode = "append" | "replace" | "fill";

type Props = {
  start: "capture" | "pick";
  /** 입력을 열 때 받아 둔 이번 달 몫 — 없으면 이 틀이 한 번 받는다 */
  usage?: QuoteUsage | null;
  /** 문장 칸에 이미 있는 글(없으면 빈 문자열) — 주소로 연 화면은 응답이 정한 값을 쓴다 */
  existing?: string;
  /** existing 이 「빠른 담기에 쓰던 글」(보관 칸)인가 */
  held?: boolean;
  /** 주소(?state=)로 연 화면 — 문장 칸 · 보관 글 정보를 인식 응답(모의)에서 받는다 */
  fromResponse?: boolean;
  /** 겹침으로 열었는가 — 기기 뒤로가 이 틀을 한 단계씩 닫는다(주소로 연 화면은 쌓지 않는다) */
  overlay?: boolean;
  onInsert: (text: string, mode: QuoteInsertMode) => void;
  onManual: () => void;
  onClose: () => void;
};

type PickState =
  | { status: "loading" }
  | { status: "ok"; lines: QuoteLine[] }
  | { status: "empty" }
  | { status: "error" };

/** 사진 흐름 — 찍기(quote-capture) → 줄 고르기(quote-pick). 사진은 이 틀의 메모리에만 있고 떠나면 아무것도 남지 않는다 (design-rules 0-14) */
export function QuotePhotoFlow({ start, usage: usageProp, existing = "", held = false, fromResponse = false, overlay = true, onInsert, onManual, onClose }: Props) {
  const wide = useBreakpointValue({ base: false, md: true }) ?? false;
  const [stage, setStage] = useState<"capture" | "pick">(start);
  const [usage, setUsage] = useState<QuoteUsage | null>(usageProp ?? null);
  const [afterSend, setAfterSend] = useState(!!usageProp?.afterSend);
  const [denied, setDenied] = useState(usageProp?.camera === "denied");
  const [pick, setPick] = useState<PickState>({ status: "loading" });
  const [meta, setMeta] = useState<{ existing: string; held: string }>({ existing: "", held: "" });
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [photo, setPhoto] = useState("");
  const [leave, setLeave] = useState<"close" | "retake" | null>(null);
  const [merge, setMerge] = useState(false);
  // 흐리게 읽힌 조각 묶음을 펼쳤는가 — 이 화면 안에서만 기억한다(다시 찍으면 접힘으로 처음 · 보통 줄이 없으면 펼친 채) (design-rules 0-15b ③)
  const [faintOpen, setFaintOpen] = useState(false);
  // 쪽 머리말 · 쪽수 묶음을 펼쳤는가 — 같은 규칙(본문이 없고 머리말만 있으면 펼친 채) (design-rules 0-16e)
  const [headerOpen, setHeaderOpen] = useState(false);
  // 「이 문단 전체 고르기」 계단 — 새로 골라지는 문장 id → 늦추는 단계(0~3 · 4번째 행까지만 늦춘다) · 잠깐 뒤 걷는다 (design-rules 0-16f)
  const [sweep, setSweep] = useState<Record<string, number> | null>(null);
  const sweepTimer = useRef(0);
  // 창이 닫히는 중(어둡게 층 · 창 투명) · 찍기 ↔ 고르기 갈아끼우는 중(나가는 창 투명)
  const [closing, setClosing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const blobRef = useRef<Blob | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastId = useRef<string | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const photoRef = useRef("");

  // 이번 달 몫 — 입력을 열 때 받아 둔 값이 없으면 한 번 받는다(받지 못하면 막지 않고 카메라를 연다)
  useEffect(() => {
    if (usageProp !== undefined) return;
    let live = true;
    api
      .quoteUsage()
      .then((u) => {
        if (!live) return;
        setUsage(u);
        setAfterSend(!!u.afterSend);
        setDenied(u.camera === "denied");
      })
      .catch(() => live && setUsage({ limitReached: false, firstUse: !photoSent.seen() }));
    return () => {
      live = false;
    };
  }, []);

  // 사진 주소는 한 번에 하나만 — 바뀌거나 떠나면 해제한다
  const setPhotoUrl = useCallback((url: string) => {
    if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    photoRef.current = url;
    setPhoto(url);
  }, []);
  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    },
    [],
  );

  const run = useCallback(
    (blob: Blob | null) => {
      blobRef.current = blob;
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setStage("pick");
      setPick({ status: "loading" });
      setPicked(new Set());
      setMerge(false);
      setFaintOpen(false);
      setHeaderOpen(false);
      setSweep(null);
      lastId.current = null;
      void (async () => {
        try {
          const res: QuoteOcrResponse = await api.quoteOcr(blob, ac.signal);
          if (ac.signal.aborted) return;
          // 보낸 뒤에는 처음 쓸 때 한 줄이 어느 길에서도 사라진다
          photoSent.mark();
          setUsage((u) => (u ? { ...u, firstUse: false } : u));
          setMeta({ existing: res.existing ?? "", held: res.held ?? "" });
          if (blob) setPhotoUrl(URL.createObjectURL(blob));
          else setPhotoUrl(await mockPhoto(res.lines));
          if (ac.signal.aborted) return;
          if (!res.lines.length) return setPick({ status: "empty" });
          setPick({ status: "ok", lines: res.lines });
          // 본문이 하나도 없으면 남은 묶음을 펼친 채 연다 — 흐린 조각이 있으면 흐린 조각 묶음(faint-only · 머리말 묶음은 접힘) · 아니면 머리말 묶음(header-only) · 주소(?state=)로 연 모의 응답은 시작 모습을 정한다
          const first = judgeItems(res.lines);
          const noBody = bodySentences(first).length === 0;
          setFaintOpen(!!res.faintOpen || (noBody && first.faints.length > 0));
          setHeaderOpen(!!res.headerOpen || (noBody && first.faints.length === 0 && first.headers.length > 0));
          if (res.preselect) {
            const seq = bodySentences(first);
            setPicked(new Set(res.preselect.map((i) => seq[i]?.id).filter((id): id is string => !!id)));
          }
        } catch (e) {
          if (ac.signal.aborted) return;
          // 보낸 사진이 남지 않은 사정 — 인식 실패가 아니라 한도 안내로 받는다
          if (e instanceof ApiError && e.status === 429) {
            setAfterSend(true);
            setUsage((u) => ({ firstUse: false, ...u, limitReached: true }));
            setStage("capture");
            return;
          }
          if (blob) setPhotoUrl(URL.createObjectURL(blob));
          else setPhotoUrl(await mockPhoto([]));
          setPick({ status: "error" });
        }
      })();
    },
    [setPhotoUrl],
  );

  // 주소로 바로 연 줄 고르기 — 열자마자 인식을 시작한다
  useEffect(() => {
    if (start !== "pick") return;
    run(null);
    // 개발 모드는 효과를 한 번 껐다 켠다 — 껐을 때 인식을 멈추므로 다시 켤 때 새로 시작한다
    return () => abortRef.current?.abort();
  }, []);

  // 제목으로 포커스 — 단계가 바뀌면 새 단계의 제목으로
  useEffect(() => {
    if ("instant" in document.documentElement.dataset) return;
    titleRef.current?.focus({ preventScroll: true });
  }, [stage]);

  const lines = useMemo(() => (pick.status === "ok" ? pick.lines : []), [pick]);
  // 판정은 앱이 한 곳(lib/quoteJudge.ts)에서 한다 — 흐림 → 쪽 머리말 → 본문(문장으로 나눔) · 읽은 순서는 그대로 둔다 (design-rules 0-16a)
  const judged = useMemo(() => judgeItems(lines), [lines]);
  const sentences = useMemo(() => bodySentences(judged), [judged]);
  const headerLines = judged.headers;
  const faintLines = judged.faints;
  const hasBody = sentences.length > 0;
  const hasHeader = headerLines.length > 0;
  const hasFaint = faintLines.length > 0;
  const faintOnly = !hasBody && hasFaint;
  const headerOnly = !hasBody && !hasFaint && hasHeader;
  const selectedFaint = faintLines.filter((l) => picked.has(l.id)).length;
  const selectedHeader = headerLines.filter((l) => picked.has(l.id)).length;
  const text = useMemo(() => joinPicked(judged, picked), [judged, picked]);
  const chars = quoteLen(text);
  const count = picked.size;
  // 사진 띠 — 띠 하나 = 문단 하나(고른 문장이 1개 이상이면 · 일부 0.08 · 모두 0.16) · 흐린 · 머리말 조각은 항목 하나 단위 (0-16c)
  const bands = useMemo<StripBand[]>(() => {
    const byItem = new Map(judged.paras.map((pa) => [pa.item.id, pa]));
    return judged.ordered.map((l) => {
      const pa = byItem.get(l.id);
      const level = pa ? (pa.sentences.every((x) => picked.has(x.id)) ? 2 : pa.sentences.some((x) => picked.has(x.id)) ? 1 : 0) : picked.has(l.id) ? 2 : 0;
      return { id: l.id, top: l.top, height: l.height, level };
    });
  }, [judged, picked]);
  const existingText = fromResponse ? meta.existing || meta.held : existing;
  const heldText = fromResponse ? meta.held : held ? existing : "";
  const hasExisting = existingText.trim() !== "";
  const appended = hasExisting ? quoteLen(appendText(existingText, text)) : chars;
  const over = chars > QUOTE_MAX;
  const dirty = pick.status === "ok" && picked.size > 0;

  // 창을 닫는 길 — 넓은 화면은 어둡게 층 · 창이 투명해진 뒤 닫는다(d5 exit) · 움직임 줄이기 · 주소로 연 화면은 바로
  const exit = (fn: () => void) => {
    if (!wide || motionOff()) return fn();
    if (closing) return;
    setClosing(true);
    window.setTimeout(fn, tokenMs("--seed-duration-d5", 250));
  };
  // 찍기 ↔ 고르기 갈아끼움 — 어둡게 층은 그대로 · 나가는 창만 투명해진 뒤(d4 exit) 바뀐다
  const swap = (fn: () => void) => {
    if (!wide || motionOff()) return fn();
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      fn();
    }, tokenMs("--seed-duration-d4", 200));
  };
  const insert = (value: string, mode: QuoteInsertMode) => exit(() => onInsert(value, mode));
  const manual = () => exit(onManual);

  // 뒤로 — 줄 고르기 → 찍기 · 찍기 → 닫기 · 어둡게 층 누르기 · Esc (기기 뒤로도 같은 곳)
  useOverlayBack(overlay, () => back());
  function back() {
    if (stage === "pick") {
      if (dirty) setLeave("close");
      else swap(toCapture);
    } else exit(onClose);
  }
  function toCapture() {
    abortRef.current?.abort();
    setLeave(null);
    setPicked(new Set());
    setStage("capture");
  }
  const retake = () => (dirty ? setLeave("retake") : swap(toCapture));
  const cancelLoading = () => swap(toCapture);

  /** 행 누르기 — Shift 범위는 같은 묶음(본문 문장 · 쪽 머리말 · 흐린 조각) 안에서만 읽은 순서로 잇는다(본문은 문단 경계를 넘는다) · 접힌 묶음 안 조각은 건드리지 않는다 (design-rules 0-15b ⑤ · 0-16c) */
  function toggle(id: string, group: Array<{ id: string }>) {
    const from = lastId.current;
    setPicked((cur) => {
      const n = new Set(cur);
      const a = from ? group.findIndex((l) => l.id === from) : -1;
      const b = group.findIndex((l) => l.id === id);
      if (SHIFT.current && a >= 0 && b >= 0 && a !== b) {
        const on = !cur.has(id);
        group.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((l) => (on ? n.add(l.id) : n.delete(l.id)));
      } else if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
    lastId.current = id;
  }
  // 「읽은 글 전체 고르기 / 해제」 — 본문 문장만 · 고른 쪽 머리말 · 흐린 조각은 그대로 둔다 (design-rules 0-16e)
  const allBodyOn = hasBody && sentences.every((x) => picked.has(x.id));
  const toggleBodyAll = () =>
    setPicked((cur) => {
      const n = new Set(cur);
      sentences.forEach((x) => (allBodyOn ? n.delete(x.id) : n.add(x.id)));
      return n;
    });
  // 「이 문단 전체 고르기 / 해제」 — 안 고른 문장이 하나라도 있으면 나머지를 모두 고르고(위에서 아래로 계단) · 모두 골랐을 때만 모두 푼다(계단 없이 동시에) (design-rules 0-16c · 0-16f)
  const togglePara = (pa: QuotePara) => {
    const all = pa.sentences.every((x) => picked.has(x.id));
    if (!all && !motionOff()) {
      const fresh = pa.sentences.filter((x) => !picked.has(x.id));
      setSweep(Object.fromEntries(fresh.map((x, k) => [x.id, Math.min(k, 3)])));
      window.clearTimeout(sweepTimer.current);
      sweepTimer.current = window.setTimeout(() => setSweep(null), tokenMs("--seed-duration-d6", 300) + 100);
    }
    setPicked((cur) => {
      const n = new Set(cur);
      pa.sentences.forEach((x) => (all ? n.delete(x.id) : n.add(x.id)));
      return n;
    });
    lastId.current = null;
  };
  useEffect(() => () => window.clearTimeout(sweepTimer.current), []);

  function done() {
    if (hasExisting) setMerge(true);
    else insert(text, "fill");
  }

  const handleFile = async (file: File | Blob | null) => {
    if (!file) return swap(() => run(null));
    let blob: Blob = file;
    try {
      blob = await shrinkPhoto(file);
    } catch {
      /* 줄이지 못하면 원본 그대로 보낸다 */
    }
    swap(() => run(blob));
  };

  const limit = usage?.limitReached || afterSend;
  const blocked: "limit" | "permission" | null = !usage ? null : limit ? "limit" : denied ? "permission" : null;
  // 「자세히」에서 뒤로 돌아온 창 — 처음 쓸 때 안내 줄은 떠날 때 보던 그대로, 포커스는 「자세히」 링크로 (design-rules 0-15a)
  const returned = useRef(peekReturn()).current;
  const firstUse = !!usage && (returned ? returned.firstUse : !!usage.firstUse);
  usePhotoReturnLayer("photo", () => ({ firstUse }));
  useEffect(() => {
    if (returned) restoreWindow(returned);
  }, []);
  const goPrivacy = () => leaveForPrivacy("/legal?tab=privacy#privacy-5");

  const privacy = (state: string, light: boolean) => (
    <p className={`qf-privacy${light ? " qf-privacy--light" : ""}`} data-testid="quote-privacy-row">
      <span data-testid="quote-privacy-note">{t(`${C}.${state}.privacy-note`)}</span>{" "}
      <ActionButton variant="ghost" size="xsmall" className="qf-privacy__link" aria-label={t(`${C}.${state}.privacy-link-aria`)} onClick={goPrivacy} data-testid="quote-privacy-link">
        {t(`${C}.${state}.privacy-link`)}
      </ActionButton>
    </p>
  );

  // ── 찍기 ──
  const captureState = blocked === "limit" ? (afterSend ? "limit-reached-after-send" : "limit-reached") : blocked === "permission" ? (firstUse ? "permission-denied-first-use" : "permission-denied") : firstUse ? "first-use" : "default";
  const captureView = !usage ? null : blocked ? (
    <div className="qblock" data-testid="quote-blocked" data-kind={blocked}>
      <div className="qblock__body">
        <StateIllustration art={blocked === "limit" ? "quote-capture--limit-reached" : "register--camera-denied"} className="qblock__art" />
        <h2 className="qblock__title" data-testid="quote-blocked-title">
          {t(`${C}.${captureState}.blocked-title`)}
        </h2>
        <p className="qblock__desc">
          {/* 문장(마침표) 단위로 줄을 나눈다 — 「담을 / 수」처럼 문장 한가운데서 첫 줄이 꽉 차 끊기지 않게 (rv-240 · 문구는 그대로) */}
          {t(`${C}.${captureState}.blocked-description`)
            .split(/(?<=\.)\s+/)
            .map((sentence, i) => (
              <span className="qblock__desc-line" key={i}>
                {renderUiNames(sentence)}
              </span>
            ))}
        </p>
        {afterSend && blocked === "limit" && (
          <p className="qblock__sent" data-testid="quote-sent-note">
            {t(`${C}.limit-reached-after-send.sent-note`)}
          </p>
        )}
      </div>
      <div className="qblock__foot" data-toast-anchor="">
        {blocked === "permission" && firstUse && privacy(captureState, true)}
        {blocked === "permission" && <FileButton label={t(`${C}.${captureState}.gallery`)} aria={t(`${C}.${captureState}.gallery-aria`)} onFile={(f) => void handleFile(f)} />}
        <ActionButton variant="brandSolid" size="large" aria-label={t(`${C}.${captureState}.manual-aria`)} onClick={manual} data-testid="quote-manual">
          {t(`${C}.${captureState}.manual`)}
        </ActionButton>
      </div>
    </div>
  ) : (
    <QuoteCaptureFrame
      mode={wide ? "file-area" : "camera"}
      onShutter={(blob) => void handleFile(blob)}
      onPickFile={(f) => void handleFile(f)}
      onCameraError={() => setDenied(true)}
      onManual={manual}
      guide={
        wide ? (
          firstUse && privacy(captureState, true)
        ) : (
          <>
            <p className="qf-guide" data-testid="quote-capture-guide">
              {t(`${C}.${captureState}.guide`)}
            </p>
            {firstUse && <div className="qf__guide-in">{privacy(captureState, false)}</div>}
          </>
        )
      }
      text={{ shutterAria: t(`${C}.${captureState}.shutter-aria`), gallery: t(`${C}.${captureState}.gallery`), galleryAria: t(`${C}.${captureState}.gallery-aria`), manual: t(`${C}.${captureState}.manual`), manualAria: t(`${C}.${captureState}.manual-aria`), pick: t(`${C}.${captureState}.gallery-pick`), fileHint: t(`${C}.${captureState}.file-area-hint`) }}
    />
  );

  // ── 줄 고르기 ──
  // 문구 키는 보이는 모양에 맞는 상태를 쓴다 — 본문 없음: 흐린 조각 있으면 faint-only · 없으면 header-only / 둘 다 있으면 groups-both / 한쪽만이면 접힘 · 펼침
  const pk = `${P}.${faintOnly ? "faint-only" : headerOnly ? "header-only" : hasHeader && hasFaint ? "groups-both" : hasHeader ? (headerOpen ? "header-expanded" : "header-collapsed") : hasFaint ? (faintOpen ? "faint-expanded" : "faint-collapsed") : "default"}`;
  const fk = `${P}.${hasHeader && hasFaint && hasBody ? "groups-both" : faintOpen ? (faintOnly ? "faint-only" : "faint-expanded") : "faint-collapsed"}`;
  const hk = pk;
  const pickBar = (
    <header className="qf-bar">
      <button type="button" className="qf-bar__back" aria-label={t(`${pk}.${wide ? "close-aria" : "back-aria"}`)} onClick={back} data-testid="quote-pick-back">
        {wide ? GlyphClose : GlyphChevronLeft}
      </button>
      <h1 className="qf-bar__title" ref={titleRef} tabIndex={-1}>
        {t(`${pk}.title`)}
      </h1>
      <ActionButton variant="ghost" size="small" className="qf-bar__retake qf-bar__extra" onClick={retake} data-testid="quote-retake">
        {t(`${pk}.retake`)}
      </ActionButton>
    </header>
  );
  const overState = over ? "selected-too-long" : "default";
  const mk = heldText ? "selected-existing-held" : "selected-existing";
  const appendBlocked = appended > QUOTE_MAX;
  const sheetKey = heldText ? mk : appendBlocked ? "selected-existing-long" : mk;
  const empty = pick.status === "empty";

  const bodyKey = (key: string) => `${pk}.${key}`;
  // 본문 문장 행 번호 — 문단 경계를 넘어 읽은 순서로 센다(0부터 · 첫 행 testid quote-line-first)
  let rowNo = 0;
  const sentenceRow = (pa: QuotePara, si: number) => {
    const sn = pa.sentences[si];
    const on = picked.has(sn.id);
    const prev = si > 0 && picked.has(pa.sentences[si - 1].id);
    const next = si < pa.sentences.length - 1 && picked.has(pa.sentences[si + 1].id);
    const j = rowNo++;
    const key = sn.cut ? (on ? "cut-line-selected-aria" : "cut-line-aria") : on ? "line-selected-aria" : "line-aria";
    return (
      <QuotePickRow
        key={sn.id}
        text={sn.text}
        on={on}
        first={!prev}
        last={!next}
        kind="body"
        aria={t(bodyKey(key), { text: sn.text })}
        testId={j === 0 ? "quote-line-first" : "quote-line"}
        cut={sn.cut ? { label: t(bodyKey("cut-mark")), testId: firstCut.current === sn.id ? "quote-cut-mark-first" : "quote-cut-mark" } : undefined}
        style={stagger(Math.min(j, 8))}
        sweep={sweep?.[sn.id]}
        onToggle={() => toggle(sn.id, sentences)}
      />
    );
  };
  // 첫 「이어지는 글」 표시 — testid quote-cut-mark-first
  const firstCut = useRef<string | null>(null);
  firstCut.current = sentences.find((x) => x.cut)?.id ?? null;
  /** 쪽 머리말 · 흐린 조각 행 — 본문 문장 행과 같은 부품 · 같은 크기다 (글 색만 흐린 조각이 muted) */
  const itemRow = (l: QuoteLine, seq: QuoteLine[], j: number, kind: "header" | "faint") => {
    const on = picked.has(l.id);
    const prev = j > 0 && picked.has(seq[j - 1].id);
    const next = j < seq.length - 1 && picked.has(seq[j + 1].id);
    const keys = kind === "faint" ? [fk, "faint-line-selected-aria", "faint-line-aria"] : [hk, "header-line-selected-aria", "header-line-aria"];
    return (
      <QuotePickRow
        key={l.id}
        text={l.text}
        on={on}
        first={!prev}
        last={!next}
        kind={kind}
        aria={t(`${keys[0]}.${on ? keys[1] : keys[2]}`, { text: l.text })}
        testId={`quote-line-${kind}${j === 0 ? "-first" : ""}`}
        style={stagger(Math.min(j, 5))}
        onToggle={() => toggle(l.id, seq)}
      />
    );
  };

  const pickBody =
    pick.status === "loading" ? (
      <div className="qp-state qp-state--loading" role="status" data-testid="quote-pick-loading">
        <ProgressCircle.Root tone="neutral" size="40" aria-hidden="true">
          <ProgressCircle.Track />
          <ProgressCircle.Range />
        </ProgressCircle.Root>
        <p className="qp-state__loading-text">{t(`${P}.loading.loading-text`)}</p>
        <ActionButton variant="ghost" size="medium" onClick={cancelLoading} data-testid="quote-pick-cancel">
          {t(`${P}.loading.cancel`)}
        </ActionButton>
      </div>
    ) : pick.status === "empty" || pick.status === "error" ? (
      <div className="qp-state" data-testid={`quote-pick-${pick.status}`}>
        {photo && <QuotePhotoStrip className="qp-state__photo" photo={photo} bands={[]} alt={t(`${P}.${pick.status}.photo-alt`)} dim />}
        <StateIllustration art={empty ? "search--no-result" : "state--error"} />
        <h2 className="qp-state__title">{t(`${P}.${pick.status}.${empty ? "empty-title" : "error-title"}`)}</h2>
        <p className="qp-state__desc">{t(`${P}.${pick.status}.${empty ? "empty-description" : "error-description"}`)}</p>
        <div className="qp-state__actions">
          {empty ? (
            <ActionButton variant="brandSolid" size="large" onClick={() => swap(toCapture)} data-testid="quote-retake-main">
              {t(`${P}.empty.retake`)}
            </ActionButton>
          ) : (
            <>
              <ActionButton variant="brandSolid" size="large" onClick={() => run(blobRef.current)} data-testid="quote-retry">
                {t(`${P}.error.retry`)}
              </ActionButton>
              <ActionButton variant="neutralOutline" size="large" onClick={() => swap(toCapture)} data-testid="quote-retake-main">
                {t(`${P}.error.retake`)}
              </ActionButton>
            </>
          )}
          <ActionButton variant="ghost" size="large" aria-label={t(`${P}.${pick.status}.manual-aria`)} onClick={manual} data-testid="quote-manual">
            {t(`${P}.${pick.status}.manual`)}
          </ActionButton>
        </div>
      </div>
    ) : (
      <>
        <div className="qp-cols">
          <div className="qp-photo">
            {photo && <QuotePhotoStrip className="qp-photo__strip" photo={photo} bands={bands} alt={t(`${pk}.photo-alt`)} />}
          </div>
          <section className="qp-pick">
            {/* 본문이 없으면 안내 상자를 대신해 노트 한 곳 — 첫 화면 높이를 아껴 남은 묶음이 아래로 밀리지 않게 (design-rules 0-15b ⑥ · 0-16e) */}
            <div className="qp-guide" data-testid={faintOnly ? "quote-faint-only-note" : headerOnly ? "quote-header-only-note" : "quote-pick-guide"}>
              <Callout.Root tone="neutral">
                <Callout.Content>
                  <Callout.Description>{renderUiNames(faintOnly ? t(`${P}.faint-only.${hasHeader ? "faint-only-note-with-header" : "faint-only-note"}`) : headerOnly ? t(`${P}.header-only.header-only-note`) : t(`${pk}.guide`))}</Callout.Description>
                </Callout.Content>
              </Callout.Root>
            </div>
            {/* 줄 머리 — 본문이 있으면 「읽은 글 전체 고르기 / 해제」(본문 문장만) · 본문이 없으면 「직접 입력」 */}
            {faintOnly || headerOnly ? (
              <div className="qp-listhead">
                <ActionButton variant="ghost" size="small" aria-label={t(`${P}.${faintOnly ? "faint-only" : "header-only"}.manual-aria`)} onClick={manual} data-testid="quote-manual">
                  {t(`${P}.${faintOnly ? "faint-only" : "header-only"}.manual`)}
                </ActionButton>
              </div>
            ) : (
              hasBody && (
                <div className="qp-listhead">
                  <ActionButton variant="ghost" size="small" aria-label={t(`${pk}.${allBodyOn ? "line-none-aria" : "line-all-aria"}`)} onClick={toggleBodyAll} data-testid="quote-line-all">
                    {t(`${pk}.${allBodyOn ? "line-none" : "line-all"}`)}
                  </ActionButton>
                </div>
              )
            )}
            <div className="qp-scroll" data-qfg-scroll="">
              {hasBody && (
                <ul className="qp-paras" data-testid="quote-lines">
                  {judged.paras.map((pa, pi) => {
                    if (pa.sentences.length === 1) return sentenceRow(pa, 0);
                    const selectedN = pa.sentences.filter((x) => picked.has(x.id)).length;
                    const all = selectedN === pa.sentences.length;
                    const info = { index: pa.index, count: pa.sentences.length, selected: selectedN };
                    const firstNo = rowNo;
                    return (
                      <QuoteParaGroup
                        key={pa.item.id}
                        first={judged.paras.findIndex((x) => x.sentences.length > 1) === pi}
                        groupAria={t(bodyKey("para-group-aria"), info)}
                        toggleLabel={t(bodyKey(all ? "para-none" : "para-all"))}
                        toggleAria={t(bodyKey(all ? "para-none-aria" : selectedN > 0 ? "para-all-partial-aria" : "para-all-aria"), info)}
                        headStyle={stagger(Math.min(firstNo, 8))}
                        onToggleAll={() => togglePara(pa)}
                      >
                        {pa.sentences.map((_, si) => sentenceRow(pa, si))}
                      </QuoteParaGroup>
                    );
                  })}
                </ul>
              )}
              {hasHeader && (
                <QuoteHeaderGroup
                  title={t(`${hk}.header-title`, { count: headerLines.length })}
                  toggleAria={t(`${hk}.header-${headerOpen ? "collapse" : "expand"}${selectedHeader > 0 ? "-selected" : ""}-aria`, { count: headerLines.length, selected: selectedHeader })}
                  groupAria={t(`${hk}.header-group-aria`)}
                  selectedCount={selectedHeader}
                  countLabel={t(`${hk}.header-count`, { selected: selectedHeader })}
                  countAria={t(`${hk}.header-count-aria`, { selected: selectedHeader })}
                  expanded={headerOpen}
                  onToggle={() => setHeaderOpen((o) => !o)}
                >
                  <ul className="qp-lines qp-lines--faint" data-testid="quote-header-lines">
                    {headerLines.map((l, j) => itemRow(l, headerLines, j, "header"))}
                  </ul>
                </QuoteHeaderGroup>
              )}
              {hasFaint && (
                <QuoteFaintGroup
                  title={t(`${fk}.faint-title`, { count: faintLines.length })}
                  toggleAria={t(`${fk}.${faintOpen ? "faint-collapse" : "faint-expand"}${selectedFaint > 0 ? "-selected" : ""}-aria`, { count: faintLines.length, selected: selectedFaint })}
                  groupAria={t(`${fk}.faint-group-aria`)}
                  selectedCount={selectedFaint}
                  countLabel={t(`${fk}.faint-count`, { selected: selectedFaint })}
                  countAria={t(`${fk}.faint-count-aria`, { selected: selectedFaint })}
                  hint={faintOpen && !faintOnly ? t(`${P}.faint-expanded.faint-hint`) : undefined}
                  expanded={faintOpen}
                  onToggle={() => setFaintOpen((o) => !o)}
                >
                  <ul className="qp-lines qp-lines--faint" data-testid="quote-faint-lines">
                    {faintLines.map((l, j) => itemRow(l, faintLines, j, "faint"))}
                  </ul>
                </QuoteFaintGroup>
              )}
            </div>
          </section>
        </div>
        <footer className="qp-foot" data-toast-anchor="">
          <p className="qp-foot__status" data-over={over ? "" : undefined} role="status" aria-live="polite" data-testid="quote-pick-status" aria-label={count === 0 ? undefined : t(over ? `${P}.selected-too-long.status-over-aria` : `${pk}.status-aria`, { lines: count, chars, max: QUOTE_MAX })}>
            {count === 0 ? t(`${pk}.status-empty`) : t(`${P}.${overState}.status`, { lines: count, chars, max: QUOTE_MAX })}
          </p>
          {over && (
            <p className="qp-foot__note" data-testid="quote-pick-too-long">
              {renderUiNames(t(`${P}.selected-too-long.too-long-note`, { max: QUOTE_MAX }))}
            </p>
          )}
          <ActionButton variant="brandSolid" size="large" disabled={count === 0 || over} onClick={done} data-testid="quote-pick-done">
            {t(`${pk}.done`)}
          </ActionButton>
        </footer>
      </>
    );

  const captureBar = (
    <header className="qf-bar">
      <button type="button" className="qf-bar__back" aria-label={t(`${C}.${captureState}.${wide ? "close-aria" : "back-aria"}`)} onClick={back} data-testid="quote-capture-back">
        {wide ? GlyphClose : GlyphChevronLeft}
      </button>
      <h1 className="qf-bar__title" ref={titleRef} tabIndex={-1}>
        {t(`${C}.${captureState}.title`)}
      </h1>
    </header>
  );

  const dialogLabel = t(stage === "capture" ? `${C}.${captureState}.title` : `${pk}.title`);
  return (
    <QuoteWindowLayer wide={wide} closing={closing} closeActive={leave === null && !merge} onRequestClose={back}>
    <div className="qf" data-stage={stage} data-dark={stage === "capture" && !blocked && !wide ? "" : undefined} data-blocked={stage === "capture" && blocked ? "" : undefined} data-testid={stage === "capture" ? "quote-capture" : "quote-pick"} role={wide ? undefined : "dialog"} aria-modal={wide ? undefined : true} aria-label={wide ? undefined : dialogLabel}>
      <div
        key={stage}
        className="qf__window"
        data-leaving={leaving ? "" : undefined}
        role={wide ? "dialog" : undefined}
        aria-modal={wide ? true : undefined}
        aria-label={wide ? dialogLabel : undefined}
        data-testid={wide ? (stage === "capture" ? "quote-capture-window" : "quote-pick-window") : undefined}
      >
        {stage === "capture" ? (
          <>
            {captureBar}
            {captureView}
          </>
        ) : (
          <>
            {pickBar}
            {pickBody}
          </>
        )}
      </div>

      {/* 떠나기 · 다시 찍기 확인 — 고른 줄이 사라진다는 한 가지만 · 빨강 아님 */}
      <ContentDialog.Root open={leave !== null} onOpenChange={(o) => !o && setLeave(null)}>
        <ContentDialog.Backdrop />
          <ContentDialog.Positioner>
            <ContentDialog.Content data-testid="quote-pick-leave-dialog">
              <ContentDialog.Header>
                <ContentDialog.Title>{t(`${P}.selected.${leave === "retake" ? "retake-title" : "leave-title"}`)}</ContentDialog.Title>
                <ContentDialog.Description>{t(`${P}.selected.leave-description`)}</ContentDialog.Description>
              </ContentDialog.Header>
              <ContentDialog.Footer>
                <ActionButton variant="ghost" size="large" onClick={() => setLeave(null)} data-testid="quote-pick-leave-stay">
                  {t(`${P}.selected.leave-stay`)}
                </ActionButton>
                <ActionButton variant="neutralSolid" size="large" onClick={() => swap(toCapture)} data-testid="quote-pick-leave-confirm">
                  {t(`${P}.selected.${leave === "retake" ? "retake-confirm" : "leave-confirm"}`)}
                </ActionButton>
              </ContentDialog.Footer>
            </ContentDialog.Content>
          </ContentDialog.Positioner>
      </ContentDialog.Root>

      {/* 문장 칸에 이미 글이 있을 때 — 이어 붙이기 / 바꾸기 */}
      <ResponsiveDialog.Root open={merge} onOpenChange={setMerge}>
        <ResponsiveDialog.Backdrop />
        <ResponsiveDialog.Positioner>
          <ResponsiveDialog.Content data-testid="quote-merge-sheet">
            <ResponsiveDialog.Handle />
            <ResponsiveDialog.CloseButton aria-label={t(`${P}.${sheetKey}.merge-close-aria`)}>
              <span aria-hidden="true">{GlyphClose}</span>
            </ResponsiveDialog.CloseButton>
            <ResponsiveDialog.Body>
              <div className="qms">
                <ResponsiveDialog.Title className="qms__title">{t(`${P}.${sheetKey}.merge-title`)}</ResponsiveDialog.Title>
                <ResponsiveDialog.Description className="qms__desc">{t(`${P}.${sheetKey}.merge-description`)}</ResponsiveDialog.Description>
                {heldText && (
                  <div className="qms__held" data-testid="quote-merge-held-preview" aria-label={t(`${P}.selected-existing-held.merge-held-preview-aria`, { preview: heldText.split(/\r?\n/)[0].slice(0, 30) })}>
                    <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                      {t(`${P}.selected-existing-held.merge-held-label`)}
                    </Text>
                    <p className="qms__held-line">{heldText.split(/\r?\n/)[0]}</p>
                  </div>
                )}
                <ul className="qms__list">
                  <li>
                    <ActionButton variant="brandSolid" size="large" disabled={appendBlocked} onClick={() => insert(text, "append")} data-testid="quote-merge-append">
                      {t(`${P}.${sheetKey}.merge-append`)}
                    </ActionButton>
                    {appendBlocked ? (
                      <p className="qms__bad" data-testid="quote-merge-append-disabled-note">
                        {renderUiNames(t(`${P}.selected-existing-long.merge-append-disabled-note`, { max: QUOTE_MAX }))}
                      </p>
                    ) : (
                      <p>{t(`${P}.${sheetKey}.merge-append-desc`)}</p>
                    )}
                  </li>
                  <li>
                    <ActionButton variant="neutralOutline" size="large" onClick={() => insert(text, "replace")} data-testid="quote-merge-replace">
                      {t(`${P}.${sheetKey}.merge-replace`)}
                    </ActionButton>
                    <p>{t(`${P}.${sheetKey}.merge-replace-desc`)}</p>
                  </li>
                </ul>
              </div>
            </ResponsiveDialog.Body>
          </ResponsiveDialog.Content>
        </ResponsiveDialog.Positioner>
      </ResponsiveDialog.Root>
    </div>
    </QuoteWindowLayer>
  );
}

function FileButton({ label, aria, onFile }: { label: string; aria: string; onFile: (f: File) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        className="qframe__file"
        type="file"
        accept="image/*"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
      <ActionButton variant="neutralOutline" size="large" aria-label={aria} onClick={() => ref.current?.click()} data-testid="quote-gallery">
        {label}
      </ActionButton>
    </>
  );
}

