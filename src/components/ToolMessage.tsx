import React, { useState } from "react";
import type { MessageResponse } from "@/types/message";
import { ChevronDownIcon, ChevronRightIcon, CopyIcon, CheckIcon } from "lucide-react";
import { getToolName } from "@/services/messageUtils";

interface ToolMessageProps {
  message: MessageResponse;
}

type ContentType = "json" | "markdown" | "text";

const detectContentType = (content: string): ContentType => {
  try {
    JSON.parse(content);
    return "json";
  } catch {
    if (
      content.includes("# ") ||
      content.includes("## ") ||
      content.includes("```") ||
      content.includes("*")
    ) {
      return "markdown";
    }
    return "text";
  }
};

const getContentPreview = (content: string, maxLength: number = 100): string => {
  if (content.length <= maxLength) return content;
  return content.slice(0, maxLength) + "…";
};

const getContentStats = (content: string): string => {
  const lines = content.split("\n").length;
  const chars = content.length;
  if (lines > 1) {
    return `${lines} lines, ${chars} chars`;
  }
  return `${chars} chars`;
};

const formatContent = (content: string, contentType: ContentType, isPreview: boolean = false) => {
  if (isPreview) {
    return (
      <div className="text-[12px] italic" style={{ color: "#787774" }}>
        {getContentPreview(content, 150)}
      </div>
    );
  }

  const needsScroll = content.length > 500 || content.split("\n").length > 15;

  const contentElement = (() => {
    switch (contentType) {
      case "json":
        try {
          const json = JSON.parse(content);
          return (
            <pre
              className="rounded-md p-3 font-mono text-[12px] whitespace-pre-wrap"
              style={{ background: "#F7F7F5", color: "#37352F" }}
            >
              {JSON.stringify(json, null, 2)}
            </pre>
          );
        } catch {
          return (
            <pre
              className="rounded-md p-3 font-mono text-[12px] whitespace-pre-wrap"
              style={{ background: "#F7F7F5", color: "#37352F" }}
            >
              {content}
            </pre>
          );
        }
      case "markdown":
        return (
          <div className="rounded-md p-3 text-[13px]" style={{ background: "#F7F7F5" }}>
            <pre className="font-sans whitespace-pre-wrap" style={{ color: "#37352F" }}>
              {content}
            </pre>
          </div>
        );
      case "text":
      default:
        return (
          <div
            className="rounded-md p-3 text-[13px] whitespace-pre-wrap"
            style={{ background: "#F7F7F5", color: "#37352F" }}
          >
            {content}
          </div>
        );
    }
  })();

  if (needsScroll) {
    return (
      <div
        className="max-h-96 overflow-y-auto rounded-md"
        style={{
          border: "1px solid #E9E9E7",
          scrollbarWidth: "thin",
          scrollbarColor: "#D4D4D2 #F7F7F5",
        }}
      >
        {contentElement}
      </div>
    );
  }

  return contentElement;
};

// Helper function to convert content to string
const getContentAsString = (
  content: string | import("@/types/message").ContentItem[] | undefined,
): string => {
  if (!content) return "";
  if (typeof content === "string") return content;
  // For ContentItem arrays, extract text content or stringify
  return JSON.stringify(content, null, 2);
};

export const ToolMessage = ({ message }: ToolMessageProps) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const toolName = getToolName(message);
  const displayText = toolName ? `${toolName} response` : "Tool call";
  const content = getContentAsString(message.data?.content);
  const contentType = detectContentType(content);
  const contentStats = getContentStats(content);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy content:", err);
    }
  };

  return (
    <div
      className="notion-fade-in rounded-md transition-colors"
      style={{
        background: "#F7F7F5",
        border: "1px solid #E9E9E7",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor = "#D4D4D2")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.borderColor = "#E9E9E7")
      }
    >
      <div
        className="flex w-full cursor-pointer items-center justify-between p-3.5 text-left focus:outline-none select-none hover:bg-[#F7F7F5] rounded-md transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium" style={{ color: "#37352F" }}>
            {displayText}
          </span>
          <span className="text-[11px]" style={{ color: "#787774" }}>
            ({contentStats})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopy(e);
            }}
            className="rounded p-1 transition-colors hover:bg-[#E9E9E7]"
            style={{ color: "#787774" }}
            title="Copy content"
          >
            {copied ? (
              <CheckIcon className="h-3 w-3" style={{ color: "#16A34A" }} />
            ) : (
              <CopyIcon className="h-3 w-3" />
            )}
          </button>
          {open ? (
            <ChevronDownIcon className="h-3.5 w-3.5" style={{ color: "#787774" }} />
          ) : (
            <ChevronRightIcon className="h-3.5 w-3.5" style={{ color: "#787774" }} />
          )}
        </div>
      </div>

      {!open && content && (
        <div className="px-3.5 pb-2.5">{formatContent(content, contentType, true)}</div>
      )}

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {open && (
          <div className="p-3.5" style={{ borderTop: "1px solid #E9E9E7" }}>
            <div className="mb-2 flex items-center justify-between">
              <span
                className="text-[10px] font-semibold uppercase tracking-[0.08em]"
                style={{ color: "#787774" }}
              >
                {contentType.toUpperCase()} Output
              </span>
            </div>
            {formatContent(content, contentType)}
          </div>
        )}
      </div>
    </div>
  );
};
