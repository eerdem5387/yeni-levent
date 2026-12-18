"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, RotateCcw, XCircle } from "lucide-react";
import { formatScore, levelTestInfo, type PublicLevelQuestion } from "@/lib/level-test/config";
import { validateLevelTestForm } from "@/lib/level-test/validation";
import {
  formatPersonName,
  formatPhoneDisplay,
  sanitizePersonName,
} from "@/lib/form-guards";

type Result = {
  level: string;
  levelLabel: string;
  description: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
} | null;

type Session = {
  id: string;
  studentName: string;
  startedAt: number;
  answers: Record<string, number>;
  /** soru id → doğru şık (işaretlendikten sonra sunucudan gelir) */
  revealed?: Record<string, number>;
  index: number;
};

type Stage = "form" | "exam" | "submitting" | "result";

const STORAGE_KEY = "levent-level-test-session";
const LETTERS = ["A", "B", "C", "D", "E", "F"];

const emptyForm = {
  studentName: "",
  school: "",
  motherName: "",
  motherPhone: "",
  fatherName: "",
  fatherPhone: "",
  kvkkConsent: false,
};

const inputClass =
  "w-full rounded-xl border border-[#d0dae9] bg-white px-4 py-3 text-base outline-none ring-[#1363df]/25 focus:border-[#1363df] focus:ring-2";

