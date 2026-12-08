import Link from "next/link";
import type { ReactNode } from "react";

/** 品牌 Logo：對話框裡的 M */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 ${className}`} aria-label="Mia English 首頁">
      <span className="sticker-sm relative grid size-9 place-items-center rounded-xl bg-coral font-display text-lg font-bold text-white transition group-hover:-rotate-6">
        M
        <span className="absolute -bottom-1.5 left-2 size-2.5 rotate-45 border-r-2 border-b-2 border-ink bg-coral" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight">
        Mia<span className="text-coral">English</span>
      </span>
    </Link>
  );
}

/** 主要按鈕（貼紙風） */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "sun";
  className?: string;
}) {
  const color = {
    primary: "bg-coral text-white",
    secondary: "bg-white text-ink",
    sun: "bg-sun text-ink",
  }[variant];
  return (
    <Link
      href={href}
      className={`sticker press inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 font-bold whitespace-nowrap ${color} ${className}`}
    >
      {children}
    </Link>
  );
}

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">{children}</div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-xl font-bold">
            Mia<span className="text-coral">English</span>
          </p>
          <p className="mt-1 text-sm text-cream/60">敢開口，就是最好的開始。</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-cream/70">
          <Link href="/login" className="hover:text-sun">登入</Link>
          <Link href="/signup" className="hover:text-sun">免費註冊</Link>
          <Link href="/#how" className="hover:text-sun">怎麼開始</Link>
        </nav>
        <p className="text-xs text-cream/40">© 2026 Mia English</p>
      </div>
    </footer>
  );
}
