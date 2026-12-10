import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let client: SupabaseClient | null = null;
let supabaseConfigurationError = "";

if (supabaseUrl && supabaseAnonKey) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey);
  } catch {
    supabaseConfigurationError =
      "The Supabase URL or public key is invalid. Check .env.local and restart the app.";
  }
}

export const isSupabaseConfigured = client !== null;
export const supabase = client;
export { supabaseConfigurationError };
