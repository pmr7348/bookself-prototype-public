# Bookself — 내 서재 · 독서 기록 프로토타입

책 바코드를 찍어 내 서재에 등록하고, 읽는 동안 메모와 책 속 문장(사진을 찍어 원하는 문장만 고르기)을 남기고, 지난 기록을 다시 찾는 모바일 웹 앱 프로토타입입니다.
기획서 한 장에서 동작하는 코드까지, 역할별 AI 담당이 단계마다 게이트를 통과하며 만든 「디자인 하네스」 작업물입니다.

- 운영 사이트: https://bookself-prototype.vercel.app
- 스택: React · Vite · TypeScript · 당근 SEED 디자인 시스템 · msw(모의 데이터) · Supabase(실제 데이터)
- 하네스: [my-design-harness](https://github.com/pmr7348/my-design-harness)

## 실행

```bash
npm install
npm run dev            # 모의 데이터 — 키 없이 바로 볼 수 있음
# 화면 × 상태는 주소로 연다: http://localhost:5173/history?state=memos
```

실제 데이터(Supabase)로 실행하려면 `.env.example` 를 `.env.local` 로 복사해 값을 채운 뒤 `npm run dev:supabase`.

## 폴더

| 폴더 | 내용 |
|---|---|
| `PRD.md` | 기획서 — 사용자 결정 이력 포함 |
| `design/` | 단계별 산출물 — 화면 구조 · 디자인 규칙 · 문구 · 빌드 기록 · 검수 · QA · 회고 |
| `src/` | 앱 코드 (`src/mocks/` 모의 데이터) |
| `supabase/` | DB 마이그레이션(테이블 · RLS) · 서버 함수 |
| `public/` | 2D 그래픽 · 폰트 · 모의 책 표지(가상) |

## 공개본에서 뺀 것

- **다른 서비스 화면 캡처**(레퍼런스 이미지 · 아이콘 참고 이미지): 저작권이 각 서비스에 있어 넣지 않았습니다. 분석 문서(`design/01-research/*.md`)는 남아 있어 본문에 나오는 이미지 경로는 열리지 않습니다.
- 홍보 영상 작업 폴더.
- 키 · 토큰: 저장소에 없습니다. 앱은 `.env.local`, 서버 함수는 Supabase secrets 로 넣습니다.
  - 문장 수집의 사진 글자 인식(Google Cloud Vision) 키도 Supabase secrets 로만 넣습니다. 사진은 저장하지 않습니다.
  - `.env.supabase`, `.env.deploy` 는 비밀값이 없는 모드 표시 파일입니다. 키는 `.env.local` 에만 넣습니다.

## 라이선스

코드는 개인 프로토타입으로 공개합니다. 폰트(Hahmlet)는 SIL Open Font License 를 따릅니다.
