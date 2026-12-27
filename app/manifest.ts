import type { MetadataRoute } from "next";
import { PROMISE, TAGLINE } from "@/lib/brand";
import { DEFAULT_THEME, themes } from "@/lib/themes";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Inky",
    short_name: "Inky",
    description: `${TAGLINE} ${PROMISE}`,
    start_url: "/today",
    scope: "/",
    display: "standalone",
    background_color: themes[DEFAULT_THEME].bar.rest[0],
    theme_color: themes[DEFAULT_THEME].bar.rest[0],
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
