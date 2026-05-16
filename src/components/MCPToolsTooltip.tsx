import { MCPToolsData } from "@/types/mcp";

interface MCPToolsTooltipProps {
  data: MCPToolsData;
  isVisible: boolean;
  className?: string;
}

export function MCPToolsTooltip({ data, isVisible, className = "" }: MCPToolsTooltipProps) {
  if (!isVisible || data.totalCount === 0) return null;

  const allTools: string[] = [];
  Object.keys(data.serverGroups).forEach((serverName) => {
    data.serverGroups[serverName].tools.forEach((tool) => {
      allTools.push(`${serverName}__${tool.name}`);
    });
  });

  return (
    <div
      className={`absolute z-50 w-64 rounded-lg p-3 ${className}`}
      style={{
        background: "#FFFFFF",
        border: "1px solid #E9E9E7",
        boxShadow: "0 4px 12px rgba(55,53,47,0.1)",
      }}
    >
      <div className="mb-2">
        <h4 className="text-[13px] font-medium" style={{ color: "#37352F" }}>
          Available MCP Tools ({data.totalCount})
        </h4>
      </div>

      <div className="max-h-48 space-y-1 overflow-y-auto">
        {allTools.map((toolName, index) => (
          <div key={index} className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
              style={{ background: "#D9730D" }}
            />
            <span className="font-mono text-[11px]" style={{ color: "#787774" }}>
              {toolName}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
