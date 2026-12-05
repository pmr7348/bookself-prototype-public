-- 일반 이벤트 표 app_events — 메모 밖 행동 측정용 (설문 입구 라운드 · 사용자 결정 2026-12-05 · 설문 입구 · PRD 8장 설문 입구 측정)
--  1) 종류 · 누른 화면 · 시각 · 사용자만 담는다 — 글 내용 · 외부 주소(설문 주소 포함)는 담지 않는다
--  2) 메모 측정 표(memo_events)와 분리한다 — 앞으로 메모 밖의 행동 측정을 이 표에 함께 담는다
--  3) 허용 종류: survey_entry_tap(설문 입구 누름) 하나 · 누른 화면: my(마이) · feedback(의견 남기기) 둘
--     종류 · 화면을 늘릴 때는 memo_events 처럼 제약을 지우고 다시 만든다(기존 행 · 기존 값은 그대로 — 허용 목록을 넓히기만)
--  4) 행 보안: 내 것 넣기만 허용 · 읽기 정책이 없어 앱에서는 못 읽는다(집계는 서버에서) — memo_events 와 같은 방식
--
-- 적용 순서(배포 전 · 원격에는 아직 적용하지 않았다): 다른 표에 기대지 않는다(auth.users 만 참조). 앱 기록 코드는 구현 단계에서 붙인다.

create table if not exists public.app_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null constraint app_events_kind_check check (kind in ('survey_entry_tap')),
  screen      text not null constraint app_events_screen_check check (screen in ('my', 'feedback')),
  created_at  timestamptz not null default now()
);
create index if not exists app_events_kind on public.app_events (kind, created_at desc);

alter table public.app_events enable row level security;
drop policy if exists "app_events: 내 것 넣기" on public.app_events;
create policy "app_events: 내 것 넣기" on public.app_events
  for insert to authenticated with check (user_id = auth.uid());

comment on table public.app_events is '메모 밖 행동 측정용 일반 이벤트 표 — 종류 · 누른 화면 · 시각 · 사용자만 담는다(글 내용 · 외부 주소 없음). 메모 측정은 memo_events. 넣기만 가능 · 앱에서 읽지 않음(집계는 서버에서).';
comment on column public.app_events.id is '메모 밖 행동 측정용 일반 표 — 행 번호';
comment on column public.app_events.user_id is '메모 밖 행동 측정용 일반 표 — 누른 사용자(auth.users · 탈퇴하면 함께 지워짐)';
comment on column public.app_events.kind is '메모 밖 행동 측정용 일반 표 — 이벤트 종류(지금은 survey_entry_tap: 설문 입구 누름)';
comment on column public.app_events.screen is '메모 밖 행동 측정용 일반 표 — 누른 화면(my: 마이 · feedback: 의견 남기기)';
comment on column public.app_events.created_at is '메모 밖 행동 측정용 일반 표 — 누른 시각';
