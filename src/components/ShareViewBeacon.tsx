"use client";

import { useEffect, useRef } from "react";

// Counts one view of a temporary share link, once per page load.
export function ShareViewBeacon({ token }: { token: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    fetch("/api/share-links/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      keepalive: true,
    }).catch(() => {
      /* offline: the view is just not counted */
    });
  }, [token]);

  return null;
}
