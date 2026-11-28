import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError } from "@/lib/http";
import { getProvider } from "@/lib/ai/provider";
import { loadAssistantConfig } from "@/lib/server/assistant";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const [users, admins, conversations, messages, plans, perDay, topUsers, config] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.conversation.count(),
      prisma.message.count(),
      prisma.mealPlan.count(),
      prisma.$queryRaw<{ day: string; count: number }[]>`
        SELECT to_char(d, 'YYYY-MM-DD') AS day, COALESCE(m.cnt, 0)::int AS count
        FROM generate_series((now() AT TIME ZONE 'utc')::date - 6, (now() AT TIME ZONE 'utc')::date, interval '1 day') d
        LEFT JOIN (
          SELECT "createdAt"::date AS day, count(*) AS cnt
          FROM "Message"
          WHERE "createdAt" >= (now() AT TIME ZONE 'utc')::date - 6
          GROUP BY 1
        ) m ON m.day = d::date
        ORDER BY d`,
      prisma.$queryRaw<{ email: string; full_name: string; messages: number }[]>`
        SELECT u.email, u.name AS full_name, count(m.id)::int AS messages
        FROM "User" u
        JOIN "Conversation" c ON c."userId" = u.id
        JOIN "Message" m ON m."conversationId" = c.id AND m.role = 'user'
        GROUP BY u.id
        ORDER BY messages DESC
        LIMIT 5`,
      loadAssistantConfig(),
    ]);
    return NextResponse.json({
      stats: { users, admins, conversations, messages, plans, messages_per_day: perDay, top_users: topUsers },
      provider: getProvider().name,
      model: config.model,
    });
  } catch (err) {
    return handleError(err);
  }
}
