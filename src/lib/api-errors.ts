import OpenAI from "openai";

/** 可以直接回給前端的錯誤（訊息會顯示在畫面上） */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function fail(error: string, status: number) {
  return Response.json({ ok: false as const, error }, { status });
}

/** API route 共用的錯誤處理 */
export function handleRouteError(e: unknown, tag: string) {
  if (e instanceof HttpError) return fail(e.message, e.status);
  if (e instanceof OpenAI.APIError) {
    process.stderr.write(`[${tag}] OpenAI error ${e.status}: ${e.message}\n`);
    if (e.status === 401) return fail("OpenAI API Key 無效，請檢查 .env.local", 502);
    if (e.status === 429) return fail("OpenAI 額度不足或請求太頻繁，請稍後再試", 429);
    return fail("老師暫時無法回應，請稍後再試", 502);
  }
  // 不把 Error 物件傳給 console.error（WASM SWC 環境下會讓回應變成空的 500）
  process.stderr.write(`[${tag}] ${e instanceof Error ? e.stack : String(e)}\n`);
  return fail("發生錯誤，請稍後再試", 500);
}
