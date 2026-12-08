import { Types, isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getScenario } from "@/lib/scenarios";
import { getTutorReply, type HistoryMessage } from "@/lib/tutor";
import { OPENAI_MODEL } from "@/lib/openai";
import { fail, handleRouteError } from "@/lib/api-errors";
import { requireUser } from "@/lib/session";
import { MAX_MESSAGE_LENGTH, type ChatResponse } from "@/lib/chat-types";
import { Conversation } from "@/models/Conversation";

export const maxDuration = 60;

/** 送給 AI 的最近訊息數（太長會變慢又變貴） */
const HISTORY_LIMIT = 20;

/**
 * POST /api/chat
 * Body（JSON）：{ scenarioId, conversationId?, message }
 * 第一句不帶 conversationId，會建立新的練習（含老師的開場白）並回傳 conversationId。
 * 需要登入；練習會記錄 userId，只能接續自己的練習。
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("請用 JSON 格式送出", 400);
  }

  const scenario = getScenario(body.scenarioId);
  if (!scenario) return fail("找不到這個練習場景", 400);

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return fail("請輸入訊息", 400);
  if (message.length > MAX_MESSAGE_LENGTH) {
    return fail(`訊息不能超過 ${MAX_MESSAGE_LENGTH} 個字元`, 400);
  }

  try {
    const user = await requireUser();
    await connectDB();

    // 找到或建立這場練習
    const { conversationId } = body;
    let conversation;
    if (conversationId) {
      if (!isValidObjectId(conversationId)) return fail("練習編號格式不正確", 400);
      // 用 userId 一起查：別人的練習一律當作不存在
      conversation = await Conversation.findOne({ _id: conversationId, userId: user.id });
      if (!conversation || conversation.topic !== scenario.id) return fail("找不到這場練習", 404);
      if (conversation.status !== "active") return fail("這場練習已經結束了", 409);
    } else {
      conversation = await Conversation.create({
        userId: user.id,
        title: `${scenario.zh}｜${scenario.en}`,
        topic: scenario.id,
        messages: [
          { role: "assistant", content: scenario.opening, translation: scenario.openingZh },
        ],
      });
    }

    const history: HistoryMessage[] = conversation.messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .slice(-HISTORY_LIMIT)
      .map((m) => ({ role: m.role as HistoryMessage["role"], content: m.content }));
    history.push({ role: "user", content: message });

    const result = await getTutorReply(scenario.id, history);

    const userMessageId = new Types.ObjectId();
    const replyId = new Types.ObjectId();

    await Conversation.updateOne(
      { _id: conversation._id, userId: user.id },
      {
        $push: {
          messages: {
            $each: [
              { _id: userMessageId, role: "user", content: message, inputMode: "text" },
              {
                _id: replyId,
                role: "assistant",
                content: result.reply,
                translation: result.translation,
                model: OPENAI_MODEL,
              },
            ],
          },
        },
        $inc: { "stats.userMessageCount": 1 },
      },
    );

    return Response.json({
      ok: true,
      conversationId: conversation._id.toString(),
      userMessageId: userMessageId.toString(),
      reply: {
        id: replyId.toString(),
        content: result.reply,
        translation: result.translation,
        mood: result.mood,
      },
    } satisfies ChatResponse);
  } catch (e) {
    return handleRouteError(e, "api/chat");
  }
}
