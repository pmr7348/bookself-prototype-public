// 시안용 임시 문구 — A「조용한 면」문장 입력: 메모 · 문장 구분 → (빠른 담기면 책 줄) → 문장 칸 → 사진으로 담기 → 내 생각 → 위치 · 한 열 폼 · 아래 고정 저장
import { ActionButton, SegmentedControl, Text, TextField } from "@seed-design/react";
import { t } from "../../../lib/content";
import { ICamera, IBack, ICheck } from "../../shared/quote/qicons";
import { Backdrop } from "../../shared/quote/Backdrop";
import { useMemoQuote } from "../../shared/quote/useMemoQuote";
import "../../shared/quote/quote.css";
import "./quote-a.css";

export default function MemoQuoteA() {
  const m = useMemoQuote();
  const k = "screens.memo-edit.quote-empty";
  const kq = "screens.memo-edit.quote-quick-from-photo";
  const empty = m.quote.trim().length === 0;
  return (
    <div className="q-root q-root--panel qa" data-screen="memo-edit">
      <Backdrop />
      <div className="q-window">
        <header className="qa-bar qa-bar--edit">
          <button type="button" className="qa-bar__back" aria-label={t(`${k}.back-aria`)} data-testid="memo-back-button">{IBack}</button>
          <div className="qa-bar__titles">
            <h1 className="qa-bar__title">{t(`${k}.title`)}</h1>
            {!m.quick && <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>{m.book.title}</Text>}
          </div>
          <span aria-hidden="true" />
        </header>
        <div className="q-scroll qa-form">
          <SegmentedControl.Root className="qa-seg" aria-label={t(`${k}.kind-group-aria`)} defaultValue="quote">
            <SegmentedControl.Indicator />
            <SegmentedControl.Item value="memo">{t(`${k}.kind-memo`)}<SegmentedControl.ItemHiddenInput /></SegmentedControl.Item>
            <SegmentedControl.Item value="quote" data-testid="memo-kind-quote">{t(`${k}.kind-quote`)}<SegmentedControl.ItemHiddenInput /></SegmentedControl.Item>
          </SegmentedControl.Root>

          {m.quick && (
            <div className="qa-bookrow" data-testid="quote-book-row">
              <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">{t(`${kq}.book-row-label`)}</Text>
              <Text as="span" textStyle="t5Bold" color="fg.neutral" maxLines={1} className="qa-bookrow__title">{m.book.title}</Text>
              <ActionButton variant="ghost" size="small" aria-label={t(`${kq}.book-change-aria`, { title: m.book.title })}>{t(`${kq}.book-change`)}</ActionButton>
            </div>
          )}

          <div className="qa-field">
            <TextField.Root size="large" invalid={m.error}>
              <TextField.Textarea className="qa-quote" autoComplete="off" placeholder={t(`${k}.quote-input-placeholder`)} aria-label={t(`${k}.quote-input-aria`)} value={m.quote} onChange={(e) => m.setQuote(e.target.value)} data-testid="quote-input" />
            </TextField.Root>
            {m.near && (
              <div className="qa-field__foot">
                <Text as="span" textStyle="t3Medium" color="fg.neutral" className="num">{t("screens.memo-edit.quote-near-limit.counter", { remaining: m.remaining })}</Text>
              </div>
            )}
            {m.error && <Text as="p" textStyle="t3Medium" color="fg.critical" className="qa-err" role="alert">{t("screens.memo-edit.quote-save-error.save-error-line")}</Text>}
          </div>

          <div className="qa-photorow">
            <ActionButton variant="neutralOutline" size="medium" className="qa-photobtn" aria-label={t(`${k}.photo-button-aria`)} data-testid="quote-photo-button">
              <span className="qa-photobtn__ico">{ICamera}</span>{t(`${k}.photo-button`)}
            </ActionButton>
            {m.fromPhoto && (
              <p className="qa-photonote"><span className="qa-photonote__ico">{ICheck}</span><span>{t("screens.memo-edit.quote-from-photo.photo-note")}</span></p>
            )}
          </div>

          <div className="qa-field">
            <TextField.Root size="large">
              <TextField.Textarea className="qa-thought" placeholder={t(`${k}.thought-placeholder`)} aria-label={t(`${k}.thought-aria`)} value={m.thought} onChange={(e) => m.setThought(e.target.value)} />
            </TextField.Root>
          </div>

          <fieldset className="qa-pos">
            <legend className="qa-pos__label">{t(`${k}.position-label`)}</legend>
            <div className="qa-pos__row">
              <TextField.Root size="large"><TextField.Input placeholder={t(`${k}.chapter-placeholder`)} aria-label={t(`${k}.chapter-aria`)} value={m.chapter} onChange={(e) => m.setChapter(e.target.value)} /></TextField.Root>
              <TextField.Root size="large"><TextField.Input inputMode="numeric" placeholder={t(`${k}.page-placeholder`)} aria-label={t(`${k}.page-aria`)} value={m.page} onChange={(e) => m.setPage(e.target.value)} /><TextField.SuffixText>{t(`${k}.page-suffix`)}</TextField.SuffixText></TextField.Root>
            </div>
          </fieldset>
        </div>
        <footer className="qa-foot qa-foot--edit">
          <ActionButton variant="brandSolid" size="large" disabled={empty} data-testid="memo-save">{m.error ? t("screens.memo-edit.quote-save-error.save-retry") : t(`${k}.save`)}</ActionButton>
        </footer>
      </div>
    </div>
  );
}
