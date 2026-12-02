// 시안용 임시 문구 — 빈 화면: 2D 일러스트(public/assets/2d-claude) + 다음 행동 안내 / 필터 결과 0권이면 필터 해제
import { ActionButton, Text } from "@seed-design/react";

export function Empty({ filtered = false, onReset }: { filtered?: boolean; onReset?: () => void }) {
  if (filtered)
    return (
      <div className="empty empty--filtered">
        <Text as="p" textStyle="t6Bold" color="fg.neutral">
          조건에 맞는 책이 없어요
        </Text>
        <Text as="p" textStyle="t4Regular" color="fg.neutralSubtle">
          다른 상태를 골라 보세요
        </Text>
        <ActionButton variant="neutralWeak" size="small" onClick={onReset}>
          필터 해제
        </ActionButton>
      </div>
    );
  return (
    <div className="empty">
      <img src="/assets/2d-claude/book-list--empty.svg" alt="" width={160} height={160} />
      <Text as="p" textStyle="t6Bold" color="fg.neutral">
        등록된 책이 없어요
      </Text>
      <Text as="p" textStyle="t4Regular" color="fg.neutralSubtle">
        책을 등록해 주세요
      </Text>
    </div>
  );
}
