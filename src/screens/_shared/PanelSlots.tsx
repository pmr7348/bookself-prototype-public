import { ActionButton, Skeleton, Text } from "@seed-design/react";
import { NAV_ICON } from "../../lib/icons";

type NavIconId = keyof typeof NAV_ICON;

/** 768~ 패널 자리의 idle 안내 — 아이콘 원 + 제목 + 설명(+ 다음 행동이 있을 때만 버튼). 책 · 히스토리가 같이 쓴다 (design-rules 1-1b · 1-4) */
export function PanelIdleBody({ icon, iconSvg, title, description, cta }: { icon?: NavIconId; /** 내비 아이콘이 아닌 선 아이콘(예: 메모) — currentColor SVG 문자열 */ iconSvg?: string; title: string; description: string; cta?: { label: string; onClick: () => void; testId?: string } }) {
  return (
    <>
      <span className="panel-idle__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg ?? NAV_ICON[icon ?? "books"].line }} />
      <Text as="p" textStyle="t6Bold" color="fg.neutral">
        {title}
      </Text>
      <Text as="p" textStyle="t5Regular" color="fg.neutralMuted" className="panel-idle__desc">
        {description}
      </Text>
      {cta && (
        <ActionButton variant="neutralWeak" size="medium" onClick={cta.onClick} data-testid={cta.testId}>
          {cta.label}
        </ActionButton>
      )}
    </>
  );
}

/** 로딩 자리표시 — 패널 모양(위 2단 머리 = 표지 + 제목 · 저자 줄, 아래 타일 3줄) */
export function PanelSkeletonBody() {
  return (
    <div className="panel-sk" aria-hidden="true">
      <div className="panel-sk__head">
        <div className="panel-sk__cover">
          <Skeleton width="100%" height="100%" radius="0" />
        </div>
        <div className="panel-sk__meta">
          <Skeleton width="80%" height="lineHeight.t6" radius="8" />
          <Skeleton width="50%" height="lineHeight.t5" radius="8" />
          <Skeleton width="60%" height="lineHeight.t3" radius="8" />
        </div>
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="panel-sk__block">
          <Skeleton width="var(--seed-dimension-x16)" height="lineHeight.t3" radius="8" />
          <Skeleton width="100%" height="var(--seed-dimension-x12)" radius="8" />
        </div>
      ))}
    </div>
  );
}

/** 로딩 자리표시 — idle 안내와 같은 모양(원 + 막대 둘) · 내용이 오면 패널이 새로 생기며 흔들리지 않는다 (design-rules 1-16 E) */
export function PanelIdleSkeleton() {
  return (
    <div className="panel-idle-sk" aria-hidden="true">
      <Skeleton width="var(--seed-dimension-x16)" height="var(--seed-dimension-x16)" radius="full" />
      <Skeleton width="60%" height="lineHeight.t6" radius="8" />
      <Skeleton width="80%" height="lineHeight.t5" radius="8" />
    </div>
  );
}
