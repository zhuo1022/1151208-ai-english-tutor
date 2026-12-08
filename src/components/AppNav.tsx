import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { getCurrentUser } from "@/lib/session";

/** 登入後頁首右側：練習、我的紀錄、使用者、登出 */
export function AppNav({ active }: { active?: "practice" | "history" }) {
  const link = (key: "practice" | "history", href: string, label: string, icon: string) => (
    <Link
      href={href}
      aria-current={active === key ? "page" : undefined}
      className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-bold transition sm:px-3 ${
        active === key ? "sticker-sm bg-sun" : "hover:bg-ink/5"
      }`}
    >
      <span aria-hidden>{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );

  return (
    <nav className="flex items-center gap-1 sm:gap-2" aria-label="主選單">
      {link("practice", "/practice", "練習", "💬")}
      {link("history", "/history", "我的紀錄", "📚")}
      <Suspense fallback={<span className="size-9 animate-pulse rounded-full bg-ink/10" />}>
        <UserChip />
      </Suspense>
    </nav>
  );
}

async function UserChip() {
  const user = await getCurrentUser();
  if (!user) return null;
  const initial = (user.name || user.email).slice(0, 1).toUpperCase();
  return (
    <div className="ml-1 flex items-center gap-2">
      <span
        className="sticker-sm grid size-9 place-items-center rounded-full bg-lilac font-display font-bold text-white"
        title={`${user.name}（${user.email}）`}
      >
        {initial}
      </span>
      <span className="hidden max-w-28 truncate text-sm font-semibold lg:inline">{user.name}</span>
      <LogoutButton className="h-9 rounded-xl px-2 text-sm font-semibold text-ink/60 transition hover:bg-ink/5 hover:text-coral disabled:opacity-50" />
    </div>
  );
}
