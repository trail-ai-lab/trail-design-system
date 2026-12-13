import * as React from "react"

/** Free talk, not reading: it suits every reading level and sounds like group work. */
const questions = (name: string) => [
  `Say: "My name is ${name}."`,
  "What food do you like best? Why?",
  "What game or sport do you like? How do you play it?",
  "Do you speak another language? Say something in it!",
  "What place do you like to go? What do you do there?",
  "What would you do on a day with no school?",
]

const READ_ALOUD =
  "My favorite time of day is after lunch. The sun is out and my friends are nearby. We talk about games, books and what we want to do next. Some days we laugh so much that we forget the time. I like days like that."

/** Saying a name takes moments; the other questions need time to answer */
const NAME_PROMPT_MS = 6000
const QUESTION_MS = 25000

/**
 * The talking point on screen while a voiceprint records, shared by the
 * student's own recorder and the teacher's dialog: a question that moves on
 * by itself (or on "New question"), or a passage to read instead.
 */
export function useVoiceprintPrompt(name: string) {
  const prompts = React.useMemo(() => questions(name), [name])
  const [index, setIndex] = React.useState(0)
  const [isReading, setIsReading] = React.useState(false)

  React.useEffect(() => {
    if (isReading) return
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % prompts.length),
      index === 0 ? NAME_PROMPT_MS : QUESTION_MS
    )
    return () => clearTimeout(timer)
  }, [index, isReading, prompts.length])

  return {
    prompt: isReading ? READ_ALOUD : prompts[index],
    isReading,
    next: () => {
      setIsReading(false)
      setIndex((i) => (i + 1) % prompts.length)
    },
    read: () => setIsReading(true),
  }
}
