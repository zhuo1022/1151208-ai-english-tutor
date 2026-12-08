"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/history", label: "💬 對話紀錄" },
  { href: "/history/corrections", label: "✏️ 糾錯紀錄" },
];

export function HistoryTabs() {
  const pathname = usePathname();
  return (
    <div className="flex gap-2" role="tablist">
      {TABS.map((t) => {
        const active = t.href === "/history" ? pathname === "/history" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            role="tab"
            aria-selected={active}
            className={`rounded-2xl border-2 border-ink px-4 py-2 text-sm font-bold transition ${
              active ? "bg-ink text-white" : "bg-white shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-cream"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
