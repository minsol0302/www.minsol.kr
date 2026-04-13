"use client";

import { useMemo, useRef, useState } from "react";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

export function ChatPanel({
  disabled,
  initialMessages,
  onAsk,
}: {
  disabled?: boolean;
  initialMessages?: ChatMessage[];
  onAsk: (q: string) => Promise<string> | string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialMessages ?? [
      {
        id: "m0",
        role: "assistant",
        text: "계약서 기반으로 질문해 주세요. 예) “해지 조건이 뭐야?”, “제3조 설명해줘”",
      },
    ],
  );
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(() => {
    return !disabled && !loading && q.trim().length > 0;
  }, [disabled, loading, q]);

  async function send() {
    const question = q.trim();
    if (!question) return;
    setQ("");
    setLoading(true);
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, role: "user", text: question },
    ]);

    try {
      const answer = await onAsk(question);
      setMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: "assistant", text: answer },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      });
    }
  }

  return (
    <div className="space-y-3">
      <div
        ref={listRef}
        className="max-h-[420px] space-y-3 overflow-auto rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={[
              "rounded-2xl px-4 py-3 text-sm leading-6",
              m.role === "user"
                ? "ml-auto max-w-[85%] bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "mr-auto max-w-[92%] bg-zinc-100 text-zinc-900 dark:bg-white/10 dark:text-zinc-100",
            ].join(" ")}
          >
            <pre className="whitespace-pre-wrap font-sans">{m.text}</pre>
          </div>
        ))}
        {loading ? (
          <div className="mr-auto max-w-[92%] rounded-2xl bg-zinc-100 px-4 py-3 text-sm text-zinc-700 dark:bg-white/10 dark:text-zinc-300">
            답변 생성 중…
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:border-zinc-400 dark:border-white/10 dark:bg-black/20 dark:text-zinc-100 dark:focus:border-white/30"
          placeholder={
            disabled
              ? "먼저 계약 텍스트를 준비해 주세요."
              : "질문을 입력하세요…"
          }
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void send();
          }}
          disabled={disabled}
        />
        <button
          type="button"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          disabled={!canSend}
          onClick={() => void send()}
        >
          보내기 (Ctrl+Enter)
        </button>
      </div>
    </div>
  );
}

