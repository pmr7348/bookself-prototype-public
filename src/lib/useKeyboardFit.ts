import { useEffect, useState } from "react";

/**
 * 키보드가 올라오면(visualViewport 가 80 넘게 줄어듦) 보이는 높이를 돌려준다 — 창 높이를 그 값으로 맞춰 아래 고정 영역이 키보드 윗변에 붙고 칸이 가려지지 않는다 (design-rules 1-13 A-2 · 1-15 E).
 * 키보드가 내려가면 null(원래 높이로 즉시 돌아온다 — 높이 애니메이션 없음).
 */
export function useKeyboardFit(active: boolean): number | null {
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!active || !vv) {
      setHeight(null);
      return;
    }
    const sync = () => setHeight(window.innerHeight - vv.height - vv.offsetTop > 80 ? vv.height : null);
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      setHeight(null);
    };
  }, [active]);
  return height;
}
