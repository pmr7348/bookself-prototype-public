import { ActionButton, Checkbox, Chip, Field, HelpBubble, Icon, ImageFrame, InlineBanner, List, PageBanner, Portal, ProgressCircle, ResponsiveDialog, Text, TextField } from "@seed-design/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell, REGISTER_RESET } from "../../app/AppShell";
import { MainTopBar } from "../../components/custom/MainTopBar/MainTopBar";
import { useToast } from "../../app/ToastProvider";
import { BarcodeScanner } from "../../components/custom/BarcodeScanner/BarcodeScanner";
import { BookCard } from "../../components/custom/BookCard/BookCard";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { FirstSuccessStage } from "../../components/custom/FirstSuccessStage/FirstSuccessStage";
import { ListSourceNote } from "../../components/custom/ListSourceNote/ListSourceNote";
import { StickyActionBar } from "../../components/custom/StickyActionBar/StickyActionBar";
import { api, ApiError } from "../../lib/api";
import { t } from "../../lib/content";
import { NO_ALT } from "../../lib/decorative";
import { fallbackWhenNoCamera } from "../../lib/dataSource";
import { GlyphClose } from "../../lib/glyphs";
import { motionOff, tokenMs, useFlip } from "../../lib/hooks";
import { learnHistory, recordFirstStep, stopFirstSteps } from "../../lib/firstStep";
import { ownershipLabel } from "../../lib/labels";
import { navigate, useOverlayBack } from "../../lib/router";
import { stagger } from "../../lib/stagger";
import type { Book, Ownership, RegisterSession } from "../../lib/types";
import { ManageSheet } from "../_shared/BookManage";
import { useBookManage, type ManageEvent } from "../_shared/useBookManage";
import "./register.css";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";

/** 이미 대기에 있는 책을 알린 뒤 스캐너가 다시 인식을 시작하기까지 쉬는 시간 */
const RESCAN_PAUSE_MS = 2000;

type Phase = RegisterSession["phase"];
type Lookup = { status: "idle" } | { status: "loading"; isbn: string } | { status: "not-found"; isbn: string } | { status: "error"; isbn: string } | { status: "already"; book: Book };

type BulkChoice = { id: string; ownership: Ownership; status: Book["status"]; label: string };
const BULK_CHOICES: BulkChoice[] = [
  { id: "own-done", ownership: "own", status: "done", label: "screens.register.bulk-select.bulk-status-own-done" },
  { id: "own-before", ownership: "own", status: "before", label: "screens.register.bulk-select.bulk-status-own-before" },
  { id: "borrowed", ownership: "borrowed", status: "renting", label: "screens.register.bulk-select.bulk-status-borrowed" },
  { id: "wish", ownership: "wish", status: null, label: "screens.register.bulk-select.bulk-status-wish" },
];

/** ISBN 직접 입력 — 한 칸 + 확인 */
function IsbnForm({ label, placeholder, hint, submitLabel, onSubmit, testIds, autoFocus = false }: { label: string; placeholder: string; hint?: string; submitLabel: string; onSubmit: (isbn: string) => void; testIds: { input: string; submit: string }; autoFocus?: boolean }) {
  const [value, setValue] = useState("");
  return (
    <form
      className="reg__isbn"
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onSubmit(value.trim());
        // 조회를 보낸 뒤 입력칸을 비운다 — 등록하고 돌아왔을 때 앞 ISBN 이 남아 있지 않게 (Q-19)
        setValue("");
      }}
    >
      <Field.Root>
        <Field.Label>{label}</Field.Label>
        <TextField.Root size="large">
          <TextField.Input inputMode="numeric" placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} data-testid={testIds.input} autoFocus={autoFocus} />
        </TextField.Root>
        {hint && (
          <Field.Footer>
            <Field.Description>{hint}</Field.Description>
          </Field.Footer>
        )}
      </Field.Root>
      <ActionButton type="submit" variant="brandSolid" size="large" data-testid={testIds.submit}>
        {submitLabel}
      </ActionButton>
    </form>
  );
}

