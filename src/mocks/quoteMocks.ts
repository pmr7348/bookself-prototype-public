import { delay, http, HttpResponse } from "msw";
import type { QuoteLine, QuoteOcrResponse } from "../lib/types";
import { db } from "./data/db";

// 문장 사진 읽기 모의 응답 — 실제 호출 없음 · 지어낸 글(저작물을 옮기지 않았다)
// 서버(quote-ocr)가 돌려주는 항목은 줄이 아니라 문단 단위다 — 긴 문단 · 문장 하나뿐인 문단 · 끝 부호 없이 끝난 문단 · 쪽 머리말 항목을 섞어 둔다 (design-rules 0-16)

const L = (i: number, n: number, text: string, top0 = 0.07): QuoteLine => ({ id: `ln-${i}`, text, top: top0 + i * (0.86 / n), height: Math.min(0.86 / n - 0.012, 0.2) });

/** 긴 문단 — 문장 여섯 · 약 350자 · 따옴표 대화 한 문장 포함 */
export const PARA_LONG = [
  "새벽 시장은 아직 반쯤 졸고 있었다.",
  "노인은 말없이 귤 상자를 하나씩 포개어 옮겼고, 아이는 그 뒤를 따라 걸으며 발끝으로 바닥의 물기를 피하고 또 피했다.",
  "“오늘은 비가 올까요, 할아버지?” 아이가 낮은 목소리로 물었다.",
  "노인은 대답하지 않고 하늘 한쪽을 오래 올려다보았고, 아이는 그 눈길을 따라 고개를 들었다.",
  "구름은 느리게 흘렀고, 가로등은 하나씩 꺼졌으며, 골목 끝 빵집에서는 첫 반죽이 부풀어 오르기 시작했고, 젖은 길 위로는 오래된 라디오 소리가 낮게 깔렸다.",
  "시장 끝에서 트럭이 시동을 걸자 잠들어 있던 소리들이 한꺼번에 깨어났고, 상인들은 약속이라도 한 듯 같은 순간에 셔터를 올렸다.",
].join(" ");
/** 문장 하나뿐인 문단 */
export const PARA_ONE = "비는 새벽에 그쳤고 길은 아직 젖어 있었다.";
/** 문장 둘인 문단 — 끝 부호로 끝난다 */
export const PARA_TWO = "아이는 노인의 뒤를 따라 걸었다. 귤 상자는 생각보다 무거웠다.";
/** 문장 둘인 문단 — 끝 부호 없이 끝난다(문단 중간에서 끊긴 조각 · 마지막 문장에 「이어지는 글」) */
export const PARA_CUT = "아이는 노인의 뒤를 따라 걸었다. 귤 상자는 생각보다 무거웠고 아이의 팔은 몇 번이나 떨렸지만 노인은 한 번도 뒤를 돌아보지";
/** 쪽 머리말 · 쪽수 항목 */
const HEAD_FIRST = "38 가상의 책 제목";
const HEAD_LAST = "1부_ 마을의 아침 49";

/** 확신도를 가진 항목 — 서버(quote-ocr)가 주는 모양 (confidence 0~1 · 소수 둘째 자리) */
const C = (i: number, n: number, text: string, confidence: number, top0 = 0.05): QuoteLine => ({ ...L(i, n, text, top0), confidence });
const conf = (rows: Array<[string, number]>, top0 = 0.05): QuoteLine[] => rows.map(([text, c], i) => C(i, rows.length, text, c, top0));

/** 한 쪽 — 문장 하나뿐인 문단 · 끝 부호 없이 끝난 문단(이어지는 글) · 긴 문단(약 350자) — 첫 화면에 단일 행 · 묶음 · 이어지는 글 표시가 모두 보이고 긴 문단은 아래로 이어진다 (머리말 · 흐린 조각 없음) */
export const pageLines = (): QuoteLine[] => [PARA_ONE, PARA_CUT, PARA_LONG].map((text, i, all) => L(i, all.length, text));

/** 쪽 머리말이 있는 쪽 — 첫 항목 「쪽수 + 제목」 · 마지막 항목 「제목 + 쪽수」 */
export const headerPageLines = (): QuoteLine[] =>
  conf([
    [HEAD_FIRST, 0.97],
    [PARA_ONE, 0.96],
    [PARA_TWO, 0.95],
    [HEAD_LAST, 0.96],
  ]);

