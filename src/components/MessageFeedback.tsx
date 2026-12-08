"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CATEGORY_LABELS,
  type BetterAnswerResult,
  type FeedbackRequest,
  type GrammarResult,
} from "@/lib/chat-types";

type Load<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; data: T; open: boolean }
  | { status: "error"; error: string };

async function postJson<T extends { ok: boolean }>(url: string, body: FeedbackRequest) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 401) throw new UnauthorizedError();
  const data = (await res.json().catch(() => null)) as T | null;
  if (!data) throw new Error("連線失敗，請稍後再試");
  return data;
}

class UnauthorizedError extends Error {}

/** 使用者每一句話下面的「糾正文法」「更好的說法」按鈕與結果 */
export function MessageFeedback({
  conversationId,
  messageId,
  onPlay,
}: {
  conversationId: string;
  messageId: string;
  onPlay: (text: string) => void;
}) {
  const [grammar, setGrammar] = useState<Load<GrammarResult>>({ status: "idle" });
  const [better, setBetter] = useState<Load<BetterAnswerResult>>({ status: "idle" });
  const router = useRouter();

  /** 第一次按：打 API；之後再按：收合／展開；失敗後再按：重試 */
  function trigger<T>(
    state: Load<T>,
    setState: (s: Load<T>) => void,
    url: string,
  ) {
    if (state.status === "loading") return;
    if (state.status === "done") {
      setState({ ...state, open: !state.open });
      return;
    }
    setState({ status: "loading" });
    postJson<({ ok: true } & T) | { ok: false; error: string }>(url, { conversationId, messageId })
      .then((data) => {
        if (!data.ok) throw new Error(data.error);
        setState({ status: "done", data, open: true });
      })
      .catch((err: unknown) => {
        // 登入過期：帶著目前頁面去登入
        if (err instanceof UnauthorizedError) {
          router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
          return;
        }
        setState({ status: "error", error: err instanceof Error ? err.message : "發生錯誤" });
      });
  }

  return (
    <div className="flex w-full max-w-[92%] flex-col items-end gap-2.5 sm:max-w-[85%]">
      <div className="flex flex-wrap justify-end gap-2">
        <FeedbackButton
          state={grammar}
          onClick={() => trigger(grammar, setGrammar, "/api/grammar")}
          icon="✏️"
          label="糾正文法"
        />
        <FeedbackButton
          state={better}
          onClick={() => trigger(better, setBetter, "/api/better-answer")}
          icon="✨"
          label="更好的說法"
        />
      </div>

      {grammar.status === "error" && <ErrorText text={grammar.error} />}
      {grammar.status === "done" && grammar.open && <GrammarCard data={grammar.data} onPlay={onPlay} />}

      {better.status === "error" && <ErrorText text={better.error} />}
      {better.status === "done" && better.open && <BetterAnswerCard data={better.data} onPlay={onPlay} />}
    </div>
  );
}

