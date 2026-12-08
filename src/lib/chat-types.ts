/** API 的請求與回應格式（前後端共用，不可 import mongoose） */

/** 老師的表情 */
export const TEACHER_MOODS = ["happy", "excited", "thinking", "encouraging", "surprised"] as const;
export type TeacherMood = (typeof TEACHER_MOODS)[number];

type Fail = { ok: false; error: string };

/* ===== POST /api/chat ===== */

export type ChatRequest = {
  scenarioId: string;
  conversationId?: string | null; // 第一句不用帶，API 會建立新的練習並回傳
  message: string;
};

export type ChatResponse =
  | {
      ok: true;
      conversationId: string;
      userMessageId: string;
      reply: {
        id: string;
        content: string; // 老師的英文回覆
        translation: string; // 繁中翻譯
        mood: TeacherMood;
      };
    }
  | Fail;

export const MAX_MESSAGE_LENGTH = 500;

/* ===== POST /api/grammar、POST /api/better-answer ===== */

/** 兩個回饋 API 都只要指定是哪一句（內容由後端從資料庫讀） */
export type FeedbackRequest = { conversationId: string; messageId: string };

export type GrammarCorrection = {
  id: string;
  category: string;
  severity: "minor" | "moderate" | "major";
  originalText: string; // 原句中有問題的片段
  correctedText: string; // 改成
  explanation: string; // 繁中說明
};

export type GrammarResult = {
  isCorrect: boolean;
  originalSentence: string;
  correctedSentence: string; // 整句修正後
  comment: string; // 一句鼓勵／總評
  corrections: GrammarCorrection[];
};

export type GrammarResponse = ({ ok: true } & GrammarResult) | Fail;

export type BetterAnswerResult = {
  id: string;
  originalSentence: string;
  betterAnswer: string; // 更好、更完整的說法
  translation: string;
  explanation: string; // 為什麼比較好
  keyPhrases: { phrase: string; meaning: string }[];
};

export type BetterAnswerResponse = ({ ok: true } & BetterAnswerResult) | Fail;

/** 錯誤類別的中文名稱 */
export const CATEGORY_LABELS: Record<string, string> = {
  grammar: "文法",
  vocabulary: "用字",
  spelling: "拼字",
  punctuation: "標點",
  "word-order": "語序",
  naturalness: "更道地",
  tone: "語氣",
  pronunciation: "發音",
  other: "其他",
};
