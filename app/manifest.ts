import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Inky",
    short_name: "Inky",
    description: "A tiny daily system for ADHD brains.",
    start_url: "/today",
    scope: "/",
    display: "standalone",
    background_color: "#f5d243",
    theme_color: "#f5d243",
    shortcuts: [
      { name: "Capture", url: "/inbox" },
      { name: "Week", url: "/week" },
    ],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
