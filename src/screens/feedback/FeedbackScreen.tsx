import { ActionButton, Field, List, Text, TextField } from "@seed-design/react";
import { useEffect, useRef, useState } from "react";
import { SubShell } from "../../app/AppShell";
import { StickyActionBar } from "../../components/custom/StickyActionBar/StickyActionBar";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
import { useFeedbackEventPhase } from "../../lib/eventConfig";
import { GlyphExternal } from "../../lib/glyphs";
import { navigate } from "../../lib/router";
import { surveyLinkProps } from "../../lib/surveyLink";
import "./feedback.css";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";

/**
 * 키보드가 올라오면(visualViewport 가 80 넘게 줄어듦) 앱 셸 높이를 보이는 높이로 맞춘다 — 하단 막대가 키보드 윗변에 붙는다 (design-rules 1-14 A-3 ②).
 * 내려가면 즉시 원래 높이. 돌려주는 값은 보이는 높이(없으면 null).
 */
function useKeyboardShell(active: boolean): number | null {
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const shell = document.querySelector<HTMLElement>(".shell");
    if (!active || !vv || !shell) return;
    const sync = () => {
      const h = window.innerHeight - vv.height - vv.offsetTop > 80 ? vv.height : null;
      shell.style.height = h === null ? "" : `${h}px`;
      setHeight(h);
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      shell.style.height = "";
      setHeight(null);
    };
  }, [active]);
  return height;
}

const NOTICE_ID = "feedback-event-notice";

export default function FeedbackScreen() {
  const phase = useFeedbackEventPhase();
  const block = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  // 쓰던 의견이 있으면 이어서 보여 준다
  useEffect(() => {
    api
      .feedbackDraft()
      .then((d) => {
        setText(d.text);
        setSent(d.sent);
      })
      .catch(() => undefined);
  }, []);

  // 안내 id 를 입력칸 aria-describedby 에 더한다 — SEED Field 가 도움말 · 오류 id 를 같은 속성에 직접 쓰므로 덮어쓰지 않고 앞에 붙인다 (1-14 A 접근성)
  const showNotice = phase === "active" && !sent;
  useEffect(() => {
    if (!showNotice) return;
    const el = document.querySelector<HTMLTextAreaElement>('[data-testid="feedback-field"]');
    if (!el) return;
    const ensure = () => {
      const ids = (el.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
      if (!ids.includes(NOTICE_ID)) el.setAttribute("aria-describedby", [NOTICE_ID, ...ids].join(" "));
    };
    ensure();
    const obs = new MutationObserver(ensure);
    obs.observe(el, { attributes: true, attributeFilter: ["aria-describedby"] });
    return () => obs.disconnect();
  }, [showNotice]);

  const kb = useKeyboardShell(!sent);
  // 칸에 포커스가 가면 키보드 높이가 정해진 뒤 한 번, 칸 블록이 보이는 가장 적은 만큼만 스크롤 (1-14 A-3 ③)
  // 대기 작업(resize 리스너 + 타이머)은 하나만 두고 blur · 언마운트 · 다음 포커스에서 취소한다 (CR-09)
  const cancelScroll = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelScroll.current?.(), []);
  const onFocus = () => {
    cancelScroll.current?.();
    const el = block.current;
    const vv = window.visualViewport;
    if (!el) return;
    let timer = 0;
    const cancel = () => {
      window.clearTimeout(timer);
      vv?.removeEventListener("resize", go);
      if (cancelScroll.current === cancel) cancelScroll.current = null;
    };
    const go = () => {
      cancel();
      el.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    };
    cancelScroll.current = cancel;
    vv?.addEventListener("resize", go, { once: true });
    timer = window.setTimeout(go, 350);
  };
  const onBlur = () => cancelScroll.current?.();

  const filled = text.trim().length > 0;
  const submit = async () => {
    setSending(true);
    setFailed(false);
    try {
      await api.feedback(text.trim());
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  if (sent)
    return (
      <SubShell title={t("screens.feedback.sent.screen-title")}>
        <div className="screen screen--col feedback feedback--sent">
          <EmptyState testId="sent-state" art={<StateIllustration art="feedback--sent" />} title={t("screens.feedback.sent.title")} description={t("screens.feedback.sent.description")}>
            <ActionButton variant="brandSolid" size="large" onClick={() => navigate("/my")} data-testid="back-to-my">
              {t("screens.feedback.sent.back-to-my")}
            </ActionButton>
            <ActionButton variant="neutralWeak" size="large" onClick={() => { setText(""); setSent(false); void api.saveFeedbackDraft(""); }} data-testid="write-another">
              {t("screens.feedback.sent.write-another")}
            </ActionButton>
          </EmptyState>
        </div>
      </SubShell>
    );

  return (
    <SubShell title={t("screens.feedback.default.screen-title")}>
      <div className="feedback__page">
        <div className="screen screen--col feedback" data-kb-short={kb !== null && kb < 368 ? "" : undefined}>
          <div className="feedback__group">
          {phase === "active" && (
            <Text as="p" id={NOTICE_ID} textStyle="t3Regular" color="fg.neutralMuted" className="feedback__notice" data-testid={NOTICE_ID}>
              <Text as="span" textStyle="t3Bold" color="fg.neutral" className="feedback__notice-tag">
                {t("screens.feedback.default.event-notice-tag")}
              </Text>
              {t("screens.feedback.default.event-notice-body")}
            </Text>
          )}
          <Field.Root invalid={failed} ref={block} className="feedback__field">
            <TextField.Root size="large">
              <TextField.Textarea
                placeholder={t("screens.feedback.default.feedback-placeholder")}
                aria-label={t("screens.feedback.default.screen-title")}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setFailed(false);
                  void api.saveFeedbackDraft(e.target.value);
                }}
                onFocus={onFocus}
                onBlur={onBlur}
                data-testid="feedback-field"
              />
            </TextField.Root>
            <Field.Footer>
              {failed ? <Field.ErrorMessage>{t("screens.feedback.filled.send-error")}</Field.ErrorMessage> : !filled ? <Field.Description>{t("screens.feedback.default.feedback-helper")}</Field.Description> : null}
            </Field.Footer>
          </Field.Root>
          </div>
          <div className="feedback__survey">
            <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" className="feedback__survey-hint" data-testid="feedback-survey-hint">
              {t(`screens.feedback.${filled ? "filled" : "default"}.survey-hint`)}
            </Text>
            <List.Root className="feedback__survey-list">
              <List.Item className="feedback__survey-li">
                <a className="feedback__survey-entry" {...surveyLinkProps("feedback")} data-testid="feedback-survey-entry">
                  <List.Content>
                    <List.Title className="feedback__survey-title">{t("common.survey.entry-name")}</List.Title>
                  </List.Content>
                  <span className="feedback__survey-suffix">
                    <span className="feedback__survey-value" data-testid="feedback-survey-time">
                      {t("common.survey.entry-time")}
                    </span>
                    <span className="feedback__survey-ext" aria-hidden="true">
                      {GlyphExternal}
                    </span>
                  </span>
                </a>
              </List.Item>
            </List.Root>
          </div>
        </div>
        <StickyActionBar>
          <ActionButton variant="brandSolid" size="large" disabled={!filled || sending} onClick={() => void submit()} data-testid="submit-feedback">
            {filled ? t("screens.feedback.filled.submit-feedback") : t("screens.feedback.default.write-feedback")}
          </ActionButton>
        </StickyActionBar>
      </div>
    </SubShell>
  );
}