/**
 * 흐리게 읽힌 조각이 섞인 한 쪽 — 판정은 앱이 한다 (design-rules 0-15b):
 * 「$」 「AN」 「En Of」 「vas is se pa」 는 흐림 · 나머지는 본문 문단(머리말 없음).
 */
export const faintPageLines = (): QuoteLine[] =>
  conf([
    ["$", 0.41],
    [PARA_ONE, 0.96],
    ["AN", 0.52],
    [PARA_TWO, 0.95],
    ["En Of", 0.58],
    ["vas is se pa", 0.44],
  ]);

/** 쪽 머리말 + 흐린 조각 + 본문이 모두 있는 쪽 (groups-both) */
export const groupsBothLines = (): QuoteLine[] =>
  conf([
    [HEAD_FIRST, 0.97],
    [PARA_ONE, 0.96],
    ["AN", 0.52],
    [PARA_TWO, 0.95],
    ["vas is se pa", 0.44],
    ["49", 0.98],
  ]);

/** 읽힌 항목이 모두 흐린 사진 + 쪽 머리말 하나 — 본문 없음 (faint-only · 머리말 묶음 접힘 → 흐린 조각 묶음 펼침) */
export const faintOnlyLines = (): QuoteLine[] =>
  conf(
    [
      [HEAD_FIRST, 0.97],
      ["G", 0.88],
      ["거기는 별", 0.61],
      ["AN", 0.55],
      ["vas is se pa", 0.38],
      ["En Of", 0.47],
    ],
    0.12,
  );

/** 쪽 머리말만 읽힌 사진 — 본문 · 흐린 조각 없음 (header-only) */
export const headerOnlyLines = (): QuoteLine[] =>
  conf(
    [
      [HEAD_FIRST, 0.97],
      [HEAD_LAST, 0.96],
    ],
    0.08,
  );

/** 줄이 많은 두 쪽 — 본문 문단 여섯(스물두 줄 분량) + 쪽 머리말 · 쪽수 + 배경 글자(옆 책 표지 · 가격표) 섞임 */
const LONG_BODY = [
  "길을 잃었다고 느낄 때 사람들은 보통 더 빨리 걷는다.",
  "하지만 길을 잃은 사람에게 필요한 것은 속도가 아니라",
  "잠깐 멈춰 서서 지나온 길을 돌아보는 일이다.",
  "내가 어디서 왔는지 알면 어디로 갈지도 조금은",
  "보이기 시작한다. 지도에 없는 골목에서 만난 사람은",
  "나에게 길을 알려 주지 않았지만 대신 따뜻한 차 한 잔을",
  "건네며 쉬었다 가라고 말했다. 그 말이 이상하게",
  "오래 남았다. 서두르지 않아도 된다는 말을 우리는",
  "너무 오랫동안 듣지 못했던 것이다.",
  "다음 장에서 이야기는 바닷가 마을로 옮겨 간다.",
  "그곳에서 나는 이른 아침마다 방파제에 앉아 배가 들어오는",
  "모습을 지켜보았다. 어부들은 말이 없었고 그물을 손질하는",
  "손만 부지런히 움직였다. 말없이 일하는 사람들 곁에 있으면",
  "나도 모르게 숨이 느려진다. 책을 읽는 일도 그와 같아서",
  "소리 없이 한 줄씩 넘기다 보면 어느새 마음이 가라앉는다.",
  "저녁이면 마을 사람들이 평상에 모여 앉아 하루를 이야기했다.",
  "오늘 잡은 고기의 크기보다 오늘 본 하늘의 빛깔이",
  "더 오래 화제가 되는 곳이었다. 나는 그 평상 끝에 앉아",
  "아무 말 없이 듣기만 했지만 그것만으로도 충분히",
  "그 마을의 한 사람이 된 것 같은 기분이 들었다.",
  "돌아오는 길에 나는 처음으로 걸음을 세지 않았다.",
  "세지 않아도 길은 끝에 닿았고, 그 사실이 위로가 되었다.",
];
const LONG_GROUPS = [[0, 1, 2], [3, 4, 5, 6, 7, 8], [9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21]];
export const longLines = (): QuoteLine[] =>
  conf(
    [
      ["100 밤바다의 문장들", 0.97],
      ["※ 도서정가제 대상 · 2024년 개정판", 0.5],
      ...LONG_GROUPS.map((g): [string, number] => [g.map((i) => LONG_BODY[i]).join(" "), 0.95]),
      ["101 · 102", 0.96],
    ],
    0.04,
  );

