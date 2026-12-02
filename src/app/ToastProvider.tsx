import { Snackbar, useBreakpointValue, useSnackbarAdapter } from "@seed-design/react";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { motionOff, tokenMs } from "../lib/hooks";

export type ToastOptions = {
  message: string;
  action?: string;
  /** 행동 버튼의 읽어 주는 이름 — 보이는 글만으로 대상이 안 들릴 때(예: 「보기」) */
  actionAria?: string;
  /** 행동 버튼의 data-testid (겹침 캡처가 누르는 이름) */
  actionTestId?: string;
  onAction?: () => void;
  /** 행동이 둘인 토스트 — 글이 첫 줄, 행동 둘이 둘째 줄 오른쪽(되돌리기 왼쪽 · 이동 오른쪽 · design-rules 1-6) */
  action2?: string;
  onAction2?: () => void;
  /** 둘째 행동 버튼의 data-testid (겹침 캡처가 누르는 이름) */
  action2TestId?: string;
  /** 둘째 행동을 눌러도 토스트를 닫지 않는다 — 반납 토스트 「내 책에서 보기」만의 예외 (design-rules 0-2g) */
  keepOnAction2?: boolean;
  variant?: "default" | "critical";
  testId: string;
  timeout?: number;
};

/** SEED Snackbar 기본 표시 시간(4000ms)의 두 배 */
const ACTION_TIMEOUT = 8000;

/** 하단 고정 행동 막대(StickyActionBar)가 있으면 그 높이를 돌려준다 — 토스트가 막대의 주 버튼을 덮지 않게 위로 올린다 (rv-73).
 *  막대는 토스트 기본 자리(탭바 위) 바로 위에 붙어 있어 막대 높이만큼 올리면 막대 윗선 위에 앉는다. 막대가 늦게 생기거나 사라져도(예: 로그인 확인 뒤 약관 화면) 따라간다 */
