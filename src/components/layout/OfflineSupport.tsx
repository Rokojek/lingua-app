"use client";

import { useEffect } from "react";
import { basePath } from "@/config/site";

/** Keeps the whole app on the phone, so lessons work without the internet. */
export function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {});
  }, []);
  return null;
}
