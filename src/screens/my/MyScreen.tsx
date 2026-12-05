import { ActionButton, Divider, List, ListHeader, Skeleton } from "@seed-design/react";
import { Fragment, useCallback, useEffect, useState, type ReactNode } from "react";
import { AppShell } from "../../app/AppShell";
import { MainTopBar } from "../../components/custom/MainTopBar/MainTopBar";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { ProfileShelfCard } from "../../components/custom/ProfileShelfCard/ProfileShelfCard";
import { ShelfSummary } from "../../components/custom/ShelfSummary/ShelfSummary";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
import { GlyphChat, GlyphChevronRight, GlyphDocument, GlyphExternal, GlyphGear, GlyphInfo, GlyphShield, GlyphSurvey } from "../../lib/glyphs";
import { navigate } from "../../lib/router";
import { surveyLinkProps } from "../../lib/surveyLink";
import type { Me, ShelfCounts } from "../../lib/types";
import "./my.css";

type Load = { status: "loading" } | { status: "error" } | { status: "ok"; me: Me };
type Shelf = { status: "loading" } | { status: "error" } | { status: "ok"; counts: ShelfCounts };

type Item = { id: string; key: string; to: string; icon: ReactNode; external?: boolean };
const GROUPS: { key: string; items: Item[] }[] = [
  { key: "menu-group-account", items: [{ id: "go-settings", key: "menu-settings", to: "/settings", icon: GlyphGear }] },
  {
    key: "menu-group-service",
    items: [
      { id: "go-about", key: "menu-about", to: "/about", icon: GlyphInfo },
      { id: "go-feedback", key: "menu-feedback", to: "/feedback", icon: GlyphChat },
      { id: "survey-entry", key: "", to: "", icon: GlyphSurvey, external: true },
      { id: "go-terms", key: "menu-terms", to: "/legal?tab=terms", icon: GlyphDocument },
      { id: "go-privacy", key: "menu-privacy", to: "/legal?tab=privacy", icon: GlyphShield },
    ],
  },
];

/** 면 모양 그대로의 스켈레톤 자리 */
const Plate = ({ className }: { className: string }) => (
  <div className={className}>
    <Skeleton width="100%" height="100%" radius="0" />
  </div>
);

export default function MyScreen() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [shelf, setShelf] = useState<Shelf>({ status: "loading" });
  const fetchMe = useCallback(() => {
    setLoad({ status: "loading" });
    api
      .me()
      .then((me) => setLoad({ status: "ok", me }))
      .catch(() => setLoad({ status: "error" }));
  }, []);
  // 서재 권수는 프로필과 따로 불러온다 - 이것만 실패하면 요약 영역만 오류가 된다 (ux-17)
  const fetchShelf = useCallback(() => {
    setShelf({ status: "loading" });
    api
      .shelfCounts()
      .then((counts) => setShelf({ status: "ok", counts }))
      .catch(() => setShelf({ status: "error" }));
  }, []);
  useEffect(fetchMe, [fetchMe]);
  useEffect(fetchShelf, [fetchShelf]);

  const title = <MainTopBar title={t("screens.my.default.screen-title")} />;

  if (load.status === "loading")
    return (
      <AppShell current="my">
        <div className="screen screen--bar screen--col my" aria-busy="true">
          {title}
          <span className="sr-only" role="status">
            {t("screens.my.loading.status")}
          </span>
          <div className="my__cols">
            <div className="my__left">
              <div className="my__sk-profile-box"><Plate className="my__sk-profile" /></div>
              <SummarySkeleton />
            </div>
            <div className="my__right">
              <Plate className="my__sk-menu" />
              <Plate className="my__sk-menu my__sk-menu--wide" />
            </div>
          </div>
        </div>
      </AppShell>
    );

  if (load.status === "error")
    return (
      <AppShell current="my">
        <div className="screen screen--bar screen--col my">
          {title}
          <EmptyState testId="error-state" art={<StateIllustration art="state--error" />} title={t("screens.my.error.title")} description={t("screens.my.error.description")}>
            <ActionButton variant="brandSolid" size="large" onClick={fetchMe} data-testid="retry">
              {t("screens.my.error.retry")}
            </ActionButton>
          </EmptyState>
        </div>
      </AppShell>
    );

  const { me } = load;
  return (
    <AppShell current="my">
      <div className="screen screen--bar screen--col my">
        {title}
        <div className="my__cols">
          <div className="my__left">
            <ProfileShelfCard name={me.name} provider={t("screens.my.default.profile-provider", { provider: t(`common.provider.${me.provider}`) })} avatarUrl={me.avatarUrl} empty={shelf.status === "ok" && shelf.counts.total === 0} />
            {shelf.status === "loading" ? (
              <SummarySkeleton />
            ) : shelf.status === "error" ? (
              <ShelfSummary status="error" onRetry={fetchShelf} />
            ) : (
              <ShelfSummary status="ok" counts={shelf.counts} empty={shelf.counts.total === 0} />
            )}
          </div>
          <div className="my__right">
            {GROUPS.map((g) => (
              <section key={g.key} className="my__group" aria-labelledby={g.key}>
                <ListHeader as="h2" id={g.key} className="my__group-title">
                  {t(`screens.my.default.${g.key}`)}
                </ListHeader>
                <List.Root className="my__menu">
                  {g.items.map((m, i) => (
                    <Fragment key={m.id}>
                      {i > 0 && <Divider as="li" className="my__divider" />}
                      <List.Item className="my__li">
                        {m.external ? (
                          <a className="my__row" {...surveyLinkProps("my")} data-testid={m.id}>
                            <span className="my__ico" aria-hidden="true">
                              {m.icon}
                            </span>
                            <List.Content>
                              <List.Title className="my__title">{t("common.survey.entry-name")}</List.Title>
                            </List.Content>
                            <span className="my__suffix">
                              <span className="my__value" data-testid="survey-entry-time">
                                {t("common.survey.entry-time")}
                              </span>
                              <span className="my__chev" aria-hidden="true">
                                {GlyphExternal}
                              </span>
                            </span>
                          </a>
                        ) : (
                          <button type="button" className="my__row" onClick={() => navigate(m.to)} data-testid={m.id}>
                            <span className="my__ico" aria-hidden="true">
                              {m.icon}
                            </span>
                            <List.Content>
                              <List.Title className="my__title">{t(`screens.my.default.${m.key}`)}</List.Title>
                            </List.Content>
                            <span className="my__chev" aria-hidden="true">
                              {GlyphChevronRight}
                            </span>
                          </button>
                        )}
                      </List.Item>
                    </Fragment>
                  ))}
                </List.Root>
              </section>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

/** 요약 영역과 같은 모양(칸 3 + 한 줄)의 스켈레톤 */
function SummarySkeleton() {
  return (
    <div className="my__sk-summary" aria-hidden="true" data-testid="summary-skeleton">
      <div className="my__sk-tiles">
        {[0, 1, 2].map((i) => (
          <Plate key={i} className="my__sk-tile" />
        ))}
      </div>
      <Plate className="my__sk-row" />
    </div>
  );
}
