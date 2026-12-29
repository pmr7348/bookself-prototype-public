import { Snackbar } from "@seed-design/react";
import { NAV_ICON } from "../../../lib/icons";
import { t } from "../../../lib/content";
import { scrollByApp, useNavHidden } from "../../../lib/navScroll";
import "./AppNav.css";

export type NavId = "books" | "search" | "register" | "history" | "my";
const ITEMS: NavId[] = ["books", "search", "register", "history", "my"];

/**
 * 지금 보는 탭을 다시 누르면 본문(스크롤하는 곳)을 맨 위로 올린다 — 메인 탭 공통 규칙 · 등록 탭은 예외(스캔 대기로 돌아간다) (design-rules 0-8e).
 * 부드러운 스크롤 · 멀리서는(화면 높이의 3배 넘게) 한 화면 위로 즉시 뛴 뒤 올린다 · 움직임 줄이기는 즉시 · 이미 맨 위면 무동작 · 시트 · 다이얼로그가 열려 있으면 무동작.
 * 보기 · 탭 · 칩 · 입력은 건드리지 않고 스크롤만 바꾼다. 태블릿은 목록 열(본문 스크롤)만 올라가고 패널은 그대로다.
 */
function scrollMainToTop(from: HTMLElement) {
  const main = from.closest(".shell")?.querySelector<HTMLElement>(".shell__main");
  if (!main || main.scrollTop <= 1) return;
  if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || "instant" in document.documentElement.dataset;
  if (reduce) {
    scrollByApp(main, () => main.scrollTo({ top: 0, behavior: "auto" }));
    return;
  }
  scrollByApp(
    main,
    () => {
      if (main.scrollTop > main.clientHeight * 3) main.scrollTop = main.clientHeight;
      main.scrollTo({ top: 0, behavior: "smooth" });
    },
    { smooth: true },
  );
}

type Props = { current: NavId; onSelect: (id: NavId) => void; /** 하위 화면(설정 · 의견 · 소개 · 약관) — 하단 탭바는 숨기고 1024 사이드바만 유지 (rv-28) */ sub?: boolean };

/** 하단 탭바(1024 미만) ↔ 좌측 사이드바(1024 이상) — 같은 5개 항목, 가운데 원형 등록 */
export function AppNav({ current, onSelect, sub = false }: Props) {
  // 모바일에서 아래로 훑으면 숨고 위로 올리면 나타난다 — transform 만 움직인다 · 낭독 · 포커스 트리에서는 빼지 않는다 (design-rules 0-13c)
  const navHidden = useNavHidden();
  return (
    <Snackbar.AvoidOverlap>
      <nav data-toast-anchor="" className="app-nav" data-sub={sub ? "" : undefined} data-nav-hidden={navHidden ? "true" : "false"} data-testid="app-nav">
        {ITEMS.map((id) => {
          const cur = id === current;
          return (
            <button
              key={id}
              type="button"
              className="app-nav__item"
              data-kind={id === "register" ? "scan" : undefined}
              aria-current={cur ? "page" : undefined}
              onClick={(e) => {
                // 하위 화면(sub)의 「마이」는 마이 화면으로 가는 길이라 다시 누르기가 아니다
                if (cur && !sub && id !== "register") scrollMainToTop(e.currentTarget);
                onSelect(id);
              }}
            >
              <span className="app-nav__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: cur ? NAV_ICON[id].fill : NAV_ICON[id].line }} />
              <span className="app-nav__label">{t(`common.nav.${id}`)}</span>
            </button>
          );
        })}
      </nav>
    </Snackbar.AvoidOverlap>
  );
}
