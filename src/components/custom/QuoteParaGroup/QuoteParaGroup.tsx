import { ActionButton } from "@seed-design/react";
import type { CSSProperties, ReactNode } from "react";
import "./QuoteParaGroup.css";

type Props = {
  /** 첫 문단 묶음인가 — testid 가 quote-para-first · quote-para-toggle-first 가 된다 */
  first: boolean;
  /** 이 문단 묶음의 읽어 주는 이름 — 「n번째 문단, 문장 m개」 */
  groupAria: string;
  /** 머리 단추 글 — 안 고른 문장이 하나라도 있으면 「이 문단 전체 고르기」 · 모두 골랐을 때만 「해제」 */
  toggleLabel: string;
  toggleAria: string;
  /** 머리가 첫 문장 행과 같이 들어오는 지연(스타일 · 계단) */
  headStyle?: CSSProperties;
  onToggleAll: () => void;
  /** 문장 행 li (읽은 순서) */
  children: ReactNode;
};

/**
 * 문단 묶음 — 문장이 둘 이상인 문단 하나 = 머리 단추 + 문장 행들 (design-rules 0-16c).
 * 문단 사이 위 간격 · 문장 행 사이 틈 0 · 들여쓰기 없음은 CSS 가 맡고, 고른 면이 이어지는 경계는 문단 안에서만이다(행의 data-first · data-last 를 부른 쪽이 문단 단위로 센다).
 */
export function QuoteParaGroup({ first, groupAria, toggleLabel, toggleAria, headStyle, onToggleAll, children }: Props) {
  return (
    <li className="qpg" role="group" aria-label={groupAria} data-testid={first ? "quote-para-first" : "quote-para"}>
      <div className="qpg__head qp-row" style={headStyle}>
        <ActionButton variant="ghost" size="small" aria-label={toggleAria} onClick={onToggleAll} data-testid={first ? "quote-para-toggle-first" : "quote-para-toggle"}>
          {toggleLabel}
        </ActionButton>
      </div>
      <ul className="qpg__rows">{children}</ul>
    </li>
  );
}
