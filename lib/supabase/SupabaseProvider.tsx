"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "@clerk/nextjs";
import { getSupabaseClient } from "./client";
import { SupabaseClient } from "@supabase/supabase-js";

type SupabaseContext = {
  supabase: SupabaseClient | null;
  isLoaded: boolean;
};
const Context = createContext<SupabaseContext>({
  supabase: null,
  isLoaded: false,
});

export default function SupabaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, isLoaded: sessionLoaded } = useSession();
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    if (!sessionLoaded) return;

    const client = getSupabaseClient();

    // Set up auth headers for authenticated requests
    if (session) {
      session.getToken({ template: "supabase" }).then((token) => {
        if (token) {
          // Set the global auth header
          client.auth.setSession({
            access_token: token,
            refresh_token: token,
          });
          
          // Also override fetch to ensure auth header is always present
          const originalFetch = client.rest.fetch;
          client.rest.fetch = async (url, options = {}) => {
            const freshToken = await session.getToken({ template: "supabase" });
            return originalFetch.call(client.rest, url, {
              ...options,
              headers: {
                ...options.headers,
                Authorization: `Bearer ${freshToken}`,
              },
            });
          };
        }
      });
    }

    setSupabase(client);
    setIsLoaded(true);
  }, [session, sessionLoaded]);

  return (
    <Context.Provider value={{ supabase, isLoaded }}>
      {/* {!isLoaded ? <div> Loading...</div> : children} */}
      {children}
    </Context.Provider>
  );
}

export const useSupabase = () => {
  const context = useContext(Context);
  if (context === undefined) {
    throw new Error("useSupabase needs to be inside the provider");
  }

  return context;
};
