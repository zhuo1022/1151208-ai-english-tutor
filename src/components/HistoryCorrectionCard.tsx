import { CATEGORY_LABELS } from "@/lib/chat-types";
import type { HistoryCorrection } from "@/lib/history";

/** 歷史紀錄裡的一筆糾錯／更好的說法（純顯示） */
export function HistoryCorrectionCard({
  c,
  showSentence = false,
  sentence,
}: {
  c: HistoryCorrection;
  showSentence?: boolean; // 糾錯紀錄總覽：顯示原句
  sentence?: string;
}) {
  if (c.source === "better-answer") {
    return (
      <div className="rounded-2xl border-2 border-ink bg-[#FFF4D1] px-4 py-3 text-sm shadow-[3px_3px_0_0_var(--color-ink)]">
        <p className="text-xs font-bold text-amber-700">✨ 更好的說法</p>
        {showSentence && (
          <p className="mt-1.5 text-ink/50">
            <span className="font-semibold">原句：</span>
            {c.originalText}
          </p>
        )}
        <p className="mt-1.5 text-[15px] leading-relaxed font-medium">{c.correctedText}</p>
        {c.examples.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {c.examples.map((e) => (
              <li key={e} className="rounded-xl border-2 border-ink/80 bg-white px-2.5 py-0.5 text-[13px]">
                {e}
              </li>
            ))}
          </ul>
        )}
        {c.explanation && <p className="mt-2 text-xs leading-relaxed text-ink/55">💡 {c.explanation}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-ink bg-[#FFECE8] px-4 py-3 text-sm shadow-[3px_3px_0_0_var(--color-ink)]">
      <div className="flex items-center gap-2">
        <p className="text-xs font-bold text-rose-600">{c.kind === "suggestion" ? "💡 建議" : "✏️ 文法修正"}</p>
        <span className="rounded-full border border-ink/20 bg-white px-2 py-0.5 text-xs font-semibold text-ink/60">
          {CATEGORY_LABELS[c.category] ?? c.category}
        </span>
      </div>
      {showSentence && sentence && (
        <p className="mt-1.5 text-ink/50">
          <span className="font-semibold">原句：</span>
          {sentence}
        </p>
      )}
      <p className="mt-1.5 leading-relaxed">
        <span className="text-ink/45 line-through">{c.originalText}</span>
        <span className="mx-1.5 text-ink/45">→</span>
        <span className="font-semibold text-emerald-700">{c.correctedText}</span>
      </p>
      {c.explanation && <p className="mt-1 leading-relaxed text-ink/70">{c.explanation}</p>}
      {showSentence && c.fullCorrectedSentence && (
        <p className="mt-1.5 text-xs text-ink/55">✅ {c.fullCorrectedSentence}</p>
      )}
    </div>
  );
}
