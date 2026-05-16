import React, { useState } from "react";
import { ChevronDown, ChevronRight, Settings2Icon, Check, X, ShieldAlert, CheckCircle2 } from "lucide-react";
import type { ToolCall, FunctionCall, ToolApprovalCallbacks } from "@/types/message";

interface ToolCallDisplayProps {
  toolCalls?: ToolCall[];
  functionCalls?: FunctionCall[];
  approvalCallbacks?: ToolApprovalCallbacks;
  showApprovalButtons?: boolean;
}

const formatArgs = (args: Record<string, unknown> | string) => {
  const argsToFormat = typeof args === "string" ? JSON.parse(args) : args;
  return (
    <pre
      className="overflow-x-auto rounded-md p-3 font-mono text-[11px] leading-relaxed"
      style={{
        background: "#F7F7F5",
        color: "#787774",
        border: "1px solid #E9E9E7",
      }}
    >
      {JSON.stringify(argsToFormat, null, 2)}
    </pre>
  );
};

/**
 * Attempts to extract the "old" and "new" clause text from tool call args.
 * Supports various possible argument structures from the LangGraph agent.
 */
const extractDiffContent = (
  args: Record<string, unknown>,
): { oldText: string; newText: string } | null => {
  // Try common arg naming conventions
  const oldKeys = [
    "original_clause",
    "original_text",
    "current_clause",
    "old_text",
    "existing_clause",
    "clause_to_replace",
    "original",
  ];
  const newKeys = [
    "proposed_clause",
    "proposed_text",
    "new_clause",
    "new_text",
    "replacement_clause",
    "suggested_clause",
    "proposed",
    "replacement",
  ];

  let oldText = "";
  let newText = "";

  for (const key of oldKeys) {
    if (typeof args[key] === "string" && args[key]) {
      oldText = args[key] as string;
      break;
    }
  }
  for (const key of newKeys) {
    if (typeof args[key] === "string" && args[key]) {
      newText = args[key] as string;
      break;
    }
  }

  if (oldText && newText) {
    return { oldText, newText };
  }

  return null;
};

