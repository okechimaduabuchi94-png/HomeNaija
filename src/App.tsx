import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import { AdminDashboard, type AppLogEntry, type SupportMessage } from "./AdminDashboard";
import { LiveChatWidget } from "./LiveChatWidget";
import {
  UserPortal,
  type DirectMessage as PortalDirectMessage,
  type NewPortalListing,
} from "./UserPortal";

type AccountRole = "seeker" | "agent";
type ActiveView = "marketplace" | "seeker-dash" | "agent-dash" | "admin-dash";
type BoostTier = "None" | "Spotlight" | "Featured" | "VIP";

interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  whatsapp: string;
  role: AccountRole;
  agencyOrBio: string;
}

interface PropertyListing {
  id: string;
  title: string;
  type: "For Rent" | "For Sale" | "Shortlet" | "Land" | "Commercial";
  location: string;
  price: string;
  ownerId: string;
  ownerName: string;
  whatsapp: string;
  boostTier: BoostTier;
  boostExpiresAt: number;
  approved: boolean;
  createdAt: number;
  images?: string[];
  videoUrl?: string;
  paymentRef?: string;
}

interface InspectionBooking {
  id: string;
  propertyId: string;
  propertyTitle: string;
  seekerId: string;
  seekerName: string;
  seekerWhatsapp: string;
  agentId: string;
  preferredDate: string;
  preferredTime: string;
  status: "Pending" | "Confirmed" | "Declined";
  createdAt: number;
}

interface DirectMessage {
  id: string;
  propertyId: string;
  propertyTitle: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  body: string;
  createdAt: number;
}

interface BoostPlan {
  tier: Exclude<BoostTier, "None">;
  label: string;
  priceNgn: string;
  amountNgn: number;
  durationDays: number;
  perk: string;
}

const BOOST_PLANS: BoostPlan[] = [
  {
    tier: "Spotlight",
    label: "Spotlight Boost",
    priceNgn: "₦5,000",
    amountNgn: 5000,
    durationDays: 7,
    perk: "Pinned above standard listings for 7 days",
  },
  {
    tier: "Featured",
    label: "Featured Boost",
    priceNgn: "₦12,000",
    amountNgn: 12000,
    durationDays: 14,
    perk: "Priority badge + 14-day top placement",
  },
  {
    tier: "VIP",
    label: "VIP Homepage Boost",
    priceNgn: "₦25,000",
    amountNgn: 25000,
    durationDays: 30,
    perk: "Maximum visibility + 30-day VIP tag",
  },
];

const BOOST_RANK: Record<BoostTier, number> = {
  VIP: 3,
  Featured: 2,
  Spotlight: 1,
  None: 0,
};

const SAMPLE_LISTINGS: PropertyListing[] = [
  {
    id: "sample_ph_1",
    title: "Luxury 4-Bedroom Detached Duplex + BQ",
    type: "For Rent",
    location: "GRA Phase 2, Port Harcourt, Rivers State",
    price: "₦4,500,000 / yr",
    ownerId: "demo_agent_1",
    ownerName: "Sunny Realtor",
    whatsapp: "2348012345678",
    boostTier: "VIP",
    boostExpiresAt: Date.now() + 30 * 86400000,
    approved: true,
    createdAt: Date.now() - 100000,
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    ],
    paymentRef: "HN-VIP-DEMO-001",
  },
  {
    id: "sample_lekki_2",
    title: "Modern 3-Bedroom Smart Apartment",
    type: "For Sale",
    location: "Lekki Phase 1, Lagos",
    price: "₦125,000,000",
    ownerId: "demo_agent_2",
    ownerName: "Prime Crest Homes",
    whatsapp: "2348098765432",
    boostTier: "Featured",
    boostExpiresAt: Date.now() + 14 * 86400000,
    approved: true,
    createdAt: Date.now() - 200000,
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    ],
    paymentRef: "HN-FEAT-DEMO-002",
  },
  {
    id: "sample_abuja_3",
    title: "Executive Furnished Shortlet Suite",
    type: "Shortlet",
    location: "Maitama, Abuja",
    price: "₦140,000 / night",
    ownerId: "demo_agent_3",
    ownerName: "Capital Stay Realty",
    whatsapp: "2348055511122",
    boostTier: "Spotlight",
    boostExpiresAt: Date.now() + 7 * 86400000,
    approved: true,
    createdAt: Date.now() - 300000,
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    ],
    paymentRef: "HN-SPOT-DEMO-003",
  },
];

