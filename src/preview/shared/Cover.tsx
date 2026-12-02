// 시안용 — 책 표지: 모든 목록에서 같은 비율(400:580) · 같은 모서리 · 얇은 테두리 (흰 표지도 바탕과 구분) · 표지 없음 자리 이미지
// flipId: 목록 ↔ 격자 보기가 바뀔 때 표지가 제자리로 옮겨 가는 전환이 이 표지를 찾는 표시
import { IconBookOutline } from "./icons";
import type { Book } from "./data";

export function Cover({ book, className = "", eager = false, flipId }: { book: Book; className?: string; eager?: boolean; flipId?: string }) {
  return (
    <span className={`cover ${book.coverUrl ? "" : "cover--none"} ${className}`} data-cover={flipId}>
      {book.coverUrl ? (
        <img src={book.coverUrl} alt={`${book.title} 표지`} width={400} height={580} loading={eager ? "eager" : "lazy"} decoding="async" />
      ) : (
        <span className="cover__none" role="img" aria-label={`${book.title} 표지 없음`}>
          {IconBookOutline}
        </span>
      )}
    </span>
  );
}
