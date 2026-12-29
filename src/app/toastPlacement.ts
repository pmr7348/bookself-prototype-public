/**
 * 토스트 자리 한 곳 계산 (design-rules 0-20a ~ 0-20c) — 맨 앞에 보이는 면의 「아래 고정 영역」 윗변 위 x2 · 그 면의 가로 가운데.
 * ToastProvider 만 쓴다. 값은 토스트의 원래 자리(영역 bottom = 안전 영역 · SEED offset 은 쓰지 않는다)에서 옮길 양이다.
 * 아래 고정 영역에는 `data-toast-anchor` 를 단다. 움직이는 중의 좌표가 아니라 도착할 자리로 잰다.
 */
export type ToastPlace = { x: number; y: number; width?: number; maxWidth?: number };

type Box = { left: number; right: number; top: number; bottom: number };

const ANCHOR = "[data-toast-anchor], [data-toast-avoid]";
/** 책 관리 「창」 — 768~ 오른쪽 패널도 같은 testid 를 쓰므로 뺀다 */
const MANAGE_WIN = '[data-testid="book-manage-sheet"]:not(.manage--panel)';
const DIALOG = ".seed-content-dialog__content, .seed-bottom-sheet__content";

const px = (name: string, fallback: number) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || fallback;

/** 보이는 것 — 가려졌거나(inert) 닫히는 중이면 없는 것으로 본다 */
function live(el: Element): el is HTMLElement {
  if (!el.getClientRects().length || el.closest("[inert], [data-leaving], [data-closing]")) return false;
  if (el.matches(DIALOG) && !el.hasAttribute("data-open")) return false;
  return getComputedStyle(el).visibility !== "hidden";
}
/** 겹쳐 있으면 나중에 붙은 것(위에 그려지는 것) */
const front = (selector: string) => Array.from(document.querySelectorAll(selector)).filter(live).pop() ?? null;

const translation = (el: Element) => {
  const tf = getComputedStyle(el).transform;
  if (!tf || tf === "none") return { x: 0, y: 0 };
  const m = new DOMMatrixReadOnly(tf);
  return { x: m.m41, y: m.m42 };
};

/** 도착할 자리의 상자 — 들어오는 · 옮겨 가는 모션 중인 조상의 이동량은 뺀다 */
function restBox(el: HTMLElement): Box {
  const r = el.getBoundingClientRect();
  let dx = 0;
  let dy = 0;
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
    if (!n.getAnimations().some((a) => a.playState === "running")) continue;
    const t = translation(n);
    dx += t.x;
    dy += t.y;
  }
  return { left: r.left - dx, right: r.right - dx, top: r.top - dy, bottom: r.bottom - dy };
}

/** 그 면에 보이는 아래 고정 영역의 도착할 윗변 — 하단 바는 보임 상태 + 바 높이로 정한다. 그 영역이 화면 밖이면 null */
function anchorTop(a: HTMLElement): number | null {
  const mobile = window.innerWidth < 768;
  const hidden = document.documentElement.getAttribute("data-nav-hidden") === "true";
  if (a.classList.contains("app-nav")) {
    // 1024~ 는 사이드바다 · 숨은 바는 없는 것과 같다
    if (window.innerWidth >= 1024) return null;
    if (mobile && !a.hasAttribute("data-sub")) {
      if (a.getAttribute("data-nav-hidden") === "true" && !a.matches(":focus-within")) return null;
      return a.getBoundingClientRect().top - translation(a).y;
    }
    return restBox(a).top;
  }
  if (mobile && a.hasAttribute("data-above-nav")) {
    const nav = document.querySelector<HTMLElement>(".app-nav");
    return a.getBoundingClientRect().top - translation(a).y - (hidden ? 0 : (nav?.offsetHeight ?? 0));
  }
  const top = restBox(a).top;
  return top < window.innerHeight ? top : null;
}

type Face = { box: Box; anchors: HTMLElement[]; /** 면이 정한 폭(패널 안쪽 · 목록 열) */ width?: number; /** 그 폭을 꽉 채운다(패널) */ fill?: boolean };

const within = (root: ParentNode) => Array.from(root.querySelectorAll(ANCHOR)).filter(live);

