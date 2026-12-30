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
