// Bookself 2D 아이콘 — 평가 3종(컬러 2톤) · 내비 5종(선/채움)
import fs from "node:fs";
const SRC = "C:/Users/user/Downloads/book/design/assets/2d-claude/src/icons";
const OUT = "C:/Users/user/Downloads/book/public/assets/2d-claude/icons";
fs.mkdirSync(SRC, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });

const svg = (body, vb = 24) => `<svg xmlns="http://www.w3.org/2000/svg" width="${vb}" height="${vb}" viewBox="0 0 ${vb} ${vb}" fill="none">${body}</svg>\n`;
const INK = "#5B3A1E";
const face = (inner) => svg(`
<circle cx="12" cy="12" r="10.5" fill="#FFD55A"/>
<path d="M21.2 9.6A10.5 10.5 0 0 1 4.6 19.4 10.5 10.5 0 0 0 21.2 9.6Z" fill="#F2B33D"/>
<ellipse cx="8" cy="6.6" rx="2.6" ry="1.5" transform="rotate(-28 8 6.6)" fill="#FFF3C4"/>
${inner}`);

const icons = {
  // 평가 — 좋아요: 눈웃음 + 웃는 입 + 볼터치
  "rating-good": face(`
<path d="M6.6 10.4c.5-1.2 2.2-1.2 2.7 0M14.7 10.4c.5-1.2 2.2-1.2 2.7 0" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M7.4 13.2h9.2c-.4 2.6-2.3 4.3-4.6 4.3s-4.2-1.7-4.6-4.3Z" fill="${INK}"/>
<path d="M9.6 16.4c.7-.6 1.5-.9 2.4-.9s1.7.3 2.4.9c-.7.7-1.5 1.1-2.4 1.1s-1.7-.4-2.4-1.1Z" fill="#FF8A7A"/>
<ellipse cx="5.6" cy="13.4" rx="1.5" ry="1" fill="#FF9C8A" fill-opacity=".55"/><ellipse cx="18.4" cy="13.4" rx="1.5" ry="1" fill="#FF9C8A" fill-opacity=".55"/>`),
  // 평가 — 어려워요: 갸웃한 눈썹 + 물결 입 + 땀방울
  "rating-difficult": face(`
<path d="M6.3 9.1 9.3 7.9M17.7 9.1 14.7 7.9" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="8.3" cy="11" r="1.2" fill="${INK}"/><circle cx="15.7" cy="11" r="1.2" fill="${INK}"/>
<path d="M7.8 15.6c.7-.8 1.4-.8 2.1 0s1.4.8 2.1 0 1.4-.8 2.1 0 1.4.8 2.1 0" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M19.4 3.2c1.1 1.5 1.7 2.6 1.7 3.4a1.7 1.7 0 0 1-3.4 0c0-.8.6-1.9 1.7-3.4Z" fill="#7CC4F0"/><path d="M18.6 6.4c.1.4.4.7.8.8" stroke="#E3F4FD" stroke-width=".8" stroke-linecap="round"/>`),
  // 평가 — 싫어요: 처진 눈썹 + 내려간 입
  "rating-bad": face(`
<path d="M6.2 10.4h4.2M13.6 10.4h4.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M7.1 10.6a1.4 1.4 0 0 0 2.4 0M14.5 10.6a1.4 1.4 0 0 0 2.4 0" fill="${INK}"/>
<path d="M8.6 17.2c.9-1.1 2.1-1.6 3.4-1.6s2.5.5 3.4 1.6" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`),

  // 내비 — 선(기본) / 채움(선택). 24 격자 · 선 1.8 · 둥근 끝
  "nav-books": svg(`<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="9.5" y="6.5" width="4.5" height="13.5" rx="1.2"/><path d="m15.6 7.6 3.9-1 2.4 12.5-3.9 1z"/><path d="M3.5 8h4.5M9.5 10h4.5"/></g>`),
  "nav-books-fill": svg(`<rect x="3" y="3.5" width="5.4" height="17" rx="1.4" fill="currentColor"/><rect x="9.3" y="6" width="5.4" height="14.5" rx="1.4" fill="currentColor"/><path d="m15.4 7.3 4.5-1.2 2.7 13.6-4.5 1.2z" fill="currentColor"/><path d="M3 7.8h5.4M9.3 9.8h5.4" stroke="#fff" stroke-width="1.4"/>`),
  "nav-search": svg(`<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></g>`),
  "nav-search-fill": svg(`<circle cx="10.8" cy="10.8" r="7.4" fill="currentColor"/><path d="m16 16 4.6 4.6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M8 8.6a3.6 3.6 0 0 1 3.2-1.9" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`),
  "nav-scan": svg(`<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16"/><path d="M7.5 8v8M10.2 8v8M12.6 8v8M15 8v8M16.8 8v8" stroke-width="1.5"/></g>`),
  "nav-history": svg(`<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 9.6h17M8 3.2v3.4M16 3.2v3.4"/><path d="M8 13.4h2.4M13.6 13.4H16M8 16.8h2.4"/></g>`),
  "nav-history-fill": svg(`<rect x="3" y="4.6" width="18" height="16.4" rx="3" fill="currentColor"/><path d="M8 2.8v3.6M16 2.8v3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M3 9.6h18" stroke="#fff" stroke-width="1.4"/><path d="M8 13.4h2.4M13.6 13.4H16M8 16.8h2.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`),
  "nav-my": svg(`<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.2" r="4.2"/><path d="M4.4 20.2c.9-3.7 4-5.9 7.6-5.9s6.7 2.2 7.6 5.9"/></g>`),
  "nav-my-fill": svg(`<circle cx="12" cy="8" r="4.8" fill="currentColor"/><path d="M3.8 20.6c.8-4.2 4.2-6.8 8.2-6.8s7.4 2.6 8.2 6.8a.8.8 0 0 1-.8.9H4.6a.8.8 0 0 1-.8-.9Z" fill="currentColor"/>`),
};
for (const [id, s] of Object.entries(icons)) { fs.writeFileSync(`${SRC}/${id}.svg`, s); fs.writeFileSync(`${OUT}/${id}.svg`, s); }
console.log(Object.keys(icons).length, "icons");