function FeedbackButton<T>({
  state,
  onClick,
  icon,
  label,
}: {
  state: Load<T>;
  onClick: () => void;
  icon: string;
  label: string;
}) {
  const active = state.status === "done" && state.open;
  const loading = state.status === "loading";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-expanded={state.status === "done" ? state.open : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-bold transition disabled:cursor-wait ${
        active
          ? "translate-x-px translate-y-px bg-ink text-white"
          : "bg-white text-ink shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-cream active:translate-x-px active:translate-y-px active:shadow-none"
      }`}
    >
      {loading ? (
        <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <span aria-hidden>{icon}</span>
      )}
      {loading ? "分析中⋯" : state.status === "error" ? `${label}（重試）` : label}
    </button>
  );
}

function ErrorText({ text }: { text: string }) {
  return <p className="text-xs font-medium text-red-500">⚠️ {text}</p>;
}

function PlayButton({ text, onPlay }: { text: string; onPlay: (t: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPlay(text)}
      className="ml-1.5 shrink-0 transition hover:scale-110"
      aria-label="播放"
    >
      🔊
    </button>
  );
}

function GrammarCard({ data, onPlay }: { data: GrammarResult; onPlay: (t: string) => void }) {
  if (data.isCorrect) {
    return (
      <div className="pop-in w-full rounded-2xl border-2 border-ink bg-[#E3F8EE] px-4 py-3 text-sm shadow-[3px_3px_0_0_var(--color-ink)]">
        <p className="font-semibold text-emerald-700">👍 文法完全正確！</p>
        {data.comment && <p className="mt-1 text-ink/70">{data.comment}</p>}
      </div>
    );
  }

  return (
    <div className="pop-in w-full rounded-2xl border-2 border-ink bg-[#FFECE8] px-4 py-3 text-sm shadow-[3px_3px_0_0_var(--color-ink)]">
      <p className="text-xs font-semibold text-rose-600">✏️ 文法修正</p>
      <p className="mt-1.5 flex items-start leading-relaxed font-semibold text-emerald-800">
        <span>{data.correctedSentence}</span>
        <PlayButton text={data.correctedSentence} onPlay={onPlay} />
      </p>
      <ul className="mt-2 space-y-2 border-t-2 border-dashed border-ink/15 pt-2">
        {data.corrections.map((c) => (
          <li key={c.id}>
            <p className="leading-relaxed">
              <span className="mr-1.5 rounded-full border border-ink/20 bg-white px-2 py-0.5 text-xs font-semibold text-ink/60">
                {CATEGORY_LABELS[c.category] ?? c.category}
              </span>
              <span className="text-ink/45 line-through">{c.originalText}</span>
              <span className="mx-1.5 text-ink/45">→</span>
              <span className="font-semibold text-emerald-700">{c.correctedText}</span>
            </p>
            {c.explanation && <p className="mt-0.5 leading-relaxed text-ink/70">{c.explanation}</p>}
          </li>
        ))}
      </ul>
      {data.comment && <p className="mt-2 text-xs text-ink/55">💬 {data.comment}</p>}
    </div>
  );
}

function BetterAnswerCard({ data, onPlay }: { data: BetterAnswerResult; onPlay: (t: string) => void }) {
  const [showZh, setShowZh] = useState(false);
  return (
    <div className="pop-in w-full rounded-2xl border-2 border-ink bg-[#FFF4D1] px-4 py-3 text-sm shadow-[3px_3px_0_0_var(--color-ink)]">
      <p className="text-xs font-semibold text-amber-700">✨ 更好、更完整的說法</p>
      <p className="mt-1.5 flex items-start text-[15px] leading-relaxed font-medium text-ink">
        <span>{data.betterAnswer}</span>
        <PlayButton text={data.betterAnswer} onPlay={onPlay} />
      </p>
      {showZh ? (
        <p className="mt-1 leading-relaxed text-ink/55">{data.translation}</p>
      ) : (
        <button
          type="button"
          onClick={() => setShowZh(true)}
          className="mt-1 text-xs text-ink/45 underline-offset-2 hover:text-ink/70 hover:underline"
        >
          看中文翻譯
        </button>
      )}

      {data.keyPhrases.length > 0 && (
        <div className="mt-2.5 border-t-2 border-dashed border-ink/15 pt-2.5">
          <p className="mb-1.5 text-xs font-semibold text-ink/55">📌 可以學起來的說法</p>
          <ul className="flex flex-wrap gap-1.5">
            {data.keyPhrases.map((k) => (
              <li key={k.phrase} className="rounded-xl border-2 border-ink/80 bg-white px-2.5 py-1">
                <span className="font-medium text-ink">{k.phrase}</span>
                <span className="ml-1.5 text-xs text-ink/55">{k.meaning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.explanation && <p className="mt-2 text-xs leading-relaxed text-ink/55">💡 {data.explanation}</p>}
    </div>
  );
}
