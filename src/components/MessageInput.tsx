import { FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { ArrowUp, Loader2, Eye, EyeOff, Paperclip, X } from "lucide-react";
import { MessageOptions, FileAttachment } from "@/types/message";
import { SettingsPanel } from "./SettingsPanel";
import { useUISettings } from "@/contexts/UISettingsContext";
import { MAX_ATTACHMENTS } from "@/lib/storage/validation";

interface MessageInputProps {
  onSendMessage: (message: string, opts?: MessageOptions) => Promise<void>;
  isLoading?: boolean;
  maxLength?: number;
}

export const MessageInput = ({
  onSendMessage,
  isLoading = false,
  maxLength = 2000,
}: MessageInputProps) => {
  const [message, setMessage] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const {
    hideToolMessages,
    toggleToolMessages,
    provider,
    setProvider,
    model,
    setModel,
    approveAllTools,
    setApproveAllTools,
  } = useUISettings();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";
    }
  }, [message]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = Math.max(0, MAX_ATTACHMENTS - attachments.length);
    if (remainingSlots <= 0) {
      alert(`You can attach up to ${MAX_ATTACHMENTS} files per message.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const selectedFiles = Array.from(files).slice(0, remainingSlots);
      if (selectedFiles.length < files.length) {
        alert(
          `Only the first ${remainingSlots} file(s) were selected (max ${MAX_ATTACHMENTS} attachments).`,
        );
      }

      const uploadPromises = selectedFiles.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/agent/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Upload failed");
        }

        const data = await response.json();
        return {
          url: data.url,
          key: data.key,
          name: data.name,
          type: data.type,
          size: data.size,
        } as FileAttachment;
      });

      const uploadedFiles = await Promise.all(uploadPromises);
      setAttachments((prev) => [...prev, ...uploadedFiles]);
    } catch (error) {
      console.error("File upload error:", error);
      alert(error instanceof Error ? error.message : "Failed to upload files");
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeAttachment = (key: string) => {
    setAttachments((prev) => prev.filter((att) => att.key !== key));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if ((!message.trim() && attachments.length === 0) || isLoading) return;

    await onSendMessage(message, {
      model,
      provider,
      tools: [],
      approveAllTools: approveAllTools,
      attachments: attachments.length > 0 ? attachments : undefined,
    });
    setMessage("");
    setAttachments([]);
  };

  // Calculate remaining characters
  const remainingChars = maxLength - message.length;
  const isNearLimit = remainingChars < maxLength * 0.1;

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div
        className="relative flex flex-col rounded-lg transition-all duration-200"
        style={{
          border: isFocused ? "1px solid #37352F" : "1px solid #E9E9E7",
          boxShadow: isFocused ? "0 0 0 1px rgba(55,53,47,0.1)" : "none",
        }}
      >
        {/* Settings Panel */}
        <SettingsPanel
          isExpanded={settingsExpanded}
          onToggle={() => setSettingsExpanded(!settingsExpanded)}
          provider={provider}
          setProvider={setProvider}
          model={model}
          setModel={setModel}
        />

        {/* Input Section */}
        <div className="px-3.5 pt-3 pb-2">
          {/* File Attachments Display */}
          {attachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {attachments.map((attachment) => (
                <div
                  key={attachment.key}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1 text-[12px]"
                  style={{ background: "#F7F7F5", color: "#37352F" }}
                >
                  <span className="max-w-[180px] truncate">{attachment.name}</span>
                  <span className="text-[10px]" style={{ color: "#787774" }}>
                    ({attachment.size < 1024 ? "<1KB" : `${(attachment.size / 1024).toFixed(0)}KB`})
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(attachment.key)}
                    style={{ color: "#787774" }}
                    className="ml-0.5 transition-colors"
                    aria-label="Remove attachment"
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#37352F")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "#787774")
                    }
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <textarea
            value={message}
            ref={textareaRef}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Ask about contract terms, clauses, or risk…"
            className="max-h-[180px] min-h-[48px] w-full flex-1 resize-none overflow-auto pr-10 text-[14px] focus:outline-none"
            style={{
              color: "#37352F",
              background: "transparent",
            }}
            rows={1}
            aria-label="Message input"
            disabled={isLoading}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,application/pdf,text/markdown,text/plain,.md,.markdown,.txt"
            onChange={handleFileSelect}
            className="hidden"
            aria-label="File upload"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Character counter */}
              <div
                className="text-[11px]"
                style={{ color: isNearLimit ? "#D9730D" : "#787774" }}
              >
                {remainingChars}/{maxLength}
              </div>

              {/* Auto-approve tools setting */}
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={approveAllTools}
                  onChange={(e) => setApproveAllTools(e.target.checked)}
                  className="h-3 w-3 cursor-pointer rounded"
                  style={{ accentColor: "#37352F" }}
                />
                <span className="text-[11px]" style={{ color: "#787774" }}>
                  Auto-approve tools
                </span>
              </label>

              {/* Tool messages toggle */}
              <button
                type="button"
                onClick={toggleToolMessages}
                className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition-colors"
                aria-label={hideToolMessages ? "Show tool messages" : "Hide tool messages"}
                style={{ color: "#787774" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#F7F7F5")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                {hideToolMessages ? (
                  <EyeOff className="h-3 w-3" />
                ) : (
                  <Eye className="h-3 w-3" />
                )}
                <span>{hideToolMessages ? "Show tools" : "Hide tools"}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {/* File upload button */}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isUploading || attachments.length >= MAX_ATTACHMENTS}
                className="h-7 w-7 rounded-full p-0"
                aria-label="Attach file"
                style={{ color: "#787774" }}
              >
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Paperclip className="h-3.5 w-3.5" />
                )}
              </Button>

              <button
                type="submit"
                disabled={(!message.trim() && attachments.length === 0) || isLoading}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full p-0 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  background:
                    (message.trim() || attachments.length > 0) && !isLoading
                      ? "#37352F"
                      : "#E9E9E7",
                  color:
                    (message.trim() || attachments.length > 0) && !isLoading
                      ? "#FFFFFF"
                      : "#787774",
                }}
                aria-label="Send message"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
