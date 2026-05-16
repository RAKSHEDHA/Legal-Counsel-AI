"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { X, Loader2, Check, Wand2 } from "lucide-react";
import { MCPServerType } from "@prisma/client";

interface MCPServer {
  id?: string;
  name: string;
  type: MCPServerType;
  enabled: boolean;
  command?: string;
  args?: unknown[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
}

interface MCPServerFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  server?: MCPServer;
}

export function MCPServerForm({ isOpen, onClose, onSaved, server }: MCPServerFormProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isValidJson, setIsValidJson] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Function to generate JSON for server
  const generateServerJson = useCallback((serverData?: MCPServer) => {
    if (serverData) {
      const serverConfig: Record<string, unknown> = {
        transport: serverData.type,
      };

      if (serverData.type === "stdio") {
        serverConfig.command = serverData.command;
        if (serverData.args) serverConfig.args = serverData.args;
        if (serverData.env) serverConfig.env = serverData.env;
      } else {
        serverConfig.url = serverData.url;
        if (serverData.headers) serverConfig.headers = serverData.headers;
      }

      return JSON.stringify(
        {
          mcpServers: {
            [serverData.name]: serverConfig,
          },
        },
        null,
        2,
      );
    }

    return JSON.stringify(
      {
        mcpServers: {
          example_server: {
            transport: "stdio",
            command: "python",
            args: ["server.py"],
            env: { API_KEY: "your_key" },
          },
          remote_server: {
            transport: "http",
            url: "http://localhost:8000/mcp/",
            headers: { Authorization: "Bearer token" },
          },
        },
      },
      null,
      2,
    );
  }, []);

  // JSON validation function
  const validateJson = useCallback((jsonString: string) => {
    if (!jsonString.trim()) {
      setValidationError(null);
      setIsValidJson(true);
      return true;
    }

    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.mcpServers || typeof parsed.mcpServers !== "object") {
        setValidationError("Invalid format: missing mcpServers object");
        setIsValidJson(false);
        return false;
      }
      setValidationError(null);
      setIsValidJson(true);
      return true;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Invalid JSON";
      setValidationError(`JSON Syntax Error: ${errorMsg}`);
      setIsValidJson(false);
      return false;
    }
  }, []);

  // Update form when server prop changes
  useEffect(() => {
    const newJson = generateServerJson(server);
    setJsonInput(newJson);
    validateJson(newJson);
  }, [server, generateServerJson, validateJson]);

  // Format JSON function
  const formatJson = useCallback(() => {
    try {
      const parsed = JSON.parse(jsonInput);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonInput(formatted);
      validateJson(formatted);
    } catch {
      validateJson(jsonInput);
    }
  }, [jsonInput, validateJson]);

  // Handle JSON input change with validation
  const handleJsonChange = useCallback(
    (value: string) => {
      setJsonInput(value);
      const timeoutId = setTimeout(() => validateJson(value), 300);
      return () => clearTimeout(timeoutId);
    },
    [validateJson],
  );

  // Handle paste with auto-format
  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const pastedText = e.clipboardData.getData("text");
      try {
        const parsed = JSON.parse(pastedText);
        const formatted = JSON.stringify(parsed, null, 2);
        e.preventDefault();
        setJsonInput(formatted);
        validateJson(formatted);
      } catch {
        // If not valid JSON, let default paste behavior happen
      }
    },
    [validateJson],
  );

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    if (!validateJson(jsonInput)) {
      setSaving(false);
      setError(validationError || "Please fix JSON validation errors before saving");
      return;
    }

    try {
      const parsed = JSON.parse(jsonInput);

      if (!parsed.mcpServers || typeof parsed.mcpServers !== "object") {
        throw new Error("Invalid format: missing mcpServers object");
      }

      const serverEntries = Object.entries(parsed.mcpServers);

      for (const [name, config] of serverEntries) {
        const serverConfig = config as Record<string, unknown>;

        if (
          !serverConfig.transport ||
          !["stdio", "http"].includes(serverConfig.transport as string)
        ) {
          throw new Error(`Invalid transport for ${name}: must be "stdio" or "http"`);
        }

        if (serverConfig.transport === "stdio" && !serverConfig.command) {
          throw new Error(`Missing command for stdio server: ${name}`);
        }

        if (serverConfig.transport === "http" && !serverConfig.url) {
          throw new Error(`Missing url for http server: ${name}`);
        }

        const serverData = {
          name,
          type: serverConfig.transport as MCPServerType,
          command: serverConfig.transport === "stdio" ? serverConfig.command : undefined,
          args: serverConfig.transport === "stdio" ? serverConfig.args : undefined,
          env: serverConfig.transport === "stdio" ? serverConfig.env : undefined,
          url: serverConfig.transport === "http" ? serverConfig.url : undefined,
          headers: serverConfig.transport === "http" ? serverConfig.headers : undefined,
        };

        const method = server ? "PATCH" : "POST";
        const body = server ? { ...serverData, id: server.id } : serverData;

        const response = await fetch("/api/mcp-servers", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `Failed to save server: ${name}`);
        }
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(55,53,47,0.4)", backdropFilter: "blur(2px)" }}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-lg"
        style={{
          background: "#FFFFFF",
          boxShadow: "0 25px 50px -12px rgba(55,53,47,0.15), 0 0 0 1px rgba(55,53,47,0.05)",
        }}
      >
        <div
          className="flex items-center justify-between p-4"
          style={{ borderBottom: "1px solid #E9E9E7" }}
        >
          <h2 className="text-[15px] font-semibold" style={{ color: "#37352F" }}>
            {server ? "Edit MCP Server" : "Configure MCP Servers"}
          </h2>
          <button
            onClick={onClose}
            className="cursor-pointer transition-colors"
            style={{ color: "#787774" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#37352F")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#787774")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[calc(90vh-120px)] overflow-y-auto p-4">
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-[13px] font-medium" style={{ color: "#37352F" }}>
                  MCP Server Configuration (JSON)
                </label>
                <button
                  type="button"
                  onClick={formatJson}
                  className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    background: "#F7F7F5",
                    color: "#787774",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#EDECE9")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#F7F7F5")
                  }
                  title="Format JSON"
                >
                  <Wand2 size={11} />
                  Format
                </button>
              </div>
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={jsonInput}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  onPaste={handlePaste}
                  className="h-64 w-full rounded-md p-3 font-mono text-[12px] transition-colors focus:outline-none"
                  style={{
                    border: validationError
                      ? "1px solid #F87171"
                      : isValidJson && jsonInput.trim()
                        ? "1px solid #4ADE80"
                        : "1px solid #E9E9E7",
                    background: validationError
                      ? "rgba(254,242,242,0.3)"
                      : isValidJson && jsonInput.trim()
                        ? "rgba(240,253,244,0.3)"
                        : "#FFFFFF",
                    color: "#37352F",
                  }}
                  placeholder="Enter JSON configuration..."
                />
                {validationError && (
                  <div
                    className="absolute top-2 right-2 rounded px-2 py-0.5 text-[10px]"
                    style={{ background: "#FEF2F2", color: "#DC2626" }}
                  >
                    ✕
                  </div>
                )}
                {!validationError && isValidJson && jsonInput.trim() && (
                  <div
                    className="absolute top-2 right-2 rounded px-2 py-0.5 text-[10px]"
                    style={{ background: "#F0FDF4", color: "#16A34A" }}
                  >
                    ✓
                  </div>
                )}
              </div>
              {validationError && (
                <p className="mt-1 text-[11px]" style={{ color: "#DC2626" }}>
                  {validationError}
                </p>
              )}
              <p className="mt-2 text-[11px]" style={{ color: "#787774" }}>
                Configure both local (stdio) and remote (http) MCP servers. Paste JSON to
                auto-format.
              </p>
            </div>

            {error && (
              <div
                className="rounded-md p-3"
                style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}
              >
                <p className="text-[13px]" style={{ color: "#DC2626" }}>
                  {error}
                </p>
              </div>
            )}
          </div>
        </div>

        <div
          className="flex items-center justify-end gap-3 p-4"
          style={{
            borderTop: "1px solid #E9E9E7",
            background: "#F7F7F5",
          }}
        >
          <button
            onClick={onClose}
            className="cursor-pointer rounded-md px-4 py-2 text-[13px] font-medium transition-colors"
            style={{
              background: "#FFFFFF",
              color: "#37352F",
              border: "1px solid #E9E9E7",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#F7F7F5")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#FFFFFF")
            }
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex cursor-pointer items-center gap-2 rounded-md px-4 py-2 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background: "#37352F",
              color: "#FFFFFF",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#201F1B")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#37352F")
            }
          >
            {saving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Check size={14} />
                Save Configuration
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
