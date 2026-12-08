import { fail, handleRouteError } from "@/lib/api-errors";
import type { GrammarResponse } from "@/lib/chat-types";
import { checkGrammar } from "@/lib/feedback";
import { loadUserMessage } from "@/lib/message-context";
import { OPENAI_MODEL } from "@/lib/openai";
import { requireUser } from "@/lib/session";
import { Conversation } from "@/models/Conversation";
import { Correction } from "@/models/Correction";

export const maxDuration = 60;

/**
 * POST /api/grammar：糾正使用者某一句話的文法
 * Body（JSON）：{ conversationId, messageId }（需要登入，只能查自己的訊息）
 * 每個錯誤存成一筆 Correction（source: "grammar-check"）。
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
    const { conversation, message, scenario, previousLine } = await loadUserMessage(body, user.id);
    const result = await checkGrammar({ scenario, previousLine, message: message.content });

    const saved = result.corrections.length
      ? await Correction.insertMany(
          result.corrections.map((c) => ({
            ...c,
            source: "grammar-check",
            kind: "correction",
            conversationId: conversation._id,
            messageId: message._id,
            userId: user.id,
            fullOriginalSentence: message.content,
            fullCorrectedSentence: result.correctedSentence,
            model: OPENAI_MODEL,
          })),
        )
      : [];

    if (saved.length) {
      await Conversation.updateOne(
        { _id: conversation._id, userId: user.id },
        { $inc: { "stats.correctionCount": saved.length } },
      );
    }

    return Response.json({
      ok: true,
      isCorrect: result.isCorrect,
      originalSentence: message.content,
      correctedSentence: result.isCorrect ? message.content : result.correctedSentence,
      comment: result.comment,
      corrections: saved.map((c) => ({
        id: c._id.toString(),
        category: c.category ?? "other",
        severity: c.severity ?? "moderate",
        originalText: c.originalText,
        correctedText: c.correctedText,
        explanation: c.explanation ?? "",
      })),
    } satisfies GrammarResponse);
  } catch (e) {
    return handleRouteError(e, "api/grammar");
  }
}
