import { ActionButton } from "@seed-design/react";
import { useEffect, useRef, type ReactNode } from "react";
import { isCaptureBrowser } from "../../../lib/captureSignal";
import { GlyphCamera } from "../../../lib/glyphs";
import "./QuoteCaptureFrame.css";

type Props = {
  mode: "camera" | "file-area";
  onShutter: (still: Blob | null) => void;
  onPickFile: (file: File) => void;
  onCameraError: () => void;
  onManual: () => void;
  /** 틀 아래 안내 한 줄(+ 첫 사용 한 줄) · 파일 영역에서는 영역 안 단추 아래 */
  guide: ReactNode;
  text: { shutterAria: string; gallery: string; galleryAria: string; manual: string; manualAria: string; pick: string; fileHint: string };
};

/** 카메라 영상 위에 둥근 사각 틀 · 틀 밖 어둡게 · 아래 셔터 — 태블릿(카메라 없음)은 「사진 고르기」 파일 영역 (design-rules 0-14a) */
export function QuoteCaptureFrame({ mode, onShutter, onPickFile, onCameraError, onManual, guide, text }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const standIn = mode === "camera" && isCaptureBrowser();
  useEffect(() => {
    if (mode !== "camera" || standIn) return;
    let stream: MediaStream | null = null;
    let live = true;
    void (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera");
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (!live) return stream.getTracks().forEach((tr) => tr.stop());
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      } catch {
        if (live) onCameraError();
      }
    })();
    return () => {
      live = false;
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [mode, standIn]);

  const shoot = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return onShutter(null);
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    c.toBlob((b) => onShutter(b), "image/jpeg", 0.9);
  };
  const file = (
    <input
      ref={fileRef}
      className="qframe__file"
      type="file"
      accept="image/*"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) onPickFile(f);
      }}
      data-testid="quote-file-input"
    />
  );

  if (mode === "file-area") {
    return (
      <div className="qframe qframe--area" data-testid="quote-capture-frame">
        {file}
        <div
          className="qframe__drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) onPickFile(f);
          }}
        >
          <span className="qframe__drop-ico" aria-hidden="true">
            {GlyphCamera}
          </span>
          <p className="qframe__hint" data-testid="file-area-hint">{text.fileHint}</p>
          <ActionButton variant="brandSolid" size="large" className="qframe__pick" onClick={() => fileRef.current?.click()} data-testid="quote-take">
            {text.pick}
          </ActionButton>
          <div className="qframe__area-guide">{guide}</div>
        </div>
        <ActionButton variant="ghost" size="medium" className="qframe__manual qframe__manual--area" data-toast-anchor="" aria-label={text.manualAria} onClick={onManual} data-testid="quote-manual">
          {text.manual}
        </ActionButton>
      </div>
    );
  }
  return (
    <div className="qframe qframe--camera" data-testid="quote-capture-frame">
      {file}
      <div className="qframe__stage" data-standin={standIn ? "" : undefined}>
        {!standIn && <video ref={videoRef} className="qframe__video" playsInline muted aria-hidden="true" />}
        <div className="qframe__box" aria-hidden="true" />
      </div>
      <div className="qframe__guide">{guide}</div>
      <div className="qframe__controls" data-toast-anchor="">
        <ActionButton variant="ghost" size="medium" className="qframe__side qframe__side--l" aria-label={text.galleryAria} onClick={() => fileRef.current?.click()} data-testid="quote-gallery">
          {text.gallery}
        </ActionButton>
        {/* 계약 공통 이름 quote-take — 모바일은 셔터를 감싼 칸(가운데를 누르면 셔터) · 셔터 자신은 quote-shutter 유지 */}
        <span className="qframe__take" data-testid="quote-take">
          <button type="button" className="qframe__shutter" aria-label={text.shutterAria} onClick={shoot} data-testid="quote-shutter">
            <span className="qframe__shutter-dot" />
          </button>
        </span>
        <ActionButton variant="ghost" size="medium" className="qframe__side qframe__side--r" aria-label={text.manualAria} onClick={onManual} data-testid="quote-manual">
          {text.manual}
        </ActionButton>
      </div>
    </div>
  );
}