export default function RegisterScreen() {
  const [, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>("scan");
  const [camera, setCamera] = useState<"ready" | "denied">("ready");
  // 화면 상태는 permission-denied 하나 — 원인(권한 거부 · 열 수 없음)은 「카메라 다시 쓰기」 도움말 본문만 가른다
  const [cameraCause, setCameraCause] = useState<"denied" | "unavailable">("denied");
  const [queue, setQueue] = useState<Book[]>([]);
  const [lookup, setLookup] = useState<Lookup>({ status: "idle" });
  const [isbnOpen, setIsbnOpen] = useState(false);
  const [rescan, setRescan] = useState(0);
  const [bulkCount, setBulkCount] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [choice, setChoice] = useState<BulkChoice | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  // 일괄 등록 결과 — 이미 서재에 있어 건너뛴 권수 · 되돌릴 묶음 번호(그 묶음 하나, 한 번만 · PQ-13) · 실패 안내 · 처리 중(연타 방지 · Q-13)
  const [bulkSkipped, setBulkSkipped] = useState(0);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [bulkFailed, setBulkFailed] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const bulkBusyRef = useRef(false);
  const undoBusyRef = useRef(false);
  const addedRef = useRef<string[]>([]);
  const toast = useToast();
  // 측정(첫 등록 단계): 이 화면이 열릴 때 등록 이력 여부를 알아 둔다 · 마지막 입력 길(스캔 · 직접 입력)
  const viaRef = useRef<"scan" | "isbn-manual">("scan");
  useEffect(() => learnHistory(), []);
  // 측정: 카메라를 못 써서 ISBN 직접 입력이 바로 열린 화면(permission-denied)
  useEffect(() => {
    if (camera === "denied") recordFirstStep("isbn_manual_open", "register", undefined, { oncePerSession: true });
  }, [camera]);
  const queueRef = useRef<Book[]>([]);
  queueRef.current = queue;
  // 대기에서 빼는 중인 항목(오른쪽으로 밀리며 나간다) · 일괄 등록 전 모습(되돌리면 같은 선택 · 순서로 돌아온다)
  const [removing, setRemoving] = useState<string[]>([]);
  const preBulk = useRef<{ queue: Book[]; selected: string[]; choice: BulkChoice | null } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useOverlayBack(choosing, () => setChoosing(false));
  useOverlayBack(helpOpen, () => setHelpOpen(false));
  // 등록 대기 열기를 history 항목으로 쌓는다 — 기기 뒤로 = 스캐너로 (rv-70)
  // 일괄 선택은 그 위에 한 칸 더 쌓는다 — 기기 뒤로 = 화면 ‹ 와 같이 대기 목록으로 (rv-76)
  const queueOpen = (phase === "queue" || phase === "bulk-select") && queue.length > 0;
  useOverlayBack(queueOpen, () => setPhase("scan"));
  useOverlayBack(phase === "bulk-select", () => setPhase("queue"));
  const later = (fn: () => void) => window.setTimeout(fn, motionOff() ? 0 : tokenMs("--seed-duration-d4", 200));

  const onEvent = useCallback(
    (e: ManageEvent) => {
      if (e.type === "registered") {
        setQueue((q) => q.filter((b) => b.id !== e.book.id));
        if (e.first) {
          setPhase("first-success");
          recordFirstStep("first_register_done", "register", viaRef.current);
          stopFirstSteps();
        }
      }
      // 이미 서재에 있는 책 창의 값이 바뀌면 안내 화면의 카드도 같은 값으로 — 옛 값으로 다시 열어 덮어쓰지 않게 (Q-02)
      if (e.type === "patched" || e.type === "restored") setLookup((l) => (l.status === "already" && l.book.id === e.book.id ? { status: "already", book: e.book } : l));
      // 안내 화면의 책을 삭제하면 안내 · 카드도 사라진다 — 지워진 책을 창으로 편집하지 않게 (Q-14)
      if (e.type === "removed") setLookup((l) => (l.status === "already" && l.book.id === e.id ? { status: "idle" } : l));
      // 오래된 화면에서 이미 서재에 있는 책을 등록하려 했다 — 대기에서 뺀다(서버도 뺀다). 현재 값으로 연 창이 안내한다 (PQ-10)
      if (e.type === "already") setQueue((q) => q.filter((b) => b.id !== e.book.id));
      // 한 권 등록이 실패해 대기에 담겼다 — 훅이 대기에 저장했고 화면 목록에도 담는다 (PQ-18)
      if (e.type === "queued") setQueue((q) => (q.some((b) => b.id === e.book.id) ? q : [...q, e.book]));
      if (e.type === "dismissed") {
        // 소유 상태를 고르지 않고 창을 닫은 책(X · 바깥 · 끌기 · 뒤로 · 화면 이동 모두)은 등록 대기에 담긴다 — 말없이 쌓이지 않게 알린다 (ft-15 · PQ-14)
        const already = queueRef.current.some((b) => b.id === e.book.id);
        void api.queueAdd(e.book);
        setQueue((q) => (q.some((b) => b.id === e.book.id) ? q : [...q, e.book]));
        if (!already) later(() => toast.show({ message: t("common.toast.queue-added"), action: t("common.toast.queue-added-action"), testId: "queue-added-toast", onAction: () => setPhase("queue") }));
      }
    },
    [toast],
  );
  const manage = useBookManage({ onEvent, onViewQueue: () => setPhase("queue") });

  const startLookup = useCallback(
    (raw: string) => {
      const isbn = raw.replace(/[-\s]/g, "");
      setLookup({ status: "loading", isbn });
      api
        .lookupIsbn(isbn)
        .then((res) => {
          if (res.alreadyRegistered) setLookup({ status: "already", book: res.book });
          else if (queueRef.current.some((b) => b.id === res.book.id)) {
            // 이미 등록 대기에 있는 책 — 창을 다시 열지 않고 알린 뒤 스캐너를 잇는다 (Q-18 · 서재 확인이 먼저)
            setLookup({ status: "idle" });
            setIsbnOpen(false);
            toast.show({ message: t("common.toast.already-in-queue"), action: t("common.toast.already-in-queue-action"), testId: "already-in-queue-toast", onAction: () => setPhase("queue") });
            // 같은 책이 아직 프레임 안에 있어도 알림이 연달아 뜨지 않게 잠깐 쉬었다가 인식을 다시 시작한다
            window.setTimeout(() => setRescan((n) => n + 1), RESCAN_PAUSE_MS);
          } else {
            setLookup({ status: "idle" });
            setIsbnOpen(false);
            manage.open(res.book);
          }
        })
        .catch((e) => setLookup(e instanceof ApiError && e.status === 404 ? { status: "not-found", isbn } : { status: "error", isbn }));
    },
    [manage.open, toast],
  );

  useEffect(() => {
    api
      .registerSession()
      .then((s) => {
        setCamera(s.camera);
        setQueue(s.queue);
        if (s.phase === "bulk-error") {
          // 일괄 등록이 실패한 모습 — 선택 · 지정한 상태는 그대로 두고 안내와 다시 시도를 보인다
          setPhase("bulk-select");
          setSelected(new Set(s.queue.map((b) => b.id)));
          setChoice(BULK_CHOICES[0]);
          setBulkFailed(true);
        } else setPhase(s.phase);
        setBulkCount(s.bulkCount);
        setBulkSkipped(s.bulkSkipped ?? 0);
        setBatchId(s.bulkBatchId ?? null);
        setReady(true);
        if (s.pendingIsbn) startLookup(s.pendingIsbn);
      })
      .catch(() => setReady(true));
  }, [startLookup]);

  // 등록 탭을 다시 누르면 스캔 대기로
  useEffect(() => {
    const reset = () => {
      setPhase("scan");
      setLookup({ status: "idle" });
      setIsbnOpen(false);
    };
    window.addEventListener(REGISTER_RESET, reset);
    return () => window.removeEventListener(REGISTER_RESET, reset);
  }, []);

  // 일괄 등록 되돌리기 — 이 완료 화면의 그 묶음 하나만, 한 번만 (PQ-13). 완료 화면 안 한 곳에서만 말한다 (제목과 같은 말을 스낵바로 또 하지 않는다 · rv-15)
  const undoBulk = async () => {
    if (!batchId || undoBusyRef.current) return;
    undoBusyRef.current = true;
    try {
      await api.bulkUndo(batchId);
      const s2 = await api.registerSession();
      // 방금 선택 · 고른 상태 · 스캔한 차례를 그대로 되살린다 — 처음부터 다시 하지 않는다 (ft-19). 이미 서재에 있어 건너뛴 책은 대기로 돌아오지 않는다
      const keep = preBulk.current;
      if (keep) {
        const added = new Set(addedRef.current);
        setQueue(keep.queue.filter((b) => !keep.selected.includes(b.id) || added.has(b.id)));
        setSelected(new Set(keep.selected.filter((id) => added.has(id))));
        setChoice(keep.choice);
      } else {
        setQueue(s2.queue);
        setSelected(new Set(s2.queue.map((b) => b.id)));
        setChoice(null);
      }
      setBatchId(null);
      setPhase("bulk-select");
      later(() => toast.show({ message: t("screens.register.bulk-select.bulk-undone-toast"), testId: "bulk-undone-toast" }));
    } catch {
      // 되돌리지 못했다 — 완료 화면과 「되돌리기」는 그대로 남고 같은 묶음 번호로 다시 시도한다 (Q-12)
      toast.show({ message: t("common.toast.undo-error"), action: t("common.toast.undo-error-action"), testId: "undo-error-toast", onAction: () => void undoBulk() });
    } finally {
      undoBusyRef.current = false;
    }
  };

  /** 대기에서 뺀다 — 오른쪽으로 밀리며 나가고(d4) 뒤 항목이 올라온다. 토스트의 되돌리기는 원래 자리로 되돌린다 (ft-20 · ft-23) */
  const removeFromQueue = (b: Book) => {
    const index = queueRef.current.findIndex((x) => x.id === b.id);
    setRemoving((r) => [...r, b.id]);
    void api.queueRemove(b.id);
    later(() => {
      setQueue((q) => q.filter((x) => x.id !== b.id));
      setRemoving((r) => r.filter((x) => x !== b.id));
    });
    toast.show({
      message: t("screens.register.queue.queue-removed-toast"),
      action: t("screens.register.queue.queue-removed-toast-undo"),
      testId: "queue-removed-toast",
      onAction: () => {
        // 원래 차례로 — 모의는 그 자리 번호 · 실제는 빼기 전 added_at (Q-25)
        void api.queueAdd(b, Math.max(0, index));
        setQueue((q) => (q.some((x) => x.id === b.id) ? q : [...q.slice(0, index), b, ...q.slice(index)]));
      },
    });
  };
  useFlip(listRef, queue.map((b) => b.id).join(), "queue");

  const toBooks = async (tab: Ownership = "own") => {
    await api.saveView({ tab, filter: null });
    navigate("/books");
  };

  // ── 연출 화면 (전체 화면) ─────────────────────────────
  if (phase === "first-success")
    return (
      <div className="shell shell--bare">
        <main className="shell__main">
          <FirstSuccessStage
            variant="first"
            testId="first-success-stage"
            title={t("screens.register.first-success.title")}
            description={t("screens.register.first-success.description")}
            primaryLabel={t("screens.register.first-success.continue-register")}
            onPrimary={() => setPhase("scan")}
            secondaryLabel={t("screens.register.first-success.view-in-books")}
            onSecondary={() => void toBooks()}
          />
        </main>
      </div>
    );

  if (phase === "bulk-done") {
    // 이미 서재에 있어 건너뛴 책이 있으면 같은 완료 연출에 건너뜀 안내 · 새로 넣은 책이 0권이면 제목만 다르고 되돌릴 것이 없다 (PQ-09)
    const partial = bulkSkipped > 0;
    const undoable = bulkCount > 0 && !!batchId;
    const group = partial ? "bulk-done-partial" : "bulk-done";
    const title = !partial
      ? t("screens.register.bulk-done.title", { count: bulkCount })
      : bulkCount > 0
        ? t("screens.register.bulk-done-partial.title", { count: bulkCount, skipped: bulkSkipped })
        : t("screens.register.bulk-done-partial.title-all-skipped", { skipped: bulkSkipped });
    return (
      <div className="shell shell--bare">
        <main className="shell__main">
          <FirstSuccessStage
            variant="bulk"
            testId="bulk-done-stage"
            title={title}
            description={t(`screens.register.${group}.description`)}
            primaryLabel={t(`screens.register.${group}.view-in-books`)}
            onPrimary={() => void toBooks(choice?.ownership ?? "own")}
            secondaryLabel={undoable ? t(`screens.register.${group}.undo-toast-action`) : undefined}
            onSecondary={() => void undoBulk()}
            secondaryTestId="undo-toast"
            note={undoable ? t(`screens.register.${group}.undo-limit-note`) : undefined}
            footnote={<ListSourceNote />}
          />
        </main>
      </div>
    );
  }

  // ── 일괄 선택 ─────────────────────────────────────────
  if (phase === "bulk-select") {
    const ids = [...selected].filter((id) => queue.some((b) => b.id === id));
    const allOn = queue.length > 0 && ids.length === queue.length;
    const registerBulk = async () => {
      // 처리 중에는 다시 눌러도 요청이 한 번만 나간다 (Q-13)
      if (!choice || bulkBusyRef.current) return;
      bulkBusyRef.current = true;
      setBulkBusy(true);
      preBulk.current = { queue, selected: ids, choice };
      try {
        const res = await api.bulkRegister(ids, choice.ownership, choice.status);
        addedRef.current = res.addedIds;
        setBulkCount(res.count);
        setBulkSkipped(res.skipped);
        setBatchId(res.batchId);
        setBulkFailed(false);
        setQueue((q) => q.filter((b) => !ids.includes(b.id)));
        setPhase("bulk-done");
        // 측정: 일괄 등록으로 첫 등록 — 1권 이상 들어갔을 때만(등록 이력이 없는 동안만 기록됨)
        if (res.count > 0) {
          recordFirstStep("first_register_done", "register", "bulk");
          stopFirstSteps();
        }
      } catch {
        // 선택 · 상태는 그대로 두고 안내와 다시 시도를 보인다 (Q-13)
        setBulkFailed(true);
      } finally {
        bulkBusyRef.current = false;
        setBulkBusy(false);
      }
    };
    return (
      // 일괄 선택 · 일괄 오류는 모바일 · 768 에서 하단 바가 없다(막대 자리 · 일괄 선택을 떠나는 버튼이 미끄러져 들어오지 않게) · 1024 사이드바는 유지 (design-rules 0-13f · pc-230)
      <AppShell current="register" sub>
        <div className="screen screen--bar reg reg--grow">
          <MainTopBar
            variant="back"
            title={t("screens.register.bulk-select.title")}
            backLabel={t("screens.register.bulk-select.back-aria")}
            backTestId="bulk-back"
            onBack={() => setPhase("queue")}
            below={
              bulkFailed ? (
                <div className="reg__bulk-notice" data-testid="bulk-error-notice" role="alert">
                  <PageBanner.Root variant="weak" tone="warning">
                    <PageBanner.Content>
                      <PageBanner.Body>
                        <PageBanner.Title>{t("screens.register.bulk-error.title")}</PageBanner.Title>
                        <PageBanner.Description>{t("screens.register.bulk-error.description")}</PageBanner.Description>
                      </PageBanner.Body>
                    </PageBanner.Content>
                  </PageBanner.Root>
                </div>
              ) : undefined
            }
          />
          <div className="reg__bulkbar">
            <Checkbox.Root
              className="reg__check"
              variant="square"
              tone="neutral"
              checked={allOn}
              onCheckedChange={(c) => setSelected(c ? new Set(queue.map((b) => b.id)) : new Set())}
              data-testid="select-all"
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control>
                <Checkbox.Indicator checked={<CheckGlyph />} />
              </Checkbox.Control>
              <Checkbox.Label>{t("screens.register.bulk-select.select-all")}</Checkbox.Label>
            </Checkbox.Root>
            <Text as="span" className="num" textStyle="t4Medium" color="fg.neutralMuted">
              {t("screens.register.bulk-select.selected-count", { count: ids.length })}
            </Text>
          </div>
          <List.Root className="reg__list">
            {queue.map((b, i) => (
              <List.Item key={b.id} style={stagger(Math.min(i, 8), "d1", "d3")} data-selected={selected.has(b.id) ? "" : undefined}>
                <Checkbox.Root className="reg__check" variant="square" tone="neutral" checked={selected.has(b.id)} onCheckedChange={(c) => setSelected((s) => { const n = new Set(s); if (c) n.add(b.id); else n.delete(b.id); return n; })} data-testid="bulk-checkbox">
                  <Checkbox.HiddenInput />
                  <Checkbox.Control>
                    <Checkbox.Indicator checked={<CheckGlyph />} />
                  </Checkbox.Control>
                </Checkbox.Root>
                <div className="reg__cover">
                  <ImageFrame {...NO_ALT} src={b.coverUrl ?? ""} ratio={400 / 580} borderRadius="r1" fallback={<span className="reg__nocover" />} />
                </div>
                <List.Content>
                  <List.Title>{b.title}</List.Title>
                  <List.Detail>{choice && selected.has(b.id) ? t(choice.label) : b.author}</List.Detail>
                </List.Content>
              </List.Item>
            ))}
          </List.Root>
          <ListSourceNote />
        </div>
        <StickyActionBar row={!!choice}>
            {choice ? (
              <>
                <ActionButton variant="neutralWeak" size="large" className="sticky-action__aux" onClick={() => setChoosing(true)} data-testid="bulk-change-status">
                  {t("screens.register.bulk-select.change-status")}
                </ActionButton>
                {bulkFailed ? (
                  // 실패 뒤: 「n권 등록」 자리가 「다시 시도」로 바뀐다 — 강조 버튼은 하나 · 처리 중에는 같은 크기에 진행 원(연타 무시)
                  <ActionButton variant="brandSolid" size="large" className="sticky-action__main" aria-busy={bulkBusy || undefined} disabled={ids.length === 0} onClick={() => void registerBulk()} data-testid="retry-bulk">
                    {bulkBusy ? (
                      <ProgressCircle.Root tone="staticWhite" size="24" aria-hidden="true">
                        <ProgressCircle.Track />
                        <ProgressCircle.Range />
                      </ProgressCircle.Root>
                    ) : (
                      t("screens.register.bulk-error.retry-bulk")
                    )}
                  </ActionButton>
                ) : (
                  <ActionButton variant="brandSolid" size="large" className="sticky-action__main" aria-busy={bulkBusy || undefined} disabled={ids.length === 0} onClick={() => void registerBulk()} data-testid="bulk-register-button">
                    {t("screens.register.bulk-select.bulk-register-button", { count: ids.length })}
                  </ActionButton>
                )}
              </>
            ) : (
              <ActionButton variant="brandSolid" size="large" disabled={ids.length === 0} onClick={() => setChoosing(true)} data-testid="bulk-apply-button">
                {t("screens.register.bulk-select.apply-bulk-status")}
              </ActionButton>
            )}
        </StickyActionBar>
        <ResponsiveDialog.Root open={choosing} onOpenChange={setChoosing}>
          <Portal>
          <ResponsiveDialog.Backdrop />
          <ResponsiveDialog.Positioner>
            <ResponsiveDialog.Content data-testid="bulk-status-sheet">
              <ResponsiveDialog.Handle />
              <ResponsiveDialog.CloseButton aria-label={t("common.action.close")}>
                {GlyphClose}
              </ResponsiveDialog.CloseButton>
              <ResponsiveDialog.Body>
                <div className="sheet-frame">
                <ResponsiveDialog.Title className="sheet-title">{t("screens.register.bulk-select.bulk-status-sheet-title")}</ResponsiveDialog.Title>
                <div className="reg__choices">
                  {BULK_CHOICES.map((c) => (
                    <Chip.Root
                      key={c.id}
                      variant="solid"
                      size="large"
                      aria-pressed={choice?.id === c.id}
                      data-checked={choice?.id === c.id ? "" : undefined}
                      data-testid={`bulk-status-${c.id}`}
                      onClick={() => {
                        setChoice(c);
                        setChoosing(false);
                      }}
                    >
                      <Chip.Label data-checked={choice?.id === c.id ? "" : undefined}>{t(c.label)}</Chip.Label>
                    </Chip.Root>
                  ))}
                </div>
                </div>
              </ResponsiveDialog.Body>
            </ResponsiveDialog.Content>
          </ResponsiveDialog.Positioner>
          </Portal>
        </ResponsiveDialog.Root>
      </AppShell>
    );
  }

  // ── 등록 대기 ─────────────────────────────────────────
  if (phase === "queue" && queue.length > 0)
    return (
      <AppShell current="register">
        <div className="screen screen--bar reg">
          <MainTopBar
            variant="back"
            title={t("screens.register.queue.queue-title")}
            backLabel={t("screens.register.bulk-select.back-aria")}
            backTestId="queue-back"
            onBack={() => setPhase("scan")}
            right={
              <Text as="span" className="num main-topbar__right" textStyle="t4Medium" color="fg.neutralMuted">
                {t("screens.register.queue.queue-remaining", { count: queue.length })}
              </Text>
            }
          />
          <List.Root className="reg__list" ref={listRef}>
            {queue.map((b, i) => (
              <List.Item key={b.id} className="reg__row" data-flip={b.id} data-removing={removing.includes(b.id) ? "" : undefined}>
                <div className="reg__cover">
                  <ImageFrame {...NO_ALT} src={b.coverUrl ?? ""} ratio={400 / 580} borderRadius="r1" fallback={<span className="reg__nocover" />} />
                </div>
                <List.Content>
                  <List.Title>{b.title}</List.Title>
                  <List.Detail>{b.author}</List.Detail>
                </List.Content>
                <List.Suffix className="reg__suffix">
                  <ActionButton variant="ghost" size="medium" layout="iconOnly" className="reg__x" aria-label={t("screens.register.queue.queue-remove")} onClick={() => removeFromQueue(b)} data-testid={i === 0 ? "queue-remove-first" : "queue-remove"}>
                    <Icon svg={GlyphClose} />
                  </ActionButton>
                  <ActionButton variant="neutralWeak" size="medium" className="reg__assign" onClick={() => manage.open(b)} data-testid={i === 0 ? "queue-item-first" : undefined}>
                    {t("screens.register.queue.assign-ownership")}
                  </ActionButton>
                </List.Suffix>
              </List.Item>
            ))}
          </List.Root>
          <ListSourceNote />
          <ActionButton variant="neutralOutline" size="medium" className="reg__bulk" onClick={() => { setSelected(new Set()); setChoice(null); setPhase("bulk-select"); }} data-testid="bulk-entry">
            {t("screens.register.queue.bulk-entry")}
          </ActionButton>
        </div>
        <ManageSheet ctl={manage} />
      </AppShell>
    );

  // ── 스캔 · ISBN 직접 입력 · 조회 결과 ─────────────────
  const denied = camera === "denied";
  const looking = lookup.status === "loading";
  const submit = (isbn: string) => {
    viaRef.current = "isbn-manual";
    startLookup(isbn);
  };

  // 카메라가 보이는 상태(default · loading) = 바가 미리보기 위에 얹힌다 (design-rules 0-4d)
  const cameraOn = lookup.status !== "not-found" && lookup.status !== "error" && lookup.status !== "already" && !denied;
  const scanner = (
    <BarcodeScanner hint={t("screens.register.default.scanner-guide")} detected={looking} resumeKey={rescan} onGranted={() => recordFirstStep("camera_permission_result", "register", "granted", { oncePerSession: true })} onDetect={(isbn) => {
        viaRef.current = "scan";
        startLookup(isbn);
      }} onDenied={() => {
        recordFirstStep("camera_permission_result", "register", "denied", { oncePerSession: true });
        setCameraCause("denied");
        setCamera("denied");
      }}
      onUnavailable={
        fallbackWhenNoCamera
          ? () => {
              setCameraCause("unavailable");
              setCamera("denied");
            }
          : undefined
      } />
  );

  let body;
  if (lookup.status === "not-found")
    body = (
      <div className="reg__flow">
        <StateIllustration art="register--not-found" className="reg__art" />
        <InlineBanner.Root variant="warningWeak" data-testid="not-found-banner">
          <InlineBanner.Content>
            <InlineBanner.Title>{t("screens.register.not-found.not-found-title")}</InlineBanner.Title>
            <InlineBanner.Description>{t("screens.register.not-found.not-found-description")}</InlineBanner.Description>
          </InlineBanner.Content>
        </InlineBanner.Root>
        <IsbnForm label={t("screens.register.not-found.isbn-label")} placeholder={t("screens.register.not-found.isbn-placeholder")} submitLabel={t("screens.register.not-found.enter-isbn")} onSubmit={submit} testIds={{ input: "isbn-input", submit: "enter-isbn" }} />
      </div>
    );
  else if (lookup.status === "error")
    body = (
      <div className="reg__flow">
        <EmptyState compact testId="lookup-error-banner" art={<StateIllustration art="state--error" />} title={t("screens.register.error.title")} description={t("screens.register.error.description")}>
          <div className="reg__error-actions">
            <ActionButton variant="brandSolid" size="large" onClick={() => startLookup(lookup.isbn)} data-testid="retry-lookup">
              {t("screens.register.error.retry-lookup")}
            </ActionButton>
            <ActionButton variant="neutralWeak" size="large" onClick={() => setLookup({ status: "idle" })} data-testid="scan-next">
              {t("screens.register.error.scan-next")}
            </ActionButton>
          </div>
        </EmptyState>
      </div>
    );
  else if (lookup.status === "already") {
    const book = lookup.book;
    // 스캐너가 사라진 화면이 막다른 길이 되지 않게 하단 막대에 주(상태 확인하기) 위 · 보조(다른 책 스캔) 아래 (ft-16)
    return (
      <AppShell current="register">
        <div className="screen screen--bar reg reg--grow">
          <MainTopBar title={t("screens.register.default.screen-title")} />
          <div className="reg__flow">
            <InlineBanner.Root variant="informativeWeak" data-testid="already-banner">
              <InlineBanner.Content>
                <InlineBanner.Title>{t("screens.register.already-registered.already-title")}</InlineBanner.Title>
                <InlineBanner.Description>{t("screens.register.already-registered.already-description")}</InlineBanner.Description>
              </InlineBanner.Content>
            </InlineBanner.Root>
            <ul className="reg__one">
              <BookCard book={book} ownershipBadge={book.ownership ? ownershipLabel(book.ownership) : undefined} oneLinerLine onOpen={() => manage.open(book)} testId="registered-card" />
            </ul>
          </div>
        </div>
        <StickyActionBar aboveNav>
          <ActionButton variant="brandSolid" size="large" onClick={() => manage.open(book)} data-testid="open-book-manage">
            {t("screens.register.already-registered.open-book-manage")}
          </ActionButton>
          <ActionButton variant="neutralWeak" size="large" onClick={() => setLookup({ status: "idle" })} data-testid="scan-next">
            {t("screens.register.already-registered.scan-next")}
          </ActionButton>
        </StickyActionBar>
        <ManageSheet ctl={manage} />
      </AppShell>
    );
  } else if (denied)
    body = (
      <div className="reg__flow">
        <StateIllustration art="register--camera-denied" className="reg__art" />
        <InlineBanner.Root variant="informativeWeak" data-testid="camera-denied-banner">
          <InlineBanner.Content>
            <InlineBanner.Title>{t("screens.register.permission-denied.camera-denied-title")}</InlineBanner.Title>
            <InlineBanner.Description>{t("screens.register.permission-denied.camera-denied-description")}</InlineBanner.Description>
          </InlineBanner.Content>
        </InlineBanner.Root>
        <IsbnForm label={t("screens.register.permission-denied.isbn-label")} placeholder={t("screens.register.permission-denied.isbn-placeholder")} hint={t("screens.register.permission-denied.isbn-hint")} submitLabel={t("screens.register.permission-denied.submit-isbn")} onSubmit={submit} testIds={{ input: "isbn-input", submit: "isbn-submit" }} />
        <HelpBubble.Root open={helpOpen} onOpenChange={setHelpOpen} placement="bottom">
          <HelpBubble.Trigger asChild>
            <ActionButton variant="ghost" size="small" className="reg__help" data-testid="camera-help-button">
              {t("screens.register.permission-denied.camera-help-button")}
            </ActionButton>
          </HelpBubble.Trigger>
          <HelpBubble.PositionerPortal>
            <HelpBubble.Content data-testid="camera-help-popover">
              <HelpBubble.Arrow>
                <HelpBubble.ArrowTip />
              </HelpBubble.Arrow>
              <HelpBubble.Body>
                <HelpBubble.Title>{t("screens.register.permission-denied.camera-help-popover-title")}</HelpBubble.Title>
                <HelpBubble.Description>{t(cameraCause === "unavailable" ? "screens.register.permission-denied.camera-unavailable-popover-body" : "screens.register.permission-denied.camera-help-popover-body")}</HelpBubble.Description>
              </HelpBubble.Body>
            </HelpBubble.Content>
          </HelpBubble.PositionerPortal>
        </HelpBubble.Root>
        {queue.length > 0 && (
          <ActionButton variant="neutralOutline" size="medium" className="reg__queue-entry" onClick={() => setPhase("queue")} data-testid="queue-entry">
            {t("screens.register.default.queue-entry", { count: queue.length })}
          </ActionButton>
        )}
      </div>
    );
  else
    body = (
      <div className="reg__flow">
        {looking ? (
          <div className="reg__lookup" role="status">
            <ProgressCircle.Root tone="neutral" size="24" aria-hidden="true"><ProgressCircle.Track /><ProgressCircle.Range /></ProgressCircle.Root>
            <Text as="p" textStyle="t4Medium" color="fg.neutralMuted">
              {t("screens.register.loading.lookup-status")}
            </Text>
          </div>
        ) : isbnOpen ? (
          <IsbnForm autoFocus label={t("screens.register.default.isbn-label")} placeholder={t("screens.register.default.isbn-placeholder")} hint={t("screens.register.default.isbn-hint")} submitLabel={t("screens.register.default.isbn-submit")} onSubmit={submit} testIds={{ input: "isbn-input", submit: "isbn-submit" }} />
        ) : (
          <ActionButton variant="neutralWeak" size="large" className="reg__direct" onClick={() => {
            recordFirstStep("isbn_manual_open", "register", undefined, { oncePerSession: true });
            setIsbnOpen(true);
          }} data-testid="isbn-entry-button">
            {t("screens.register.default.isbn-direct-button")}
          </ActionButton>
        )}
        {queue.length > 0 && !looking && (
          <ActionButton variant="neutralOutline" size="medium" className="reg__queue-entry" onClick={() => setPhase("queue")} data-testid="queue-entry">
            {t("screens.register.default.queue-entry", { count: queue.length })}
          </ActionButton>
        )}
      </div>
    );

  return (
    <AppShell current="register">
      <div className="screen screen--bar reg">
        <div className="reg__camera">
          <MainTopBar variant={cameraOn ? "camera" : "default"} title={t("screens.register.default.screen-title")} />
          {cameraOn && scanner}
        </div>
        {body}
      </div>
      <ManageSheet ctl={manage} />
    </AppShell>
  );
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 12.5 4 4 8-9" />
    </svg>
  );
}

