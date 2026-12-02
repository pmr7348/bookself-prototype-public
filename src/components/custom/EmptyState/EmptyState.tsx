import { Text } from "@seed-design/react";
import type { ReactNode } from "react";
import { DECORATIVE } from "../../../lib/decorative";
import "./EmptyState.css";

type Props = {
  /** 2D 일러스트 파일 경로 (없으면 그림 없이) */
  illustration?: string;
  title: string;
  /** 이유 한 줄 — 제목 아래 · 설명 위(t4 중립 · 본문색) */
  reason?: string;
  description?: string;
  /** 인라인 SVG 모션 그림(PeakArt) — 있으면 illustration 대신 120 크기 슬롯에 그린다 */
  art?: ReactNode;
  className?: string;
  /** 탭 안 — 작은 높이 */
  compact?: boolean;
  testId?: string;
  children?: ReactNode;
};

/** 일러스트 · 제목 · 설명 · 버튼 슬롯 — 목록 · 검색 · 히스토리 · 오류가 같은 블록을 쓴다 */
export function EmptyState({ illustration, art, className, title, reason, description, compact = false, testId, children }: Props) {
  return (
    <div className={className ? `empty-state ${className}` : "empty-state"} data-compact={compact ? "" : undefined} data-testid={testId}>
      {art && <div className="empty-state__art-slot">{art}</div>}
      {!art && illustration && <img {...DECORATIVE} className="empty-state__art" src={illustration} width={160} height={160} />}
      <Text as="p" textStyle="t6Bold" color="fg.neutral">
        {title}
      </Text>
      {reason && (
        <Text as="p" className="empty-state__reason" textStyle="t4Regular" color="fg.neutral">
          {reason}
        </Text>
      )}
      {description && (
        <Text as="p" textStyle="t4Regular" color="fg.neutralMuted">
          {description}
        </Text>
      )}
      {children && <div className="empty-state__action">{children}</div>}
    </div>
  );
}
