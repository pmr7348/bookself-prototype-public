import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import { OnboardingPager, type PagerSlide } from "../../components/custom/OnboardingPager/OnboardingPager";
import { t } from "../../lib/content";
import { markOnboardingSeen } from "../../lib/onboardingSeen";
import { leaveTo, navigate, useOverlayBack, useRoute } from "../../lib/router";
import "./onboarding.css";

// 상태 주소(?state=) → 시작 장 · 장마다 문구가 있는 content.json 상태 칸
const STATE_INDEX: Record<string, number> = { default: 0, "slide-2": 1, "slide-3": 2, "slide-4": 3, "replay-slide-4": 3 };
const ART: PagerSlide["art"][] = ["onboarding--slide-1", "onboarding--slide-2", "onboarding--slide-3", "onboarding--slide-4"];

export default function OnboardingScreen() {
  const route = useRoute();
  const urlState = route.search.get("state");
  const replay = route.search.get("replay") === "1" || urlState === "replay-slide-4";
  // 상태 주소로 연 화면은 본 기록을 바꾸지 않는다 (캡처 · 검수 보호)
  const recordSeen = !replay && urlState === null;
  // 로그인에서 뒤로가기로 돌아오면 마지막 장 — 이 항목의 history.state 가 기억한다 (본 기록이 있어도 로그인으로 되돌려 보내지 않는다 · App 의 첫 진입 판정은 앱을 연 때 한 번뿐)
  const [index, setIndex] = useState(() => (urlState === null && !replay && (history.state as { resume?: number } | null)?.resume === 3 ? 3 : (STATE_INDEX[urlState ?? "default"] ?? 0)));
  const [still, setStill] = useState(urlState !== null);

  // 장이 바뀌는 칸 이름 — 마지막 장은 다시 보기에서만 replay-slide-4 (온보딩 4장 · design-rules 0-11a)
  const slot = ["default", "slide-2", "slide-3", replay ? "replay-slide-4" : "slide-4"];
  const total = slot.length;
  const slides: PagerSlide[] = slot.map((s, i) => ({ art: ART[i], title: t(`screens.onboarding.${s}.title`), body: t(`screens.onboarding.${s}.description`) }));
  const lastIndex = total - 1;

  // 다시 보기: 뒤로가기(브라우저 · 기기)는 앞 장 · 1장에서는 about 으로 간다 — 장을 넘길 때마다 쌓은 history 항목 하나가 한 장씩 되돌린다
  useOverlayBack(replay && index >= 1, () => setIndex((i) => Math.min(i, 0)));
  useOverlayBack(replay && index >= 2, () => setIndex((i) => Math.min(i, 1)));
  useOverlayBack(replay && index >= 3, () => setIndex((i) => Math.min(i, 2)));

  const leave = () => {
    if (replay) leaveTo("/about");
    else {
      if (recordSeen) markOnboardingSeen();
      // 소개는 한 번 보고 지나간다 — 뒤로가기가 다시 소개로 돌아오지 않게 대체한다
      navigate("/login", { replace: true });
    }
  };

  // 마지막 장의 카카오 — 같은 자리에서 인증을 시작한다: 로그인 화면이 loading 으로 열려 이어받는다 (flows F7 3 · 3b)
  const startKakao = () => {
    if (recordSeen) markOnboardingSeen();
    // 이 소개 항목에 「마지막 장」을 적어 두면 로그인에서 뒤로가기로 돌아올 때 그 장이 열린다
    history.replaceState({ ...(history.state as object | null), resume: 3 }, "");
    navigate("/login?from=onboarding");
  };

  // 장에 도착할 때마다 측정 — slide(1~4) · total(4)을 함께 남긴다(끝까지 본 비율 = slide = total 도착 ÷ 첫 장 도착 · 개수만 다른 옛 기록과 섞이지 않게 · pc-225)
  const arrived = useRef(-1);
  useEffect(() => {
    if (arrived.current === index || urlState !== null) return;
    arrived.current = index;
    void api.onboardingEvent(index + 1, total);
  }, [index, total, urlState]);

  const change = useCallback(
    (next: number) => {
      setStill(false);
      setIndex(next);
      // 끝까지 넘겼으면 본 것으로 기록한다
      if (recordSeen && next === lastIndex) markOnboardingSeen();
    },
    [recordSeen, lastIndex],
  );

  return (
    <div className="shell shell--bare">
      <main className="shell__main onb-screen">
        <OnboardingPager
          index={index}
          onIndexChange={change}
          mode={replay ? "replay" : "first-visit"}
          slides={slides}
          skipLabels={[
            t(`screens.onboarding.default.${replay ? "replay-skip-onboarding" : "skip-onboarding"}`),
            t(`screens.onboarding.slide-2.${replay ? "replay-skip-onboarding" : "skip-onboarding"}`),
            t(`screens.onboarding.slide-3.${replay ? "replay-skip-onboarding" : "skip-onboarding"}`),
            null,
          ]}
          onSkip={leave}
          onClose={leave}
          nextLabel={t("screens.onboarding.default.next-slide")}
          closeLabel={t("screens.onboarding.replay-slide-4.close-replay")}
          kakaoLabel={t("screens.onboarding.slide-4.continue-with-kakao")}
          termsNote={t("screens.onboarding.slide-4.terms-note")}
          onKakao={startKakao}
          progressLabels={slot.map((s, i) => t(`screens.onboarding.${s}.progress-label`, { current: i + 1, total }))}
          regionLabel={t("screens.onboarding.default.slides-label")}
          still={still}
        />
      </main>
    </div>
  );
}
