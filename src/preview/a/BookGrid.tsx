// 시안용 임시 문구 — 표지 격자 보기: 카드 · 살 책 구매 버튼 · 로딩 자리표시 (analysis vis-01: riida 020·021, milli 008)
import { ActionButton, Badge, Icon, Skeleton, Text } from "@seed-design/react";
import type { CSSProperties } from "react";
import { Cover } from "../shared/Cover";
import { STATUS_LABEL, type Book } from "../shared/data";
import { IconBag } from "./iconsA";

/** 표지 아래 왼쪽 배지의 앞부분 — 독서 · 대여 상태 하나(eBook 이면 「상태 · eBook」 한 배지로 합친다). 읽기 전 · 살 책은 없음. 평가는 격자에서 뺀다 */
export const gridStatus = (b: Book) => (b.ownership !== "wish" && b.status && b.status !== "before" ? STATUS_LABEL[b.status] : null);

export function GridCard({ b, i, selected, onOpen }: { b: Book; i: number; selected: boolean; onOpen: (b: Book) => void }) {
  const status = gridStatus(b);
  const ebook = b.format === "ebook";
  const wish = b.ownership === "wish";
  return (
    <li className="g-item" data-flip={b.id} style={{ "--i": Math.min(i, 8) } as CSSProperties}>
      <button type="button" className="g-card" data-selected={selected ? "" : undefined} data-testid={i === 0 ? "book-card-first" : undefined} onClick={() => onOpen(b)}>
        <span className="g-card__media">
          <Cover book={b} className="g-card__cover" flipId={b.id} eager={i < 9} />
          {(status || ebook) && (
            <span className="g-badges" role="img" aria-label={[status, ebook ? "eBook" : null].filter(Boolean).join(" · ")}>
              <Badge variant="solid" tone="neutral" size="medium" aria-hidden="true">
                {status && <span className="g-status">{status}</span>}
                {ebook && <span className="g-ebook" aria-hidden="true" />}
              </Badge>
            </span>
          )}
        </span>
        <span className="g-card__info">
          <Text as="span" className="g-card__title" textStyle="t3Bold" color="fg.neutral" maxLines={1}>
            {b.title}
          </Text>
          {wish ? (
            <Text as="span" className="g-card__sub num" textStyle="t3Medium" color="fg.neutralMuted" maxLines={1}>
              {b.price.toLocaleString("ko-KR")}원
            </Text>
          ) : (
            <Text as="span" className="g-card__sub" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
              {b.author}
            </Text>
          )}
        </span>
      </button>
      {wish && (
        <ActionButton asChild variant="neutralSolid" size="xsmall" layout="iconOnly" className="g-buy">
          <a href="https://www.aladin.co.kr/" target="_blank" rel="noopener noreferrer" data-testid="buy-link" aria-label="알라딘에서 구매 · 새 탭에서 열려요">
            <Icon svg={IconBag} />
          </a>
        </ActionButton>
      )}
    </li>
  );
}

/** 격자 로딩 자리표시 — 실제 격자와 같은 열 수 · 같은 카드 모양(표지 비율 + 제목 줄 + 보조 줄) */
export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <ul className="g-grid g-skel" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="g-item g-item--skel" style={{ "--i": Math.min(i, 8) } as CSSProperties}>
          <Skeleton radius="0" className="g-skel__cover" />
          <span className="g-card__info">
            <Skeleton height="lineHeight.t3" className="g-skel__line g-skel__line--title" />
            <Skeleton height="lineHeight.t3" className="g-skel__line g-skel__line--sub" />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** 목록 로딩 자리표시 (비교용) */
export function ListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="a-list" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="a-row a-row--skel">
          <span className="a-row__plate">
            <Skeleton radius="0" className="a-row__cover g-skel__cover" />
          </span>
          <span className="a-row__info">
            <Skeleton height="lineHeight.t5" className="g-skel__line g-skel__line--title" />
            <Skeleton height="lineHeight.t5" className="g-skel__line g-skel__line--sub" />
          </span>
        </li>
      ))}
    </ul>
  );
}