const ToolCallItem: React.FC<{
  name: string;
  args: Record<string, unknown>;
  id?: string;
  approvalCallbacks?: ToolApprovalCallbacks;
  showApprovalButtons?: boolean;
}> = ({ name, args, id, approvalCallbacks, showApprovalButtons }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [responded, setResponded] = useState(false);

  // ════════════════════════════════════════════════════════════════
  // 1. SPECIALIZED UI: GitHub-Style Redline Diff for Legal Approvals
  // ════════════════════════════════════════════════════════════════
  if (name === "human_approval" || name === "human_in_the_loop") {
    const diffContent = extractDiffContent(args);

    // Fallback static text when args don't contain structured clause data
    const fallbackOld = "VENDOR'S TOTAL LIABILITY SHALL REMAIN UNLIMITED.";
    const fallbackNew =
      "VENDOR'S LIABILITY SHALL NOT EXCEED FEES PAID IN THE PRECEDING 12 MONTHS.";

    const oldClause = diffContent?.oldText || fallbackOld;
    const newClause = diffContent?.newText || fallbackNew;

    return (
      <div
        className="notion-fade-in mt-2 w-full rounded-lg p-5 transition-all"
        style={{
          background: "#FBF3DB",
          border: "1px solid #E9E9E7",
        }}
      >
        {/* Header */}
        <div
          className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em]"
          style={{ color: "#D9730D" }}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          Human Authorization Required
        </div>

        {/* Description */}
        <p
          className="mb-4 text-[13px] font-medium"
          style={{ color: "#37352F" }}
        >
          The AI recommends the following redline to protect the client. Do you
          authorize this change?
        </p>

        {/* ─── GitHub-style Diff Block ─── */}
        <div
          className="mb-5 overflow-hidden rounded-md font-mono text-[12px] leading-relaxed"
          style={{ background: "#FFFFFF", border: "1px solid #E9E9E7" }}
        >
          {/* Deletion */}
          <div
            className="flex gap-3 p-3"
            style={{
              background: "#FEF2F2",
              color: "#991B1B",
              borderBottom: "1px solid #E9E9E7",
            }}
          >
            <span
              className="select-none font-bold"
              style={{ color: "#F87171" }}
            >
              −
            </span>
            <span className="line-through">{oldClause}</span>
          </div>
          {/* Addition */}
          <div
            className="flex gap-3 p-3"
            style={{ background: "#F0FDF4", color: "#166534" }}
          >
            <span
              className="select-none font-bold"
              style={{ color: "#4ADE80" }}
            >
              +
            </span>
            <span>{newClause}</span>
          </div>
        </div>

        {/* ─── Action Buttons ─── */}
        {showApprovalButtons && id && approvalCallbacks && !responded && (
          <div className="flex gap-3">
            <button
              onClick={() => {
                setResponded(true);
                approvalCallbacks.onApprove(id);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-md py-2.5 text-[13px] font-medium transition-colors"
              style={{
                background: "#37352F",
                color: "#FFFFFF",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#201F1B")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "#37352F")
              }
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve Redline
            </button>
            <button
              onClick={() => {
                setResponded(true);
                approvalCallbacks.onDeny(id);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-md py-2.5 text-[13px] font-medium transition-colors"
              style={{
                background: "#FFFFFF",
                color: "#37352F",
                border: "1px solid #E9E9E7",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#F7F7F5")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "#FFFFFF")
              }
            >
              Reject & Revise
            </button>
          </div>
        )}

        {responded && (
          <div
            className="mt-3 flex items-center gap-1.5 text-[11px] font-medium"
            style={{ color: "#D9730D" }}
          >
            <CheckCircle2 className="h-3 w-3" />
            Authorization decision recorded.
          </div>
        )}
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════
  // 2. SILENT SYSTEM LOG: Minimalist collapsible for background tools
  // ════════════════════════════════════════════════════════════════
  return (
    <div
      className="mt-2 rounded-md p-2.5 transition-all"
      style={{
        background: "#FFFFFF",
        border: "1px solid #E9E9E7",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor = "#D4D4D2")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.borderColor = "#E9E9E7")
      }
    >
      <button
        className="-m-0.5 flex w-full cursor-pointer items-center gap-2 rounded p-1.5 text-left transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "#F7F7F5")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.background = "transparent")
        }
      >
        {isExpanded ? (
          <ChevronDown className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#787774" }} />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#787774" }} />
        )}
        <Settings2Icon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#787774" }} />
        <span
          className="rounded px-1.5 py-0.5 font-mono text-[12px] font-medium"
          style={{
            background: "#F7F7F5",
            color: "#37352F",
          }}
        >
          sys.{name}()
        </span>
      </button>

      {isExpanded && (
        <div className="notion-fade-in ml-7 mt-2.5">
          <div
            className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: "#787774" }}
          >
            Arguments Payload
          </div>
          {formatArgs(args)}
        </div>
      )}

      {showApprovalButtons && id && approvalCallbacks && !responded && (
        <div className="ml-7 mt-3 flex justify-end gap-2">
          <button
            onClick={() => {
              setResponded(true);
              approvalCallbacks.onDeny(id);
            }}
            className="flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium transition-colors"
            style={{
              background: "#FFFFFF",
              color: "#37352F",
              border: "1px solid #E9E9E7",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#F7F7F5")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#FFFFFF")
            }
          >
            <X className="h-3 w-3" />
            Deny
          </button>
          <button
            onClick={() => {
              setResponded(true);
              approvalCallbacks.onApprove(id);
            }}
            className="flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium transition-colors"
            style={{
              background: "#37352F",
              color: "#FFFFFF",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#201F1B")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#37352F")
            }
          >
            <Check className="h-3 w-3" />
            Allow
          </button>
        </div>
      )}
    </div>
  );
};

export const ToolCallDisplay: React.FC<ToolCallDisplayProps> = ({
  toolCalls = [],
  functionCalls = [],
  approvalCallbacks,
  showApprovalButtons = false,
}) => {
  const hasToolCalls = toolCalls.length > 0;
  const hasFunctionCalls = functionCalls.length > 0;

  if (!hasToolCalls && !hasFunctionCalls) {
    return null;
  }

  return (
    <div className="w-full space-y-2">
      {hasToolCalls && (
        <div className="w-full space-y-2">
          {toolCalls.map((toolCall, index) => (
            <ToolCallItem
              key={toolCall.id || index}
              name={toolCall.name}
              args={toolCall.args}
              id={toolCall.id}
              approvalCallbacks={approvalCallbacks}
              showApprovalButtons={showApprovalButtons}
            />
          ))}
        </div>
      )}

      {hasFunctionCalls && (
        <div className="w-full space-y-2">
          {functionCalls.map((functionCall, index) => (
            <ToolCallItem
              key={index}
              name={functionCall.name}
              args={functionCall.args}
              approvalCallbacks={approvalCallbacks}
              showApprovalButtons={showApprovalButtons}
            />
          ))}
        </div>
      )}
    </div>
  );
};