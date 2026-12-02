// 2D 피크 일러스트 3장 — 파일 내용 그대로 인라인(?raw)해 SVG 그룹(id)마다 부분 모션을 건다 (design-rules 8-2)
import success from "../../public/assets/2d-claude/register--success-book.svg?raw";
import hero from "../../public/assets/2d-claude/login--hero.svg?raw";
import summary from "../../public/assets/2d-claude/history--year-summary.svg?raw";
import start from "../../public/assets/2d-claude/search--start.svg?raw";
import "./PeakArt.css";

const ART = { success, hero, summary, start };

type Props = { art: keyof typeof ART; className?: string };

export function PeakArt({ art, className }: Props) {
  return <span className={className ? `peak-art ${className}` : "peak-art"} data-art={art} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[art] }} />;
}
