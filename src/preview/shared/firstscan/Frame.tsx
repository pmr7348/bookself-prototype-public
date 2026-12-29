// 시안용 임시 문구 아님 — 문구는 content.json 키(t()) 그대로. 책 화면 틀: 실제 앱 셸 · 머리 · 탭 줄을 그대로 쓴다 (두 안이 같은 값 — 방향이 아니다)
import type { ReactNode } from "react";
import { AppShell } from "../../../app/AppShell";
import { BookFilterBar } from "../../../components/custom/BookFilterBar/BookFilterBar";
import { BookListHeader } from "../../../components/custom/BookListHeader/BookListHeader";
import { t } from "../../../lib/content";
import "../../../screens/books/books.css";

const noop = () => {};

export function BooksFrame({ children }: { children: ReactNode }) {
  return (
    <AppShell current="books">
      <div className="books" data-tab="own" data-single="">
        <div className="books__col">
          <h1 className="sr-only">{t("common.nav.books")}</h1>
          <BookListHeader total={0} readingCount={0} onOpenReading={noop} />
          <BookFilterBar tab="own" onTab={noop} filter={null} onFilter={noop} slot="none" hasChips={false} onBorrowedGuide={noop} recordOn={false} headHidden={false} onRecordOff={noop} />
          {children}
        </div>
      </div>
    </AppShell>
  );
}
