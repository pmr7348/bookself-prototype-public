import { ActionButton, Checkbox, ProgressCircle, Text } from "@seed-design/react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../app/ToastProvider";
import { StickyActionBar } from "../../components/custom/StickyActionBar/StickyActionBar";
import { KakaoLoginButton } from "../../components/custom/KakaoLoginButton/KakaoLoginButton";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { HeroVisual } from "../../components/custom/HeroVisual/HeroVisual";
import { api } from "../../lib/api";
import { clearAuthFailure } from "../../lib/authReal";
import { t } from "../../lib/content";
import { forgetHistory } from "../../lib/firstStep";
import { takeFlash } from "../../lib/flash";
import { navigate, useRoute } from "../../lib/router";
import { clearSearchMemory } from "../../lib/searchMemory";
import "./login.css";

type Phase = "checking" | "signed-out" | "verifying" | "terms" | "error";
type Checks = { service: boolean; privacy: boolean };
const KEY = "login-terms-checks";

const loadChecks = (): Checks => {
  try {
    return { service: false, privacy: false, ...(JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Partial<Checks>) };
  } catch {
    return { service: false, privacy: false };
  }
};

export default function LoginScreen() {
  // 소개 마지막 장의 카카오 버튼으로 들어왔으면(?from=onboarding) 확인 없이 곧바로 인증을 시작한다 — loading 으로 열린다 (flows F7 3 · 3b)
  const fromIntro = useRoute().search.get("from") === "onboarding";
  const [phase, setPhase] = useState<Phase>(fromIntro ? "verifying" : "checking");
  // 화면을 떠나면(뒤로가기 포함) 진행 중인 인증은 취소한다 — 늦게 온 응답이 다른 화면을 바꾸지 않는다
  const alive = useRef(false);
  const abort = useRef<AbortController | null>(null);
  // 다시 시도가 되풀이할 일 — 카카오 인증을 시작했다가 실패했으면 인증을, 계정 확인이 실패했으면 확인을
  const retry = useRef<"check" | "signin">("check");
  const [slow, setSlow] = useState(false);
  const [checks, setChecks] = useState<Checks>(loadChecks);
  const toast = useToast();

  // 탈퇴를 마치고 온 로그인 화면 — 끝난 일을 알린다 (ft-03 · ft-20)
  useEffect(() => {
    clearSearchMemory();
    forgetHistory();
    if (takeFlash("withdrawn")) toast.show({ message: t("screens.login.default.withdrawn-toast"), testId: "withdrawn-toast" });
  }, [toast]);

  const check = () => {
    retry.current = "check";
    setPhase("checking");
    api
      .authSession()
      .then((s) => {
        // 이미 약관까지 마친 계정은 서재로 (F7) — 이동이 기록을 대체해 뒤로가 로그인으로 돌아오지 않는다
        if (s.status === "signed-in") navigate("/books", { replace: true });
        else setPhase(s.status === "pending-terms" ? "terms" : "signed-out");
      })
      .catch(() => setPhase("error"));
  };
  useEffect(() => {
    alive.current = true;
    if (fromIntro) signIn("kakao");
    else check();
    return () => {
      alive.current = false;
      abort.current?.abort();
    };
  }, []);

  // 확인이 길어질 때만 「계정을 확인하고 있어요」를 보인다 (짧으면 깜빡이지 않게)
  useEffect(() => {
    if (phase !== "checking") return;
    setSlow(false);
    const id = window.setTimeout(() => setSlow(true), 400);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(checks));
  }, [checks]);

  function signIn(provider: "kakao") {
    retry.current = "signin";
    setPhase("verifying");
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    api
      .login(provider, ctl.signal)
      .then(() => alive.current && setPhase("terms"))
      .catch(() => alive.current && !ctl.signal.aborted && setPhase("error"));
  }

  const all = checks.service && checks.privacy;
  const signup = () => {
    // 새 계정은 빈 서재로 시작한다 — 이동은 기록을 대체해 뒤로가 가입 화면으로 돌아가지 않는다
    api
      .signup()
      .then(() => {
        // 가입을 마쳤으니 동의 기록은 비운다 — 탈퇴 뒤 다시 가입할 때 미리 체크돼 있지 않게
        sessionStorage.removeItem(KEY);
        navigate("/books", { replace: true });
      })
      .catch(() => setPhase("error"));
  };

  if (phase === "verifying" || (phase === "checking" && slow))
    return (
      <div className="shell shell--bare">
        <main className="shell__main login login--center">
          <ProgressCircle.Root tone="neutral" size="40" aria-hidden="true"><ProgressCircle.Track /><ProgressCircle.Range /></ProgressCircle.Root>
          <Text as="p" textStyle="t5Medium" color="fg.neutralMuted" role="status">
            {t("screens.login.loading.auth-status-text")}
          </Text>
        </main>
      </div>
    );

  // 오류도 책 · 히스토리와 같은 틀(가운데 제목 + 원인 + 다시 시도) — 로그인 첫 화면의 그림은 그대로 남긴다 (rv-17)
  if (phase === "error")
    return (
      <div className="shell shell--bare">
        <main className="shell__main login login--center">
          <HeroVisual />
          <EmptyState testId="login-error-banner" title={t("screens.login.error.title")} description={t("screens.login.error.description")}>
            <ActionButton variant="brandSolid" size="large" className="login__full" onClick={() => { clearAuthFailure(); if (retry.current === "signin") signIn("kakao"); else check(); }} data-testid="retry-login">
              {t("screens.login.error.retry-login")}
            </ActionButton>
          </EmptyState>
        </main>
      </div>
    );

  if (phase === "terms")
    return (
      <div className="shell shell--bare">
        <main className="shell__main login login--terms">
          <div className="login__terms">
            <Text as="h1" textStyle="t8Bold" color="fg.neutral">
              {t("screens.login.terms.title")}
            </Text>
            <Checkbox.Root className="login__check login__check--all" variant="square" tone="neutral" checked={all} onCheckedChange={(c) => setChecks({ service: !!c, privacy: !!c })} data-testid="terms-all">
              <Checkbox.HiddenInput />
              <Checkbox.Control>
                <Checkbox.Indicator checked={<CheckGlyph />} />
              </Checkbox.Control>
              <Checkbox.Label>{t("screens.login.terms.terms-all-checkbox")}</Checkbox.Label>
            </Checkbox.Root>
            <ul className="login__items">
              {(["service", "privacy"] as const).map((k) => (
                <li key={k} className="login__item">
                  <Checkbox.Root className="login__check" variant="square" tone="neutral" checked={checks[k]} onCheckedChange={(c) => setChecks({ ...checks, [k]: !!c })} data-testid={`terms-${k}`}>
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator checked={<CheckGlyph />} />
                    </Checkbox.Control>
                    <Checkbox.Label>{t(`screens.login.terms.terms-item-${k}`)}</Checkbox.Label>
                  </Checkbox.Root>
                  <ActionButton variant="ghost" size="small" onClick={() => navigate(k === "service" ? "/legal?tab=terms" : "/legal?tab=privacy")} data-testid={`terms-view-${k}`}>
                    {t("screens.login.terms.terms-view-link")}
                  </ActionButton>
                </li>
              ))}
            </ul>
          </div>
          <StickyActionBar>
            <ActionButton variant="brandSolid" size="large" disabled={!all} onClick={signup} data-testid="agree-and-signup">
              {t("screens.login.terms.agree-and-signup")}
            </ActionButton>
          </StickyActionBar>
        </main>
      </div>
    );

  return (
    <div className="shell shell--bare">
      <main className="shell__main login">
        <div className="login__hero">
          <HeroVisual />
          <div className="login__copy">
            <Text as="h1" textStyle="t8Bold" color="fg.neutral">
              {t("screens.login.default.hero-title")}
            </Text>
            <Text as="p" textStyle="t5Regular" color="fg.neutralMuted">
              {t("screens.login.default.hero-description")}
            </Text>
          </div>
        </div>
        <div className="login__actions" data-toast-avoid="">
          <KakaoLoginButton label={t("screens.login.default.continue-with-kakao")} onClick={() => signIn("kakao")} />
          <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" className="login__note">
            {t("screens.login.default.terms-note")}
          </Text>
        </div>
      </main>
    </div>
  );
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 12.5 4 4 8-9" />
    </svg>
  );
}
