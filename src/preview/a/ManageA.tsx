// 시안용 임시 문구 — 책 관리 창 (수정 라운드: cmp-22 시트 · cmp-23 패널 · vis-11 표지가 주인공)
// 모바일 하단 시트(SEED ResponsiveDialog: 손잡이 · 위 모서리 r6 · 닫기 한 곳 · 하단 전폭 「완료」) / 768 이상 오른쪽 패널(표지 왼쪽 · 정보 오른쪽 2단 머리 + 타일형 선택)
// 평가 칩은 「읽음」 계열 상태를 고르는 순간 이 창 안에 나타난다 (평가를 고르는 곳은 여기뿐 — 목록 카드에는 고른 결과만 보인다)
import { ActionButton, Chip, ResponsiveDialog, Text } from "@seed-design/react";
import { Cover } from "../shared/Cover";
import { RATING_LABEL, STATUS_LABEL, canRate, won, type Book, type Ownership, type Rating, type Status } from "../shared/data";
import { IconClose, IconTrashA } from "./iconsA";
import { RATING_ICON } from "./ratingIcons";

const OWN: { id: Ownership; label: string }[] = [
  { id: "own", label: "내 책" },
  { id: "borrowed", label: "빌린 책" },
  { id: "wish", label: "살 책" },
];
const STATUS_OPTIONS: Record<Ownership, Exclude<Status, null>[]> = {
  own: ["before", "reading", "done", "read_not_owned"],
  borrowed: ["renting", "returned_read", "returned_unread"],
  wish: [],
};
export type Patch = Partial<Book>;

