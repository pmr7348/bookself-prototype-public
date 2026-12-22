// 시안용 — 글자를 못 찾음(empty) · 인식 실패(error) · 인식 중(loading): 두 안이 같은 문법 (막힌 곳에서 다음 행동을 하나로)
import { ActionButton, ProgressCircle, Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { PageMock } from "./PageMock";
import { OCR_LINES } from "./data";

export function Loading({ onCancel }: { onCancel?: () => void }) {
  return (
    <div className="qn qn--loading" role="status">
      <ProgressCircle.Root tone="neutral" size="40" aria-hidden="true"><ProgressCircle.Track /><ProgressCircle.Range /></ProgressCircle.Root>
      <Text as="p" textStyle="t5Medium" color="fg.neutralMuted">{t("screens.quote-pick.loading.loading-text")}</Text>
      <ActionButton variant="ghost" size="medium" onClick={onCancel}>{t("screens.quote-pick.loading.cancel")}</ActionButton>
    </div>
  );
}

export function Notice({ kind, onRetake }: { kind: "empty" | "error"; onRetake?: () => void }) {
  const empty = kind === "empty";
  const k = `screens.quote-pick.${kind}`;
  return (
    <div className="qn">
      <div className="qn__photo"><PageMock lines={OCR_LINES} sel={new Set()} /></div>
      <img className="qn__art" src={`/assets/2d-claude/${empty ? "search--no-result" : "state--error"}.svg`} alt="" width={112} height={112} />
      <Text as="h2" textStyle="t6Bold" color="fg.neutral">{t(`${k}.${empty ? "empty-title" : "error-title"}`)}</Text>
      <Text as="p" textStyle="t4Regular" color="fg.neutralMuted" className="qn__desc">{t(`${k}.${empty ? "empty-description" : "error-description"}`)}</Text>
      <div className="qn__actions">
        <ActionButton variant="brandSolid" size="large" onClick={empty ? onRetake : undefined}>{empty ? t(`${k}.retake`) : t(`${k}.retry`)}</ActionButton>
        {!empty && <ActionButton variant="neutralOutline" size="large" onClick={onRetake}>{t(`${k}.retake`)}</ActionButton>}
        <ActionButton variant="ghost" size="large" aria-label={t(`${k}.manual-aria`)}>{t(`${k}.manual`)}</ActionButton>
      </div>
    </div>
  );
}
