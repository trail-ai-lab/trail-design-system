import * as React from "react"

import type { CheckStep } from "@/components/slai/check-progress"
import type { ChatMessage } from "@/components/slai/session-chat"
import type { SessionLine } from "./_session-fixtures"

/**
 * Fakes SLAI's AI on the page stories: answers and summaries that stream in
 * word by word, "Ask again", and a goal check that walks through
 * its steps. Timings are short so the stories stay quick to click through.
 */

const THINK_MS = 700
const WORD_MS = 35

/** Calls `onText` with more of `text` each tick, then `onDone`. Returns a
 * function that stops it. */
function streamWords(
  text: string,
  onText: (partial: string) => void,
  onDone: () => void
) {
  const words = text.split(" ")
  let shown = 0
  const timer = window.setInterval(() => {
    shown += 1
    onText(words.slice(0, shown).join(" "))
    if (shown >= words.length) {
      window.clearInterval(timer)
      onDone()
    }
  }, WORD_MS)
  return () => window.clearInterval(timer)
}

/** Timers that are cleared when the story unmounts. */
function useTimers() {
  const stops = React.useRef<Array<() => void>>([])
  React.useEffect(() => {
    const current = stops.current
    return () => current.forEach((stop) => stop())
  }, [])
  return React.useCallback((stop: () => void) => {
    stops.current.push(stop)
  }, [])
}

function wait(ms: number, track: (stop: () => void) => void) {
  return new Promise<void>((resolve) => {
    const timeout = window.setTimeout(resolve, ms)
    track(() => window.clearTimeout(timeout))
  })
}

/**
 * Q&A per scope: sending a question shows the shimmer, then streams the
 * answer `answerFor` gives; "Ask again" streams it again.
 */
export function useDemoChat(
  initial: Record<string, ChatMessage[]>,
  answerFor: (question: string, scope: string) => Omit<ChatMessage, "id">
) {
  const [chats, setChats] = React.useState(initial)
  const [loadingScope, setLoadingScope] = React.useState<string>()
  const track = useTimers()
  const nextId = React.useRef(0)

  const update = (
    scope: string,
    change: (messages: ChatMessage[]) => ChatMessage[]
  ) => setChats((all) => ({ ...all, [scope]: change(all[scope] ?? []) }))

  const answer = async (scope: string, question: string, id: string) => {
    setLoadingScope(scope)
    await wait(THINK_MS, track)
    setLoadingScope(undefined)
    const full = answerFor(question, scope)
    const setAnswer = (message: ChatMessage) =>
      update(scope, (messages) =>
        messages.some((m) => m.id === id)
          ? messages.map((m) => (m.id === id ? message : m))
          : [...messages, message]
      )
    setAnswer({ ...full, id, content: "", status: "streaming" })
    track(
      streamWords(
        full.content,
        (content) =>
          setAnswer({
            ...full,
            id,
            content,
            status: "streaming",
            followUps: undefined,
          }),
        () => setAnswer({ ...full, id })
      )
    )
  }

  const chatProps = (scope: string) => ({
    messages: chats[scope] ?? [],
    loading: loadingScope === scope,
    onSend: (text: string) => {
      nextId.current += 1
      const n = nextId.current
      update(scope, (messages) => [
        ...messages,
        { id: `q-${n}`, role: "user", content: text },
      ])
      void answer(scope, text, `a-${n}`)
    },
    onRegenerate: (message: ChatMessage) => {
      const messages = chats[scope] ?? []
      const index = messages.findIndex((m) => m.id === message.id)
      const question = messages
        .slice(0, index)
        .reverse()
        .find((m) => m.role === "user")
      if (question) void answer(scope, question.content, message.id)
    },
  })

  return chatProps
}

/** A summary per scope that streams in again whenever it's asked for. */
export function useDemoSummary(summaries: Record<string, string>) {
  const [state, setState] = React.useState<{
    scope?: string
    phase?: "loading" | "streaming"
    text?: string
  }>({})
  const track = useTimers()

  const summarize = async (scope: string) => {
    setState({ scope, phase: "loading" })
    await wait(THINK_MS, track)
    track(
      streamWords(
        summaries[scope] ?? "",
        (text) => setState({ scope, phase: "streaming", text }),
        () => setState({})
      )
    )
  }

  return (scope: string) => {
    const mine = state.scope === scope ? state : {}
    return {
      summary:
        mine.phase === "streaming" ? mine.text : mine.phase ? "" : undefined,
      loading: mine.phase === "loading",
      streaming: mine.phase === "streaming",
      summarize: () => void summarize(scope),
    }
  }
}

/** A goal check that walks through `labels`, one step at a time. */
export function useDemoCheck(
  labels: Array<{ label: string; detail?: (done: boolean) => string }>,
  stepMs = 600
) {
  const [current, setCurrent] = React.useState<number>()
  const track = useTimers()

  const run = async () => {
    for (let i = 0; i <= labels.length; i++) {
      setCurrent(i)
      // The last pause shows every step ticked before the results.
      await wait(i < labels.length ? stepMs : stepMs / 2, track)
    }
    setCurrent(undefined)
  }

  const progress: CheckStep[] | undefined =
    current === undefined
      ? undefined
      : labels.map(({ label, detail }, i) => {
          const status =
            i < current ? "done" : i === current ? "running" : "pending"
          return { label, status, detail: detail?.(status === "done") }
        })

  return { loading: current !== undefined, progress, run }
}

/** Questions Q&A offers before the first one is asked. */
export const STARTER_QUESTIONS = [
  "What misconceptions are showing up in student conversations?",
  "What evidence and reasoning are students bringing to discussions?",
  "Are there any unresolved questions in student conversations?",
  "Are the students participating equitably?",
  "Have students been off-task?",
  "What new ideas or strategies are emerging in student conversations?",
]

/** The codes transcripts and evidence start each text with. */
export const LANGUAGE_CODES: Record<string, string> = {
  English: "EN",
  Spanish: "ES",
}

/** What an answer cites: each line as it was said ("Speaker: “line”"), with
 * its time, language and English translation, like the transcript. */
export function citedLines(
  ...lines: (Pick<SessionLine, "speaker" | "original" | "translation"> & {
    language?: string
    time?: string
  })[]
): Pick<ChatMessage, "sources" | "sourceDetails"> {
  return {
    sources: lines.map((line) => `${line.speaker}: “${line.original}”`),
    sourceDetails: lines.map((line) => ({
      speaker: line.speaker,
      time: line.time,
      language: line.language,
      languageCode: line.language && LANGUAGE_CODES[line.language],
      translation: line.translation,
      translationLanguageCode: "EN",
    })),
  }
}

/** A canned answer to any question, citing the first two of `lines`. */
export function citedAnswer(
  question: string,
  lines: SessionLine[],
  followUps: string[]
): Omit<ChatMessage, "id"> {
  const [first, second] = lines
  const said = (line: SessionLine) => line.translation ?? line.original
  return {
    role: "assistant",
    grounding: "transcript",
    content: `Here's what I found about “${question}”. ${first.speaker} said “${said(first)}” [1]${
      second
        ? `, and ${second.speaker} followed with “${said(second)}” [2]`
        : ""
    }. That's the clearest evidence on this.`,
    ...citedLines(...lines.slice(0, 2)),
    followUps,
  }
}

/** What SLAI does with an uploaded recording, as the save dialog lists it. */
export const PROCESSING_STEPS = [
  { label: "Transcribing" },
  { label: "Translating to English" },
  { label: "Matching voices to students" },
  { label: "Summarizing" },
]
