import type { ComponentProps } from "react";
import { QuoteFaintGroup } from "../QuoteFaintGroup/QuoteFaintGroup";

type Props = Omit<ComponentProps<typeof QuoteFaintGroup>, "kind" | "hint">;

/**
 * 쪽 머리말 · 쪽수 묶음 — 흐리게 읽힌 조각 묶음과 같은 구조 · 같은 모양 · 같은 동작이고 이름 · testid · 문구만 다르다 (design-rules 0-16e).
 * 「잘 읽혔지만 본문이 아닌 것」과 「잘 안 읽힌 것」을 같은 묶음으로 합치지 않기 위해 등록을 따로 둔다(law:멘탈 모델).
 * 펼친 때의 안내 한 줄은 없다(hint 를 받지 않는다).
 */
export function QuoteHeaderGroup(props: Props) {
  return <QuoteFaintGroup {...props} kind="header" />;
}
