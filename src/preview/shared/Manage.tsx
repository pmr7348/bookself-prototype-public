// 시안용 임시 문구 — 책 관리 창: 모바일 하단 시트 · 태블릿 가운데 모달 (SEED ResponsiveDialog) / 패널(A안 768 이상)
// 평가 칩은 「읽음」 계열 상태를 고르는 순간 이 창 안에 나타난다 (평가를 고르는 곳은 여기뿐 — 목록 카드에는 고른 결과만 보인다)
import { Chip, ResponsiveDialog, SegmentedControl, Text } from "@seed-design/react";
import { Cover } from "./Cover";
import { RATING_LABEL, STATUS_LABEL, canRate, won, type Book, type Ownership, type Rating, type Status } from "./data";
import { IconFrown, IconThumbDown, IconThumbUp, IconTrash } from "./icons";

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
const RATING_ICON = { good: IconThumbUp, difficult: IconFrown, bad: IconThumbDown };
export type Patch = Partial<Book>;

function ChipRow<T extends string>({ label, items, value, onChange, className = "" }: { label: string; items: { id: T; label: string }[]; value: T | null; onChange: (v: T | null) => void; className?: string }) {
  return (
    <section className="mg-group">
      <Text as="h3" textStyle="t3Medium" color="fg.neutralSubtle">
        {label}
      </Text>
      <div className={`mg-chips ${className}`}>
        {items.map((it) => (
          <Chip.Root key={it.id} variant="solid" size="large" aria-pressed={it.id === value} data-checked={it.id === value ? "" : undefined} onClick={() => onChange(it.id === value ? null : it.id)}>
            <Chip.Label data-checked={it.id === value ? "" : undefined}>{it.label}</Chip.Label>
          </Chip.Root>
        ))}
      </div>
    </section>
  );
}

/** 표지 · 제목 · 메타 (제목·설명 태그는 시트/패널에 따라 다르게 받는다) */
function Head({ book, Title, Description }: { book: Book; Title: React.ElementType; Description: React.ElementType }) {
  return (
    <div className="mg-head">
      <button type="button" className="mg-trash" aria-label="삭제">
        {IconTrash}
      </button>
      <Cover book={book} className="mg-cover" eager />
      <Title className="mg-title">{book.title}</Title>
      <Description className="mg-meta">
        <span>{book.author}</span>
        <i aria-hidden="true" />
        <span>{book.publisher}</span>
        <i aria-hidden="true" />
        <span className="num">{book.pubDate}</span>
      </Description>
      {book.ownership === "wish" && (
        <div className="mg-price">
          <Text className="num" textStyle="t8Medium" color="fg.neutral">
            {won(book.price).replace("원", "")}
          </Text>
          <Text textStyle="t4Medium" color="fg.neutral">
            원
          </Text>
          <a href="#aladin" target="_blank" rel="noreferrer" className="mg-link">
            알라딘 ›
          </a>
        </div>
      )}
    </div>
  );
}

function Controls({ book, onChange, ownershipAs }: { book: Book; onChange: (p: Patch) => void; ownershipAs: "segment" | "chips" }) {
  const own = book.ownership;
  const format = book.format ?? "paper";
  const statuses = STATUS_OPTIONS[own].filter((s) => !(s === "read_not_owned" && format === "ebook"));
  const setOwn = (v: Ownership) => onChange({ ownership: v, status: v === "own" ? "before" : v === "borrowed" ? "renting" : null, format: v === "wish" ? null : format });
  return (
    <div className="mg-controls">
      {ownershipAs === "segment" ? (
        <SegmentedControl.Root className="seg seg--brand" aria-label="소유 상태" value={own} onValueChange={(v) => setOwn(v as Ownership)}>
          <SegmentedControl.Indicator />
          {OWN.map((o) => (
            <SegmentedControl.Item key={o.id} value={o.id}>
              {o.label}
              <SegmentedControl.ItemHiddenInput />
            </SegmentedControl.Item>
          ))}
        </SegmentedControl.Root>
      ) : (
        <ChipRow label="소유 상태" items={OWN} value={own} onChange={(v) => v && setOwn(v)} />
      )}
      {own !== "wish" && (
        <>
          <ChipRow label="독서 상태" items={statuses.map((s) => ({ id: s, label: STATUS_LABEL[s] }))} value={book.status} onChange={(v) => v && onChange({ status: v })} />
          <ChipRow
            label="형식"
            items={[
              { id: "paper", label: "종이책" },
              { id: "ebook", label: "eBook" },
            ]}
            value={format}
            onChange={(v) => v && onChange({ format: v })}
          />
          {canRate(book) && (
            <section className="mg-group mg-rate" key="rate">
              <Text as="h3" textStyle="t3Medium" color="fg.neutralSubtle">
                평가
              </Text>
              <div className="mg-chips mg-chips--rate">
                {(["good", "difficult", "bad"] as const).map((r, i) => {
                  const I = RATING_ICON[r];
                  const on = book.rating === r;
                  return (
                    <Chip.Root key={r} variant="solid" size="large" style={{ "--i": i } as React.CSSProperties} aria-pressed={on} data-checked={on ? "" : undefined} onClick={() => onChange({ rating: on ? (null as Rating) : r })}>
                      <span className="mg-ico">{I}</span>
                      <Chip.Label data-checked={on ? "" : undefined}>{RATING_LABEL[r]}</Chip.Label>
                    </Chip.Root>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export function ManagePanel({ book, onChange }: { book: Book; onChange: (p: Patch) => void }) {
  return (
    <div className="mg-panel" key={book.id}>
      <Head book={book} Title="h2" Description="p" />
      <Controls book={book} onChange={onChange} ownershipAs="chips" />
    </div>
  );
}

export function ManageSheet({ book, onChange, onClose }: { book: Book | null; onChange: (p: Patch) => void; onClose: () => void }) {
  return (
    <ResponsiveDialog.Root open={!!book} onOpenChange={(o) => !o && onClose()}>
      <ResponsiveDialog.Backdrop />
      <ResponsiveDialog.Positioner>
        <ResponsiveDialog.Content>
          {book && (
            <ResponsiveDialog.Body>
              <div className="mg-sheet" key={book.id}>
                <Head book={book} Title={ResponsiveDialog.Title} Description={ResponsiveDialog.Description} />
                <Controls book={book} onChange={onChange} ownershipAs="segment" />
              </div>
            </ResponsiveDialog.Body>
          )}
        </ResponsiveDialog.Content>
      </ResponsiveDialog.Positioner>
    </ResponsiveDialog.Root>
  );
}
