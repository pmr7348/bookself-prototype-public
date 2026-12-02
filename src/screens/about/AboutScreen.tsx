import { ActionButton, Article, Divider, Text } from "@seed-design/react";
import { SubShell } from "../../app/AppShell";
import { t } from "../../lib/content";
import { navigate } from "../../lib/router";
import "./about.css";

export default function AboutScreen() {
  return (
    <SubShell title={t("screens.about.default.screen-title")}>
      <div className="screen screen--col about">
        <Article className="about__article" data-testid="about-article">
          <Text as="h2" textStyle="t6Bold" color="fg.neutral">
            {t("screens.about.default.headline")}
          </Text>
          <Divider className="about__divider" data-testid="about-divider" />
          {(["paragraph-1", "paragraph-2", "paragraph-3"] as const).map((k) => (
            <Text key={k} as="p" textStyle="articleBody" color="fg.neutral">
              {t(`screens.about.default.${k}`)}
            </Text>
          ))}
        </Article>
        {/* 첫 방문 소개를 다시 본다 — 다시 보기 모드(?replay=1)로 열려 본 기록은 바꾸지 않고, 끝나면 이 화면으로 돌아온다 */}
        <ActionButton variant="brandSolid" size="large" className="about__replay" onClick={() => navigate("/onboarding?replay=1")} data-testid="replay-onboarding">
          {t("screens.about.default.replay-onboarding")}
        </ActionButton>
      </div>
    </SubShell>
  );
}
