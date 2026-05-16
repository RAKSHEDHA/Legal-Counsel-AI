"use client";

import { useState, useEffect } from "react";
import { X, Plus, Edit, Trash2, Server, Globe, Loader2, RefreshCcw, Link2 } from "lucide-react";
import { MCPServerForm } from "./MCPServerForm";
import { OAuthStatusBadge, type OAuthStatusType } from "./OAuthStatusBadge";
import { MCPServerType } from "@/types/mcp";
import { useQueryClient } from "@tanstack/react-query";
import { OAuthStatus } from "@/lib/mcp/oauth-detection";

interface MCPServer {
  id: string;
  name: string;
  type: MCPServerType;
  enabled: boolean;
  command?: string;
  args?: unknown[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
  requiresAuth?: boolean;
  oauthStatus?: OAuthStatusType;
  createdAt: string;
  updatedAt: string;
}

interface MCPServerListProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MCPServerList({ isOpen, onClose }: MCPServerListProps) {
  const [servers, setServers] = useState<MCPServer[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingServer, setEditingServer] = useState<MCPServer | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const fetchServers = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/mcp-servers");
      if (response.ok) { setServers(await response.json()); }
    } catch (error) { console.error("Failed to fetch MCP servers:", error); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (isOpen) fetchServers(); }, [isOpen]);

  const toggleServer = async (id: string, enabled: boolean) => {
    try {
      const r = await fetch("/api/mcp-servers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, enabled }) });
      if (r.ok) { setServers(servers.map((s) => (s.id === id ? { ...s, enabled } : s))); queryClient.invalidateQueries({ queryKey: ["mcp-tools"] }); }
    } catch (error) { console.error("Failed to toggle server:", error); }
  };

  const deleteServer = async (id: string, serverName: string) => {
    if (!window.confirm(`Delete MCP server "${serverName}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const r = await fetch(`/api/mcp-servers?id=${id}`, { method: "DELETE" });
      if (r.ok) { setServers(servers.filter((s) => s.id !== id)); queryClient.invalidateQueries({ queryKey: ["mcp-tools"] }); }
    } catch (error) { console.error("Failed to delete server:", error); }
    finally { setDeletingId(null); }
  };

  const checkAndConnectOAuth = async (serverId: string) => {
    setConnectingId(serverId);
    try {
      const response = await fetch(`/api/oauth/check/${serverId}`);
      const data = await response.json();
      if (data.authorizationUrl) { sessionStorage.setItem("oauth_return_path", window.location.pathname); window.location.href = data.authorizationUrl; }
      else if (data.error) { console.error("[OAuth] Error:", data.error); }
      else {
        setServers((prev) => prev.map((s) => {
          if (s.id !== serverId) return s;
          let ns: OAuthStatusType;
          if (data.connected) ns = OAuthStatus.CONNECTED;
          else if (s.oauthStatus === OAuthStatus.REQUIRED) ns = OAuthStatus.REQUIRED;
          else ns = OAuthStatus.NOT_REQUIRED;
          return { ...s, oauthStatus: ns };
        }));
        if (data.connected) queryClient.invalidateQueries({ queryKey: ["mcp-tools"] });
      }
    } catch (error) { console.error("[OAuth] Failed:", error); }
    finally { setConnectingId(null); }
  };

  const handleFormSaved = () => { fetchServers(); setShowForm(false); setEditingServer(undefined); queryClient.invalidateQueries({ queryKey: ["mcp-tools"] }); };
  const handleFormClose = () => { setShowForm(false); setEditingServer(undefined); };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(55,53,47,0.4)", backdropFilter: "blur(2px)" }}>
        <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-lg" style={{ background: "#FFFFFF", boxShadow: "0 25px 50px -12px rgba(55,53,47,0.15)" }}>
          <div className="flex items-center justify-between p-4" style={{ borderBottom: "1px solid #E9E9E7" }}>
            <h2 className="text-[15px] font-semibold" style={{ color: "#37352F" }}>MCP Servers</h2>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-md px-3 py-1.5 text-[12px] font-medium" style={{ background: "#37352F", color: "#FFF" }}><Plus size={14} />Add Server</button>
              <button onClick={fetchServers} disabled={loading} className="px-2 py-1.5" style={{ color: "#787774" }}>{loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCcw size={14} />}</button>
              <button onClick={onClose} style={{ color: "#787774" }}><X size={18} /></button>
            </div>
          </div>

          <div className="max-h-[calc(90vh-120px)] overflow-y-auto p-4">
            {loading && servers.length === 0 ? (
              <div className="flex items-center justify-center py-8"><Loader2 size={20} className="animate-spin" style={{ color: "#787774" }} /></div>
            ) : servers.length === 0 ? (
              <div className="py-8 text-center" style={{ color: "#787774" }}>
                <Server size={40} className="mx-auto mb-4" style={{ color: "#D4D4D2" }} />
                <p className="text-[15px] font-medium">No MCP servers configured</p>
                <p className="text-[13px]">Add your first MCP server to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {servers.map((server) => (
                  <div key={server.id} className="flex items-center justify-between rounded-lg p-4 transition-colors" style={{ border: "1px solid #E9E9E7" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#F7F7F5")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                    <div className="flex items-center gap-3">
                      {server.type === "stdio" ? <Server size={16} style={{ color: "#37352F" }} /> : <Globe size={16} style={{ color: "#0F7B6C" }} />}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[13px] font-medium" style={{ color: "#37352F" }}>{server.name}</h3>
                          {server.type === "http" && <OAuthStatusBadge status={server.oauthStatus} />}
                        </div>
                        <div className="text-[12px]" style={{ color: "#787774" }}>
                          <span className="mr-1 rounded px-1.5 py-0.5 text-[10px]" style={{ background: "#F7F7F5" }}>{server.type}</span>
                          {server.type === "stdio" ? server.command : server.url}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {server.type === "http" && (server.oauthStatus === "REQUIRED" || server.oauthStatus === "EXPIRED" || server.oauthStatus === "UNKNOWN") && (
                        <button onClick={() => checkAndConnectOAuth(server.id)} disabled={connectingId === server.id} className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium disabled:opacity-50" style={{ background: "#337EA9", color: "#FFF" }}>
                          {connectingId === server.id ? <Loader2 size={12} className="animate-spin" /> : <Link2 size={12} />}Connect
                        </button>
                      )}
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input type="checkbox" checked={server.enabled} onChange={(e) => toggleServer(server.id, e.target.checked)} className="peer sr-only" />
                        <div className="peer h-5 w-9 rounded-full after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:border after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white" style={{ background: server.enabled ? "#37352F" : "#D4D4D2" }} />
                      </label>
                      <button onClick={() => { setEditingServer(server); setShowForm(true); }} className="p-1.5" style={{ color: "#787774" }} title="Edit"><Edit size={14} /></button>
                      <button onClick={() => deleteServer(server.id, server.name)} disabled={deletingId === server.id} className="p-1.5 disabled:opacity-50" style={{ color: "#787774" }} title="Delete">
                        {deletingId === server.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <MCPServerForm isOpen={showForm} onClose={handleFormClose} onSaved={handleFormSaved} server={editingServer} />
    </>
  );
}
