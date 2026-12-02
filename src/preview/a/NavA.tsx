// 시안용 임시 문구 — 하단 탭바(모바일·768) / 좌측 사이드바(1024~). 현재 탭만 다르다
import { LogoMark } from "../shared/icons";
import { NAV_ICON } from "./ratingIcons";

const NAV = [
  { id: "books", label: "책" },
  { id: "search", label: "검색" },
  { id: "register", label: "등록" },
  { id: "history", label: "히스토리" },
  { id: "my", label: "마이" },
] as const;

export function NavA({ current }: { current: (typeof NAV)[number]["id"] }) {
  return (
    <nav className="a-nav" aria-label="주 메뉴">
      <div className="a-nav__brand">
        <LogoMark />
        <span>Bookself</span>
      </div>
      {NAV.map((n) => {
        const cur = n.id === current;
        return (
          <button key={n.id} type="button" className="a-nav__item" data-kind={n.id === "register" ? "scan" : undefined} aria-current={cur ? "page" : undefined}>
            <span className="a-nav__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: cur ? NAV_ICON[n.id].fill : NAV_ICON[n.id].line }} />
            <span className="a-nav__label">{n.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
