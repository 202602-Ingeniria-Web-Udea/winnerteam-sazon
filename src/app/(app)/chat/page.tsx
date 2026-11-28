import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ChatApp } from "@/components/chat/ChatApp";

export const metadata: Metadata = { title: "Chat · Sazón" };

export default async function ChatPage({ searchParams }: PageProps<"/chat">) {
  const { q } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversations")
    .select("id, title, updated_at")
    .order("updated_at", { ascending: false });
  return (
    <ChatApp
      key="new"
      initialConversations={data ?? []}
      initialId={null}
      initialMessages={[]}
      initialPrompt={typeof q === "string" ? q.slice(0, 4000) : undefined}
    />
  );
}
