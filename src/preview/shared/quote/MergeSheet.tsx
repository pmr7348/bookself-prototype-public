// 시안용 — 문장 칸에 이미 글이 있을 때 「넣기」: 이어 붙이기 / 바꾸기 시트 (SEED ResponsiveDialog — 모바일 아래 시트 · 태블릿 가운데 창)
import { ActionButton, ResponsiveDialog, Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { IClose } from "./qicons";

export function MergeSheet({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (o: boolean) => void; onPick: () => void }) {
  const k = "screens.quote-pick.selected-existing";
  return (
    <ResponsiveDialog.Root open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialog.Backdrop />
      <ResponsiveDialog.Positioner>
        <ResponsiveDialog.Content>
          <ResponsiveDialog.Handle />
          <ResponsiveDialog.CloseButton aria-label={t(`${k}.merge-close-aria`)}>{IClose}</ResponsiveDialog.CloseButton>
          <ResponsiveDialog.Body>
            <div className="qms" data-testid="quote-merge-sheet">
              <ResponsiveDialog.Title className="qms__title">{t(`${k}.merge-title`)}</ResponsiveDialog.Title>
              <ResponsiveDialog.Description className="qms__desc">{t(`${k}.merge-description`)}</ResponsiveDialog.Description>
              <ul className="qms__list">
                <li>
                  <ActionButton variant="brandSolid" size="large" onClick={onPick}>{t(`${k}.merge-append`)}</ActionButton>
                  <Text as="p" textStyle="t3Regular" color="fg.neutralMuted">{t(`${k}.merge-append-desc`)}</Text>
                </li>
                <li>
                  <ActionButton variant="neutralOutline" size="large" onClick={onPick}>{t(`${k}.merge-replace`)}</ActionButton>
                  <Text as="p" textStyle="t3Regular" color="fg.neutralMuted">{t(`${k}.merge-replace-desc`)}</Text>
                </li>
              </ul>
            </div>
          </ResponsiveDialog.Body>
        </ResponsiveDialog.Content>
      </ResponsiveDialog.Positioner>
    </ResponsiveDialog.Root>
  );
}
