import { isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import { Conversation } from "@/models/Conversation";
import { Correction } from "@/models/Correction";

/**
 * 歷史紀錄查詢（只在伺服器端使用）。
 * 每個查詢都一定帶 userId 條件，所以就算有人猜到別人的 id，也查不到別人的資料。
 */

export type ConversationSummary = {
  id: string;
  topic: string;
  title: string;
  startedAt: Date;
  updatedAt: Date;
  userMessageCount: number;
  correctionCount: number;
  lastUserMessage: string;
};

export async function listConversations(userId: string): Promise<ConversationSummary[]> {
  await connectDB();
  const rows = await Conversation.find({ userId })
    .sort({ updatedAt: -1 })
    .limit(100)
    .select({ topic: 1, title: 1, startedAt: 1, updatedAt: 1, stats: 1, messages: { $slice: -6 } })
    .lean();

  return rows.map((c) => ({
    id: c._id.toString(),
    topic: c.topic ?? "",
    title: c.title ?? "",
    startedAt: c.startedAt ?? c.createdAt,
    updatedAt: c.updatedAt,
    userMessageCount: c.stats?.userMessageCount ?? 0,
    correctionCount: c.stats?.correctionCount ?? 0,
    lastUserMessage: c.messages.findLast((m) => m.role === "user")?.content ?? "",
  }));
}

export type HistoryCorrection = {
  id: string;
  source: string;
  kind: string;
  category: string;
  originalText: string;
  correctedText: string;
  fullCorrectedSentence: string;
  explanation: string;
  examples: string[];
  createdAt: Date;
};

function toHistoryCorrection(c: {
  _id: { toString(): string };
  source?: string | null;
  kind: string;
  category?: string | null;
  originalText: string;
  correctedText: string;
  fullCorrectedSentence?: string | null;
  explanation?: string | null;
  examples?: string[] | null;
  createdAt: Date;
}): HistoryCorrection {
  return {
    id: c._id.toString(),
    source: c.source ?? "auto",
    kind: c.kind,
    category: c.category ?? "other",
    originalText: c.originalText,
    correctedText: c.correctedText,
    fullCorrectedSentence: c.fullCorrectedSentence ?? "",
    explanation: c.explanation ?? "",
    examples: c.examples ?? [],
    createdAt: c.createdAt,
  };
}

export type ConversationDetail = {
  id: string;
  topic: string;
  title: string;
  startedAt: Date;
  messages: { id: string; role: string; content: string; translation: string; createdAt: Date }[];
  /** messageId → 這句話的糾錯／建議 */
  correctionsByMessage: Record<string, HistoryCorrection[]>;
  correctionCount: number;
};

/** 取得一場練習的完整內容；不是自己的或不存在都回 null */
export async function getConversationDetail(
  userId: string,
  conversationId: string,
): Promise<ConversationDetail | null> {
  if (!isValidObjectId(conversationId)) return null;
  await connectDB();

  const c = await Conversation.findOne({ _id: conversationId, userId }).lean();
  if (!c) return null;

  const corrections = await Correction.find({ conversationId: c._id, userId })
    .sort({ createdAt: 1 })
    .lean();

  const correctionsByMessage: Record<string, HistoryCorrection[]> = {};
  for (const k of corrections) {
    (correctionsByMessage[k.messageId.toString()] ??= []).push(toHistoryCorrection(k));
  }

  return {
    id: c._id.toString(),
    topic: c.topic ?? "",
    title: c.title ?? "",
    startedAt: c.startedAt ?? c.createdAt,
    messages: c.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        id: m._id.toString(),
        role: m.role,
        content: m.content,
        translation: m.translation ?? "",
        createdAt: m.createdAt,
      })),
    correctionsByMessage,
    correctionCount: corrections.length,
  };
}

export type CorrectionWithContext = HistoryCorrection & {
  conversationId: string;
  topic: string;
  originalSentence: string;
};

/** 所有糾錯紀錄（新到舊），附上是哪一場練習 */
export async function listCorrections(userId: string): Promise<CorrectionWithContext[]> {
  await connectDB();
  const rows = await Correction.find({ userId }).sort({ createdAt: -1 }).limit(200).lean();
  if (!rows.length) return [];

  const convIds = [...new Set(rows.map((r) => r.conversationId.toString()))];
  const convs = await Conversation.find({ _id: { $in: convIds }, userId }).select({ topic: 1 }).lean();
  const topicById = new Map(convs.map((c) => [c._id.toString(), c.topic ?? ""]));

  return rows
    .filter((r) => topicById.has(r.conversationId.toString())) // 對應的練習已刪除就不顯示
    .map((r) => ({
      ...toHistoryCorrection(r),
      conversationId: r.conversationId.toString(),
      topic: topicById.get(r.conversationId.toString()) ?? "",
      originalSentence: r.fullOriginalSentence ?? r.originalText,
    }));
}
