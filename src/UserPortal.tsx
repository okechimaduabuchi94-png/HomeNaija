import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarCheck,
  LogOut,
  MessageSquare,
  PhoneCall,
  PlusCircle,
  UserCircle2,
  Video,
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

export interface NewPortalListing {
  title: string;
  type: "For Rent" | "For Sale" | "Shortlet" | "Land" | "Commercial";
  location: string;
  price: string;
  whatsapp: string;
  boostTier: "None" | "Spotlight" | "Featured" | "VIP";
  paymentRef?: string;
  images: string[];
  videoUrl?: string;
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
  images?: string[];
  videoUrl?: string;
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
  onCreateListing: (listing: NewPortalListing) => void;
  onSignOut: () => void;
  onClose: () => void;
}

const BOOST_OPTIONS = [
  { tier: "None" as const, label: "Standard (Free)", price: "₦0", note: "Normal marketplace order" },
  { tier: "Spotlight" as const, label: "Spotlight Boost (7 days)", price: "₦5,000", note: "Pinned above standard listings" },
  { tier: "Featured" as const, label: "Featured Boost (14 days)", price: "₦12,000", note: "Priority badge + top placement" },
  { tier: "VIP" as const, label: "VIP Homepage Boost (30 days)", price: "₦25,000", note: "Maximum visibility + VIP tag" },
];

