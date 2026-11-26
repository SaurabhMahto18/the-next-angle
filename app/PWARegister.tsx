
"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    const registerServiceWorker = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch((error) => {
          console.error("Service worker registration failed:", error);
        });
    };

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(
        registerServiceWorker,
        { timeout: 3000 }
      );

      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(
      registerServiceWorker,
      1500
    );

    return () => window.clearTimeout(timeoutId);
  }, []);

  return null;
}
