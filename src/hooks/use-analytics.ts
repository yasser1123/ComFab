"use client";

import { useCallback } from "react";

type EventType = 
  | "page_view" 
  | "search" 
  | "add_to_cart" 
  | "remove_from_cart" 
  | "checkout_start" 
  | "purchase" 
  | "video_view";

export function useAnalytics() {
  const trackEvent = useCallback(
    async (eventType: EventType, eventData?: Record<string, unknown>) => {
      try {
        await fetch("/api/analytics/events", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            eventType,
            eventData,
            pageUrl: window.location.href,
          }),
        });
      } catch (error) {
        console.error("Failed to track event:", error);
      }
    },
    []
  );

  return { trackEvent };
}
