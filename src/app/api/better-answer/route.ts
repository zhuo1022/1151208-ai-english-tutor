import { fail, handleRouteError } from "@/lib/api-errors";
import type { BetterAnswerResponse } from "@/lib/chat-types";
import { suggestBetterAnswer } from "@/lib/feedback";
import { loadUserMessage } from "@/lib/message-context";
import { OPENAI_MODEL } from "@/lib/openai";
import { requireUser } from "@/lib/session";
import { Conversation } from "@/models/Conversation";
import { Correction } from "@/models/Correction";

export const maxDuration = 60;

/**
 * POST /api/better-answer：針對使用者某一句話，給一個更好、更完整的說法
 * Body（JSON）：{ conversationId, messageId }（需要登入，只能查自己的訊息）
 * 結果存成一筆 Correction（source: "better-answer", kind: "suggestion"）。
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("請用 JSON 格式送出", 400);
  }

  try {
    const user = await requireUser();
    const { conversation, message, scenario, previousLine, earlier } = await loadUserMessage(body, user.id);
    const result = await suggestBetterAnswer({
      scenario,
      previousLine,
      earlier,
      message: message.content,
    });

    const saved = await Correction.create({
      source: "better-answer",
      kind: "suggestion",
      category: "naturalness",
      severity: "minor",
      conversationId: conversation._id,
      messageId: message._id,
      userId: user.id,
      originalText: message.content,
      correctedText: result.betterAnswer,
      fullOriginalSentence: message.content,
      fullCorrectedSentence: result.betterAnswer,
      explanation: result.explanation,
      examples: result.keyPhrases.map((k) => `${k.phrase}：${k.meaning}`),
      model: OPENAI_MODEL,
    });

    await Conversation.updateOne(
      { _id: conversation._id, userId: user.id },
      { $inc: { "stats.correctionCount": 1 } },
    );

    return Response.json({
      ok: true,
      id: saved._id.toString(),
      originalSentence: message.content,
      betterAnswer: result.betterAnswer,
      translation: result.translation,
      explanation: result.explanation,
      keyPhrases: result.keyPhrases,
    } satisfies BetterAnswerResponse);
  } catch (e) {
    return handleRouteError(e, "api/better-answer");
  }
}
