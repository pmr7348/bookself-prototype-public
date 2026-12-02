-- 예스24 연동 (2026-11-19 · 사용자 결정 pc-35 · pc-40) — 하네스 밖 작업, 코디네이터가 확인 뒤 적용한다.
-- 예스24 상품 상세 주소를 books 에 저장한다: 책 관리 창 출처 줄 · 살 책 구매 링크가 이 주소로 간다.
-- source 열은 이미 있다('kakao' 기본 · 예스24에서 찾은 책은 'yes24'). 기존 행은 yes24_link 가 비어 있다(= 카카오 출처 · 구매는 알라딘 검색).
alter table public.books add column if not exists yes24_link text
  check (yes24_link is null or yes24_link ~ '^https?://');

comment on column public.books.yes24_link is '예스24 상품 상세 페이지 주소 — 있으면 출처 줄 · 구매 링크가 이 주소를 쓴다(이용약관 제6조 ③ 4)';
