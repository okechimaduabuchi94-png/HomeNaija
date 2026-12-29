import React, { useMemo, useState } from "react";

export interface AppLogEntry {
  id: string;
  time: string;
  level: "info" | "warn" | "error";
  action: string;
  details: string;
}

export interface SupportMessage {
  id: string;
  sender: "user" | "bot" | "admin";
  userName?: string;
  text: string;
  time: string;
}

interface AdminDashboardProps {
  onClose: () => void;
  onLock: () => void;
  users: any[];
  listings: any[];
  inspections: any[];
  messages: any[];
  appLogs: AppLogEntry[];
  supportMessages: SupportMessage[];
  onReplySupport: (text: string) => void;
  onClearLogs: () => void;
}

type AdminTab =
  | "overview"
  | "listings"
  | "users"
  | "inspections"
  | "messages"
  | "support"
  | "logs";

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onClose,
  onLock,
  users,
  listings,
  inspections,
  messages,
  appLogs,
  supportMessages,
  onReplySupport,
  onClearLogs,
}) => {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [logFilter, setLogFilter] = useState<"all" | "info" | "warn" | "error">("all");
  const [replyText, setReplyText] = useState("");

  const filteredLogs = useMemo(() => {
    if (logFilter === "all") return appLogs;
    return appLogs.filter((l) => l.level === logFilter);
  }, [appLogs, logFilter]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onReplySupport(replyText.trim());
    setReplyText("");
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        backgroundColor: "#0b1410",
        color: "#f3f4f6",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: 240,
          backgroundColor: "#0f1c16",
          borderRight: "1px solid #1f3529",
          display: "flex",
          flexDirection: "column",
          padding: "20px 14px",
        }}
      >
        <div style={{ marginBottom: 24, paddingLeft: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#d4af37" }}>
            HOME NAIJA
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
            Full-Screen Admin Console
          </div>
        </div>

        {(
          [
            ["overview", "Overview"],
            ["listings", `Listings (${listings.length})`],
            ["users", `Users (${users.length})`],
            ["inspections", `Inspections (${inspections.length})`],
            ["messages", `Messages (${messages.length})`],
            ["support", `Live Support (${supportMessages.length})`],
            ["logs", `App Logs (${appLogs.length})`],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              textAlign: "left",
              padding: "10px 12px",
              marginBottom: 6,
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: tab === key ? 700 : 500,
              backgroundColor: tab === key ? "#1a3326" : "transparent",
              color: tab === key ? "#d4af37" : "#d1d5db",
            }}
          >
            {label}
          </button>
        ))}

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #2b4c3b",
              backgroundColor: "transparent",
              color: "#e5e7eb",
              cursor: "pointer",
            }}
          >
            Back to App
          </button>
          <button
            onClick={onLock}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: "none",
              backgroundColor: "#7f1d1d",
              color: "#fff",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Lock Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: "auto", padding: 28 }}>
        {tab === "overview" && (
          <div>
            <h1 style={{ fontSize: 26, marginBottom: 20 }}>Dashboard Overview</h1>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 16,
              }}
            >
              {[
                { label: "Total Users", value: users.length },
                { label: "Total Listings", value: listings.length },
                { label: "Inspections", value: inspections.length },
                { label: "Direct Messages", value: messages.length },
                { label: "Support Messages", value: supportMessages.length },
                { label: "App Log Events", value: appLogs.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    backgroundColor: "#13241c",
                    border: "1px solid #1f3529",
                    borderRadius: 12,
                    padding: 18,
                  }}
                >
                  <div style={{ fontSize: 13, color: "#9ca3af" }}>{stat.label}</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#d4af37", marginTop: 6 }}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "listings" && (
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 16 }}>All Listings</h1>
            <pre
              style={{
                backgroundColor: "#13241c",
                padding: 16,
                borderRadius: 10,
                overflowX: "auto",
                fontSize: 12,
              }}
            >
              {JSON.stringify(listings, null, 2)}
            </pre>
          </div>
        )}

        {tab === "users" && (
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 16 }}>Registered Users</h1>
            <pre
              style={{
                backgroundColor: "#13241c",
                padding: 16,
                borderRadius: 10,
                overflowX: "auto",
                fontSize: 12,
              }}
            >
              {JSON.stringify(users, null, 2)}
            </pre>
          </div>
        )}

        {tab === "inspections" && (
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 16 }}>Inspection Bookings</h1>
            <pre
              style={{
                backgroundColor: "#13241c",
                padding: 16,
                borderRadius: 10,
                overflowX: "auto",
                fontSize: 12,
              }}
            >
              {JSON.stringify(inspections, null, 2)}
            </pre>
          </div>
        )}

        {tab === "messages" && (
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 16 }}>In-App Direct Messages</h1>
            <pre
              style={{
                backgroundColor: "#13241c",
                padding: 16,
                borderRadius: 10,
                overflowX: "auto",
                fontSize: 12,
              }}
            >
              {JSON.stringify(messages, null, 2)}
            </pre>
          </div>
        )}

        {tab === "support" && (
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 16 }}>Live Chat Support Queue</h1>
            <div
              style={{
                backgroundColor: "#13241c",
                borderRadius: 10,
                padding: 16,
                maxHeight: 420,
                overflowY: "auto",
                marginBottom: 14,
              }}
            >
              {supportMessages.length === 0 ? (
                <p style={{ color: "#9ca3af" }}>No live chat messages yet.</p>
              ) : (
                supportMessages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      marginBottom: 10,
                      padding: 10,
                      borderRadius: 8,
                      backgroundColor:
                        msg.sender === "admin"
                          ? "#1a3326"
                          : msg.sender === "bot"
                          ? "#1e293b"
                          : "#111827",
                    }}
                  >
                    <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>
                      {msg.sender.toUpperCase()} {msg.userName ? `• ${msg.userName}` : ""} • {msg.time}
                    </div>
                    <div>{msg.text}</div>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendReply} style={{ display: "flex", gap: 8 }}>
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to user as Admin..."
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #2b4c3b",
                  backgroundColor: "#0f1c16",
                  color: "#fff",
                }}
              />
              <button
                type="submit"
                style={{
                  padding: "10px 18px",
                  borderRadius: 8,
                  border: "none",
                  backgroundColor: "#d4af37",
                  color: "#0b1410",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Send Reply
              </button>
            </form>
          </div>
        )}

        {tab === "logs" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h1 style={{ fontSize: 24, margin: 0 }}>Application Activity Logs</h1>
              <div style={{ display: "flex", gap: 8 }}>
                {(["all", "info", "warn", "error"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setLogFilter(lvl)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 6,
                      border: "1px solid #2b4c3b",
                      backgroundColor: logFilter === lvl ? "#1a3326" : "transparent",
                      color: "#e5e7eb",
                      cursor: "pointer",
                      textTransform: "uppercase",
                      fontSize: 12,
                    }}
                  >
                    {lvl}
                  </button>
                ))}
                <button
                  onClick={onClearLogs}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    border: "none",
                    backgroundColor: "#7f1d1d",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  Clear Logs
                </button>
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#050a08",
                border: "1px solid #1f3529",
                borderRadius: 10,
                padding: 14,
                fontFamily: "monospace",
                fontSize: 12,
              }}
            >
              {filteredLogs.length === 0 ? (
                <div style={{ color: "#9ca3af" }}>No log entries recorded yet.</div>
              ) : (
                filteredLogs.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      padding: "8px 0",
                      borderBottom: "1px solid #13241c",
                      display: "flex",
                      gap: 10,
                    }}
                  >
                    <span style={{ color: "#6b7280" }}>{entry.time}</span>
                    <span
                      style={{
                        fontWeight: 700,
                        color:
                          entry.level === "error"
                            ? "#f87171"
                            : entry.level === "warn"
                            ? "#fbbf24"
                            : "#34d399",
                      }}
                    >
                      [{entry.level.toUpperCase()}]
                    </span>
                    <span style={{ color: "#d4af37" }}>{entry.action}:</span>
                    <span style={{ color: "#e5e7eb" }}>{entry.details}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
