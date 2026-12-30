import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import { AdminDashboard, type AppLogEntry, type SupportMessage } from "./AdminDashboard";
import { LiveChatWidget } from "./LiveChatWidget";
import {
  UserPortal,
  type DirectMessage as PortalDirectMessage,
  type NewPortalListing,
} from "./UserPortal";
import { supabase } from "./supabase";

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
      details: supabase
        ? "Home Naija loaded with Supabase connected."
        : "Home Naija loaded in local mode.",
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

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    async function loadFromSupabase() {
      if (!supabase) return;
      try {
        const [uRes, lRes, iRes, mRes] = await Promise.all([
          supabase.from("hn_users").select("*"),
          supabase.from("hn_listings").select("*").order("created_at", { ascending: false }),
          supabase.from("hn_inspections").select("*").order("created_at", { ascending: false }),
          supabase.from("hn_messages").select("*").order("created_at", { ascending: true }),
        ]);

        if (!active) return;

        if (uRes.data && uRes.data.length > 0) {
          setUsers(
            uRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              name: String(r.name),
              email: String(r.email),
              whatsapp: String(r.whatsapp || ""),
              role: r.role === "agent" ? "agent" : "seeker",
              agencyOrBio: String(r.agency_or_bio || ""),
            }))
          );
        }

        if (lRes.data && lRes.data.length > 0) {
          setListings(
            lRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              title: String(r.title),
              type: (r.type as PropertyListing["type"]) || "For Rent",
              location: String(r.location),
              price: String(r.price),
              ownerId: String(r.owner_id),
              ownerName: String(r.owner_name),
              whatsapp: String(r.whatsapp || ""),
              boostTier: (r.boost_tier as BoostTier) || "None",
              boostExpiresAt: Number(r.boost_expires_at || 0),
              approved: Boolean(r.approved),
              createdAt: Number(r.created_at || Date.now()),
              images: Array.isArray(r.images) ? (r.images as string[]) : [],
              videoUrl: r.video_url ? String(r.video_url) : undefined,
              paymentRef: r.payment_ref ? String(r.payment_ref) : undefined,
            }))
          );
        }

        if (iRes.data && iRes.data.length > 0) {
          setInspections(
            iRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              propertyId: String(r.property_id),
              propertyTitle: String(r.property_title),
              seekerId: String(r.seeker_id),
              seekerName: String(r.seeker_name),
              seekerWhatsapp: String(r.seeker_whatsapp || ""),
              agentId: String(r.agent_id),
              preferredDate: String(r.preferred_date),
              preferredTime: String(r.preferred_time),
              status: (r.status as InspectionBooking["status"]) || "Pending",
              createdAt: Number(r.created_at || Date.now()),
            }))
          );
        }

        if (mRes.data && mRes.data.length > 0) {
          setMessages(
            mRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              propertyId: String(r.property_id),
              propertyTitle: String(r.property_title),
              senderId: String(r.sender_id),
              senderName: String(r.sender_name),
              receiverId: String(r.receiver_id),
              body: String(r.body),
              createdAt: Number(r.created_at || Date.now()),
            }))
          );
        }
        addLog("SUPABASE_SYNC", "Synced data from Supabase.");
      } catch {
        addLog("SUPABASE_WARN", "Could not sync from Supabase; using local cache.", "warn");
      }
    }

    loadFromSupabase();
    return () => {
      active = false;
    };
  }, []);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [regRole, setRegRole] = useState<AccountRole>("seeker");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [regBio, setRegBio] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");

  const [title, setTitle] = useState("");
  const [type, setType] = useState<PropertyListing["type"]>("For Rent");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [listingWhatsapp, setListingWhatsapp] = useState("");
  const [selectedBoost, setSelectedBoost] = useState<BoostTier>("None");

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

  async function persistListing(item: PropertyListing) {
    if (!supabase) return;
    await supabase.from("hn_listings").upsert({
      id: item.id,
      title: item.title,
      type: item.type,
      location: item.location,
      price: item.price,
      owner_id: item.ownerId,
      owner_name: item.ownerName,
      whatsapp: item.whatsapp,
      boost_tier: item.boostTier,
      boost_expires_at: item.boostExpiresAt,
      approved: item.approved,
      images: item.images || [],
      video_url: item.videoUrl || "",
      payment_ref: item.paymentRef || "",
      created_at: item.createdAt,
    });
  }

  async function handleRegister(e: React.FormEvent) {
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
    if (supabase) {
      await supabase.from("hn_users").upsert({
        id: account.id,
        name: account.name,
        email: account.email,
        whatsapp: account.whatsapp,
        role: account.role,
        agency_or_bio: account.agencyOrBio,
      });
    }
    setRegName("");
    setRegEmail("");
    setRegPassword("");
    setRegWhatsapp("");
    setRegBio("");
    setPortalOpen(true);
    addLog("USER_REGISTERED", `${account.name} (${account.role}) registered.`);
    notify(`Account created for ${account.name}!`);
  }

  async function handleUpdateWhatsapp(e: React.FormEvent) {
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
    if (supabase) {
      await supabase.from("hn_users").update({ whatsapp: clean }).eq("id", updatedUser.id);
      await supabase.from("hn_listings").update({ whatsapp: clean }).eq("owner_id", updatedUser.id);
    }
    notify("WhatsApp number updated on your profile and listings.");
  }

  function computeBoostExpiry(tier: BoostTier) {
    const plan = BOOST_PLANS.find((p) => p.tier === tier);
    return plan ? Date.now() + plan.durationDays * 86400000 : 0;
  }

  async function handleCreateListing(e: React.FormEvent) {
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
    await persistListing(newItem);
    setTitle("");
    setLocation("");
    setPrice("");
    setListingWhatsapp("");
    setSelectedBoost("None");
    addLog("LISTING_CREATED", `${currentUser.name} submitted "${newItem.title}".`);
    notify("Listing submitted! Approve it in Admin Dashboard to go live.");
  }

  async function handleBookInspection(e: React.FormEvent) {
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
    if (supabase) {
      await supabase.from("hn_inspections").insert({
        id: booking.id,
        property_id: booking.propertyId,
        property_title: booking.propertyTitle,
        seeker_id: booking.seekerId,
        seeker_name: booking.seekerName,
        seeker_whatsapp: booking.seekerWhatsapp,
        agent_id: booking.agentId,
        preferred_date: booking.preferredDate,
        preferred_time: booking.preferredTime,
        status: booking.status,
        created_at: booking.createdAt,
      });
    }
    setActiveBookingProp(null);
    setBookDate("");
    addLog("INSPECTION_BOOKED", `${currentUser.name} booked "${activeBookingProp.title}".`);
    notify("Inspection booking sent directly to the agent!");
  }

  async function handleSendMessage(e: React.FormEvent) {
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
    if (supabase) {
      await supabase.from("hn_messages").insert({
        id: msg.id,
        property_id: msg.propertyId,
        property_title: msg.propertyTitle,
        sender_id: msg.senderId,
        sender_name: msg.senderName,
        receiver_id: msg.receiverId,
        body: msg.body,
        created_at: msg.createdAt,
      });
    }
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
                onClick={async () => {
                  setListings(SAMPLE_LISTINGS);
                  localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(SAMPLE_LISTINGS));
                  for (const s of SAMPLE_LISTINGS) {
                    await persistListing(s);
                  }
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
              <p className="hn-muted">No approved listings match your search.</p>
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
