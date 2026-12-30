import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import { AdminDashboard, type AppLogEntry, type SupportMessage } from "./AdminDashboard";
import { LiveChatWidget } from "./LiveChatWidget";
import {
  UserPortal,
  type DirectMessage as PortalDirectMessage,
  type NewPortalListing,
  type PaymentSettings,
  type ProfileBrandingUpdate,
  type SeekerRequest,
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
  avatarUrl?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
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
  paymentVerified?: boolean;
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

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  bankName: "GTBank / Access Bank (Set in Admin)",
  accountName: "Home Naija Properties",
  accountNumber: "0000000000",
  instructions: "Transfer the exact boost fee and enter your transfer reference before submitting.",
  spotlightPrice: 5000,
  featuredPrice: 12000,
  vipPrice: 25000,
};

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
    paymentVerified: true,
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
    paymentVerified: true,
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
    paymentVerified: true,
  },
];

const STORAGE_KEYS = {
  users: "hn_users_v2",
  session: "hn_session_v2",
  listings: "hn_listings_v2",
  saved: "hn_saved_v2",
  inspections: "hn_inspections_v2",
  messages: "hn_messages_v2",
  requests: "hn_seeker_requests_v1",
  adminPin: "hn_admin_pin_v2",
  paymentSettings: "hn_payment_settings_v1",
  aiCoAdmin: "hn_ai_coadmin_v1",
};

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return password;
}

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

function getGoogleMapEmbedUrl(location: string): string {
  const q = encodeURIComponent(location.trim() || "Port Harcourt, Nigeria");
  return `https://maps.google.com/maps?q=${q}&t=m&z=15&ie=UTF8&iwloc=B&output=embed`;
}

