"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useThreads } from "@/hooks/useThreads";
import { Thread } from "@/components/Thread";
import {
  Search,
  Plus,
  FileText,
  ShieldAlert,
  Scale,
  AlertCircle,
  FileClock,
  Settings,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import { MCPServerList } from "@/components/MCPServerList";

export default function Home() {
  const { threads, createThread, deleteThread: removeThread } = useThreads();
  const router = useRouter();
  const [rootThreadId, setRootThreadId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [showMCPConfig, setShowMCPConfig] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (threads.length > 0 && !rootThreadId) {
      setRootThreadId(threads[0].id);
    }
  }, [threads, rootThreadId]);

  useEffect(() => {
    if (!rootThreadId) {
      (async () => {
        const t = await createThread();
        setRootThreadId(t.id);
      })();
    }
  }, [rootThreadId, createThread]);

  const filteredThreads = threads.filter((t) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (
      (t.title || "").toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q)
    );
  });

  const handleDeleteThread = async (threadId: string) => {
    setDeletingId(threadId);
    try {
      await removeThread(threadId);
      if (rootThreadId === threadId) {
        const remaining = threads.filter((t) => t.id !== threadId);
        setRootThreadId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (e) {
      console.error("Delete failed", e);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ background: "#FFFFFF", color: "#37352F" }}>
      {/* ═══ PANE 1: LEFT SIDEBAR (260px) ═══ */}
      <div
        className="flex w-[260px] flex-shrink-0 flex-col"
        style={{ background: "#F7F7F5", borderRight: "1px solid #E9E9E7" }}
      >
        {/* Sidebar Header */}
        <div
          className="p-4"
          style={{ borderBottom: "1px solid #E9E9E7" }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2
              className="text-[11px] font-semibold uppercase tracking-[0.08em]"
              style={{ color: "#787774" }}
            >
              Contracts
            </h2>
            <button
              onClick={async () => {
                const t = await createThread();
                setRootThreadId(t.id);
              }}
              className="rounded p-1 transition-colors"
              style={{ color: "#787774" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#E9E9E7")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="relative">
            <Search
              className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: "#787774" }}
            />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search contracts..."
              className="w-full rounded-md py-[6px] pl-8 pr-3 text-[13px] transition-all focus:outline-none"
              style={{
                background: "#FFFFFF",
                border: "1px solid #E9E9E7",
                color: "#37352F",
              }}
            />
          </div>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto p-1.5">
          {filteredThreads.length === 0 ? (
            <p
              className="p-3 text-center text-xs"
              style={{ color: "#787774" }}
            >
              No contracts found.
            </p>
          ) : (
            filteredThreads.map((thread) => {
              const isActive = rootThreadId === thread.id;
              return (
                <button
                  key={thread.id}
                  onClick={() => setRootThreadId(thread.id)}
                  className="group mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-[7px] text-left text-[13px] transition-all"
                  style={{
                    background: isActive ? "#EDECE9" : "transparent",
                    fontWeight: isActive ? 500 : 400,
                    color: "#37352F",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive)
                      e.currentTarget.style.background = "#EDECE9";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive)
                      e.currentTarget.style.background = "transparent";
                  }}
                >
                  <FileText
                    className="h-4 w-4 flex-shrink-0"
                    style={{ color: "#787774" }}
                  />
                  <span className="flex-1 truncate">
                    {thread.title || `MSA Draft – ${thread.id.slice(0, 6)}`}
                  </span>
                  {/* Hover Actions */}
                  <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded"
                      style={{ color: "#787774" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/thread/${thread.id}`);
                      }}
                    >
                      <Pencil className="h-3 w-3" />
                    </span>
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteThread(thread.id);
                      }}
                    >
                      {deletingId === thread.id ? (
                        <Loader2
                          className="h-3 w-3 animate-spin"
                          style={{ color: "#787774" }}
                        />
                      ) : (
                        <Trash2
                          className="h-3 w-3"
                          style={{ color: "#787774" }}
                        />
                      )}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-2.5" style={{ borderTop: "1px solid #E9E9E7" }}>
          <button
            onClick={() => setShowMCPConfig(true)}
            className="flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors"
            style={{
              color: "#787774",
              background: "#EDECE9",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#E9E9E7")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#EDECE9")
            }
          >
            <Settings className="h-3.5 w-3.5" />
            Configure MCP Servers
          </button>
        </div>
      </div>

      {/* ═══ PANE 2: MIDDLE DOCUMENT PANEL (Flexible) ═══ */}
      <div
        className="relative flex flex-1 flex-col overflow-hidden"
        style={{
          background: "#FFFFFF",
          borderRight: "1px solid #E9E9E7",
        }}
      >
        {/* Document Header + Key Parameters */}
        <div
          className="z-10 px-8 py-6"
          style={{
            background: "#FFFFFF",
            borderBottom: "1px solid #E9E9E7",
          }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h1
              className="font-serif text-[22px] font-bold tracking-[-0.01em]"
              style={{ color: "#37352F" }}
            >
              Master Service Agreement
            </h1>
            <span
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ background: "#FBF3DB", color: "#D9730D" }}
            >
              <ShieldAlert className="h-3 w-3" />
              Pending Final Review
            </span>
          </div>

          {/* Key Parameters Callout */}
          <div className="flex gap-8 text-[13px]" style={{ color: "#787774" }}>
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4" />
              <span>
                <strong style={{ color: "#37352F" }}>Gov. Law:</strong>{" "}
                Delaware
              </span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>
                <strong style={{ color: "#37352F" }}>Liability Cap:</strong>{" "}
                Unlimited (High Risk)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FileClock className="h-4 w-4" />
              <span>
                <strong style={{ color: "#37352F" }}>Status:</strong> Awaiting
                Redline
              </span>
            </div>
          </div>
        </div>

        {/* Document Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[680px] px-8 py-10">
            <div
              className="space-y-6 text-[15px] leading-[1.7]"
              style={{ color: "#37352F" }}
            >
              <p
                className="text-[10px] font-medium uppercase tracking-[0.15em]"
                style={{ color: "#787774" }}
              >
                Confidential Draft v3.1
              </p>

              <div>
                <h3
                  className="mb-3 text-[16px] font-semibold"
                  style={{ color: "#37352F" }}
                >
                  1. Definitions
                </h3>
                <p style={{ color: "#37352F" }}>
                  &quot;Confidential Information&quot; means all non-public,
                  confidential or proprietary information disclosed by either
                  party to the other party, whether orally, in writing, or in
                  any other form, that is designated as confidential or that
                  reasonably should be understood to be confidential given the
                  nature of the information and the circumstances of disclosure.
                </p>
              </div>

              <div>
                <h3
                  className="mb-3 text-[16px] font-semibold"
                  style={{ color: "#37352F" }}
                >
                  2. Services
                </h3>
                <p style={{ color: "#37352F" }}>
                  Provider shall perform the services described in each Statement
                  of Work (&quot;SOW&quot;) executed by both parties. Each SOW
                  shall detail the specific deliverables, timelines, fees, and
                  acceptance criteria applicable to the engagement.
                </p>
              </div>

              {/* Highlighted Risk Section */}
              <div
                className="group -mx-4 rounded-lg px-4 py-4 transition-colors duration-300"
                id="section-3"
                style={{ background: "transparent" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(251,243,219,0.3)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <h3
                  className="mb-3 flex items-center gap-2 text-[16px] font-semibold"
                  style={{ color: "#37352F" }}
                >
                  3. Limitation of Liability
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" />
                </h3>
                <p style={{ color: "#37352F" }}>
                  IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT,
                  INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES.{" "}
                  <span
                    className="rounded px-1"
                    style={{ background: "#FDDEDE" }}
                  >
                    HOWEVER, VENDOR&apos;S TOTAL LIABILITY ARISING OUT OF OR
                    RELATED TO THIS AGREEMENT SHALL REMAIN UNLIMITED.
                  </span>
                </p>
              </div>

              <div>
                <h3
                  className="mb-3 text-[16px] font-semibold"
                  style={{ color: "#37352F" }}
                >
                  4. Term and Termination
                </h3>
                <p style={{ color: "#37352F" }}>
                  This Agreement shall commence on the Effective Date and shall
                  continue for an initial period of twelve (12) months, unless
                  earlier terminated in accordance with this Section. Either
                  party may terminate this Agreement for convenience upon thirty
                  (30) days&apos; prior written notice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ PANE 3: RIGHT CHAT WORKSPACE (450px) ═══ */}
      <div
        className="flex w-[450px] flex-shrink-0 flex-col"
        style={{ background: "#FFFFFF" }}
      >
        {/* Chat Header */}
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{
            background: "rgba(247,247,245,0.5)",
            borderBottom: "1px solid #E9E9E7",
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <h2
              className="text-[13px] font-semibold"
              style={{ color: "#37352F" }}
            >
              AI Legal Counsel
            </h2>
          </div>
        </div>

        {/* Chat Body */}
        <div className="relative flex-1 overflow-hidden">
          {rootThreadId ? (
            <Thread
              threadId={rootThreadId}
              onFirstMessageSent={(id) => router.replace(`/thread/${id}`)}
            />
          ) : (
            <div
              className="flex h-full items-center justify-center text-[13px]"
              style={{ color: "#787774" }}
            >
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Initializing Agent...
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MCP Configuration Modal */}
      <MCPServerList
        isOpen={showMCPConfig}
        onClose={() => setShowMCPConfig(false)}
      />
    </div>
  );
}