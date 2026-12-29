-- 첫 등록 단계 측정을 app_events 에 허용한다 (첫 등록 보완 라운드 first-book-r1 · 사용자 동의 2026-12-23 · 변경안 design/00-prd/changes/2026-12-23-first-book.md 3-1)
--  1) 종류 7개 추가: first_guide_seen · scan_start · title_find_start · camera_permission_result · isbn_manual_open · empty_tab_seen · first_register_done
--  2) 화면 3개 추가: books · register · search
--  3) 칸 2개 추가(빈 값 허용 · 정해진 값만): device_class(phone | tablet | pc — 창 폭 768 미만 · 1280 이상 · 사이) · detail(짧은 구분값)
--  4) 검색어 · ISBN · 책 정보 · 카메라 영상 · 브라우저 정보는 담지 않는다
-- 기존 행 · 기존 값은 그대로 — 허용 목록을 넓히고 빈 값 허용 칸만 더한다.

alter table public.app_events drop constraint if exists app_events_kind_check;
alter table public.app_events
  add constraint app_events_kind_check
  check (kind in ('survey_entry_tap',
                  'first_guide_seen', 'scan_start', 'title_find_start', 'camera_permission_result',
                  'isbn_manual_open', 'empty_tab_seen', 'first_register_done'));

alter table public.app_events drop constraint if exists app_events_screen_check;
alter table public.app_events
  add constraint app_events_screen_check
  check (screen in ('my', 'feedback', 'books', 'register', 'search'));

alter table public.app_events add column if not exists device_class text;
alter table public.app_events drop constraint if exists app_events_device_class_check;
alter table public.app_events
  add constraint app_events_device_class_check
  check (device_class is null or device_class in ('phone', 'tablet', 'pc'));

alter table public.app_events add column if not exists detail text;
alter table public.app_events drop constraint if exists app_events_detail_check;
alter table public.app_events
  add constraint app_events_detail_check
  check (detail is null or detail in ('granted', 'denied', 'borrowed', 'wish', 'scan', 'isbn-manual', 'title-search', 'bulk'));

comment on column public.app_events.kind is '메모 밖 행동 측정용 일반 표 — 이벤트 종류(survey_entry_tap: 설문 입구 누름 · first_*/scan_start 등: 첫 등록 단계 측정 7종)';
comment on column public.app_events.screen is '메모 밖 행동 측정용 일반 표 — 화면(my · feedback · books · register · search)';
comment on column public.app_events.device_class is '첫 등록 단계 측정 — 기기 종류(창 폭: phone 768 미만 · pc 1280 이상 · tablet 사이). 브라우저 정보는 담지 않음';
comment on column public.app_events.detail is '첫 등록 단계 측정 — 짧은 구분값(카메라 권한 결과 · 빈 탭 종류 · 첫 등록 길). 검색어 · ISBN · 책 정보 없음';