/** 같은 폭 타일 격자 — 소유 · 독서 · 형식 · 평가 모두 같은 선택 표현(진한 채움, rv-13) */
function TileRow<T extends string>({ label, items, value, onChange, cols, icons }: { label: string; items: { id: T; label: string }[]; value: T | null; onChange: (v: T | null) => void; cols: 2 | 3; icons?: Record<string, string> }) {
  return (
    <section className="ma-group">
      <Text as="h3" textStyle="t3Medium" color="fg.neutralMuted">
        {label}
      </Text>
      <div className={`ma-tiles ma-tiles--${cols}`}>
        {items.map((it, i) => (
          <Chip.Root key={it.id} variant="solid" size="large" style={{ "--i": i } as React.CSSProperties} aria-pressed={it.id === value} data-checked={it.id === value ? "" : undefined} onClick={() => onChange(it.id === value ? null : it.id)}>
            {icons && <span className="ma-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[it.id] }} />}
            <Chip.Label data-checked={it.id === value ? "" : undefined}>{it.label}</Chip.Label>
          </Chip.Root>
        ))}
      </div>
    </section>
  );
}

function Controls({ book, onChange }: { book: Book; onChange: (p: Patch) => void }) {
  const own = book.ownership;
  const format = book.format ?? "paper";
  const statuses = STATUS_OPTIONS[own].filter((s) => !(s === "read_not_owned" && format === "ebook"));
  const setOwn = (v: Ownership) => onChange({ ownership: v, status: v === "own" ? "before" : v === "borrowed" ? "renting" : null, format: v === "wish" ? null : format });
  return (
    <div className="ma-controls">
      <TileRow label="소유 상태" cols={3} items={OWN} value={own} onChange={(v) => v && setOwn(v)} />
      {own !== "wish" && (
        <>
          <TileRow label="독서 상태" cols={2} items={statuses.map((s) => ({ id: s, label: STATUS_LABEL[s] }))} value={book.status} onChange={(v) => v && onChange({ status: v })} />
          <TileRow
            label="형식"
            cols={2}
            items={[
              { id: "paper", label: "종이책" },
              { id: "ebook", label: "eBook" },
            ]}
            value={format}
            onChange={(v) => v && onChange({ format: v })}
          />
          {canRate(book) && (
            <div className="ma-rate" key="rate">
              <TileRow label="평가" cols={3} icons={RATING_ICON} items={(["good", "difficult", "bad"] as const).map((r) => ({ id: r, label: RATING_LABEL[r] }))} value={book.rating} onChange={(v) => onChange({ rating: (v as Rating) ?? (null as Rating) })} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

const Delete = () => (
  <button type="button" className="ma-delete">
    {IconTrashA}
    <span>삭제</span>
  </button>
);

function Price({ book }: { book: Book }) {
  return (
    <p className="ma-price num">
      <Text as="span" textStyle="t7Bold" color="fg.neutral">
        {book.price.toLocaleString("ko-KR")}
      </Text>
      <Text as="span" textStyle="t5Medium" color="fg.neutral">
        원
      </Text>
    </p>
  );
}

/** 오른쪽 패널(768~): 표지 왼쪽 · 제목 · 저자 · 출판 오른쪽 2단 머리 → 타일형 선택 → 정보 줄 → 삭제 */
export function ManagePanel({ book, onChange }: { book: Book; onChange: (p: Patch) => void }) {
  return (
    <div className="ma-panel" key={book.id}>
      <div className="ma-head ma-head--row">
        <Cover book={book} className="ma-cover" eager />
        <div className="ma-head__txt">
          <h2 className="ma-title">{book.title}</h2>
          <Text as="p" textStyle="t5Regular" color="fg.neutralMuted">
            {book.author}
          </Text>
          <Text as="p" className="num" textStyle="t3Regular" color="fg.neutralMuted">
            {book.publisher} · {book.pubDate}
          </Text>
        </div>
      </div>
      <Controls book={book} onChange={onChange} />
      <dl className="ma-info num">
        <div>
          <dt>정가</dt>
          <dd>{won(book.price)}</dd>
        </div>
        <div>
          <dt>등록일</dt>
          <dd>{book.registeredAt.replace(/-/g, ".")}</dd>
        </div>
      </dl>
      <Delete />
    </div>
  );
}

/** 하단 시트(~767): 손잡이 · 닫기 한 곳(우상단) · 표지 가운데 큰 + 그림자 · 하단 전폭 「완료」 */
export function ManageSheet({ book, onChange, onClose }: { book: Book | null; onChange: (p: Patch) => void; onClose: () => void }) {
  return (
    <ResponsiveDialog.Root open={!!book} onOpenChange={(o) => !o && onClose()}>
      <ResponsiveDialog.Backdrop />
      <ResponsiveDialog.Positioner>
        <ResponsiveDialog.Content>
          {book && (
            <>
              <ResponsiveDialog.Handle />
              <ResponsiveDialog.CloseButton aria-label="닫기">{IconClose}</ResponsiveDialog.CloseButton>
              <ResponsiveDialog.Body>
                <div className="ma-sheet" key={book.id}>
                  <div className="ma-head ma-head--col">
                    <Cover book={book} className="ma-cover" eager />
                    <ResponsiveDialog.Title className="ma-title">{book.title}</ResponsiveDialog.Title>
                    <ResponsiveDialog.Description className="ma-sub">
                      <span>{book.author}</span>
                      <i aria-hidden="true" />
                      <span>{book.publisher}</span>
                    </ResponsiveDialog.Description>
                    {book.ownership === "wish" && <Price book={book} />}
                  </div>
                  <Controls book={book} onChange={onChange} />
                  <Delete />
                </div>
              </ResponsiveDialog.Body>
              <ResponsiveDialog.Footer>
                <ResponsiveDialog.Action asChild>
                  <ActionButton variant="brandSolid" size="large">
                    완료
                  </ActionButton>
                </ResponsiveDialog.Action>
              </ResponsiveDialog.Footer>
            </>
          )}
        </ResponsiveDialog.Content>
      </ResponsiveDialog.Positioner>
    </ResponsiveDialog.Root>
  );
}
