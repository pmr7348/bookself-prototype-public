// 시안용 임시 문구 아님 — 문구는 content.json 키 그대로. 책 화면(첫 책 스캔 안내)은 안마다 다르고 검색 화면(처음 등록 안내)은 두 안 공통이다
import { createRoot } from "react-dom/client";
import "../../../styles/brand.css";
import "../../../styles/base.css";
import FirstScanA from "./FirstScanA";
import SearchFirst from "../../shared/firstscan/SearchFirst";
import { ToastProvider } from "../../../app/ToastProvider";

export function mount(screen: string) {
  createRoot(document.getElementById("root")!).render(<ToastProvider>{screen === "search" ? <SearchFirst /> : <FirstScanA />}</ToastProvider>);
}
