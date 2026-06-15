/**
 * AI module — chat threads, messages, and SSE streaming.
 */
import { api, AsclenaApiError } from "@/lib/api";
import { getAccessToken } from "@/lib/auth/session";
import type { AiChatMessage, AiChatThread, UUID } from "@/types/api";

/* ------------------------------------------------------------------ */
/* Mock fallbacks — used whenever VITE_API_BASE_URL is unset.          */
/* ------------------------------------------------------------------ */
const MOCK_SUGGESTED_PROMPTS = [
  "What are the most concerning findings?",
  "What should be the next steps?",
];
const MOCK_REPLY =
  "Morem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis. Curabitur tempus urna at turpis condimentum lobortis.";

async function mockPrompts(): Promise<string[]> {
  return MOCK_SUGGESTED_PROMPTS;
}
async function mockHistory(_patientId: string) {
  return [
    { id: "c1", title: "Case: Suspected stroke", updatedAt: "Today" },
    { id: "c2", title: "Case: Suspected stroke", updatedAt: "Yesterday" },
    { id: "c3", title: "Case: Suspected stroke", updatedAt: "2d ago" },
    { id: "c4", title: "Case: Suspected stroke", updatedAt: "5d ago" },
    { id: "c5", title: "Case: Suspected stroke", updatedAt: "1w ago" },
  ];
}
async function mockSend(_args: unknown) {
  await new Promise((r) => setTimeout(r, 400));
  return {
    id: `m_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`,
    role: "assistant" as const,
    content: MOCK_REPLY,
    createdAt: new Date().toISOString(),
  };
}

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;
const STREAM_URL =
  (import.meta.env.VITE_AI_STREAM_URL as string | undefined) || "/ai/chat";

/* ------------------------------------------------------------------ */
/* Legacy view-model shapes — kept so existing chat components don't  */
/* need to learn the snake_case API contract today.                    */
/* ------------------------------------------------------------------ */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatHistoryItem {
  id: string;
  title: string;
  updatedAt: string;
}

export function makeUserMessage(content: string): ChatMessage {
  return {
    id: `m_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`,
    role: "user",
    content,
    createdAt: new Date().toISOString(),
  };
}

export async function getSuggestedPrompts() {
  if (USE_MOCK) return mockPrompts();
  // Backend doesn't expose a prompt catalogue yet — keep the curated defaults.
  return MOCK_SUGGESTED_PROMPTS;
}

export async function listThreads(patientId?: UUID): Promise<AiChatThread[]> {
  if (USE_MOCK) {
    const items = await mockHistory(patientId ?? "");
    return items.map((i) => ({
      thread_id: i.id,
      patient_id: patientId,
      title: i.title,
      updated_at: i.updatedAt,
    }));
  }
  // Backend has no thread-listing endpoint yet — return empty so the chat
  // history pane shows the empty state instead of failing.
  return [];
}

export async function sendMessage(input: {
  thread_id?: UUID;
  patient_id?: UUID;
  prompt: string;
  history?: AiChatMessage[];
}): Promise<AiChatMessage> {
  if (USE_MOCK) {
    const reply = await mockSend({
      patientId: input.patient_id ?? "",
      history: (input.history ?? []) as never,
      prompt: input.prompt,
    });
    return {
      id: reply.id,
      role: "assistant",
      content: reply.content,
      created_at: reply.createdAt,
    };
  }
  // Backend currently exposes a single chat entry point.
  const raw = await api.post<unknown>("/chats/send-message", { message: input.prompt });
  const obj = (raw ?? {}) as Record<string, unknown>;
  const content =
    (obj.reply as string) ??
    (obj.message as string) ??
    (obj.response as string) ??
    (obj.text as string) ??
    (typeof raw === "string" ? raw : "");
  return {
    id: `m_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`,
    role: "assistant",
    content,
    created_at: new Date().toISOString(),
  };
}

export interface StreamHandlers {
  onDelta: (chunk: string) => void;
  onDone?: () => void;
  onError?: (err: unknown) => void;
  signal?: AbortSignal;
}

/** SSE reader. Backend should emit `data: {"delta":"..."}` events ending
 *  with `data: {"done":true}`. Cancel mid-stream via `signal`. */
export async function streamChat(
  input: { thread_id?: UUID; patient_id?: UUID; prompt: string; history?: AiChatMessage[] },
  handlers: StreamHandlers,
) {
  // Backend does not expose an SSE endpoint yet — simulate streaming by
  // chunking the single-shot reply.
  if (USE_MOCK || !import.meta.env.VITE_AI_STREAM_URL) {
    const reply = await sendMessage(input);
    for (const chunk of reply.content.match(/.{1,40}/g) ?? []) {
      if (handlers.signal?.aborted) return;
      handlers.onDelta(chunk);
      await new Promise((r) => setTimeout(r, 30));
    }
    handlers.onDone?.();
    return;
  }

  const token = getAccessToken();
  const res = await fetch(STREAM_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input),
    signal: handlers.signal,
    credentials: "include",
  });

  if (!res.ok || !res.body) {
    throw new AsclenaApiError(res.status, {
      code: `HTTP_${res.status}`,
      message: res.statusText || "AI stream failed",
    });
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";
      for (const ev of events) {
        const line = ev.split("\n").find((l) => l.startsWith("data:"));
        if (!line) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        try {
          const data = JSON.parse(payload) as { delta?: string; done?: boolean };
          if (data.delta) handlers.onDelta(data.delta);
          if (data.done) handlers.onDone?.();
        } catch {
          // Pass-through unknown payloads
        }
      }
    }
    handlers.onDone?.();
  } catch (err) {
    handlers.onError?.(err);
    throw err;
  }
}