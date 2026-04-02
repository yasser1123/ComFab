"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAnalytics } from "@/hooks/use-analytics";

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { trackEvent } = useAnalytics();
  
  const lastViewedPath = useRef<string | null>(null);

  useEffect(() => {
    // Construct the full URL path including search query parameters
    const queryString = searchParams?.toString();
    const currentUrl = pathname + (queryString ? `?${queryString}` : "");
    
    // Check avoids React strict mode double-firing the same event
    if (lastViewedPath.current !== currentUrl) {
      trackEvent("page_view");

      // Automatically track search terms if present in URL
      const searchTerm = searchParams?.get("search") || searchParams?.get("q");
      if (searchTerm) {
        trackEvent("search", { term: searchTerm });
      }

      lastViewedPath.current = currentUrl;
    }
  }, [pathname, searchParams, trackEvent]);

  return <>{children}</>;
}
