// 상태 일러스트 7종 — 파일 내용 그대로 인라인(?raw)해 SVG 그룹(id)마다 부분 모션을 건다 (design-rules 1-1e · 8-2)
import error from "../../../../public/assets/2d-claude/state--error.svg?raw";
import noResult from "../../../../public/assets/2d-claude/search--no-result.svg?raw";
import notFound from "../../../../public/assets/2d-claude/register--not-found.svg?raw";
import cameraDenied from "../../../../public/assets/2d-claude/register--camera-denied.svg?raw";
import bulkDone from "../../../../public/assets/2d-claude/register--bulk-done.svg?raw";
import bookListEmpty from "../../../../public/assets/2d-claude/book-list--empty.svg?raw";
import memoListEmpty from "../../../../public/assets/2d-claude/memo-list--empty.svg?raw";
import quoteLimit from "../../../../public/assets/2d-claude/quote-capture--limit-reached.svg?raw";
import quoteComing from "../../../../public/assets/2d-claude/memo-edit--quote-coming.svg?raw";
import sent from "../../../../public/assets/2d-claude/feedback--sent.svg?raw";
import "./StateIllustration.css";

// 선 그리기 그룹(#slash)은 pathLength 를 1 로 맞춰 stroke-dashoffset 으로 그린다
const drawable = (svg: string) => svg.replace(/<g id="slash">[\s\S]*?<\/g>/, (g) => g.replaceAll("<path ", '<path pathLength="1" ')).replace('<path id="line-now"', '<path id="line-now" pathLength="1"');

const ART = {
  "state--error": error,
  "search--no-result": noResult,
  "register--not-found": notFound,
  "register--camera-denied": drawable(cameraDenied),
  "register--bulk-done": bulkDone,
  "feedback--sent": sent,
  "book-list--empty": bookListEmpty,
  "memo-list--empty": drawable(memoListEmpty),
  "memo-edit--quote-coming": quoteComing,
  "quote-capture--limit-reached": quoteLimit,
};

export type StateArt = keyof typeof ART;

type Props = { art: StateArt; className?: string };

/** 120×120 고정 2D 상태 일러스트 — 장식(안내 글이 뜻을 맡는다) */
export function StateIllustration({ art, className }: Props) {
  return <span className={className ? `state-art ${className}` : "state-art"} data-art={art} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[art] }} />;
}
