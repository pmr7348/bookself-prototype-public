import "./KeyboardStandIn.css";

/** 화면 키보드 높이(흉내) — 크기마다 [가정 · 기기 키보드 높이 기준 · 360×800 이 가장 낮은 경우로 들어가게] (design-rules 1-15 E2 ⑨) */
export const KEYBOARD_STAND_IN_HEIGHT = { mobile: 291, mobileMin: 300, tablet: 313, tabletLandscape: 354 } as const;

/** 지금 창 크기에 맞는 흉내 높이 */
export function standInHeight(width = window.innerWidth): number {
  if (width >= 1024) return KEYBOARD_STAND_IN_HEIGHT.tabletLandscape;
  if (width >= 768) return KEYBOARD_STAND_IN_HEIGHT.tablet;
  if (width <= 360) return KEYBOARD_STAND_IN_HEIGHT.mobileMin;
  return KEYBOARD_STAND_IN_HEIGHT.mobile;
}

/**
 * 메모 찾기 막 높이 — 캡처 전용 계약값: 모바일 · 모바일 최소 = 화면 높이 × 0.38 · 768 이상 = 화면 높이 × 0.5 (가장 빠듯한 경우 · design-rules 0-10b).
 * 이 비율 두 개는 막에만 쓰는 직접 숫자라 다른 곳에 두지 않는다. 실기기는 visualViewport 로 같은 일을 한다.
 */
export const searchPadHeight = (width = window.innerWidth, height = window.innerHeight): number => Math.round(height * (width >= 768 ? 0.5 : 0.38));

const ROWS = [10, 9, 7];

/**
 * 캡처 전용 키보드 대역 면 — 앱은 OS 키보드를 그릴 수 없고 캡처 환경에는 키보드가 없어, keyboard-open 상태에서만 키보드 자리를 회색 면으로 흉내 낸다.
 * 실제 화면 · 실기기에서는 그려지지 않는다 (aria-hidden · 눌림 없음).
 */
export function KeyboardStandIn({ height, testId = "memo-keyboard-standin" }: { height: number; testId?: string }) {
  return (
    <div className="kb-stand-in" style={{ height }} aria-hidden="true" data-testid={testId}>
      {ROWS.map((n, r) => (
        <div className="kb-stand-in__row" key={r} data-row={r}>
          {Array.from({ length: n }, (_, i) => (
            <span className="kb-stand-in__key" key={i} />
          ))}
        </div>
      ))}
      <div className="kb-stand-in__row" data-row="space">
        <span className="kb-stand-in__key kb-stand-in__key--wide" />
        <span className="kb-stand-in__key kb-stand-in__key--space" />
        <span className="kb-stand-in__key kb-stand-in__key--wide" />
      </div>
    </div>
  );
}
