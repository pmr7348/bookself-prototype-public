// 표지 SVG → webp(400×580) + 확인용 한 장 시트
import { chromium } from "file:///C:/Users/user/Downloads/book/node_modules/playwright/index.mjs";
import fs from "node:fs";
const SRC = "C:/Users/user/Downloads/book/design/assets/2d-claude/src/covers";
const OUT = "C:/Users/user/Downloads/book/public/mock/covers";
const SHEET = process.argv[2];
const ids = fs.readdirSync(SRC).filter(f => f.endsWith(".svg")).map(f => f.replace(".svg", "")).sort();
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 400, height: 580 }, deviceScaleFactor: 1 });
for (const id of ids) {
  await p.setContent(`<body style="margin:0">${fs.readFileSync(`${SRC}/${id}.svg`, "utf8")}</body>`);
  await p.locator("svg").screenshot({ path: `${OUT}/${id}.png` });
}
const cells = ids.map(id => `<div style="text-align:center;font:12px sans-serif"><img src="data:image/png;base64,${fs.readFileSync(`${OUT}/${id}.png`).toString("base64")}" style="width:150px;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.2)"><div>${id}</div></div>`).join("");
const s = await b.newPage({ viewport: { width: 1100, height: 720 } });
await s.setContent(`<body style="margin:16px;display:grid;grid-template-columns:repeat(6,1fr);gap:16px;background:#f2f2f2">${cells}</body>`);
await s.screenshot({ path: SHEET, fullPage: true });
await b.close();
console.log(ids.length, "rendered");
