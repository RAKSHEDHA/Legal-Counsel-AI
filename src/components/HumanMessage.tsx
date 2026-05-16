import type {
  MessageResponse,
  BasicMessageData,
  FileAttachment,
  ImageUrlContentItem,
  TextContentItem,
} from "@/types/message";
import { UserIcon, FileText, Image as ImageIcon } from "lucide-react";
import { getMessageContent } from "@/services/messageUtils";

interface HumanMessageProps {
  message: MessageResponse;
}

type ContentItem = ImageUrlContentItem | TextContentItem | { type: string };

export const HumanMessage = ({ message }: HumanMessageProps) => {
  const data = message.data as BasicMessageData;
  const attachments = [...(data.attachments || [])];

  // Extract attachments from content array (for messages loaded from checkpoint)
  if (message.data?.content && Array.isArray(message.data.content)) {
    const contentAttachments = (message.data.content as ContentItem[])
      .filter(
        (item): item is ImageUrlContentItem | TextContentItem =>
          // Images/PDFs with image_url
          (item.type === "image_url" && "image_url" in item && !!item.image_url) ||
          // Text files with file_metadata
          (item.type === "text" && "file_metadata" in item && !!item.file_metadata),
      )
      .map((item) => {
        if (item.file_metadata) {
          return item.file_metadata;
        }
        return null;
      })
      .filter((att): att is FileAttachment => att !== null);
    attachments.push(...contentAttachments);
  }

  return (
    <div className="notion-fade-in flex justify-end gap-3">
      <div className="max-w-[80%]">
        <div
          className="rounded-2xl px-4 py-2.5"
          style={{
            background: "#F7F7F5",
            color: "#37352F",
          }}
        >
          {/* File Attachments */}
          {attachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {attachments.map((attachment) => (
                <div
                  key={attachment.key}
                  className="flex items-center gap-2 rounded-md px-2 py-1 text-[11px]"
                  style={{
                    background: "#EDECE9",
                    color: "#37352F",
                  }}
                >
                  {attachment.type.startsWith("image/") ? (
                    <>
                      <ImageIcon className="h-3 w-3" style={{ color: "#787774" }} />
                      <img
                        src={attachment.url}
                        alt={attachment.name}
                        className="my-0 h-20 w-20 rounded object-cover"
                      />
                    </>
                  ) : (
                    <>
                      <FileText className="h-3 w-3" style={{ color: "#787774" }} />
                      <a
                        href={attachment.url}
                        download={attachment.name}
                        className="max-w-[150px] truncate transition-colors"
                        style={{ color: "#37352F" }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.textDecoration = "underline")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.textDecoration = "none")
                        }
                      >
                        {attachment.name}
                      </a>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Message Text */}
          <p className="m-0 text-[14px] leading-relaxed" style={{ color: "#37352F" }}>
            {getMessageContent(message)}
          </p>
        </div>
      </div>
      <div
        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
        style={{ background: "#EDECE9" }}
      >
        <UserIcon className="h-3.5 w-3.5" style={{ color: "#787774" }} />
      </div>
    </div>
  );
};
