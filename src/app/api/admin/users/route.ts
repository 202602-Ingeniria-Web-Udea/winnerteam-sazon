import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError } from "@/lib/http";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const rows = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        enabled: true,
        createdAt: true,
        _count: { select: { conversations: true, mealPlans: true } },
      },
    });
    return NextResponse.json({
      users: rows.map((u) => ({
        id: u.id,
        email: u.email,
        full_name: u.name,
        role: u.role,
        enabled: u.enabled,
        created_at: u.createdAt.toISOString(),
        conversations: u._count.conversations,
        plans: u._count.mealPlans,
      })),
    });
  } catch (err) {
    return handleError(err);
  }
}
