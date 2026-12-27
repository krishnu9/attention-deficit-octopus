"use client";

import { useEffect } from "react";
import {
  THEME_KEY,
  readTheme,
  themes,
  type Paper,
  type Theme,
} from "@/lib/themes";
import { Octopus } from "@/components/octopus";
import { useStored } from "@/components/use-stored";

/** Phones paint the bar above the page in the same paper. */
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
          className="key overflow-hidden rounded-[0.625rem] bg-card text-left hover:[--key-edge:var(--fg)] aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-fg"
        >
          {/* A piece of each palette, whatever the page itself wears. */}
          <span data-theme={theme} className="sheet block">
            <Octopus
              mood={theme === chosen ? "happy" : "awake"}
              className="mx-auto h-24 w-24 py-3"
            />
            <span className="flex h-4">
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
