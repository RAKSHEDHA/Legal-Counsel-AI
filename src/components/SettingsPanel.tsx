import { ChevronDown, ChevronUp, Settings } from "lucide-react";
import { ModelConfiguration } from "./ModelConfiguration";
import { useMCPTools } from "@/hooks/useMCPTools";

interface SettingsPanelProps {
  isExpanded: boolean;
  onToggle: () => void;
  provider: string;
  setProvider: (provider: string) => void;
  model: string;
  setModel: (model: string) => void;
}

export const SettingsPanel = ({
  isExpanded,
  onToggle,
  provider,
  setProvider,
  model,
  setModel,
}: SettingsPanelProps) => {
  const { data: mcpToolsData } = useMCPTools();

  return (
    <div style={{ borderBottom: "1px solid #E9E9E7" }}>
      {/* Settings Header */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-3.5 py-2 text-left transition-colors"
        aria-expanded={isExpanded}
        aria-label="Toggle settings panel"
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "#F7F7F5")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.background = "transparent")
        }
      >
        <div className="flex items-center gap-2 text-[12px]" style={{ color: "#787774" }}>
          <Settings className="h-3.5 w-3.5" />
          <span>Settings</span>
          {!isExpanded && (
            <>
              <span className="text-[11px]" style={{ color: "#787774" }}>
                {provider} / {model}
              </span>
              {(mcpToolsData?.totalCount ?? 0) > 0 && (
                <span className="text-[11px]" style={{ color: "#787774" }}>
                  · {mcpToolsData?.totalCount ?? 0} tools
                </span>
              )}
            </>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="h-3.5 w-3.5" style={{ color: "#787774" }} />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" style={{ color: "#787774" }} />
        )}
      </button>

      {/* Settings Content */}
      {isExpanded && (
        <div className="notion-fade-in px-3.5 pb-3">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                className="block text-[12px] font-medium"
                style={{ color: "#787774" }}
              >
                AI Model
              </label>
              <ModelConfiguration
                provider={provider}
                setProvider={setProvider}
                model={model}
                setModel={setModel}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
