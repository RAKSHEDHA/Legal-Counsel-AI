import { useEffect, useRef, useState } from "react";
import { BrainCog, Loader2, Wrench } from "lucide-react";
import Image from "next/image";
import { useMCPTools } from "@/hooks/useMCPTools";
import { MCPToolsTooltip } from "./MCPToolsTooltip";

interface ModelConfigurationProps {
  provider: string;
  setProvider: (provider: string) => void;
  model: string;
  setModel: (model: string) => void;
  approveAllTools?: boolean;
  setApproveAllTools?: (approveAllTools: boolean) => void;
}

export const ModelConfiguration = ({
  provider,
  setProvider,
  model,
  setModel,
}: ModelConfigurationProps) => {
  const [showMCPTooltip, setShowMCPTooltip] = useState(false);
  const [imgError, setImgError] = useState(false);
  const editContainerRef = useRef<HTMLDivElement | null>(null);
  const mcpTooltipRef = useRef<HTMLDivElement | null>(null);

  // Fetch MCP tools data
  const { data: mcpToolsData, isLoading: mcpToolsLoading } = useMCPTools();

  // Hide MCP tooltip when clicking outside
  useEffect(() => {
    if (!showMCPTooltip) return;
    function handler(e: MouseEvent) {
      if (
        showMCPTooltip &&
        mcpTooltipRef.current &&
        !mcpTooltipRef.current.contains(e.target as Node)
      ) {
        setShowMCPTooltip(false);
      }
    }
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [showMCPTooltip]);

  return (
    <div className="space-y-3" ref={editContainerRef}>
      {/* Provider Selection */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-medium" style={{ color: "#787774" }}>
          Provider
        </label>
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-6 w-6 items-center justify-center overflow-hidden rounded"
            style={{ background: "#F7F7F5" }}
          >
            {!imgError && (
              <Image
                src={`/${provider.toLowerCase()}.svg`}
                alt={provider}
                width={24}
                height={24}
                className="object-contain p-0.5"
                onError={() => setImgError(true)}
              />
            )}
            {imgError && <BrainCog className="h-3.5 w-3.5" style={{ color: "#787774" }} />}
          </span>
          <select
            value={provider}
            onChange={(e) => {
              const newProvider = e.target.value;
              setImgError(false);
              setProvider(newProvider);
              const defaults: Record<string, string> = {
                google: "gemini-3-flash-preview",
                openai: "gpt-4o",
                anthropic: "claude-sonnet-4-5",
              };
              setModel(defaults[newProvider] ?? "");
            }}
            className="flex-1 rounded-md px-2.5 py-1.5 text-[13px] focus:outline-none"
            style={{
              border: "1px solid #E9E9E7",
              background: "#FFFFFF",
              color: "#37352F",
            }}
          >
            <option value="google">Google</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
          </select>
        </div>
      </div>

      {/* Model Selection */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-medium" style={{ color: "#787774" }}>
          Model
        </label>
        <input
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="Enter model name"
          className="w-full rounded-md px-2.5 py-1.5 text-[13px] focus:outline-none"
          style={{
            border: "1px solid #E9E9E7",
            background: "#FFFFFF",
            color: "#37352F",
          }}
        />
      </div>

      {/* MCP Tools Display */}
      {((mcpToolsData?.totalCount ?? 0) > 0 || mcpToolsLoading) && (
        <div className="space-y-1.5">
          <label className="block text-[11px] font-medium" style={{ color: "#787774" }}>
            MCP Tools
          </label>
          <div className="flex items-center gap-2">
            {mcpToolsLoading ? (
              <div className="flex items-center gap-2 text-[12px]" style={{ color: "#787774" }}>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Loading tools…</span>
              </div>
            ) : (
              <div className="relative" ref={mcpTooltipRef}>
                <button
                  type="button"
                  onClick={() => setShowMCPTooltip(!showMCPTooltip)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] transition-colors"
                  style={{
                    border: "1px solid #E9E9E7",
                    color: "#37352F",
                    background: "#FFFFFF",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#F7F7F5")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#FFFFFF")
                  }
                  aria-label={`${mcpToolsData?.totalCount ?? 0} MCP tools available`}
                >
                  <Wrench className="h-3.5 w-3.5" style={{ color: "#D9730D" }} />
                  <span>{mcpToolsData?.totalCount ?? 0} tools available</span>
                </button>
                {mcpToolsData && (
                  <MCPToolsTooltip
                    data={mcpToolsData}
                    isVisible={showMCPTooltip}
                    className="bottom-full left-0 mb-2"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
