import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ChatApp } from "@/components/chat/ChatApp";

export default async function ConversationPage({ params }: PageProps<"/chat/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: conversations }, { data: conversation }, { data: messages }] = await Promise.all([
    supabase.from("conversations").select("id, title, updated_at").order("updated_at", { ascending: false }),
    supabase.from("conversations").select("id").eq("id", id).maybeSingle(),
    supabase.from("messages").select("id, role, content").eq("conversation_id", id).order("created_at"),
  ]);
  if (!conversation) notFound();
  return <ChatApp key={id} initialConversations={conversations ?? []} initialId={id} initialMessages={messages ?? []} />;
}
