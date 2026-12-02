import { ActionButton, Text } from "@seed-design/react";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { HeroVisual, type HeroSrc } from "../HeroVisual/HeroVisual";
import { KakaoLoginButton } from "../KakaoLoginButton/KakaoLoginButton";
import { ProgressDots } from "../ProgressDots/ProgressDots";
import "./OnboardingPager.css";

export type PagerSlide = { art: HeroSrc; title: string; body: string };

type Props = {
  /** 현재 장 (0 · 1 · 2) — 화면이 들고 있다 */
  index: number;
  onIndexChange: (next: number) => void;
  /** first-visit · replay (replay = 주소 표지 ?replay=1) */
  mode: "first-visit" | "replay";
  slides: PagerSlide[];
  /** 건너뛰기 글자 — 장마다(마지막 장은 null: 자리만 둔다) */
  skipLabels: (string | null)[];
  /** 건너뛰기 · 다시 보기 마지막 장의 「다 봤어요」 — 화면이 이동을 맡는다 */
  onSkip: () => void;
  onClose: () => void;
  /** 1 · 2장의 「다음」 글자 · 다시 보기 마지막 장의 「다 봤어요」 글자 */
  nextLabel: string;
  closeLabel: string;
  /** 처음 방문 마지막 장 — 카카오 버튼 글자 · 약관 안내 한 줄 · 누름(인증 시작은 화면이 맡는다) */
  kakaoLabel: string;
  termsNote: string;
  onKakao: () => void;
  /** 「n장 중 m장」 — 장마다 */
  progressLabels: string[];
  regionLabel: string;
  /** 상태 주소(?state=)로 열려 모션을 건너뛰는 중 */
  still: boolean;
};

/** 가운뎃점으로 이어진 제목은 항목(점은 앞 항목에 붙임)마다 한 덩어리로 — 줄바꿈은 항목 사이에서만 (design-rules 0-1f) */
const items = (title: string) => title.split(/(?<=·)\s+/);

const THRESHOLD = 4; // 끌기 문턱 = 장 폭의 1/4
const FLICK = 0.45; // 빠른 쓸기(px/ms)

