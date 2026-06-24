import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True, pokud je nakonfigurovaný Supabase (běžíme v cloudovém režimu s účty). */
export const isSupabaseConfigured = Boolean(url && anonKey);

/** Supabase klient, nebo null v lokálním režimu. */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
