import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import { AdminDashboard, type AppLogEntry, type SupportMessage } from "./AdminDashboard";
import { LiveChatWidget } from "./LiveChatWidget";
import { UserPortal, type DirectMessage as PortalDirectMessage } from "./UserPortal";

type AccountRole = "seeker" | "agent";
type ActiveView = "marketplace" | "seeker-dash" | "agent-dash" | "admin-dash";
type BoostTier = "None" | "Spotlight" | "Featured" | "VIP";

interface UserAccount {
  id: string;
  name: string;
  email: string;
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
  durationDays: number;
  perk: string;
}

const BOOST_PLANS: BoostPlan[] = [
  {
    tier: "Spotlight",
    label: "Spotlight Boost",
    priceNgn: "₦5,000",
    durationDays: 7,
    perk: "Pinned above standard listings for 7 days",
  },
  {
    tier: "Featured",
    label: "Featured Boost",
    priceNgn: "₦12,000",
    durationDays: 14,
    perk: "Priority badge + 14-day top placement",
  },
  {
    tier: "VIP",
    label: "VIP Homepage Boost",
    priceNgn: "₦25,000",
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

const STORAGE_KEYS = {
  users: "hn_users_v2",
  session: "hn_session_v2",
  listings: "hn_listings_v2",
  saved: "hn_saved_v2",
  inspections: "hn_inspections_v2",
  messages: "hn_messages_v2",
  adminPin: "hn_admin_pin_v2",
};

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<ActiveView>("marketplace");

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
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.listings) || "[]");
    } catch {
      return [];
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

  // Registration & profile edit state
  const [regRole, setRegRole] = useState<AccountRole>("seeker");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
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

  // Direct message & inspection modal state
  const [activeBookingProp, setActiveBookingProp] =
    useState<PropertyListing | null>(null);
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("10:00");

  const [activeChatProp, setActiveChatProp] =
    useState<PropertyListing | null>(null);
  const [chatText, setChatText] = useState("");

  // Filters & Admin
  const [search, setSearch] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [adminPin] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.adminPin) || "NAIJA-ADMIN-2026"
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

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3500);
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      notify("Enter your name and email.");
      return;
    }
    const cleanPhone = regWhatsapp.replace(/\D/g, "");
    const existing = users.find(
      (u) => u.email.toLowerCase() === regEmail.trim().toLowerCase()
    );
    const account: UserAccount = existing
      ? {
          ...existing,
          name: regName.trim(),
          whatsapp: cleanPhone || existing.whatsapp,
          role: regRole,
          agencyOrBio: regBio.trim(),
        }
      : {
          id: `usr_${Date.now()}`,
          name: regName.trim(),
          email: regEmail.trim().toLowerCase(),
          whatsapp: cleanPhone,
          role: regRole,
          agencyOrBio: regBio.trim(),
        };

    setUsers((prev) =>
      existing
        ? prev.map((u) => (u.id === existing.id ? account : u))
        : [account, ...prev]
    );
    setCurrentUser(account);
    setRegName("");
    setRegEmail("");
    setRegWhatsapp("");
    setRegBio("");
    setPortalOpen(true);
    addLog("USER_SIGNED_IN", `${account.name} (${account.role}) signed in.`);
    notify(`Signed in as ${account.name} (${account.role}).`);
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
      notify("Please register as a House Seeker first to book an inspection.");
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
      notify("Register first to send in-app messages.");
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
    () => (currentUser ? listings.filter((
