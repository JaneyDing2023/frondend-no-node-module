"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { useEffect } from "react";

const SESSION_REFRESH_INTERVAL = 3 * 60 * 1000; // 3 minutes

export default function SessionHeartBeat() {
  const { data: session } = authClient.useSession();

  useEffect(() => {
    if (!session) return;

    const interval = setInterval(async () => {
      try {
        await Promise.all([
          authClient.getSession(),
          authClient.getAccessToken({ providerId: "azure-ad-b2c" }),
        ]);
      } catch (error) {
        console.error("Failed to refresh session:", error);
      }
    }, SESSION_REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [session]);

  return null;
}
