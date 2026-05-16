"use client";

import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";

export type OAuthStatusType = "UNKNOWN" | "NOT_REQUIRED" | "REQUIRED" | "CONNECTED" | "EXPIRED";

interface OAuthStatusBadgeProps {
  status?: OAuthStatusType | string | null;
}

const statusConfig: Record<
  OAuthStatusType,
  { label: string; bg: string; color: string; icon?: React.ReactNode }
> = {
  UNKNOWN: { label: "", bg: "", color: "" },
  NOT_REQUIRED: { label: "", bg: "", color: "" },
  REQUIRED: {
    label: "Auth Required",
    bg: "#FBF3DB",
    color: "#D9730D",
    icon: <AlertCircle size={11} />,
  },
  CONNECTED: {
    label: "Connected",
    bg: "#DBEDDB",
    color: "#0F7B6C",
    icon: <CheckCircle2 size={11} />,
  },
  EXPIRED: {
    label: "Expired",
    bg: "#FEF2F2",
    color: "#DC2626",
    icon: <XCircle size={11} />,
  },
};

export function OAuthStatusBadge({ status }: OAuthStatusBadgeProps) {
  if (!status || status === "NOT_REQUIRED") return null;

  const config = statusConfig[status as OAuthStatusType] || statusConfig.UNKNOWN;
  if (!config.label) return null;

  return (
    <span
      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium"
      style={{ background: config.bg, color: config.color }}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
