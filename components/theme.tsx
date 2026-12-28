"use client";

import { useEffect } from "react";
import {
  THEME_KEY,
  readTheme,
  themes,
  type Paper,
  type Theme,
} from "@/lib/themes";
import { Afloat } from "@/components/octopus";
import { useStored } from "@/components/use-stored";
import { level } from "@/components/well";

/** Phones paint the bar above the page in the same colour. */
export function paintBar() {
  const { theme, energy } = document.documentElement.dataset;
  const [light, dark] =
    themes[readTheme(theme)].bar[(energy as Paper | undefined) ?? "rest"];
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    const isDark = meta.getAttribute("media")?.includes("dark");
    meta.setAttribute("content", isDark ? dark : light);
  }
}

/** Keeps every page, and every open tab, in the chosen colours. */
export function ThemeColour() {
  const [stored] = useStored(THEME_KEY);
  const theme = readTheme(stored);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    paintBar();
  }, [theme]);
  return null;
}

export function ThemeChoices() {
  const [stored, setTheme] = useStored(THEME_KEY);
  const chosen = readTheme(stored);
  return (
    <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {(Object.keys(themes) as Theme[]).map((theme) => (
        <button
          key={theme}
          type="button"
          aria-pressed={theme === chosen}
          onClick={() => setTheme(theme)}
          className="press overflow-hidden rounded-xl bg-wash text-left hover:bg-wash-strong aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-fg"
        >
          {/* A piece of each palette, whatever the page itself wears. */}
          <span
            data-theme={theme}
            className="sheet tank relative block h-36 overflow-hidden"
            style={level(0.34)}
          >
            <span className="floating left-1/2 -ml-12 w-24">
              <Afloat
                mood={theme === chosen ? "happy" : "awake"}
                className="w-full"
              />
            </span>
            <span className="ink-layer" />
            <span className="absolute inset-x-0 top-0 flex h-4">
              <span className="flex-1 bg-low" />
              <span className="flex-1 bg-med" />
              <span className="flex-1 bg-high" />
            </span>
          </span>
          <span className="block px-3 py-2.5">
            <span className="block font-semibold">{themes[theme].name}</span>
            <span className="block text-[0.9375rem] text-muted">
              {themes[theme].detail}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
