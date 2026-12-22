import type { ReactNode } from "react";

/**
 * 문구 속 [UI 이름] 구간을 한 덩어리로 줄바꿈한다 (design-rules 0-2i 마지막 항목 · quote-r6 rv-265).
 * 문구(content.json)는 그대로 두고 렌더에서만 감싼다 — `[ … ]` 구간을 `<span class="ui-name">`(white-space: nowrap)으로 감싸고 대괄호 글자는 지우지 않는다.
 * 대괄호가 있는 안내 문장은 모두 이 함수 한 곳으로 그린다.
 * 긴 구간(칸보다 넓어질 수 있는 — 글자 수 UI_NAME_MAX_LEN 초과)은 감싸지 않고 일반 줄바꿈(keep-all)에 맡겨 넘침을 막는다 (규칙 ④ 의 근사).
 */
export const UI_NAME_MAX_LEN = 12;
const UI_NAME = /\[[^\]\n]+\]/g;

export function renderUiNames(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(UI_NAME)) {
    const at = m.index ?? 0;
    if (m[0].length - 2 > UI_NAME_MAX_LEN) continue;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <span className="ui-name" key={key++}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (out.length === 0) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}
