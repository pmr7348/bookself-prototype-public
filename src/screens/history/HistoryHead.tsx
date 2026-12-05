import { Text } from "@seed-design/react";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { t } from "../../lib/content";
import { StickyHead } from "../../components/custom/StickyHead/StickyHead";

/**
 * 히스토리 머리 줄 — 「히스토리」 제목(왼쪽) + 같은 줄 오른쪽 끝 보기 스위치 (design-rules 1-16 A · 0-4a).
 * 이 줄은 늘 위에 고정된다(pinned · design-rules 0-13g) — 고정되는 높이 상한은 --op-history-bar-h(56). 줄이기 ③(글자 크게)에서는 제목 줄은 목록과 지나가고 스위치 줄(56)만 고정된다.
 * 좁아지면 고정 단계로 줄인다(쓰는 동안 바뀌지 않는다 · 창 크기 · 글자 크기가 바뀔 때만 다시 잰다):
 * ① 아이콘 + 글자 → ② 아이콘 빼기(말줄임 없음 · `data-noicon`) → ③ 스위치가 다음 줄 오른쪽 끝(CSS flex-wrap · 아이콘 다시 보임).
 * 제목 ↔ 스위치 간격은 늘 12 이상(column-gap).
 */
export function HistoryHead({ toggle, searching = false }: { toggle?: ReactNode; /** 검색 줄로 바뀌는 중 · 바뀐 뒤 — 내용이 투명도로 나간다(높이 · 자리는 검색 줄이 이어받는다) */ searching?: boolean }) {
  const head = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = head.current;
    if (!root || !toggle) return;
    const title = root.querySelector<HTMLElement>(".hist__head-title")!;
    const sw = root.querySelector<HTMLElement>(".hist__head-right")!;
    // 한 칸(제목 ↔ 스위치 간격만큼)의 여유를 두고 판정한다 — 꼭 맞는 폭에서 하위 픽셀 하나 차이로 줄이 나뉘는 일을 막는다 (360 · 375 = ① 아이콘 + 글자 · design-rules 0-10l)
    // 폭은 머리 줄이 아니라 그 열(.hist)의 안쪽 폭으로 잰다 — ③ 에서는 머리 줄이 상자 없이 풀려(display: contents) 자기 폭이 없다
    const col = root.closest<HTMLElement>(".hist") ?? root;
    const colWidth = () => {
      const cs = getComputedStyle(col);
      return col.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    };
    const gap = () => parseFloat(getComputedStyle(title.parentElement!).columnGap) || parseFloat(getComputedStyle(root).columnGap) || 12;
    const fits = () => title.scrollWidth + 2 * gap() + sw.offsetWidth <= colWidth();
    const fit = () => {
      root.removeAttribute("data-noicon");
      root.removeAttribute("data-stack");
      if (fits()) return;
      root.setAttribute("data-noicon", "");
      // ② 도 안 들어가면 ③ — 스위치가 다음 줄 오른쪽 끝으로 내려가므로 아이콘을 다시 보이고, 제목 줄은 목록과 지나가고 스위치 줄만 고정한다 (design-rules 0-13g)
      if (!fits()) {
        root.removeAttribute("data-noicon");
        root.setAttribute("data-stack", "");
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(col);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [toggle]);
  // 새로 그려진 직후에는 선택 칸 지시자가 처음 자리에서 미끄러져 오지 않게 잠깐 전환을 끈다 (보기를 바꿔 스위치가 다시 그려질 때 · rv-202)
  useLayoutEffect(() => {
    const root = head.current;
    if (!root) return;
    root.setAttribute("data-fresh", "");
    const id = window.setTimeout(() => root.removeAttribute("data-fresh"), 120);
    return () => window.clearTimeout(id);
  }, []);
  // 검색 줄이 이 자리를 이어받는 동안 머리 줄은 제 폭을 지킨 채 투명해진다
  const width = useRef(0);
  useLayoutEffect(() => {
    const root = head.current;
    if (!root || searching) return;
    width.current = root.offsetWidth;
    const ro = new ResizeObserver(() => {
      if (!root.hasAttribute("data-search")) width.current = root.offsetWidth;
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [searching]);
  return (
    <StickyHead className="hist__bar">
    <header ref={head} className="main-topbar hist__head" data-testid="main-topbar" data-search={searching ? "" : undefined} aria-hidden={searching ? "true" : undefined} inert={searching} style={searching && width.current ? { width: width.current } : undefined}>
      <Text as="h1" className="hist__head-title" textStyle="t8Bold" color="fg.neutral">
        {t("screens.history.default.screen-title")}
      </Text>
      {toggle && (
        <div className="hist__head-right">
          {toggle}
        </div>
      )}
    </header>
    </StickyHead>
  );
}
