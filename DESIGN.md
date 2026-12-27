---
name: Inky
description: Make your ADHD work for you.
colors:
  paper: "oklch(98.5% 0.005 250)"
  card: "oklch(99.4% 0.004 95)"
  fg: "oklch(21% 0.035 262)"
  muted: "oklch(45% 0.025 262)"
  rule: "oklch(87% 0.012 250)"
  field: "oklch(58% 0.025 262)"
  danger: "oklch(48% 0.19 27)"
  ink: "oklch(24% 0.05 264)"
  rest: "oklch(92.5% 0.016 250)"
  low: "oklch(87% 0.045 275)"
  med: "oklch(90% 0.04 155)"
  high: "oklch(90% 0.045 45)"
typography:
  display:
    fontFamily: "Caprasimo, Atkinson Hyperlegible Next, sans-serif"
    fontWeight: 400
  body:
    fontFamily: "Atkinson Hyperlegible Next, sans-serif"
    fontSize: "1rem"
  code:
    fontFamily: "Atkinson Hyperlegible Mono, monospace"
rounded:
  control: "0.625rem"
---

# Design System: Inky

`app/globals.css` holds the values. `components/ui.tsx` holds the shared classes and page parts. This file says how to use them.

Built with the [Hallmark](https://github.com/Nutlope/hallmark) design skill, from its Hum theme: cut paper and blue-black ink. The heading face is our own choice. The torn edge, the four papers and the ink are what people should remember.

## The idea

Inky is ink on coloured paper. Every page starts with one sheet of coloured paper, torn along its foot. The sheet takes the colour of the energy the person set for the day: one paper each for low, medium and high, and a resting one before that. Which four papers they are depends on the palette the person chose.

A focus sprint fills the sheet with ink, and the ink drains as time passes. Time that you can see is easier to feel than a number.

One question at a time. Today never shows a list to weigh up unless the person asks for it.

## Colour

- **Four palettes, and the person chooses:** Mist, Deep ink, Sea and Berry, in Settings. Mist is the default and the colour of the app icon. The choice is kept on the device (`inky.theme`), so it also colours the login page there.
- **Four papers in each palette, one ink.** `sheet` is today's paper. `rest`, `low`, `med` and `high` are the papers by name, only for choosing one. They never blend.
- **Deep ink turns it round:** pale ink on dark paper, by day too. Its `.sheet` sets its own text, key and timer colours. So use the `sheet` class for anything on today's paper, never a bare background, or the text will be dark on dark.
- To add a palette, give it four papers in light and dark in `app/globals.css` and an entry in `lib/themes.ts`. The chooser picks it up.
- **Text is always ink.** Never put grey text on a sheet. Inside `.sheet`, `muted` is already full ink.
- **The main action is ink too,** so it looks the same on every paper.
- **Ink as a large area** is for time only: the countdown and the bar that leads back to it.
- **Danger** is for errors and deleting. Never for a missed day, a late task, or a count. On a sheet, put it on `card`.
- In the dark, the papers go deep and the ink goes pale. Light or dark follows the operating system. There is no switch for it.
- `data-theme` on `<html>` picks the palette and `data-energy` the paper. `lib/themes.ts` repeats the papers as hex for the browser bar. A test fails if the two differ.

## Type

- **Caprasimo** for headings, large figures and the countdown, through the `display` class. It has one weight. Never add a bold class to it.
- **Atkinson Hyperlegible Next** for everything else. It is drawn to keep similar letters apart.
- **Atkinson Hyperlegible Mono** only for keys that get copied and the keyboard shortcut.
- Body text is 16px. Labels and small notes are 15px.
- Sentence case everywhere. No uppercase labels, and no small label above a heading. Put that fact in the sentence under it.
- Do not join facts with dots. Use a gap, a comma or a new line.

## Layout

- `Sheet` or `PageHeader` first, then `Below`. One sheet and one tear on a page.
- `wrap` sets the width: 1152px at most, 20px gutters on a phone and 32px above.
- `Section` puts its heading in the left margin from 1024px, and above the content on smaller screens.
- Settings shows one topic at a time. From 1024px the topics are named in the left margin. Below that `/settings` is the list, with what each topic is set to now, and a topic is a page that leads back to it.
- A topic is something people come to change. Five is plenty, so a new setting joins a topic before it gets one of its own. An action that is not a setting does not belong there.
- No cards. Rows are parted by a thin rule, sections by space.
- From 1024px the pages are named along the top. Below that they are in a bar at the bottom, in words, not icons.

## Components

- `btn`: the main action. One per screen, or one per form.
- `btnGhost`: a real alternative.
- `btnQuiet`: a way out, or something rarely needed. Always underlined, so it reads as a control.
- `choice`: one option out of a few, with `aria-pressed`. A chosen key stays down.
- The first two and `choice` are keys cut from card. Their lower edge is the thickness of the card, and they go down when pressed.
- All are at least 44px tall.
- `Octopus`: `awake`, `sleepy`, or `happy`. It is decoration, so the text beside it must carry the meaning. It never looks sad.
- `FullScreen`: focus, closing the day, and the tour for new people. Nothing else takes over the screen. It is a native dialog, so Escape and focus work.
- `SignedOut`: login, waiting for approval, and connecting an app.
- `/` and `/privacy` are public and use `Sheet` and `Below`, like the pages of the app.
- `ProfileMenu`: who is signed in, `Sign out` and the tour. It is in the top bar on every size, and its icon is the one place where an icon stands without a word.
- `Notice`: what just happened, beside the control that did it.
- `Part`: a named part inside a topic of Settings.
- `Hint`: the `?` beside a label. Text lives in `lib/hints.ts`.

## The tour

- It opens on Today for an account with no tasks, and again from the profile menu.
- People learn by doing. Each step uses the real control and saves the real answer, so the tour ends with the first day set up.
- Keep it to five steps. A new feature gets a line on the last step or a `?` hint, not a step of its own.
- No arrows or bubbles over the app. They ask people to read about a screen instead of using it.

## Motion

Only the change of paper, the falling ink and a pressed key move. All stop with reduced motion. Nothing loops.

## Words

- Plain and warm. Say what happened, then what the person can do.
- ADHD is something to work with, not a problem to fix. Name the trait, then what Inky does with it. Do not call it a superpower.
- Every question can be skipped, and skipping costs nothing.
- No streaks, no overdue, no counts of what is left.
- Do not praise beyond the facts. "12 min of real work. That counts."
