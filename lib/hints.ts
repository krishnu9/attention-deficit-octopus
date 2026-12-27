export const hints = {
  energy:
    "How much fuel you have. Suggestions fit it, and Inky changes colour to match.",
  brainDump:
    "A scratchpad for everything in your head. Sort it later: turn a line into a task, or let it go.",
  highlight: "The one task that makes today count. Not the whole list.",
  pickForMe:
    "Picked from your open tasks by importance, energy, due date, and size.",
  micro:
    "A 2-minute action toward a habit. Small enough that starting is easy.",
  sprint:
    "A countdown you can see. Stop early or add time. Focus time is added to the task.",
  firstStep:
    "So small that starting is easy. Shrink it until it feels almost silly.",
  overwhelm:
    "Hides everything except your one thing. It stays on until you turn it off.",
  inbox: "Capture first, decide later. Nothing here needs a decision yet.",
  bucket: "Must, should, could: importance, not urgency.",
  activate:
    "Tasks you have decided on. Today suggests from these and from new ones.",
  someday: "Parks it without deleting it.",
  weekHighlights: "Days you set a highlight and completed it.",
  weekMicro: "2-minute commitments you finished.",
  weekFocus: "Total sprint minutes and how many sprints.",
  weekUrgent:
    "Share of completed tasks that were 'must'. High means firefighting.",
  weekEstimate:
    "What you guessed vs what it took. Teaches you your real speed.",
  review: "Three questions, once a week. No perfect answers needed.",
  goals: "Long-term things and why they matter.",
  projects:
    "Belong to a goal; progress fills as linked tasks are completed.",
  settings: "Your account, colours, agent keys, and calendar.",
  agentKeys:
    "Keys let agents read and write your tasks. Copy a key once, then revoke it anytime.",
  connectedApps:
    "Lets Claude or ChatGPT see your tasks and today's plan, and change them if you allow it. Disconnect anytime.",
  people:
    "Anyone can sign up with Google, but they see nothing until you approve them. Removing access works at once and keeps their data.",
  calendar:
    "Share your Google Calendar with the service account, then paste its ID here.",
} as const;

export type HintKey = keyof typeof hints;
