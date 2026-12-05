import { useCallback, useRef, type ReactNode, type Ref } from "react";
import { AppNav, type NavId } from "../components/custom/AppNav/AppNav";
import { backOr, navigate, useRoute } from "../lib/router";
import { t } from "../lib/content";
import { Text } from "@seed-design/react";
import { GlyphChevronLeft } from "../lib/glyphs";
import { StickyHead } from "../components/custom/StickyHead/StickyHead";
import { useScrollNav } from "../lib/navScroll";

const PATH: Record<NavId, string> = { books: "/books", search: "/search", register: "/register", history: "/history", my: "/my" };

/** 같은 화면의 등록 탭을 다시 누르면 스캔 대기로 돌아간다 */
export const REGISTER_RESET = "register:reset";

type Props = { current: NavId; children: ReactNode; mainRef?: Ref<HTMLElement>; className?: string; /** 하위 화면 — 모바일 · 768 은 탭바 숨김 (rv-28) */ sub?: boolean };

/** 탭바(또는 사이드바)가 붙는 앱 셸 — 높이 100dvh · 본문만 내부 스크롤 */
export function AppShell({ current, children, mainRef, className = "", sub = false }: Props) {
  const route = useRoute();
  // 본문 스크롤 요소 — 화면이 넘긴 ref 와 하단 바 숨김 · 보임 판정이 같이 쓴다 (design-rules 0-13a)
  const local = useRef<HTMLElement | null>(null);
  const setMain = useCallback(
    (el: HTMLElement | null) => {
      local.current = el;
      if (typeof mainRef === "function") mainRef(el);
      else if (mainRef) (mainRef as { current: HTMLElement | null }).current = el;
    },
    [mainRef],
  );
  useScrollNav(local, !sub);
  return (
    <div className="shell">
      <main ref={setMain} className={`shell__main shell__main--nav ${sub ? "" : "shell__main--navbar"} ${className}`}>
        {children}
      </main>
      <AppNav
        current={current}
        sub={sub}
        onSelect={(id) => {
          if (id === route.screen) {
            if (id === "register") window.dispatchEvent(new Event(REGISTER_RESET));
            else if (id === "history") window.dispatchEvent(new Event("history:top"));
          } else navigate(PATH[id]);
        }}
      />
    </div>
  );
}

/** 하위 화면 공통 머리 — 뒤로 아이콘(눌림 48) + 제목. 설정 · 의견 · 소개 · 약관이 같이 쓴다 (rv-09) */
export function SubBar({ title, backFallback = "/my" }: { title: string; /** 앱 안 이전 화면이 없을 때(주소로 바로 열었을 때) 갈 곳 — 기본 마이 */ backFallback?: string | (() => Promise<string>) }) {
  return (
    <StickyHead className="sub-bar">
      <div className="sub-bar__in">
        <button type="button" className="sub-bar__back" aria-label={t("common.action.back")} onClick={() => backOr(backFallback)} data-testid="back">
          {GlyphChevronLeft}
        </button>
        <Text as="h1" textStyle="t6Bold" color="fg.neutral">
          {title}
        </Text>
      </div>
    </StickyHead>
  );
}

/** 하위 화면(의견 · 소개 · 약관) 셸 — 위에 뒤로 + 제목. 모바일 · 768 은 탭바 숨김, 1024 는 사이드바 유지(현재 항목 마이) (rv-28) */
export function SubShell({ title, children, mainRef, backFallback }: { title: string; children: ReactNode; mainRef?: Ref<HTMLElement>; backFallback?: string | (() => Promise<string>) }) {
  return (
    <AppShell current="my" sub mainRef={mainRef}>
      <SubBar title={title} backFallback={backFallback} />
      {children}
    </AppShell>
  );
}