const STORAGE_KEYS = {
  users: "hn_users_v2",
  session: "hn_session_v2",
  listings: "hn_listings_v2",
  saved: "hn_saved_v2",
  inspections: "hn_inspections_v2",
  messages: "hn_messages_v2",
  adminPin: "hn_admin_pin_v2",
};

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<ActiveView>("marketplace");
  const [revenueOpen, setRevenueOpen] = useState(false);

  const [appLogs, setAppLogs] = useState<AppLogEntry[]>([
    {
      id: "boot-1",
      time: new Date().toLocaleTimeString(),
      level: "info",
      action: "APP_INIT",
      details: "Home Naija application loaded.",
    },
  ]);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);
  const [portalOpen, setPortalOpen] = useState(false);
  const [directMessages, setDirectMessages] = useState<PortalDirectMessage[]>(
    () => {
      try {
        return JSON.parse(localStorage.getItem("hn_direct_chats_v1") || "[]");
      } catch {
        return [];
      }
    }
  );

  const addLog = (
    action: string,
    details: string,
    level: "info" | "warn" | "error" = "info"
  ) => {
    setAppLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toLocaleTimeString(),
        level,
        action,
        details,
      },
      ...prev,
    ]);
  };

  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || "[]");
    } catch {
      return [];
    }
  });
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || "null");
    } catch {
      return null;
    }
  });
  const [listings, setListings] = useState<PropertyListing[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.listings) || "[]");
      return Array.isArray(saved) && saved.length > 0 ? saved : SAMPLE_LISTINGS;
    } catch {
      return SAMPLE_LISTINGS;
    }
  });
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.saved) || "[]");
    } catch {
      return [];
    }
  });
  const [inspections, setInspections] = useState<InspectionBooking[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.inspections) || "[]");
    } catch {
      return [];
    }
  });
  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.messages) || "[]");
    } catch {
      return [];
    }
  });

  // Auth state (Login / Create Account)
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [regRole, setRegRole] = useState<AccountRole>("seeker");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [regBio, setRegBio] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");

  // New listing form
  const [title, setTitle] = useState("");
  const [type, setType] = useState<PropertyListing["type"]>("For Rent");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [listingWhatsapp, setListingWhatsapp] = useState("");
  const [selectedBoost, setSelectedBoost] = useState<BoostTier>("None");

  // Direct message, inspection & shareable detail modal state
  const [activeBookingProp, setActiveBookingProp] =
    useState<PropertyListing | null>(null);
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("10:00");

  const [activeChatProp, setActiveChatProp] =
    useState<PropertyListing | null>(null);
  const [chatText, setChatText] = useState("");

  const [activeDetailProp, setActiveDetailProp] =
    useState<PropertyListing | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Filters & Admin
  const [search, setSearch] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [adminPin] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.adminPin) || "Maduabuchi2000?"
  );
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(currentUser));
    setEditWhatsapp(currentUser?.whatsapp || "");
  }, [currentUser]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
  }, [listings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
  }, [savedIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.inspections, JSON.stringify(inspections));
  }, [inspections]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get("property");
    if (!sharedId) return;
    const found = listings.find((l) => l.id === sharedId);
    if (found) {
      setActiveDetailProp(found);
      setActivePhotoIndex(0);
    }
  }, [listings]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3500);
  }

  function openPropertyDetail(item: PropertyListing) {
    setActiveDetailProp(item);
    setActivePhotoIndex(0);
    const url = new URL(window.location.href);
    url.searchParams.set("property", item.id);
    window.history.replaceState({}, "", url.toString());
  }

  function closePropertyDetail() {
    setActiveDetailProp(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("property");
    window.history.replaceState({}, "", url.toString());
  }

  function handleCopyShareLink(item: PropertyListing) {
    const shareUrl = `${window.location.origin}${window.location.pathname}?property=${item.id}`;
    navigator.clipboard
      ?.writeText(shareUrl)
      .then(() => notify("Share link copied! Paste it on WhatsApp or social media."))
      .catch(() => notify(`Share link: ${shareUrl}`));
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    const emailClean = regEmail.trim().toLowerCase();
    if (!emailClean || !regPassword.trim()) {
      notify("Enter your email and password.");
      return;
    }

    const existing = users.find((u) => u.email.toLowerCase() === emailClean);

    if (authMode === "login") {
      if (!existing) {
        notify("No account found with that email. Switch to Create Account.");
        return;
      }
      if (existing.password && existing.password !== regPassword) {
        notify("Incorrect password.");
        return;
      }
      setCurrentUser(existing);
      setRegPassword("");
      setPortalOpen(true);
      addLog("USER_LOGGED_IN", `${existing.name} (${existing.role}) logged in.`);
      notify(`Welcome back, ${existing.name}!`);
      return;
    }

    if (!regName.trim()) {
      notify("Enter your full name or agency name.");
      return;
    }
    if (existing) {
      notify("An account with this email already exists. Switch to Log In.");
      return;
    }

    const cleanPhone = regWhatsapp.replace(/\D/g, "");
    const account: UserAccount = {
      id: `usr_${Date.now()}`,
      name: regName.trim(),
      email: emailClean,
      password: regPassword,
      whatsapp: cleanPhone,
      role: regRole,
      agencyOrBio: regBio.trim(),
    };

    setUsers((prev) => [account, ...prev]);
    setCurrentUser(account);
    setRegName("");
    setRegEmail("");
    setRegPassword("");
    setRegWhatsapp("");
    setRegBio("");
    setPortalOpen(true);
    addLog("USER_REGISTERED", `${account.name} (${account.role}) registered.`);
    notify(`Account created for ${account.name}!`);
  }

  function handleUpdateWhatsapp(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    const clean = editWhatsapp.replace(/\D/g, "");
    if (!clean) {
      notify("Enter a valid WhatsApp number with country code (e.g. 23480...).");
      return;
    }
    const updatedUser = { ...currentUser, whatsapp: clean };
    setCurrentUser(updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    );
    setListings((prev) =>
      prev.map((l) =>
        l.ownerId === updatedUser.id ? { ...l, whatsapp: clean } : l
      )
    );
    notify("WhatsApp number updated on your profile and listings.");
  }

  function computeBoostExpiry(tier: BoostTier) {
    const plan = BOOST_PLANS.find((p) => p.tier === tier);
    return plan ? Date.now() + plan.durationDays * 86400000 : 0;
  }

  function handleCreateListing(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || currentUser.role !== "agent") {
      notify("Register as an Agent first.");
      return;
    }
    if (!title.trim() || !location.trim() || !price.trim()) {
      notify("Complete title, location, and price.");
      return;
    }
    const newItem: PropertyListing = {
      id: `prop_${Date.now()}`,
      title: title.trim(),
      type,
      location: location.trim(),
      price: price.trim(),
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      whatsapp: (listingWhatsapp || currentUser.whatsapp).replace(/\D/g, ""),
      boostTier: selectedBoost,
      boostExpiresAt: computeBoostExpiry(selectedBoost),
      approved: false,
      createdAt: Date.now(),
      images: [],
    };
    setListings((prev) => [newItem, ...prev]);
    setTitle("");
    setLocation("");
    setPrice("");
    setListingWhatsapp("");
    setSelectedBoost("None");
    addLog("LISTING_CREATED", `${currentUser.name} submitted "${newItem.title}".`);
    notify("Listing submitted! Approve it in Admin Dashboard to go live.");
  }

  function handleBookInspection(e: React.FormEvent) {
    e.preventDefault();
    if (!activeBookingProp) return;
    if (!currentUser) {
      notify("Please log in or register as a House Seeker first.");
      setActiveBookingProp(null);
      setView("seeker-dash");
      return;
    }
    if (!bookDate) {
      notify("Pick a preferred inspection date.");
      return;
    }
    const booking: InspectionBooking = {
      id: `insp_${Date.now()}`,
      propertyId: activeBookingProp.id,
      propertyTitle: activeBookingProp.title,
      seekerId: currentUser.id,
      seekerName: currentUser.name,
      seekerWhatsapp: currentUser.whatsapp,
      agentId: activeBookingProp.ownerId,
      preferredDate: bookDate,
      preferredTime: bookTime,
      status: "Pending",
      createdAt: Date.now(),
    };
    setInspections((prev) => [booking, ...prev]);
    setActiveBookingProp(null);
    setBookDate("");
    addLog("INSPECTION_BOOKED", `${currentUser.name} booked "${activeBookingProp.title}".`);
    notify("Inspection booking sent directly to the agent!");
  }

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeChatProp || !chatText.trim()) return;
    if (!currentUser) {
      notify("Log in or register first to send in-app messages.");
      setActiveChatProp(null);
      setView("seeker-dash");
      return;
    }
    const msg: DirectMessage = {
      id: `msg_${Date.now()}`,
      propertyId: activeChatProp.id,
      propertyTitle: activeChatProp.title,
      senderId: currentUser.id,
      senderName: currentUser.name,
      receiverId: activeChatProp.ownerId,
      body: chatText.trim(),
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, msg]);
    setChatText("");
    notify("Message delivered in-app.");
  }

  function getWhatsAppHref(phone: string, text: string) {
    const clean = phone.replace(/\D/g, "");
    return clean
      ? `https://wa.me/${clean}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  const revenueSummary = useMemo(() => {
    const boostedListings = listings.filter((l) => l.boostTier !== "None");
    const totalNgn = boostedListings.reduce((sum, l) => {
      const plan = BOOST_PLANS.find((p) => p.tier === l.boostTier);
      return sum + (plan ? plan.amountNgn : 0);
    }, 0);
    return {
      totalNgn,
      boostedCount: boostedListings.length,
      boostedListings,
    };
  }, [listings]);

  const publicListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return listings
      .filter((item) => item.approved)
      .filter(
        (item) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.ownerName.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const aActive = a.boostExpiresAt > now ? BOOST_RANK[a.boostTier] : 0;
        const bActive = b.boostExpiresAt > now ? BOOST_RANK[b.boostTier] : 0;
        if (bActive !== aActive) return bActive - aActive;
        return b.createdAt - a.createdAt;
      });
  }, [listings, search]);

  const myListings = useMemo(
    () => (currentUser ? listings.filter((l) => l.ownerId === currentUser.id) : []),
    [listings, currentUser]
  );

  const myInspections = useMemo(() => {
    if (!currentUser) return [];
    return currentUser.role === "agent"
      ? inspections.filter((i) => i.agentId === currentUser.id)
      : inspections.filter((i) => i.seekerId === currentUser.id);
  }, [inspections, currentUser]);

  const myMessages = useMemo(() => {
    if (!currentUser) return [];
    return messages.filter(
      (m) => m.senderId === currentUser.id || m.receiverId === currentUser.id
    );
  }, [messages, currentUser]);

  const activeThreadMessages = useMemo(() => {
    if (!activeChatProp) return [];
    return messages.filter((m) => m.propertyId === activeChatProp.id);
  }, [messages, activeChatProp]);

  const savedListings = useMemo(
    () => listings.filter((l) => savedIds.includes(l.id) && l.approved),
    [listings, savedIds]
  );

  const activeEmbedUrl = activeDetailProp?.videoUrl
    ? getYouTubeEmbedUrl(activeDetailProp.videoUrl)
    : null;

  return (
    <>
      <nav className="navbar">
        <a href="#home" className="logo" onClick={() => setView("marketplace")}>
          HOME <span>NAIJA</span>
        </a>
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <button
            className="nav-btn"
            onClick={() => {
              setView("marketplace");
              setPortalOpen(false);
              setMenuOpen(false);
            }}
          >
            Marketplace
          </button>
          <button
            className="nav-btn"
            onClick={() => {
              if (currentUser) {
                setPortalOpen(true);
              } else {
                setRegRole("seeker");
                setView("seeker-dash");
              }
              setMenuOpen(false);
            }}
          >
            Seeker Dashboard
          </button>
          <button
            className="nav-btn"
            onClick={() => {
              if (currentUser) {
                setPortalOpen(true);
              } else {
                setRegRole("agent");
                setView("agent-dash");
              }
              setMenuOpen(false);
            }}
          >
            Agent Dashboard
          </button>
          <button
            className="nav-btn"
            onClick={() => {
              setPortalOpen(false);
              setView("admin-dash");
              setMenuOpen(false);
            }}
          >
            Admin
          </button>
          <button
            type="button"
            className="nav-btn"
            title="App Revenue Account"
            onClick={() => {
              setRevenueOpen(true);
              setMenuOpen(false);
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <span aria-hidden="true">🏦</span> Revenue (₦{revenueSummary.totalNgn.toLocaleString()})
          </button>
        </div>
        <button
          className="list-button"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => {
            if (currentUser) {
              setPortalOpen(true);
            } else {
              setRegRole("agent");
              setAuthMode("login");
              setView("agent-dash");
            }
          }}
        >
          {currentUser ? `${currentUser.name} (${currentUser.role})` : "Log In / Register"}
        </button>
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((p) => !p)}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </nav>

      {toast && <div className="hn-toast">{toast}</div>}

      <section id="home" className="hero">
        <div className="hero-content">
          <p className="eyebrow">AGENTS · SEEKERS · PHOTO &amp; VIDEO TOURS</p>
          <h1>
            Find Your Place,
            <span>Build Your Future.</span>
          </h1>
          <p className="hero-description">
            Watch property tour videos, message agents directly inside the app,
            book physical inspections in one click, and boost listings.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              className="primary-button"
              style={{ border: "none", cursor: "pointer" }}
              onClick={() => setView("marketplace")}
            >
              Browse Listings
            </button>
            <button
              className="secondary-hero-btn"
              onClick={() => {
                setRegRole("seeker");
                setAuthMode("register");
                setView("seeker-dash");
              }}
            >
              Register as Seeker
            </button>
            <button
              className="secondary-hero-btn"
              onClick={() => {
                setRegRole("agent");
                setAuthMode("register");
                setView("agent-dash");
              }}
            >
              Register as Agent
            </button>
          </div>
        </div>
      </section>

      <main className="hn-workspace">
        {view === "marketplace" && (
          <section className="properties">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <h2 style={{ margin: 0 }}>Approved &amp; Boosted Properties</h2>
              <button
                type="button"
                className="hn-btn-ghost"
                onClick={() => {
                  setListings(SAMPLE_LISTINGS);
                  localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(SAMPLE_LISTINGS));
                  notify("Loaded sample Nigerian listings.");
                }}
              >
                Restore Sample Properties
              </button>
            </div>
            <div className="hn-toolbar">
              <input
                type="text"
                placeholder="e.g. GRA Phase 2, Lekki, Maitama, duplex, or agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {publicListings.length === 0 ? (
              <p className="hn-muted">
                No approved listings match your search.
              </p>
            ) : (
              <div className="property-grid">
                {publicListings.map((item) => {
                  const isBoosted =
                    item.boostExpiresAt > Date.now() && item.boostTier !== "None";
                  const saved = savedIds.includes(item.id);
                  return (
                    <div key={item.id} className="property-card">
                      <div
                        className="property-image house-one"
                        onClick={() => openPropertyDetail(item)}
                        style={{
                          cursor: "pointer",
                          ...(item.images && item.images.length > 0
                            ? {
                                backgroundImage: `url(${item.images[0]})`,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                              }
                            : {}),
                        }}
                      >
                        <span>
                          {isBoosted ? `${item.boostTier} · ${item.type}` : item.type}
                          {item.videoUrl ? " · Video" : ""}
                        </span>
                      </div>
                      <div className="property-info">
                        <h3
                          style={{ cursor: "pointer" }}
                          onClick={() => openPropertyDetail(item)}
                        >
                          {item.title}
                        </h3>
                        <p>{item.location}</p>
                        <strong>{item.price}</strong>
                        <p className="hn-meta-line">Agent: {item.ownerName}</p>
                        <div className="hn-card-row">
                          <button
                            className="primary-button"
                            style={{ border: "none", cursor: "pointer" }}
                            onClick={() => openPropertyDetail(item)}
                          >
                            View Details
                          </button>
                          <button
                            className="hn-btn-ghost"
                            onClick={() => handleCopyShareLink(item)}
                          >
                            Share
                          </button>
                          <button
                            className="primary-button"
                            style={{ border: "none", cursor: "pointer" }}
                            onClick={() => setActiveBookingProp(item)}
                          >
                            Book Inspection
                          </button>
                          <button
                            className="hn-btn-ghost"
                            onClick={() => setActiveChatProp(item)}
                          >
                            Message
                          </button>
                          <a
                            href={getWhatsAppHref(
                              item.whatsapp,
                              `Hello ${item.ownerName}, I saw "${item.title}" in ${item.location} (${item.price}) on Home Naija.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="hn-btn-ghost"
                          >
                            WhatsApp
                          </a>
                          <button
                            className="hn-btn-ghost"
                            onClick={() =>
                              setSavedIds((prev) =>
                                prev.includes(item.id)
                                  ? prev.filter((x) => x !== item.id)
                                  : [...prev, item.id]
                              )
                            }
                          >
                            {saved ? "Saved" : "Save"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {(view === "seeker-dash" || view === "agent-dash") && (
          <section className="hn-panel-wrap">
            <div className="hn-dash-grid">
              <div className="hn-box">
                <h3>
                  {authMode === "login"
                    ? "Log In to Home Naija"
                    : view === "agent-dash"
                    ? "Create Agent Account"
                    : "Create Seeker Account"}
                </h3>

                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <button
                    type="button"
                    className={authMode === "login" ? "primary-button" : "hn-btn-ghost"}
                    style={{
                      border: authMode === "login" ? "none" : undefined,
                      cursor: "pointer",
                    }}
                    onClick={() => setAuthMode("login")}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    className={authMode === "register" ? "primary-button" : "hn-btn-ghost"}
                    style={{
                      border: authMode === "register" ? "none" : undefined,
                      cursor: "pointer",
                    }}
                    onClick={() => setAuthMode("register")}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleRegister} className="hn-form">
                  {authMode === "register" && (
                    <>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value as AccountRole)}
                      >
                        <option value="seeker">Register as House Seeker</option>
                        <option value="agent">Register as Agent</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Full Name / Agency Name *"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                      />
                    </>
                  )}
                  <input
                    type="email"
                    placeholder="Email Address *"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password *"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  {authMode === "register" && (
                    <>
                      <input
                        type="text"
                        placeholder="WhatsApp Number (e.g. 2348012345678)"
                        value={regWhatsapp}
                        onChange={(e) => setRegWhatsapp(e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder={
                          regRole === "agent"
                            ? "Areas covered (e.g. Port Harcourt, Lagos)"
                            : "Preferred budget & locations"
                        }
                        value={regBio}
                        onChange={(e) => setRegBio(e.target.value)}
                      />
                    </>
                  )}
                  <button
                    type="submit"
                    className="primary-button"
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    {authMode === "login" ? "Log In" : "Create Account"}
                  </button>
                </form>

                {currentUser && (
                  <div
                    style={{
                      marginTop: "20px",
                      borderTop: "1px solid #e3ebe6",
                      paddingTop: "16px",
                    }}
                  >
                    <h4>Update My WhatsApp Number</h4>
                    <form onSubmit={handleUpdateWhatsapp} className="hn-pin-row">
                      <input
                        type="text"
                        placeholder="2348012345678"
                        value={editWhatsapp}
                        onChange={(e) => setEditWhatsapp(e.target.value)}
                      />
                      <button type="submit" className="hn-btn-ghost">
                        Update WhatsApp
                      </button>
                    </form>
                    <div className="hn-session-bar">
                      <span>
                        Active: <strong>{currentUser.name}</strong> ({currentUser.role})
                      </span>
                      <button
                        className="hn-btn-ghost"
                        onClick={() => setCurrentUser(null)}
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {view === "seeker-dash" ? (
                <div className="hn-box">
                  <h3>House Seeker Dashboard</h3>
                  <h4>My Inspection Bookings ({myInspections.length})</h4>
                  <div className="hn-stack">
                    {myInspections.map((b) => (
                      <div key={b.id} className="hn-row-item">
                        <div>
                          <strong>{b.propertyTitle}</strong>
                          <div className="hn-muted">
                            {b.preferredDate} at {b.preferredTime} · {b.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h4 style={{ marginTop: "20px" }}>
                    Direct Messages ({myMessages.length})
                  </h4>
                  <div className="hn-stack">
                    {myMessages.map((m) => (
                      <div key={m.id} className="hn-row-item">
                        <div>
                          <strong>{m.propertyTitle}</strong>
                          <div className="hn-muted">
                            {m.senderName}: {m.body}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h4 style={{ marginTop: "20px" }}>
                    Saved Properties ({savedListings.length})
                  </h4>
                  <div className="hn-stack">
                    {savedListings.map((item) => (
                      <div key={item.id} className="hn-row-item">
                        <div>
                          <strong>{item.title}</strong>
                          <div className="hn-muted">
                            {item.location} · {item.price}
                          </div>
                        </div>
                        <button
                          className="hn-btn-ghost"
                          onClick={() => setActiveChatProp(item)}
                        >
                          Message
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="hn-box">
                  <h3>Agent Dashboard — Listings, Bookings &amp; Messages</h3>
                  <form onSubmit={handleCreateListing} className="hn-form">
                    <input
                      type="text"
                      placeholder="e.g. 3-Bedroom Terrace Duplex in Woji *"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                    <select
                      value={type}
                      onChange={(e) =>
                        setType(e.target.value as PropertyListing["type"])
                      }
                    >
                      <option value="For Rent">For Rent</option>
                      <option value="For Sale">For Sale</option>
                      <option value="Shortlet">Shortlet</option>
                      <option value="Land">Land</option>
                      <option value="Commercial">Commercial</option>
                    </select>
                    <input
                      type="text"
                      placeholder="e.g. Woji, Port Harcourt *"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="e.g. ₦3,200,000 / yr *"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp Number (defaults to your profile)"
                      value={listingWhatsapp}
                      onChange={(e) => setListingWhatsapp(e.target.value)}
                    />
                    <select
                      value={selectedBoost}
                      onChange={(e) => setSelectedBoost(e.target.value as BoostTier)}
                    >
                      <option value="None">Standard (Free)</option>
                      {BOOST_PLANS.map((plan) => (
                        <option key={plan.tier} value={plan.tier}>
                          {plan.label} — {plan.priceNgn} ({plan.durationDays}d)
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="primary-button"
                      style={{ border: "none", cursor: "pointer" }}
                    >
                      Submit Listing
                    </button>
                  </form>

                  <h4 style={{ marginTop: "20px" }}>
                    Inspection Requests ({myInspections.length})
                  </h4>
                  <div className="hn-stack">
                    {myInspections.map((b) => (
                      <div key={b.id} className="hn-row-item">
                        <div>
                          <strong>{b.propertyTitle}</strong>
                          <div className="hn-muted">
                            {b.seekerName} · {b.preferredDate} at {b.preferredTime} ·{" "}
                            {b.status}
                          </div>
                        </div>
                        <div className="hn-card-row">
                          <button
                            className="hn-btn-ghost"
                            onClick={() =>
                              setInspections((prev) =>
                                prev.map((x) =>
                                  x.id === b.id ? { ...x, status: "Confirmed" } : x
                                )
                              )
                            }
                          >
                            Confirm
                          </button>
                          <button
                            className="hn-btn-danger"
                            onClick={() =>
                              setInspections((prev) =>
                                prev.map((x) =>
                                  x.id === b.id ? { ...x, status: "Declined" } : x
                                )
                              )
                            }
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h4 style={{ marginTop: "20px" }}>
                    My Listings ({myListings.length})
                  </h4>
                  <div className="hn-stack">
                    {myListings.map((item) => (
                      <div key={item.id} className="hn-row-item">
                        <div>
                          <strong>{item.title}</strong>
                          <div className="hn-muted">
                            {item.approved ? "Approved" : "Pending Admin"} · Boost:{" "}
                            {item.boostTier}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {view === "admin-dash" && !adminUnlocked && (
          <section className="hn-panel-wrap">
            <div className="hn-box" style={{ maxWidth: "460px", margin: "0 auto" }}>
              <h3>Admin Dashboard Lock</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (adminPinInput.trim() === adminPin) {
                    setAdminUnlocked(true);
                    setAdminPinInput("");
                    addLog("ADMIN_UNLOCKED", "Admin unlocked the console.");
                  } else {
                    notify("Incorrect admin PIN.");
                  }
                }}
                className="hn-form"
              >
                <input
                  type="password"
                  placeholder="Enter Admin PIN"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="primary-button"
                  style={{ border: "none", cursor: "pointer" }}
                >
                  Unlock Admin
                </button>
              </form>
            </div>
          </section>
        )}
      </main>

      {revenueOpen && (
        <div className="hn-modal-backdrop" onClick={() => setRevenueOpen(false)}>
          <div
            className="hn-box"
            style={{ maxWidth: "560px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>🏦 Home Naija Revenue Account</h3>
              <button className="hn-btn-ghost" onClick={() => setRevenueOpen(false)}>
                Close
              </button>
            </div>
            <p className="hn-muted" style={{ marginTop: 6 }}>
              Track boost subscriptions, payment references, and payout readiness.
            </p>
            <div className="hn-portal-stats" style={{ marginTop: 12 }}>
              <div className="hn-portal-stat">
                <span>Total Boost Revenue</span>
                <strong>₦{revenueSummary.totalNgn.toLocaleString()}</strong>
              </div>
              <div className="hn-portal-stat">
                <span>Boosted Listings</span>
                <strong>{revenueSummary.boostedCount}</strong>
              </div>
            </div>
            <div className="hn-stack">
              {revenueSummary.boostedListings.length === 0 ? (
                <p className="hn-muted">No boost payments recorded yet.</p>
              ) : (
                revenueSummary.boostedListings.map((l) => {
                  const plan = BOOST_PLANS.find((p) => p.tier === l.boostTier);
                  return (
                    <div key={l.id} className="hn-row-item">
                      <div>
                        <strong>{l.title}</strong>
                        <div className="hn-muted">
                          {l.boostTier} · {plan?.priceNgn || "₦0"} · Ref:{" "}
                          {l.paymentRef || "Pending"}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {activeDetailProp && (
        <div className="hn-modal-backdrop" onClick={closePropertyDetail}>
          <div
            className="hn-box"
            style={{
              maxWidth: "680px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {activeDetailProp.images && activeDetailProp.images.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <img
                  src={
                    activeDetailProp.images[activePhotoIndex] ||
                    activeDetailProp.images[0]
                  }
                  alt={activeDetailProp.title}
                  style={{
                    width: "100%",
                    height: 280,
                    objectFit: "cover",
                    borderRadius: 12,
                  }}
                />
                {activeDetailProp.images.length > 1 && (
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      marginTop: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    {activeDetailProp.images.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt={`thumb-${idx}`}
                        onClick={() => setActivePhotoIndex(idx)}
                        style={{
                          width: 68,
                          height: 52,
                          objectFit: "cover",
                          borderRadius: 8,
                          cursor: "pointer",
                          border:
                            idx === activePhotoIndex
                              ? "2px solid #0d3b2e"
                              : "1px solid #cddbd3",
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeDetailProp.videoUrl && (
              <div style={{ marginBottom: 14 }}>
                <h4 style={{ margin: "0 0 8px" }}>Property Tour Video</h4>
                {activeEmbedUrl ? (
                  <iframe
                    src={activeEmbedUrl}
                    title={activeDetailProp.title}
                    style={{
                      width: "100%",
                      height: 280,
                      borderRadius: 12,
                      border: "none",
                    }}
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={activeDetailProp.videoUrl}
                    controls
                    style={{
                      width: "100%",
                      maxHeight: 280,
                      borderRadius: 12,
                      background: "#000",
                    }}
                  />
                )}
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <span className="hn-role-pill">{activeDetailProp.type}</span>
                <h2 style={{ margin: "8px 0 4px" }}>{activeDetailProp.title}</h2>
                <p className="hn-muted" style={{ margin: 0 }}>
                  {activeDetailProp.location}
                </p>
              </div>
              <strong style={{ fontSize: 22, color: "#0d3b2e" }}>
                {activeDetailProp.price}
              </strong>
            </div>

            <p style={{ marginTop: 12, fontSize: 14 }}>
              <strong>Listed by:</strong> {activeDetailProp.ownerName} ·{" "}
              <strong>Listing ID:</strong> {activeDetailProp.id}
            </p>

            <div className="hn-card-row" style={{ marginTop: 16 }}>
              <button
                className="primary-button"
                style={{ border: "none", cursor: "pointer" }}
                onClick={() => {
                  const target = activeDetailProp;
                  closePropertyDetail();
                  setActiveBookingProp(target);
                }}
              >
                Book Inspection
              </button>
              <button
                className="hn-btn-ghost"
                onClick={() => {
                  const target = activeDetailProp;
                  closePropertyDetail();
                  setActiveChatProp(target);
                }}
              >
                Message Agent
              </button>
              <a
                href={getWhatsAppHref(
                  activeDetailProp.whatsapp,
                  `Hello ${activeDetailProp.ownerName}, I saw "${activeDetailProp.title}" in ${activeDetailProp.location} (${activeDetailProp.price}) on Home Naija.`
                )}
                target="_blank"
                rel="noreferrer"
                className="hn-btn-ghost"
              >
                WhatsApp
              </a>
              <button
                className="hn-btn-ghost"
                onClick={() => handleCopyShareLink(activeDetailProp)}
              >
                Copy Share Link
              </button>
              <button className="hn-btn-ghost" onClick={closePropertyDetail}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {activeBookingProp && (
        <div
          className="hn-modal-backdrop"
          onClick={() => setActiveBookingProp(null)}
        >
          <div
            className="hn-box"
            style={{ maxWidth: "440px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Book Inspection</h3>
            <p className="hn-muted">
              {activeBookingProp.title} · Agent: {activeBookingProp.ownerName}
            </p>
            <form onSubmit={handleBookInspection} className="hn-form">
              <input
                type="date"
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                required
              />
              <input
                type="time"
                value={bookTime}
                onChange={(e) => setBookTime(e.target.value)}
                required
              />
              <div className="hn-card-row">
                <button
                  type="submit"
                  className="primary-button"
                  style={{ border: "none", cursor: "pointer" }}
                >
                  Send Booking Request
                </button>
                <button
                  type="button"
                  className="hn-btn-ghost"
                  onClick={() => setActiveBookingProp(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeChatProp && (
        <div
          className="hn-modal-backdrop"
          onClick={() => setActiveChatProp(null)}
        >
          <div
            className="hn-box"
            style={{ maxWidth: "480px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Direct Message — {activeChatProp.title}</h3>
            <div
              className="hn-stack"
              style={{ maxHeight: "240px", overflowY: "auto", marginBottom: "12px" }}
            >
              {activeThreadMessages.length === 0 ? (
                <p className="hn-muted">
                  No messages yet. Say hello to {activeChatProp.ownerName}!
                </p>
              ) : (
                activeThreadMessages.map((m) => (
                  <div key={m.id} className="hn-row-item">
                    <div>
                      <strong>{m.senderName}</strong>
                      <div className="hn-muted">{m.body}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendMessage} className="hn-form">
              <input
                type="text"
                placeholder="Write a direct message..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                required
              />
              <div className="hn-card-row">
                <button
                  type="submit"
                  className="primary-button"
                  style={{ border: "none", cursor: "pointer" }}
                >
                  Send
                </button>
                <button
                  type="button"
                  className="hn-btn-ghost"
                  onClick={() => setActiveChatProp(null)}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer>
        <span>© {new Date().getFullYear()} Home Naija</span>
        <span>Agents · Seekers · Direct Messages · Inspections</span>
      </footer>

      {view === "admin-dash" && adminUnlocked && (
        <AdminDashboard
          onClose={() => setView("marketplace")}
          onLock={() => {
            setAdminUnlocked(false);
            setView("marketplace");
            addLog("ADMIN_LOCKED", "Admin locked the dashboard.", "info");
          }}
          users={users}
          listings={listings}
          inspections={inspections}
          messages={messages}
          appLogs={appLogs}
          supportMessages={supportMessages}
          onReplySupport={(text) => {
            setSupportMessages((prev) => [
              ...prev,
              {
                id: `${Date.now()}`,
                sender: "admin",
                text,
                time: new Date().toLocaleTimeString(),
              },
            ]);
            addLog("SUPPORT_REPLY", `Admin replied: ${text}`, "info");
          }}
          onClearLogs={() => setAppLogs([])}
        />
      )}

      {currentUser && portalOpen && (
        <UserPortal
          currentUser={currentUser}
          users={users}
          listings={listings}
          inspections={inspections}
          directMessages={directMessages}
          onSendDirectMessage={(toEmail: string, text: string) => {
            const next: PortalDirectMessage[] = [
              ...directMessages,
              {
                id: `${Date.now()}`,
                fromEmail: currentUser.email,
                toEmail,
                text,
                time: new Date().toLocaleTimeString(),
              },
            ];
            setDirectMessages(next);
            localStorage.setItem("hn_direct_chats_v1", JSON.stringify(next));
          }}
          onUpdateWhatsApp={(newNumber: string) => {
            setCurrentUser({ ...currentUser, whatsapp: newNumber });
          }}
          onCreateListing={(newProp: NewPortalListing) => {
            const newItem: PropertyListing = {
              id: `prop_${Date.now()}`,
              title: newProp.title,
              type: newProp.type,
              location: newProp.location,
              price: newProp.price,
              ownerId: currentUser.id,
              ownerName: currentUser.name,
              whatsapp: newProp.whatsapp,
              boostTier: newProp.boostTier,
              boostExpiresAt: computeBoostExpiry(newProp.boostTier),
              approved: false,
              createdAt: Date.now(),
              images: newProp.images || [],
              videoUrl: newProp.videoUrl,
              paymentRef: newProp.paymentRef,
            };
            setListings((prev) => [newItem, ...prev]);
            const boostNote =
              newProp.boostTier !== "None"
                ? ` | Boost: ${newProp.boostTier} | Ref: ${newProp.paymentRef || "N/A"}`
                : "";
            addLog(
              "PORTAL_LISTING_CREATED",
              `${currentUser.name} posted "${newItem.title}"${boostNote}.`
            );
            notify("Property submitted! Pending Admin approval.");
          }}
          onSignOut={() => {
            setCurrentUser(null);
            setPortalOpen(false);
          }}
          onClose={() => setPortalOpen(false)}
        />
      )}

      <LiveChatWidget
        messages={supportMessages}
        onSendUserMessage={(text, autoReply) => {
          const time = new Date().toLocaleTimeString();
          setSupportMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-u`,
              sender: "user",
              userName: currentUser?.name || "Guest",
              text,
              time,
            },
            {
              id: `${Date.now()}-b`,
              sender: "bot",
              text: autoReply,
              time,
            },
          ]);
          addLog("SUPPORT_MESSAGE", `User asked: ${text}`, "info");
        }}
      />
    </>
  );
}
