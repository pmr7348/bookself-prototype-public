-- 메모 찾기(검색 + 달 바로 가기) 측정 이벤트 5종을 memo_events 에 허용한다 (PRD 측정 이벤트 · 사용자 결정 2026-11-30).
-- 검색어 내용은 저장하지 않는다 — kind 와 시각 · 사용자만.
-- 기존 행 · 기존 kind(quote_coming_tap · edit_open)는 그대로 — 허용 목록을 넓히기만 한다.
alter table public.memo_events drop constraint if exists memo_events_kind_check;
alter table public.memo_events
  add constraint memo_events_kind_check
  check (kind in ('quote_coming_tap', 'edit_open',
                  'search_open', 'search_query', 'search_result_tap', 'month_open', 'month_pick'));
