// 시안용 임시 문구 — B「밑줄 긋기」: 읽은 글을 한 장의 종이 쪽처럼 보여 주고 줄을 눌러 형광펜으로 긋듯 고른다 · 사진은 귀퉁이 작은 사진 · 아래 떠 있는 알약에 상태 + 넣기
import { ActionButton, Text } from "@seed-design/react";
import { useState } from "react";
import { t } from "../../../lib/content";
import { Loading, Notice } from "../../shared/quote/Notice";
import { MergeSheet } from "../../shared/quote/MergeSheet";
import { PageMock } from "../../shared/quote/PageMock";
import { IBack, IClose } from "../../shared/quote/qicons";
import { goInput, runEdges, usePick } from "../../shared/quote/usePick";
import { useMedia } from "../../shared/useMedia";
import "../../shared/quote/quote.css";
import "./quote-b.css";

export default function QuotePickB() {
  const p = usePick();
  const wide = useMedia("(min-width: 768px)");
  const [zoom, setZoom] = useState(false);
  const k = "screens.quote-pick.default";
  const none = p.count === 0;
  const special = p.view === "loading" ? <Loading /> : p.view === "empty" || p.view === "error" ? <div className="q-scroll"><Notice kind={p.view} /></div> : null;
  return (
    <div className="q-root qb" data-screen="quote-pick">
      <div className="q-window">
        <header className="qb-bar">
          <button type="button" className="qb-bar__back" aria-label={t(`${k}.back-aria`)} data-testid="quote-pick-back">{IBack}</button>
          {p.view !== "loading" && <ActionButton variant="neutralWeak" size="small" className="qb-bar__retake" data-testid="quote-retake">{t(`${k}.retake`)}</ActionButton>}
        </header>
        {special ?? (
          <div className="qb-cols">
            <div className="qb-main q-scroll">
              <div className="qb-head">
                <div className="qb-head__text">
                  <h1 className="qb-title">{t(`${k}.title`)}</h1>
                  <Text as="p" textStyle="t4Regular" color="fg.neutralMuted" data-testid="quote-pick-guide">{t(`${k}.guide`)}</Text>
                </div>
                {!wide && (
                  <button type="button" className="qb-thumb" onClick={() => setZoom(true)} aria-label={t(`${k}.photo-alt`)}>
                    <PageMock lines={p.lines} sel={p.sel} focus={p.first} ratio="strip" />
                  </button>
                )}
              </div>
              <article className="qb-paper" data-testid="quote-lines">
                <div className="qb-paper__tools">
                  <ActionButton variant="ghost" size="small" onClick={p.toggleAll} data-testid="quote-line-all">{p.allOn ? t(`${k}.line-none`) : t(`${k}.line-all`)}</ActionButton>
                </div>
                <div role="group" aria-label={t(`${k}.title`)}>
                  {p.lines.map((l, i) => {
                    const on = p.sel.has(i);
                    const e = runEdges(p.sel, i);
                    return (
                      <button key={i} type="button" className="qb-line num" aria-pressed={on} aria-label={t(on ? `${k}.line-selected-aria` : `${k}.line-aria`, { text: l })} data-on={on ? "" : undefined} data-first={on && e.first ? "" : undefined} data-last={on && e.last ? "" : undefined} onClick={() => p.toggle(i)}>
                        <span className="qb-line__text">{l}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
              <div className="qb-pad" aria-hidden="true" />
            </div>
            {wide && (
              <aside className="qb-side">
                <button type="button" className="qb-photo" onClick={() => setZoom(true)} aria-label={t(`${k}.photo-alt`)}>
                  <PageMock lines={p.lines} sel={p.sel} />
                </button>
              </aside>
            )}
            <div className="qb-dock">
              {p.over && <p className="qb-dock__note">{t("screens.quote-pick.selected-too-long.too-long-note", { max: p.max })}</p>}
              <div className="qb-pill" data-over={p.over ? "" : undefined}>
                <p className="qb-pill__status num" role="status" aria-live="polite">
                  {none ? t(`${k}.status-empty`) : <span key={`${p.count}-${p.chars}`} className="qb-pill__tick">{t(`${k}.status`, { lines: p.count, chars: p.chars, max: p.max })}</span>}
                </p>
                <ActionButton variant="brandSolid" size="large" disabled={none || p.over} onClick={() => (p.view === "existing" ? p.setMergeOpen(true) : goInput("b"))} data-testid="quote-pick-done">{t(`${k}.done`)}</ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
      {zoom && (
        <div className="qb-zoom" role="dialog" aria-label={t(`${k}.photo-alt`)} onClick={() => setZoom(false)}>
          <div className="qb-zoom__img"><PageMock lines={p.lines} sel={p.sel} /></div>
          <button type="button" className="qb-zoom__close" aria-label={t(`${k}.close-aria`)}>{IClose}</button>
        </div>
      )}
      <MergeSheet open={p.mergeOpen} onOpenChange={p.setMergeOpen} onPick={() => goInput("b")} />
    </div>
  );
}
