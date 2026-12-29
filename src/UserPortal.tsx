import React, { useMemo, useState } from "react";
import {
  Building2,
  CalendarCheck,
  LogOut,
  MessageSquare,
  PhoneCall,
  UserCircle2,
  X,
} from "lucide-react";
import "./portal.css";

export interface DirectMessage {
  id: string;
  fromEmail: string;
  toEmail: string;
  text: string;
  time: string;
}

interface PortalUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: "seeker" | "agent";
  agencyOrBio: string;
}

interface PortalListing {
  id: string;
  title: string;
  type: string;
  location: string;
  price: string;
  ownerId: string;
  ownerName: string;
  whatsapp: string;
  boostTier: string;
  approved: boolean;
}

interface PortalInspection {
  id: string;
  propertyId: string;
  propertyTitle: string;
  seekerId: string;
  seekerName: string;
  seekerWhatsapp: string;
  agentId: string;
  preferredDate: string;
  preferredTime: string;
  status: string;
}

interface UserPortalProps {
  currentUser: PortalUser;
  users: PortalUser[];
  listings: PortalListing[];
  inspections: PortalInspection[];
  directMessages: DirectMessage[];
  onSendDirectMessage: (toEmail: string, text: string) => void;
  onUpdateWhatsApp: (newNumber: string) => void;
  onSignOut: () => void;
  onClose: () => void;
}

