import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { conversationJSON } from "@/lib/server/serialize";
import { ChatApp } from "@/components/chat/ChatApp";

export const metadata: Metadata = { title: "Chat · Sazón" };

export default async function ChatPage({ searchParams }: PageProps<"/chat">) {
  const [{ q }, user] = await Promise.all([searchParams, requirePageUser()]);
  const rows = await prisma.conversation.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
  return (
    <ChatApp
      key="new"
      initialConversations={rows.map(conversationJSON)}
      initialId={null}
      initialMessages={[]}
      initialPrompt={typeof q === "string" ? q.slice(0, 4000) : undefined}
    />
  );
}
