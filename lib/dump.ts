/** Lines of a brain dump, without list markers. Blank lines are skipped. */
export function dumpLines(text: string | null | undefined) {
  return (text ?? "")
    .split("\n")
    .map((raw, index) => ({
      index,
      text: raw.replace(/^\s*(?:[-*•]|\d+[.)]|\[[ x]?\])\s+/i, "").trim(),
    }))
    .filter((line) => line.text);
}

export function removeLine(text: string, index: number) {
  return text
    .split("\n")
    .filter((_, at) => at !== index)
    .join("\n");
}

/** Puts a line back where it was, for undo. */
export function insertLine(text: string, index: number, line: string) {
  const lines = text ? text.split("\n") : [];
  lines.splice(Math.min(index, lines.length), 0, line);
  return lines.join("\n");
}

export function joinDumps(current: string | null, earlier: string) {
  return [current?.trimEnd(), earlier.trim()].filter(Boolean).join("\n");
}