export const UserPortal: React.FC<UserPortalProps> = ({
  currentUser,
  users,
  listings,
  inspections,
  directMessages,
  onSendDirectMessage,
  onUpdateWhatsApp,
  onSignOut,
  onClose,
}) => {
  const [tab, setTab] = useState<"overview" | "messages" | "listings" | "profile">(
    "overview"
  );
  const [whatsappInput, setWhatsappInput] = useState(currentUser.whatsapp || "");
  const [savedNotice, setSavedNotice] = useState("");

  const contacts = useMemo(
    () => users.filter((u) => u.email !== currentUser.email),
    [users, currentUser.email]
  );

  const [selectedContactEmail, setSelectedContactEmail] = useState<string>(
    contacts[0]?.email || ""
  );
  const [draft, setDraft] = useState("");

  const myListings = useMemo(
    () => listings.filter((l) => l.ownerId === currentUser.id),
    [listings, currentUser.id]
  );

  const myInspections = useMemo(
    () =>
      inspections.filter(
        (i) => i.seekerId === currentUser.id || i.agentId === currentUser.id
      ),
    [inspections, currentUser.id]
  );

  const activeThread = useMemo(
    () =>
      directMessages.filter(
        (m) =>
          (m.fromEmail === currentUser.email && m.toEmail === selectedContactEmail) ||
          (m.fromEmail === selectedContactEmail && m.toEmail === currentUser.email)
      ),
    [directMessages, currentUser.email, selectedContactEmail]
  );

  const initials = currentUser.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateWhatsApp(whatsappInput.trim());
    setSavedNotice("WhatsApp number updated.");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedContactEmail) return;
    onSendDirectMessage(selectedContactEmail, draft.trim());
    setDraft("");
  };

  return (
    <div className="hn-portal-backdrop" onClick={onClose}>
      <div className="hn-portal-shell" onClick={(e) => e.stopPropagation()}>
        <header className="hn-portal-header">
          <div className="hn-portal-identity">
            <div className="hn-portal-avatar">{initials || "HN"}</div>
            <div>
              <h2 className="hn-portal-title">{currentUser.name}</h2>
              <div className="hn-portal-sub">
                <span className="hn-role-pill">{currentUser.role}</span>
                <span>{currentUser.email}</span>
                {currentUser.whatsapp && <span>WA: {currentUser.whatsapp}</span>}
              </div>
            </div>
          </div>

          <div className="hn-portal-actions">
            <button
              type="button"
              className="hn-portal-btn hn-portal-btn-danger"
              onClick={onSignOut}
            >
              <LogOut size={15} /> Sign Out
            </button>
            <button
              type="button"
              className="hn-portal-btn hn-portal-btn-ghost"
              onClick={onClose}
            >
              <X size={16} /> Close
            </button>
          </div>
        </header>

        <div className="hn-portal-tabs">
          <button
            type="button"
            className={`hn-portal-tab ${tab === "overview" ? "active" : ""}`}
            onClick={() => setTab("overview")}
          >
            <CalendarCheck size={16} /> Overview
          </button>
          <button
            type="button"
            className={`hn-portal-tab ${tab === "messages" ? "active" : ""}`}
            onClick={() => setTab("messages")}
          >
            <MessageSquare size={16} /> Direct Messages ({directMessages.length})
          </button>
          <button
            type="button"
            className={`hn-portal-tab ${tab === "listings" ? "active" : ""}`}
            onClick={() => setTab("listings")}
          >
            <Building2 size={16} /> My Listings ({myListings.length})
          </button>
          <button
            type="button"
            className={`hn-portal-tab ${tab === "profile" ? "active" : ""}`}
            onClick={() => setTab("profile")}
          >
            <UserCircle2 size={16} /> Profile &amp; WhatsApp
          </button>
        </div>

        <div className="hn-portal-body">
          {tab === "overview" && (
            <>
              <div className="hn-portal-stats">
                <div className="hn-portal-stat">
                  <span>My Listings</span>
                  <strong>{myListings.length}</strong>
                </div>
                <div className="hn-portal-stat">
                  <span>Inspections</span>
                  <strong>{myInspections.length}</strong>
                </div>
                <div className="hn-portal-stat">
                  <span>Direct Chats</span>
                  <strong>{directMessages.length}</strong>
                </div>
              </div>

              <div className="hn-portal-card">
                <h3 style={{ marginTop: 0 }}>Recent Inspection Bookings</h3>
                {myInspections.length === 0 ? (
                  <p style={{ color: "#5d7369" }}>No inspection bookings yet.</p>
                ) : (
                  myInspections.map((ins) => (
                    <div
                      key={ins.id}
                      style={{
                        padding: "10px 0",
                        borderBottom: "1px solid #eef3f0",
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div>
                        <strong>{ins.propertyTitle}</strong>
                        <div style={{ fontSize: 13, color: "#5d7369" }}>
                          {ins.preferredDate} at {ins.preferredTime} — {ins.seekerName}
                        </div>
                      </div>
                      <span className="hn-role-pill">{ins.status}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {tab === "messages" && (
            <div className="hn-chat-layout">
              <div className="hn-chat-contacts">
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#5d7369",
                    padding: "6px 10px",
                  }}
                >
                  CONTACTS ({contacts.length})
                </div>
                {contacts.length === 0 ? (
                  <p style={{ padding: 12, fontSize: 13, color: "#5d7369" }}>
                    No other registered users yet.
                  </p>
                ) : (
                  contacts.map((c) => (
                    <button
                      key={c.email}
                      type="button"
                      className={`hn-chat-contact ${
                        selectedContactEmail === c.email ? "active" : ""
                      }`}
                      onClick={() => setSelectedContactEmail(c.email)}
                    >
                      <strong>{c.name}</strong>
                      <span style={{ fontSize: 12, color: "#5d7369" }}>
                        {c.role} · {c.email}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="hn-chat-thread-panel">
                <div
                  style={{
                    padding: "12px 18px",
                    borderBottom: "1px solid #e2ebe5",
                    fontWeight: 700,
                  }}
                >
                  {selectedContactEmail || "Select a contact to message"}
                </div>

                <div className="hn-chat-messages">
                  {activeThread.length === 0 ? (
                    <p style={{ color: "#5d7369", fontSize: 14 }}>
                      Start a direct conversation with this user.
                    </p>
                  ) : (
                    activeThread.map((m) => (
                      <div
                        key={m.id}
                        className={`hn-chat-bubble ${
                          m.fromEmail === currentUser.email ? "mine" : "theirs"
                        }`}
                      >
                        <div>{m.text}</div>
                        <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>
                          {m.time}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form className="hn-chat-form" onSubmit={handleSend}>
                  <input
                    type="text"
                    placeholder="Write a direct message..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={!selectedContactEmail}
                  />
                  <button
                    type="submit"
                    className="hn-portal-btn hn-portal-btn-primary"
                    disabled={!selectedContactEmail}
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === "listings" && (
            <div>
              {myListings.length === 0 ? (
                <div className="hn-portal-card">
                  <p style={{ margin: 0, color: "#5d7369" }}>
                    You haven&apos;t posted any listings yet.
                  </p>
                </div>
              ) : (
                myListings.map((l) => (
                  <div key={l.id} className="hn-portal-card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <strong>{l.title}</strong>
                        <div style={{ fontSize: 13, color: "#5d7369" }}>
                          {l.location} · {l.type} · {l.price}
                        </div>
                      </div>
                      <span className="hn-role-pill">
                        {l.approved ? "Approved" : "Pending"}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "profile" && (
            <div className="hn-portal-card">
              <h3 style={{ marginTop: 0 }}>Profile &amp; WhatsApp Settings</h3>
              <p style={{ fontSize: 14, color: "#4b6358" }}>
                <strong>Bio / Agency:</strong> {currentUser.agencyOrBio || "—"}
              </p>
              <form
                onSubmit={handleSavePhone}
                style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}
              >
                <input
                  type="text"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="2348012345678"
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1px solid #cddbd3",
                    minWidth: 240,
                  }}
                />
                <button
                  type="submit"
                  className="hn-portal-btn hn-portal-btn-gold"
                >
                  <PhoneCall size={15} /> Save WhatsApp Number
                </button>
              </form>
              {savedNotice && (
                <p style={{ color: "#0d3b2e", fontWeight: 600, marginTop: 10 }}>
                  {savedNotice}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
