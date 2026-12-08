import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** 一場練習的狀態 */
export const CONVERSATION_STATUSES = [
  "active", // 練習中
  "completed", // 使用者結束練習
  "abandoned", // 中途離開、沒有正常結束
] as const;

/** 訊息角色 */
export const MESSAGE_ROLES = [
  "user", // 學生
  "assistant", // AI 家教
  "system", // 系統提示（例如情境設定），通常不顯示給使用者
] as const;

/** 英文程度（CEFR） */
export const ENGLISH_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

/**
 * 對話中的一則訊息。
 * 保留 _id，讓 Correction 可以用 messageId 指回是哪一句被糾錯。
 */
const MessageSchema = new Schema(
  {
    role: { type: String, enum: MESSAGE_ROLES, required: true },
    content: { type: String, required: true },
    translation: { type: String }, // assistant 訊息的繁中翻譯
    // 使用者採用糾錯建議改寫後重新送出時，記下原本那句與使用的建議
    revisedFrom: { type: String }, // 改寫前的原句
    appliedCorrectionIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Correction" }],
      default: undefined,
    },
    inputMode: { type: String, enum: ["text", "voice"], default: "text" }, // 打字或語音輸入
    model: { type: String }, // assistant 訊息用的 AI 模型
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

/** 一場練習（完整對話紀錄） */
const ConversationSchema = new Schema(
  {
    userId: { type: String, index: true }, // 之後做登入再用，目前可留空
    title: { type: String, trim: true }, // 例：「在咖啡廳點餐」
    topic: { type: String, trim: true }, // 主題／情境，例：ordering-coffee
    level: { type: String, enum: ENGLISH_LEVELS }, // 練習設定的程度
    status: {
      type: String,
      enum: CONVERSATION_STATUSES,
      default: "active",
      index: true,
    },
    messages: { type: [MessageSchema], default: [] },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    // 結束時的統計與回饋（可由 AI 產生）
    summary: { type: String }, // 本次練習總結
    stats: {
      userMessageCount: { type: Number, default: 0 },
      correctionCount: { type: Number, default: 0 }, // 產生的糾錯／建議數
      appliedCorrectionCount: { type: Number, default: 0 }, // 被使用者採用的數量
    },
  },
  { timestamps: true },
);

ConversationSchema.index({ userId: 1, createdAt: -1 });

export type ConversationDoc = InferSchemaType<typeof ConversationSchema>;
export type MessageDoc = InferSchemaType<typeof MessageSchema>;

export const Conversation: Model<ConversationDoc> =
  (models.Conversation as Model<ConversationDoc>) ||
  model<ConversationDoc>("Conversation", ConversationSchema);
