import { ActionButton } from "@seed-design/react";
import { useEffect, useState } from "react";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { t } from "../../lib/content";
import { askHistory, knownHistory } from "../../lib/firstStep";
import { tokenMs } from "../../lib/hooks";
import { PeakArt } from "../../lib/PeakArt";
import { navigate } from "../../lib/router";

/**
 * 검색 시작 안내 — 설명 한 줄은 등록 이력에 따라 다르고, 한 번 그린 글은 바꾸지 않는다 (design-rules 0-17c · 0-18b)
 * 이력을 알면 처음부터 맞는 글 · 모르면 자리만 잡고 답을 기다린다 · 실패하거나 1.2초(d6 의 4배)를 넘기면 기본 설명
 */
export function SearchStartGuide() {
  // 그릴 때 알고 있는 값으로 정한다 — null 은 아직 그릴 글을 모른다(자리만)
  const [hadHistory, setHadHistory] = useState(knownHistory);
  // 기다렸다가 나타난 글만 옅게 들어온다
  const [waited] = useState(() => knownHistory() === null);
  useEffect(() => {
    if (!waited) return;
    let open = true;
    // 먼저 온 것 하나만 쓴다 — 늦게 온 답은 askHistory 가 기억만 한다
    const settle = (had: boolean) => {
      if (!open) return;
      open = false;
      window.clearTimeout(timer);
      setHadHistory(had);
    };
    const timer = window.setTimeout(() => settle(true), tokenMs("--seed-duration-d6", 300) * 4);
    askHistory().then(settle, () => settle(true));
    return () => {
      open = false;
      window.clearTimeout(timer);
    };
  }, [waited]);

  const pending = hadHistory === null;
  const hint = hadHistory === false ? "screens.search.default-first.search-hint-first" : "screens.search.default.search-hint";
  return (
    <EmptyState
      className={`search__start${waited ? (pending ? " search__start--hint-wait" : " search__start--hint-in") : ""}`}
      testId="search-start"
      art={<PeakArt art="start" />}
      title={t("screens.search.default.start-title")}
      // 기다리는 동안은 기본 설명이 높이만 잡는다(보이지 않고 읽어 주지도 않는다)
      description={t(hint)}
    >
      <ActionButton variant="neutralWeak" size="medium" onClick={() => navigate("/register")} data-testid="go-register-isbn">
        {t("screens.search.empty.go-register-isbn")}
      </ActionButton>
    </EmptyState>
  );
}
