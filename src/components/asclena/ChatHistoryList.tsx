import { ChevronRight } from "lucide-react";
import type { ChatHistoryItem } from "@/services/aiService";

type Props = {
  items: ChatHistoryItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
};

/** Left rail listing the doctor's previous chats for the current patient. */
export default function ChatHistoryList({ items, activeId, onSelect }: Props) {
  return (
    <aside className="bg-white rounded-2xl border border-border shadow-sm p-5 h-full flex flex-col">
      <h3 className="text-base font-bold text-navy-900 mb-4">Chat History</h3>
      <ul className="space-y-2 overflow-y-auto pr-1">
        {items.map((c) => {
          const isActive = c.id === activeId;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? "bg-navy-900 text-white"
                    : "bg-secondary/60 text-foreground/80 hover:bg-secondary"
                }`}
              >
                <span className="truncate text-left">{c.title}</span>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-white" : "text-muted-foreground"
                  }`}
                />
              </button>
            </li>
          );
        })}
        {items.length === 0 && (
          <li className="text-xs text-muted-foreground py-6 text-center">
            No previous chats yet.
          </li>
        )}
      </ul>
    </aside>
  );
}
