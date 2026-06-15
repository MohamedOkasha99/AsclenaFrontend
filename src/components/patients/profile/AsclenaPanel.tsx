import { useEffect, useState } from "react";
import AsclenaChat from "@/components/asclena/AsclenaChat";
import ChatHistoryList from "@/components/asclena/ChatHistoryList";
import { listThreads, type ChatHistoryItem } from "@/services/aiService";

export function AsclenaPanel({
  patientId,
  patientName,
}: {
  patientId: string;
  patientName: string;
}) {
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listThreads(patientId).then((threads) => {
      if (!active) return;
      const items: ChatHistoryItem[] = threads.map((t) => ({
        id: t.thread_id,
        title: t.title,
        updatedAt: t.updated_at,
      }));
      setHistory(items);
      setActiveChatId(items[0]?.id ?? null);
    });
    return () => {
      active = false;
    };
  }, [patientId]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[640px]">
      <div className="lg:col-span-4 xl:col-span-3">
        <ChatHistoryList items={history} activeId={activeChatId} onSelect={setActiveChatId} />
      </div>
      <div className="lg:col-span-8 xl:col-span-9">
        <AsclenaChat patientId={patientId} patientName={patientName} />
      </div>
    </div>
  );
}