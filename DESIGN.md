---
name: Inky
description: Small steps. No guilt. Just show up.
colors:
  bg: "oklch(0.965 0.014 var(--hue))"
  fg: "oklch(0.25 0.05 275)"
  card: "oklch(0.995 0.004 var(--hue))"
  tint: "oklch(0.915 0.045 var(--hue))"
  border: "oklch(0.87 0.024 var(--hue))"
  field: "oklch(0.6 0.04 var(--hue))"
  accent: "oklch(0.46 0.115 var(--hue))"
  accent-fg: "oklch(0.99 0.005 var(--hue))"
  muted: "oklch(0.46 0.035 275)"
  danger: "oklch(0.5 0.18 27)"
  ink: "oklch(0.34 0.09 var(--hue))"
  ink-fg: "oklch(0.97 0.015 var(--hue))"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontWeight: 700
  body:
    fontFamily: "Atkinson Hyperlegible Next, sans-serif"
    fontSize: "1rem"
  code:
    fontFamily: "Atkinson Hyperlegible Mono, monospace"
rounded:
  control: "0.75rem"
  card: "1rem"
  stage: "1.5rem"
---

# Design System: Inky

`app/globals.css` holds the values. `components/ui.tsx` holds the shared classes. This file says how to use them.

## The idea

Inky is an octopus, and an octopus changes colour. The app takes the colour of the energy the person set for the day: violet for low, sea green for medium, warm orange for high. Before that it rests in sea green.

The other half of the name is ink. A focus sprint fills the screen with ink, and the ink drains as time passes. Time that you can see is easier to feel than a number.

One question at a time. Today never shows a list to weigh up unless the person asks for it.

## Colour

- **One hue.** Every colour except text and danger comes from `--hue`. Set by `data-energy` on `<html>`: 295 low, 190 medium and resting, 38 high.
- **Only the hue changes.** Lightness stays the same, so contrast holds for all three. If you change a lightness, check all three hues in light and dark.
- **Accent** fills the main action, the chosen option, and the octopus.
- **Tint** marks the one panel that matters on a screen, the active tab, and short status messages.
- **Ink** is for time only: the countdown and the bar that leads back to it.
- **Danger** is for errors and deleting. Never for a missed day, a late task, or a count.
- The theme follows the operating system. There is no switch.
- Add `.energy` to an element to preview another hue inside it.

## Type

- **Bricolage Grotesque** for headings and the countdown. Its ink traps suit the name.
- **Atkinson Hyperlegible Next** for everything else. It is drawn to keep similar letters apart.
- **Atkinson Hyperlegible Mono** only for keys that get copied.
- Body text is 16px. Labels and small notes are 14px. Nothing is smaller except tab bar labels at 12px.
- Sentence case everywhere. No uppercase labels.

## Layout

- From 1024px: a 240px sidebar without a border, and one content column of up to 896px.
- Below 1024px: a header with Capture, and a bottom tab bar.
- **Stage** (24px corners, tint): one per screen at most. On Today it holds the current question or the one thing.
- **Card** (16px corners, hairline border): everything else. Do not put cards inside cards. Use dividers for rows.
- No shadows, except the `?` hint.

## Components

- `btn`: the main action. One per screen, or one per form.
- `btnGhost`: a real alternative.
- `btnQuiet`: a way out, or something rarely needed. Always underlined, so it reads as a control.
- `choice`: one option out of a few, with `aria-pressed`.
- All are at least 44px tall.
- `Octopus`: `awake`, `sleepy`, or `happy`. It is decoration, so the text beside it must carry the meaning. It never looks sad.
- `FullScreen`: focus, closing the day, and the tour for new people. Nothing else takes over the screen. It is a native dialog, so Escape and focus work.
- `Hint`: the `?` beside a label. Text lives in `lib/hints.ts`.

## The tour

- It opens on Today for an account with no tasks, and again from Settings.
- People learn by doing. Each step uses the real control and saves the real answer, so the tour ends with the first day set up.
- Keep it to five steps. A new feature gets a line on the last step or a `?` hint, not a step of its own.
- No arrows or bubbles over the app. They ask people to read about a screen instead of using it.

## Motion

Only the colour change and the falling ink move. Both stop with reduced motion. Nothing loops.

## Words

- Plain and warm. Say what happened, then what the person can do.
- Every question can be skipped, and skipping costs nothing.
- No streaks, no overdue, no counts of what is left.
- Do not praise beyond the facts. "12 min of real work. That counts."
