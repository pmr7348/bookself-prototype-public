해결됨 — 라운드 26 PASS

# fix-list · 라운드 25 (최대 3라운드 — 온보딩 추가 뒤 수정 1/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-103 | onboarding.replay-slide-3 | Major | 다시 보기의 「다 봤어요」 · 1·2장 「닫기」가 `navigate("/about")` 로 새 항목을 쌓아, about 의 「<」 · 기기 뒤로가 온보딩 1장으로 되돌아가고 거기서 「닫기」를 누르면 또 about 이 쌓이는 고리가 생긴다(OnboardingScreen.tsx `leave` · router.ts `go` 가 겹침 항목을 history 에 남김). 닫을 때는 들어온 about 항목으로 되돌아간다 — 쌓인 장 항목 수 + 1 만큼 `history.go(-n)`(pendingPops 처리 포함) 등. 주소로 바로 연 `?replay=1`(앞 항목 없음)만 `navigate("/about", { replace: true })`. 확인: 마이 → about → 소개 다시 보기 → 3장까지 넘김 → 다 봤어요 → about 「<」 → 마이 | prototype-builder | usability:예측가능성 · pyramid-3 · prd |
| 2 | rv-104 | onboarding.slide-3 | Minor | 3장 본문이 mobile · mobile-min 에서 「…책장을 / 채워 가요」로 둘째 줄에 두 낱말만 남는다. `.onb__body` 를 `text-wrap: balance` 로(제목과 같게) 두 줄 길이를 맞춘다(replay-slide-3 같음) | prototype-builder | ui-detail:G · llm-inferred |

- 남은 open 지적 없음(위 두 개가 전부). 수정 뒤 onboarding 네 상태 · about.default 를 다시 캡처하고 `/audit final`.
