import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ButtonLink, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Teacher } from "@/components/Teacher";
import { SCENARIOS } from "@/lib/scenarios";

const FEATURES = [
  {
    emoji: "🎭",
    title: "真實情境角色扮演",
    body: "Mia 會化身咖啡店員、面試官、海關、好朋友⋯⋯用最自然的口語跟你對話，不是死板的課本句型。",
    color: "bg-sky",
  },
  {
    emoji: "✏️",
    title: "一鍵糾正文法",
    body: "每句話下面都有「糾正文法」按鈕，哪裡錯、怎麼改、為什麼，用中文講給你聽。",
    color: "bg-coral",
  },
  {
    emoji: "✨",
    title: "更好、更完整的說法",
    body: "想說得更道地？看看同一個意思母語人士會怎麼說，順便學起 2–4 個實用片語。",
    color: "bg-sun",
  },
  {
    emoji: "🔊",
    title: "邊聽邊開口",
    body: "Mia 說的每句話都會念給你聽，改好的句子也能播放，耳朵和嘴巴一起練。",
    color: "bg-mint",
  },
];

const AUDIENCES = [
  { emoji: "💼", title: "上班族", body: "開會報告、跟外國同事聊天、準備英文面試，不再卡在第一句。", tilt: "-rotate-2" },
  { emoji: "🎒", title: "學生", body: "準備交換、留學或口說考試，每天 10 分鐘把說英文變成習慣。", tilt: "rotate-1" },
  { emoji: "🧳", title: "愛旅行的人", body: "點餐、問路、機場報到，出國前先跟 Mia 演練一遍。", tilt: "-rotate-1" },
  { emoji: "🙈", title: "不敢開口的人", body: "說錯也沒人笑你。AI 老師永遠有耐心，想練多久就練多久。", tilt: "rotate-2" },
];

const STEPS = [
  { n: "01", title: "免費註冊", body: "留下暱稱和 Email，30 秒完成。你的對話和糾錯紀錄都會幫你保存。", color: "bg-coral" },
  { n: "02", title: "挑一個場景", body: "點餐、面試、機場、會議、閒聊、職場、朋友、戀人，8 種任你選。", color: "bg-sun" },
  { n: "03", title: "開口聊，看回饋", body: "用英文回覆 Mia，隨時按「糾正文法」「更好的說法」，之後還能回來複習。", color: "bg-mint" },
];

export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <a href="#features" className="hover:text-coral">功能</a>
          <a href="#who" className="hover:text-coral">適合誰</a>
          <a href="#how" className="hover:text-coral">怎麼開始</a>
        </nav>
        <Link href="/login" className="px-2 text-sm font-semibold hover:text-coral">
          登入
        </Link>
        <ButtonLink href="/signup" className="px-4 py-2 text-sm">
          免費註冊
        </ButtonLink>
      </SiteHeader>

      <main className="flex-1">
        <Hero />
        <ScenarioMarquee />
        <Features />
        <Audiences />
        <Steps />
        <FinalCta />
      </main>

      <SiteFooter />
    </div>
  );
}

/* ================= Hero ================= */

