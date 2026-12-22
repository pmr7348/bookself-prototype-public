// Cloud Vision 한글 인식 테스트 (문장 수집 2-2b 사전 테스트)
//
// 실행 (저장소 루트에서):
//   node design/06-qa/2026-12-15-ocr-cloud-vision/scripts/ocr-test.mjs --ping   연결 확인 (만든 샘플 이미지 1장)
//   node design/06-qa/2026-12-15-ocr-cloud-vision/scripts/ocr-test.mjs          photos/ 의 사진 전부
//   node design/06-qa/2026-12-15-ocr-cloud-vision/scripts/ocr-test.mjs a.jpg    특정 사진만
//
// 키: .env.local 의 GOOGLE_VISION_API_KEY — 값은 출력하지 않는다.
// 정답: truth/{사진 이름}.txt 가 있으면 글자 정확도(공백 제외)를 낸다.

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT_QA = join(HERE, '..');
const REPO = join(ROOT_QA, '..', '..', '..');
const PHOTOS = join(ROOT_QA, 'photos');
const TRUTH = join(ROOT_QA, 'truth');
const RESULTS = join(ROOT_QA, 'results');
const OK_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const SHRINK_OVER = 4 * 1024 * 1024; // 4MB 넘으면 줄여서 보냄
const MAX_SIDE = 3000;

function loadKey() {
  const p = join(REPO, '.env.local');
  if (!existsSync(p)) fail('.env.local 파일이 없어요.');
  const line = readFileSync(p, 'utf8').split(/\r?\n/).find((l) => l.startsWith('GOOGLE_VISION_API_KEY='));
  const key = line?.slice('GOOGLE_VISION_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
  if (!key) fail('.env.local 에 GOOGLE_VISION_API_KEY 값이 없어요.');
  return key;
}

function fail(msg) {
  console.error(`[중단] ${msg}`);
  process.exit(1);
}

async function annotate(key, buf) {
  const body = {
    requests: [{
      image: { content: buf.toString('base64') },
      features: [{ type: 'DOCUMENT_TEXT_DETECTION' }],
      imageContext: { languageHints: ['ko'] },
    }],
  };
  const t0 = performance.now();
  const res = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const ms = Math.round(performance.now() - t0);
  const json = await res.json().catch(() => ({}));
  const err = json.error || json.responses?.[0]?.error;
  if (!res.ok || err) {
    throw new Error(`API 오류 ${res.status}: ${err?.message ?? '응답을 읽지 못함'}`);
  }
  const r = json.responses[0];
  const text = r.fullTextAnnotation?.text ?? '';
  const blocks = (r.fullTextAnnotation?.pages ?? []).flatMap((p) => p.blocks ?? []);
  const conf = blocks.length ? blocks.reduce((s, b) => s + (b.confidence ?? 0), 0) / blocks.length : null;
  return { text, ms, confidence: conf, blocks: blocks.length, raw: r };
}

// 공백 · 줄바꿈 제외 글자 단위 편집 거리
function cer(ocr, truth) {
  const a = [...ocr.replace(/\s+/g, '')];
  const b = [...truth.replace(/\s+/g, '')];
  if (!b.length) return null;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length] / b.length;
}

let browser;
async function page() {
  if (!browser) {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
  }
  return browser.newPage();
}

// 큰 사진은 브라우저 캔버스로 긴 변 3000px · JPEG 로 줄인다 (sharp 없이)
async function shrink(buf, ext) {
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const p = await page();
  const dataUrl = await p.evaluate(async ({ src, max }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s);
    c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.92);
  }, { src: `data:${mime};base64,${buf.toString('base64')}`, max: MAX_SIDE });
  await p.close();
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

const PING_TEXT = [
  '책을 읽는 동안 마음에 남은 문장을 사진으로 찍어 둡니다.',
  '나중에 다시 펼쳐 보면, 그날의 생각이 함께 떠오릅니다.',
  '2026년 12월 15일 · 123쪽 · Bookself 테스트',
];

