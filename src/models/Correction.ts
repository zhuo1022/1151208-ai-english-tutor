import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** 糾錯或建議 */
export const CORRECTION_KINDS = [
  "correction", // 有錯，必須改
  "suggestion", // 沒錯，但有更自然／更道地的說法
] as const;

/** 問題類別 */
export const CORRECTION_CATEGORIES = [
  "grammar", // 文法
  "vocabulary", // 用字
  "spelling", // 拼字
  "punctuation", // 標點
  "word-order", // 語序
  "naturalness", // 道地程度、搭配詞
  "tone", // 語氣、正式程度
  "pronunciation", // 發音（語音輸入時）
  "other",
] as const;

export const CORRECTION_SEVERITIES = ["minor", "moderate", "major"] as const;

/** 這筆資料是怎麼產生的 */
export const CORRECTION_SOURCES = [
  "auto", // 對話時 AI 自動產生（目前沒用）
  "grammar-check", // 使用者按「糾正文法」
  "better-answer", // 使用者按「更好的說法」
] as const;

/**
 * 使用者對這條糾錯／建議的處理方式。
 * - pending：還沒處理
 * - applied：採用（例如點「套用」或照著改寫重送）
 * - dismissed：忽略
 */
export const CORRECTION_STATUSES = ["pending", "applied", "dismissed"] as const;

/**
 * 每一條糾錯或建議一筆。
 * 一則使用者訊息可能有多條，用 conversationId + messageId 指回原句。
 */
const CorrectionSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    messageId: { type: Schema.Types.ObjectId, required: true }, // Conversation.messages 裡的那則訊息
    userId: { type: String, index: true }, // 之後做登入再用

    source: { type: String, enum: CORRECTION_SOURCES, default: "auto", index: true },
    kind: { type: String, enum: CORRECTION_KINDS, required: true },
    category: { type: String, enum: CORRECTION_CATEGORIES, default: "other" },
    severity: { type: String, enum: CORRECTION_SEVERITIES, default: "moderate" },

    originalText: { type: String, required: true }, // 原句中有問題的片段
    correctedText: { type: String, required: true }, // 建議改成
    fullOriginalSentence: { type: String }, // 整句原文（方便日後複習時看上下文）
    fullCorrectedSentence: { type: String }, // 整句改寫後
    explanation: { type: String }, // 說明為什麼（可中文）
    alternatives: { type: [String], default: undefined }, // 其他可用說法
    examples: { type: [String], default: undefined }, // 例句

    // 使用者是否有用這條建議
    status: {
      type: String,
      enum: CORRECTION_STATUSES,
      default: "pending",
      index: true,
    },
    appliedAt: { type: Date },
    appliedInMessageId: { type: Schema.Types.ObjectId }, // 採用後重新送出的那則訊息

    model: { type: String }, // 產生這條糾錯的 AI 模型
  },
  { timestamps: true },
);

CorrectionSchema.index({ conversationId: 1, messageId: 1 });
CorrectionSchema.index({ userId: 1, category: 1, createdAt: -1 }); // 之後做「常犯錯誤」統計

export type CorrectionDoc = InferSchemaType<typeof CorrectionSchema>;

export const Correction: Model<CorrectionDoc> =
  (models.Correction as Model<CorrectionDoc>) ||
  model<CorrectionDoc>("Correction", CorrectionSchema);
