"use client";

import { useEffect } from "react";

export function ViewCounter({ videoId }: { videoId: string }) {
  useEffect(() => {
    // Wait 5 seconds before counting as a view
    const timer = setTimeout(() => {
      fetch(`/api/videos/${videoId}/view`, { method: "POST" }).catch(
        console.error
      );
    }, 5000);
    return () => clearTimeout(timer);
  }, [videoId]);

  return null;
}
