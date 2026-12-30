import React, { useEffect, useMemo, useState } from "react";
import {import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarCheck,
  Camera,
  ClipboardList,
  Globe,
  LogOut,
  MessageSquare,
  PhoneCall,
  PlusCircle,
  Search,
  Trash2,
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

export interface SeekerRequest {
  id: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerWhatsapp: string;
  propertyType: "For Rent" | "For Sale" | "Shortlet" | "Land" | "Commercial";
  preferredLocation: string;
  budget: string;
  details: string;
  createdAt: number;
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

export interface PaymentSettings {
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  spotlightPrice: number;
  featuredPrice: number;
  vipPrice: number;
}

export interface ProfileBrandingUpdate {
  whatsapp: string;
  agencyOrBio: string;
  avatarUrl?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
}

interface PortalUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: "seeker" | "agent";
  agencyOrBio: string;
  avatarUrl?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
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
  seekerRequests: SeekerRequest[];
  paymentSettings: PaymentSettings;
  onSendDirectMessage: (toEmail: string, text: string) => void;
  onUpdateProfile: (update: ProfileBrandingUpdate) => void;
  onCreateListing: (listing: NewPortalListing) => void;
  onCreateSeekerRequest: (
    req: Omit<
      SeekerRequest,
      "id" | "seekerId" | "seekerName" | "seekerEmail" | "createdAt"
    >
  ) => void;
  onSignOut: () => void;
  onClose: () => void;
}

function normalizeUrl(url?: string): string {
  const clean = (url || "").trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

export const UserPortal: React.FC<UserPortalProps> = ({
  currentUser,
  users,
  listings,
  inspections,
  directMessages,
  seekerRequests,
  paymentSettings,
  onSendDirectMessage,
  onUpdateProfile,
  onCreateListing,
  onCreateSeekerRequest,
  onSignOut,
  onClose,
}) => {
  const isAgent = currentUser.role === "agent";

  const boostOptions = useMemo(
    () => [
      { tier: "None" as const, label: "Standard (Free)", price: "₦0", note: "Normal marketplace order" },
      {
        tier: "Spotlight" as const,
        label: "Spotlight Boost (7 days)",
        price: `₦${paymentSettings.spotlightPrice.toLocaleString()}`,
        note: "Pinned above standard listings",
      },
      {
        tier: "Featured" as const,
        label: "Featured Boost (14 days)",
        price: `₦${paymentSettings.featuredPrice.toLocaleString()}`,
        note: "Priority badge + top placement",
      },
      {
        tier: "VIP" as const,
        label: "VIP Homepage Boost (30 days)",
        price: `₦${paymentSettings.vipPrice.toLocaleString()}`,
        note: "Maximum visibility + VIP tag",
      },
    ],
    [paymentSettings]
  );

  const [tab, setTab] = useState<
    "overview" | "post" | "requests" | "messages" | "listings" | "profile"
  >("overview");

  const [whatsappInput, setWhatsappInput] = useState(currentUser.whatsapp || "");
  const [bioInput, setBioInput] = useState(currentUser.agencyOrBio || "");
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || "");
  const [facebookInput, setFacebookInput] = useState(currentUser.facebook || "");
  const [instagramInput, setInstagramInput] = useState(currentUser.instagram || "");
  const [websiteInput, setWebsiteInput] = useState(currentUser.website || "");
  const [savedNotice, setSavedNotice] = useState("");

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

  const [reqType, setReqType] = useState<SeekerRequest["propertyType"]>("For Rent");
  const [reqLocation, setReqLocation] = useState("");
  const [reqBudget, setReqBudget] = useState("");
  const [reqDetails, setReqDetails] = useState("");
  const [reqWhatsapp, setReqWhatsapp] = useState(currentUser.whatsapp || "");
  const [reqNotice, setReqNotice] = useState("");

  useEffect(() => {
    setWhatsappInput(currentUser.whatsapp || "");
    setListingWhatsapp(currentUser.whatsapp || "");
    setReqWhatsapp(currentUser.whatsapp || "");
    setBioInput(currentUser.agencyOrBio || "");
    setAvatarUrl(currentUser.avatarUrl || "");
    setFacebookInput(currentUser.facebook || "");
    setInstagramInput(currentUser.instagram || "");
    setWebsiteInput(currentUser.website || "");
  }, [currentUser]);

  useEffect(() => {
    if (!isAgent && (tab === "post" || tab === "listings")) {
      setTab("overview");
    }
  }, [isAgent, tab]);

  const contacts = useMemo(() => {
    const others = users.filter((u) => u.email !== currentUser.email);
    return isAgent ? others : others.filter((u) => u.role === "agent");
  }, [users, currentUser.email, isAgent]);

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
    () => (isAgent ? listings.filter((l) => l.ownerId === currentUser.id) : []),
    [listings, currentUser.id, isAgent]
  );

  const myRequests = useMemo(
    () =>
      isAgent
        ? seekerRequests
        : seekerRequests.filter((r) => r.seekerId === currentUser.id),
    [seekerRequests, currentUser.id, isAgent]
  );

  const myInspections = useMemo(
    () =>
      inspections.filter((i) =>
        isAgent ? i.agentId === currentUser.id : i.seekerId === currentUser.id
      ),
    [inspections, currentUser.id, isAgent]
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

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSavedNotice("Please choose an image smaller than 2MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setSavedNotice("Photo loaded — click Save Profile & Links to apply.");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = whatsappInput.replace(/\D/g, "");
    onUpdateProfile({
      whatsapp: cleaned,
      agencyOrBio: bioInput.trim(),
      avatarUrl: avatarUrl || undefined,
      facebook: facebookInput.trim() || undefined,
      instagram: instagramInput.trim() || undefined,
      website: websiteInput.trim() || undefined,
    });
    setWhatsappInput(cleaned);
    setListingWhatsapp(cleaned);
    setReqWhatsapp(cleaned);
    setSavedNotice("Profile logo, bio, and social links saved!");
    setTimeout(() => setSavedNotice(""), 3000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedContactEmail) return;
    onSendDirectMessage(selectedContactEmail, draft.trim());
    setDraft("");
  };

  const handlePostListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAgent) return;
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

  const handlePostRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqLocation.trim() || !reqBudget.trim() || !reqDetails.trim()) return;

    onCreateSeekerRequest({
      seekerWhatsapp: (reqWhatsapp || currentUser.whatsapp).replace(/\D/g, ""),
      propertyType: reqType,
      preferredLocation: reqLocation.trim(),
      budget: reqBudget.trim(),
      details: reqDetails.trim(),
    });

    setReqLocation("");
    setReqBudget("");
    setReqDetails("");
    setReqNotice("Your request is live! Verified agents can now contact you directly.");
    setTimeout(() => setReqNotice(""), 3500);
  };

  const selectedBoostPlan = boostOptions.find((b) => b.tier === boostTier);
  const fbHref = normalizeUrl(currentUser.facebook);
  const igHref = normalizeUrl(currentUser.instagram);
  const webHref = normalizeUrl(currentUser.website);

  return (
    <div className="hn-portal-backdrop" onClick={onClose}>
      <div className="hn-portal-shell" onClick={(e) => e.stopPropagation()}>
        <header
          className="hn-portal-header"
          style={{
            background: "linear-gradient(135deg, #0d3b2e 0%, #145340 60%, #09271e 100%)",
            borderBottom: "2px solid #d4af37",
          }}
        >
          <div className="hn-portal-identity">
            <div
              className="hn-portal-avatar"
              style={{
                width: 56,
                height: 56,
                overflow: "hidden",
                padding: 0,
                border: "2px solid #d4af37",
                boxShadow: "0 4px 14px rgba(0,0,0,0.28)",
              }}
            >
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                initials || "HN"
              )}
            </div>
            <div>
              <h2 className="hn-portal-title">{currentUser.name}</h2>
              <div className="hn-portal-sub">
                <span className="hn-role-pill">{currentUser.role}</span>
                <span>{currentUser.email}</span>
                {currentUser.whatsapp && <span>WA: {currentUser.whatsapp}</span>}
              </div>
              {(fbHref || igHref || webHref) && (
                <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                  {fbHref && (
                    <a
                      href={fbHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 11,
                        color: "#fef3c7",
                        background: "rgba(255,255,255,0.14)",
                        padding: "3px 9px",
                        borderRadius: 999,
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Facebook ↗
                    </a>
                  )}
                  {igHref && (
                    <a
                      href={igHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 11,
                        color: "#fef3c7",
                        background: "rgba(255,255,255,0.14)",
                        padding: "3px 9px",
                        borderRadius: 999,
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Instagram ↗
                    </a>
                  )}
                  {webHref && (
                    <a
                      href={webHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 11,
                        color: "#fef3c7",
                        background: "rgba(255,255,255,0.14)",
                        padding: "3px 9px",
                        borderRadius: 999,
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Website ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="hn-portal-actions">
            <button
              type="button"
              className="hn-portal-btn hn-portal-btn-gold"
              onClick={() => setTab("profile")}
            >
              <Camera size={15} /> Logo &amp; Socials
            </button>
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
          {isAgent && (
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
            className={`hn-portal-tab ${tab === "requests" ? "active" : ""}`}
            onClick={() => setTab("requests")}
          >
            <ClipboardList size={16} />{" "}
            {isAgent
              ? `Seeker Requests (${seekerRequests.length})`
              : `Post Request (${myRequests.length})`}
          </button>
          <button
            type="button"
            className={`hn-portal-tab ${tab === "messages" ? "active" : ""}`}
            onClick={() => setTab("messages")}
          >
            <MessageSquare size={16} /> {isAgent ? "Direct Messages" : "Message Agents"} (
            {directMessages.length})
          </button>
          {isAgent && (
            <button
              type="button"
              className={`hn-portal-tab ${tab === "listings" ? "active" : ""}`}
              onClick={() => setTab("listings")}
            >
              <Building2 size={16} /> My Listings ({myListings.length})
            </button>
          )}
          <button
            type="button"
            className={`hn-portal-tab ${tab === "profile" ? "active" : ""}`}
            onClick={() => setTab("profile")}
          >
            <UserCircle2 size={16} /> Profile &amp; Branding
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
                {isAgent ? (
                  <div className="hn-portal-stat" style={{ borderTop: "3px solid #0d3b2e" }}>
                    <span>My Listings</span>
                    <strong>{myListings.length}</strong>
                  </div>
                ) : (
                  <div className="hn-portal-stat" style={{ borderTop: "3px solid #0d3b2e" }}>
                    <span>My Requests</span>
                    <strong>{myRequests.length}</strong>
                  </div>
                )}
                <div className="hn-portal-stat" style={{ borderTop: "3px solid #d4af37" }}>
                  <span>{isAgent ? "Inspection Requests" : "My Inspections"}</span>
                  <strong>{myInspections.length}</strong>
                </div>
                <div className="hn-portal-stat" style={{ borderTop: "3px solid #145340" }}>
                  <span>Direct Chats</span>
                  <strong>{directMessages.length}</strong>
                </div>
              </div>

              <div
                className="hn-portal-card"
                style={{
                  background: "linear-gradient(120deg, #f4f8f5 0%, #ffffff 100%)",
                  border: "1px solid #d5e2da",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 14,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: "#0d3b2e",
                      color: "#d4af37",
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "2px solid #d4af37",
                      flexShrink: 0,
                    }}
                  >
                    {currentUser.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      initials || "HN"
                    )}
                  </div>
                  <div>
                    <h3 style={{ margin: "0 0 2px" }}>{currentUser.name}</h3>
                    <div style={{ fontSize: 13, color: "#5d7369" }}>
                      {currentUser.agencyOrBio ||
                        "Add your logo/photo, bio, Facebook, Instagram, and website link to stand out."}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="hn-portal-btn hn-portal-btn-gold"
                    onClick={() => setTab("profile")}
                  >
                    <Camera size={15} /> Customize Profile
                  </button>
                  {!isAgent && (
                    <button
                      type="button"
                      className="hn-portal-btn hn-portal-btn-primary"
                      onClick={onClose}
                    >
                      <Search size={15} /> Browse Marketplace
                    </button>
                  )}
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

          {tab === "requests" && (
            <div style={{ display: "grid", gap: 14 }}>
              {!isAgent && (
                <div className="hn-portal-card">
                  <h3 style={{ marginTop: 0 }}>Post a Request of What You Need</h3>
                  <p style={{ fontSize: 13, color: "#5d7369", marginTop: 0 }}>
                    Tell verified agents your preferred area, budget, and property type so they can reach out to you.
                  </p>
                  <form
                    onSubmit={handlePostRequest}
                    style={{ display: "grid", gap: 12, maxWidth: 640 }}
                  >
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <select
                        value={reqType}
                        onChange={(e) =>
                          setReqType(e.target.value as SeekerRequest["propertyType"])
                        }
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
                        placeholder="Budget (e.g. ₦1,200,000 / yr) *"
                        value={reqBudget}
                        onChange={(e) => setReqBudget(e.target.value)}
                        required
                        style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Preferred Location (e.g. Choba, GRA Phase 2, Lekki) *"
                      value={reqLocation}
                      onChange={(e) => setReqLocation(e.target.value)}
                      required
                      style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp Number (e.g. 2348012345678)"
                      value={reqWhatsapp}
                      onChange={(e) => setReqWhatsapp(e.target.value)}
                      style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                    />
                    <textarea
                      rows={3}
                      placeholder="Describe what you need (e.g. 2 bedroom flat, steady power, gated estate, move-in next month) *"
                      value={reqDetails}
                      onChange={(e) => setReqDetails(e.target.value)}
                      required
                      style={{
                        padding: "11px 14px",
                        borderRadius: 10,
                        border: "1px solid #cddbd3",
                        fontFamily: "inherit",
                      }}
                    />
                    <button
                      type="submit"
                      className="hn-portal-btn hn-portal-btn-primary"
                      style={{ width: "fit-content", padding: "11px 20px" }}
                    >
                      <ClipboardList size={16} /> Submit Request
                    </button>
                    {reqNotice && (
                      <p style={{ margin: 0, color: "#0d3b2e", fontWeight: 600 }}>
                        {reqNotice}
                      </p>
                    )}
                  </form>
                </div>
              )}

              <div className="hn-portal-card">
                <h3 style={{ marginTop: 0 }}>
                  {isAgent ? "Live Seeker Property Requests" : "My Posted Requests"} (
                  {myRequests.length})
                </h3>
                {myRequests.length === 0 ? (
                  <p style={{ margin: 0, color: "#5d7369" }}>
                    {isAgent
                      ? "No seeker requests posted yet."
                      : "You haven't posted any property request yet."}
                  </p>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {myRequests.map((r) => (
                      <div
                        key={r.id}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          border: "1px solid #e2ebe5",
                          background: "#f9fbfa",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <span className="hn-role-pill">{r.propertyType}</span>
                            <strong>{r.preferredLocation}</strong>
                            <span style={{ color: "#0d3b2e", fontWeight: 700 }}>
                              {r.budget}
                            </span>
                          </div>
                          <p style={{ margin: "6px 0 4px", fontSize: 13, color: "#374151" }}>
                            {r.details}
                          </p>
                          <div style={{ fontSize: 12, color: "#5d7369" }}>
                            Requested by {r.seekerName}
                          </div>
                        </div>
                        {isAgent && (
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="hn-portal-btn hn-portal-btn-primary"
                              onClick={() => {
                                setSelectedContactEmail(r.seekerEmail);
                                setTab("messages");
                              }}
                            >
                              Message
                            </button>
                            {r.seekerWhatsapp && (
                              <a
                                href={`https://wa.me/${r.seekerWhatsapp.replace(
                                  /\D/g,
                                  ""
                                )}?text=${encodeURIComponent(
                                  `Hello ${r.seekerName}, I saw your ${r.propertyType} request in ${r.preferredLocation} (${r.budget}) on Home Naija.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="hn-portal-btn hn-portal-btn-gold"
                                style={{ textDecoration: "none" }}
                              >
                                WhatsApp
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "post" && isAgent && (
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
                  placeholder="Full Address / Location (shows live on Google Map) *"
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
                    {boostOptions.map((opt) => (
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
                    <div style={{ marginTop: 6, color: "#1f2937", lineHeight: 1.5 }}>
                      <div><strong>Bank:</strong> {paymentSettings.bankName || "Set in Admin"}</div>
                      <div><strong>Account Name:</strong> {paymentSettings.accountName || "Set in Admin"}</div>
                      <div><strong>Account Number:</strong> {paymentSettings.accountNumber || "Set in Admin"}</div>
                      {paymentSettings.instructions && (
                        <div style={{ marginTop: 4, color: "#4b5563" }}>
                          {paymentSettings.instructions}
                        </div>
                      )}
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
                  {isAgent ? "CONTACTS" : "AGENTS"} ({contacts.length})
                </div>
                {contacts.length === 0 ? (
                  <p style={{ padding: 12, fontSize: 13, color: "#5d7369" }}>
                    {isAgent
                      ? "No other registered users yet."
                      : "No registered agents yet."}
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

          {tab === "listings" && isAgent && (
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
              <h3 style={{ marginTop: 0 }}>Profile Photo / Logo &amp; Connected Links</h3>
              <form onSubmit={handleSaveProfile} style={{ display: "grid", gap: 16, maxWidth: 640 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    flexWrap: "wrap",
                    background: "#f4f8f5",
                    border: "1px solid #d5e2da",
                    borderRadius: 14,
                    padding: 16,
                  }}
                >
                  <div
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: "#0d3b2e",
                      color: "#d4af37",
                      fontSize: 26,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "3px solid #d4af37",
                      flexShrink: 0,
                    }}
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Profile preview"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      initials || "HN"
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 700, color: "#0d3b2e", marginBottom: 6 }}>
                      {isAgent ? "Agency Logo or Profile Photo" : "Profile Photo"}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      style={{ fontSize: 13, marginBottom: 8 }}
                    />
                    {avatarUrl && (
                      <div>
                        <button
                          type="button"
                          className="hn-portal-btn hn-portal-btn-danger"
                          onClick={() => setAvatarUrl("")}
                        >
                          <Trash2 size={14} /> Remove Photo
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, color: "#0d3b2e" }}>
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    placeholder="2348012345678"
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "11px 14px",
                      borderRadius: 10,
                      border: "1px solid #cddbd3",
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, color: "#0d3b2e" }}>
                    {isAgent ? "Agency Bio / Areas Covered" : "Short Bio / Preferred Locations"}
                  </label>
                  <input
                    type="text"
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder={
                      isAgent
                        ? "e.g. Verified real estate agency covering Port Harcourt & Lagos"
                        : "e.g. Looking for a 2-bedroom flat near Choba"
                    }
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "11px 14px",
                      borderRadius: 10,
                      border: "1px solid #cddbd3",
                    }}
                  />
                </div>

                <div
                  style={{
                    background: "#f9fbfa",
                    border: "1px solid #e2ebe5",
                    borderRadius: 14,
                    padding: 16,
                    display: "grid",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#0d3b2e",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Globe size={15} /> Connect Social Media &amp; Website
                  </div>
                  <input
                    type="text"
                    value={facebookInput}
                    onChange={(e) => setFacebookInput(e.target.value)}
                    placeholder="Facebook URL (e.g. https://facebook.com/yourpage)"
                    style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                  />
                  <input
                    type="text"
                    value={instagramInput}
                    onChange={(e) => setInstagramInput(e.target.value)}
                    placeholder="Instagram URL (e.g. https://instagram.com/yourhandle)"
                    style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                  />
                  <input
                    type="text"
                    value={websiteInput}
                    onChange={(e) => setWebsiteInput(e.target.value)}
                    placeholder="Website URL (e.g. https://yourwebsite.com)"
                    style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #cddbd3" }}
                  />
                </div>

                <button
                  type="submit"
                  className="hn-portal-btn hn-portal-btn-gold"
                  style={{ width: "fit-content", padding: "11px 22px" }}
                >
                  <PhoneCall size={15} /> Save Profile &amp; Links
                </button>
              </form>
              {savedNotice && (
                <p style={{ color: "#0d3b2e", fontWeight: 600, marginTop: 12 }}>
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
  Building2,
  CalendarCheck,
  Camera,
  ClipboardList,
  Globe,
  LogOut,
  MessageSquare,
  PhoneCall,
  PlusCircle,
  Search,
  Trash2,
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

export interface SeekerRequest {
  id: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerWhatsapp: string;
  propertyType: "For Rent" | "For Sale" | "Shortlet" | "Land" | "Commercial";
  preferredLocation: string;
  budget: string;
  details: string;
  createdAt: number;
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

export interface PaymentSettings {
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  spotlightPrice: number;
  featuredPrice: number;
  vipPrice: number;
}

export interface ProfileBrandingUpdate {
  whatsapp: string;
  agencyOrBio: string;
  avatarUrl?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
}

interface PortalUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: "seeker" | "agent";
  agencyOrBio: string;
  avatarUrl?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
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
  seekerRequests: SeekerRequest[];
  paymentSettings: PaymentSettings;
  onSendDirectMessage: (toEmail: string, text: string) => void;
  onUpdateProfile: (update: ProfileBrandingUpdate) => void;
  onCreateListing: (listing: NewPortalListing) => void;
  onCreateSeekerRequest: (
    req: Omit<
      SeekerRequest,
      "id" | "seekerId" | "seekerName" | "seekerEmail" | "createdAt"
    >
  ) => void;
  onSignOut: () => void;
  onClose: () => void;
}

function normalizeUrl(url?: string): string {
  const clean = (url || "").trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`; }  export const UserPortal: React.FC<UserPortalProps> = ({ currentUser, users, listings, inspections, directMessages, seekerRequests, paymentSettings, onSendDirectMessage, onUpdateProfile, onCreateListing, onCreateSeekerRequest, onSignOut, onClose, }) => { const isAgent = currentUser.role === "agent";  const boostOptions = useMemo( () => [ { tier: "None" as const, label: "Standard (Free)", price: "₦0", note: "Normal marketplace order" }, { tier: "Spotlight" as const, label: "Spotlight Boost (7 days)", price: `₦${paymentSettings.spotlightPrice.toLocaleString()}`,
        note: "Pinned above standard listings",
      },
      {
        tier: "Featured" as const,
        label: "Featured Boost (14 days)",
        price: `₦${paymentSettings.featuredPrice.toLocaleString()}`, note: "Priority badge + top placement", }, { tier: "VIP" as const, label: "VIP Homepage Boost (30 days)", price: `₦${paymentSettings.vipPrice.toLocaleString()}`,
        note: "Maximum visibility + VIP tag",
      },
    ],
    [paymentSettings]
  );

  const [tab, setTab] = useState<
    "overview" | "post" | "requests" | "messages" | "listings" | "profile"
  >("overview");

  const [whatsappInput, setWhatsappInput] = useState(currentUser.whatsapp || "");
  const [bioInput, setBioInput] = useState(currentUser.agencyOrBio || "");
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || "");
  const [facebookInput, setFacebookInput] = useState(currentUser.facebook || "");
  const [instagramInput, setInstagramInput] = useState(currentUser.instagram || "");
  const [websiteInput, setWebsiteInput] = useState(currentUser.website || "");
  const [savedNotice, setSavedNotice] = useState("");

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

  const [reqType, setReqType] = useState<SeekerRequest["propertyType"]>("For Rent");
  const [reqLocation, setReqLocation] = useState("");
  const [reqBudget, setReqBudget] = useState("");
  const [reqDetails, setReqDetails] = useState("");
  const [reqWhatsapp, setReqWhatsapp] = useState(currentUser.whatsapp || "");
  const [reqNotice, setReqNotice] = useState("");

  useEffect(() => {
    setWhatsappInput(currentUser.whatsapp || "");
    setListingWhatsapp(currentUser.whatsapp || "");
    setReqWhatsapp(currentUser.whatsapp || "");
    setBioInput(currentUser.agencyOrBio || "");
    setAvatarUrl(currentUser.avatarUrl || "");
    setFacebookInput(currentUser.facebook || "");
    setInstagramInput(currentUser.instagram || "");
    setWebsiteInput(currentUser.website || "");
  }, [currentUser]);

  useEffect(() => {
    if (!isAgent && (tab === "post" || tab === "listings")) {
      setTab("overview");
    }
  }, [isAgent, tab]);

  const contacts = useMemo(() => {
    const others = users.filter((u) => u.email !== currentUser.email);
    return isAgent ? others : others.filter((u) => u.role === "agent");
  }, [users, currentUser.email, isAgent]);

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
    () => (isAgent ? listings.filter((l) => l.ownerId === currentUser.id) : []),
    [listings, currentUser.id, isAgent]
  );

  const myRequests = useMemo(
    () =>
      isAgent
        ? seekerRequests
        : seekerRequests.filter((r) => r.seekerId === currentUser.id),
    [seekerRequests, currentUser.id, isAgent]
  );

  const myInspections = useMemo(
    () =>
      inspections.filter((i) =>
        isAgent ? i.agentId === currentUser.id : i.seekerId === currentUser.id
      ),
    [inspections, currentUser.id, isAgent]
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

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSavedNotice("Please choose an image smaller than 2MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setSavedNotice("Photo loaded — click Save Profile & Links to apply.");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = whatsappInput.replace(/\D/g, "");
    onUpdateProfile({
      whatsapp: cleaned,
      agencyOrBio: bioInput.trim(),
      avatarUrl: avatarUrl || undefined,
      facebook: facebookInput.trim() || undefined,
      instagram: instagramInput.trim() || undefined,
      website: websiteInput.trim() || undefined,
    });
    setWhatsappInput(cleaned);
    setListingWhatsapp(cleaned);
    setReqWhatsapp(cleaned);
    setSavedNotice("Profile logo, bio, and social links saved!");
    setTimeout(() => setSavedNotice(""), 3000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedContactEmail) return;
    onSendDirectMessage(selectedContactEmail, draft.trim());
    setDraft("");
  };

  const handlePostListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAgent) return;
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

  const handlePostRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqLocation.trim() || !reqBudget.trim() || !reqDetails.trim()) return;

    onCreateSeekerRequest({
      seekerWhatsapp: (reqWhatsapp || currentUser.whatsapp).replace(/\D/g, ""),
      propertyType: reqType,
      preferredLocation: reqLocation.trim(),
      budget: reqBudget.trim(),
      details: reqDetails.trim(),
    });

    setReqLocation("");
    setReqBudget("");
    setReqDetails("");
    setReqNotice("Your request is live! Verified agents can now contact you directly.");
    setTimeout(() => setReqNotice(""), 3500);
  };

  const selectedBoostPlan = boostOptions.find((b) => b.tier === boostTier);
  const fbHref = normalizeUrl(currentUser.facebook);
  const igHref = normalizeUrl(currentUser.instagram);
  const webHref = normalizeUrl(currentUser.website);

  return (
    <div className="hn-portal-backdrop" onClick={onClose}>
      <div className="hn-portal-shell" onClick={(e) => e.stopPropagation()}>
        <header
          className="hn-portal-header"
          style={{
            background: "linear-gradient(135deg, #0d3b2e 0%, #145340 60%, #09271e 100%)",
            borderBottom: "2px solid #d4af37",
          }}
        >
          <div className="hn-portal-identity">
            <div
              className="hn-portal-avatar"
              style={{
                width: 56,
                height: 56,
                overflow: "hidden",
                padding: 0,
                border: "2px solid #d4af37",
                boxShadow: "0 4px 14px rgba(0,0,0,0.28)",
              }}
            >
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                initials || "HN"
              )}
            </div>
            <div>
              <h2 className="hn-portal-title">{currentUser.name}</h2>
              <div className="hn-portal-sub">
                <span className="hn-role-pill">{currentUser.role}</span>
                <span>{currentUser.email}</span>
                {currentUser.whatsapp && <span>WA: {currentUser.whatsapp}</span>}
              </div>
              {(fbHref || igHref || webHref) && (
                <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                  {fbHref && (
                    <a
                      href={fbHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 11,
                        color: "#fef3c7",
                        background: "rgba(255,255,255,0.14)",
                        padding: "3px 9px",
                        borderRadius: 999,
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Facebook ↗
                    </a>
                  )}
                  {igHref && (
                    <a
                      href={igHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 11,
                        color: "#fef3c7",
                        background: "rgba(255,255,255,0.14)",
                        padding: "3px 9px",
                        borderRadius: 999,
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Instagram ↗
                    </a>
                  )}
                  {webHref && (
                    <a
                      href={webHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 11,
                        color: "#fef3c7",
                        background: "rgba(255,255,255,0.14)",
                        padding: "3px 9px",
                        borderRadius: 999,
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Website ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="hn-portal-actions">
            <button
              type="button"
              className="hn-portal-btn hn-portal-btn-gold"
              onClick={() => setTab("profile")}
            >
              <Camera size={15} /> Logo &amp; Socials
            </button>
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
            className={`hn-portal-tab ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")} > <CalendarCheck size={16} /> Overview </button> {isAgent && ( <button type="button" className={`hn-portal-tab ${tab === "post" ? "active" : ""
