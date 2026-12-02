import { Text } from "@seed-design/react";
import { useLayoutEffect, useRef, useState } from "react";
import { ValueSwap } from "../../lib/ValueSwap";
import { t } from "../../lib/content";
import { tokenMs } from "../../lib/hooks";

type Comp = { owned: number; borrowed: number };

/**
 * 지금 읽는 중 목록의 구성 줄 「내 책 n권 · 빌린 책 m권」 (design-rules 1-12 F) — 빌린 책이 1권 이상일 때만.
 * 빌린 책이 0권이 되면 줄은 자리를 남기지 않고(레이아웃에서 즉시 빠짐 → 아래 행이 FLIP 으로 올라온다) 이 컴포넌트가 같은 자리에 겹쳐 투명도 + 위로 x1 로 사라지는 사본을 잠깐 그린다.
 * 숫자가 바뀌는 순간은 제목 숫자와 같다(둘 다 목록에서 카드가 완전히 빠진 순간의 값을 받는다).
 */
export function ReadingComposition({ owned, borrowed }: Comp) {
  const last = useRef<Comp>({ owned, borrowed });
  const prev = useRef(borrowed);
  const [out, setOut] = useState<Comp | null>(null);
  if (borrowed > 0) last.current = { owned, borrowed };
  useLayoutEffect(() => {
    const wasShown = prev.current > 0;
    prev.current = borrowed;
    if (!wasShown || borrowed > 0 || "instant" in document.documentElement.dataset) return;
    setOut(last.current);
    const id = window.setTimeout(() => setOut(null), tokenMs("--seed-duration-d4", 200) + 50);
    return () => window.clearTimeout(id);
  }, [borrowed]);

  const line = (c: Comp) => t("screens.books.reading-now.composition", { owned: c.owned, borrowed: c.borrowed });
  if (borrowed > 0)
    return (
      <Text as="p" textStyle="t4Regular" color="fg.neutralMuted" className="reading-comp num" data-testid="reading-composition">
        <ValueSwap id={`${owned}-${borrowed}`}>{line({ owned, borrowed })}</ValueSwap>
      </Text>
    );
  if (!out) return null;
  return (
    <Text as="p" textStyle="t4Regular" color="fg.neutralMuted" className="reading-comp reading-comp--out num" aria-hidden="true" data-testid="reading-composition-out">
      {line(out)}
    </Text>
  );
}
