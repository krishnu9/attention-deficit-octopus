import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Caprasimo,
} from "next/font/google";
import { ThemeColour } from "@/components/theme";
import { PROMISE, TAGLINE } from "@/lib/brand";
import { DEFAULT_THEME, themes } from "@/lib/themes";
import "./globals.css";

// Drawn for readers who mix up similar letters, so it carries all interface text.
const body = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin"],
});

// Soft and heavy, like wet ink. It has one weight, see .display in globals.css.
const title = Caprasimo({
  weight: "400",
  variable: "--font-title",
  subsets: ["latin"],
});

// Only for keys that get copied, so it is not worth a preload.
const code = Atkinson_Hyperlegible_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "Inky",
  description: `${TAGLINE} ${PROMISE}`,
  appleWebApp: {
    capable: true,
    title: "Inky",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: themes[DEFAULT_THEME].bar.rest[0],
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: themes[DEFAULT_THEME].bar.rest[1],
    },
  ],
};

/** Sets the palette and today's paper before the first paint, so it does not flash. */
const FIRST_COLOUR = `try{
const theme=localStorage.getItem("inky.theme");
if(theme)document.documentElement.dataset.theme=theme;
const [date,energy]=(localStorage.getItem("inky.energy")||"").split(":");
const d=new Date(),p=n=>String(n).padStart(2,"0");
if(energy&&date===d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()))
document.documentElement.dataset.energy=energy;
}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${body.variable} ${title.variable} ${code.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: FIRST_COLOUR }} />
        <ThemeColour />
        {children}
      </body>
    </html>
  );
}
