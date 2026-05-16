import type { MessageResponse, ToolApprovalCallbacks } from "@/types/message";
import { Sparkles } from "lucide-react";
import rehypeKatex from "rehype-katex";
import { getMessageContent, hasToolCalls, getToolCalls } from "@/services/messageUtils";
import { ToolCallDisplay } from "./ToolCallDisplay";
import { useUISettings } from "@/contexts/UISettingsContext";
import MDEditor from "@uiw/react-md-editor";

interface AIMessageProps {
  message: MessageResponse;
  approvalCallbacks?: ToolApprovalCallbacks;
  showApprovalButtons?: boolean;
}

export const AIMessage = ({
  message,
  approvalCallbacks,
  showApprovalButtons = false,
}: AIMessageProps) => {
  const messageContent = getMessageContent(message);
  const hasTools = hasToolCalls(message);
  const toolCalls = getToolCalls(message);
  const { hideToolMessages } = useUISettings();

  const shouldShowTools = hasTools && !hideToolMessages;
  const hasVisibleContent = messageContent || shouldShowTools;

  if (!hasVisibleContent) {
    return null;
  }

  return (
    <div className="notion-fade-in flex w-full gap-3 group">
      {/* Notion-style AI Avatar */}
      <div
        className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded"
        style={{
          background: "#F7F7F5",
          border: "1px solid #E9E9E7",
        }}
      >
        <Sparkles className="h-3 w-3" style={{ color: "#D9730D" }} />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        {messageContent && (
          <div style={{ color: "#37352F" }}>
            <div
              data-color-mode="light"
              className="[&_hr]:!my-4 [&_hr]:h-px [&_hr]:border-0 [&_hr]:bg-[#E9E9E7] [&_li]:my-1 [&_ol]:ml-6 [&_ol]:list-decimal [&_ul]:ml-6 [&_ul]:list-disc"
            >
              <MDEditor.Markdown
                source={messageContent}
                style={{
                  backgroundColor: "transparent",
                  color: "#37352F",
                  padding: 0,
                  fontSize: "0.9375rem",
                  lineHeight: "1.65",
                }}
                rehypePlugins={[rehypeKatex]}
              />
            </div>
          </div>
        )}

        {shouldShowTools && (
          <div className="mt-2 space-y-2">
            <ToolCallDisplay
              toolCalls={toolCalls}
              approvalCallbacks={approvalCallbacks}
              showApprovalButtons={showApprovalButtons}
            />
          </div>
        )}
      </div>
    </div>
  );
};