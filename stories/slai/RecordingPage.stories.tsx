import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AudioLinesIcon, MessagesSquareIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { PanelToggle } from "@/components/patterns/panel-toggle"
import { AppShell } from "@/components/slai/app-shell"
import { AudioPlayerCard } from "@/components/slai/audio-player-card"
import type { DiarizationState } from "@/components/slai/diarization-panel"
import type { RecordedEntry } from "@/components/slai/recorded-transcript-card"
import { SummaryQaPanel } from "@/components/slai/summary-qa-panel"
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

/**
 * Review of a saved recording (the sidebar's "Recordings"): its audio,
 * Summary & Q&A on the left and the transcript on the right — the session
 * review's layout for a single recording outside a session. Nothing names
 * the file: the breadcrumb already does.
 */
function RecordingPage({
  speakers,
  showSpeakers = false,
}: {
  speakers: DiarizationState
  showSpeakers?: boolean
}) {
  const [qaVisible, setQaVisible] = React.useState(true)
  const [audioVisible, setAudioVisible] = React.useState(true)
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
          <PanelToggle
            variant="primary"
            pressed={qaVisible}
            onPressedChange={setQaVisible}
          >
            <MessagesSquareIcon data-icon="inline-start" />
            Summary &amp; Q&amp;A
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
              <SummaryQaPanel
                className="h-(--shell-panel-h) lg:h-full"
                summary={{ summary: SUMMARY }}
                chat={{
                  messages: [],
                  welcomeMessage: "Hi, how can I help you today?",
                }}
              />
            )}
            <Tabs
              defaultValue="transcript"
              className="h-(--shell-panel-h) min-h-0 lg:h-full"
            >
              <TabsList className="w-full">
                <TabsTrigger value="transcript">Transcript</TabsTrigger>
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
