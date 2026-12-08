import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { HistoryCorrectionCard } from "@/components/HistoryCorrectionCard";
import { ButtonLink } from "@/components/SiteChrome";
import { CATEGORY_LABELS } from "@/lib/chat-types";
import { formatDateTime } from "@/lib/format";
import { listCorrections } from "@/lib/history";
import { getScenario } from "@/lib/scenarios";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "糾錯紀錄｜Mia English" };

export default function CorrectionsPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-3xl border-2 border-ink/10 bg-white/70" aria-label="載入中" />}
    >
      <CorrectionList />
    </Suspense>
  );
}

async function CorrectionList() {
  // 後端驗證：只查目前登入者自己的糾錯紀錄
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/history/corrections");
  const list = await listCorrections(user.id);

  if (list.length === 0) {
    return (
      <div className="sticker mx-auto max-w-md rounded-3xl bg-white px-6 py-10 text-center">
        <p className="text-5xl">✏️</p>
        <h2 className="mt-4 font-display text-xl font-bold">還沒有糾錯紀錄</h2>
        <p className="mt-2 text-ink/60">練習時按下「糾正文法」或「更好的說法」，結果都會收藏在這裡。</p>
        <ButtonLink href="/practice" className="mt-6">
          去練習 →
        </ButtonLink>
      </div>
    );
  }

  // 最常出錯的類別（只算文法修正）
  const counts = new Map<string, number>();
  for (const c of list) {
    if (c.source !== "better-answer") counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const grammarCount = list.filter((c) => c.source !== "better-answer").length;

  return (
    <>
      <section className="sticker flex flex-col gap-3 rounded-3xl bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-bold">
          共 <span className="font-display text-2xl text-coral">{grammarCount}</span> 個文法修正、
          <span className="font-display text-2xl text-amber-600">{list.length - grammarCount}</span> 個更好的說法
        </p>
        {top.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            <span className="text-ink/55">最常錯：</span>
            {top.map(([cat, n]) => (
              <span key={cat} className="rounded-full border-2 border-ink bg-[#FFECE8] px-2.5 py-0.5 text-xs font-bold">
                {CATEGORY_LABELS[cat] ?? cat} × {n}
              </span>
            ))}
          </div>
        )}
      </section>

      <ul className="mt-6 space-y-5">
        {list.map((c) => {
          const s = getScenario(c.topic);
          return (
            <li key={c.id}>
              <div className="mb-1.5 flex items-center justify-between gap-2 px-1 text-xs text-ink/55">
                <span>
                  {s?.emoji} {s?.zh ?? "練習"} · {formatDateTime(c.createdAt)}
                </span>
                <Link href={`/history/${c.conversationId}`} className="font-bold text-coral hover:underline">
                  看完整對話 →
                </Link>
              </div>
              <HistoryCorrectionCard c={c} showSentence sentence={c.originalSentence} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
