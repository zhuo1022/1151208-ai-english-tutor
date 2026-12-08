import { Suspense } from "react";
import { AppNav } from "@/components/AppNav";
import { HistoryTabs } from "@/components/HistoryTabs";
import { SiteHeader } from "@/components/SiteChrome";

export default function HistoryLayout({ children }: LayoutProps<"/history">) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader>
        <AppNav active="history" />
      </SiteHeader>
      <main className="dots flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                我的<span className="marker">學習紀錄</span>
              </h1>
              <p className="mt-2 text-ink/60">回顧練過的對話，複習每一次糾錯，下次說得更好。</p>
            </div>
            <Suspense fallback={<div className="h-10 w-56 rounded-2xl bg-ink/5" />}>
              <HistoryTabs />
            </Suspense>
          </div>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
