import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import type { Thread } from "@/types/message";
import { fetchThreads, createNewThread, deleteThread, updateThread } from "@/services/chatService";
import { useThreadContext } from "@/contexts/ThreadContext";

export interface UseThreadsReturn {
  threads: Thread[];
  activeThreadId: string | null;
  isLoadingThreads: boolean;
  threadError: Error | null;
  createThread: () => Promise<Thread>;
  deleteThread: (threadId: string) => Promise<void>;
  updateThread: (threadId: string, title: string) => Promise<void>;
  switchThread: (threadId: string) => void;
  refetchThreads: () => Promise<unknown>;
}

export function useThreads(): UseThreadsReturn {
  const queryClient = useQueryClient();
  const { activeThreadId, setActiveThreadId } = useThreadContext();

  const {
    data: threads = [],
    isLoading: isLoadingThreads,
    error: threadError,
    refetch: refetchThreadsQuery,
  } = useQuery<Thread[]>({
    queryKey: ["threads"],
    queryFn: () => fetchThreads(),
  });

  const createThread = useCallback(async () => {
    // Delegate to backend; optimistic append after create
    const created = await createNewThread();
    queryClient.setQueryData(["threads"], (old: Thread[] = []) => {
      if (old.some((t) => t.id === created.id)) return old;
      return [created, ...old];
    });
    setActiveThreadId(created.id);
    return created;
  }, [queryClient, setActiveThreadId]);

  const deleteThreadCallback = useCallback(
    async (threadId: string) => {
      // 1. Send native DELETE request to the API
      await deleteThread(threadId);

      // 2. Perform optimistic state update to remove from sidebar instantly
      queryClient.setQueryData(["threads"], (old: Thread[] | undefined) =>
        old ? old.filter((thread) => thread.id !== threadId) : [],
      );

      // 3. Invalidate to absolutely force a re-render and state sync
      await queryClient.invalidateQueries({ queryKey: ["threads"] });

      // If we're deleting the active thread, clear the active thread state
      if (activeThreadId === threadId) {
        setActiveThreadId(null);
      }

      // Clear messages cache for the deleted thread
      queryClient.removeQueries({ queryKey: ["messages", threadId] });
    },
    [queryClient, setActiveThreadId, activeThreadId],
  );

  const switchThread = useCallback(
    (threadId: string) => {
      setActiveThreadId(threadId);
    },
    [setActiveThreadId],
  );

  const updateThreadCallback = useCallback(
    async (threadId: string, title: string) => {
      await updateThread(threadId, title);
      // Update cache optimistically
      queryClient.setQueryData(["threads"], (old: Thread[] = []) =>
        old.map((thread) => (thread.id === threadId ? { ...thread, title } : thread)),
      );
    },
    [queryClient],
  );

  return {
    threads,
    activeThreadId,
    isLoadingThreads,
    threadError: threadError as Error | null,
    createThread,
    deleteThread: deleteThreadCallback,
    updateThread: updateThreadCallback,
    switchThread,
    refetchThreads: refetchThreadsQuery,
  };
}
