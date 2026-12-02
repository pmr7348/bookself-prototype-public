-- Bookself 초기 스키마 (PRD 8장 데이터 · 사용자 결정 2026-11-17)
-- 하네스 밖 작업 — 코디네이터가 작성. 실행: Supabase 대시보드 SQL Editor 에 붙여 넣고 Run.
-- 원칙: 사용자는 자기 기록만 읽고 쓴다(RLS). 도서 정보(books)는 모두가 읽고, 쓰기는 서버 함수(service role)만.

-- ───────────────────────── 값 목록 ─────────────────────────
create type public.ownership as enum ('own', 'borrowed', 'wish');
create type public.read_status as enum ('before', 'reading', 'done', 'read_not_owned', 'renting');
create type public.book_format as enum ('paper', 'ebook');
create type public.rating as enum ('good', 'difficult', 'bad');

-- 공통: updated_at 자동 갱신
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ───────────────────────── 도서 정보 (모든 사용자 공유) ─────────────────────────
create table public.books (
  isbn13      text primary key check (isbn13 ~ '^97[89][0-9]{10}$'),
  title       text not null,
  author      text not null default '',
  publisher   text not null default '',
  pub_date    text not null default '',          -- 'YYYY.MM' 표기 그대로
  price       integer not null default 0 check (price >= 0),  -- 정가(원)
  cover_url   text,
  cover_color text check (cover_color is null or cover_color ~ '^#[0-9A-Fa-f]{6}$'),
  link        text not null default '',          -- 카카오 책 검색의 책 소개 URL
  source      text not null default 'kakao',     -- 어디서 가져왔는지
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger books_touch before update on public.books
  for each row execute function public.touch_updated_at();

alter table public.books enable row level security;
create policy "books: 로그인 사용자는 읽기" on public.books
  for select to authenticated using (true);
-- insert · update 정책 없음 → 서버 함수(service role)만 쓴다

-- ───────────────────────── 프로필 ─────────────────────────
create table public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  nickname          text not null default '',
  avatar_url        text,
  provider          text not null default 'kakao',
  provider_user_id  text,                         -- 카카오 회원번호 (연결 해제 웹훅 대조용)
  terms_agreed_at   timestamptz,                  -- 이용약관 동의
  privacy_agreed_at timestamptz,                  -- 개인정보 처리방침 동의
  last_view         jsonb not null default '{}'::jsonb,  -- 목록 탭 · 필터 · 보기(목록/격자)
  last_search       text not null default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create unique index profiles_provider_user on public.profiles (provider, provider_user_id)
  where provider_user_id is not null;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
create policy "profiles: 내 것 읽기" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: 내 것 고치기" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- 가입하면 프로필을 만든다 (카카오 닉네임 · 프로필 사진 · 회원번호)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, nickname, avatar_url, provider, provider_user_id)
  values (
    new.id,
    coalesce(m->>'name', m->>'full_name', m->>'user_name', m->>'preferred_username', ''),
    coalesce(m->>'avatar_url', m->>'picture'),
    coalesce(new.raw_app_meta_data->>'provider', 'kakao'),
    coalesce(m->>'provider_id', m->>'sub')
  )
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── 일괄 등록 묶음 ─────────────────────────
create table public.bulk_batches (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  undone_at  timestamptz                          -- 「되돌리기」 하면 채운다 (직전 묶음 하나만)
);
create index bulk_batches_user on public.bulk_batches (user_id, created_at desc);

alter table public.bulk_batches enable row level security;
create policy "bulk_batches: 내 것만" on public.bulk_batches
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── 내 기록 ─────────────────────────
create table public.user_books (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  isbn13          text not null references public.books (isbn13),
  ownership       public.ownership not null,
  status          public.read_status,
  format          public.book_format,
  rating          public.rating,
  borrow_returned boolean not null default false, -- 빌렸다가 읽고 반납 → 히스토리 「빌린 책 · 읽고 반납」
  batch_id        uuid references public.bulk_batches (id) on delete set null,
  registered_at   timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, isbn13),
  -- 소유 상태별로 고를 수 있는 값 (PRD 4장 표)
  constraint user_books_status_by_ownership check (
    (ownership = 'own'      and status in ('before', 'reading', 'done', 'read_not_owned')) or
    (ownership = 'borrowed' and status = 'renting') or
    (ownership = 'wish'     and status is null)
  ),
  constraint user_books_wish_has_no_detail check (
    ownership <> 'wish' or (format is null and rating is null)
  ),
  constraint user_books_ebook_not_read_not_owned check (
    not (format = 'ebook' and status = 'read_not_owned')
  )
);
create index user_books_user_registered on public.user_books (user_id, registered_at desc);
create trigger user_books_touch before update on public.user_books
  for each row execute function public.touch_updated_at();

alter table public.user_books enable row level security;
create policy "user_books: 내 것만" on public.user_books
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── 상태 변경 이력 (자동 기록) ─────────────────────────
create table public.user_book_events (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  isbn13         text not null,
  from_ownership public.ownership,
  from_status    public.read_status,
  to_ownership   public.ownership,
  to_status      public.read_status,
  kind           text not null check (kind in ('register', 'update', 'delete')),
  created_at     timestamptz not null default now()
);
create index user_book_events_user on public.user_book_events (user_id, created_at desc);

alter table public.user_book_events enable row level security;
create policy "user_book_events: 내 것 읽기" on public.user_book_events
  for select to authenticated using (user_id = auth.uid());
-- 쓰기는 아래 트리거만 한다

create or replace function public.log_user_book_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into user_book_events (user_id, isbn13, to_ownership, to_status, kind)
    values (new.user_id, new.isbn13, new.ownership, new.status, 'register');
    return new;
  elsif tg_op = 'UPDATE' then
    if new.ownership is distinct from old.ownership or new.status is distinct from old.status then
      insert into user_book_events (user_id, isbn13, from_ownership, from_status, to_ownership, to_status, kind)
      values (new.user_id, new.isbn13, old.ownership, old.status, new.ownership, new.status, 'update');
    end if;
    return new;
  else
    -- 탈퇴로 지워지는 중이면(사용자 행이 이미 없음) 기록하지 않는다 — 남기면 외래 키 오류로 탈퇴가 실패한다
    if exists (select 1 from auth.users where id = old.user_id) then
      insert into user_book_events (user_id, isbn13, from_ownership, from_status, kind)
      values (old.user_id, old.isbn13, old.ownership, old.status, 'delete');
    end if;
    return old;
  end if;
end $$;
create trigger user_books_log after insert or update or delete on public.user_books
  for each row execute function public.log_user_book_event();

-- ───────────────────────── 등록 대기 목록 ─────────────────────────
create table public.register_queue (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  isbn13   text not null references public.books (isbn13),
  added_at timestamptz not null default now(),
  primary key (user_id, isbn13)
);

alter table public.register_queue enable row level security;
create policy "register_queue: 내 것만" on public.register_queue
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── 의견 남기기 ─────────────────────────
create table public.feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid default auth.uid() references auth.users (id) on delete set null,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;
create policy "feedback: 보내기만" on public.feedback
  for insert to authenticated with check (user_id = auth.uid());
-- 읽기 정책 없음 → 대시보드(관리자)에서만 본다
