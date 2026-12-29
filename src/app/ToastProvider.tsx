import { Snackbar, useSnackbarAdapter } from "@seed-design/react";
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { motionOff, tokenMs } from "../lib/hooks";
import { placeToast, type ToastPlace } from "./toastPlacement";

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

/** 토스트 자리 — 떠 있는 동안 늘 `placeToast` 의 식을 따른다(뜰 때 값으로 굳히지 않는다 · design-rules 0-20c). 화면이 바뀔 때만 한 프레임에 한 번 다시 잰다(매 프레임 돌지 않는다) */
function useToastPlace(elRef: RefObject<HTMLElement | null>, topOfWindow: boolean) {
  const [place, setPlace] = useState<ToastPlace | null>(null);
  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    let raf = 0;
    let move = "";
    const sync = () => {
      raf = 0;
      // 하단 바를 따라가는 이동은 바와 같은 시간 · 곡선 (0-13f) — 그 밖의 이동은 d4 easing (base.css)
      if (move) el.dataset.move = move;
      else delete el.dataset.move;
      move = "";
      const next = placeToast(el, topOfWindow);
      setPlace((p) => (p?.x === next?.x && p?.y === next?.y && p?.width === next?.width && p?.maxWidth === next?.maxWidth ? p : next));
    };
    const later = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    const mo = new MutationObserver((records) => {
      const rest = records.filter((r) => !el.contains(r.target));
      if (!rest.length) return;
      if (rest.some((r) => r.attributeName === "data-nav-hidden" && r.target === document.documentElement)) {
        move = document.documentElement.getAttribute("data-nav-hidden") === "true" ? "nav-hide" : "nav-show";
      }
      later();
    });
    // 처음 뜰 때는 제자리에서 들어온다 — 첫 값을 그린 뒤에야 이동 전환을 켠다
    sync();
    const placed = requestAnimationFrame(() => requestAnimationFrame(() => el.setAttribute("data-placed", "")));
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-nav-hidden", "data-open", "data-leaving", "data-closing", "data-stage", "inert", "hidden", "style", "class"] });
    const ro = new ResizeObserver(later);
    ro.observe(el);
    ro.observe(document.documentElement);
    window.addEventListener("resize", later);
    document.addEventListener("animationend", later, true);
    document.addEventListener("transitionend", later, true);
    return () => {
      mo.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", later);
      document.removeEventListener("animationend", later, true);
      document.removeEventListener("transitionend", later, true);
      cancelAnimationFrame(placed);
      cancelAnimationFrame(raf);
    };
  }, []);
  return place;
}

/** 나가는 토스트의 사본을 같은 자리에 잠깐 남겨 투명도로 사라지게 한다 — 새 토스트는 같은 순간 들어오므로 둘이 겹쳐 쌓이지 않고 교체로 보인다 (design-rules 1-6 · 8절 「토스트 교체」). 사본은 눌리지 않고 읽히지 않는다 */
function spawnGhost(clone: HTMLElement, rect: DOMRect) {
  clone.removeAttribute("data-open");
  clone.removeAttribute("data-testid");
  clone.removeAttribute("tabindex");
  clone.setAttribute("aria-hidden", "true");
  clone.classList.add("toast-ghost");
  // 사본은 지금 보이는 자리(rect)에 그대로 둔다 — 원래 것의 이동값을 한 번 더 더하지 않는다
  Object.assign(clone.style, { translate: "none", transition: "none", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  document.body.appendChild(clone);
  window.setTimeout(() => clone.remove(), tokenMs("--seed-duration-d4", 200) + 50);
}

function LiftedSnackbar({ className, variant, testId, children }: { className?: string; variant: "default" | "critical"; testId: string; children: ReactNode }) {
  const elRef = useRef<HTMLDivElement>(null);
  const place = useToastPlace(elRef, testId === "already-in-library-toast");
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
    <Snackbar.Root
      ref={elRef}
      variant={variant}
      className={className}
      data-testid={testId}
      style={place ? { translate: `${place.x}px ${-place.y}px`, ...(place.width !== undefined ? { width: place.width, minWidth: 0 } : null), ...(place.maxWidth !== undefined ? { maxWidth: place.maxWidth } : null) } : undefined}
    >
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

/** 토스트(되돌리기 · 등록 완료) — 맨 앞 면의 아래 고정 영역 위에 뜨고 4초 뒤 나간다 */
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
