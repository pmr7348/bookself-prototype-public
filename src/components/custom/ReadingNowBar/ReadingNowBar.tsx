import { MainTopBar } from "../MainTopBar/MainTopBar";
import "./ReadingNowBar.css";

type Props = {
  /** books.reading-now.title — 「지금 읽는 중 {count}권」 */
  title: string;
  /** reading-back — 「{tab}으로 돌아가기」(보이는 글 없는 아이콘 버튼의 낭독 이름) */
  backLabel: string;
  onBack: () => void;
};

/** 지금 읽는 중 목록의 머리 — MainTopBar 의 뒤로 변형(높이 x14 · baseline · 제목 칸 같음 · 로고 없음). 스크롤해 붙은 순간에만 바닥선 (design-rules 0-1e · 0-4e) */
export function ReadingNowBar({ title, backLabel, onBack }: Props) {
  return <MainTopBar variant="back" className="reading-bar" title={title} titleTestId="reading-title" backLabel={backLabel} backTestId="reading-back" onBack={onBack} />;
}
