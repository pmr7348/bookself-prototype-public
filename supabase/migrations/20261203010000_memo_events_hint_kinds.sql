-- 메모 첫 안내 측정 이벤트 3종을 memo_events 에 허용한다 (온보딩 개편 라운드 onboarding-r1 · 2026-12-03).
-- memo_first_hint_shown(안내를 봄) · memo_first_hint_closed(✕로 닫음) · memo_first_after_hint(안내를 본 뒤 첫 메모).
-- 기존 행 · 기존 kind 는 그대로 — 허용 목록을 넓히기만 한다.
alter table public.memo_events drop constraint if exists memo_events_kind_check;
alter table public.memo_events
  add constraint memo_events_kind_check
  check (kind in ('quote_coming_tap', 'edit_open',
                  'search_open', 'search_query', 'search_result_tap', 'month_open', 'month_pick',
                  'memo_first_hint_shown', 'memo_first_hint_closed', 'memo_first_after_hint'));
