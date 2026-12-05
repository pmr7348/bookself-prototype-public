import { Article, Tabs, Text } from "@seed-design/react";
import { useState } from "react";
import { SubShell } from "../../app/AppShell";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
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
  return ids.map((id) => ({ id, titleKey: `screens.legal.default.${id}-title`, bodyKey: `screens.legal.default.${id}-body` }));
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
            <section key={id} className="legal__section" data-testid={id === "privacy-event" ? "privacy-event-clause" : id === "privacy-7" ? "privacy-addendum" : undefined}>
              <Text as="h2" textStyle="t5Bold" color="fg.neutral">
                {t(titleKey)}
              </Text>
              <Text as="p" textStyle="articleBody" color="fg.neutral">
                {t(bodyKey)}
                {doc === "privacy" && (id === "privacy-1" || id === "privacy-5") && (
                  <span data-testid={`${id}-survey-body`}> {t(`screens.legal.default.${id}-survey-body`)}</span>
                )}
              </Text>
            </section>
          ))}
        </Article>
      </div>
    </SubShell>
  );
}
