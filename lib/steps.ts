/**
 * Tiny first steps, chosen from the words in a task title.
 * Each list runs from small to smallest, so asking again always shrinks the step.
 */
const RULES: [RegExp, string[]][] = [
  [
    /\b(e-?mail|reply|respond|message|text|dm)\b/i,
    [
      "Open a reply and write one plain sentence",
      "Type the person's name and nothing else",
      "Open your mail or messages app",
    ],
  ],
  [
    /\b(call|phone|ring|book|appointment|dentist|doctor)\b/i,
    [
      "Write down the one thing you need to ask",
      "Find the number and put it on screen",
      "Pick up your phone",
    ],
  ],
  [
    /\b(pay|bill|invoice|tax|taxes|bank|budget|rent)\b/i,
    [
      "Find the amount and write it down",
      "Log in and look at the page",
      "Put the bill where you can see it",
    ],
  ],
  [
    /\b(clean|tidy|laundry|dishes|wash|declutter|unpack|pack)\b/i,
    [
      "Do one corner or one pile",
      "Put away five things",
      "Stand up and pick up one thing",
    ],
  ],
  [
    /\b(write|draft|essay|report|blog|post|document|proposal|cv|resume)\b/i,
    [
      "Write three messy bullet points",
      "Write one bad sentence on purpose",
      "Open a blank page and give it a title",
    ],
  ],
  [
    /\b(read|study|learn|revise|course|chapter|paper)\b/i,
    [
      "Read one page",
      "Read the headings only",
      "Open it to the right page",
    ],
  ],
  [
    /\b(fix|bug|code|deploy|refactor|build|test|review|merge|pr)\b/i,
    [
      "Write down what should happen, in one line",
      "Find the file where it lives",
      "Open the project",
    ],
  ],
  [
    /\b(gym|run|walk|exercise|workout|yoga|stretch)\b/i,
    ["Go for five minutes", "Step outside or onto the mat", "Put your shoes on"],
  ],
  [
    /\b(buy|order|shop|shopping|groceries|grocery)\b/i,
    [
      "Add one item to the basket",
      "List the three things you need most",
      "Open the shop's page",
    ],
  ],
  [
    /\b(plan|organi[sz]e|decide|research|prepare|prep|presentation|slides)\b/i,
    [
      "Write down three things you already know",
      "Write the question you need to answer",
      "Open a blank note",
    ],
  ],
];

const FALLBACK = [
  "Work on it for two minutes, then decide",
  "Write down the very first action",
  "Get out the one thing you need for it",
];

export function suggestSteps(title: string) {
  return RULES.find(([pattern]) => pattern.test(title))?.[1] ?? FALLBACK;
}
