import content from "../../design/03-rules/content.json";

type Params = Record<string, string | number>;

function lookup(path: string): string | null {
  const segs = path.split(".");
  let node: unknown = content;
  let i = 0;
  while (i < segs.length) {
    if (!node || typeof node !== "object") return null;
    const obj = node as Record<string, unknown>;
    let moved = false;
    // common 처럼 키 이름에 점이 들어간 것(nav.books)은 남은 조각을 이어 붙여 찾는다
    for (let j = segs.length; j > i; j--) {
      const key = segs.slice(i, j).join(".");
      if (key in obj) {
        node = obj[key];
        i = j;
        moved = true;
        break;
      }
    }
    if (!moved) return null;
  }
  return typeof node === "string" ? node : null;
}

/** content.json 경로 키로 문구를 돌려준다. 없는 키면 개발 중 콘솔 오류 + 키 문자열 그대로 */
export function t(path: string, params?: Params): string {
  const text = lookup(path);
  if (text === null) {
    if (import.meta.env.DEV) console.error(`[content] 없는 키: ${path}`);
    return path;
  }
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => {
    if (!(name in params)) return whole;
    const v = params[name];
    // 권수 · 개수(count)는 어디서나 천 단위 쉼표 — 1,234 (design-rules 0-6f vd-09)
    return name === "count" && typeof v === "number" ? formatNumber(v) : String(v);
  });
}

/** 금액 · 권수 같은 숫자 값 쉼표 표기 (문구가 아니라 값의 형식) */
export const formatNumber = (n: number) => n.toLocaleString("ko-KR");

/** 「{count}권」 · 「{price}원」 처럼 숫자 자리가 하나인 문구를 숫자 앞 · 뒤로 나눈다 — 숫자를 따로 크게 · 단위를 연하게 그릴 때 (글자는 content.json 값 그대로) */
export function numberAround(path: string, name: string): { pre: string; post: string } {
  const mark = "\u0001";
  const [pre = "", post = ""] = t(path, { [name]: mark }).split(mark);
  return { pre, post };
}
