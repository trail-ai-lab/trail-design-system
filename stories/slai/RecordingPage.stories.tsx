import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor, within } from "storybook/test"
import { AudioLinesIcon, MessagesSquareIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { PanelToggle } from "@/components/patterns/panel-toggle"
import { AppShell } from "@/components/slai/app-shell"
import { AudioPlayerCard } from "@/components/slai/audio-player-card"
import type { DiarizationState } from "@/components/slai/diarization-panel"
import type { RecordedEntry } from "@/components/slai/recorded-transcript-card"
import {
  SessionChatCard,
  type ChatMessage,
} from "@/components/slai/session-chat"
import { SummaryCard } from "@/components/slai/summary-card"
import {
  STARTER_QUESTIONS,
  citedLines,
  useDemoChat,
  useDemoSummary,
} from "./_ai-demo"
import { PageSidebar } from "./_page-fixtures"
import { ReviewTranscript, ViewLanguagePicker } from "./_review-parts"

const RECORDING = "Inclined Plane Lab"

const SUMMARY =
  "Students compared how the ramp's angle changes the cart's speed. Liam predicted a steeper ramp is faster; Diego tested it with the stopwatch and explained in Spanish that a bigger angle means a bigger pull down the slope. They agreed to repeat each trial three times."

const ENTRIES: RecordedEntry[] = [
  {
    id: "0",
    speakerId: "1",
    timestamp: "0:00",
    language: "English",
    original: "So the ramp angle changes how fast it goes, right?",
  },
  {
    id: "1",
    speakerId: "2",
    timestamp: "0:05",
    language: "Spanish",
    original: "Sí, si el ángulo es mayor, baja más rápido.",
    translation: "Yes, if the angle is bigger, it goes down faster.",
  },
  {
    id: "2",
    speakerId: "1",
    timestamp: "0:11",
    language: "English",
    original: "Let's measure it with the stopwatch three times.",
  },
]

const NAMES: Record<string, string> = { "1": "Liam", "2": "Diego" }

/** What an answer cites, each line with its translation. */
const cite = (...entries: RecordedEntry[]) =>
  citedLines(
    ...entries.map((entry) => ({
      ...entry,
      speaker: NAMES[entry.speakerId ?? ""],
      time: entry.timestamp,
    }))
  )

const SCOPE = "recording"

const CHAT: ChatMessage[] = [
  {
    id: "1",
    role: "user",
    content: "Did they agree on why the angle matters?",
  },
  {
    id: "2",
    role: "assistant",
    // [n] cites `sources` in order.
    content:
      "Mostly. Liam asked whether the angle changes the speed [1], and Diego answered that a bigger angle makes the cart go down faster [2]. They didn't say why yet, so ask what pulls the cart down the slope.",
    grounding: "transcript",
    ...cite(ENTRIES[0], ENTRIES[1]),
    followUps: ["Who talked the most?", "What did they plan to measure?"],
  },
]

/** The answer a new question gets: canned, cited from the recording. */
function demoAnswer(question: string): Omit<ChatMessage, "id"> {
  return {
    role: "assistant",
    grounding: "transcript",
    content: `Here's what I found about “${question}”. Diego said a bigger angle makes the cart go down faster [1], and Liam suggested timing it with the stopwatch three times [2].`,
    ...cite(ENTRIES[1], ENTRIES[2]),
    followUps: ["What should they try next?", "Did Diego explain in English?"],
  }
}

/**
 * Review of a saved recording (the sidebar's "Recordings"): its audio,
 * Transcript and Summary tabs, and Q&A on the left once opened — the session
 * review's layout for a single recording outside a session. Nothing names
 * the file: the breadcrumb already does.
 */
function RecordingPage({
  speakers,
  showSpeakers = false,
  defaultQaVisible = false,
}: {
  speakers: DiarizationState
  showSpeakers?: boolean
  defaultQaVisible?: boolean
}) {
  const [tab, setTab] = React.useState("transcript")
  const [qaVisible, setQaVisible] = React.useState(defaultQaVisible)
  const [audioVisible, setAudioVisible] = React.useState(true)
  // Q&A and the summary stream in; answers cite and suggest follow-ups.
  const chat = useDemoChat({ [SCOPE]: CHAT }, demoAnswer)(SCOPE)
  const summary = useDemoSummary({ [SCOPE]: SUMMARY })(SCOPE)
  // "Show in transcript" on a cited line highlights it.
  const [highlightedEntryId, setHighlightedEntryId] = React.useState<string>()
  const showSource = (message: ChatMessage, index: number) => {
    const source = message.sources?.[index] ?? ""
    const entry = ENTRIES.find((line) => source.includes(line.original))
    if (entry) {
      setTab("transcript")
      setHighlightedEntryId(entry.id)
    }
  }
  return (
    <AppShell
      sidebar={<PageSidebar activeSource={RECORDING} />}
      title={
        <PageBreadcrumb
          items={[{ label: "Recordings" }, { label: RECORDING }]}
        />
      }
      toolbar={
        <div className="ml-auto flex items-center gap-2">
          <PanelToggle pressed={qaVisible} onPressedChange={setQaVisible}>
            <MessagesSquareIcon data-icon="inline-start" />
            Q&amp;A
          </PanelToggle>
          <PanelToggle pressed={audioVisible} onPressedChange={setAudioVisible}>
            <AudioLinesIcon data-icon="inline-start" />
            Audio
          </PanelToggle>
          <ViewLanguagePicker />
        </div>
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-(--shell-gap) p-(--shell-gap) lg:h-full">
          {audioVisible && (
            <AudioPlayerCard
              title={`${RECORDING} recording`}
              durationSeconds={15}
              onDownload={() => {}}
            />
          )}
          <div
            className={cn(
              "grid gap-(--shell-gap) lg:min-h-0 lg:flex-1",
              qaVisible && "lg:grid-cols-2"
            )}
          >
            {qaVisible && (
              <SessionChatCard
                className="h-(--shell-panel-h) lg:h-full"
                {...chat}
                suggestions={STARTER_QUESTIONS}
                placeholder="Ask about this recording…"
                thinkingLabel="Reading the recording's transcript"
                onSourceClick={showSource}
              />
            )}
            <Tabs
              value={tab}
              onValueChange={setTab}
              className="h-(--shell-panel-h) min-h-0 lg:h-full"
            >
              <TabsList className="w-full">
                <TabsTrigger value="transcript">Transcript</TabsTrigger>
                <TabsTrigger value="summary">Summary</TabsTrigger>
              </TabsList>
              <TabsContent value="transcript" className="min-h-0">
                <ReviewTranscript
                  entries={ENTRIES}
                  speakers={[
                    {
                      id: "1",
                      label: "Speaker 1",
                      seconds: 8,
                      student: "Liam",
                    },
                    {
                      id: "2",
                      label: "Speaker 2",
                      seconds: 5,
                      student: "Diego",
                    },
                  ]}
                  students={["Liam", "Diego", "Mateo"]}
                  defaultShowSpeakers={showSpeakers}
                  defaultState={speakers}
                  highlightedEntryId={highlightedEntryId}
                />
              </TabsContent>
              <TabsContent value="summary" className="min-h-0">
                <SummaryCard
                  className="h-full"
                  summary={summary.summary ?? SUMMARY}
                  loading={summary.loading}
                  streaming={summary.streaming}
                  onRegenerate={summary.summarize}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

// a11y: two rules disabled, both upstream:
// - aria-input-field-name: shadcn's Slider doesn't pass aria-label to the Radix thumb (AudioPlayerCard).
// - scrollable-region-focusable: Radix ScrollArea's viewport isn't keyboard-focusable.
const A11Y = {
  config: {
    rules: [
      { id: "aria-input-field-name", enabled: false },
      { id: "scrollable-region-focusable", enabled: false },
    ],
  },
}

const meta: Meta<typeof RecordingPage> = {
  title: "SLAI/Pages/Recording",
  component: RecordingPage,
  parameters: { layout: "fullscreen", a11y: A11Y },
  args: { speakers: "ready" },
}

export default meta
type Story = StoryObj<typeof RecordingPage>

export const Review: Story = {}

/** The Speakers switch on: one card with the speaking time and the transcript by
 * speaker, each line's detected language and a play button. */
export const Speakers: Story = { args: { showSpeakers: true } }

/** Speakers not analyzed yet. */
export const SpeakersIdle: Story = {
  args: { showSpeakers: true, speakers: "idle" },
}

/** Asking about the recording: the shimmer, then a cited answer streams in;
 * once it's done come Copy, Ask again and follow-ups. A
 * citation's "Show in transcript" highlights its line. */
export const AskAQuestion: Story = {
  args: { defaultQaVisible: true },
  play: async ({ canvas, userEvent }) => {
    const qa = within(canvas.getByRole("log", { name: "Conversation" }))
    await userEvent.click(
      qa.getByRole("button", { name: "Who talked the most?" })
    )
    await expect(
      await qa.findByText("Reading the recording's transcript…")
    ).toBeInTheDocument()
    await waitFor(
      () => expect(qa.getAllByRole("button", { name: "Copy" })).toHaveLength(2),
      { timeout: 5000 }
    )
    await userEvent.click(
      qa.getAllByRole("button", { name: /^Source 1: Diego/ })[0]
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Show in transcript" })
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

/** Summarize writes the summary again: a shimmer, then it streams in. */
export const Summarize: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Summary" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Summarize" })
    )
    await expect(
      await canvas.findByText("Summarizing what the class discussed…")
    ).toBeInTheDocument()
    await waitFor(
      () =>
        expect(canvas.getByRole("button", { name: "Summarize" })).toBeEnabled(),
      { timeout: 6000 }
    )
  },
}
