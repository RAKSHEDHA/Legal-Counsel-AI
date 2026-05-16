"use client";
import { Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./globals.css";
import { ThreadProvider } from "@/contexts/ThreadContext";
import { UISettingsProvider } from "@/contexts/UISettingsContext";
import { OAuthToast } from "@/components/OAuthToast";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
    },
  },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>Legal Workspace — AI Contract Counsel</title>
        <meta
          name="description"
          content="Enterprise AI-powered legal workspace for contract review, risk assessment, and redline negotiation."
        />
      </head>
      <body style={{ background: "#FFFFFF", color: "#37352F" }}>
        <QueryClientProvider client={queryClient}>
          <UISettingsProvider>
            <ThreadProvider>
              <Suspense fallback={null}>
                <OAuthToast />
              </Suspense>
              {children}
            </ThreadProvider>
          </UISettingsProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