/** 문장 칸에 이미 있는 글 */
export const EXISTING = "아무리 먼 길도 한 걸음부터 시작한다는 말은 너무 흔하다.";
/** 이어 붙이면 500자를 넘는 긴 글 */
export const EXISTING_LONG = [
  "오래 걸어서 도착한 곳에서는 지나온 길의 이야기를 아무도 묻지 않는다.",
  "그래도 나는 신발에 묻은 흙을 털며 이 길이 나를 어디까지 데려왔는지 천천히 헤아려 보았다.",
  "처음에는 빨리 닿는 것만이 중요하다고 믿었지만, 걸을수록 중요한 것은 걸음의 속도가 아니라 걸음마다 눈에 담은 풍경이었다.",
  "비 오는 날의 국숫집, 말없이 길을 알려 주던 노인, 해가 기울던 언덕의 빛깔 같은 것들이 오래 남았다.",
  "길 위에서 배운 것은 길 위에서만 쓸모가 있다고 생각했는데, 돌아와 책상 앞에 앉으니 그것들이 한 줄 한 줄 문장이 되어 나를 기다리고 있었다.",
  "그러니 서두르지 않아도 된다. 오늘 걸은 만큼의 이야기가 내일 쓸 문장이 된다.",
  "나는 그 말을 오래 잊지 않으려고 낡은 수첩의 마지막 장에 적어 두었다.",
  "언젠가 다시 길을 잃는 날이 오면 그 수첩을 펼쳐 처음 걷던 아침의 공기를 떠올릴 것이다.",
].join(" ");
/** 빠른 담기 보관 글 */
export const HELD = "좋은 문장은 읽는 사람의 시간을 조금 늦춘다.";

const json = (data: unknown, init?: ResponseInit) => HttpResponse.json(data as Record<string, unknown>, init);

/** 이번 달 몫 — 모의 시나리오가 db.quote 로 정한다 */
export const quoteUsageOk = http.get("/api/quote/usage", () => json({ limitReached: db.quote.limit, firstUse: db.quote.firstUse, camera: db.quote.camera, ...(db.quote.afterSend ? { afterSend: true } : {}) }));

type Ocr = { lines?: QuoteLine[]; preselect?: number[]; existing?: string; held?: string; faintOpen?: boolean; headerOpen?: boolean };
const ocrBody = (o: Ocr): QuoteOcrResponse => ({ lines: o.lines ?? pageLines(), ...(o.preselect ? { preselect: o.preselect } : {}), ...(o.existing ? { existing: o.existing } : {}), ...(o.held ? { held: o.held } : {}), ...(o.faintOpen ? { faintOpen: true } : {}), ...(o.headerOpen ? { headerOpen: true } : {}) });

/** 글자 읽기 — 사진은 받아도 읽지 않는다. 처음 보낸 뒤에는 「처음 쓸 때」가 사라진다 */
export const quoteOcr = (o: Ocr = {}) =>
  http.post("/api/quote/ocr", async () => {
    db.quote = { ...db.quote, firstUse: false };
    await delay(300);
    return json(ocrBody(o));
  });
export const quoteOcrDefault = quoteOcr();
export const quoteOcrPending = http.post("/api/quote/ocr", async () => {
  await delay("infinite");
  return json({});
});
export const quoteOcrError = http.post("/api/quote/ocr", () => new HttpResponse(null, { status: 500 }));
export const quoteOcrEmpty = quoteOcr({ lines: [] });
/** 한도를 다 쓴 달 — 보낸 뒤에 서버가 돌려준다 */
export const quoteOcrLimit = http.post("/api/quote/ocr", () => new HttpResponse(null, { status: 429 }));