function useBarLift(aboveSheet = false, elRef?: RefObject<HTMLElement | null>, tabletRef?: RefObject<boolean>) {
  const [lift, setLift] = useState(0);
  const liftNow = useRef(0);
  const [inWin, setInWin] = useState(false);
  // 768~ 메모 흐름의 아래 고정 영역 위에 앉는 토스트의 가로 자리 — 패널이면 패널 안쪽 폭(md2-06)
  const [dock, setDock] = useState<{ dx: number; w: number; fit?: boolean } | null>(null);
  useEffect(() => {
    let raf = 0;
    const sync = () => {
      const bar = Math.round(document.querySelector<HTMLElement>('[data-testid="sticky-action-bar"], [data-testid="memo-action-bar"]')?.getBoundingClientRect().height ?? 0);
      // data-toast-avoid 가 붙은 줄(예: 로그인 약관 안내)이 있으면 토스트 아랫면이 그 윗선 위에 오게 올린다 (rv-73) — 사이는 영역 안쪽 여백만큼
      const avoid = document.querySelector<HTMLElement>("[data-toast-avoid]");
      const region = document.querySelector<HTMLElement>(".seed-snackbar-region");
      let over = 0;
      if (avoid && region) {
        const rr = region.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(region).paddingBottom) || 0;
        over = Math.max(0, Math.round(rr.bottom - pad - avoid.getBoundingClientRect().top + pad));
      }
      // 책 관리 창(시트)이 같이 열리는 토스트는 시트 윗면 바로 위 x4 에 앉는다 — 표준 자리(탭바 위)에 두면 시트 맨 아래(완료 · 삭제 · 출처 줄)를 가린다 (1-6 · already-in-library-toast)
      let aboveSheetLift = 0;
      const sheet = aboveSheet ? document.querySelector<HTMLElement>('.seed-bottom-sheet__content[data-testid="book-manage-sheet"]') : null;
      if (sheet && region) {
        const rr = region.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(region).paddingBottom) || 0;
        const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--seed-dimension-x4")) || 16;
        aboveSheetLift = Math.max(0, Math.round(rr.bottom - pad - sheet.getBoundingClientRect().top + gap));
      }
      let next = Math.max(bar, over, aboveSheetLift);
      // 768~ 메모 흐름(목록 · 쓰기)의 아래 고정 영역은 화면 아래가 아니라 패널 · 창 안에 떠 있다 — 토스트는 그 영역 윗변 위 x2 에 앉고(기준은 화면 아래가 아니라 그 영역의 윗변),
      // 패널이면 패널 안쪽 폭(막대 좌우 안 여백 안) 안에 둔다 (design-rules 1-6 「토스트 자리」 · md2-06). 모바일(~767)은 위 막대 높이 올림 그대로
      let nextDock: { dx: number; w: number; fit?: boolean } | null = null;
      const memoBar = !aboveSheet && tabletRef?.current ? document.querySelector<HTMLElement>('[data-testid="memo-action-bar"]') : null;
      if (memoBar && region && elRef?.current) {
        const el = elRef.current;
        const rr = region.getBoundingClientRect();
        const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--seed-dimension-x2")) || 8;
        // 토스트의 원래 아랫면(올림 · 들어오는 모션을 뺀 값) — 배치 값(offset)은 변환(transform · translate)을 무시한다
        const op = el.offsetParent as HTMLElement | null;
        const natBottom = op ? op.getBoundingClientRect().top + op.clientTop + el.offsetTop + el.offsetHeight : rr.bottom - (parseFloat(getComputedStyle(region).paddingBottom) || 0);
        next = Math.max(0, Math.round(natBottom - memoBar.getBoundingClientRect().top + gap));
        if (memoBar.closest('[data-variant="panel"]')) {
          const br = memoBar.getBoundingClientRect();
          const cs = getComputedStyle(memoBar);
          const left = br.left + (parseFloat(cs.paddingLeft) || 0);
          const right = br.right - (parseFloat(cs.paddingRight) || 0);
          // 토스트는 토스트 영역 가운데에 놓인다 — 영역 가운데에서 패널 안쪽 가운데까지 옮긴다(폭을 바꿔도 값이 흔들리지 않는다)
          nextDock = { dx: Math.round((left + right) / 2 - (rr.left + rr.right) / 2), w: Math.round(right - left) };
        }
      }
      // 768~ 목록 + 패널 화면(books · history)의 토스트는 목록 열 가운데에 앉는다 — 패널 위로 걸치지 않는다 (design-rules 0-6h vd-10). 세로(표준 아래 간격)는 그대로 · 폭은 열 안으로만 제한
      if (!nextDock && !aboveSheet && region && elRef?.current && tabletRef?.current) {
        const col = document.querySelector<HTMLElement>(".books[data-panel] > .books__col, .hist-wrap[data-panel] > .hist");
        if (col) {
          const cr = col.getBoundingClientRect();
          const rr = region.getBoundingClientRect();
          nextDock = { dx: Math.round((cr.left + cr.right) / 2 - (rr.left + rr.right) / 2), w: Math.round(cr.width), fit: true };
        }
      }
      setDock((d) => (d?.dx === nextDock?.dx && d?.w === nextDock?.w ? d : nextDock));
      // 모바일 책 관리 창(화면 전체를 덮는 창)이 열린 채 뜨는 토스트는 위쪽 바 바로 아래 x4 에 앉는다 — 아래쪽은 형식 · 평가 · 「완료」 같은 조작을 가린다 (1-6 · already-in-library-toast).
      // 토스트는 화면 아래에 놓이므로 `올림값 = 자연 위치 − 목표 위치` 로 위쪽 바 밑까지 올려 보낸다
      const topbar = aboveSheet ? document.querySelector<HTMLElement>('.manage-win [data-testid="manage-topbar"]') : null;
      const el = elRef?.current;
      if (topbar && el) {
        const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--seed-dimension-x4")) || 16;
        const natural = el.getBoundingClientRect().top + liftNow.current;
        next = Math.round(natural - (topbar.getBoundingClientRect().bottom + gap));
      }
      liftNow.current = next;
      setLift(next);
      setInWin(!!(topbar && el));
    };
    sync();
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    // 단계 교체 모션(올라옴 · 투명도)이 끝난 뒤 막대의 제자리 윗변으로 다시 맞춘다 — 모션 중 값으로 앉으면 몇 px 어긋난다
    const onAnimEnd = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    };
    document.addEventListener("animationend", onAnimEnd, true);
    return () => {
      mo.disconnect();
      document.removeEventListener("animationend", onAnimEnd, true);
      cancelAnimationFrame(raf);
    };
  }, []);
  return { lift, inWin, dock };
}

