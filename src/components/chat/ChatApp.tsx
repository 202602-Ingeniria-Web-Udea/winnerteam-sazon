"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Plus, RotateCcw } from "lucide-react";
import { sendChat } from "@/lib/chat-stream";
import type { ConversationItem, UIMessage } from "@/lib/chat-types";
import { Sidebar } from "./Sidebar";
import { MessageList } from "./MessageList";
import { Composer } from "./Composer";
import { EmptyState } from "./EmptyState";

interface Props {
  initialConversations: ConversationItem[];
  initialId: string | null;
  initialMessages: UIMessage[];
  initialPrompt?: string;
}

type Status = "idle" | "waiting" | "streaming";

export function ChatApp({ initialConversations, initialId, initialMessages, initialPrompt }: Props) {
  const router = useRouter();
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialId);
  const [messages, setMessages] = useState<UIMessage[]>(initialMessages);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<{ message: string; retryText: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const busy = status !== "idle";
  const promptSent = useRef(false);

  const refreshConversations = useCallback(async () => {
    const res = await fetch("/api/conversations");
    if (res.ok) setConversations((await res.json()).conversations);
  }, []);

  const send = useCallback(
    async (text: string, opts: { retry?: boolean } = {}) => {
      const message = text.trim();
      if (!message || busy) return;
      setError(null);
      setStatus("waiting");
      if (!opts.retry) setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", content: message }]);

      let conversationId = activeId;
      if (!conversationId) {
        const res = await fetch("/api/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        if (!res.ok) {
          setStatus("idle");
          setError({ message: "No se pudo crear la conversación. Intenta de nuevo.", retryText: message });
          return;
        }
        const { conversation } = await res.json();
        conversationId = conversation.id as string;
        setActiveId(conversationId);
        setConversations((c) => [conversation, ...c]);
        window.history.replaceState(null, "", `/chat/${conversationId}`);
      }

      const assistantId = `a-${Date.now()}`;
      setMessages((m) => [...m, { id: assistantId, role: "assistant" as const, content: "" }]);

      const result = await sendChat({ conversationId, message, retry: opts.retry }, (full) => {
        setStatus("streaming");
        setMessages((m) => m.map((msg) => (msg.id === assistantId ? { ...msg, content: full } : msg)));
      });

      if (result.error) {
        setMessages((m) =>
          result.text.trim()
            ? m.map((msg) => (msg.id === assistantId ? { ...msg, content: result.text } : msg))
            : m.filter((msg) => msg.id !== assistantId),
        );
        // Si hubo texto parcial, ya quedó guardado; reintentar pediría una respuesta nueva.
        setError({ message: result.error.error, retryText: message });
      }
      setStatus("idle");
      refreshConversations();
    },
    [activeId, busy, refreshConversations],
  );

  useEffect(() => {
    if (initialPrompt && !promptSent.current) {
      promptSent.current = true;
      send(initialPrompt);
    }
  }, [initialPrompt, send]);

  const newChat = () => {
    setSidebarOpen(false);
    if (!activeId) return;
    router.push("/chat");
  };

  const onDelete = async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (!res.ok) return alert("No se pudo eliminar la conversación.");
    setConversations((c) => c.filter((x) => x.id !== id));
    if (id === activeId) router.push("/chat");
  };

  const onRename = async (id: string, title: string) => {
    const res = await fetch(`/api/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (res.ok) setConversations((c) => c.map((x) => (x.id === id ? { ...x, title } : x)));
  };

  return (
    <div className="relative flex h-full">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNew={newChat}
        onDelete={onDelete}
        onRename={onRename}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-line px-3 py-2 md:hidden">
          <button onClick={() => setSidebarOpen(true)} className="rounded-full p-2 hover:bg-basil-100" aria-label="Ver conversaciones">
            <Menu size={20} />
          </button>
          <span className="flex-1 truncate text-sm font-semibold">
            {conversations.find((c) => c.id === activeId)?.title ?? "Nueva conversación"}
          </span>
          <button onClick={newChat} className="rounded-full p-2 hover:bg-basil-100" aria-label="Nueva conversación">
            <Plus size={20} />
          </button>
        </div>

        {messages.length === 0 && status === "idle" ? (
          <EmptyState onPick={(t) => send(t)} />
        ) : (
          <MessageList messages={messages} waiting={status === "waiting"} />
        )}

        {error && (
          <div role="alert" className="mx-auto mb-2 flex w-full max-w-3xl items-center gap-3 rounded-2xl bg-tomato-100 px-4 py-3 text-sm text-tomato-700">
            <span className="flex-1">{error.message}</span>
            <button
              onClick={() => send(error.retryText, { retry: true })}
              className="inline-flex items-center gap-1 rounded-full bg-tomato px-3 py-1.5 font-semibold text-paper"
            >
              <RotateCcw size={14} /> Reintentar
            </button>
          </div>
        )}
        <Composer disabled={busy} onSend={(t) => send(t)} />
      </main>
    </div>
  );
}