function Hero() {
  return (
    <section className="dots relative">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-24">
        <div className="relative z-10 text-center lg:text-left">
          <span className="sticker-sm inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold sm:text-sm">
            <span className="size-2 rounded-full bg-mint" />
            AI 英文口說家教・免費開始
          </span>
          <h1 className="mt-6 font-display text-[2.6rem] leading-[1.15] font-bold tracking-tight sm:text-6xl">
            跟 <span className="marker">Mia 老師</span>聊天
            <br />
            英文就<span className="text-coral">開口</span>了
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg lg:mx-0">
            選一個生活場景，用英文和 AI 老師對話。說錯沒關係，一鍵就能看到文法修正和更道地的說法，
            把每一次聊天都變成進步。
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <ButtonLink href="/signup" className="w-full text-lg sm:w-auto">
              免費註冊，開始練習 →
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary" className="w-full text-lg sm:w-auto">
              我已經有帳號
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium text-ink/60 lg:justify-start">
            <li>✅ 8 種生活場景</li>
            <li>✅ 即時文法糾正</li>
            <li>✅ 不用下載 App</li>
          </ul>
        </div>

        <HeroArt />
      </div>
    </section>
  );
}

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(100%,460px)]">
      {/* 背景圓 */}
      <div className="sticker absolute inset-[8%] rounded-full bg-sun" />
      <Teacher
        mood="excited"
        accent="#FF6B57"
        className="absolute inset-x-[18%] bottom-[6%] h-[78%] w-[64%]"
      />

      {/* Mia 的對話框 */}
      <FloatCard className="top-[4%] left-0 max-w-[62%] bg-white" r="-3deg">
        <p className="text-[11px] font-bold text-coral sm:text-xs">Mia 🧑‍🏫</p>
        <p className="mt-0.5 text-sm leading-snug font-medium sm:text-base">How was your weekend? 😊</p>
      </FloatCard>

      {/* 使用者的回答 */}
      <FloatCard className="top-[40%] right-0 max-w-[58%] bg-coral text-white" r="2deg" delay="0.6s">
        <p className="text-sm leading-snug font-medium sm:text-base">I go hiking with my sister!</p>
      </FloatCard>

      {/* 糾錯貼紙 */}
      <FloatCard className="right-[2%] bottom-[4%] bg-white" r="-2deg" delay="1.2s">
        <p className="text-[11px] font-bold text-coral sm:text-xs">✏️ 糾正文法</p>
        <p className="mt-0.5 text-sm font-semibold sm:text-base">
          <span className="text-ink/40 line-through">go</span>
          <span className="mx-1 text-ink/40">→</span>
          <span className="text-emerald-600">went</span>
        </p>
      </FloatCard>

      <span className="bob absolute bottom-[18%] left-[2%] text-3xl sm:text-4xl" style={{ "--r": "-12deg" } as CSSProperties}>
        ⭐
      </span>
    </div>
  );
}

