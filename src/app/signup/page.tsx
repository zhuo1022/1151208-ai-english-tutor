import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/AuthForms";
import { SiteHeader } from "@/components/SiteChrome";
import { Teacher } from "@/components/Teacher";

export const metadata: Metadata = {
  title: "免費註冊｜Mia English",
};

export default function SignupPage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader>
        <span className="hidden text-sm text-ink/60 sm:inline">已經有帳號？</span>
        <Link href="/login" className="sticker-sm press rounded-xl bg-white px-4 py-2 text-sm font-bold">
          登入
        </Link>
      </SiteHeader>

      <main className="dots flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:py-16">
          {/* 左側：歡迎區 */}
          <section className="text-center lg:text-left">
            <div className="relative mx-auto w-fit lg:mx-0">
              <div className="sticker absolute inset-3 rounded-full bg-mint" />
              <Teacher mood="encouraging" accent="#FF6B57" className="relative h-44 w-40 sm:h-52 sm:w-48" />
            </div>
            <h1 className="mt-6 font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              加入 Mia English
              <br />
              <span className="marker">每天聊一點</span>，越說越自然
            </h1>
            <ul className="mx-auto mt-6 max-w-sm space-y-2.5 text-left text-[15px] lg:mx-0">
              {[
                "8 種生活場景，隨時開始對話",
                "一鍵糾正文法，中文解釋好懂",
                "學會更道地、更完整的說法",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="sticker-sm mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-sun text-xs font-bold">
                    ✓
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {/* 右側：表單 */}
          <section className="sticker rounded-3xl bg-white p-6 sm:p-8">
            <SignupForm />
          </section>
        </div>
      </main>
    </div>
  );
}
