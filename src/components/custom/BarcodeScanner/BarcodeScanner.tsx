import { Text } from "@seed-design/react";
import { useEffect, useRef, useState } from "react";
import "./BarcodeScanner.css";

type Props = {
  /** 바코드(ISBN)를 읽었을 때 */
  onDetect: (isbn: string) => void;
  /** 사용자가 카메라 권한을 거부했을 때 */
  onDenied: () => void;
  /** 카메라를 열 수 없을 때(없음 · 다른 앱이 사용 중 · 조건 불충족 · 모든 시도 실패) — 검은 화면으로 두지 않고 ISBN 직접 입력으로 넘기는 자리 */
  onUnavailable?: () => void;
  /** 카메라 영상을 받았을 때(권한 허용) — 측정용 · 영상 자체는 넘기지 않는다 */
  onGranted?: () => void;
  hint: string;
  /** 인식 순간 — 프레임이 펄스로 반응한다 */
  detected?: boolean;
  /** 값이 바뀌면(처음 값 제외) 인식을 멈춘 스캐너가 다시 인식을 시작한다 — 시트를 열지 않고 안내만 한 뒤 스캐너를 유지할 때 (Q-18) */
  resumeKey?: number;
};

type DetectorLike = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };
type DetectorCtor = new (o: { formats: string[] }) => DetectorLike;

/** 브라우저 내장 BarcodeDetector 가 있으면 그것을, 없으면(윈도우 크롬 · 엣지 · iOS Safari) ZXing(wasm) 폰필을 늦게 불러온다 — EAN-13 만 */
async function loadDetector(): Promise<{ detector: DetectorLike; native: boolean }> {
  const native = (window as unknown as { BarcodeDetector?: DetectorCtor & { getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
  if (native) {
    const formats = (await native.getSupportedFormats?.().catch(() => undefined)) ?? ["ean_13"];
    if (formats.includes("ean_13")) return { detector: new native({ formats: ["ean_13"] }), native: true };
  }
  const [{ BarcodeDetector, setZXingModuleOverrides }, { default: wasmUrl }] = await Promise.all([import("barcode-detector/ponyfill"), import("zxing-wasm/reader/zxing_reader.wasm?url")]);
  // wasm 은 외부 CDN 이 아니라 앱과 같은 주소에서 받는다
  setZXingModuleOverrides({ locateFile: (file: string, prefix: string) => (file.endsWith(".wasm") ? wasmUrl : prefix + file) });
  return { detector: new BarcodeDetector({ formats: ["ean_13"] }) as unknown as DetectorLike, native: false };
}

/** 카메라 열기 — 후면 우선(1920×1080 이상값 · 지원 안 하면 브라우저가 낮춘다) → 후면 조건 없이(웹캠 · 아무 카메라) 1280×720 → 제약 없이 */
const ATTEMPTS: MediaStreamConstraints[] = [
  { video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } },
  { video: { width: { ideal: 1280 }, height: { ideal: 720 } } },
  { video: true },
];

/** 978 · 979 로 시작하는 13자리만 ISBN — 가격 부가 바코드(977 · 978 뒤 5자리 등) · 일반 상품 EAN 은 무시. 체크섬은 EAN 인식기가 이미 검사한다 */
const isIsbn = (v: string) => /^97[89]\d{10}$/.test(v);

/** 지원할 때만 연속 초점 · 약 1.5배 줌을 건다 — 휴대폰은 가까이 대면 초점이 안 맞아 줌으로 바코드를 키운다. 실패해도 조용히 무시 */
async function tuneTrack(track: MediaStreamTrack | undefined) {
  if (!track) return;
  type Caps = MediaTrackCapabilities & { focusMode?: string[]; zoom?: { min: number; max: number; step?: number } };
  let caps: Caps;
  try {
    caps = (track.getCapabilities?.() ?? {}) as Caps;
  } catch {
    return;
  }
  if (caps.focusMode?.includes("continuous")) {
    await track.applyConstraints({ advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet] }).catch(() => undefined);
  }
  if (caps.zoom && caps.zoom.max > caps.zoom.min) {
    const { min, max, step } = caps.zoom;
    let z = Math.min(max, Math.max(min, 1.5));
    if (step && step > 0) z = Math.min(max, min + Math.round((z - min) / step) * step);
    await track.applyConstraints({ advanced: [{ zoom: z } as MediaTrackConstraintSet] }).catch(() => undefined);
  }
}

/** 화면 꺾쇠 틀(가운데 72% 폭 · 3:2 · 위에서 42%)에 해당하는 원본 프레임 영역 — object-fit: cover 로 잘린 만큼을 되돌려 계산하고 10% 여유를 둔다. 미러링은 미리보기에만 걸려 있어 원본 좌표 그대로다 */
function frameRegion(video: HTMLVideoElement) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const w = video.clientWidth;
  const h = video.clientHeight;
  if (!vw || !vh || !w || !h) return null;
  const scale = Math.max(w / vw, h / vh);
  const fw = w * 0.72 * 1.1;
  const fh = w * 0.72 * (2 / 3) * 1.1;
  const cx = vw / 2 + (w * 0.5 - w / 2) / scale;
  const cy = vh / 2 + (h * 0.42 - h / 2) / scale;
  const x = Math.max(0, Math.round(cx - fw / 2 / scale));
  const y = Math.max(0, Math.round(cy - fh / 2 / scale));
  return { x, y, w: Math.min(vw - x, Math.round(fw / scale)), h: Math.min(vh - y, Math.round(fh / scale)) };
}

