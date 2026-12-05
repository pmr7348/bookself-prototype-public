import { api } from "./api";
import { t } from "./content";
import { SURVEY_URL, type SurveyEntryScreen } from "./surveyConfig";

/**
 * 설문 입구 두 곳이 같이 쓰는 링크 속성 (design-rules 0-12a).
 * 누름 기록은 기다리지 않고 따로 보낸다 — await · preventDefault 없음, 실패해도 알리지 않는다. 새 탭은 링크 기본 동작으로 열린다.
 */
export const surveyLinkProps = (screen: SurveyEntryScreen) => ({
  href: SURVEY_URL,
  target: "_blank",
  rel: "noopener noreferrer",
  "aria-label": t("common.survey.entry-aria"),
  onClick: () => {
    void api.surveyEntryTap(screen);
  },
});
