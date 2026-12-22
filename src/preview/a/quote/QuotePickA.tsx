// 시안용 임시 문구 — A「조용한 줄 목록」: 읽은 글이 주인공 · 줄마다 체크 한 행 · 사진은 위에 작게 · 아래 고정 막대에 상태 + 넣기
import { ActionButton, Checkbox, Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { Loading, Notice } from "../../shared/quote/Notice";
import { MergeSheet } from "../../shared/quote/MergeSheet";
import { PageMock } from "../../shared/quote/PageMock";
import { ICheck, IBack } from "../../shared/quote/qicons";
import { goInput, runEdges, usePick } from "../../shared/quote/usePick";
import { useMedia } from "../../shared/useMedia";
import "../../shared/quote/quote.css";
import "./quote-a.css";

export default function QuotePickA() {
  const p = usePick();
  const wide = useMedia("(min-width: 768px)");
  const k = "screens.quote-pick.default";
  const body = p.view === "loading" ? <Loading /> : p.view === "empty" || p.view === "error" ? <div className="q-scroll"><Notice kind={p.view} /></div> : null;
  const none = p.count === 0;
  return (
    <div className="q-root qa" data-screen="quote-pick">
      <div className="q-window">
        <header className="qa-bar">
          <button type="button" className="qa-bar__back" aria-label={t(`${k}.back-aria`)} data-testid="quote-pick-back">{IBack}</button>
          <h1 className="qa-bar__title">{t(`${k}.title`)}</h1>
          {p.view !== "loading" && <ActionButton variant="ghost" size="small" className="qa-bar__retake" data-testid="quote-retake">{t(`${k}.retake`)}</ActionButton>}
        </header>
        {body ?? (
          <>
            <div className="qa-cols">
              <aside className="qa-photo" aria-hidden={false}>
                <PageMock lines={p.lines} sel={p.sel} focus={p.first} ratio={wide ? undefined : "strip"} className="qa-photo__img" />
              </aside>
              <section className="qa-pick">
                <div className="qa-guide" data-testid="quote-pick-guide">
                  <Text as="p" textStyle="t3Regular" color="fg.neutralMuted">{t(`${k}.guide`)}</Text>
                </div>
                <div className="qa-listhead">
                  <ActionButton variant="ghost" size="small" onClick={p.toggleAll} data-testid="quote-line-all">{p.allOn ? t(`${k}.line-none`) : t(`${k}.line-all`)}</ActionButton>
                </div>
                <ul className="qa-lines q-scroll" data-testid="quote-lines">
                  {p.lines.map((l, i) => {
                    const on = p.sel.has(i); // 쪽 머리 · 쪽수 줄도 한 행 — 거르는 것은 사용자 (design-rules 0-14h ③)
                    const e = runEdges(p.sel, i);
                    return (
                      <li key={i} style={{ "--i": i } as React.CSSProperties}>
                        <Checkbox.Root className="qa-line" variant="square" tone="neutral" checked={on} data-first={on && e.first ? "" : undefined} data-last={on && e.last ? "" : undefined} onCheckedChange={() => p.toggle(i)} aria-label={t(on ? `${k}.line-selected-aria` : `${k}.line-aria`, { text: l })}>
                          <Checkbox.HiddenInput />
                          <Checkbox.Control><Checkbox.Indicator checked={<span className="qa-tick">{ICheck}</span>} /></Checkbox.Control>
                          <Checkbox.Label className="qa-line__text num">{l}</Checkbox.Label>
                        </Checkbox.Root>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
            <footer className="qa-foot">
              <p className="qa-foot__status num" data-over={p.over ? "" : undefined} role="status" aria-live="polite">
                {none ? t(`${k}.status-empty`) : t(`${k}.status`, { lines: p.count, chars: p.chars, max: p.max })}
              </p>
              {p.over && <p className="qa-foot__note">{t("screens.quote-pick.selected-too-long.too-long-note", { max: p.max })}</p>}
              <ActionButton variant="brandSolid" size="large" disabled={none || p.over} onClick={() => (p.view === "existing" ? p.setMergeOpen(true) : goInput("a"))} data-testid="quote-pick-done">{t(`${k}.done`)}</ActionButton>
            </footer>
          </>
        )}
      </div>
      <MergeSheet open={p.mergeOpen} onOpenChange={p.setMergeOpen} onPick={() => goInput("a")} />
    </div>
  );
}