/** 나가는 토스트의 사본을 같은 자리에 잠깐 남겨 투명도로 사라지게 한다 — 새 토스트는 같은 순간 들어오므로 둘이 겹쳐 쌓이지 않고 교체로 보인다 (design-rules 1-6 · 8절 「토스트 교체」). 사본은 눌리지 않고 읽히지 않는다 */
function spawnGhost(clone: HTMLElement, rect: DOMRect) {
  clone.removeAttribute("data-open");
  clone.removeAttribute("data-testid");
  clone.removeAttribute("tabindex");
  clone.setAttribute("aria-hidden", "true");
  clone.classList.add("toast-ghost");
  Object.assign(clone.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  document.body.appendChild(clone);
  window.setTimeout(() => clone.remove(), tokenMs("--seed-duration-d4", 200) + 50);
}

function LiftedSnackbar({ className, variant, testId, children }: { className?: string; variant: "default" | "critical"; testId: string; children: ReactNode }) {
  const elRef = useRef<HTMLDivElement>(null);
  // 태블릿(md ~) 여부 — 패널 · 창 안 메모 흐름의 아래 영역은 화면 아래가 아니라 떠 있다
  const tablet = useBreakpointValue({ base: false, md: true }) ?? false;
  const tabletRef = useRef(tablet);
  tabletRef.current = tablet;
  const { lift, inWin, dock } = useBarLift(testId === "already-in-library-toast", elRef, tabletRef);
  const alive = useRef(false);
  // 토스트가 사라질 때(시간 · 행동 · 교체) 사본으로 나가기를 보인다. 개발 모드의 effect 재실행(StrictMode)은 사라진 것이 아니므로 건너뛴다
  useLayoutEffect(() => {
    const el = elRef.current;
    alive.current = true;
    return () => {
      alive.current = false;
      if (!el || !el.isConnected || motionOff()) return;
      const rect = el.getBoundingClientRect();
      const clone = el.cloneNode(true) as HTMLElement;
      queueMicrotask(() => {
        if (!alive.current) spawnGhost(clone, rect);
      });
    };
  }, []);
  return (
    <Snackbar.Root ref={elRef} variant={variant} className={className} data-testid={testId} style={{ ...(lift || dock ? { translate: `${dock?.dx ?? 0}px ${-lift}px` } : null), ...(dock ? (dock.fit ? { maxWidth: dock.w } : { width: dock.w, maxWidth: dock.w, minWidth: 0 }) : null), ...(inWin ? { width: "calc(100% - var(--seed-dimension-x4))" } : null) }}>
      {children}
    </Snackbar.Root>
  );
}

type ToastApi = { show: (o: ToastOptions) => void; /** 떠 있는 토스트를 바로 닫는다(예: 새로 입력하면 되돌리기를 거둔다) — testId 를 주면 그 토스트가 마지막으로 띄운 것일 때만 닫는다 */ dismiss: (testId?: string) => void };
const Ctx = createContext<ToastApi | null>(null);

export const useToast = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("ToastProvider 안에서만 쓸 수 있어요");
  return v;
};

function Bridge({ children }: { children: ReactNode }) {
  const adapter = useSnackbarAdapter();
  // 어댑터는 토스트가 뜰 때마다 바뀌므로 ref 로 잡아 show 를 안정된 함수로 둔다 (effect 에서 불러도 다시 뜨지 않게)
  const ref = useRef(adapter);
  ref.current = adapter;
  const lastId = useRef<string | null>(null);
  const api = useMemo<ToastApi>(
    () => ({
      dismiss: (testId) => {
        if (testId && lastId.current !== testId) return;
        ref.current.dismiss();
      },
      show: (o) => {
        lastId.current = o.testId;
        ref.current.create({
          // 행동이 있으면 누를 시간을 SEED 기본(4초)의 두 배로 (되돌리기 · 보기 · design-rules 1-6)
          timeout: o.timeout ?? (o.action ? ACTION_TIMEOUT : undefined),
          // 나가는 모습은 사본(spawnGhost)이 보이므로 SEED 쪽은 바로 비운다 — 새 토스트가 기다리지 않고 같은 순간 들어온다 (한 번에 하나 · 표시 시간은 새로 센다)
          removeDelay: 0,
          render: () => {
            const act = (fn?: () => void, dismiss = true) => () => {
              if (dismiss) ref.current.dismiss();
              fn?.();
            };
            return (
              <LiftedSnackbar variant={o.variant ?? "default"} className={o.action2 ? "toast-two" : undefined} testId={o.testId}>
                <Snackbar.Content>
                  <Snackbar.Message>{o.message}</Snackbar.Message>
                </Snackbar.Content>
                {o.action && o.action2 ? (
                  <div className="toast-two__actions">
                    <Snackbar.ActionButton onClick={act(o.onAction)}>{o.action}</Snackbar.ActionButton>
                    <Snackbar.ActionButton
                      data-testid={o.action2TestId}
                      onClick={act(o.onAction2)}
                      // SEED 행동 버튼은 누르면 스스로 토스트를 닫는다 — 닫지 않는 행동은 그 처리가 돌기 전에 가로챈다 (design-rules 0-2g)
                      {...(o.keepOnAction2
                        ? {
                            onClick: undefined,
                            onClickCapture: (e: MouseEvent<HTMLButtonElement>) => {
                              e.stopPropagation();
                              o.onAction2?.();
                            },
                          }
                        : null)}
                    >
                      {o.action2}
                    </Snackbar.ActionButton>
                  </div>
                ) : (
                  o.action && (
                    <Snackbar.ActionButton data-testid={o.actionTestId} aria-label={o.actionAria} onClick={act(o.onAction)}>
                      {o.action}
                    </Snackbar.ActionButton>
                  )
                )}
              </LiftedSnackbar>
            );
          },
        });
      },
    }),
    [],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** 토스트(되돌리기 · 등록 완료) — 탭바 위에 뜨고 4초 뒤 나간다 */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Snackbar.RootProvider>
      <Bridge>
        {children}
        <Snackbar.Region>
          <Snackbar.Renderer />
        </Snackbar.Region>
      </Bridge>
    </Snackbar.RootProvider>
  );
}
