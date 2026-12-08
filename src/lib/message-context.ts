import { isValidObjectId } from "mongoose";
import { HttpError } from "./api-errors";
import { connectDB } from "./mongodb";
import { getScenario } from "./scenarios";
import { Conversation } from "@/models/Conversation";

/**
 * 依 { conversationId, messageId } 從資料庫找出使用者說的那句話，
 * 以及前一句老師說的話（給 AI 當上下文）。
 * 內容以資料庫為準，不相信前端送來的文字。
 * 一定要傳入目前登入者的 userId：別人的練習一律回 404。
 */
export async function loadUserMessage(body: unknown, userId: string) {
  const { conversationId, messageId } = (body ?? {}) as Record<string, unknown>;
  if (!isValidObjectId(conversationId) || !isValidObjectId(messageId)) {
    throw new HttpError(400, "缺少或錯誤的 conversationId / messageId");
  }

  await connectDB();
  const conversation = await Conversation.findOne({ _id: conversationId, userId });
  if (!conversation) throw new HttpError(404, "找不到這場練習");

  const index = conversation.messages.findIndex((m) => m._id.toString() === String(messageId));
  if (index < 0) throw new HttpError(404, "找不到這則訊息");
  const message = conversation.messages[index];
  if (message.role !== "user") throw new HttpError(400, "只能檢查你自己說的話");

  const scenario = getScenario(conversation.topic);
  if (!scenario) throw new HttpError(400, "找不到這場練習的場景");

  const before = conversation.messages.slice(0, index);
  const previousLine = before.findLast((m) => m.role === "assistant")?.content;
  // 前面幾句對話（讓「更好的說法」跟學生先前說過的內容一致）
  const earlier = before
    .filter((m) => m.role === "user" || m.role === "assistant")
    .slice(-7, -1)
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  return { conversation, message, scenario, previousLine, earlier };
}
