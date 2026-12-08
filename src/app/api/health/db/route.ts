import { connectDB } from "@/lib/mongodb";

/** 檢查 MongoDB 是否連得上：GET /api/health/db */
export async function GET() {
  try {
    const conn = await connectDB();
    return Response.json({ ok: true, db: conn.connection.name });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[health/db] ${message}\n`);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