function getGoogleMapOpenUrl(location: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    location.trim() || "Port Harcourt, Nigeria"
  )}`;
}

function generateAiCoAdminReply(
  question: string,
  paymentSettings: PaymentSettings
): string {
  const q = question.toLowerCase();
  if (q.includes("pay") || q.includes("bank") || q.includes("account") || q.includes("transfer")) {
    return `AI Co-Admin: To boost a listing, transfer the exact plan fee to ${paymentSettings.bankName} — ${paymentSettings.accountName} (${paymentSettings.accountNumber}). Then enter your transfer reference when posting the listing so Admin can verify and activate your boost.`;
  }
  if (q.includes("boost") || q.includes("price") || q.includes("cost") || q.includes("featured") || q.includes("vip")) {
    return `AI Co-Admin: Current boost plans are Spotlight (₦${paymentSettings.spotlightPrice.toLocaleString()} / 7 days), Featured (₦${paymentSettings.featuredPrice.toLocaleString()} / 14 days), and VIP (₦${paymentSettings.vipPrice.toLocaleString()} / 30 days).`;
  }
  if (q.includes("request") || q.includes("looking for") || q.includes("need a house")) {
    return "AI Co-Admin: House Seekers can open their dashboard and click 'Post Request' to share their preferred area, budget, and property type so agents can contact them directly.";
  }
  if (q.includes("map") || q.includes("location") || q.includes("address")) {
    return "AI Co-Admin: Open any property and click 'View Details & Map' to see the live Google Map pin and open directions directly.";
  }
  if (q.includes("inspection") || q.includes("visit") || q.includes("book")) {
    return "AI Co-Admin: House Seekers can open any listing and click 'Book Inspection' to pick a preferred date and time directly with the agent.";
  }
  if (q.includes("scam") || q.includes("report") || q.includes("fraud")) {
    return "AI Co-Admin: Never pay rent or inspection fees before physically inspecting a property. Your report has been flagged for the Admin team to review immediately.";
  }
  return "AI Co-Admin: Thanks for contacting Home Naija Support! Our admin team has received your message and can follow up shortly. Ask me about boost payments, posting a seeker request, maps, or inspections.";
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<ActiveView>("marketplace");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.paymentSettings) || "null"
      );
      return saved ? { ...DEFAULT_PAYMENT_SETTINGS, ...saved } : DEFAULT_PAYMENT_SETTINGS;
    } catch {
      return DEFAULT_PAYMENT_SETTINGS;
    }
  });
  const [draftPayment, setDraftPayment] = useState<PaymentSettings>(paymentSettings);
  const [aiCoAdminEnabled, setAiCoAdminEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.aiCoAdmin);
      return raw === null ? true : raw === "true";
    } catch {
      return true;
    }
  });
  const [adminControlsOpen, setAdminControlsOpen] = useState(false);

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
  const [seekerRequests, setSeekerRequests] = useState<SeekerRequest[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.requests) || "[]");
    } catch {
      return [];
    }
  });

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
    localStorage.setItem(STORAGE_KEYS.paymentSettings, JSON.stringify(paymentSettings));
  }, [paymentSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.aiCoAdmin, String(aiCoAdminEnabled));
  }, [aiCoAdminEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(seekerRequests));
  }, [seekerRequests]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    async function syncProfileForAuthUser(authUser: {
      id: string;
      email?: string | null;
      user_metadata?: Record<string, unknown>;
    }) {
      if (!supabase || !authUser.email) return;
      const emailClean = authUser.email.trim().toLowerCase();
      const meta = authUser.user_metadata || {};
      const metaRole: AccountRole = meta.role === "agent" ? "agent" : "seeker";
      const metaName =
        typeof meta.name === "string" && meta.name.trim()
          ? meta.name.trim()
          : emailClean.split("@")[0];
      const metaWhatsapp =
        typeof meta.whatsapp === "string" ? meta.whatsapp.replace(/\D/g, "") : "";
      const metaBio = typeof meta.agencyOrBio === "string" ? meta.agencyOrBio : "";

      let profile: Record<string, unknown> | null = null;
      try {
        const { data, error } = await supabase
          .from("hn_users")
          .select("*")
          .eq("email", emailClean)
          .maybeSingle();
        if (error) {
          addLog("PROFILE_READ_WARN", error.message, "warn");
        } else {
          profile = data;
        }
      } catch (err) {
        addLog("PROFILE_READ_ERR", String(err), "error");
      }

      const localMatch = (() => {
        try {
          const all: UserAccount[] = JSON.parse(
            localStorage.getItem(STORAGE_KEYS.users) || "[]"
          );
          return all.find((u) => u.email.toLowerCase() === emailClean);
        } catch {
          return undefined;
        }
      })();

      const account: UserAccount = profile
        ? {
            id: String(profile.id || authUser.id),
            name: String(profile.name || metaName),
            email: emailClean,
            whatsapp: String(profile.whatsapp || metaWhatsapp),
            role: profile.role === "agent" ? "agent" : "seeker",
            agencyOrBio: String(profile.agency_or_bio || metaBio),
            avatarUrl: localMatch?.avatarUrl,
            facebook: localMatch?.facebook,
            instagram: localMatch?.instagram,
            website: localMatch?.website,
          }
        : {
            id: authUser.id,
            name: metaName,
            email: emailClean,
            whatsapp: metaWhatsapp,
            role: metaRole,
            agencyOrBio: metaBio,
            avatarUrl: localMatch?.avatarUrl,
            facebook: localMatch?.facebook,
            instagram: localMatch?.instagram,
            website: localMatch?.website,
          };

      if (!profile) {
        const { error: upsertErr } = await supabase.from("hn_users").upsert({
          id: account.id,
          name: account.name,
          email: account.email,
          whatsapp: account.whatsapp,
          role: account.role,
          agency_or_bio: account.agencyOrBio,
        });
        if (upsertErr) {
          addLog("PROFILE_UPSERT_WARN", upsertErr.message, "warn");
        }
      }

      if (!active) return;
      setCurrentUser(account);
      setUsers((prev) => {
        const rest = prev.filter((u) => u.email.toLowerCase() !== emailClean);
        return [account, ...rest];
      });
    }

    async function loadFromSupabase() {
      if (!supabase) return;
      try {
        const [authRes, uRes, lRes, iRes, mRes] = await Promise.all([
          supabase.auth.getSession(),
          supabase.from("hn_users").select("*"),
          supabase.from("hn_listings").select("*").order("created_at", { ascending: false }),
          supabase.from("hn_inspections").select("*").order("created_at", { ascending: false }),
          supabase.from("hn_messages").select("*").order("created_at", { ascending: true }),
        ]);

        if (!active) return;

        if (uRes.data && uRes.data.length > 0) {
          setUsers((prev) =>
            uRes.data.map((r: Record<string, unknown>) => {
              const email = String(r.email).toLowerCase();
              const existing = prev.find((u) => u.email.toLowerCase() === email);
              return {
                id: String(r.id),
                name: String(r.name),
                email: String(r.email),
                whatsapp: String(r.whatsapp || ""),
                role: r.role === "agent" ? "agent" : "seeker",
                agencyOrBio: String(r.agency_or_bio || ""),
                avatarUrl: existing?.avatarUrl,
                facebook: existing?.facebook,
                instagram: existing?.instagram,
                website: existing?.website,
              };
            })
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

        if (authRes.data.session?.user) {
          await syncProfileForAuthUser(authRes.data.session.user);
        } else {
          setCurrentUser(null);
        }

        addLog("SUPABASE_SYNC", "Synced auth & data from Supabase.");
      } catch {
        addLog("SUPABASE_WARN", "Could not sync from Supabase; using local cache.", "warn");
      }
    }

    loadFromSupabase();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (session?.user) {
        syncProfileForAuthUser(session.user);
      } else if (event === "SIGNED_OUT") {
        setCurrentUser(null);
        setPortalOpen(false);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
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

  const [srType, setSrType] = useState<SeekerRequest["propertyType"]>("For Rent");
  const [srLocation, setSrLocation] = useState("");
  const [srBudget, setSrBudget] = useState("");
  const [srDetails, setSrDetails] = useState("");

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

  async function handleSignOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setPortalOpen(false);
    setAuthMode("login");
    notify("Signed out.");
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

  function getBoostPrice(tier: BoostTier): number {
    if (tier === "Spotlight") return paymentSettings.spotlightPrice;
    if (tier === "Featured") return paymentSettings.featuredPrice;
    if (tier === "VIP") return paymentSettings.vipPrice;
    return 0;
  }

  function computeBoostExpiry(tier: BoostTier) {
    if (tier === "Spotlight") return Date.now() + 7 * 86400000;
    if (tier === "Featured") return Date.now() + 14 * 86400000;
    if (tier === "VIP") return Date.now() + 30 * 86400000;
    return 0;
  }

  function handleAddSeekerRequest(
    req: Omit<SeekerRequest, "id" | "seekerId" | "seekerName" | "seekerEmail" | "createdAt">
  ) {
    if (!currentUser) {
      notify("Please log in or register as a Seeker first.");
      return;
    }
    const newReq: SeekerRequest = {
      id: `req_${Date.now()}`,
      seekerId: currentUser.id,
      seekerName: currentUser.name,
      seekerEmail: currentUser.email,
      seekerWhatsapp: req.seekerWhatsapp || currentUser.whatsapp,
      propertyType: req.propertyType,
      preferredLocation: req.preferredLocation,
      budget: req.budget,
      details: req.details,
      createdAt: Date.now(),
    };
    setSeekerRequests((prev) => [newReq, ...prev]);
    addLog("SEEKER_REQUEST_POSTED", `${currentUser.name} requested ${req.propertyType} in ${req.preferredLocation}.`);
    notify("Your property request has been posted for agents!");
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
    if (authMode === "register" && regPassword.length < 6) {
      notify("Password must be at least 6 characters.");
      return;
    }

    setAuthSubmitting(true);
    try {
      if (supabase) {
        if (authMode === "login") {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: emailClean,
            password: regPassword,
          });
          if (error || !data.user) {
            const msg = error?.message || "Invalid email or password.";
            addLog("LOGIN_FAILED", `${emailClean}: ${msg}`, "error");
            notify(msg);
            return;
          }

          const { data: profile, error: profileErr } = await supabase
            .from("hn_users")
            .select("*")
            .eq("email", emailClean)
            .maybeSingle();
          if (profileErr) {
            addLog("PROFILE_FETCH_WARN", profileErr.message, "warn");
          }

          const localMatch = users.find((u) => u.email.toLowerCase() === emailClean);
          const meta = data.user.user_metadata || {};
          const account: UserAccount = {
            id: String(profile?.id || data.user.id),
            name: String(profile?.name || meta.name || emailClean.split("@")[0]),
            email: emailClean,
            whatsapp: String(profile?.whatsapp || meta.whatsapp || ""),
            role: profile?.role === "agent" || meta.role === "agent" ? "agent" : "seeker",
            agencyOrBio: String(profile?.agency_or_bio || meta.agencyOrBio || ""),
            avatarUrl: localMatch?.avatarUrl,
            facebook: localMatch?.facebook,
            instagram: localMatch?.instagram,
            website: localMatch?.website,
          };

          setCurrentUser(account);
          setUsers((prev) => [
            account,
            ...prev.filter((u) => u.email.toLowerCase() !== emailClean),
          ]);
          setRegPassword("");
          setPortalOpen(true);
          addLog("USER_LOGGED_IN", `${account.name} (${account.role}) signed in via Supabase Auth.`);
          notify(`Welcome back, ${account.name}!`);
          return;
        }

        if (!regName.trim()) {
          notify("Enter your full name or agency name.");
          return;
        }

        const cleanPhone = regWhatsapp.replace(/\D/g, "");
        const { data, error } = await supabase.auth.signUp({
          email: emailClean,
          password: regPassword,
          options: {
            data: {
              name: regName.trim(),
              role: regRole,
              whatsapp: cleanPhone,
              agencyOrBio: regBio.trim(),
            },
          },
        });

        if (error) {
          addLog("SIGNUP_FAILED", `${emailClean}: ${error.message}`, "error");
          notify(error.message);
          return;
        }

        const account: UserAccount = {
          id: data.user?.id || `usr_${Date.now()}`,
          name: regName.trim(),
          email: emailClean,
          whatsapp: cleanPhone,
          role: regRole,
          agencyOrBio: regBio.trim(),
        };

        if (data.session) {
          const { error: upsertErr } = await supabase.from("hn_users").upsert({
            id: account.id,
            name: account.name,
            email: account.email,
            whatsapp: account.whatsapp,
            role: account.role,
            agency_or_bio: account.agencyOrBio,
          });
          if (upsertErr) {
            addLog("PROFILE_UPSERT_WARN", upsertErr.message, "warn");
          }
          setUsers((prev) => [
            account,
            ...prev.filter((u) => u.email.toLowerCase() !== emailClean),
          ]);
          setCurrentUser(account);
          setPortalOpen(true);
          notify(`Account created for ${account.name}!`);
        } else {
          notify("Account created — confirm your email first, then log in.");
          setAuthMode("login");
        }

        setRegName("");
        setRegPassword("");
        setRegWhatsapp("");
        setRegBio("");
        addLog("USER_REGISTERED", `${account.name} (${account.role}) registered via Supabase Auth.`);
        return;
      }

      const existing = users.find((u) => u.email.toLowerCase() === emailClean);
      const pwHash = await hashPassword(regPassword);

      if (authMode === "login") {
        if (!existing || !existing.password) {
          notify("No account with password found. Create an account first.");
          return;
        }
        const matchesHash = existing.password === pwHash;
        const matchesLegacyPlain =
          existing.password === regPassword && existing.password.length < 64;
        if (!matchesHash && !matchesLegacyPlain) {
          notify("Incorrect email or password.");
          return;
        }
        const upgraded = matchesLegacyPlain
          ? { ...existing, password: pwHash }
          : existing;
        if (matchesLegacyPlain) {
          setUsers((prev) => prev.map((u) => (u.id === existing.id ? upgraded : u)));
        }
        setCurrentUser(upgraded);
        setRegPassword("");
        setPortalOpen(true);
        addLog("USER_LOGGED_IN", `${upgraded.name} (${upgraded.role}) logged in.`);
        notify(`Welcome back, ${upgraded.name}!`);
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
        password: pwHash,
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
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleUpdateProfile(update: ProfileBrandingUpdate) {
    if (!currentUser) return;
    const updatedUser: UserAccount = {
      ...currentUser,
      whatsapp: update.whatsapp,
      agencyOrBio: update.agencyOrBio,
      avatarUrl: update.avatarUrl,
      facebook: update.facebook,
      instagram: update.instagram,
      website: update.website,
    };
    setCurrentUser(updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    );
    setListings((prev) =>
      prev.map((l) =>
        l.ownerId === updatedUser.id ? { ...l, whatsapp: update.whatsapp } : l
      )
    );
    if (supabase) {
      await supabase
        .from("hn_users")
        .update({
          whatsapp: update.whatsapp,
          agency_or_bio: update.agencyOrBio,
        })
        .eq("id", updatedUser.id);
      if (update.whatsapp) {
        await supabase
          .from("hn_listings")
          .update({ whatsapp: update.whatsapp })
          .eq("owner_id", updatedUser.id);
      }
    }
    notify("Profile & social links updated!");
  }

  async function handleUpdateWhatsapp(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    const clean = editWhatsapp.replace(/\D/g, "");
    if (!clean) {
      notify("Enter a valid WhatsApp number with country code (e.g. 23480...).");
      return;
    }
    await handleUpdateProfile({
      whatsapp: clean,
      agencyOrBio: currentUser.agencyOrBio,
      avatarUrl: currentUser.avatarUrl,
      facebook: currentUser.facebook,
      instagram: currentUser.instagram,
      website: currentUser.website,
    });
  }

  async function handleCreateListing(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || currentUser.role !== "agent") {
      notify("Only Agents can post properties.");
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
    const totalNgn = boostedListings.reduce((sum, l) => sum + getBoostPrice(l.boostTier), 0);
    return {
      totalNgn,
      boostedCount: boostedListings.length,
      boostedListings,
    };
  }, [listings, paymentSettings]);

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
              if (currentUser && currentUser.role === "agent") {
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
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            className="list-button"
            style={{
              border: "none",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
            }}
            onClick={() => {
              if (currentUser) {
                setPortalOpen(true);
              } else {
                setRegRole("seeker");
                setAuthMode("login");
                setView("seeker-dash");
              }
            }}
          >
            {currentUser?.avatarUrl && (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1px solid #d4af37",
                }}
              />
            )}
            {currentUser ? `${currentUser.name} (${currentUser.role})` : "Log In / Register"}
          </button>
          {currentUser && (
            <button type="button" className="hn-btn-ghost" onClick={handleSignOut}>
              Sign Out
            </button>
          )}
        </div>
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
          <p className="eyebrow">AGENTS · SEEKERS · LIVE MAPS · VIDEO TOURS</p>
          <h1>
            Find Your Place,
            <span>Build Your Future.</span>
          </h1>
          <p className="hero-description">
            Search verified properties with live Google Maps, post a request of
            what you need, watch video tours, and book physical inspections.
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
              {adminUnlocked && (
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
              )}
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
                            View Details &amp; Map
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
                    placeholder="Password (min 6 characters) *"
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
                    disabled={authSubmitting}
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    {authSubmitting
                      ? "Please wait..."
                      : authMode === "login"
                      ? "Log In"
                      : "Create Account"}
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
                      <button className="hn-btn-ghost" onClick={handleSignOut}>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {view === "seeker-dash" ? (
                <div className="hn-box">
                  <h3>House Seeker Dashboard</h3>
                  <p className="hn-muted" style={{ marginTop: 0 }}>
                    Search listings, post a request of what you need, book inspections, and message agents directly.
                  </p>
                  <button
                    type="button"
                    className="primary-button"
                    style={{ border: "none", cursor: "pointer", marginBottom: 16 }}
                    onClick={() => setView("marketplace")}
                  >
                    Search Properties in Marketplace
                  </button>

                  <h4>Post a Request of What You Need</h4>
                  <form
                    className="hn-form"
                    style={{ marginBottom: 20 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!currentUser) {
                        notify("Please log in or register as a Seeker first.");
                        return;
                      }
                      if (!srLocation.trim() || !srBudget.trim() || !srDetails.trim()) return;
                      handleAddSeekerRequest({
                        seekerWhatsapp: currentUser.whatsapp,
                        propertyType: srType,
                        preferredLocation: srLocation.trim(),
                        budget: srBudget.trim(),
                        details: srDetails.trim(),
                      });
                      setSrLocation("");
                      setSrBudget("");
                      setSrDetails("");
                    }}
                  >
                    <select
                      value={srType}
                      onChange={(e) =>
                        setSrType(e.target.value as SeekerRequest["propertyType"])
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
                      placeholder="Preferred Location (e.g. Choba, Lekki) *"
                      value={srLocation}
                      onChange={(e) => setSrLocation(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Budget (e.g. ₦1,200,000 / yr) *"
                      value={srBudget}
                      onChange={(e) => setSrBudget(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Details (e.g. 2 bed flat, gated estate, steady power) *"
                      value={srDetails}
                      onChange={(e) => setSrDetails(e.target.value)}
                      required
                    />
                    <button
                      type="submit"
                      className="primary-button"
                      style={{ border: "none", cursor: "pointer" }}
                    >
                      Post Request
                    </button>
                  </form>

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
                          Message Agent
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
                      placeholder="Full Address / Location (for Google Map) *"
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
                      <option value="Spotlight">
                        Spotlight Boost — ₦{paymentSettings.spotlightPrice.toLocaleString()} (7d)
                      </option>
                      <option value="Featured">
                        Featured Boost — ₦{paymentSettings.featuredPrice.toLocaleString()} (14d)
                      </option>
                      <option value="VIP">
                        VIP Homepage Boost — ₦{paymentSettings.vipPrice.toLocaleString()} (30d)
                      </option>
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
                    Seeker Requests ({seekerRequests.length})
                  </h4>
                  <div className="hn-stack">
                    {seekerRequests.length === 0 ? (
                      <p className="hn-muted">No seeker requests posted yet.</p>
                    ) : (
                      seekerRequests.map((r) => (
                        <div key={r.id} className="hn-row-item">
                          <div>
                            <strong>
                              {r.propertyType} · {r.preferredLocation} ({r.budget})
                            </strong>
                            <div className="hn-muted">
                              {r.seekerName}: {r.details}
                            </div>
                          </div>
                          {r.seekerWhatsapp && (
                            <a
                              href={getWhatsAppHref(
                                r.seekerWhatsapp,
                                `Hello ${r.seekerName}, I saw your ${r.propertyType} request in ${r.preferredLocation} (${r.budget}) on Home Naija.`
                              )}
                              target="_blank"
                              rel="noreferrer"
                              className="hn-btn-ghost"
                            >
                              WhatsApp
                            </a>
                          )}
                        </div>
                      ))
                    )}
                  </div>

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
                            onClick={async () => {
                              setInspections((prev) =>
                                prev.map((x) =>
                                  x.id === b.id ? { ...x, status: "Confirmed" } : x
                                )
                              );
                              if (supabase) {
                                await supabase
                                  .from("hn_inspections")
                                  .update({ status: "Confirmed" })
                                  .eq("id", b.id);
                              }
                            }}
                          >
                            Confirm
                          </button>
                          <button
                            className="hn-btn-danger"
                            onClick={async () => {
                              setInspections((prev) =>
                                prev.map((x) =>
                                  x.id === b.id ? { ...x, status: "Declined" } : x
                                )
                              );
                              if (supabase) {
                                await supabase
                                  .from("hn_inspections")
                                  .update({ status: "Declined" })
                                  .eq("id", b.id);
                              }
                            }}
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
                    setDraftPayment(paymentSettings);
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

      {activeDetailProp && (
        <div className="hn-modal-backdrop" onClick={closePropertyDetail}>
          <div
            className="hn-box"
            style={{
              maxWidth: "700px",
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

            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <h4 style={{ margin: 0 }}>Property Location Map</h4>
                <a
                  href={getGoogleMapOpenUrl(activeDetailProp.location)}
                  target="_blank"
                  rel="noreferrer"
                  className="hn-btn-ghost"
                  style={{ fontSize: 12 }}
                >
                  Open in Google Maps
                </a>
              </div>
              <iframe
                title={`Map for ${activeDetailProp.location}`}
                src={getGoogleMapEmbedUrl(activeDetailProp.location)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                style={{
                  width: "100%",
                  height: 240,
                  border: "1px solid #d5e2da",
                  borderRadius: 12,
                }}
                allowFullScreen
              />
            </div>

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
        <span>Agents · Seekers · Live Maps · Inspections</span>
      </footer>

      {view === "admin-dash" && adminUnlocked && (
        <>
          <div
            style={{
              position: "fixed",
              bottom: 20,
              left: 20,
              zIndex: 99999,
              display: "flex",
              gap: 8,
            }}
          >
            <button
              type="button"
              onClick={() => {
                setDraftPayment(paymentSettings);
                setAdminControlsOpen(true);
              }}
              style={{
                background: "#0d3b2e",
                color: "#d4af37",
                border: "2px solid #d4af37",
                borderRadius: 999,
                padding: "10px 16px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
              }}
            >
              Revenue &amp; AI Co-Admin (₦{revenueSummary.totalNgn.toLocaleString()})
            </button>
          </div>

          {adminControlsOpen && (
            <div
              className="hn-modal-backdrop"
              style={{ zIndex: 100000 }}
              onClick={() => setAdminControlsOpen(false)}
            >
              <div
                className="hn-box"
                style={{ maxWidth: 680, width: "100%", maxHeight: "90vh", overflowY: "auto" }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ margin: 0 }}>Admin Monetization &amp; AI Co-Admin</h3>
                  <button className="hn-btn-ghost" onClick={() => setAdminControlsOpen(false)}>
                    Close
                  </button>
                </div>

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

                <div
                  style={{
                    background: "#f4f8f5",
                    border: "1px solid #d5e2da",
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 16,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <strong>AI Co-Admin Auto-Reply</strong>
                    <div className="hn-muted">
                      Automatically answers support questions on boost payments, maps, inspections &amp; accounts.
                    </div>
                  </div>
                  <button
                    type="button"
                    className={aiCoAdminEnabled ? "primary-button" : "hn-btn-ghost"}
                    style={{ border: aiCoAdminEnabled ? "none" : undefined, cursor: "pointer" }}
                    onClick={() => setAiCoAdminEnabled((v) => !v)}
                  >
                    {aiCoAdminEnabled ? "AI Co-Admin: ON" : "AI Co-Admin: OFF"}
                  </button>
                </div>

                <h4>Receiving Payment Account &amp; Boost Pricing</h4>
                <form
                  className="hn-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPaymentSettings(draftPayment);
                    addLog("PAYMENT_SETTINGS_UPDATED", `Updated bank account to ${draftPayment.bankName} / ${draftPayment.accountNumber}`);
                    notify("Payment account & boost prices saved!");
                  }}
                >
                  <input
                    type="text"
                    placeholder="Bank Name (e.g. GTBank, OPay, Access Bank)"
                    value={draftPayment.bankName}
                    onChange={(e) => setDraftPayment({ ...draftPayment, bankName: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Account Name"
                    value={draftPayment.accountName}
                    onChange={(e) => setDraftPayment({ ...draftPayment, accountName: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Account Number"
                    value={draftPayment.accountNumber}
                    onChange={(e) => setDraftPayment({ ...draftPayment, accountNumber: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Payment instructions shown to agents"
                    value={draftPayment.instructions}
                    onChange={(e) => setDraftPayment({ ...draftPayment, instructions: e.target.value })}
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                    <input
                      type="number"
                      placeholder="Spotlight ₦"
                      value={draftPayment.spotlightPrice}
                      onChange={(e) =>
                        setDraftPayment({
                          ...draftPayment,
                          spotlightPrice: Number(e.target.value) || 0,
                        })
                      }
                    />
                    <input
                      type="number"
                      placeholder="Featured ₦"
                      value={draftPayment.featuredPrice}
                      onChange={(e) =>
                        setDraftPayment({
                          ...draftPayment,
                          featuredPrice: Number(e.target.value) || 0,
                        })
                      }
                    />
                    <input
                      type="number"
                      placeholder="VIP ₦"
                      value={draftPayment.vipPrice}
                      onChange={(e) =>
                        setDraftPayment({
                          ...draftPayment,
                          vipPrice: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <button
                    type="submit"
                    className="primary-button"
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    Save Payment Settings
                  </button>
                </form>

                <h4 style={{ marginTop: 18 }}>Boost Payment Queue</h4>
                <div className="hn-stack">
                  {revenueSummary.boostedListings.length === 0 ? (
                    <p className="hn-muted">No boost payments recorded yet.</p>
                  ) : (
                    revenueSummary.boostedListings.map((l) => (
                      <div key={l.id} className="hn-row-item">
                        <div>
                          <strong>{l.title}</strong>
                          <div className="hn-muted">
                            {l.boostTier} · ₦{getBoostPrice(l.boostTier).toLocaleString()} · Ref:{" "}
                            {l.paymentRef || "Pending"}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={l.paymentVerified ? "hn-btn-ghost" : "primary-button"}
                          style={{ border: l.paymentVerified ? undefined : "none", cursor: "pointer" }}
                          onClick={async () => {
                            const updated: PropertyListing = {
                              ...l,
                              paymentVerified: true,
                              approved: true,
                            };
                            setListings((prev) =>
                              prev.map((x) => (x.id === l.id ? updated : x))
                            );
                            await persistListing(updated);
                            notify("Payment verified & listing approved!");
                          }}
                        >
                          {l.paymentVerified ? "Verified" : "Verify & Approve"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          <AdminDashboard
            onClose={() => setView("marketplace")}
            onLock={() => {
              setAdminUnlocked(false);
              setAdminControlsOpen(false);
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
        </>
      )}

      {currentUser && portalOpen && (
        <UserPortal
          currentUser={currentUser}
          users={users}
          listings={listings}
          inspections={inspections}
          directMessages={directMessages}
          seekerRequests={seekerRequests}
          paymentSettings={paymentSettings}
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
          onUpdateProfile={handleUpdateProfile}
          onCreateListing={async (newProp: NewPortalListing) => {
            if (currentUser.role !== "agent") return;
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
              paymentVerified: false,
            };
            setListings((prev) => [newItem, ...prev]);
            await persistListing(newItem);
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
          onCreateSeekerRequest={handleAddSeekerRequest}
          onSignOut={handleSignOut}
          onClose={() => setPortalOpen(false)}
        />
      )}

      <LiveChatWidget
        messages={supportMessages}
        onSendUserMessage={(text) => {
          const time = new Date().toLocaleTimeString();
          const aiReply = generateAiCoAdminReply(text, paymentSettings);
          setSupportMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-u`,
              sender: "user",
              userName: currentUser?.name || "Guest",
              text,
              time,
            },
            ...(aiCoAdminEnabled
              ? [
                  {
                    id: `${Date.now()}-ai`,
                    sender: "bot" as const,
                    text: aiReply,
                    time,
                  },
                ]
              : []),
          ]);
          addLog(
            "SUPPORT_MESSAGE",
            `User asked: ${text}${aiCoAdminEnabled ? " (AI Co-Admin replied)" : ""}`,
            "info"
          );
        }}
      />
    </>
  );
}
