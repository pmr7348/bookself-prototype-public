import { Article, Tabs, Text } from "@seed-design/react";
import { useLayoutEffect, useState } from "react";
import { SubShell } from "../../app/AppShell";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
import { quoteEnabled } from "../../lib/quote";
import { renderUiNames } from "../../lib/uiNames";
import { useRoute } from "../../lib/router";
import "./legal.css";

type DocId = "terms" | "privacy";
const SECTIONS: Record<DocId, { prefix: string; count: number }> = {
  terms: { prefix: "tos", count: 8 },
  privacy: { prefix: "privacy", count: 7 },
};

/** 처리방침은 1 ~ 6항 뒤 「7. 의견 남기기 이벤트」(privacy-event-*) · 맨 끝 부칙(privacy-7-*) — design-rules 1-14 C */
function sectionKeys(doc: DocId, count: number, prefix: string) {
  const base = Array.from({ length: count }, (_, i) => `${prefix}-${i + 1}`);
  const ids = doc === "privacy" ? [...base.slice(0, 6), "privacy-event", base[6]] : base;
  // 문장 담기가 켜졌을 때만 3항 본문 교체(→ 5항을 가리킴) · 4항 본문 교체(작성 기록에 문장 포함) · 1 · 5항 문장 덧붙임 (design-rules 1-14 C-2)
  return ids.map((id) => ({
    id,
    titleKey: `screens.legal.default.${id}-title`,
    // 부칙(시행일)은 문장 담기 켜짐과 상관없이 -with-first 본문(2026.12.28.)을 쓴다 (design-rules 1-14 C-1)
    bodyKey: `screens.legal.default.${id}-body${doc === "privacy" && id === "privacy-7" ? "-with-first" : doc === "privacy" && quoteEnabled && (id === "privacy-3" || id === "privacy-4") ? "-with-quote" : ""}`,
  }));
}

/** 주소로 바로 열어 앱 안 이전 화면이 없을 때 ‹ 의 행선지 — 로그인한 사람은 마이 · 로그인 전(로그아웃 · 탈퇴 뒤 포함)은 로그인 (Q-16) */
const backTo = () =>
  api
    .me()
    .then(() => "/my")
    .catch(() => "/login");

export default function LegalScreen() {
  const route = useRoute();
  const [doc, setDoc] = useState<DocId>(route.search.get("tab") === "privacy" ? "privacy" : "terms");
  const { prefix, count } = SECTIONS[doc];
  // 탭을 바꾸면 주소의 ?tab= 도 따라 바꾼다 — 새로고침하거나 주소를 나눠도 같은 문서가 열린다 (기록은 쌓지 않는다 · Q-21)
  const pick = (next: DocId) => {
    setDoc(next);
    const q = new URLSearchParams(location.search);
    q.set("tab", next);
    history.replaceState(history.state, "", `${location.pathname}?${q.toString()}`);
  };
  // 처리방침 5항으로 도착한 입구(#privacy-5) — 첫 그림 때 이미 그 항이 그 자리에 있다(화면 전환이므로 미끄러지지 않는다) · 포커스는 5항 제목으로 · 앵커가 없으면(설정 · 온보딩 · 로그인) 맨 위에서 열린다 (design-rules 0-15c)
  const anchor = route.hash;
  useLayoutEffect(() => {
    if (!anchor || doc !== "privacy" || !sectionKeys("privacy", count, prefix).some((s) => s.id === anchor)) return;
    const section = document.getElementById(anchor);
    if (!section) return;
    section.scrollIntoView({ behavior: "instant", block: "start" });
    // 낭독기 초점은 이동한 항 제목으로 — 스크롤은 위에서 이미 했다
    section.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    // 글꼴이 늦게 들어와 줄 높이가 바뀌면 한 번 더 맞춘다(포커스는 다시 옮기지 않는다)
    let live = true;
    const t0 = performance.now();
    void document.fonts?.ready.then(() => live && performance.now() - t0 < 800 && section.scrollIntoView({ behavior: "instant", block: "start" }));
    return () => {
      live = false;
    };
  }, [anchor, doc]);
  return (
    <SubShell title={t("screens.legal.default.screen-title")} backFallback={backTo}>
      <div className="screen screen--col legal">
        <Tabs.Root className="legal__tabs" size="medium" triggerLayout="fill" value={doc} onValueChange={(v) => pick(v as DocId)}>
          <Tabs.List>
            <Tabs.Trigger value="terms" data-testid="legal-tab-terms">
              {t("screens.legal.default.legal-tab-terms")}
            </Tabs.Trigger>
            <Tabs.Trigger value="privacy" data-testid="legal-tab-privacy">
              {t("screens.legal.default.legal-tab-privacy")}
            </Tabs.Trigger>
            <Tabs.Indicator />
          </Tabs.List>
        </Tabs.Root>
        <Article className="legal__article" key={doc} data-testid="legal-article">
          {sectionKeys(doc, count, prefix).map(({ id, titleKey, bodyKey }) => (
            <section key={id} id={id} className="legal__section" data-testid={id === "privacy-event" ? "privacy-event-clause" : id === "privacy-7" ? "privacy-addendum" : undefined}>
              <Text as="h2" textStyle="t5Bold" color="fg.neutral" tabIndex={-1} className="legal__heading" data-testid={doc === "privacy" && id === "privacy-5" ? "privacy-5" : undefined}>
                {t(titleKey)}
              </Text>
              <Text as="p" textStyle="articleBody" color="fg.neutral">
                {t(bodyKey)}
                {doc === "privacy" && (id === "privacy-1" || id === "privacy-5") && (
                  <span data-testid={`${id}-survey-body`}> {t(`screens.legal.default.${id}-survey-body`)}</span>
                )}
                {doc === "privacy" && id === "privacy-1" && <span data-testid="privacy-1-first-body"> {t("screens.legal.default.privacy-1-first-body")}</span>}
              </Text>
              {doc === "privacy" && quoteEnabled && (id === "privacy-1" || id === "privacy-5") && (
                <Text as="p" textStyle="articleBody" color="fg.neutral" data-testid={`${id}-quote-body`}>
                  {renderUiNames(t(`screens.legal.default.${id}-quote-body`))}
                </Text>
              )}
            </section>
          ))}
        </Article>
      </div>
    </SubShell>
  );
}
