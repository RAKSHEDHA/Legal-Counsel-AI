import type { MessageResponse } from "@/types/message";
import { AlertTriangle } from "lucide-react";
import { getMessageContent } from "@/services/messageUtils";

interface ErrorMessageProps {
  message: MessageResponse;
}

export const ErrorMessage = ({ message }: ErrorMessageProps) => {
  return (
    <div className="notion-fade-in flex gap-3">
      <div
        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
        style={{ background: "#FEF2F2" }}
      >
        <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#DC2626" }} />
      </div>
      <div className="max-w-[80%]">
        <div
          className="rounded-lg px-3.5 py-2 text-[13px]"
          style={{
            background: "#FEF2F2",
            border: "1px solid #FECACA",
            color: "#991B1B",
          }}
        >
          <p className="m-0 whitespace-pre-wrap">{getMessageContent(message)}</p>
        </div>
      </div>
    </div>
  );
};
