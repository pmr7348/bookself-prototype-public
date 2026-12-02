import { Text } from "@seed-design/react";
import { useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import { RecordFilterToggle } from "../../components/custom/RecordFilterToggle/RecordFilterToggle";
import { ViewToggle, type View } from "../../components/custom/ViewToggle/ViewToggle";
import { formatNumber, t } from "../../lib/content";
import { motionOff, tokenMs } from "../../lib/hooks";
import { statusLabel, tabLabel } from "../../lib/labels";
import type { FilterId, TabId } from "../../lib/types";

/** 줄이기 단계 (design-rules 1-16 I · 360 줄이기 순서) — off: 토글 꺼짐 · full ① 전체 문구 + 라벨 토글 · short ② 탭 이름 빼기 · icon ③ 토글 아이콘만 · clip ④ 상태 이름 말줄임 · fold ④ 상태 조각 접기 */
type Stage = "off" | "full" | "short" | "icon" | "clip" | "fold";

type Props = {
  tab: TabId;
  /** 걸린 독서 상태 칩 (내 책 탭에서만) */
  status: FilterId | null;
  record: boolean;
  onRecord: (on: boolean) => void;
  count: number;
  /** 토글을 그리지 않는 때 — 사고 싶은 책 탭 · 탭 빈 */
  toggleHidden: boolean;
  /** 보기 버튼 — 목록이 있을 때만 */
  showView: boolean;
  view: View;
  onView: (v: View) => void;
  headRef: Ref<HTMLDivElement>;
};

const px = (name: string, fallback: number) => {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;visibility:hidden;width:var(${name})`;
  document.body.appendChild(probe);
  const w = probe.getBoundingClientRect().width;
  probe.remove();
  return w || fallback;
};

const MARK = "\u0001";

/**
 * 개수 줄(높이 40) — 왼쪽 개수 문구 + 오른쪽 묶음 [「기록」 토글 —16— 보기 버튼 둘].
 * 토글이 켜지면 문구가 「{탭} · 기록 있음 n권」으로 바뀌고, 한 줄에 안 들어오면 구현이 폭을 재서 ① ② ③ ④ 순서로 줄인다 (고정 폭 분기점 없음 · 권수 · 보기 버튼은 줄이지 않는다)
 */
export function BookListHead({ tab, status, record, onRecord, count, toggleHidden, showView, view, onView, headRef }: Props) {
  const on = record && !toggleHidden;
  const tabName = tabLabel(tab);
  const n = formatNumber(count);
  const stName = on && status ? statusLabel(status) : null;
  const text = {
    off: t("screens.books.default.list-count", { ownership: tabName, count: n }),
    full: stName ? t("screens.books.filter-record-with-status.header-count-with-status", { tab: tabName, status: stName, count: n }) : t("screens.books.filter-record.header-count", { tab: tabName, count: n }),
    short: stName ? t("screens.books.filter-record-with-status.header-count-with-status-short", { status: stName, count: n }) : t("screens.books.filter-record.header-count-short", { count: n }),
    fold: t("screens.books.filter-record.header-count-short", { count: n }),
  };
  // ④ 상태 이름만 말줄임 — 템플릿을 {status} 에서 둘로 나눠 그린다(키를 늘리지 않는다)
  const [, clipPost] = stName ? t("screens.books.filter-record-with-status.header-count-with-status-short", { status: MARK, count: n }).split(MARK) : ["", ""];

  const rootRef = useRef<HTMLDivElement | null>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLButtonElement>(null);
  const setRoot = (el: HTMLDivElement | null) => {
    rootRef.current = el;
    if (typeof headRef === "function") headRef(el);
    else if (headRef) (headRef as { current: HTMLDivElement | null }).current = el;
  };

  const [stage, setStage] = useState<Stage>("off");
  const [clipW, setClipW] = useState(0);
  useLayoutEffect(() => {
    const root = rootRef.current;
    const probes = probeRef.current;
    if (!root || !probes) return;
    const w = (id: string) => probes.querySelector<HTMLElement>(`[data-p="${id}"]`)?.getBoundingClientRect().width ?? 0;
    const fit = () => {
      if (!on) {
        setStage("off");
        return;
      }
      const head = root.getBoundingClientRect().width;
      const x2 = px("--seed-dimension-x2", 8);
      const x4 = px("--seed-dimension-x4", 16);
      const x9 = px("--seed-dimension-x9", 36);
      const viewW = (root.querySelector<HTMLElement>(".view-toggle")?.getBoundingClientRect().width ?? x9 * 2 + x2) + x4;
      const labelW = ghostRef.current?.getBoundingClientRect().width ?? 68;
      const roomLabel = head - (labelW + viewW) - x2;
      const roomIcon = head - (x9 + viewW) - x2;
      if (w("full") <= roomLabel + 0.5) return setStage("full");
      if (w("short") <= roomLabel + 0.5) return setStage("short");
      if (w("short") <= roomIcon + 0.5) return setStage("icon");
      if (stName) {
        const space = roomIcon - w("tail");
        if (space >= w("clipmin")) {
          setClipW(Math.floor(space));
          return setStage("clip");
        }
        return setStage("fold");
      }
      setStage("icon");
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    probes.querySelectorAll("[data-p]").forEach((el) => ro.observe(el));
    if (ghostRef.current) ro.observe(ghostRef.current);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [on, showView, text.full, text.short, text.fold, stName, clipPost]);

  // 문구가 바뀔 때(켜기 · 끄기 · 상태 칩 · 줄이기 단계): 옛 글 투명도 1 → 0(d3 · exit) → 새 글 0 → 1 + 아래에서 x1 올라옴(d4 · enter). 숫자만 바뀌면 바로 갈아 끼운다(기존 숫자 페이드)
  const target = { sig: `${stage}|${stName ?? ""}`, stage, text, clipPost, clipW, stName };
  const [shown, setShown] = useState(target);
  const [out, setOut] = useState(false);
  const [swapped, setSwapped] = useState(false);
  // 처음 그릴 때(첫 폭 재기까지)는 바꿈 모션 없이 맞춘다
  const settled = useRef(false);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        settled.current = true;
      });
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, []);
  useEffect(() => {
    if (shown.sig === target.sig || !settled.current) {
      setShown(target);
      return;
    }
    if (motionOff()) {
      setShown(target);
      setSwapped(true);
      const id = window.setTimeout(() => setSwapped(false), tokenMs("--seed-duration-d4", 200) + 50);
      return () => window.clearTimeout(id);
    }
    setOut(true);
    let end = 0;
    const id = window.setTimeout(() => {
      setShown(target);
      setOut(false);
      setSwapped(true);
      end = window.setTimeout(() => setSwapped(false), tokenMs("--seed-duration-d4", 200) + 50);
    }, tokenMs("--seed-duration-d3", 150));
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(end);
    };
  }, [target.sig, target.text.off, target.text.full, target.text.short, target.text.fold, target.clipW]);

  const label = shown.stage === "off" ? shown.text.off : shown.stage === "full" ? shown.text.full : shown.stage === "fold" ? shown.text.fold : shown.stage === "clip" ? null : shown.text.short;

  return (
    <div ref={setRoot} className="books__listhead">
      <Text
        as="h2"
        key={`${shown.sig}|${tab}|${count}`}
        className="books__count num"
        textStyle="t6Bold"
        color="fg.neutral"
        data-testid="list-count"
        data-out={out ? "" : undefined}
        data-swap={swapped ? "" : undefined}
        data-stage={shown.stage}
      >
        {label ?? (
          <span className="books__count-clip-line">
            <span className="books__count-clip" style={{ maxWidth: shown.clipW }}>
              {shown.stName}
            </span>
            <span className="books__count-tail">{shown.clipPost}</span>
          </span>
        )}
      </Text>
      <div className="books__tools">
        <RecordFilterToggle pressed={record} onChange={onRecord} iconOnly={on && (stage === "icon" || stage === "clip" || stage === "fold")} hidden={toggleHidden} />
        <ViewToggle view={view} onChange={onView} hidden={!showView} divider={on && (stage === "icon" || stage === "clip" || stage === "fold")} />
      </div>
      {/* 폭을 재는 숨은 글 · 라벨 토글 복제 — 보이지 않고 누를 수 없다 */}
      <span ref={probeRef} className="books__probe" aria-hidden="true">
        <Text as="span" className="num" textStyle="t6Bold" data-p="full">{text.full}</Text>
        <Text as="span" className="num" textStyle="t6Bold" data-p="short">{text.short}</Text>
        <Text as="span" className="num" textStyle="t6Bold" data-p="tail">{clipPost}</Text>
        <Text as="span" className="num" textStyle="t6Bold" data-p="clipmin">{stName ? `${[...stName].slice(0, 2).join("")}…` : ""}</Text>
      </span>
      <RecordFilterToggle ref={ghostRef} pressed={false} onChange={() => {}} ghost />
    </div>
  );
}
