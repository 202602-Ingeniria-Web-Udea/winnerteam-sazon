"use client";

import { useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

const MAX = 4000;

export function Composer({ disabled, onSend }: { disabled: boolean; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  const submit = () => {
    if (!text.trim() || disabled) return;
    onSend(text);
    setText("");
    if (ref.current) ref.current.style.height = "auto";
  };

  return (
    <div className="border-t border-line bg-cream/80 px-3 pt-3 pb-4 backdrop-blur sm:px-6">
      <form
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border border-line bg-paper p-2 shadow-soft focus-within:border-basil"
      >
        <textarea
          ref={ref}
          value={text}
          rows={1}
          maxLength={MAX}
          placeholder="Pregúntale a Sazón: ¿qué cocino con lo que tengo?"
          aria-label="Escribe tu pregunta"
          onChange={(e) => {
            setText(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          className="max-h-[200px] flex-1 resize-none bg-transparent px-3 py-2 outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tomato text-paper transition hover:brightness-95 disabled:bg-line disabled:text-muted"
          aria-label="Enviar"
        >
          <ArrowUp size={18} />
        </button>
      </form>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-muted">
        Sazón da orientación culinaria general; no reemplaza a un profesional de la salud.
      </p>
    </div>
  );
}
