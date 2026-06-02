import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ClinicalMatchMate",
    short_name: "CMM",
    start_url: "/",
    display: "standalone",
    theme_color: "#C15A3C",
    background_color: "#F6EFE2",
    // Each icon is declared for both "any" and "maskable". Next 16's typed
    // manifest rejects the combined "any maskable" string, so we list the
    // purposes separately (equivalent per the web manifest spec).
    icons: [
      { src: "/icons/icon-192.png", type: "image/png", sizes: "192x192", purpose: "any" },
      { src: "/icons/icon-192.png", type: "image/png", sizes: "192x192", purpose: "maskable" },
      { src: "/icons/icon-512.png", type: "image/png", sizes: "512x512", purpose: "any" },
      { src: "/icons/icon-512.png", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
