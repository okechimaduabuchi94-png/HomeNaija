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
