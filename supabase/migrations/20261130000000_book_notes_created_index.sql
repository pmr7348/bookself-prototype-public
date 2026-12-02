-- 메모 모아 보기 · 메모가 많을 때 (사용자 결정 2026-11-29): 피드 정렬 · 이어 불러오기 기준을
-- 「처음 쓴 시각」(created_at)으로 바꿨다 → 그 기준 색인을 하나 더한다.
-- 데이터는 바꾸지 않는다(색인만 추가). 기존 book_notes_user_recent(updated_at 기준)는 그대로 둔다.
-- 피드 쿼리: where user_id = auth.uid() (RLS) and kind = 'memo' and hidden_at is null and held_at is null
--            order by created_at desc, id desc  · cursor = (created_at, id)
create index if not exists book_notes_user_created
  on public.book_notes (user_id, created_at desc, id desc)
  where hidden_at is null and held_at is null;
