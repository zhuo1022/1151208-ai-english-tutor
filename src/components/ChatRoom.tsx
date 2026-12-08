"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { MessageFeedback } from "@/components/MessageFeedback";
import { Teacher } from "@/components/Teacher";
import {
  MAX_MESSAGE_LENGTH,
  type ChatRequest,
  type ChatResponse,
  type TeacherMood,
} from "@/lib/chat-types";
import type { Scenario } from "@/lib/scenarios";
import { useSpeech, useTypewriter } from "@/lib/use-speech";

type UiMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  translation?: string;
  saved?: boolean; // 已存進資料庫（才能按糾正文法／更好的說法）
};

export function ChatRoom({ scenario }: { scenario: Scenario }) {
  const [messages, setMessages] = useState<UiMessage[]>(() => [
    { id: "opening", role: "assistant", content: scenario.opening, translation: scenario.openingZh },
  ]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showZh, setShowZh] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [mood, setMood] = useState<TeacherMood>("excited");
  const { speak, speaking } = useSpeech(voiceOn);
  const router = useRouter();

  const current = messages.findLast((m) => m.role === "assistant")!;
  const { shown, typing } = useTypewriter(current.content, current.id);
  const talking = !loading && (speaking || typing);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const greetedRef = useRef(false);

  // 進場時 Mia 唸開場白
  useEffect(() => {
    if (greetedRef.current) return;
    const t = window.setTimeout(() => {
      greetedRef.current = true;
      speak(scenario.opening);
    }, 400);
    return () => window.clearTimeout(t);
  }, [speak, scenario.opening]);

  // 有新訊息就捲到底（展開舊訊息的回饋時不要亂跳）
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, role: "user", content: text }]);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          conversationId,
          message: text,
        } satisfies ChatRequest),
      });
      if (res.status === 401) {
        // 登入過期：帶著目前頁面去登入，登入完回來
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      const data = (await res.json().catch(() => null)) as ChatResponse | null;
      if (!data?.ok) throw new Error(data && !data.ok ? data.error : "連線失敗，請稍後再試");

      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev.map((m) =>
          m.id === tempId ? { ...m, id: data.userMessageId, saved: true } : m,
        ),
        {
          id: data.reply.id,
          role: "assistant",
          content: data.reply.content,
          translation: data.reply.translation,
        },
      ]);
      setMood(data.reply.mood);
      speak(data.reply.content);
    } catch (err) {
      // 失敗就把訊息放回輸入框，讓使用者可以直接重送
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(text);
      setError(err instanceof Error ? err.message : "發生錯誤，請稍後再試");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div
      className="flex h-dvh flex-col bg-[color-mix(in_srgb,var(--accent)_9%,var(--color-cream))]"
      style={{ "--accent": scenario.color } as CSSProperties}
    >
      {/* 頂部列 */}
      <header className="flex items-center gap-2 border-b-2 border-ink bg-paper px-3 py-2.5 sm:gap-3 sm:px-5">
        <Link
          href="/practice"
          className="sticker-sm press grid size-9 shrink-0 place-items-center rounded-xl bg-white text-lg font-bold sm:flex sm:w-auto sm:gap-1.5 sm:px-3 sm:text-sm"
          aria-label="換場景"
        >
          ←<span className="hidden sm:inline">換場景</span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="sticker-sm grid size-9 shrink-0 place-items-center rounded-xl bg-(--accent) text-lg">
            {scenario.emoji}
          </span>
          <h1 className="min-w-0 truncate">
            <span className="font-bold sm:text-lg">{scenario.zh}</span>
            <span className="ml-2 hidden font-display text-sm font-semibold text-ink/45 sm:inline">{scenario.en}</span>
          </h1>
        </div>
        <Toggle on={showZh} onClick={() => setShowZh((v) => !v)} label="中文翻譯" short="中" />
        <Toggle
          on={voiceOn}
          onClick={() => setVoiceOn((v) => !v)}
          label={voiceOn ? "🔊 語音" : "🔇 語音"}
          short={voiceOn ? "🔊" : "🔇"}
        />
      </header>

      <main className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-3 p-3 sm:gap-5 sm:p-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:grid-rows-1">
        {/* 老師舞台 */}
        <section className="sticker relative flex items-center gap-3 overflow-hidden rounded-3xl bg-white p-3 sm:p-4 lg:flex-col lg:justify-center lg:gap-6 lg:p-6">
          <span className="dots pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative order-2 min-w-0 flex-1 pl-1.5 lg:order-1 lg:w-full lg:flex-none lg:pl-0">
            <div className="relative rounded-2xl border-2 border-ink bg-paper px-4 py-3 lg:px-5 lg:py-4">
              {/* 對話框尾巴：手機朝左（指向老師）、電腦朝下 */}
              <span className="absolute top-1/2 -left-[9px] size-4 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-ink bg-paper lg:top-auto lg:-bottom-[9px] lg:left-1/2 lg:-translate-x-1/2 lg:translate-y-0 lg:border-l-0 lg:border-r-2" />
              {loading ? (
                <TypingDots />
              ) : (
                <>
                  <p className="relative max-h-28 overflow-y-auto text-[15px] leading-relaxed font-medium sm:max-h-32 lg:max-h-none lg:text-lg" aria-live="polite">
                    {shown}
                    {typing && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-ink/50 align-middle" />}
                  </p>
                  {showZh && !typing && current.translation && (
                    <p className="relative mt-2 border-t-2 border-dashed border-ink/10 pt-2 text-sm leading-relaxed text-ink/55">
                      {current.translation}
                    </p>
                  )}
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => speak(current.content)}
              disabled={!voiceOn}
              className={`relative mt-2 text-xs font-semibold text-ink/45 transition hover:text-(--accent) disabled:opacity-40 lg:mt-4 ${
                loading || typing ? "invisible" : ""
              }`}
            >
              🔁 再聽一次
            </button>
          </div>
          <div className="relative order-1 shrink-0 lg:order-2">
            <span className="absolute inset-x-1 top-3 bottom-1 rounded-full border-2 border-ink bg-(--accent)/25 lg:inset-x-4 lg:top-6 lg:bottom-3" />
            <Teacher
              mood={loading ? "thinking" : mood}
              speaking={talking}
              accent={scenario.color}
              prop={scenario.emoji}
              className="relative h-24 w-[5.5rem] sm:h-28 sm:w-24 lg:h-64 lg:w-60"
            />
          </div>
          <p className="sticker-sm relative hidden rounded-full bg-white px-3 py-1 text-xs font-bold lg:order-3 lg:block">
            Mia 正在扮演：{scenario.role}
          </p>
        </section>

        {/* 對話紀錄 + 輸入框 */}
        <section className="sticker flex min-h-0 flex-col overflow-hidden rounded-3xl bg-white">
          <ol className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
            {messages.map((m) =>
              m.role === "assistant" ? (
                <li key={m.id} className="pop-in flex items-start gap-2.5">
                  <span className="sticker-sm grid size-8 shrink-0 place-items-center rounded-full bg-(--accent) font-display text-sm font-bold text-white">
                    M
                  </span>
                  <div className="max-w-[85%] min-w-0">
                    <div className="rounded-2xl rounded-tl-sm border-2 border-ink bg-paper px-4 py-2.5 leading-relaxed">
                      {m.content}
                      {showZh && m.translation && (
                        <p className="mt-1.5 border-t-2 border-dashed border-ink/10 pt-1.5 text-sm text-ink/55">
                          {m.translation}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speak(m.content)}
                      disabled={!voiceOn}
                      className="mt-1 ml-1 text-xs font-semibold text-ink/40 transition hover:text-(--accent) disabled:opacity-40"
                      aria-label="播放這句"
                    >
                      🔊 播放
                    </button>
                  </div>
                </li>
              ) : (
                <li key={m.id} className="pop-in flex flex-col items-end gap-2">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm border-2 border-ink bg-(--accent) px-4 py-2.5 leading-relaxed font-medium whitespace-pre-wrap text-white shadow-[2px_2px_0_0_var(--color-ink)] [overflow-wrap:anywhere]">
                    {m.content}
                  </div>
                  {m.saved && conversationId && (
                    <MessageFeedback conversationId={conversationId} messageId={m.id} onPlay={speak} />
                  )}
                </li>
              ),
            )}
            {loading && (
              <li className="pop-in flex items-center gap-2.5">
                <span className="sticker-sm grid size-8 shrink-0 place-items-center rounded-full bg-(--accent) font-display text-sm font-bold text-white">
                  M
                </span>
                <div className="rounded-2xl rounded-tl-sm border-2 border-ink bg-paper px-4 py-2.5">
                  <TypingDots />
                </div>
              </li>
            )}
            <div ref={bottomRef} />
          </ol>

          <form onSubmit={send} className="border-t-2 border-ink bg-paper p-3 sm:p-4">
            {error && (
              <p role="alert" className="mb-2 rounded-xl border-2 border-red-300 bg-red-50 px-3 py-2 text-sm text-red-600">
                ⚠️ {error}
              </p>
            )}
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Enter 送出、Shift+Enter 換行；注音／拼音選字時不送出
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void send();
                  }
                }}
                rows={1}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="用英文回覆 Mia⋯"
                className="max-h-32 min-h-12 min-w-0 flex-1 resize-none rounded-2xl border-2 border-ink bg-white px-4 py-2.5 leading-relaxed outline-none transition [field-sizing:content] placeholder:text-ink/35 focus:shadow-[3px_3px_0_0_var(--accent)]"
                autoFocus
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="sticker press h-12 shrink-0 rounded-2xl bg-(--accent) px-5 font-bold text-white disabled:pointer-events-none disabled:opacity-40"
              >
                送出
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

function Toggle({
  on,
  onClick,
  label,
  short,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  short: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      className={`sticker-sm h-9 min-w-9 shrink-0 rounded-xl px-2.5 text-xs font-bold transition sm:px-3 ${
        on ? "bg-(--accent) text-white" : "bg-white text-ink/60 hover:bg-cream"
      }`}
    >
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function TypingDots() {
  return (
    <span className="flex h-6 items-center gap-1" aria-label="Mia 正在想">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="typing-dot size-2 rounded-full bg-ink/50"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}