async function makePingImage() {
  const p = await page();
  await p.setViewportSize({ width: 900, height: 360 });
  await p.setContent(`<body style="margin:0;background:#fbf8f1;font-family:'Malgun Gothic','Noto Serif KR',serif">
    <div style="padding:48px 56px;font-size:28px;line-height:1.8;color:#222">${PING_TEXT.map((t) => `<div>${t}</div>`).join('')}</div></body>`);
  const buf = await p.screenshot({ type: 'png' });
  await p.close();
  return buf;
}

async function ping(key) {
  console.log('연결 확인 — 만든 샘플 이미지 1장을 보냅니다 (책 사진 아님).');
  const buf = await makePingImage();
  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(join(RESULTS, '_ping.png'), buf);
  const r = await annotate(key, buf);
  const e = cer(r.text, PING_TEXT.join('\n'));
  console.log(`응답 ${r.ms}ms · 블록 ${r.blocks}개 · 신뢰도 ${r.confidence?.toFixed(3) ?? '-'}`);
  console.log(`글자 정확도(공백 제외): ${((1 - e) * 100).toFixed(1)}%`);
  console.log('--- 인식 결과 ---');
  console.log(r.text.trim());
}

async function run(key, only) {
  if (!existsSync(PHOTOS)) fail(`사진 폴더가 없어요: ${PHOTOS}`);
  const all = readdirSync(PHOTOS).filter((f) => !f.startsWith('.'));
  const skipped = all.filter((f) => !OK_EXT.has(extname(f).toLowerCase()));
  const files = all.filter((f) => OK_EXT.has(extname(f).toLowerCase()) && (!only.length || only.includes(f)));
  if (skipped.length) console.log(`[건너뜀] 지원하지 않는 형식(HEIC 등은 JPEG 로 바꿔 주세요): ${skipped.join(', ')}`);
  if (!files.length) fail('보낼 사진이 없어요 (jpg · png · webp).');
  mkdirSync(RESULTS, { recursive: true });

  const rows = [];
  for (const f of files) {
    const ext = extname(f).toLowerCase();
    const name = basename(f, extname(f));
    let buf = readFileSync(join(PHOTOS, f));
    const origKB = Math.round(statSync(join(PHOTOS, f)).size / 1024);
    let shrunk = false;
    if (buf.length > SHRINK_OVER) { buf = await shrink(buf, ext); shrunk = true; }
    try {
      const r = await annotate(key, buf);
      writeFileSync(join(RESULTS, `${name}.txt`), r.text);
      writeFileSync(join(RESULTS, `${name}.json`), JSON.stringify(r.raw.fullTextAnnotation ?? {}, null, 1));
      const truthPath = join(TRUTH, `${name}.txt`);
      const e = existsSync(truthPath) ? cer(r.text, readFileSync(truthPath, 'utf8')) : null;
      rows.push({ file: f, ms: r.ms, origKB, sentKB: Math.round(buf.length / 1024), shrunk, blocks: r.blocks,
        confidence: r.confidence, chars: r.text.replace(/\s+/g, '').length, accuracy: e == null ? null : 1 - e });
      console.log(`✓ ${f} — ${r.ms}ms · ${rows.at(-1).chars}자${e == null ? ' · 정답 없음' : ` · 정확도 ${((1 - e) * 100).toFixed(1)}%`}`);
    } catch (err) {
      rows.push({ file: f, error: err.message });
      console.log(`✗ ${f} — ${err.message}`);
    }
  }
  writeFileSync(join(RESULTS, 'summary.json'), JSON.stringify({ ranAt: new Date().toISOString(), rows }, null, 2));
  const scored = rows.filter((r) => r.accuracy != null);
  if (scored.length) {
    const avg = scored.reduce((s, r) => s + r.accuracy, 0) / scored.length;
    console.log(`\n정답 있는 ${scored.length}장 평균 글자 정확도: ${(avg * 100).toFixed(1)}%`);
  }
  console.log(`결과: ${RESULTS}`);
}

const args = process.argv.slice(2);
const key = loadKey();
try {
  if (args.includes('--ping')) await ping(key);
  else await run(key, args.filter((a) => !a.startsWith('--')));
} catch (err) {
  console.error(`[실패] ${err.message}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
}
