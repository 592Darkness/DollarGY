"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

export default function ThemeAndCurrencyProvider({ children }: { children: React.ReactNode }) {
  const { userId } = useAuth();
  const preferences = useQuery(api.users.getPreferences, userId ? {} : "skip");

  useEffect(() => {
    // We bind the preference theme securely to the HTML document native toggle
    if (preferences?.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (preferences?.theme === "light") {
      document.documentElement.classList.remove("dark");
    }
  }, [preferences?.theme]);

  // Note: we just pass children securely. Currency is fetched deeply so we don't need Context natively right now.
  return <>{children}</>;
}
