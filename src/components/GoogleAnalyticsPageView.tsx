"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function GoogleAnalyticsPageView({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const isInitialRender = useRef(true);

  useEffect(() => {
    // Initial landing page view is sent by the inline gtag('config', ...) snippet
    // once the afterInteractive script loads, avoiding a hydration race condition.
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    if (!measurementId || typeof window === "undefined") return;

    const pagePath = `${window.location.pathname}${window.location.search}`;
    if (typeof window.gtag === "function") {
      window.gtag("config", measurementId, { page_path: pagePath });
    } else {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(["config", measurementId, { page_path: pagePath }]);
    }
  }, [measurementId, pathname]);

  return null;
}
