// 가짜 도서 표지 SVG 생성 — Bookself 목 데이터용 (클로드 2D)
import fs from "node:fs";
const OUT = "C:/Users/user/Downloads/book/design/assets/2d-claude/src/covers";
const SERIF = "'Noto Serif KR','Nanum Myeongjo','Batang','AppleMyungjo',serif";
const SANS = "'Pretendard','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
const W = 400, H = 580;

const wrap = (id, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${defs}<linearGradient id="bind" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
${body}
<rect x="0" y="0" width="16" height="${H}" fill="url(#bind)"/>
<rect x="16" y="0" width="1.5" height="${H}" fill="#fff" fill-opacity=".12"/>
</svg>`;
const t = (x, y, s, txt, o = {}) =>
  `<text x="${x}" y="${y}" font-family="${o.serif ? SERIF : SANS}" font-size="${s}" font-weight="${o.w || 400}" fill="${o.c || "#111"}"${o.a ? ` text-anchor="${o.a}"` : ""}${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.op ? ` fill-opacity="${o.op}"` : ""}>${txt}</text>`;

// 결정적 의사난수
let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

const covers = {
  "night-library": wrap("night-library", `
<rect width="${W}" height="${H}" fill="url(#ng)"/>
<circle cx="282" cy="170" r="86" fill="#E8C26A" fill-opacity=".14"/>
<circle cx="282" cy="170" r="62" fill="#E8C26A"/>
<circle cx="262" cy="152" r="62" fill="#1B2340" fill-opacity=".0"/>
<g>${(() => { const spines = [[18, 92, "#2A3462"], [26, 110, "#34306A"], [14, 84, "#283A5E"], [22, 118, "#2E3866"], [30, 96, "#3A2F5A"], [16, 104, "#26305A"], [24, 88, "#30406E"], [20, 114, "#2C2A58"]]; let x = 44, out = ""; for (const [w, h, c] of spines) { out += `<rect x="${x}" y="${520 - h}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x}" y="${520 - h + 14}" width="${w}" height="3" fill="#E8C26A" fill-opacity=".35"/><rect x="${x}" y="${520 - 22}" width="${w}" height="2" fill="#E8C26A" fill-opacity=".2"/>`; x += w + 3; } out += `<g transform="rotate(-14 ${x + 2} 520)"><rect x="${x + 2}" y="430" width="20" height="90" rx="2" fill="#3A3570"/><rect x="${x + 2}" y="444" width="20" height="3" fill="#E8C26A" fill-opacity=".35"/></g>`; return out; })()}</g>
<rect x="28" y="520" width="344" height="7" rx="3" fill="#2E3866"/>
${t(40, 352, 50, "밤의 도서관", { serif: 1, w: 700, c: "#F3E6C4" })}
${t(42, 392, 16, "서윤하 장편소설", { c: "#B9B4A0" })}
${t(42, 556, 12, "달빛문고", { c: "#8F8A78", ls: 2 })}`,
    `<linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2850"/><stop offset="1" stop-color="#121830"/></linearGradient>`),

  "slow-walk": wrap("slow-walk", `
<rect width="${W}" height="${H}" fill="#FAFAF6"/>
<path d="M210 560 C 150 500, 300 460, 230 400 S 120 320, 200 260 S 300 200, 250 150" fill="none" stroke="#2E5E4E" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>
<circle cx="250" cy="150" r="7" fill="#2E5E4E"/>
${t(40, 88, 36, "느리게 걷는 법", { w: 700, c: "#1F2A26" })}
${t(41, 118, 13, "하루 삼십 분, 나를 회복하는 산책의 기술", { c: "#6B756F" })}
${t(41, 548, 14, "한도윤 지음", { c: "#1F2A26" })}
${t(360, 548, 11, "초록길", { c: "#2E5E4E", a: "end", ls: 2 })}`),

  "sea-kitchen": wrap("sea-kitchen", `
<rect width="${W}" height="${H}" fill="#F6DCBE"/>
<circle cx="200" cy="350" r="56" fill="#F08A4B"/>
<rect y="350" width="${W}" height="230" fill="#3E7FA6"/>
<g stroke="#9CC4DA" stroke-width="3" stroke-linecap="round" stroke-opacity=".7"><path d="M60 392h60M210 410h90M110 440h50M250 470h70M80 500h40"/></g>
<rect x="44" y="196" width="312" height="2" fill="#3A2A20" fill-opacity=".25"/>
${t(44, 104, 42, "바다가 보이는", { serif: 1, w: 700, c: "#3A2A20" })}
${t(44, 156, 42, "부엌", { serif: 1, w: 700, c: "#3A2A20" })}
${t(44, 232, 15, "이수아 에세이", { c: "#6B4F3C" })}
${t(356, 556, 12, "파도출판", { c: "#E3F0F7", a: "end", ls: 2 })}`),

  "tiny-habits": wrap("tiny-habits", `
<rect width="${W}" height="${H}" fill="#FFD43B"/>
${t(34, 150, 84, "작은", { w: 900, c: "#111", ls: -3 })}
${t(34, 240, 84, "습관의", { w: 900, c: "#111", ls: -3 })}
${t(34, 330, 84, "과학", { w: 900, c: "#111", ls: -3 })}
<g fill="#111">${Array.from({ length: 25 }, (_, i) => `<circle cx="${262 + (i % 5) * 20}" cy="${372 + Math.floor(i / 5) * 20}" r="${i === 24 ? 7 : 3}"/>`).join("")}</g>
<rect x="0" y="500" width="${W}" height="80" fill="#111"/>
${t(34, 548, 18, "정민재 지음", { w: 700, c: "#FFD43B" })}
${t(366, 548, 12, "1% 매일 나아지는 법", { c: "#FFFFFF", a: "end" })}`),

  "summer-end": wrap("summer-end", `
<rect width="${W}" height="${H}" fill="url(#sg)"/>
<g fill="#fff" fill-opacity=".55"><ellipse cx="110" cy="150" rx="80" ry="22"/><ellipse cx="150" cy="135" rx="50" ry="24"/><ellipse cx="300" cy="230" rx="70" ry="18"/><ellipse cx="270" cy="218" rx="40" ry="20"/></g>
<rect y="400" width="${W}" height="2" fill="#fff" fill-opacity=".6"/>
${t(200, 470, 38, "여름의 끝에서", { serif: 1, w: 700, c: "#3E3150", a: "middle" })}
${t(200, 506, 15, "윤채원 소설", { c: "#5A4E6A", a: "middle" })}`,
    `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE2E4"/><stop offset=".55" stop-color="#FAD2B8"/><stop offset="1" stop-color="#A9CBEA"/></linearGradient>`),

  "forest-sentences": wrap("forest-sentences", `
<rect width="${W}" height="${H}" fill="#2F5D4A"/>
<g>${Array.from({ length: 48 }, (_, i) => { const x = 20 + (i % 6) * 66 + (Math.floor(i / 6) % 2) * 33, y = 20 + Math.floor(i / 6) * 72; return `<path d="M${x} ${y + 28} C ${x} ${y + 8}, ${x + 20} ${y}, ${x + 30} ${y} C ${x + 30} ${y + 20}, ${x + 14} ${y + 30}, ${x} ${y + 28} Z" fill="${i % 3 ? "#3E7560" : "#4F8A70"}"/>`; }).join("")}</g>
<rect x="60" y="190" width="280" height="200" fill="#F6F1E6"/>
<rect x="70" y="200" width="260" height="180" fill="none" stroke="#2F5D4A" stroke-width="1"/>
${t(200, 285, 36, "숲의 문장들", { serif: 1, w: 700, c: "#20402F", a: "middle" })}
${t(200, 330, 14, "김하람 산문집", { c: "#4A6457", a: "middle" })}`),

  "mind-map": wrap("mind-map", `
<rect width="${W}" height="${H}" fill="#D64545"/>
<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2">${Array.from({ length: 7 }, (_, i) => { const r = 30 + i * 26; return `<path d="M ${230 - r} 210 C ${230 - r} ${150 - r * .6}, ${230 + r * .8} ${140 - r * .7}, ${230 + r} 200 S ${210 + r * .4} ${260 + r * .8}, ${230 - r} 210 Z"/>`; }).join("")}</g>
<circle cx="234" cy="196" r="6" fill="#fff"/>
${t(36, 470, 46, "마음의 지도", { w: 800, c: "#FFFFFF", ls: -1 })}
${t(38, 506, 15, "최은서 지음", { c: "#FFE3E3" })}`),

  "quiet-time": wrap("quiet-time", `
<rect width="${W}" height="${H}" fill="#EFE7DA"/>
<rect x="26" y="26" width="348" height="528" fill="none" stroke="#8C7A62" stroke-width="1"/>
<rect x="32" y="32" width="336" height="516" fill="none" stroke="#8C7A62" stroke-width=".5"/>
${t(200, 200, 34, "고요한 시간에", { serif: 1, w: 700, c: "#3B3226", a: "middle" })}
${t(200, 248, 34, "대하여", { serif: 1, w: 700, c: "#3B3226", a: "middle" })}
<path d="M170 282h60" stroke="#8C7A62"/><circle cx="200" cy="282" r="3" fill="#8C7A62"/>
${t(200, 318, 13, "바쁜 하루 속에서 나를 지키는 마흔 가지 방법", { c: "#6E604C", a: "middle" })}
${t(200, 500, 15, "오세린", { serif: 1, c: "#3B3226", a: "middle", ls: 4 })}`),

  "old-star": wrap("old-star", `
<rect width="${W}" height="${H}" fill="url(#st)"/>
<g fill="#fff">${Array.from({ length: 60 }, () => `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * 360).toFixed(1)}" r="${(rnd() * 1.6 + .4).toFixed(2)}" fill-opacity="${(rnd() * .6 + .3).toFixed(2)}"/>`).join("")}</g>
<path d="M200 120 C 206 168, 216 178, 262 184 C 216 190, 206 200, 200 248 C 194 200, 184 190, 138 184 C 184 178, 194 168, 200 120 Z" fill="#F5D97A"/>
${t(200, 420, 36, "오래된 별의 노래", { serif: 1, w: 700, c: "#F1E9FF", a: "middle" })}
${t(200, 458, 15, "노유진 시집", { c: "#C9BDE8", a: "middle" })}`,
    `<radialGradient id="st" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#3A2A6B"/><stop offset="1" stop-color="#140D2E"/></radialGradient>`),

  "money-flow": wrap("money-flow", `
<rect width="${W}" height="${H}" fill="#0F4C5C"/>
<g stroke="#FFFFFF" stroke-opacity=".08">${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${240 + i * 40}H${W}"/>`).join("")}</g>
<path d="M0 520 L60 480 L120 500 L180 420 L240 440 L300 340 L360 300 L400 250 L400 580 L0 580 Z" fill="#7FE0C8" fill-opacity=".18"/>
<path d="M0 520 L60 480 L120 500 L180 420 L240 440 L300 340 L360 300 L400 250" fill="none" stroke="#7FE0C8" stroke-width="6" stroke-linejoin="round"/>
${t(36, 100, 42, "돈의 흐름을", { w: 800, c: "#FFFFFF", ls: -1 })}
${t(36, 152, 42, "읽는 법", { w: 800, c: "#FFFFFF", ls: -1 })}
${t(38, 190, 15, "강태오 지음", { c: "#A9D6CF" })}`),

  "space-child": wrap("space-child", `
<rect width="${W}" height="${H}" fill="#FFF4E0"/>
<circle cx="210" cy="300" r="96" fill="#F28C38"/>
<path d="M160 270 a60 60 0 0 1 90 -30" stroke="#FFB57A" stroke-width="10" fill="none" stroke-linecap="round"/>
<ellipse cx="210" cy="306" rx="160" ry="34" fill="none" stroke="#2E5E4E" stroke-width="8" transform="rotate(-14 210 306)"/>
<g fill="#F5B83D"><path d="M70 150l5 12 12 5-12 5-5 12-5-12-12-5 12-5z"/><path d="M330 120l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><circle cx="96" cy="430" r="4"/><circle cx="330" cy="440" r="3"/></g>
${t(40, 90, 34, "우주를 여행하는", { w: 800, c: "#2B2B2B" })}
${t(40, 134, 34, "아이", { w: 800, c: "#2B2B2B" })}
${t(40, 540, 14, "문소희 글·그림", { c: "#5A4A38" })}`),

  "thought-garden": wrap("thought-garden", `
<rect width="${W}" height="${H}" fill="#F4F1EA"/>
<g stroke="#2E5E4E" stroke-width="3" stroke-linecap="round"><path d="M110 520V360M200 520V300M290 520V380"/><path d="M200 420c-20-10-30-24-30-40M110 450c14-8 22-20 22-34"/></g>
<g><circle cx="110" cy="340" r="30" fill="#E5484D"/><circle cx="110" cy="340" r="10" fill="#F5B83D"/>
<circle cx="200" cy="270" r="40" fill="#F5B83D"/><circle cx="200" cy="270" r="14" fill="#E5484D"/>
<circle cx="290" cy="360" r="26" fill="#2E5E4E"/><circle cx="290" cy="360" r="9" fill="#F4F1EA"/></g>
<rect x="60" y="520" width="280" height="4" rx="2" fill="#2E5E4E" fill-opacity=".3"/>
${t(200, 110, 42, "생각의 정원", { serif: 1, w: 700, c: "#222", a: "middle" })}
${t(200, 146, 14, "배준서 지음", { c: "#555", a: "middle" })}`),
};

for (const [id, svg] of Object.entries(covers)) fs.writeFileSync(`${OUT}/${id}.svg`, svg);
console.log(Object.keys(covers).length, "covers");
