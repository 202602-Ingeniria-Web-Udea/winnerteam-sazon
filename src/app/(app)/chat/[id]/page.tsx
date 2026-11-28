import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { conversationJSON, messageJSON } from "@/lib/server/serialize";
import { ChatApp } from "@/components/chat/ChatApp";

export default async function ConversationPage({ params }: PageProps<"/chat/[id]">) {
  const [{ id }, user] = await Promise.all([params, requirePageUser()]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [conversations, conversation] = await Promise.all([
    prisma.conversation.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } }),
    prisma.conversation.findFirst({
      where: { id, userId: user.id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    }),
  ]);
  if (!conversation) notFound();
  return (
    <ChatApp
      key={id}
      initialConversations={conversations.map(conversationJSON)}
      initialId={id}
      initialMessages={conversation.messages.map(messageJSON)}
    />
  );
}
