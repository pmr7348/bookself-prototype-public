import { PeakArt } from "../../../lib/PeakArt";
import slide1 from "../../../../public/assets/2d-claude/onboarding--slide-1.svg?raw";
import slide2 from "../../../../public/assets/2d-claude/onboarding--slide-2.svg?raw";
import slide3 from "../../../../public/assets/2d-claude/onboarding--slide-3.svg?raw";
import slide4 from "../../../../public/assets/2d-claude/onboarding--slide-4.svg?raw";
import firstScan from "../../../../public/assets/2d-claude/books--first-scan.svg?raw";
import "./HeroVisual.css";

// 소스 id 로 고르는 인라인 SVG — 그룹 id 마다 부분 모션을 건다 (HeroVisual.css · design-rules 1-9 · 8-2)
const ART = {
  "onboarding--slide-1": slide1,
  "onboarding--slide-2": slide2,
  "onboarding--slide-3": slide3,
  "onboarding--slide-4": slide4,
  "books--first-scan": firstScan,
} as const;

export type HeroSrc = keyof typeof ART;

type Props = {
  /** 소스 id (없으면 로그인 첫 화면 히어로) */
  src?: HeroSrc;
  /** hero → 200×140 (로그인 · 첫 책 스캔) · intro → 280×240 (768 이상 336×288) · 비율 7:6 */
  size?: "hero" | "intro";
  /** 바뀔 때 등장 모션을 다시 재생한다 (온보딩 장 넘김) — 기본은 마운트 때 한 번 */
  playKey?: string | number;
  /** 등장 모션을 건너뛰고 완성된 모습으로 시작 — 기본은 상태 주소(?state=)로 열었을 때 */
  skipEntrance?: boolean;
};

/** 2D 히어로 일러스트 슬롯 — 고정 비율 박스 안 인라인 SVG (장식이라 읽히지 않음) */
export function HeroVisual({ src, size = "hero", playKey, skipEntrance }: Props) {
  if (!src)
    return (
      <div className="hero-visual" data-testid="hero-visual">
        <PeakArt art="hero" className="hero-visual__art" />
      </div>
    );
  const still = skipEntrance ?? "instant" in document.documentElement.dataset;
  return (
    <div className="hero-visual" data-size={size} data-testid="hero-visual">
      <span key={playKey} className="hero-art" data-src={src} data-still={still ? "" : undefined} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[src] }} />
    </div>
  );
}
