// 시안용 임시 문구 — B「인용 카드」문장 입력: 문장을 한 장의 인용 카드로 크게 보여 주고 그 안에서 바로 고친다 · 사진으로 담기는 카드 아래 알약 · 내 생각 · 위치는 카드 밖 한 줄씩
import { ActionButton, ChipTabs, Text, TextField } from "@seed-design/react";
import { t } from "../../../lib/content";
import { ICamera, IBack, IQuote } from "../../shared/quote/qicons";
import { Backdrop } from "../../shared/quote/Backdrop";
import { useMemoQuote } from "../../shared/quote/useMemoQuote";
import "../../shared/quote/quote.css";
import "./quote-b.css";

export default function MemoQuoteB() {
  const m = useMemoQuote();
  const k = "screens.memo-edit.quote-empty";
  const kq = "screens.memo-edit.quote-quick-from-photo";
  const empty = m.quote.trim().length === 0;
  return (
    <div className="q-root q-root--panel qb qb--edit" data-screen="memo-edit">
      <Backdrop />
      <div className="q-window">
        <header className="qb-bar">
          <button type="button" className="qb-bar__back" aria-label={t(`${k}.back-aria`)} data-testid="memo-back-button">{IBack}</button>
          <ChipTabs.Root defaultValue="quote" size="medium" variant="neutralSolid" className="qb-kind" aria-label={t(`${k}.kind-group-aria`)}>
            <ChipTabs.List aria-label={t(`${k}.kind-group-aria`)}>
              <ChipTabs.Trigger value="memo">{t(`${k}.kind-memo`)}</ChipTabs.Trigger>
              <ChipTabs.Trigger value="quote" data-testid="memo-kind-quote">{t(`${k}.kind-quote`)}</ChipTabs.Trigger>
            </ChipTabs.List>
          </ChipTabs.Root>
          <span className="qb-bar__space" aria-hidden="true" />
        </header>
        <div className="q-scroll qb-form">
          <h1 className="qb-title qb-title--edit">{t(`${k}.title`)}</h1>
          <div className="qb-booktag" data-quick={m.quick ? "" : undefined} data-testid={m.quick ? "quote-book-row" : undefined}>
            <span className="qb-booktag__label">{m.quick ? t(`${kq}.book-row-label`) : ""}</span>
            <span className="qb-booktag__title">{m.book.title}</span>
            {m.quick && <button type="button" className="qb-booktag__change" aria-label={t(`${kq}.book-change-aria`, { title: m.book.title })}>{t(`${kq}.book-change`)}</button>}
          </div>

          <section className="qb-card" data-over={m.near ? "" : undefined} data-error={m.error ? "" : undefined}>
            <span className="qb-card__mark">{IQuote}</span>
            <TextField.Root size="large" variant="underline" className="qb-card__field" invalid={m.error}>
              <TextField.Textarea className="qb-card__input" autoComplete="off" placeholder={t(`${k}.quote-input-placeholder`)} aria-label={t(`${k}.quote-input-aria`)} value={m.quote} onChange={(e) => m.setQuote(e.target.value)} data-testid="quote-input" />
            </TextField.Root>
            <div className="qb-card__foot">
              <ActionButton variant="neutralOutline" size="medium" aria-label={t(`${k}.photo-button-aria`)} data-testid="quote-photo-button" className="qb-photobtn">
                <span className="qb-photobtn__ico">{ICamera}</span>{t(`${k}.photo-button`)}
              </ActionButton>
              {m.near && <Text as="span" textStyle="t3Medium" color="fg.neutral" className="num">{t("screens.memo-edit.quote-near-limit.counter", { remaining: m.remaining })}</Text>}
            </div>
            {m.fromPhoto && <p className="qb-card__note">{t("screens.memo-edit.quote-from-photo.photo-note")}</p>}
          </section>
          {m.error && <Text as="p" textStyle="t3Medium" color="fg.critical" className="qb-err" role="alert">{t("screens.memo-edit.quote-save-error.save-error-line")}</Text>}

          <TextField.Root size="large" variant="underline" className="qb-thought">
            <TextField.Textarea className="qb-thought-in" placeholder={t(`${k}.thought-placeholder`)} aria-label={t(`${k}.thought-aria`)} value={m.thought} onChange={(e) => m.setThought(e.target.value)} />
          </TextField.Root>

          <p className="qb-poslabel" aria-hidden="true">{t(`${k}.position-label`)}</p>
          <div className="qb-pos" role="group" aria-label={t(`${k}.position-aria`)}>
            <TextField.Root size="large" variant="underline"><TextField.Input placeholder={t(`${k}.chapter-placeholder`)} aria-label={t(`${k}.chapter-aria`)} value={m.chapter} onChange={(e) => m.setChapter(e.target.value)} /></TextField.Root>
            <TextField.Root size="large" variant="underline"><TextField.Input inputMode="numeric" placeholder={t(`${k}.page-placeholder`)} aria-label={t(`${k}.page-aria`)} value={m.page} onChange={(e) => m.setPage(e.target.value)} /><TextField.SuffixText>{t(`${k}.page-suffix`)}</TextField.SuffixText></TextField.Root>
          </div>
        </div>
        <footer className="qb-foot">
          <ActionButton variant="brandSolid" size="large" disabled={empty} data-testid="memo-save">{m.error ? t("screens.memo-edit.quote-save-error.save-retry") : t(`${k}.save`)}</ActionButton>
        </footer>
      </div>
    </div>
  );
}