export const UserPortal: React.FC<UserPortalProps> = ({
  currentUser,
  users,
  listings,
  inspections,
  directMessages,
  onSendDirectMessage,
  onUpdateWhatsApp,
  onCreateListing,
  onSignOut,
  onClose,
}) => {
  const [tab, setTab] = useState<
    "overview" | "post" | "messages" | "listings" | "profile"
  >("overview");
  const [whatsappInput, setWhatsappInput] = useState(currentUser.whatsapp || "");
  const [savedNotice, setSavedNotice] = useState("");

  // Post Property form state
  const [title, setTitle] = useState("");
  const [type, setType] = useState<NewPortalListing["type"]>("For Rent");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [listingWhatsapp, setListingWhatsapp] = useState(currentUser.whatsapp || "");
  const [boostTier, setBoostTier] = useState<NewPortalListing["boostTier"]>("None");
  const [paymentRef, setPaymentRef] = useState("");
  const [postNotice, setPostNotice] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    setWhatsappInput(currentUser.whatsapp || "");
    setListingWhatsapp(currentUser.whatsapp || "");
  }, [currentUser.whatsapp]);

  const contacts = useMemo(
    () => users.filter((u) => u.email !== currentUser.email),
    [users, currentUser.email]
  );

  const [selectedContactEmail, setSelectedContactEmail] = useState<string>(
    contacts[0]?.email || ""
  );

  useEffect(() => {
    if (!contacts.some((c) => c.email === selectedContactEmail)) {
      setSelectedContactEmail(contacts[0]?.email || "");
    }
  }, [contacts, selectedContactEmail]);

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
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 4 - images.length;
    if (remaining <= 0) {
      setPostNotice("Maximum of 4 photos per listing.");
      return;
    }
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImages((prev) => [...prev, reader.result as string].slice(0, 4));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setPostNotice("Video file should be 25MB or smaller (or paste a YouTube/video link).");
      e.target.value = "";
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    setPostNotice("Video preview attached for this session. For permanent links, paste a video URL.");
    e.target.value = "";
  };

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = whatsappInput.replace(/\D/g, "");
    onUpdateWhatsApp(cleaned);
    setWhatsappInput(cleaned);
    setListingWhatsapp(cleaned);
    setSavedNotice("WhatsApp number updated.");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedContactEmail) return;
    onSendDirectMessage(selectedContactEmail, draft.trim());
    setDraft("");
  };

  const handlePostListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !price.trim()) return;
    if (boostTier !== "None" && !paymentRef.trim()) {
      setPostNotice("Please enter your bank transfer reference for the boost plan.");
      return;
    }

    onCreateListing({
      title: title.trim(),
      type,
      location: location.trim(),
      price: price.trim(),
      whatsapp: (listingWhatsapp || currentUser.whatsapp).replace(/\D/g, ""),
      boostTier,
      paymentRef: paymentRef.trim() || undefined,
      images,
      videoUrl: videoUrl.trim() || undefined,
    });

    setTitle("");
    setLocation("");
    setPrice("");
    setBoostTier("None");
    setPaymentRef("");
    setImages([]);
    setVideoUrl("");
    setPostNotice("Property submitted! It is now pending admin approval.");
    setTab("listings");
    setTimeout(() => setPostNotice(""), 3500);
  };

  const selectedBoostPlan = BOOST_OPTIONS.find((b) => b.tier === boostTier);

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
          {currentUser.role === "agent" && (
            <button
              type="button"
              className={`hn-portal-tab ${tab === "post" ? "active" : ""}`}
              onClick={() => setTab("post")}
            >
              <PlusCircle size={16} /> Post Property
            </button>
          )}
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
          {postNotice && tab !== "post" && (
            <div className="hn-portal-card" style={{ color: "#0d3b2e", fontWeight: 600 }}>
              {postNotice}
            </div>
          )}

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

          {tab === "post" && currentUser.role === "agent" && (
            <div className="hn-portal-card">
              <h3 style={{ marginTop: 0 }}>Post a New Property</h3>
              <form
                onSubmit={handlePostListing}
                style={{ display: "grid", gap: 12, maxWidth: 640 }}
              >
                <input
                  type="text"
                  placeholder="e.g. Luxury 4-Bedroom Detached Duplex in GRA Phase 2 *"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as NewPortalListing["type"])}
                    style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                  >
                    <option value="For Rent">For Rent</option>
                    <option value="For Sale">For Sale</option>
                    <option value="Shortlet">Shortlet</option>
                    <option value="Land">Land</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                  <input
                    type="text"
                    placeholder="e.g. ₦4,500,000 / yr *"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                  />
                </div>
                <input
                  type="text"
                  placeholder="e.g. GRA Phase 2, Port Harcourt, Rivers State *"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                />
                <input
                  type="text"
                  placeholder="WhatsApp Number (e.g. 2348012345678)"
                  value={listingWhatsapp}
                  onChange={(e) => setListingWhatsapp(e.target.value)}
                  style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                />

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, color: "#0d3b2e" }}>
                    Property Photos (Up to 4)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "9px 12px",
                      borderRadius: 10,
                      border: "1px dashed #9fb8aa",
                      background: "#f4f8f5",
                    }}
                  />
                  {images.length > 0 && (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                      {images.map((src, idx) => (
                        <div key={idx} style={{ position: "relative", width: 84, height: 64 }}>
                          <img
                            src={src}
                            alt={`preview-${idx}`}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              borderRadius: 8,
                              border: "1px solid #cddbd3",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                            style={{
                              position: "absolute",
                              top: -6,
                              right: -6,
                              width: 20,
                              height: 20,
                              borderRadius: "50%",
                              border: "none",
                              background: "#991b1b",
                              color: "#fff",
                              fontSize: 12,
                              cursor: "pointer",
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    background: "#f4f8f5",
                    border: "1px solid #d5e2da",
                    borderRadius: 12,
                    padding: 12,
                  }}
                >
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#0d3b2e",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Video size={15} /> Property Tour Video (Link or Short Clip)
                  </label>
                  <input
                    type="url"
                    placeholder="Paste YouTube, TikTok, or direct .mp4 video link (optional)"
                    value={videoUrl.startsWith("blob:") ? "" : videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    style={{
                      width: "100%",
                      marginTop: 8,
                      padding: "10px 12px",
                      borderRadius: 9,
                      border: "1px solid #cddbd3",
                      background: "#fff",
                    }}
                  />
                  <div style={{ marginTop: 8 }}>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoFileUpload}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                  {videoUrl && (
                    <div style={{ marginTop: 10 }}>
                      {videoUrl.includes("youtube.com/watch") ||
                      videoUrl.includes("youtu.be/") ? (
                        <div style={{ fontSize: 12, color: "#0d3b2e", fontWeight: 600 }}>
                          Video link attached: {videoUrl}
                        </div>
                      ) : (
                        <video
                          src={videoUrl}
                          controls
                          style={{
                            width: "100%",
                            maxHeight: 200,
                            borderRadius: 10,
                            background: "#000",
                          }}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setVideoUrl("")}
                        className="hn-portal-btn hn-portal-btn-danger"
                        style={{ marginTop: 6 }}
                      >
                        Remove Video
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 700, color: "#0d3b2e" }}>
                    Optional Boost Plan (Get More Inquiries)
                  </label>
                  <select
                    value={boostTier}
                    onChange={(e) => setBoostTier(e.target.value as NewPortalListing["boostTier"])}
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "11px 14px",
                      borderRadius: 10,
                      border: "1px solid #cddbd3",
                    }}
                  >
                    {BOOST_OPTIONS.map((opt) => (
                      <option key={opt.tier} value={opt.tier}>
                        {opt.label} — {opt.price} ({opt.note})
                      </option>
                    ))}
                  </select>
                </div>

                {boostTier !== "None" && (
                  <div
                    style={{
                      background: "#fef9e7",
                      border: "1px solid #f0d77a",
                      borderRadius: 12,
                      padding: 14,
                      fontSize: 13,
                    }}
                  >
                    <strong>Boost Payment: {selectedBoostPlan?.price}</strong>
                    <div style={{ marginTop: 4, color: "#4b5563" }}>
                      Transfer to the Home Naija Admin account, then enter your transfer
                      reference below so Admin can approve your boost:
                    </div>
                    <input
                      type="text"
                      placeholder="Transfer Reference / Sender Name *"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      style={{
                        width: "100%",
                        marginTop: 10,
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: "1px solid #d4af37",
                      }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="hn-portal-btn hn-portal-btn-primary"
                  style={{ width: "fit-content", padding: "11px 20px" }}
                >
                  <PlusCircle size={16} /> Submit Property Listing
                </button>

                {postNotice && (
                  <p style={{ margin: 0, color: "#0d3b2e", fontWeight: 600 }}>
                    {postNotice}
                  </p>
                )}
              </form>
            </div>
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
                        alignItems: "center",
                      }}
                    >
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        {l.images && l.images[0] && (
                          <img
                            src={l.images[0]}
                            alt={l.title}
                            style={{
                              width: 56,
                              height: 44,
                              objectFit: "cover",
                              borderRadius: 8,
                              border: "1px solid #cddbd3",
                            }}
                          />
                        )}
                        <div>
                          <strong>{l.title}</strong>
                          <div style={{ fontSize: 13, color: "#5d7369" }}>
                            {l.location} · {l.type} · {l.price} · Boost: {l.boostTier}
                            {l.videoUrl ? " · Video attached" : ""}
                          </div>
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
