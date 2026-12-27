import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  DEFAULT_THEME,
  readTheme,
  themes,
  type Paper,
  type Theme,
} from "./themes";

const css = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);

/** From the CSS Color 4 conversion, for colours inside sRGB. */
function hex(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return `#${rgb
    .map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** Browsers round a channel up or down by one. */
const isSame = (one: string, two: string) =>
  [1, 3, 5].every(
    (i) =>
      Math.abs(
        parseInt(one.slice(i, i + 2), 16) - parseInt(two.slice(i, i + 2), 16),
      ) <= 1,
  );

/** The light value comes first in the file, then the dark one. */
function papers(theme: Theme, paper: Paper) {
  const blocks = css.matchAll(
    new RegExp(`\\n *\\[data-theme="${theme}"\\] \\{([^}]*)\\}`, "g"),
  );
  return [...blocks].map(([, block]) => {
    const found = block.match(
      new RegExp(`--${paper}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+)\\)`),
    );
    assert.ok(found, `${theme} has no ${paper}`);
    return hex(Number(found[1]) / 100, Number(found[2]), Number(found[3]));
  });
}

test("the browser bar has the same colours as the page", () => {
  for (const theme of Object.keys(themes) as Theme[]) {
    for (const paper of ["rest", "low", "med", "high"] as const) {
      const page = papers(theme, paper);
      assert.equal(page.length, 2, `${theme} needs light and dark papers`);
      page.forEach((colour, i) =>
        assert.ok(
          isSame(colour, themes[theme].bar[paper][i]),
          `${theme} ${paper}: ${colour} on the page, ${themes[theme].bar[paper][i]} in the bar`,
        ),
      );
    }
  }
});

test("a choice that is missing or unknown falls back to the default", () => {
  assert.equal(readTheme("sea"), "sea");
  for (const stored of [null, undefined, "", "pear", "toString"]) {
    assert.equal(readTheme(stored), DEFAULT_THEME);
  }
});
