import { CORRECTION_CATEGORIES, CORRECTION_SEVERITIES } from "@/models/Correction";
import { createJson } from "./openai";
import type { Scenario } from "./scenarios";

type Context = {
  scenario: Scenario;
  previousLine?: string; // 前一句老師說的話
  message: string; // 學生說的話
  earlier?: { role: "user" | "assistant"; content: string }[]; // 更早的對話
};

function contextText({ scenario, previousLine, message, earlier }: Context) {
  const history = earlier?.length
    ? "Earlier conversation:\n" +
      earlier.map((m) => `${m.role === "user" ? "Learner" : "Other person"}: ${m.content}`).join("\n")
    : "";
  return [
    `Scenario: ${scenario.en} (the other person is: ${scenario.role})`,
    history,
    previousLine ? `The other person said: "${previousLine}"` : "",
    `The learner replied: "${message}"`,
  ]
    .filter(Boolean)
    .join("\n");
}

/* ========== 糾正文法 ========== */

const GRAMMAR_INSTRUCTIONS = `You are a friendly English grammar coach for learners in Taiwan.
Check ONLY the learner's reply (the other person's line is context).

Rules:
- Your ONLY job is to fix language errors. Never add new content, ideas or details, and never judge whether the answer is complete, detailed or persuasive enough. A short but correct reply is correct.
- Find real errors: grammar, tense, articles, prepositions, wrong word, spelling, word order, missing words.
- Do not flag capitalization, missing final punctuation, contractions or casual spoken style unless it is actually wrong.
- "correctedSentence": the whole reply with the MINIMUM edits needed to be correct. Keep the learner's own words and meaning. If it is already correct, return it unchanged.
- "corrections": one item per distinct error. "originalText" must be copied exactly from the learner's reply (shortest span with the problem); "correctedText" is the fix for that span. Return [] if correct.
- If the reply is fully or partly in Chinese, translate that part into correct English in "correctedSentence" and add a correction for it with category "vocabulary".
- "explanation": fluent Traditional Chinese (Taiwan), clear rule a teacher would give, 60 characters at most.
- "comment": one encouraging sentence in Traditional Chinese (Taiwan), 40 characters at most, summarizing how they did.`;

const GRAMMAR_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["isCorrect", "correctedSentence", "comment", "corrections"],
  properties: {
    isCorrect: { type: "boolean" },
    correctedSentence: { type: "string" },
    comment: { type: "string" },
    corrections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["category", "severity", "originalText", "correctedText", "explanation"],
        properties: {
          category: { type: "string", enum: [...CORRECTION_CATEGORIES] },
          severity: { type: "string", enum: [...CORRECTION_SEVERITIES] },
          originalText: { type: "string" },
          correctedText: { type: "string" },
          explanation: { type: "string" },
        },
      },
    },
  },
};

export type GrammarCheck = {
  isCorrect: boolean;
  correctedSentence: string;
  comment: string;
  corrections: {
    category: (typeof CORRECTION_CATEGORIES)[number];
    severity: (typeof CORRECTION_SEVERITIES)[number];
    originalText: string;
    correctedText: string;
    explanation: string;
  }[];
};

export async function checkGrammar(ctx: Context): Promise<GrammarCheck> {
  const result = await createJson<GrammarCheck>({
    name: "grammar_check",
    instructions: GRAMMAR_INSTRUCTIONS,
    // 不給前一句：模型看到「對方在問什麼」就容易幫學生補內容，而不是只改文法
    input: contextText({ scenario: ctx.scenario, message: ctx.message }),
    schema: GRAMMAR_SCHEMA,
  });

  const kept = result.corrections.filter(
    (c) =>
      c.originalText.trim() &&
      c.originalText !== c.correctedText &&
      ctx.message.includes(c.originalText) &&
      !isAddingContent(c.originalText, c.correctedText),
  );
  // 有被過濾掉的修改時，整句改用保留下來的修改重新組出來
  if (kept.length !== result.corrections.length) {
    result.correctedSentence = kept.reduce(
      (s, c) => s.replace(c.originalText, c.correctedText),
      ctx.message,
    );
  }
  result.corrections = kept;
  result.isCorrect = kept.length === 0;
  return result;
}

/** 改完的字數比原本多很多＝在補內容，不是在改錯 */
function isAddingContent(original: string, corrected: string) {
  if (/[㐀-鿿]/.test(original)) return false; // 中文翻成英文本來就會變長
  const words = (s: string) => s.trim().split(/\s+/).length;
  return words(corrected) > words(original) * 2 + 4;
}

/* ========== 更好、更完整的回答 ========== */

const BETTER_INSTRUCTIONS = `You are Mia, an English speaking coach for learners in Taiwan.
Given the conversation context, write a better and more complete answer the learner could have said instead.

Rules:
- Keep the learner's intent and facts, and stay consistent with everything the learner said earlier in the conversation. You may add one natural, plausible detail so the answer feels complete, but never contradict earlier facts.
- Do not add greetings (like "Good morning") unless the learner is greeting.
- Never use placeholders such as [Your Name] or [Company]; leave out details you do not know instead.
- Natural spoken English that fits the scenario and the relationship (formal for interviews/meetings, casual for friends/partner).
- Aim about one level above the learner: richer vocabulary and useful expressions, but still easy to say out loud.
- 1–3 sentences, 50 words at most. It must answer what the other person said.
- If the learner wrote in Chinese, express their meaning in English.
- "translation": Traditional Chinese (Taiwan) translation of "betterAnswer".
- "explanation": Traditional Chinese (Taiwan), 80 characters at most: what makes this answer better than the learner's.
- "keyPhrases": 2–4 useful expressions taken exactly from "betterAnswer", each with a short Traditional Chinese meaning.`;

const BETTER_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["betterAnswer", "translation", "explanation", "keyPhrases"],
  properties: {
    betterAnswer: { type: "string" },
    translation: { type: "string" },
    explanation: { type: "string" },
    keyPhrases: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["phrase", "meaning"],
        properties: { phrase: { type: "string" }, meaning: { type: "string" } },
      },
    },
  },
};

export type BetterAnswer = {
  betterAnswer: string;
  translation: string;
  explanation: string;
  keyPhrases: { phrase: string; meaning: string }[];
};

export function suggestBetterAnswer(ctx: Context) {
  return createJson<BetterAnswer>({
    name: "better_answer",
    instructions: BETTER_INSTRUCTIONS,
    input: contextText(ctx),
    schema: BETTER_SCHEMA,
  });
}
