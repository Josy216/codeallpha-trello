"use client";

import { useSession } from "@clerk/nextjs";
import { useSupabase } from "../supabase/SupabaseProvider";
import { useEffect } from "react";

export function useSupabaseAuth() {
  const { session } = useSession();
  const { supabase } = useSupabase();

  useEffect(() => {
    if (!supabase || !session) return;

    // Set up a function to get fresh tokens for each request
    const setupAuth = async () => {
      try {
        const token = await session.getToken({ template: "supabase" });
        if (token) {
          // Set the auth header for this session
          supabase.auth.setSession({
            access_token: token,
            refresh_token: token,
          });
        }
      } catch (error) {
        console.error("Failed to set up Supabase auth:", error);
      }
    };

    setupAuth();
  }, [session, supabase]);

  return { supabase, isAuthenticated: !!session };
}