/** 맨 앞 면 (0-20a ① 표 — 위에서부터 처음 해당하는 하나) */
function frontFace(safeBottom: number): Face {
  const face = (el: HTMLElement): Face => ({ box: restBox(el), anchors: within(el) });
  // 1 문장 찍기 · 고르기 창
  const quote = front(".qwl .qf__window") ?? front(".qwl .qf");
  if (quote) return face(quote);
  // 2 책 관리 창 안의 기록 목록 · 쓰기 → 3 책 관리 창
  const win = front(MANAGE_WIN);
  if (win) {
    const inner = Array.from(win.querySelectorAll('.memo-flow[data-variant="window"]')).filter(live).pop();
    if (inner) return { box: restBox(win), anchors: within(inner) };
    return face(win);
  }
  // 4 화면 전체를 덮는 기록 목록 · 쓰기 · 5 첫 등록 · 일괄 등록 연출
  const full = front('.memo-flow[data-variant="feed"], .memo-flow[data-variant="screen"]') ?? front(".success-stage");
  if (full) return face(full);
  // 6 768~ 오른쪽 패널의 아래 고정 영역 — 가로는 패널 안쪽 폭 (md2-06)
  const panel = front('.memo-flow[data-variant="panel"]');
  const bar = panel ? within(panel)[0] : undefined;
  if (bar) {
    const r = restBox(bar);
    const cs = getComputedStyle(bar);
    const left = r.left + (parseFloat(cs.paddingLeft) || 0);
    const right = r.right - (parseFloat(cs.paddingRight) || 0);
    return { box: { ...r, left, right, bottom: window.innerHeight - safeBottom }, anchors: [bar], width: right - left, fill: true };
  }
  // 7 화면 본문 — 768~ 목록 + 패널은 목록 열 (vd-10)
  const col = window.innerWidth >= 768 ? front(".books[data-panel] > .books__col, .hist-wrap[data-panel] > .hist") : null;
  const main = col ?? front(".shell__main");
  const r = main ? main.getBoundingClientRect() : { left: 0, right: window.innerWidth };
  return {
    box: { left: r.left, right: r.right, top: 0, bottom: window.innerHeight - safeBottom },
    anchors: within(document).filter((a) => !a.closest(`.memo-flow, .success-stage, .qwl, ${DIALOG}`)),
    width: col ? r.right - r.left : undefined,
  };
}

/** `topOfWindow` — 「이미 서재에 있어요」만의 예외: 폰에서 책 관리 창이 떠 있으면 위쪽 바 바로 아래 x4 (1-6) */
export function placeToast(el: HTMLElement, topOfWindow: boolean): ToastPlace | null {
  const region = el.offsetParent instanceof HTMLElement ? el.offsetParent : el.closest<HTMLElement>(".seed-snackbar-region");
  if (!region) return null;
  const rr = region.getBoundingClientRect();
  const natural = { bottom: rr.bottom - (parseFloat(getComputedStyle(region).paddingBottom) || 0), cx: (rr.left + rr.right) / 2 };
  const gap = px("--seed-dimension-x2", 8);
  const height = el.offsetHeight;

  const topbar = topOfWindow && window.innerWidth < 768 ? front('.manage-win [data-testid="manage-topbar"]') : null;
  if (topbar) {
    const top = restBox(topbar).bottom + px("--seed-dimension-x4", 16);
    return { x: 0, y: -Math.round(natural.bottom - height - top), width: Math.round(window.innerWidth - px("--seed-dimension-x4", 16)) };
  }

  const face = frontFace(window.innerHeight - rr.bottom);
  const tops = face.anchors.map(anchorTop).filter((n): n is number => n !== null);
  const line = tops.length ? Math.min(...tops) : face.box.bottom;
  const cx = (face.box.left + face.box.right) / 2;
  // 폭 — SEED 폭(최대 464)을 두고 면이 좁으면 면 안으로만 줄인다. 패널 · 목록 열은 그 폭
  const room = Math.round(face.width ?? face.box.right - face.box.left - gap * 2);
  const seedWidth = Math.min(464, rr.width - gap * 2);
  const width = Math.min(el.offsetWidth, room);

  let bottom = line - gap;
  // 확인 창 · 시트는 자리 기준이 아니다 — 상자가 겹칠 때만 그 윗변 위로 올린다 (0-20b)
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>(DIALOG))
    .filter((d) => live(d) && !d.matches(MANAGE_WIN))
    .map(restBox)
    .sort((a, b) => b.top - a.top);
  for (const d of dialogs) {
    const overlaps = cx - width / 2 < d.right && cx + width / 2 > d.left && bottom - height < d.bottom && bottom > d.top;
    if (overlaps && d.top - gap - height >= 0) bottom = d.top - gap;
  }

  const place: ToastPlace = { x: Math.round(cx - natural.cx), y: Math.round(natural.bottom - bottom) };
  if (face.fill) place.width = room;
  if (room < seedWidth || place.width !== undefined) place.maxWidth = room;
  return place;
}
