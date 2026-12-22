import { backOr, navigate } from "../../lib/router";
import { quoteInsert } from "../../lib/quote";
import { QuotePhotoFlow } from "../quote-flow/QuotePhotoFlow";

/** 사진 결과에서 줄 고르기 (문장) — 주소로 열면 사진 글자 읽기부터 시작한다 */
export default function QuotePickScreen() {
  return (
    <QuotePhotoFlow
      start="pick"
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
