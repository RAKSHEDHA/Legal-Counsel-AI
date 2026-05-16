"use client";

import { useRef, useState } from "react";
import { useThreads } from "@/hooks/useThreads";
import {
  SquarePen,
  Search,
  Loader2,
  Check,
  X,
  Pencil,
  RefreshCcw,
  Settings,
  Trash2,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

interface ThreadListProps {
  onOpenMCPConfig: () => void;
}

export function ThreadList({ onOpenMCPConfig }: ThreadListProps) {
  const { threads, createThread, deleteThread, updateThread, refetchThreads } = useThreads();
  const [isCreating, setIsCreating] = useState(false);
  const [filter, setFilter] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [savingRename, setSavingRename] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const handleCreateThread = async () => {
    setIsCreating(true);
    try {
      const newThread = await createThread();
      router.push(`/thread/${newThread.id}`);
    } finally {
      setIsCreating(false);
    }
  };

  const filtered = threads.filter((t) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (t.title || "").toLowerCase().includes(q) || t.id.toLowerCase().includes(q);
  });

  const startRename = (id: string, current: string | undefined) => {
    setRenamingId(id);
    setRenameValue(current || "");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameValue("");
  };

  const saveRename = async () => {
    if (!renamingId) return;
    setSavingRename(true);
    try {
      await updateThread(renamingId, renameValue || "Untitled thread");
      setRenamingId(null);
    } catch (e) {
      console.error("Rename failed", e);
    } finally {
      setSavingRename(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetchThreads();
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    setDeletingId(threadId);
    try {
      // 1. Await the delete API call and local hook state update
      await deleteThread(threadId);
      
      // 2. Route protection: redirect to / if deleting the active thread
      if (pathname === `/thread/${threadId}`) {
        router.push("/");
      }
    } catch (e) {
      console.error("Delete failed", e);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <nav
      className="flex h-full flex-col"
      style={{ background: "#F7F7F5" }}
    >
      <div className="space-y-2 px-3 pt-3 pb-2">
        <div className="flex gap-2">
          <button
            onClick={handleCreateThread}
            disabled={isCreating}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-[12px] font-medium transition-colors disabled:opacity-50"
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
            {isCreating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <SquarePen className="h-3.5 w-3.5" />
            )}
            New
          </button>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center justify-center rounded-md px-2 py-2 transition-colors"
            title="Refresh"
            style={{
              border: "1px solid #E9E9E7",
              color: "#787774",
              background: "#FFFFFF",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#F7F7F5")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#FFFFFF")
            }
          >
            {refreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCcw className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
        <div className="relative">
          <Search
            className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "#787774" }}
          />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search contracts…"
            className="w-full rounded-md py-1.5 pr-2 pl-8 text-[12px] focus:outline-none"
            style={{
              border: "1px solid #E9E9E7",
              background: "#FFFFFF",
              color: "#37352F",
            }}
          />
        </div>
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {filtered.map((thread) => {
          const active = pathname === `/thread/${thread.id}`;
          const isRenaming = renamingId === thread.id;
          return (
            <div
              key={thread.id}
              className="group relative cursor-pointer rounded-md px-2.5 py-2 text-left transition-colors"
              style={{
                background: active ? "#EDECE9" : "transparent",
                color: "#37352F",
              }}
              onMouseEnter={(e) => {
                if (!active) e.currentTarget.style.background = "#EDECE9";
              }}
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.background = "transparent";
              }}
              onClick={() => {
                if (!isRenaming) router.push(`/thread/${thread.id}`);
              }}
            >
              {!isRenaming && (
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="truncate text-[13px]"
                    title={thread.title || thread.id}
                    style={{ fontWeight: active ? 500 : 400 }}
                  >
                    {thread.title || `Thread ${thread.id.slice(0, 8)}`}
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={(e) => {
                        // Event blocker to prevent activating the thread
                        e.stopPropagation();
                        startRename(thread.id, thread.title);
                      }}
                      className="inline-flex h-5 w-5 items-center justify-center rounded transition-colors"
                      title="Rename"
                      style={{ color: "#787774" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "#E9E9E7")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleDeleteThread(thread.id);
                      }}
                      disabled={deletingId === thread.id}
                      className="inline-flex h-5 w-5 items-center justify-center rounded transition-colors disabled:opacity-50"
                      title="Delete contract"
                      style={{ color: "#787774" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = "#DC2626")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "#787774")
                      }
                    >
                      {deletingId === thread.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>
              )}
              {isRenaming && (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <input
                    ref={inputRef}
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveRename();
                      if (e.key === "Escape") cancelRename();
                    }}
                    onBlur={saveRename}
                    className="flex-1 rounded px-1.5 py-0.5 text-[13px] font-medium focus:outline-none"
                    style={{
                      border: "1px solid rgba(55,53,47,0.16)",
                      background: "rgba(255,255,255,0.5)",
                      color: "#37352F",
                      boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
                    }}
                  />
                  <button
                    disabled={savingRename}
                    onClick={saveRename}
                    className="inline-flex h-6 w-6 items-center justify-center rounded disabled:opacity-50"
                    style={{ background: "#37352F", color: "#FFFFFF" }}
                  >
                    {savingRename ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Check className="h-3 w-3" />
                    )}
                  </button>
                  <button
                    onClick={cancelRename}
                    className="inline-flex h-6 w-6 items-center justify-center rounded"
                    style={{ background: "#EDECE9", color: "#787774" }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <div
                className="mt-0.5 flex items-center gap-1.5 text-[10px]"
                style={{ color: "#787774" }}
              >
                <span>{thread.id.slice(0, 6)}</span>
                <span
                  className="inline-block h-1 w-1 rounded-full"
                  style={{ background: "#D4D4D2" }}
                />
                <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div
            className="px-3 py-6 text-center text-[12px]"
            style={{ color: "#787774" }}
          >
            No threads found.
          </div>
        )}
      </div>

      {/* MCP Configuration Button */}
      <div className="p-2.5" style={{ borderTop: "1px solid #E9E9E7" }}>
        <button
          onClick={onOpenMCPConfig}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-[12px] font-medium transition-colors"
          style={{
            background: "#EDECE9",
            color: "#787774",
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
    </nav>
  );
}
