import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bell, Sparkles } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import UserMenu from "@/components/dashboard/UserMenu";
import ChatHistoryList from "@/components/asclena/ChatHistoryList";
import AsclenaChat from "@/components/asclena/AsclenaChat";
import { aiChatHistoryQuery, doctorProfileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/asclena")({
  head: () => ({
    meta: [
      { title: "Ask Asclena AI" },
      {
        name: "description",
        content:
          "Talk to Asclena, your AI medical assistant — clinical insight on demand.",
      },
      { property: "og:title", content: "Ask Asclena AI" },
      {
        property: "og:description",
        content: "AI-powered clinical decision support for your patient panel.",
      },
    ],
  }),
  loader: ({ context }) => {
    void context.queryClient.ensureQueryData(doctorProfileQuery);
    void context.queryClient.ensureQueryData(aiChatHistoryQuery("__general__"));
  },
  component: AsclenaPage,
});

function AsclenaPage() {
  const { data: doctor } = useSuspenseQuery(doctorProfileQuery);
  const { data: history } = useSuspenseQuery(aiChatHistoryQuery("__general__"));
  const [activeChatId, setActiveChatId] = useState<string | null>(
    history[0]?.id ?? null,
  );

  return (
    <div className="flex min-h-screen bg-secondary/40">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-border h-20 flex items-center px-6 lg:px-10 gap-6">
          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-5 h-5 text-teal-500" />
            <h1 className="text-xl font-bold text-navy-900">Asclena AI</h1>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-4 shrink-0">
            <button
              aria-label="Notifications"
              className="relative p-2 rounded-lg hover:bg-secondary transition"
            >
              <Bell className="w-5 h-5 text-foreground/70" />
            </button>
            <UserMenu doctor={doctor} />
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            <div className="lg:col-span-4 xl:col-span-3">
              <ChatHistoryList
                items={history}
                activeId={activeChatId}
                onSelect={setActiveChatId}
              />
            </div>
            <div className="lg:col-span-8 xl:col-span-9">
              <AsclenaChat patientId="__general__" patientName="your patients" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
