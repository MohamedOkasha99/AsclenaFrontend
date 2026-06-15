import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Send, Loader2, Square } from "lucide-react";
import {
  getSuggestedPrompts,
  makeUserMessage,
  streamChat,
  type ChatMessage,
} from "@/services/aiService";
import { notifyApiError } from "@/lib/notify";

type Props = {
  patientId: string;
  patientName: string;
};

/**
 * Asclena AI chat panel.
 *
 * - Stateless re: history persistence (lives in component state for the demo).
 * - Talks to `asclenaService.sendMessage`, which is the single integration
 *   point to swap with a real AI backend (edge function or AI Gateway).
 */
export default function AsclenaChat({ patientId, patientName }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    getSuggestedPrompts().then(setSuggestions);
  }, []);

  // Reset chat when navigating between patients; abort any in-flight stream.
  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setInput("");
    setPending(false);
  }, [patientId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length, pending]);

  const isEmpty = messages.length === 0 && !pending;

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPending(false);
  };

  const handleSend = async (raw: string) => {
    const text = raw.trim();
    if (!text || pending) return;

    const userMsg = makeUserMessage(text);
    const replyId = `m_${Date.now()}_a`;
    const initialReply: ChatMessage = {
      id: replyId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg, initialReply]);
    setInput("");
    setPending(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat(
        { patient_id: patientId, prompt: text },
        {
          signal: controller.signal,
          onDelta: (chunk) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === replyId ? { ...m, content: m.content + chunk } : m,
              ),
            );
          },
          onError: (err) => notifyApiError(err, "Asclena chat failed."),
        },
      );
    } catch {
      // notifyApiError already surfaced via onError; nothing else to do.
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setPending(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm flex flex-col h-full min-h-[560px]">
      {/* Title */}
      <div className="px-6 pt-5 pb-4 border-b border-border">
        <div className="flex items-center gap-2 text-navy-900">
          <Sparkles className="w-5 h-5 text-teal-500" />
          <h3 className="text-base font-bold">Ask lena AI</h3>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {isEmpty ? (
          <EmptyState />
        ) : (
          <>
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} streaming={pending && m.role === "assistant" && m.id === messages[messages.length - 1]?.id} />
            ))}
          </>
        )}
      </div>

      {/* Suggestions */}
      <SuggestedPrompts
        items={suggestions}
        disabled={pending}
        onPick={(p) => handleSend(p)}
      />

      {/* Composer */}
      <Composer
        value={input}
        pending={pending}
        placeholder={`Ask Asclena about ${patientName}`}
        onChange={setInput}
        onSubmit={() => handleSend(input)}
        onStop={handleStop}
      />
    </section>
  );
}

/* --------------------------- Sub-components --------------------------- */

function EmptyState() {
  return (
    <div className="h-full min-h-[260px] flex items-center justify-center text-center">
      <p className="text-muted-foreground/70 text-lg italic max-w-md">
        Ask lena now and get your patients happy
      </p>
    </div>
  );
}

function MessageBubble({ message, streaming }: { message: ChatMessage; streaming?: boolean }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-5 py-4 text-sm leading-relaxed ${
          isUser
            ? "bg-teal-500/15 text-navy-900 rounded-br-md"
            : "bg-white border border-border text-foreground/90 rounded-bl-md shadow-sm"
        }`}
      >
        {message.content || (streaming ? <Loader2 className="w-4 h-4 animate-spin text-teal-500" /> : null)}
        {streaming && message.content ? <span className="inline-block w-1.5 h-4 ml-0.5 align-middle bg-teal-500 animate-pulse" /> : null}
      </div>
    </motion.div>
  );
}

function SuggestedPrompts({
  items,
  disabled,
  onPick,
}: {
  items: string[];
  disabled: boolean;
  onPick: (p: string) => void;
}) {
  const list = useMemo(() => items.slice(0, 4), [items]);
  if (list.length === 0) return null;
  return (
    <div className="border-t border-border px-6 py-4">
      <p className="text-xs font-semibold text-navy-900 mb-2">Suggested Prompts</p>
      <ul className="divide-y divide-border rounded-lg border border-border bg-secondary/30">
        {list.map((p) => (
          <li key={p}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(p)}
              className="w-full text-left px-4 py-3 text-sm text-foreground/85 hover:bg-secondary/70 disabled:opacity-50 transition"
            >
              {p}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Composer({
  value,
  pending,
  placeholder,
  onChange,
  onSubmit,
  onStop,
}: {
  value: string;
  pending: boolean;
  placeholder: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="border-t border-border p-4 flex items-stretch gap-3"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Ask Asclena"
        disabled={pending}
        className="flex-1 px-4 py-3 rounded-xl border border-border bg-white focus:border-teal-400 focus:outline-none text-sm placeholder:text-muted-foreground/70 disabled:opacity-60"
      />
      {pending ? (
        <button
          type="button"
          onClick={onStop}
          className="inline-flex items-center gap-2 px-6 rounded-xl bg-risk-high hover:opacity-90 text-white text-sm font-semibold transition"
        >
          <Square className="w-4 h-4" />
          Stop
        </button>
      ) : (
        <button
          type="submit"
          disabled={!value.trim()}
          className="inline-flex items-center gap-2 px-6 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white text-sm font-semibold transition"
        >
          <Send className="w-4 h-4" />
          Ask
        </button>
      )}
    </form>
  );
}
