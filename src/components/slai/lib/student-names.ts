/** Placeholders like "Student 1", whose first word names nobody. */
const PLACEHOLDER = /^(student|speaker|group)$/i

/** A letter or digit that would make a match part of a longer word. Scripts
 * written without spaces don't count: "Rosa说" names Rosa. */
const WORD =
  "(?:(?![\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}\\p{Script=Thai}])[\\p{L}\\p{M}\\p{N}])"

/**
 * Matches students' names in AI text: the whole name, or the first name on its
 * own ("Rosa" for "Rosa Diaz"). Capitals count, so "will" isn't Will.
 * Undefined when there are no names to look for.
 */
export function studentNamePattern(names: string[] = []): RegExp | undefined {
  const wanted = new Set<string>()
  for (const raw of names) {
    const name = raw.trim().replace(/\s+/g, " ")
    if (name.length < 2) continue
    wanted.add(name)
    const first = name.split(" ")[0]
    if (first.length > 1 && !PLACEHOLDER.test(first)) wanted.add(first)
  }
  if (!wanted.size) return undefined
  const options = [...wanted]
    // The whole name before the first name alone
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")
  return new RegExp(
    `(?<!${WORD}|${WORD}-)(?:${options})(?!${WORD}|-${WORD})`,
    "gu"
  )
}

/** `text` from `start` to `end`, cut where a name begins and ends. Names are
 * found in the whole text, so one split between two pieces is still found. */
export function splitAtNames(
  text: string,
  pattern: RegExp | undefined,
  start = 0,
  end = text.length
): { text: string; isName: boolean }[] {
  const parts: { text: string; isName: boolean }[] = []
  const add = (from: number, to: number, isName: boolean) => {
    const piece = text.slice(Math.max(from, start), Math.min(to, end))
    if (Math.min(to, end) > Math.max(from, start))
      parts.push({ text: piece, isName })
  }
  let last = 0
  for (const match of pattern ? text.matchAll(pattern) : []) {
    add(last, match.index, false)
    last = match.index + match[0].length
    add(match.index, last, true)
  }
  add(last, text.length, false)
  return parts
}
