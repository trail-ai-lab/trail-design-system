import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor } from "storybook/test"
import { LanguagesIcon, ShapesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  ActivityPickerSheet,
  type SessionActivity,
} from "@/components/slai/activity-picker"
import { AppShell } from "@/components/slai/app-shell"
import { LanguageSettingsSheet } from "@/components/slai/language-settings-sheet"
import { DEFAULT_LANGUAGES } from "@/components/slai/language-settings-form"
import {
  RecordingControl,
  type RecordingState,
} from "@/components/slai/recording-control"
import {
  SaveRecordingDialog,
  type SaveRecordingPhase,
} from "@/components/slai/save-recording-dialog"
import { useSimulatedAudioStream } from "./_simulated-audio"
import { CLASS_LANGUAGES, PageSidebar } from "./_page-fixtures"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { PROCESSING_STEPS, useDemoCheck } from "./_ai-demo"

const ACTIVITIES: SessionActivity[] = [
  {
    id: "inclined-plane",
    name: "Inclined Plane",
    description:
      "Interactive inclined plane simulation exploring forces and motion on ramps",
    tags: ["physics"],
  },
  {
    id: "pulley",
    name: "Pulley",
    description:
      "Interactive pulley simulation exploring mechanical advantage and simple machines",
    tags: ["physics"],
  },
]

/**
 * Quick record: captured outside any session, so there are no groups and no
 * per-student participation. Once saved, it's listed under "Recordings".
 */
function QuickRecordingPage() {
  const [sheet, setSheet] = React.useState<"language" | "activity" | null>(null)
  const [activity, setActivity] = React.useState("none")
  // The recorder: a simulated mic for the waveform, a clock, and the save
  // dialog once Stop is tapped.
  const stream = useSimulatedAudioStream()
  const [state, setState] = React.useState<RecordingState>("idle")
  const [seconds, setSeconds] = React.useState(0)
  const [save, setSave] = React.useState<SaveRecordingPhase | null>(null)
  // After upload, SLAI's processing steps tick off, then it's ready to open.
  const processing = useDemoCheck(PROCESSING_STEPS, 700)

  React.useEffect(() => {
    if (state !== "recording") return
    const id = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(id)
  }, [state])

  return (
    <AppShell
      sidebar={<PageSidebar activeNav="record" />}
      title={<PageBreadcrumb items={[{ label: "Quick record" }]} />}
      toolbar={
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" onClick={() => setSheet("activity")}>
            <ShapesIcon data-icon="inline-start" />
            Activity
          </Button>
          <Button variant="outline" onClick={() => setSheet("language")}>
            <LanguagesIcon data-icon="inline-start" />
            Language
          </Button>
        </div>
      }
    >
      {/* No card: like the student recording screen, the control stands alone
          in the content area; title and actions live in the shell. */}
      <div className="flex flex-1 items-center justify-center p-(--shell-gap)">
        <RecordingControl
          state={state}
          seconds={seconds}
          audioStream={stream}
          onStart={() => {
            setSeconds(0)
            setState("recording")
          }}
          onPause={() => setState("paused")}
          onResume={() => setState("recording")}
          onStop={() => {
            setState("idle")
            setSave("form")
          }}
        />
      </div>

      <SaveRecordingDialog
        open={save !== null}
        onOpenChange={(open) => !open && setSave(null)}
        phase={save ?? "form"}
        durationSeconds={seconds}
        sizeBytes={seconds * 16_000}
        defaultFilename="recording-2026-08-21.webm"
        languageOptions={DEFAULT_LANGUAGES}
        uploadAttempt={1}
        uploadTotalAttempts={4}
        onUpload={() => {
          setSave("uploading")
          setTimeout(async () => {
            setSave("processing")
            await processing.run()
            setSave((phase) => (phase === "processing" ? "done" : phase))
          }, 1800)
        }}
        processingSteps={processing.progress}
        onOpenRecording={() => setSave(null)}
        onDiscard={() => setSave(null)}
        onNewRecording={() => {
          setSave(null)
          setSeconds(0)
        }}
      />
      <LanguageSettingsSheet
        defaultValue={CLASS_LANGUAGES}
        open={sheet === "language"}
        onOpenChange={(open) => setSheet(open ? "language" : null)}
      />
      <ActivityPickerSheet
        open={sheet === "activity"}
        onOpenChange={(open) => setSheet(open ? "activity" : null)}
        activities={ACTIVITIES}
        value={activity}
        onValueChange={setActivity}
      />
    </AppShell>
  )
}

const meta: Meta = {
  title: "SLAI/Pages/QuickRecording",
  parameters: { layout: "fullscreen" },
}

export default meta
type Story = StoryObj

export const Default: Story = { render: () => <QuickRecordingPage /> }

/** Saving a recording: after the upload, SLAI's processing steps tick off
 * (transcribing, translating, matching voices, summarizing), then "Open
 * recording". The dialog can be closed while it processes. */
export const SaveAndProcess: Story = {
  render: () => <QuickRecordingPage />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Start recording" })
    )
    await userEvent.click(
      await canvas.findByRole("button", { name: "Stop recording" })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: /^Upload/ })
    )
    await expect(
      await screen.findByRole(
        "list",
        { name: "Processing steps" },
        { timeout: 4000 }
      )
    ).toBeInTheDocument()
    await waitFor(
      () =>
        expect(
          screen.getByRole("button", { name: "Open recording" })
        ).toBeInTheDocument(),
      { timeout: 6000 }
    )
  },
}
