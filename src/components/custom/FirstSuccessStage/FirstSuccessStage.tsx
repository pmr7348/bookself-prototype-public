import type { ReactNode } from "react";
import { ActionButton, Snackbar, Text } from "@seed-design/react";
import { PeakArt } from "../../../lib/PeakArt";
import { StateIllustration } from "../StateIllustration/StateIllustration";
import { useRef } from "react";
import { useInertBehind } from "../../../lib/useInertBehind";
import "./FirstSuccessStage.css";

type Props = {
  variant: "first" | "bulk";
  title: string;
  description: string;
  /** 주 행동 — first: 「계속 등록」 · bulk: 「목록에서 보기」 */
  primaryLabel: string;
  onPrimary: () => void;
  /** 보조 행동(first 만) — 「목록에서 보기」 */
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryTestId?: string;
  /** 겹침 화면(검색 위)이면 화면 전체 위에 띄운다 */
  overlay?: boolean;
  testId?: string;
  /** 화면 맨 아래 한 줄 글자(목록 끝 출처 줄) */
  footnote?: ReactNode;
  /** 보조 행동 바로 아래 한 줄 안내(일괄 완료의 「이 화면을 나가면 되돌릴 수 없어요」) — 보조 행동과 이어 읽힌다 */
  note?: string;
};

/** 2D 책 일러스트 등장 → 그룹 움직임(책 · 리본 · 반짝임) → 2D 성공 배지 튀어나옴 → 체크 선 그리기 (과업 끝 연출 · 한 흐름에 한 번) */
export function FirstSuccessStage({ variant, title, description, primaryLabel, onPrimary, secondaryLabel, onSecondary, secondaryTestId = "stage-secondary", overlay = false, testId, footnote, note }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // 연출이 떠 있는 동안 뒤 본문 · 탭바는 inert (design-rules 0-10k ②)
  useInertBehind(ref, overlay);
  return (
    <div
      ref={ref}
      className="success-stage"
      data-variant={variant}
      data-overlay={overlay ? "" : undefined}
      role={overlay ? "dialog" : undefined}
      aria-modal={overlay ? true : undefined}
      aria-labelledby="success-stage-title"
      data-testid={testId}
    >
      <div className="success-stage__body">
        <div className="success-stage__art">
          {variant === "bulk" ? <StateIllustration art="register--bulk-done" className="success-stage__book" /> : <PeakArt art="success" className="success-stage__book" />}
          <svg className="success-stage__badge" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            <circle className="success-stage__badge-bg" cx="24" cy="24" r="22" />
            <path className="success-stage__check" d="M14 25.5l7 7 13-15" pathLength={1} />
          </svg>
        </div>
        <div className="success-stage__text">
          <Text as="h2" id="success-stage-title" textStyle="t8Bold" color="fg.neutral">
            {title}
          </Text>
          <Text as="p" textStyle="t4Regular" color="fg.neutralMuted">
            {description}
          </Text>
        </div>
      </div>
      <Snackbar.AvoidOverlap>
        <div className="success-stage__actions" data-toast-anchor="">
        <ActionButton variant="brandSolid" size="large" onClick={onPrimary} data-testid="stage-primary">
          {primaryLabel}
        </ActionButton>
        {secondaryLabel && (
          <ActionButton variant="ghost" size="medium" onClick={onSecondary} aria-describedby={note ? "success-stage-note" : undefined} data-testid={secondaryTestId}>
            {secondaryLabel}
          </ActionButton>
        )}
        {note && (
          <Text as="p" id="success-stage-note" className="success-stage__note" textStyle="t3Regular" color="fg.neutralMuted" data-testid="undo-limit-note">
            {note}
          </Text>
        )}
        </div>
      </Snackbar.AvoidOverlap>
      {footnote}
    </div>
  );
}
