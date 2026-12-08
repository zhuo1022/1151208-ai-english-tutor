import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { ButtonLink } from "@/components/SiteChrome";
import { formatDateTime } from "@/lib/format";
import { listConversations } from "@/lib/history";
import { getScenario } from "@/lib/scenarios";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "對話紀錄｜Mia English" };

export default function HistoryPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ConversationList />
    </Suspense>
  );
}

async function ConversationList() {
  // 後端驗證：只查目前登入者自己的練習
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/history");
  const list = await listConversations(user.id);

  if (list.length === 0) {
    return (
      <div className="sticker mx-auto max-w-md rounded-3xl bg-white px-6 py-10 text-center">
        <p className="text-5xl">🌱</p>
        <h2 className="mt-4 font-display text-xl font-bold">還沒有練習紀錄</h2>
        <p className="mt-2 text-ink/60">跟 Mia 聊完第一場，紀錄就會出現在這裡。</p>
        <ButtonLink href="/practice" className="mt-6">
          開始第一場練習 →
        </ButtonLink>
      </div>
    );
  }

  const totalMessages = list.reduce((n, c) => n + c.userMessageCount, 0);
  const totalCorrections = list.reduce((n, c) => n + c.correctionCount, 0);

  return (
    <>
      <dl className="grid grid-cols-3 gap-3 sm:gap-4">
        <Stat label="練習場數" value={list.length} color="bg-sky" />
        <Stat label="說了幾句" value={totalMessages} color="bg-mint" />
        <Stat label="糾錯與建議" value={totalCorrections} color="bg-sun" />
      </dl>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {list.map((c) => {
          const s = getScenario(c.topic);
          return (
            <li key={c.id}>
              <Link
                href={`/history/${c.id}`}
                style={{ "--accent": s?.color ?? "#FF6B57" } as CSSProperties}
                className="sticker press flex h-full gap-4 rounded-3xl bg-white p-4 sm:p-5"
              >
                <span className="sticker-sm grid size-12 shrink-0 place-items-center rounded-2xl bg-(--accent) text-2xl">
                  {s?.emoji ?? "💬"}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-bold">{s ? `${s.zh} · ${s.en}` : c.title}</span>
                    <span className="shrink-0 text-xs text-ink/50">{formatDateTime(c.updatedAt)}</span>
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm leading-snug text-ink/60">
                    {c.lastUserMessage ? `你：「${c.lastUserMessage}」` : "還沒有說話"}
                  </span>
                  <span className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold">
                    <span className="rounded-full bg-(--accent)/15 px-2.5 py-0.5">💬 {c.userMessageCount} 句</span>
                    {c.correctionCount > 0 && (
                      <span className="rounded-full bg-sun/30 px-2.5 py-0.5">✏️ {c.correctionCount} 則回饋</span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="sticker rounded-2xl bg-white px-3 py-3 text-center sm:px-5 sm:py-4">
      <dd className="font-display text-2xl font-bold sm:text-3xl">
        <span className={`inline-block rounded-lg px-1.5 ${color}`}>{value}</span>
      </dd>
      <dt className="mt-1 text-xs font-semibold text-ink/60 sm:text-sm">{label}</dt>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-label="載入中">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-32 animate-pulse rounded-3xl border-2 border-ink/10 bg-white/70" />
      ))}
    </div>
  );
}