/** 어둡거나 흐려 대비가 낮은 프레임용 자동 레벨 — 흑백으로 바꾸고 밝기 분포의 아래 0.3% · 위 0.3% 를 0 · 255 로 늘린다 */
function stretchLevels(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) {
    const y = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
    d[i] = y;
    hist[y]++;
  }
  const total = w * h;
  let lo = 0;
  let hi = 255;
  for (let acc = 0; lo < 255 && (acc += hist[lo]) < total * 0.003; lo++);
  for (let acc = 0; hi > 0 && (acc += hist[hi]) < total * 0.003; hi--);
  if (hi - lo < 16) return;
  const k = 255 / (hi - lo);
  for (let i = 0; i < d.length; i += 4) {
    // 늘린 뒤 가운데(128)를 기준으로 한 번 더 키워 흐린 막대 가장자리를 또렷하게 한다
    const v = Math.max(0, Math.min(255, ((d[i] - lo) * k - 128) * 1.8 + 128));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

/** 카메라 미리보기 위에 꺾쇠 프레임 · 안내문 · 인식 펄스를 겹치는 스캐너 */
export function BarcodeScanner({ onDetect, onDenied, onUnavailable, onGranted, hint, detected = false, resumeKey = 0 }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mirrored, setMirrored] = useState(false);
  const [live, setLive] = useState(false);
  const cbs = useRef({ onDetect, onDenied, onUnavailable, onGranted });
  cbs.current = { onDetect, onDenied, onUnavailable, onGranted };
  /** 인식하고 멈춘 뒤 다시 시작하는 함수 — 인식 순환이 멈춰 있을 때만 일한다 */
  const resume = useRef<(() => void) | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let stopped = false;
    let timer = 0;
    let rafId = 0;
    let idle = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        cbs.current.onUnavailable?.();
        return;
      }
      for (let i = 0; i < ATTEMPTS.length && !stream; i++) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(ATTEMPTS[i]);
        } catch (e) {
          // 권한을 거부했으면 다시 시도하지 않는다 — 나머지 실패(없음 · 사용 중 · 조건 불충족)는 다음 제약으로 다시
          if (e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "SecurityError")) {
            if (!stopped) cbs.current.onDenied();
            return;
          }
        }
      }
      if (stopped) {
        stream?.getTracks().forEach((tr) => tr.stop());
        return;
      }
      if (!stream) {
        cbs.current.onUnavailable?.();
        return;
      }
      cbs.current.onGranted?.();
      // 후면 카메라(environment)만 그대로 — 전면 · 웹캠(facingMode 없음 포함)은 거울처럼 보이게 미리보기만 좌우 반전. 인식은 원본 프레임으로 한다
      const facing = stream.getVideoTracks()[0]?.getSettings().facingMode;
      setMirrored(facing !== "environment");
      const video = videoRef.current;
      if (!video) return;
      // 줌 · 초점을 먼저 걸고 재생해 1배 → 줌 배율로 튀어 보이지 않게 한다
      await tuneTrack(stream.getVideoTracks()[0]);
      if (stopped) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      video.srcObject = stream;
      await video.play().catch(() => undefined);
      let detector: DetectorLike;
      let native = true;
      try {
        ({ detector, native } = await loadDetector());
      } catch {
        return; // 인식기를 못 불러와도 미리보기와 ISBN 직접 입력은 그대로 쓴다
      }
      // 읽기 순서(프레임마다 하나씩 돌아가며): ① 꺾쇠 틀 영역 원본 해상도 ② 프레임 전체 ③ 틀 영역 2배 확대 + 자동 레벨(대비 늘리기) ④ 틀 영역 2배 확대 ⑤ 틀 영역 3배 확대 + 자동 레벨
      // 고정 초점 웹캠은 바코드가 작고 흐리거나 어두워 ①②로 안 읽히는 경우가 있어 ③④⑤가 보탠다(getImageData 로 직접 계산해 브라우저 차이 없음)
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      type Pass = { crop: boolean; scale: number; levels: boolean };
      const passes: Pass[] = [
        { crop: true, scale: 1, levels: false },
        { crop: false, scale: 1, levels: false },
        { crop: true, scale: 2, levels: true },
        { crop: true, scale: 2, levels: false },
        { crop: true, scale: 3, levels: true },
      ];
      let turn = 0;
      const readOnce = async (): Promise<string | null> => {
        if (video.readyState < 2) return null;
        const pass = passes[turn++ % passes.length];
        let src: CanvasImageSource = video;
        if (pass.crop && ctx) {
          const r = frameRegion(video);
          if (r && r.w > 0 && r.h > 0) {
            canvas.width = Math.round(r.w * pass.scale);
            canvas.height = Math.round(r.h * pass.scale);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(video, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height);
            if (pass.levels) stretchLevels(ctx, canvas.width, canvas.height);
            src = canvas;
          }
        }
        const found = await detector.detect(src);
        return found.map((f) => f.rawValue).find(isIsbn) ?? null;
      };
      // 이전 detect 가 끝나면 바로 다음 프레임 — 겹쳐 돌리지 않는다 · 탭이 숨겨지면 쉰다
      const nextFrame = (cb: () => void) => {
        if (typeof video.requestVideoFrameCallback === "function") video.requestVideoFrameCallback(cb);
        else rafId = requestAnimationFrame(cb);
      };
      const loop = async () => {
        if (stopped) return;
        if (document.hidden) {
          timer = window.setTimeout(loop, 500);
          return;
        }
        try {
          const isbn = await readOnce();
          if (stopped) return;
          if (isbn) {
            if ("vibrate" in navigator) navigator.vibrate(30);
            idle = true;
            cbs.current.onDetect(isbn);
            return;
          }
        } catch {
          // 프레임이 아직 없으면 다음 프레임에 다시
        }
        // 내장 인식기가 없을 때(ZXing 폰필)는 한 바퀴 뒤 짧게 쉬어 CPU 를 식힌다
        if (native) nextFrame(loop);
        else timer = window.setTimeout(() => nextFrame(loop), 100);
      };
      resume.current = () => {
        if (!idle || stopped) return;
        idle = false;
        void loop();
      };
      loop();
    })();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((tr) => tr.stop());
      resume.current = null;
    };
  }, []);

  useEffect(() => {
    if (resumeKey) resume.current?.();
  }, [resumeKey]);

  return (
    <div className="scanner" data-detected={detected ? "" : undefined} data-testid="barcode-scanner">
      <video
        ref={videoRef}
        className="scanner__video"
        data-mirrored={mirrored ? "" : undefined}
        data-live={live ? "" : undefined}
        onPlaying={() => setLive(true)}
        onLoadedData={() => setLive(true)}
        muted
        playsInline
      />
      <div className="scanner__frame" aria-hidden="true">
        <i className="scanner__corner scanner__corner--tl" />
        <i className="scanner__corner scanner__corner--tr" />
        <i className="scanner__corner scanner__corner--bl" />
        <i className="scanner__corner scanner__corner--br" />
      </div>
      <Text as="p" className="scanner__hint" textStyle="t4Medium" color="fg.neutralInverted">
        {hint}
      </Text>
    </div>
  );
}