/** 온보딩 3장을 가로로 넘기는 틀 — 끌기 · 다음 · 건너뛰기 자리 · 진행 점 · 하단 주 행동이 한 상태(현재 장)를 공유한다 */
export function OnboardingPager({ index, onIndexChange, mode, slides, skipLabels, onSkip, onClose, nextLabel, closeLabel, kakaoLabel, termsNote, onKakao, progressLabels, regionLabel, still }: Props) {
  const last = slides.length - 1;
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x0: number; t0: number; dx: number; on: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  // 끌다 놓았는데 장이 바뀌지 않으면 제자리로 돌아온다 — 이때만 길이가 d5
  const [snap, setSnap] = useState(false);
  // 장에 들어올 때마다 올라가는 번호 — 그림 · 문구 등장 모션을 다시 재생한다
  const [visits, setVisits] = useState<number[]>(() => slides.map(() => 0));
  const prev = useRef(index);
  useEffect(() => {
    if (prev.current === index) return;
    prev.current = index;
    setVisits((v) => v.map((n, i) => (i === index ? n + 1 : n)));
  }, [index]);
  useEffect(() => {
    if (!snap) return;
    const id = window.setTimeout(() => setSnap(false), 320);
    return () => window.clearTimeout(id);
  }, [snap]);

  // 트랙 위치 = 현재 장 − 끌고 있는 만큼 (transform 만 움직인다)
  const place = useCallback((px: number) => {
    if (trackRef.current) trackRef.current.style.transform = `translateX(calc(${-index * 100}% + ${px}px))`;
  }, [index]);
  useLayoutEffect(() => place(0), [place]);
  const setOffset = place;
  const go = useCallback(
    (next: number) => {
      if (next < 0 || next > last || next === index) return;
      // 상태 주소로 연 화면도 손을 대면 이후에는 모션이 돈다
      delete document.documentElement.dataset.instant;
      onIndexChange(next);
    },
    [index, last, onIndexChange],
  );

  const down = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x0: e.clientX, t0: e.timeStamp, dx: 0, on: false };
  };
  const move = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.on) {
      if (Math.abs(dx) < 6) return;
      d.on = true;
      setDragging(true);
      viewRef.current?.setPointerCapture(e.pointerId);
    }
    // 첫 장에서 앞으로 · 마지막 장에서 뒤로 끌면 저항이 걸려 조금만 따라온다
    const blocked = (dx > 0 && index === 0) || (dx < 0 && index === last);
    d.dx = blocked ? dx / 4 : dx;
    setOffset(d.dx);
  };
  const up = (e: ReactPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId || !d.on) return;
    setDragging(false);
    const w = viewRef.current?.clientWidth ?? 1;
    const v = (e.clientX - d.x0) / Math.max(1, e.timeStamp - d.t0);
    const far = Math.abs(d.dx) > w / THRESHOLD;
    const flick = Math.abs(v) > FLICK && Math.abs(d.dx) > 20;
    const next = index + (d.dx < 0 ? 1 : -1);
    const moves = (far || flick) && next >= 0 && next <= last;
    setSnap(!moves);
    setOffset(0);
    if (moves) go(next);
  };
  const cancel = () => {
    drag.current = null;
    setDragging(false);
    setSnap(true);
    setOffset(0);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };

  const skipLabel = skipLabels[index];
  // 다시 보기 마지막 장에서만 같은 슬롯의 버튼이 「다 봤어요」로 바뀐다 (처음 방문 마지막 장은 이 버튼이 카카오에 자리를 내준다)
  const closeNow = mode === "replay" && index === last;
  return (
    <div className="onb" data-mode={mode} data-still={still ? "" : undefined} data-testid="onboarding-pager" onKeyDown={key}>
      <div className="onb__head">
        <div className="onb__skip" data-hidden={skipLabel ? undefined : ""} inert={!skipLabel}>
          <ActionButton variant="ghost" size="small" className="onb__skip-btn" onClick={onSkip} data-testid={mode === "replay" ? "replay-skip-onboarding" : "skip-onboarding"}>
            {skipLabel ?? skipLabels.find(Boolean) ?? ""}
          </ActionButton>
        </div>
      </div>

      <div
        ref={viewRef}
        className="onb__view"
        role="group"
        aria-label={regionLabel}
        tabIndex={0}
        data-dragging={dragging ? "" : undefined}
        data-snap={snap ? "" : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
      >
        <div ref={trackRef} className="onb__track">
          {slides.map((s, i) => (
            <div key={i} className="onb__slide" data-current={i === index ? "" : undefined} aria-hidden={i !== index} inert={i !== index} data-testid={`onboarding-slide-${i + 1}`}>
              <HeroVisual src={s.art} size="intro" playKey={visits[i]} skipEntrance={still && visits[i] === 0} />
              <div key={visits[i]} className="onb__copy">
                <Text as="h1" textStyle="t8Bold" color="fg.neutral" className="onb__title" data-list={items(s.title).length > 1 ? "" : undefined}>
                  {items(s.title).map((it, k) => (
                    <Fragment key={k}>
                      {k > 0 && " "}
                      <span className="onb__item">{it}</span>
                    </Fragment>
                  ))}
                </Text>
                <Text as="p" textStyle="t5Regular" color="fg.neutralMuted" className="onb__body">
                  {s.body}
                </Text>
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite" role="status">
        {progressLabels[index]}
      </span>

      <div className="onb__foot" data-last={index === last ? "" : undefined}>
        <ProgressDots count={slides.length} current={index} label={progressLabels[index]} />
        {/* 버튼 슬롯 — 높이 x13 고정. 「다음」(52) · 카카오(48 · 가운데)가 같은 자리에 겹쳐 서고 장마다 교차 페이드한다 */}
        <div className="onb__slot">
          <div className="onb__next" inert={mode === "first-visit" && index === last} aria-hidden={mode === "first-visit" && index === last ? true : undefined}>
            <ActionButton
              variant="neutralSolid"
              size="large"
              className="onb__primary"
              onClick={() => (closeNow ? onClose() : go(index + 1))}
              data-testid={closeNow ? "close-replay" : "next-slide"}
            >
              <span key={closeNow ? closeLabel : nextLabel} className="onb__primary-label">
                {closeNow ? closeLabel : nextLabel}
              </span>
            </ActionButton>
          </div>
          {mode === "first-visit" && (
            <div className="onb__kakao" inert={index !== last} aria-hidden={index !== last ? true : undefined}>
              <KakaoLoginButton label={kakaoLabel} onClick={onKakao} testId="continue-with-kakao" />
            </div>
          )}
        </div>
        {/* 약관 안내 자리 — 1 · 2장 · 다시 보기에서도 비워 예약해 점 · 버튼이 장마다 흔들리지 않는다 */}
        <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" className="onb__note" aria-hidden={mode === "first-visit" && index === last ? undefined : true}>
          {mode === "first-visit" ? termsNote : null}
        </Text>
      </div>
    </div>
  );
}
