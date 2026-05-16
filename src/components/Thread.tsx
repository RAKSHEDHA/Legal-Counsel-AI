"use client";
import { MessageInput } from "./MessageInput";
import MessageList from "./MessageList";
import { useChatThread } from "@/hooks/useChatThread";
import { Loader2, ShieldAlert } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { useEffect, useRef, useState } from "react";
import { MessageOptions } from "@/types/message";

interface ThreadProps {
  threadId: string;
  onFirstMessageSent?: (threadId: string) => void;
}

export const Thread = ({ threadId, onFirstMessageSent }: ThreadProps) => {
  const { messages, isLoadingHistory, isSending, sendMessage, approveToolExecution } =
    useChatThread({ threadId });
  const firstMessageInitiatedRef = useRef(false);
  const [awaitingFirstResponse, setAwaitingFirstResponse] = useState(false);

  const handleSendMessage = async (message: string, opts?: MessageOptions) => {
    const wasEmpty = messages.length === 0;
    await sendMessage(message, opts);
    if (wasEmpty) {
      firstMessageInitiatedRef.current = true;
      setAwaitingFirstResponse(true);
    }
  };

  useEffect(() => {
    if (awaitingFirstResponse && !isSending) {
      const hasNonHuman = messages.some((m) => m.type !== "human");
      if (hasNonHuman) {
        setAwaitingFirstResponse(false);
        if (onFirstMessageSent) onFirstMessageSent(threadId);
      }
    }
  }, [awaitingFirstResponse, isSending, messages, onFirstMessageSent, threadId]);

  if (isLoadingHistory) {
    return (
      <div
        className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3"
        style={{ background: "rgba(255,255,255,0.92)" }}
      >
        <Loader2 className="h-6 w-6 animate-spin" style={{ color: "#787774" }} />
        <p className="text-[13px] font-medium" style={{ color: "#787774" }}>
          Loading contract history…
        </p>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 flex flex-col"
      style={{ background: "#FFFFFF", color: "#37352F" }}
    >
      {messages.length > 0 ? (
        <>
          <div className="min-h-0 flex-1">
            <ScrollArea className="h-full">
              <div className="space-y-5 px-5 py-5">
                <MessageList
                  messages={messages}
                  approveToolExecution={approveToolExecution}
                />
              </div>
            </ScrollArea>
          </div>
          <div
            className="flex-shrink-0"
            style={{
              borderTop: "1px solid #E9E9E7",
              background: "#FFFFFF",
            }}
          >
            <div className="w-full px-5 py-4">
              <MessageInput onSendMessage={handleSendMessage} isLoading={isSending} />
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center" style={{ background: "#FFFFFF" }}>
          <div className="w-full max-w-sm px-5">
            <div className="mb-6 flex flex-col items-center text-center">
              <div
                className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg"
                style={{ background: "#FBF3DB" }}
              >
                <ShieldAlert className="h-5 w-5" style={{ color: "#D9730D" }} />
              </div>
              <h1
                className="font-serif text-xl font-bold"
                style={{ color: "#37352F" }}
              >
                AI Legal Counsel
              </h1>
              <p
                className="mt-2 max-w-[280px] text-[13px] leading-relaxed"
                style={{ color: "#787774" }}
              >
                Paste a contract clause or ask for a risk assessment. Explicit
                authorization is required before finalizing liability shifts.
              </p>
            </div>
            <MessageInput onSendMessage={handleSendMessage} isLoading={isSending} />
          </div>
        </div>
      )}
    </div>
  );
};