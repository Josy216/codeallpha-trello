"use client";

import { createClient } from "@supabase/supabase-js";

// Create a singleton Supabase client to prevent multiple instances
let supabaseClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          detectSessionInUrl: false,
          persistSession: false, // We handle auth through Clerk
        },
      }
    );
  }
  return supabaseClient;
}
