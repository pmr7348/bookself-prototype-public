import { Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { GlyphMemoFind } from "../../../lib/glyphs";
import "./MemoFindField.css";

type Props = {
  /** 누른 처리 안에서 동기로 검색 줄 입력에 focus 한다 — iOS 는 사용자가 누른 그 처리 안에서만 키보드가 올라온다 (design-rules 0-10l ⑤) */
  onOpen: () => void;
  /** empty-slot = 로딩 때 같은 높이의 빈 자리(목록이 밀리지 않게) */
  slot?: "field" | "empty-slot";
};

/** 「메모」 보기 목록 맨 위 「메모 찾기」 검색 칸 — 누르면 그 자리에서 검색 줄로 바뀐다 (design-rules 0-10l) */
export function MemoFindField({ onOpen, slot = "field" }: Props) {
  if (slot === "empty-slot") return <div className="memo-find memo-find--slot" aria-hidden="true" />;
  return (
    <div className="memo-find">
      <button type="button" className="memo-find__btn" aria-label={t("common.memo-search.find-aria")} onClick={onOpen} data-testid="memo-find-field">
        <span className="memo-find__ico" aria-hidden="true">
          {GlyphMemoFind}
        </span>
        <Text as="span" className="memo-find__txt" textStyle="t5Regular" color="fg.neutralMuted">
          {t("common.memo-search.find-placeholder")}
        </Text>
      </button>
    </div>
  );
}
