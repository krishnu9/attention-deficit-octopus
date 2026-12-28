---
name: Inky
description: Make your ADHD work for you.
colors:
  rest: "oklch(92.5% 0.016 250)"
  low: "oklch(87% 0.045 275)"
  med: "oklch(90% 0.04 155)"
  high: "oklch(90% 0.045 45)"
  fg: "oklch(21% 0.035 262)"
  card: "oklch(99.4% 0.003 250)"
  danger: "oklch(35% 0.14 27)"
typography:
  display:
    fontFamily: "Mona Sans, Atkinson Hyperlegible Next, sans-serif"
    fontWeight: 720
    fontStretch: "85%"
  body:
    fontFamily: "Atkinson Hyperlegible Next, sans-serif"
    fontSize: "1rem"
  code:
    fontFamily: "Atkinson Hyperlegible Mono, monospace"
rounded:
  control: "0.75rem"
  well: "1.25rem"
---

# Design System: Inky

`app/globals.css` holds the values. `components/ui.tsx` holds the shared classes and page parts. `components/well.tsx` holds the ink. This file says how to use them.

Made with the [Taste](https://github.com/Leonxlnx/taste-skill) design skill. Its test for every part: does it show something the person needs, or is it only there to look designed?

## The idea

**Ink is time.** You choose how long by how deep the ink is. Focus fills the screen with that ink and drains it. The week shows each day as a well with the ink you poured. Time that you can see is easier to feel than a number.

**Inky floats on it.** Where there is ink, Inky sits at the surface, so the eye finds the level at once. The more energy you say you have, the further Inky is out.

**The whole page is one colour,** and the colour is your energy today. There is no white page behind it and no coloured band on top.

One question at a time. Today never shows a list to weigh up unless the person asks for it.

## Ink

- `tank` holds a level from 0 to 1 in `--level`. `ink-layer` is the ink, and `floating` is whatever rests on its surface. Set the level on the tank, so they move together.
- Ink always measures something, to scale: 25 minutes is five times as deep as 5. Do not use it as decoration. The one exception is `Pool`, at the foot of the home and login pages.
- `Afloat` is Inky in the ink. It takes the colour of the ink, so use it only where it touches ink. `Octopus` is Inky out of it.
- Always write the value beside the level. In dark mode the ink is close to the ground, so the level alone is not enough.
- A day without focus has no figure. A zero would read as a mark.

## Colour

- **Four palettes, and the person chooses:** Mist, Deep ink, Sea and Berry, in Settings. Mist is the default and the colour of the app icon. The choice is kept on the device (`inky.theme`), so it also colours the login page there.
- **Four grounds in each palette, one ink.** `sheet` is today's ground. `rest`, `low`, `med` and `high` are the grounds by name, only for choosing one.
- **Deep ink turns it round:** pale ink on a dark ground, by day too.
- To add a palette, give it four grounds in light and dark in `app/globals.css` and an entry in `lib/themes.ts`. The chooser picks it up.
- **Quieter things are thinned ink,** never a separate grey: `muted` for notes, `field` for the edge of an input, `rule` for a line, `wash` and `wash-strong` for a quiet fill. They follow the ground by themselves.
- **The main action is solid ink,** so it looks the same on every ground.
- **Danger** is for errors and deleting. Never for a missed day, a late task, or a count.
- Light or dark follows the operating system. There is no switch for it.
- `data-theme` on `<html>` picks the palette and `data-energy` the ground. `lib/themes.ts` repeats the grounds as hex for the browser bar. A test fails if the two differ.

## Type

- **Mona Sans,** narrow and heavy, for headings, large figures and the countdown, through the `display` class. Narrow, so that a long task still fits in two lines on a phone.
- **Atkinson Hyperlegible Next** for everything else. It is drawn to keep similar letters apart.
- **Atkinson Hyperlegible Mono** only for keys that get copied and the keyboard shortcut.
- Body text is 16px. Labels and small notes are 15px.
- Sentence case everywhere. No uppercase labels, and no small label above a heading. Put that fact in the sentence under it.
- Do not join facts with dots. Use a gap, a comma or a new line.

## Layout

- `Stage` or `PageHeader` first, then `Below`.
- `wrap` sets the width: 1152px at most, 20px gutters on a phone and 32px above.
- **Today:** the task and its first step on the left, the well beside them. On a phone the order is task, step, length, start, and all four fit on one screen.
- **Inbox:** on a wide screen one task is open beside the list. When it is sorted, the next one takes its place. On a phone a task opens in the list.
- **Week:** the figure and the seven wells first, then what helped, then the questions.
- **Projects:** each goal with its projects beside it, and the next task of each. Forms open where the new thing will show.
- **Settings** shows one topic at a time. From 1024px the topics are named in the left margin. Below that `/settings` is the list, with what each topic is set to now, and a topic is a page that leads back to it.
- A topic is something people come to change. Five is plenty, so a new setting joins a topic before it gets one of its own. An action that is not a setting does not belong there.
- A `wash` panel is for one thing that is open or chosen. Do not put lists of things in panels.
- From 1024px the pages are named along the top. Below that they are in a bar at the bottom, in words, not icons.

## Components

- `btn`: the main action. One per screen, or one per form. Say what it does: "Start 15 minutes", not "Start".
- `btnGhost`: a real alternative.
- `btnQuiet`: a way out, or something rarely needed. Always underlined, so it reads as a control.
- `choice`: one option out of a few, with `aria-pressed`.
- All are flat and at least 44px tall.
- `MinutesWell`: how long to focus.
- `WeekChart`: focus for each day, on one scale.
- `EnergyChoices`: three grounds side by side, each the colour that the day will turn into.
- `Octopus`: `awake`, `sleepy`, or `happy`. It is decoration, so the text beside it must carry the meaning. It never looks sad.
- `FullScreen`: focus, closing the day, and the tour for new people. Nothing else takes over the screen. It is a native dialog, so Escape and focus work.
- `SignedOut`: login, waiting for approval, and connecting an app.
- `ProfileMenu`: who is signed in, `Sign out` and the tour. It is in the top bar on every size, and its icon is the one place where an icon stands without a word.
- `Notice`: what just happened, beside the control that did it.
- `Part`: a named part inside a topic of Settings.
- `Hint`: the `?` beside a label. Text lives in `lib/hints.ts`.

## The home page

- `/` and `/privacy` are public.
- Each part of the home page names a trait and lets a visitor try what Inky does with it, using the app's own controls. Nothing they do there is saved.
- Say when something is a sample.

## The tour

- It opens on Today for an account with no tasks, and again from the profile menu.
- People learn by doing. Each step uses the real control and saves the real answer, so the tour ends with the first day set up.
- Keep it to five steps. A new feature gets a line on the last step or a `?` hint, not a step of its own.
- No arrows or bubbles over the app. They ask people to read about a screen instead of using it.

## Motion

Only three things move: the ground when the energy changes, the ink when its level changes, and a control under the finger. With reduced motion each goes straight to the result. Nothing loops.

## Words

- Plain and warm. Say what happened, then what the person can do.
- ADHD is something to work with, not a problem to fix. Name the trait, then what Inky does with it. Do not call it a superpower.
- Every question can be skipped, and skipping costs nothing.
- No streaks, no overdue, no counts of what is left.
- Do not praise beyond the facts. "12 min of real work. That counts."
