import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Bricolage_Grotesque,
} from "next/font/google";
import "./globals.css";

// Drawn for readers who mix up similar letters, so it carries all interface text.
const body = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin"],
});

const title = Bricolage_Grotesque({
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
  description: "A tiny daily system for ADHD brains.",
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
    { media: "(prefers-color-scheme: light)", color: "#e9f7f6" },
    { media: "(prefers-color-scheme: dark)", color: "#071616" },
  ],
};

/** Sets today's colour before the first paint, so it does not flash. */
const ENERGY_COLOUR = `try{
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
        <script dangerouslySetInnerHTML={{ __html: ENERGY_COLOUR }} />
        {children}
      </body>
    </html>
  );
}
