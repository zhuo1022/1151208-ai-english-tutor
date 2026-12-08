import OpenAI from "openai";
import { HttpError } from "./api-errors";

export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5-mini";

type JsonRequest = {
  name: string; // schema 名稱
  instructions: string;
  input: string | { role: "user" | "assistant"; content: string }[];
  schema: Record<string, unknown>;
};

/** 呼叫 OpenAI，用 Structured Outputs（strict）拿回符合 schema 的 JSON */
export async function createJson<T>({ name, instructions, input, schema }: JsonRequest): Promise<T> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new HttpError(500, "伺服器沒有設定 OPENAI_API_KEY");

  const client = new OpenAI({ apiKey });
  const isReasoningModel = /^(gpt-5|o\d)/.test(OPENAI_MODEL);

  const response = await client.responses.create({
    model: OPENAI_MODEL,
    instructions,
    input,
    // 對話要快，推理強度用最低
    ...(isReasoningModel ? { reasoning: { effort: "minimal" as const } } : {}),
    text: { format: { type: "json_schema", name, strict: true, schema } },
  });

  if (!response.output_text) throw new Error("AI 沒有回傳結果");
  return JSON.parse(response.output_text) as T;
}