function formatClock(totalSeconds: number) {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${String(m).padStart(2, "0")}:${ss}`;
}

export function LevelTestApp({ questions }: { questions: PublicLevelQuestion[] }) {
  const [stage, setStage] = useState<Stage>("form");
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [starting, setStarting] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [resetIn, setResetIn] = useState<number>(levelTestInfo.resetAfterSeconds);
  const submittingRef = useRef(false);
  const [checking, setChecking] = useState<string | null>(null);
  const [checkError, setCheckError] = useState("");

  // Yanlışlıkla sayfa yenilenirse yarım kalan sınavı geri yükle.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Session;
      if (saved?.id && typeof saved.startedAt === "number") {
        queueMicrotask(() => {
          setSession(saved);
          setStage("exam");
        });
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (session && stage === "exam") {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
  }, [session, stage]);

  const resetAll = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    submittingRef.current = false;
    setSession(null);
    setResult(null);
    setSubmitError("");
    setForm(emptyForm);
    setFormError("");
    setResetIn(levelTestInfo.resetAfterSeconds);
    setStage("form");
    window.scrollTo({ top: 0 });
  }, []);

  const submit = useCallback(async () => {
    if (!session || submittingRef.current) return;
    submittingRef.current = true;
    setStage("submitting");
    setSubmitError("");
    try {
      const res = await fetch("/api/seviye-tespit/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id, answers: session.answers }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok && res.status !== 409) {
        throw new Error(body.error || "Sonuç gönderilemedi.");
      }
      sessionStorage.removeItem(STORAGE_KEY);
      setResult(body.result ?? null);
      setResetIn(levelTestInfo.resetAfterSeconds);
      setStage("result");
    } catch (err) {
      submittingRef.current = false;
      setSubmitError(err instanceof Error ? err.message : "Bir hata oluştu.");
      setStage("exam");
    }
  }, [session]);

  // İleri sayan sınav sayacı (süre sınırı yok).
  const examRunning = (stage === "exam" || stage === "submitting") && Boolean(session);
  useEffect(() => {
    if (!examRunning) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [examRunning]);

  const elapsed = session ? Math.floor((now - session.startedAt) / 1000) : 0;

  // Sonuç ekranından sonra stant için başa dön.
  useEffect(() => {
    if (stage !== "result") return;
    const timer = window.setInterval(() => {
      setResetIn((v) => {
        if (v <= 1) {
          window.clearInterval(timer);
          resetAll();
          return levelTestInfo.resetAfterSeconds;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, resetAll]);

  async function onStart(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { data, error } = validateLevelTestForm(form);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError("");
    setStarting(true);
    try {
      const res = await fetch("/api/seviye-tespit/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.id) {
        throw new Error(body.error || "Sınav başlatılamadı.");
      }
      setSession({
        id: body.id,
        studentName: data.studentName,
        startedAt: Date.now(),
        answers: {},
        index: 0,
      });
      setNow(Date.now());
      setStage("exam");
      window.scrollTo({ top: 0 });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setStarting(false);
    }
  }

  async function choose(questionId: string, optionIndex: number) {
    if (!session || checking || session.revealed?.[questionId] !== undefined) return;
    setChecking(questionId);
    setCheckError("");
    setSession((s) => (s ? { ...s, answers: { ...s.answers, [questionId]: optionIndex } } : s));
    try {
      const res = await fetch("/api/seviye-tespit/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id, questionId, choice: optionIndex }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || typeof body.correct !== "number") {
        throw new Error(body.error || "Cevap kontrol edilemedi.");
      }
      setSession((s) =>
        s
          ? {
              ...s,
              answers: { ...s.answers, [questionId]: body.choice },
              revealed: { ...s.revealed, [questionId]: body.correct },
            }
          : s,
      );
    } catch (err) {
      setSession((s) => {
        if (!s) return s;
        const answers = { ...s.answers };
        delete answers[questionId];
        return { ...s, answers };
      });
      setCheckError(
        `${err instanceof Error ? err.message : "Bir hata oluştu."} Lütfen tekrar işaretleyin.`,
      );
    } finally {
      setChecking(null);
    }
  }

  function goTo(index: number) {
    setSession((s) => (s ? { ...s, index: Math.min(Math.max(index, 0), questions.length - 1) } : s));
  }

  const setField = (key: keyof typeof emptyForm, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="flex min-h-dvh flex-col bg-[linear-gradient(160deg,#f4f7fb_0%,#e7effc_100%)]">
      <header className="sticky top-0 z-30 border-b border-[#d0dae9]/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Image
            src="/theme/levent-akademik-logo.png"
            alt="Levent Koleji"
            width={90}
            height={90}
            className="h-auto w-auto max-w-[80px]"
            priority
          />
          {examRunning ? (
            <span
              className="inline-flex items-center gap-2 rounded-full border border-[#d0dae9] bg-white px-4 py-2 font-[family-name:var(--font-display)] text-xl font-semibold tabular-nums text-[#082a5e] shadow-sm"
              aria-label="Geçen süre"
            >
              <Clock className="h-5 w-5 text-[#1363df]" aria-hidden />
              {formatClock(elapsed)}
            </span>
          ) : (
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-[#1363df]">
              {levelTestInfo.language}
            </p>
            <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#082a5e] sm:text-base">
              {levelTestInfo.title}
            </p>
          </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {stage === "form" && (
          <form
            onSubmit={onStart}
            noValidate
            className="rounded-3xl border border-[#d0dae9] bg-white p-5 shadow-[0_16px_40px_rgba(8,42,94,0.08)] sm:p-8"
          >
            <p className="text-sm font-medium text-[#1363df]">Hoş geldiniz</p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#082a5e] sm:text-3xl">
              Sınava başlamadan önce bilgilerinizi girin
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#39557e]">
              {questions.length} soruluk test · işaretlediğin cevabın doğru olup olmadığını hemen görürsün; işaretlenen cevap değiştirilemez
            </p>

            <section className="mt-7">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#082a5e]">
                Öğrenci
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block text-[#39557e]">Ad Soyad</span>
                  <input
                    value={form.studentName}
                    onChange={(e) => setField("studentName", sanitizePersonName(e.target.value))}
                    onBlur={() => setField("studentName", formatPersonName(form.studentName))}
                    autoComplete="off"
                    autoCapitalize="words"
                    spellCheck={false}
                    maxLength={60}
                    placeholder="Örn. Ayşe Yılmaz"
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-[#39557e]">Okuduğu Okul</span>
                  <input
                    value={form.school}
                    onChange={(e) => setField("school", e.target.value.slice(0, 120))}
                    autoComplete="off"
                    autoCapitalize="words"
                    maxLength={120}
                    placeholder="Örn. Atatürk Ortaokulu"
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            <section className="mt-7">
              <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-[#082a5e]">
                Veli Bilgileri
              </h2>
              <p className="mb-3 text-xs text-[#39557e]/80">
                En az bir velinin adı ve telefonu zorunludur.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["mother", "Anne"],
                    ["father", "Baba"],
                  ] as const
                ).map(([key, label]) => {
                  const nameKey = `${key}Name` as const;
                  const phoneKey = `${key}Phone` as const;
                  return (
                    <div key={key} className="space-y-3 rounded-2xl bg-[#f4f7fb] p-4">
                      <label className="block text-sm">
                        <span className="mb-1.5 block text-[#39557e]">{label} Ad Soyad</span>
                        <input
                          value={form[nameKey]}
                          onChange={(e) => setField(nameKey, sanitizePersonName(e.target.value))}
                          onBlur={() => setField(nameKey, formatPersonName(form[nameKey]))}
                          autoComplete="off"
                          autoCapitalize="words"
                          spellCheck={false}
                          maxLength={60}
                          className={inputClass}
                        />
                      </label>
                      <label className="block text-sm">
                        <span className="mb-1.5 block text-[#39557e]">{label} Telefon</span>
                        <input
                          value={form[phoneKey]}
                          onChange={(e) => setField(phoneKey, formatPhoneDisplay(e.target.value))}
                          inputMode="tel"
                          autoComplete="off"
                          maxLength={14}
                          placeholder="05xx xxx xx xx"
                          className={inputClass}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </section>

            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-[#d0dae9] bg-[#f8fbff] p-4 text-sm leading-relaxed text-[#39557e] has-[:checked]:border-[#1363df] has-[:checked]:bg-[#e7effc]">
              <input
                type="checkbox"
                checked={form.kvkkConsent}
                onChange={(e) => setField("kvkkConsent", e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#1363df]"
              />
              <span>
                Girdiğim bilgilerin seviye tespit sonucunun paylaşılması ve okul tarafından
                bilgilendirme amacıyla işlenmesine ilişkin{" "}
                <a
                  href="/kvkk-aydinlatma-metni"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#1363df] underline"
                >
                  KVKK Aydınlatma Metni
                </a>
                ’ni okudum.
              </span>
            </label>

            {formError && (
              <p className="mt-5 rounded-xl bg-[#fde8ea] px-4 py-3 text-sm text-[#C0000C]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={starting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1363df] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#2494e4] disabled:opacity-60"
            >
              {starting ? "Hazırlanıyor..." : "Sınava Başla"}
              <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </form>
        )}

        {(stage === "exam" || stage === "submitting") && session && (
          <ExamView
            questions={questions}
            session={session}
            submitting={stage === "submitting"}
            submitError={submitError}
            checking={checking}
            checkError={checkError}
            onChoose={(qid, i) => void choose(qid, i)}
            onGoTo={goTo}
            onSubmit={() => void submit()}
          />
        )}

        {stage === "result" && (
          <div className="rounded-3xl border border-[#d0dae9] bg-white p-6 text-center shadow-[0_16px_40px_rgba(8,42,94,0.08)] sm:p-10">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#0f7a45]" aria-hidden />
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#082a5e] sm:text-3xl">
              Tebrikler{session ? `, ${session.studentName.split(" ")[0]}` : ""}!
            </h1>
            <p className="mt-2 text-[#39557e]">Sınavı tamamladın.</p>

            {result ? (
              <div className="mx-auto mt-8 max-w-md rounded-2xl bg-[linear-gradient(135deg,#082a5e_0%,#1363df_100%)] p-6 text-white">
                <p className="text-sm text-white/80">Tahmini seviyen</p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-6xl font-bold">
                  {result.level}
                </p>
                <p className="mt-1 text-lg font-semibold">{result.levelLabel}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/85">{result.description}</p>
                <p className="mt-4 text-xs text-white/70">
                  {result.totalQuestions} sorudan {result.correctCount} doğru · {formatScore(result.score)} puan
                </p>
              </div>
            ) : (
              <p className="mx-auto mt-6 max-w-md text-[#39557e]">
                Sonucun stant görevlimiz tarafından seninle paylaşılacak.
              </p>
            )}

            <button
              type="button"
              onClick={resetAll}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#082a5e] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-[#1363df]"
            >
              <RotateCcw className="h-5 w-5" aria-hidden />
              Yeni Sınav Başlat
            </button>
            <p className="mt-3 text-xs text-[#39557e]/80">
              Ekran {resetIn} saniye sonra otomatik olarak başa dönecek.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function ExamView({
  questions,
  session,
  submitting,
  submitError,
  checking,
  checkError,
  onChoose,
  onGoTo,
  onSubmit,
}: {
  questions: PublicLevelQuestion[];
  session: Session;
  submitting: boolean;
  submitError: string;
  checking: string | null;
  checkError: string;
  onChoose: (questionId: string, optionIndex: number) => void;
  onGoTo: (index: number) => void;
  onSubmit: () => void;
}) {
  const question = questions[session.index];
  const answeredCount = questions.filter((q) => session.answers[q.id] !== undefined).length;
  const isLast = session.index === questions.length - 1;

  if (!question) return null;

  const chosen = session.answers[question.id];
  const correct = session.revealed?.[question.id];
  const isRevealed = correct !== undefined;
  const isChecking = checking === question.id;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base font-medium text-[#39557e]">
          Soru <span className="font-semibold text-[#082a5e]">{session.index + 1}</span> /{" "}
          {questions.length}
          <span className="ml-2 text-[#39557e]/70">· {answeredCount} cevaplandı</span>
        </p>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-[#1363df] transition-all"
          style={{ width: `${(answeredCount / questions.length) * 100}%` }}
        />
      </div>

      <section className="rounded-3xl border border-[#d0dae9] bg-white p-5 shadow-[0_16px_40px_rgba(8,42,94,0.08)] sm:p-8">
        {question.instruction && (
          <p className="text-sm font-medium text-[#1363df]">{question.instruction}</p>
        )}
        {question.passage && (
          <div className="mt-4 max-h-[45dvh] overflow-y-auto whitespace-pre-line rounded-2xl border border-[#e7effc] bg-[#f8fbff] p-4 text-base leading-relaxed text-[#082a5e] sm:text-lg">
            {question.passage}
          </div>
        )}
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#39557e]/70">
          Soru {question.number}
        </p>
        <h2 className="mt-1 whitespace-pre-line font-[family-name:var(--font-display)] text-xl font-semibold leading-relaxed text-[#082a5e] sm:text-2xl">
          {question.prompt}
        </h2>

        <div className="mt-6 grid gap-3">
          {question.options.map((option, i) => {
            const selected = chosen === i;
            const isCorrect = isRevealed && correct === i;
            const isWrong = isRevealed && selected && correct !== i;
            const tone = isCorrect
              ? "border-[#0f7a45] bg-[#e3f5eb] text-[#0b5a33]"
              : isWrong
                ? "border-[#C0000C] bg-[#fde8ea] text-[#8a0009]"
                : selected
                  ? "border-[#1363df] bg-[#e7effc] text-[#082a5e]"
                  : isRevealed
                    ? "border-[#e7effc] bg-[#f8fbff] text-[#082a5e]/60"
                    : "border-[#e7effc] bg-[#f8fbff] text-[#082a5e] hover:border-[#1363df]/40";
            const badge = isCorrect
              ? "bg-[#0f7a45] text-white"
              : isWrong
                ? "bg-[#C0000C] text-white"
                : selected
                  ? "bg-[#1363df] text-white"
                  : "bg-white text-[#1363df]";
            return (
              <button
                key={i}
                type="button"
                disabled={submitting || isRevealed || Boolean(checking)}
                onClick={() => onChoose(question.id, i)}
                className={`flex items-center gap-4 rounded-2xl border-2 px-4 py-4 text-left text-base transition disabled:cursor-default sm:text-lg ${tone}`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${badge}`}
                >
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{option}</span>
                {isCorrect && <CheckCircle2 className="h-6 w-6 shrink-0 text-[#0f7a45]" aria-hidden />}
                {isWrong && <XCircle className="h-6 w-6 shrink-0 text-[#C0000C]" aria-hidden />}
              </button>
            );
          })}
        </div>

        <div aria-live="polite">
          {isChecking && <p className="mt-4 text-sm text-[#39557e]">Kontrol ediliyor...</p>}
          {isRevealed &&
            (chosen === correct ? (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#e3f5eb] px-4 py-3 text-base font-semibold text-[#0b5a33]">
                <CheckCircle2 className="h-5 w-5" aria-hidden />
                Doğru cevap!
              </p>
            ) : (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#fde8ea] px-4 py-3 text-base font-semibold text-[#8a0009]">
                <XCircle className="h-5 w-5" aria-hidden />
                Yanlış. Doğru cevap: {LETTERS[correct]}
              </p>
            ))}
          {checkError && !isChecking && !isRevealed && (
            <p className="mt-4 rounded-xl bg-[#fde8ea] px-4 py-3 text-sm text-[#C0000C]">{checkError}</p>
          )}
        </div>
      </section>

      {submitError && (
        <p className="rounded-xl bg-[#fde8ea] px-4 py-3 text-sm text-[#C0000C]">
          {submitError} Cevapların kayıtlı, tekrar göndermeyi deneyin.
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onGoTo(session.index - 1)}
          disabled={session.index === 0 || submitting}
          className="inline-flex items-center gap-2 rounded-xl border border-[#d0dae9] bg-white px-6 py-4 text-base font-semibold text-[#082a5e] disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Önceki
        </button>
        {isLast ? (
          <button
            type="button"
            onClick={() => {
              const missing = questions.length - answeredCount;
              if (
                missing > 0 &&
                !window.confirm(`${missing} soru boş. Yine de sınavı bitirmek istiyor musun?`)
              ) {
                return;
              }
              onSubmit();
            }}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f7a45] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#0c6539] disabled:opacity-60"
          >
            {submitting ? "Gönderiliyor..." : "Sınavı Bitir"}
            <CheckCircle2 className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onGoTo(session.index + 1)}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1363df] px-6 py-4 text-base font-semibold text-white disabled:opacity-40"
          >
            Sonraki
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
