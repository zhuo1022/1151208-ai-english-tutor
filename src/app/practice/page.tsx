import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AppNav } from "@/components/AppNav";
import { SiteHeader } from "@/components/SiteChrome";
import { Teacher } from "@/components/Teacher";
import { SCENARIOS } from "@/lib/scenarios";

export const metadata: Metadata = {
  title: "選擇練習場景｜Mia English",
};

// 卡片輕微的歪斜，看起來像貼在牆上的貼紙
const TILTS = ["-rotate-1", "rotate-1", "-rotate-[0.6deg]", "rotate-[0.8deg]"];

export default function PracticeHome() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader>
        <AppNav active="practice" />
      </SiteHeader>

      <main className="dots flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          {/* 老師打招呼 */}
          <section className="flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:justify-center sm:gap-8">
            <Teacher mood="excited" accent="#FF6B57" className="h-40 w-36 shrink-0 sm:h-52 sm:w-48" />
            <div className="sticker relative max-w-md rounded-3xl bg-white px-6 py-5">
              <span className="absolute -top-[9px] left-1/2 size-4 -translate-x-1/2 rotate-45 border-t-2 border-l-2 border-ink bg-white sm:top-auto sm:bottom-8 sm:-left-[9px] sm:translate-x-0 sm:-rotate-45" />
              <p className="font-display text-xl font-bold">Hi, I&apos;m Mia! 👋</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink/70">
                選一個場景，我會扮演裡面的角色陪你用英文聊天。說完每一句，都可以請我幫你
                <b className="text-coral">糾正文法</b>或給你<b className="text-amber-600">更好的說法</b>。
              </p>
            </div>
          </section>

          <h1 className="mt-14 text-center font-display text-3xl font-bold tracking-tight sm:text-4xl">
            今天想練<span className="marker">哪一個場景</span>？
          </h1>
          <p className="mt-3 text-center text-ink/60">點一下卡片，馬上開始對話</p>

          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {SCENARIOS.map((s, i) => (
              <li key={s.id} className={`transition hover:rotate-0 ${TILTS[i % TILTS.length]}`}>
                <Link
                  href={`/practice/${s.id}`}
                  style={{ "--accent": s.color } as CSSProperties}
                  className="sticker press group flex h-full flex-col overflow-hidden rounded-3xl bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
                >
                  <span className="relative grid h-24 place-items-center border-b-2 border-ink bg-(--accent) sm:h-28">
                    <span className="absolute inset-0 dots opacity-40" />
                    <span className="relative text-4xl transition group-hover:scale-125 group-hover:-rotate-6 sm:text-5xl">
                      {s.emoji}
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-4 sm:p-5">
                    <span className="text-lg font-bold sm:text-xl">{s.zh}</span>
                    <span className="font-display text-xs font-semibold tracking-wide text-(--accent) uppercase sm:text-sm">
                      {s.en}
                    </span>
                    <span className="mt-2 text-[13px] leading-snug text-ink/60 sm:text-sm">{s.description}</span>
                    <span className="mt-auto pt-4">
                      <span className="inline-block rounded-full bg-(--accent)/12 px-2.5 py-1 text-[11px] font-semibold text-ink/70 sm:text-xs">
                        Mia 扮演：{s.role}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
