import { fail, handleRouteError } from "@/lib/api-errors";
import { connectDB } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { getSession } from "@/lib/session";
import { USER_LEVELS, User } from "@/models/User";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GOALS = ["工作", "面試", "旅行", "考試", "交朋友", "興趣"];

/** POST /api/auth/register  { name, email, password, level?, goals? } → 註冊並直接登入 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const level = USER_LEVELS.find((l) => l === body?.level) ?? "intermediate";
  const goals = Array.isArray(body?.goals) ? body.goals.filter((g) => GOALS.includes(g)) : [];

  if (!name) return fail("請輸入暱稱", 400);
  if (name.length > 30) return fail("暱稱最多 30 個字", 400);
  if (!EMAIL_RE.test(email) || email.length > 254) return fail("Email 格式不正確", 400);
  if (password.length < 8) return fail("密碼至少要 8 個字元", 400);
  if (password.length > 128) return fail("密碼太長了", 400);

  try {
    await connectDB();
    if (await User.exists({ email })) return fail("這個 Email 已經註冊過了", 409);

    const user = await User.create({
      email,
      name,
      level,
      goals,
      passwordHash: await hashPassword(password),
    });

    const session = await getSession();
    session.userId = user._id.toString();
    session.email = user.email;
    session.name = user.name;
    await session.save();

    return Response.json({ ok: true, user: { id: session.userId, email, name } });
  } catch (e) {
    // 兩個請求同時註冊同一個 Email 時，unique index 會擋下來
    if ((e as { code?: number })?.code === 11000) return fail("這個 Email 已經註冊過了", 409);
    return handleRouteError(e, "api/auth/register");
  }
}
