import { ActionButton, Badge, ContentDialog, List, ListHeader, LoadingIndicator, Portal, ProgressCircle } from "@seed-design/react";
import { useEffect, useRef, useState } from "react";
import { AppShell, SubBar } from "../../app/AppShell";
import { useToast } from "../../app/ToastProvider";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
import { useSupabase } from "../../lib/dataSource";
import { setFlash } from "../../lib/flash";
import { navigate, useOverlayBack } from "../../lib/router";
import { clearDeviceData } from "../../lib/deviceStorage";
import { draftStore } from "../../lib/memoDraft";
import "./settings.css";

export default function SettingsScreen() {
  const [withdrawing, setWithdrawing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // 이 계정의 이 기기 쓰던 메모가 있을 때만 로그아웃 확인 창이 한 번 뜬다 (design-rules 1-15 I)
  const [loggingOut, setLoggingOut] = useState(false);
  const [draftCount, setDraftCount] = useState(0);
  useOverlayBack(loggingOut, () => setLoggingOut(false));
  const logout = () => {
    // 로그인으로 이동하며 설정으로 되돌아오는 길을 남기지 않는다 — 이동이 기록을 대체한다 (ft-07)
    void api.logout().then(() => {
      clearDeviceData();
      navigate("/login", { replace: true });
    });
  };
  const leavingRef = useRef(false); // 이중 방어 — 상태 갱신 전 연속 클릭도 막는다
  const toast = useToast();
  useOverlayBack(withdrawing, () => setWithdrawing(false));
  // 실제 모드: 연동 표시를 프로필(profiles.provider)에서 읽는다 — 모의 모드는 그대로
  const [linked, setLinked] = useState(true);
  useEffect(() => {
    if (!useSupabase) return;
    void api.me().then((me) => setLinked(me.provider === "kakao")).catch(() => {});
  }, []);


  return (
    <AppShell current="my" sub>
      <SubBar title={t("screens.settings.default.screen-title")} />
      <div className="screen screen--col settings">

        {linked && (
          <section className="settings__group" aria-labelledby="settings-group-account">
            <ListHeader as="h2" id="settings-group-account" className="settings__group-title">
              {t("screens.settings.default.group-account")}
            </ListHeader>
            <List.Root className="settings__card" data-testid="kakao-linked-row">
              <List.Item className="settings__row">
                <List.Content>
                  <List.Title>{t("screens.settings.default.provider-row-label")}</List.Title>
                </List.Content>
                <List.Suffix>
                  <Badge variant="weak" tone="neutral" size="medium" data-testid="kakao-linked-badge">
                    {t("screens.settings.default.kakao-linked-badge")}
                  </Badge>
                </List.Suffix>
              </List.Item>
            </List.Root>
          </section>
        )}

        <section className="settings__group" aria-labelledby="settings-group-session">
          <ListHeader as="h2" id="settings-group-session" className="settings__group-title">
            {t("screens.settings.default.group-session")}
          </ListHeader>
        <div className="settings__account">
          <ActionButton
            variant="neutralWeak"
            size="medium"
            onClick={() => {
              const n = draftStore.countAccount();
              if (n > 0) {
                setDraftCount(n);
                setLoggingOut(true);
              } else logout();
            }}
            data-testid="logout-button"
          >
            {t("screens.settings.default.logout-button")}
          </ActionButton>
          <ActionButton variant="ghost" size="small" onClick={() => setWithdrawing(true)} data-testid="withdraw-button">
            {t("screens.settings.default.withdraw-button")}
          </ActionButton>
        </div>
        </section>
      </div>

      <ContentDialog.Root open={loggingOut} onOpenChange={(open) => !open && setLoggingOut(false)}>
        <Portal>
          <ContentDialog.Backdrop />
          <ContentDialog.Positioner>
            <ContentDialog.Content data-testid="logout-dialog" className="logout-q">
              <ContentDialog.Header>
                <ContentDialog.Title>{t("screens.settings.memo-drafts.logout-dialog-title")}</ContentDialog.Title>
                <ContentDialog.Description>{t("screens.settings.memo-drafts.logout-dialog-description", { count: draftCount })}</ContentDialog.Description>
                <p className="logout-q__note">{t("screens.settings.memo-drafts.logout-dialog-note")}</p>
              </ContentDialog.Header>
              <ContentDialog.Footer>
                <ActionButton variant="neutralWeak" size="large" onClick={() => setLoggingOut(false)} data-testid="logout-cancel">
                  {t("screens.settings.memo-drafts.logout-cancel")}
                </ActionButton>
                <ActionButton
                  variant="criticalSolid"
                  size="large"
                  onClick={() => {
                    // 이 계정의 보관 글만 지운 뒤 로그아웃한다 (다른 계정 것은 그대로)
                    draftStore.clearAccount();
                    setLoggingOut(false);
                    logout();
                  }}
                  data-testid="logout-confirm"
                >
                  {t("screens.settings.memo-drafts.logout-confirm")}
                </ActionButton>
              </ContentDialog.Footer>
            </ContentDialog.Content>
          </ContentDialog.Positioner>
        </Portal>
      </ContentDialog.Root>

      <ContentDialog.Root open={withdrawing} onOpenChange={(open) => !leaving && setWithdrawing(open)}>
        <Portal>
        <ContentDialog.Backdrop />
        <ContentDialog.Positioner>
          <ContentDialog.Content data-testid="withdraw-dialog">
            <ContentDialog.Header>
              <ContentDialog.Title>{t("screens.settings.default.withdraw-dialog-title")}</ContentDialog.Title>
              <ContentDialog.Description>{t("screens.settings.default.withdraw-dialog-description")}</ContentDialog.Description>
            </ContentDialog.Header>
            <ContentDialog.Footer>
              <ActionButton variant="neutralWeak" size="large" disabled={leaving} onClick={() => setWithdrawing(false)}>
                {t("screens.settings.default.withdraw-cancel")}
              </ActionButton>
              <ActionButton
                variant="criticalSolid"
                size="large"
                loading={leaving}
                disabled={leaving}
                onClick={() => {
                  // 서재 · 히스토리 · 대기 기록이 지워지고 로그인에서 「탈퇴했어요」를 알린다 (ft-03)
                  // 실패하면 로그아웃하지 않는다 — 창을 닫고 오류 토스트로 알린다(확인 창 안 오류 줄은 규칙에 없어 기존 토스트 규칙 · design-rules 1-6). 다시 「회원탈퇴」를 누르면 다시 시도
                  if (leavingRef.current) return;
                  leavingRef.current = true;
                  setLeaving(true);
                  api
                    .withdraw()
                    .then(() => {
                      clearDeviceData();
                      setFlash("withdrawn", true);
                      navigate("/login", { replace: true });
                    })
                    .catch(() => {
                      leavingRef.current = false;
                      setLeaving(false);
                      setWithdrawing(false);
                      toast.show({ message: t("screens.settings.default.withdraw-error"), testId: "withdraw-error-toast", timeout: 8000 });
                    });
                }}
                data-testid="withdraw-confirm"
              >
                {leaving ? (
                  <LoadingIndicator indicator={
                      <ProgressCircle.Root tone="staticWhite" size="24">
                        <ProgressCircle.Track />
                        <ProgressCircle.Range />
                      </ProgressCircle.Root>
                    }>
                    {t("screens.settings.default.withdraw-confirm")}
                  </LoadingIndicator>
                ) : (
                  t("screens.settings.default.withdraw-confirm")
                )}
              </ActionButton>
            </ContentDialog.Footer>
          </ContentDialog.Content>
        </ContentDialog.Positioner>
        </Portal>
      </ContentDialog.Root>
    </AppShell>
  );
}
