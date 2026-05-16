"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, X } from "lucide-react";

interface ToastState {
  type: "success" | "error";
  message: string;
}

export function OAuthToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const oauthSuccess = searchParams.get("oauth_success");
    const oauthError = searchParams.get("oauth_error");
    const serverName = searchParams.get("server");

    if (oauthSuccess === "true") {
      setToast({
        type: "success",
        message: serverName
          ? `Successfully connected to "${serverName}"`
          : "OAuth connection successful",
      });
      const returnPath = sessionStorage.getItem("oauth_return_path") || "/";
      sessionStorage.removeItem("oauth_return_path");
      router.replace(returnPath, { scroll: false });
    } else if (oauthError) {
      setToast({
        type: "error",
        message: `OAuth error: ${oauthError}`,
      });
      const returnPath = sessionStorage.getItem("oauth_return_path") || "/";
      sessionStorage.removeItem("oauth_return_path");
      router.replace(returnPath, { scroll: false });
    }
  }, [searchParams, router]);

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div className="notion-fade-in fixed top-4 right-4 z-50">
      <div
        className="flex items-center gap-3 rounded-lg px-4 py-3"
        style={{
          background: isSuccess ? "#DBEDDB" : "#FEF2F2",
          border: isSuccess ? "1px solid #B8D8B8" : "1px solid #FECACA",
          color: isSuccess ? "#0F7B6C" : "#991B1B",
          boxShadow: "0 4px 12px rgba(55,53,47,0.1)",
        }}
      >
        {isSuccess ? (
          <CheckCircle2 size={18} className="flex-shrink-0" />
        ) : (
          <XCircle size={18} className="flex-shrink-0" />
        )}
        <p className="text-[13px] font-medium">{toast.message}</p>
        <button
          onClick={() => setToast(null)}
          className="ml-2 flex-shrink-0 cursor-pointer opacity-60 transition-opacity hover:opacity-100"
          style={{ color: "currentColor" }}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
