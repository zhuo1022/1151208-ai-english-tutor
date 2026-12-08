import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { HistoryCorrectionCard } from "@/components/HistoryCorrectionCard";
import { ButtonLink } from "@/components/SiteChrome";
import { formatFullDate } from "@/lib/format";
import { getConversationDetail } from "@/lib/history";
import { getScenario } from "@/lib/scenarios";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "對話內容｜Mia English" };

export default function ConversationPage({ params }: PageProps<"/history/[id]">) {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-3xl border-2 border-ink/10 bg-white/70" aria-label="載入中" />}
    >
      <ConversationDetailView params={params} />
    </Suspense>
  );
}

async function ConversationDetailView({ params }: { params: PageProps<"/history/[id]">["params"] }) {
  const { id } = await params;
  // 後端驗證：用「這個 id ＋ 目前登入者」一起查，別人的練習一律 404
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/history/${encodeURIComponent(id)}`);
  const c = await getConversationDetail(user.id, id);
  if (!c) notFound();

  const s = getScenario(c.topic);

  return (
    <div style={{ "--accent": s?.color ?? "#FF6B57" } as CSSProperties}>
      <Link href="/history" className="text-sm font-bold text-ink/60 hover:text-coral">
        ← 回到對話紀錄
      </Link>

      <header className="sticker mt-3 flex flex-col gap-4 rounded-3xl bg-white p-5 sm:flex-row sm:items-center">
        <span className="sticker-sm grid size-14 shrink-0 place-items-center rounded-2xl bg-(--accent) text-3xl">
          {s?.emoji ?? "💬"}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl font-bold">
            {s?.zh ?? c.title} <span className="text-base text-ink/45">{s?.en}</span>
          </h2>
          <p className="mt-0.5 text-sm text-ink/55">
            {formatFullDate(c.startedAt)} · {c.messages.filter((m) => m.role === "user").length} 句 ·{" "}
            {c.correctionCount} 則回饋
          </p>
        </div>
        {s && (
          <ButtonLink href={`/practice/${s.id}`} variant="sun" className="text-sm">
            再練一次這個場景
          </ButtonLink>
        )}
      </header>

      <ol className="sticker mt-6 space-y-5 rounded-3xl bg-white p-4 sm:p-6">
        {c.messages.map((m) =>
          m.role === "assistant" ? (
            <li key={m.id} className="flex items-start gap-2.5">
              <span className="sticker-sm grid size-8 shrink-0 place-items-center rounded-full bg-(--accent) font-display text-sm font-bold text-white">
                M
              </span>
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm border-2 border-ink bg-paper px-4 py-2.5 leading-relaxed">
                {m.content}
                {m.translation && (
                  <p className="mt-1.5 border-t-2 border-dashed border-ink/10 pt-1.5 text-sm text-ink/55">{m.translation}</p>
                )}
              </div>
            </li>
          ) : (
            <li key={m.id} className="flex flex-col items-end gap-2.5">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm border-2 border-ink bg-(--accent) px-4 py-2.5 leading-relaxed font-medium whitespace-pre-wrap text-white shadow-[2px_2px_0_0_var(--color-ink)] [overflow-wrap:anywhere]">
                {m.content}
              </div>
              {(c.correctionsByMessage[m.id] ?? []).length > 0 && (
                <div className="flex w-full max-w-[92%] flex-col gap-2.5 sm:max-w-[85%]">
                  {c.correctionsByMessage[m.id].map((k) => (
                    <HistoryCorrectionCard key={k.id} c={k} />
                  ))}
                </div>
              )}
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
