// 실행: 프로젝트 루트에서 node design/01-research/build-by-feature.mjs — 새 수집 뒤 다시 실행 (번호 → 폴더 표는 아래 groups).
// raw/ 원본은 그대로 두고, design/01-research/by-feature/ 에 기능별 폴더로 복사본을 만든다.
import { readdirSync, mkdirSync, copyFileSync, writeFileSync, rmSync, existsSync, readFileSync } from "node:fs";
const RAW = "design/01-research/raw", OUT = "design/01-research/by-feature";
const r = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const groups = [
  ["01-서재-책목록", "내 서재 · 책 목록 · 홈 · 칩 줄 · 표지 중심 서재", [6, 9, 20, 21, 22, 28, 29, 30, 51, 52]],
  ["02-검색", "제목 검색 · 자동완성 · 검색 결과 · 탭", [7, 8, 10, 11, 12, 13, 14]],
  ["03-등록-스캔", "바코드 스캔 · 일괄 선택 목록", [15, 18, 19]],
  ["04-책관리-평가", "책 상세 · 책 관리 창 · 리뷰 · 평가 · 바텀시트", [1, 31, 32, 33, 34, 35, 49, 50]],
  ["05-히스토리-통계", "날짜별 기록 · 스탬프 달력 · 숫자 요약 · 통계 · 위젯", [4, 5, 16, 17, 36, 37, 40, 41, 44, 48]],
  ["06-메모-쓰기-목록", "메모 쓰기 · 한 책 메모 목록 · 정렬 · 글자 수 · 임시 저장 · 메모 디자인(V1~V7)", [2, 3, ...r(53, 76), ...r(81, 92)]],
  ["07-메모많을때-기록피드", "메모가 많이 쌓였을 때: 날짜/월 구간 머리 · 날짜 열 · 같은 대상 묶기 · 접기 · 필터 · 검색 · 빈 상태 (4차 · 5차 수집)", [...r(77, 80), ...r(93, 118)]],
  ["08-내비-마이", "하단 탭 · 가운데 원형 버튼 · 마이페이지", [23, 24, 25, 26, 27]],
  ["09-공통UI-빈화면-탭-숫자", "빈 화면 · 세그먼트 탭 · 숫자 위계 · 차트", [38, 39, 42, 43, 45, 46, 47]],
];
const files = readdirSync(RAW).filter((f) => /^\d{3}-.*\.(png|jpe?g|webp)$/i.test(f));
const byNum = new Map(files.map((f) => [parseInt(f.slice(0, 3), 10), f]));
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });
const used = new Set();
const readme = ["# 기능별 레퍼런스 (보기용 복사본)", "", "- **원본은 `../raw/`** 입니다. 게이트(check-research)와 분석 문서는 `raw/` 파일 이름으로 근거를 찾으므로 원본은 옮기지 않습니다.", "- 이 폴더는 사람이 기능별로 찾아보기 쉽게 만든 **복사본**입니다. 새로 수집하면 코디네이터가 다시 만듭니다(지우고 새로 복사).", "- 파일 이름은 원본과 같습니다(번호-앱-화면). 각 장의 관찰 · 고른 이유는 `../raw/README.md` · `../analysis.md` 에 있습니다.", "", "| 폴더 | 무엇의 근거 | 장수 |", "|---|---|---|"];
for (const [dir, desc, nums] of groups) {
  mkdirSync(`${OUT}/${dir}`);
  let n = 0;
  for (const k of nums) { const f = byNum.get(k); if (!f) continue; copyFileSync(`${RAW}/${f}`, `${OUT}/${dir}/${f}`); used.add(f); n++; }
  readme.push(`| \`${dir}/\` | ${desc} | ${n} |`);
}
const left = files.filter((f) => !used.has(f));
if (left.length) { mkdirSync(`${OUT}/99-미분류`); for (const f of left) copyFileSync(`${RAW}/${f}`, `${OUT}/99-미분류/${f}`); readme.push(`| \`99-미분류/\` | 아직 기능을 정하지 않은 장 | ${left.length} |`); }
readme.push("", `원본 ${files.length}장 · 분류 ${used.size}장${left.length ? ` · 미분류 ${left.length}장` : ""} · 만든 날 2026-11-29`);
writeFileSync(`${OUT}/README.md`, readme.join("\n") + "\n");
console.log(readme.slice(6).join("\n"));
