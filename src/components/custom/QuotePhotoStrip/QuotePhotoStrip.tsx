import { useLayoutEffect, useRef, useState } from "react";
import { NO_ALT } from "../../../lib/decorative";
import "./QuotePhotoStrip.css";

/** 띠 하나 = 문단(또는 흐린 · 머리말 조각) 항목 하나 — level: 0 없음 · 1 일부만 고름(0.08) · 2 모두 고름(0.16) (design-rules 0-16c) */
export type StripBand = { id: string; top: number; height: number; level: 0 | 1 | 2 };

type Props = {
  /** 글자를 읽은 사진 주소 — 이 화면을 떠나면 호출한 쪽이 해제한다(사진은 저장하지 않는다) */
  photo: string;
  /** 읽은 순서로 세운 띠 — 고른 문장이 있는 문단 자리에 반투명 띠가 깔린다(눌러서 고르는 면이 아니다) */
  bands: StripBand[];
  alt: string;
  /** 글자를 못 찾음 · 인식 실패 — 사진만 옅게 */
  dim?: boolean;
  className?: string;
};

/** 사진 + 고른 문단 띠 — 읽은 순서로 첫 고른 문장이 속한 문단 근처가 보이게 사진 위치를 옮긴다(위치 transform 만) (design-rules 0-14b · 0-16c) */
export function QuotePhotoStrip({ photo, bands, alt, dim = false, className }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [shift, setShift] = useState(0);
  const first = bands.find((b) => b.level > 0);
  useLayoutEffect(() => {
    const box = boxRef.current;
    const img = imgRef.current;
    if (!box || !img) return;
    const sync = () => {
      const over = img.offsetHeight - box.clientHeight;
      if (over <= 0 || !first) return setShift(0);
      // 고른 첫 줄이 상자 위에서 3분의 1쯤에 오게
      setShift(Math.min(over, Math.max(0, first.top * img.offsetHeight - box.clientHeight / 3)));
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(box);
    img.addEventListener("load", sync);
    return () => {
      ro.disconnect();
      img.removeEventListener("load", sync);
    };
  }, [first?.id, photo]);
  return (
    <div ref={boxRef} className={`quote-strip${className ? ` ${className}` : ""}`} role="img" aria-label={alt} data-dim={dim ? "" : undefined} data-testid="quote-photo-strip">
      <div className="quote-strip__sheet" style={{ transform: `translateY(${-shift}px)` }}>
        <img ref={imgRef} className="quote-strip__img" src={photo} {...NO_ALT} draggable={false} />
        {bands.map((b) => (
          <span key={b.id} className="quote-strip__band" data-on={b.level > 0 ? "" : undefined} data-level={b.level} style={{ top: `${b.top * 100}%`, height: `${b.height * 100}%` }} />
        ))}
      </div>
    </div>
  );
}
