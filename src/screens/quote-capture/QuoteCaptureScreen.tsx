import { backOr, navigate } from "../../lib/router";
import { quoteInsert } from "../../lib/quote";
import { QuotePhotoFlow } from "../quote-flow/QuotePhotoFlow";

/** 사진으로 담기 · 찍기 (문장) — 주소로 열면 이 화면이 처음부터 열린다. 「넣기」 · 「직접 입력」은 문장 입력으로 바꿔 간다(이 화면은 방문 기록에서 걷힌다 · design-rules 0-14) */
export default function QuoteCaptureScreen() {
  return (
    <QuotePhotoFlow
      start="capture"
      overlay={false}
      fromResponse
      onInsert={(text, mode) => {
        quoteInsert.set({ text, mode });
        navigate("/memo-edit", { replace: true });
      }}
      onManual={() => {
        quoteInsert.set({ text: "", mode: "fill" });
        navigate("/memo-edit", { replace: true });
      }}
      onClose={() => backOr("/books")}
    />
  );
}
