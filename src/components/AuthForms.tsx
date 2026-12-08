"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";

const LEVELS = [
  { id: "beginner", label: "初學", hint: "能說簡單句子" },
  { id: "intermediate", label: "中級", hint: "日常溝通 OK" },
  { id: "advanced", label: "進階", hint: "想說得更道地" },
];

const GOALS = ["工作", "面試", "旅行", "考試", "交朋友", "興趣"];

/** 登入後要去的頁面：只接受站內路徑，避免被拿來導到外部網站 */
function nextPath() {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/practice";
}

async function postAuth(url: string, body: Record<string, unknown>) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
  if (!data?.ok) throw new Error(data?.error ?? "連線失敗，請稍後再試");
}

/* ================= 註冊 ================= */

export function SignupForm() {
  const [level, setLevel] = useState("intermediate");
  const [goals, setGoals] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await postAuth("/api/auth/register", {
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        level,
        goals,
      });
      window.location.href = nextPath(); // 整頁載入，讓頁首拿到登入狀態
    } catch (err) {
      setError(err instanceof Error ? err.message : "註冊失敗");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold">建立免費帳號</h2>
        <p className="mt-1 text-sm text-ink/55">30 秒完成，不用信用卡</p>
      </div>

      <Field label="暱稱" htmlFor="name">
        <input
          id="name"
          name="name"
          required
          maxLength={30}
          autoComplete="nickname"
          placeholder="Mia 要怎麼稱呼你？"
          className={inputClass}
        />
      </Field>
      <Field label="Email" htmlFor="email">
        <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
      </Field>
      <Field label="密碼" htmlFor="password">
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          placeholder="至少 8 個字元"
          className={inputClass}
        />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">你的英文程度</legend>
        <div className="grid grid-cols-3 gap-2">
          {LEVELS.map((l) => (
            <label
              key={l.id}
              className={`cursor-pointer rounded-2xl border-2 border-ink px-2 py-2.5 text-center transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-coral ${
                level === l.id ? "bg-sun shadow-[2px_2px_0_0_var(--color-ink)]" : "bg-white hover:bg-cream"
              }`}
            >
              <input
                type="radio"
                name="level"
                value={l.id}
                checked={level === l.id}
                onChange={() => setLevel(l.id)}
                className="sr-only"
              />
              <span className="block font-bold">{l.label}</span>
              <span className="block text-[11px] text-ink/60 sm:text-xs">{l.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">
          想練習的目標 <span className="font-normal text-ink/50">（可複選）</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => {
            const on = goals.includes(g);
            return (
              <button
                key={g}
                type="button"
                aria-pressed={on}
                onClick={() => setGoals((prev) => (on ? prev.filter((x) => x !== g) : [...prev, g]))}
                className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-medium transition ${
                  on ? "bg-mint shadow-[2px_2px_0_0_var(--color-ink)]" : "bg-white hover:bg-cream"
                }`}
              >
                {on ? "✓ " : ""}
                {g}
              </button>
            );
          })}
        </div>
      </fieldset>

      <FormError error={error} />
      <SubmitButton busy={busy} label="免費註冊" busyLabel="建立帳號中⋯" />
      <p className="text-center text-sm text-ink/60">
        已經有帳號了？
        <Link href="/login" className="ml-1 font-bold text-coral underline-offset-2 hover:underline">
          登入
        </Link>
      </p>
    </form>
  );
}

/* ================= 登入 ================= */

export function LoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await postAuth("/api/auth/login", { email: form.get("email"), password: form.get("password") });
      window.location.href = nextPath();
    } catch (err) {
      setError(err instanceof Error ? err.message : "登入失敗");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold">歡迎回來 👋</h2>
        <p className="mt-1 text-sm text-ink/55">登入後繼續和 Mia 練習</p>
      </div>
      <Field label="Email" htmlFor="email">
        <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
      </Field>
      <Field label="密碼" htmlFor="password">
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="你的密碼"
          className={inputClass}
        />
      </Field>
      <FormError error={error} />
      <SubmitButton busy={busy} label="登入" busyLabel="登入中⋯" />
      <p className="text-center text-sm text-ink/60">
        還沒有帳號？
        <Link href="/signup" className="ml-1 font-bold text-coral underline-offset-2 hover:underline">
          免費註冊
        </Link>
      </p>
    </form>
  );
}

/* ================= 共用 ================= */

const inputClass =
  "w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 outline-none transition placeholder:text-ink/35 focus:bg-white focus:shadow-[3px_3px_0_0_var(--color-coral)]";

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      {children}
    </div>
  );
}

function FormError({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="pop-in rounded-xl border-2 border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
      ⚠️ {error}
    </p>
  );
}

function SubmitButton({ busy, label, busyLabel }: { busy: boolean; label: string; busyLabel: string }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="sticker press w-full rounded-2xl bg-coral px-5 py-3.5 text-lg font-bold text-white disabled:pointer-events-none disabled:opacity-60"
    >
      {busy ? busyLabel : label}
    </button>
  );
}
