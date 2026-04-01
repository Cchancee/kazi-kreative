"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

declare global {
  interface Window {
    google: any;
    onGoogleLibraryLoad?: () => void;
  }
}

export function GoogleOneTap() {
  const { user, loading, loginWithGoogleOneTap } = useAuth();

  useEffect(() => {
    if (loading || user) return;

    const initOneTap = () => {
      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
        callback: async (response: { credential: string }) => {
          try {
            await loginWithGoogleOneTap(response.credential);
          } catch (err) {
            console.error("[OneTap] sign-in failed:", err);
          }
        },
        cancel_on_tap_outside: false,
        itp_support: true,
      });
      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed()) {
          console.debug("[OneTap] not displayed:", notification.getNotDisplayedReason());
        } else if (notification.isSkippedMoment()) {
          console.debug("[OneTap] skipped:", notification.getSkippedReason());
        }
      });
    };

    if (window.google?.accounts?.id) {
      initOneTap();
    } else {
      window.onGoogleLibraryLoad = initOneTap;
    }

    return () => {
      delete window.onGoogleLibraryLoad;
    };
  }, [loading, user]);

  return null;
}
