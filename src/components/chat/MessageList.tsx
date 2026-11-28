"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { UIMessage } from "@/lib/chat-types";

export function MessageList({ messages, waiting }: { messages: UIMessage[]; waiting: boolean }) {
  const endRef = useRef<HTMLDivElement>(null);
  const last = messages[messages.length - 1];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, last?.content]);

  return (
    <div className="flex-1 overflow-y-auto px-3 py-6 sm:px-6" aria-live="polite">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-basil px-4 py-3 whitespace-pre-wrap text-paper">
              {m.content}
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <span aria-hidden className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tomato font-display text-sm text-paper">
                S
              </span>
              <div className="min-w-0 flex-1 rounded-3xl rounded-tl-md border border-line bg-paper px-4 py-3 shadow-soft">
                {m.content ? (
                  <div className="prose-chat">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  waiting && <Cooking />
                )}
              </div>
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

function Cooking() {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted" role="status">
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="animate-bob h-2 w-2 rounded-full bg-saffron" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
      Sazón está cocinando una respuesta…
    </span>
  );
}
