-- 로드맵 2-2a 메모 · 메모 챕터 (PRD 4장 「메모 규칙 · 위치 — 챕터 + 쪽수」 · 사용자 결정 2026-11-27 · design-rules 1-15 E2)
--  1) book_notes 에 chapter 열 — 자유 글 한 줄(선택). 화면 한도는 20자(글자 단위 · grapheme)이고 DB 는 넉넉한 상한(80)만 둔다
--  2) 값 정리 — 앞뒤 공백 없음 · 빈 글 아님 · 줄바꿈 없음(값이 없으면 null). 앱이 저장 때 공백을 지워 보낸다
--  3) 기존 행 영향 없음 — 열은 null 허용이고 기본값이 null 이라 이미 쓴 메모는 챕터 없는 메모로 남는다
--  4) 고친 시각(updated_at) 갱신 · 이력(memo_update)이 챕터 변경도 같이 센다 — 같은 함수를 create or replace 한다
--  5) 인덱스 — 그 책의 챕터 칩(최근 고친 순) · 새 메모 미리 채움(마지막으로 고친 메모의 챕터)용
--
-- 적용 순서(배포 전 · 원격에는 아직 적용하지 않았다): 20261127000000_book_notes.sql 뒤에 적용한다.
-- 앱 코드(dataReal)는 이 열이 있어야 메모가 동작한다(select 에 chapter 를 넣는다).

-- ───────────────────────── 1) · 2) 열 + 값 정리 ─────────────────────────
alter table public.book_notes add column if not exists chapter text;

alter table public.book_notes drop constraint if exists book_notes_chapter_shape;
alter table public.book_notes
  add constraint book_notes_chapter_shape
  check (
    chapter is null
    or (chapter <> '' and chapter = btrim(chapter) and char_length(chapter) <= 80 and chapter !~ E'[\\r\\n]')
  );

-- ───────────────────────── 4) 고친 시각 · 이력 ─────────────────────────
create or replace function public.book_notes_touch()
returns trigger language plpgsql set search_path = public as $$
begin
  -- 복구(upsert · restore)가 원래 시각을 그대로 넣을 수 있게, 글 · 챕터 · 쪽수가 바뀔 때만 고친 시각을 갱신한다
  if tg_op = 'UPDATE'
     and (new.body is distinct from old.body or new.chapter is distinct from old.chapter or new.page is distinct from old.page)
     and new.updated_at = old.updated_at then
    new.updated_at := now();
  end if;
  return new;
end $$;

create or replace function public.log_book_note_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.user_book_events (user_id, isbn13, kind) values (new.user_id, new.isbn13, 'memo_create');
    return new;
  elsif tg_op = 'UPDATE' then
    if new.body is distinct from old.body or new.chapter is distinct from old.chapter or new.page is distinct from old.page then
      insert into public.user_book_events (user_id, isbn13, kind) values (new.user_id, new.isbn13, 'memo_update');
    end if;
    return new;
  else
    if old.held_at is null and exists (select 1 from auth.users where id = old.user_id) then
      insert into public.user_book_events (user_id, isbn13, kind) values (old.user_id, old.isbn13, 'memo_delete');
    end if;
    return old;
  end if;
end $$;

-- ───────────────────────── 5) 인덱스 ─────────────────────────
-- 챕터가 있는 메모만 · 그 책 안에서 고친 시각 최근순(칩 4개 · 미리 채움)
create index if not exists book_notes_user_book_chapter
  on public.book_notes (user_id, isbn13, updated_at desc)
  where chapter is not null;