function FloatCard({
  children,
  className,
  r,
  delay = "0s",
}: {
  children: ReactNode;
  className: string;
  r: string;
  delay?: string;
}) {
  return (
    <div
      className={`sticker bob absolute z-10 rounded-2xl px-3 py-2 sm:px-4 sm:py-3 ${className}`}
      style={{ "--r": r, animationDelay: delay } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* ================= 場景跑馬燈 ================= */

function ScenarioMarquee() {
  const items = [...SCENARIOS, ...SCENARIOS];
  return (
    <div className="border-y-2 border-ink bg-ink py-4 text-cream" aria-label="練習場景">
      <div className="marquee flex w-max gap-4">
        {items.map((s, i) => (
          <Link
            key={`${s.id}-${i}`}
            href={`/practice/${s.id}`}
            tabIndex={i >= SCENARIOS.length ? -1 : undefined}
            aria-hidden={i >= SCENARIOS.length || undefined}
            className="inline-flex items-center gap-2 rounded-full border-2 border-cream/20 px-4 py-1.5 font-display text-lg font-semibold whitespace-nowrap transition hover:border-sun hover:text-sun"
          >
            <span>{s.emoji}</span>
            {s.zh}
            <span className="text-sm font-medium text-cream/50">{s.en}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ================= 功能 ================= */

function SectionTitle({ eyebrow, title, desc }: { eyebrow: string; title: ReactNode; desc?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-display text-sm font-bold tracking-widest text-coral uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{title}</h2>
      {desc && <p className="mt-4 leading-relaxed text-ink/65">{desc}</p>}
    </div>
  );
}

function Features() {
  return (
    <section id="features" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="What it does"
          title={
            <>
              不只是聊天，是<span className="marker">會教你的</span>聊天
            </>
          }
          desc="Mia 是一位 AI 英文口說家教。她陪你在真實情境裡開口，並在你需要的時候給出清楚、好懂的回饋。"
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <article key={f.title} className="sticker press flex flex-col rounded-3xl bg-white p-6">
              <span className={`sticker-sm grid size-14 place-items-center rounded-2xl text-2xl ${f.color}`}>
                {f.emoji}
              </span>
              <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{f.body}</p>
            </article>
          ))}
        </div>

        <DemoPreview />
      </div>
    </section>
  );
}

/** 一段靜態的對話示範，讓訪客看到實際長什麼樣 */
function DemoPreview() {
  return (
    <div className="sticker mt-16 grid overflow-hidden rounded-3xl bg-white lg:grid-cols-[1fr_1.2fr]">
      <div className="dots flex flex-col items-center justify-center gap-4 border-b-2 border-ink bg-[#E8F4FF] p-8 lg:border-r-2 lg:border-b-0">
        <Teacher mood="happy" accent="#2A9DB5" prop="✈️" className="h-44 w-40" />
        <p className="sticker-sm rounded-full bg-white px-3 py-1 text-sm font-bold">✈️ 機場報到・Mia 扮演櫃台人員</p>
      </div>
      <div className="space-y-4 p-5 sm:p-8">
        <DemoBubble who="mia">Hello! May I see your passport, please? Where are you flying to today?</DemoBubble>
        <DemoBubble who="me">Here is my passport. I fly to Tokyo and I want sit near window.</DemoBubble>
        <div className="ml-auto max-w-[92%] space-y-3">
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 text-sm">
            <p className="text-xs font-bold text-rose-600">✏️ 文法修正</p>
            <p className="mt-1 font-semibold text-emerald-800">
              Here is my passport. I&apos;m flying to Tokyo, and I want to sit near the window.
            </p>
            <p className="mt-2 text-ink/60">
              <span className="text-ink/40 line-through">want sit</span> → <b className="text-emerald-700">want to sit</b>
              ：want 後面接 to + 原形動詞。
            </p>
          </div>
          <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-sm">
            <p className="text-xs font-bold text-amber-700">✨ 更好的說法</p>
            <p className="mt-1 font-medium">
              Here you go. I&apos;m heading to Tokyo — could I get a window seat, please?
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-lg bg-white px-2 py-0.5 ring-1 ring-amber-200">heading to 前往</span>
              <span className="rounded-lg bg-white px-2 py-0.5 ring-1 ring-amber-200">window seat 靠窗座位</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoBubble({ who, children }: { who: "mia" | "me"; children: ReactNode }) {
  return who === "mia" ? (
    <div className="flex items-start gap-2.5">
      <span className="sticker-sm grid size-8 shrink-0 place-items-center rounded-full bg-sky font-display text-sm font-bold text-white">
        M
      </span>
      <p className="max-w-[85%] rounded-2xl rounded-tl-sm border-2 border-ink bg-paper px-4 py-2.5 leading-relaxed">
        {children}
      </p>
    </div>
  ) : (
    <p className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sky px-4 py-2.5 leading-relaxed text-white">
      {children}
    </p>
  );
}

/* ================= 適合誰 ================= */

function Audiences() {
  return (
    <section id="who" className="scroll-mt-20 border-y-2 border-ink bg-lilac/25 px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="Who it's for"
          title="給每一個想把英文說出口的你"
          desc="不論你是為了工作、考試、旅行，還是單純想克服開口的緊張，Mia 都能陪你練。"
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a) => (
            <article
              key={a.title}
              className={`sticker rounded-3xl bg-paper p-6 transition hover:rotate-0 ${a.tilt}`}
            >
              <span className="text-4xl">{a.emoji}</span>
              <h3 className="mt-4 font-display text-xl font-bold">{a.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{a.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= 怎麼開始 ================= */

function Steps() {
  return (
    <section id="how" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionTitle eyebrow="How to start" title="三步驟，今天就開口" />
        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          {/* 連接線 */}
          <span className="absolute top-10 right-[16%] left-[16%] hidden border-t-2 border-dashed border-ink/40 md:block" />
          {STEPS.map((s) => (
            <li key={s.n} className="relative flex flex-col items-center text-center">
              <span
                className={`sticker grid size-20 place-items-center rounded-full font-display text-2xl font-bold ${s.color}`}
              >
                {s.n}
              </span>
              <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-ink/65">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ================= 最後的 CTA ================= */

function FinalCta() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24">
      <div className="sticker relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-coral px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <span className="bob absolute top-6 left-6 text-3xl sm:text-4xl" style={{ "--r": "-10deg" } as CSSProperties}>
          💬
        </span>
        <span
          className="bob absolute right-6 bottom-6 text-3xl sm:text-4xl"
          style={{ "--r": "12deg", animationDelay: "1s" } as CSSProperties}
        >
          🎉
        </span>
        <h2 className="font-display text-3xl leading-tight font-bold sm:text-5xl">
          準備好跟 Mia 說聲
          <br className="sm:hidden" /> <span className="text-sun">“Hi”</span> 了嗎？
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-white/85">註冊免費，不用信用卡。今天的第一句英文，就從這裡開始。</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/signup" variant="sun" className="w-full text-lg sm:w-auto">
            立即免費註冊
          </ButtonLink>
          <ButtonLink href="/login" variant="secondary" className="w-full text-lg sm:w-auto">
            登入繼續練習
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
