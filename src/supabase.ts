/// <reference types="vite/client" />
import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const rawKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ""
).trim();

const isValidUrl = /^https?:\/\//i.test(rawUrl);

export const supabase =
  isValidUrl && rawKey ? createClient(rawUrl, rawKey) : null;
