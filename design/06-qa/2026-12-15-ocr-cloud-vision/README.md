# Cloud Vision 한글 인식 테스트 — 문장 수집(2-2b) 사전 테스트

> 목적: 책 본문 사진의 한글을 구글 Cloud Vision 이 얼마나 정확히 읽는지 보고, 그대로 연동할지 · CLOVA 비교가 필요한지 정한다 (사용자 결정 2026-11-30).
> 「준비 중」 표시 6주 기한 ≈ 2027-01-08.

## 폴더

```
2026-12-15-ocr-cloud-vision/
├── README.md        ← 이 파일
├── report.md        ← 결과 보고 (테스트 뒤 작성)
├── scripts/ocr-test.mjs
├── photos/          ← 책 사진 (git 제외 — 책 본문 저작물)
├── truth/           ← 사진별 정답 문장 {사진 이름}.txt (git 제외)
└── results/         ← 인식 결과 · summary.json (git 제외)
```

## 사진 이름 규칙

`{조건}-{번호}.jpg` — 조건: `normal` 일반 · `small` 작은 글씨 · `tilt` 기울어짐 · 휨 · `marker` 형광펜 · 밑줄 · `dark` 어두움 · 그림자 · `vertical` 세로쓰기 · `mixed` 한글 · 영어 · 숫자 섞임.
아이폰 HEIC 는 읽지 못한다 — JPEG 로 보내거나 「설정 → 카메라 → 포맷 → 높은 호환성」.

## 실행 (저장소 루트에서)

```
node design/06-qa/2026-12-15-ocr-cloud-vision/scripts/ocr-test.mjs --ping   # 연결 확인 (만든 샘플 이미지 · 책 사진 아님)
node design/06-qa/2026-12-15-ocr-cloud-vision/scripts/ocr-test.mjs          # photos/ 전부
```

- 키: `.env.local` 의 `GOOGLE_VISION_API_KEY` (값은 출력 · 커밋하지 않음).
- 모드: `DOCUMENT_TEXT_DETECTION` · 한국어 힌트. 4MB 넘는 사진은 긴 변 3000px JPEG 로 줄여 보낸다.
- 정확도: 공백 · 줄바꿈을 뺀 글자 단위 편집 거리 → `1 − 오류 수 ÷ 정답 글자 수`.
- 비용: 매달 1,000장 무료 — 이 테스트는 그 안.
