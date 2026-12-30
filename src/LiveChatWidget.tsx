import React, { useState } from "react";
import type { SupportMessage } from "./AdminDashboard";

interface LiveChatWidgetProps {
  messages: SupportMessage[];
  onSendUserMessage: (text: string, autoReply: string) => void;
}

function getAutoReply(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("register") || q.includes("sign up") || q.includes("login")) {
    return "Click 'Register / Login' at the top right, choose Seeker or Agent, fill in your details and WhatsApp number, and submit.";
  }
  if (q.includes("inspection") || q.includes("visit") || q.includes("book")) {
    return "Open any property listing and click 'Book Inspection' to pick a preferred date and notify the agent directly.";
  }
  if (q.includes("boost") || q.includes("promote") || q.includes("featured")) {
    return "Agents can boost a listing from the Agent Dashboard under their posted properties to appear higher in the Marketplace.";
  }
  if (q.includes("whatsapp") || q.includes("phone") || q.includes("number")) {
    return "You can update your WhatsApp number anytime inside your Agent or Seeker Dashboard profile settings.";
  }
  if (q.includes("admin") || q.includes("scam") || q.includes("report")) {
    return "Your message has been forwarded to the Home Naija Admin Support queue. An admin can review and reply directly here.";
  }
  return "Thanks for reaching out! Your question has been logged for our Admin Support team. In the meantime, you can ask about registering, booking inspections, boosting listings, or updating your WhatsApp number.";
}

export const LiveChatWidget: React.FC<LiveChatWidgetProps> = ({
  messages,
  onSendUserMessage,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendUserMessage(trimmed, getAutoReply(trimmed));
    setInput("");
  };

  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 9000 }}>
      {open && (
        <div
          style={{
            width: 320,
            height: 410,
            marginBottom: 10,
            backgroundColor: "#ffffff",
            border: "1px solid #d1d5db",
            borderRadius: 14,
            boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <div
            style={{
              backgroundColor: "#0f2c1f",
              color: "#ffffff",
              padding: "12px 14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Home Naija Live Support</div>
              <div style={{ fontSize: 11, color: "#d4af37" }}>Instant Help &amp; Admin Queue</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: 18,
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          <div style={{ flex: 1, padding: 12, overflowY: "auto", backgroundColor: "#f9fafb" }}>
            <div
              style={{
                backgroundColor: "#e8f3ee",
                color: "#0f2c1f",
                padding: "8px 10px",
                borderRadius: 10,
                fontSize: 13,
                marginBottom: 8,
              }}
            >
              Hi! Ask anything about Home Naija — listings, inspections, boosting, or your account.
            </div>
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  marginBottom: 8,
                  display: "flex",
                  justifyContent: m.sender === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "82%",
                    padding: "8px 10px",
                    borderRadius: 10,
                    fontSize: 13,
                    backgroundColor:
                      m.sender === "user"
                        ? "#0f2c1f"
                        : m.sender === "admin"
                        ? "#d4af37"
                        : "#e5e7eb",
                    color: m.sender === "user" ? "#fff" : "#111827",
                  }}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            style={{
              display: "flex",
              borderTop: "1px solid #e5e7eb",
              padding: 8,
              backgroundColor: "#fff",
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              style={{
                flex: 1,
                border: "1px solid #d1d5db",
                borderRadius: 8,
                padding: "8px 10px",
                fontSize: 13,
                marginRight: 6,
              }}
            />
            <button
              type="submit"
              style={{
                backgroundColor: "#0f2c1f",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "8px 12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          backgroundColor: "#0f2c1f",
          color: "#d4af37",
          border: "2px solid #d4af37",
          borderRadius: 999,
          padding: "12px 18px",
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
        }}
      >
        {open ? "Close Chat" : "Live Support"}
      </button>
    </div>
  );
};
