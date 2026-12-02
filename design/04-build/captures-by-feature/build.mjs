// 캡처를 기능별 폴더로 나눠 보기용으로 만든다 (원본 design/04-build/captures/ 는 그대로).
// 실행: node design/04-build/captures-by-feature/build.mjs   (캡처를 새로 찍은 뒤마다 다시 실행)
// 같은 디스크면 하드 링크(용량 0 추가), 안 되면 복사. PNG 는 .gitignore 로 커밋하지 않는다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "../captures");

// 위에서부터 처음 맞는 규칙으로 간다 (screen--state--overlay@size.png)
const RULES = [
  ["08-메모-모아보기-찾기", (s, st) => s === "history" && /^(memos|memo-search)/.test(st)],
  ["06-메모-쓰기", (s, st, ov) => s === "memo-edit" || (s === "books" && /^(panel-memo|memo-first-saved)/.test(ov))],
  ["07-메모-목록", (s) => s === "memo-list"],
  ["02-책관리-창", (s, st, ov) => s === "books" && /^(book-manage|return|wish|delete|unread|moved|panel)/.test(ov)],
  ["01-책목록", (s) => s === "books"],
  ["03-검색", (s) => s === "search"],
  ["04-등록-스캔", (s) => s === "register"],
  ["05-히스토리-등록기록", (s) => s === "history"],
  ["09-로그인-온보딩", (s) => s === "login" || s === "onboarding"],
  ["10-마이-설정-기타", () => true],
];

const files = fs.readdirSync(src).filter((f) => f.endsWith(".png"));
for (const [dir] of RULES) fs.rmSync(path.join(here, dir), { recursive: true, force: true });
const count = {};
let linked = 0, copied = 0;
for (const f of files) {
  const [screen = "", state = "", overlay = ""] = f.replace(/@.*$/, "").split("--");
  const [dir] = RULES.find(([, test]) => test(screen, state, overlay));
  const out = path.join(here, dir);
  fs.mkdirSync(out, { recursive: true });
  try { fs.linkSync(path.join(src, f), path.join(out, f)); linked++; }
  catch { fs.copyFileSync(path.join(src, f), path.join(out, f)); copied++; }
  count[dir] = (count[dir] || 0) + 1;
}
const rows = RULES.map(([d]) => `| \`${d}/\` | ${count[d] || 0} |`).join("\n");
fs.writeFileSync(path.join(here, "README.md"), `# 기능별 캡처 (보기용)

- **원본은 \`../captures/\`** — 캡처 스크립트 · 게이트(check-coverage · check-review) · 승인 해시가 원본 이름과 위치를 쓰므로 원본은 옮기지 않는다.
- 이 폴더는 사람이 기능별로 찾기 쉽게 나눈 **보기용 링크(하드 링크 · 안 되면 복사)** 다. 이미지는 커밋하지 않는다(.gitignore).
- 캡처를 새로 찍으면 다시 만든다: \`node design/04-build/captures-by-feature/build.mjs\`
- 파일 이름 = \`화면--상태--겹침@크기.png\` (크기: mobile 375 · mobile-min 360 · tablet 768 · tablet-landscape 1024).

| 폴더 | 장수 |
|---|---|
${rows}

마지막 생성: ${new Date().toISOString()} · 원본 ${files.length}장
`);
console.log(`captures ${files.length} → linked ${linked} · copied ${copied}`);
console.log(count);
