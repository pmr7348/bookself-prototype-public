import { Fragment, useEffect, useState, type ReactElement } from "react";
import { ToastProvider } from "./app/ToastProvider";
import { authReal } from "./lib/authReal";
import { api } from "./lib/api";
import { useSupabase } from "./lib/dataSource";
import { hasSeenOnboarding, markOnboardingSeen } from "./lib/onboardingSeen";
import { draftStore } from "./lib/memoDraft";
import { QUICK_BOOK } from "./lib/quote";
import { navigate, useRoute } from "./lib/router";
import AboutScreen from "./screens/about/AboutScreen";
import BooksScreen from "./screens/books/BooksScreen";
import FeedbackScreen from "./screens/feedback/FeedbackScreen";
import HistoryScreen from "./screens/history/HistoryScreen";
import LegalScreen from "./screens/legal/LegalScreen";
import LoginScreen from "./screens/login/LoginScreen";
import MemoEditScreen from "./screens/memo-edit/MemoEditScreen";
import MemoListScreen from "./screens/memo-list/MemoListScreen";
import MyScreen from "./screens/my/MyScreen";
import QuoteCaptureScreen from "./screens/quote-capture/QuoteCaptureScreen";
import QuotePickScreen from "./screens/quote-pick/QuotePickScreen";
import OnboardingScreen from "./screens/onboarding/OnboardingScreen";
import RegisterScreen from "./screens/register/RegisterScreen";
import SearchScreen from "./screens/search/SearchScreen";
import SettingsScreen from "./screens/settings/SettingsScreen";

const SCREENS: Record<string, () => ReactElement> = {
  onboarding: () => <OnboardingScreen />,
  login: () => <LoginScreen />,
  books: () => <BooksScreen />,
  "memo-list": () => <MemoListScreen />,
  "memo-edit": () => <MemoEditScreen />,
  "quote-capture": () => <QuoteCaptureScreen />,
  "quote-pick": () => <QuotePickScreen />,
  search: () => <SearchScreen />,
  register: () => <RegisterScreen />,
  history: () => <HistoryScreen />,
  my: () => <MyScreen />,
  settings: () => <SettingsScreen />,
  feedback: () => <FeedbackScreen />,
  about: () => <AboutScreen />,
  legal: () => <LegalScreen />,
};

/**
 * 첫 진입 규칙(flows F7 · screens.json onboarding): 로그인 안 됨 + 이 기기에서 본 기록 없음일 때만 앱 첫 화면 대신 온보딩.
 * - 상태 주소(?state=)는 이 규칙을 건너뛴다 (캡처 · 검수 보호)
 * - 모의 모드는 로그인 화면(또는 첫 주소)으로 열었을 때만 — 실제 모드는 보호된 화면 주소도 로그인으로 가므로 같이 본다
 */
function needsEntryCheck() {
  const { pathname, search } = window.location;
  if (new URLSearchParams(search).has("state") || hasSeenOnboarding()) return false;
  const screen = pathname.split("/").filter(Boolean)[0] ?? "";
  if (screen === "onboarding" || screen === "legal") return false;
  return useSupabase || screen === "" || screen === "login" || !(screen in SCREENS);
}

/**
 * 앱을 열 때 한 번 — 쓰던 메모 보관 글 정리 (design-rules 1-15 · screens.json memo-edit.purpose ③).
 * 마지막으로 고친 뒤 14일이 지난 글 · 열 대상이 없는 글(지워진 메모 · 반납 · 삭제된 책)을 치운다. 목록을 못 불러오면 14일 정리만 한다.
 */
let draftsCleaned = false;
async function cleanDrafts() {
  if (draftsCleaned) return;
  draftsCleaned = true;
  try {
    const { books } = await api.library();
    const ids = new Set(books.map((b) => b.id));
    const targets = new Map<string, Set<string>>();
    for (const b of books) {
      if (!draftStore.ofBook(b.id).some((e) => e.target !== draftStore.NEW)) continue;
      targets.set(b.id, new Set((await api.memos(b.id)).map((m) => m.id)));
    }
    draftStore.cleanup((bookId, target) => bookId === QUICK_BOOK || (ids.has(bookId) && (target === draftStore.NEW || !!targets.get(bookId)?.has(target))));
  } catch {
    draftStore.cleanup(() => true);
  }
}

/** 로그인 없이도 열리는 화면 */
const PUBLIC = ["onboarding", "login", "legal"];

// 화면은 src/screens/{screen-id}/ 에 만들고 여기서 경로(/{screen-id})로 잇는다
export default function App() {
  const route = useRoute();
  const known = route.screen in SCREENS;
  const [entry, setEntry] = useState<"checking" | "done">(() => (needsEntryCheck() ? "checking" : "done"));
  useEffect(() => {
    if (entry !== "checking") return;
    let live = true;
    api
      .authSession()
      .then((s) => {
        if (!live) return;
        // 이미 로그인해 쓰던 기기 — 온보딩 도입 전부터의 사용자라 본 것으로 두고 나오지 않는다
        if (s.status === "signed-in") markOnboardingSeen();
        else if (s.status === "signed-out") navigate("/onboarding", { replace: true });
      })
      .catch(() => {})
      .finally(() => live && setEntry("done"));
    return () => {
      live = false;
    };
  }, [entry]);
  useEffect(() => {
    if (!known) navigate("/login", { replace: true });
  }, [known]);
  // 실제 모드: 로그인 · 약관을 마치지 않았으면 보호된 화면을 열지 않는다 (약관 문서는 가입 중에도 열린다)
  useEffect(() => {
    if (entry !== "done" || !useSupabase || !known || route.screen === "login" || route.screen === "legal" || route.screen === "onboarding") return;
    void authReal
      .session()
      .then((s) => {
        if (s.status !== "signed-in") navigate("/login", { replace: true });
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [entry, known, route.screen, route.key]);
  // 모의 모드: 로그아웃 · 탈퇴 뒤에는 앱 안 보호된 화면(설정 · 의견 · 서재 …)을 주소로도 뒤로 가기로도 열 수 없다 — 세션이 없으면 응답이 401 이라 로그인으로 돌아간다 (Q-15 · Q-22)
  useEffect(() => {
    if (entry !== "done" || useSupabase || !known || PUBLIC.includes(route.screen)) return;
    void api.me().catch(() => {});
  }, [entry, known, route.screen, route.key]);
  // 책 화면이 앱의 첫 화면이다 — 처음 열릴 때 보관 글을 정리한다(메모 화면 · 설정을 주소로 바로 연 모습은 건드리지 않는다)
  useEffect(() => {
    // 상태 주소(?state=)로 연 화면은 건드리지 않는다 (캡처 · 검수 보호)
    if (entry === "done" && route.screen === "books" && !route.search.has("state")) void cleanDrafts();
  }, [entry, route.screen]);
  if (!known || entry === "checking") return null;
  return (
    <ToastProvider>
      <Fragment key={route.key}>{SCREENS[route.screen]()}</Fragment>
    </ToastProvider>
  );
}
