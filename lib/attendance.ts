export const REQUIRED = 75;

export type Standing = "safe" | "edge" | "short";

export function standing(margin: number): Standing {
  return margin < 0 ? "short" : margin === 0 ? "edge" : "safe";
}

/** What the margin means, in words a student would use. */
export function advice(margin: number) {
  if (margin < 0) return `Attend next ${-margin}`;
  if (margin === 0) return "Can’t miss any";
  return `Can miss ${margin}`;
}

/** Same rule the API uses: classes to spare, or minus the classes needed. */
export function marginFor(present: number, conducted: number) {
  return present / conducted < REQUIRED / 100
    ? -Math.ceil(3 * conducted - 4 * present)
    : Math.floor(present / 3 - (conducted - present));
}

/** One decimal, rounded down, so 74.96 never reads as a safe 75. */
export function floorPercent(value: number) {
  return isFinite(value) ? String(Math.floor(value * 10) / 10) : "–";
}

const SMALL_WORDS = /^(and|of|for|the|to|in|a|an|with|using)$/i;

/** "Design and Analysis of Algorithms" -> "DAA", "Calculus" -> "CAL" */
export function acronym(title = "") {
  const words = title.split(/[\s-]+/).filter((w) => w && !SMALL_WORDS.test(w));
  if (words.length < 2) return title.slice(0, 3).toUpperCase();
  return words
    .map((w) => w[0])
    .join("")
    .slice(0, 5)
    .toUpperCase();
}

/** Academia writes "Dr. Meera.Raghavan". */
export function facultyName(name = "") {
  return name.replace(/\.(?=\S)/g, " ");
}
