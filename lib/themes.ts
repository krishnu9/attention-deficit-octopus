/**
 * The palettes a person can choose from. `app/globals.css` holds the colours.
 * `bar` repeats them as hex, [light, dark] for each ground, because phones paint
 * the bar above the page themselves. A test keeps the two the same.
 */
export const themes = {
  mist: {
    name: "Mist",
    detail: "Pale and quiet",
    bar: {
      rest: ["#dee7f1", "#313e4f"],
      low: ["#cbd3f3", "#393b64"],
      med: ["#cae6d3", "#224937"],
      high: ["#f9d5c6", "#693827"],
    },
  },
  ink: {
    name: "Deep ink",
    detail: "Dark, with cream text",
    bar: {
      rest: ["#1e2d4c", "#1e2d4c"],
      low: ["#373265", "#373265"],
      med: ["#12484e", "#12484e"],
      high: ["#5d2843", "#5d2843"],
    },
  },
  sea: {
    name: "Sea",
    detail: "Soft blue-green",
    bar: {
      rest: ["#91c6c5", "#154b4e"],
      low: ["#a1b0db", "#353c64"],
      med: ["#a3d1b7", "#264c34"],
      high: ["#ebc395", "#69441c"],
    },
  },
  berry: {
    name: "Berry",
    detail: "Warm and pink",
    bar: {
      rest: ["#ebb6c9", "#5f3244"],
      low: ["#c1b1e2", "#463563"],
      med: ["#c1d6ad", "#3a4b28"],
      high: ["#f4a988", "#71381c"],
    },
  },
} as const;

export type Theme = keyof typeof themes;
export type Paper = "rest" | "low" | "med" | "high";

export const THEME_KEY = "theme";
export const DEFAULT_THEME: Theme = "mist";

/** What was stored may come from an older version, so it can be anything. */
export function readTheme(stored: string | null | undefined): Theme {
  return stored && Object.hasOwn(themes, stored)
    ? (stored as Theme)
    : DEFAULT_THEME;
}
