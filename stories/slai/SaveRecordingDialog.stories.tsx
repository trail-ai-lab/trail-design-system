import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"
import { DEFAULT_LANGUAGES } from "@/components/slai/language-settings-form"
import {
  SaveRecordingDialog,
  type SaveRecordingPhase,
} from "@/components/slai/save-recording-dialog"

const meta: Meta<typeof SaveRecordingDialog> = {
  title: "SLAI/SaveRecordingDialog",
  component: SaveRecordingDialog,
  tags: ["autodocs"],
  args: {
    open: true,
    onOpenChange: () => {},
    phase: "form",
    durationSeconds: 754,
    sizeBytes: 4_400_000,
    defaultFilename: "recording-2026-08-21.webm",
    languageOptions: DEFAULT_LANGUAGES,
    onUpload: () => {},
    onDiscard: () => {},
    onNewRecording: () => {},
    onRetryUpload: () => {},
  },
}

export default meta
type Story = StoryObj<typeof SaveRecordingDialog>

export const Form: Story = {}

export const Uploading: Story = {
  args: { phase: "uploading", uploadAttempt: 2, uploadTotalAttempts: 4 },
}

/** Uploaded: the steps SLAI is taking (`processingSteps`). It runs on the
 * server, so the dialog can be closed. */
export const Processing: Story = {
  args: {
    phase: "processing",
    processingSteps: [
      { label: "Transcribing", status: "done", detail: "12:34" },
      { label: "Translating to English", status: "done" },
      { label: "Matching voices to students", status: "running" },
      { label: "Summarizing", status: "pending" },
    ],
  },
  play: async () => {
    await expect(
      await screen.findByRole("list", { name: "Processing steps" })
    ).toBeInTheDocument()
    // Processing runs on the server, so the dialog keeps its close button.
    await expect(
      screen.getByRole("button", { name: "Close" })
    ).toBeInTheDocument()
  },
}

/** A step failed: the error mark replaces the spinner, and the panel says
 * the recording is saved, with "Try again" (`onRetryProcessing`) and "Open
 * recording" (`onOpenRecording`). */
export const ProcessingFailed: Story = {
  args: {
    phase: "processing",
    onOpenRecording: fn(),
    onRetryProcessing: fn(),
    processingSteps: [
      { label: "Transcribing", status: "done" },
      { label: "Summarizing", status: "error" },
    ],
  },
  play: async ({ args }) => {
    await screen.findByText("Some steps didn't finish")
    screen.getByRole("button", { name: "Try again" }).click()
    await waitFor(() => expect(args.onRetryProcessing).toHaveBeenCalled())
    screen.getByRole("button", { name: "Open recording" }).click()
    await waitFor(() => expect(args.onOpenRecording).toHaveBeenCalled())
  },
}

export const Done: Story = { args: { phase: "done" } }

/** `doneNote` says what's ready, e.g. a recording without a summary. */
export const DoneTranscriptOnly: Story = {
  args: {
    phase: "done",
    onOpenRecording: () => {},
    doneNote: "Its transcript is ready.",
  },
  play: async () => {
    await expect(
      await screen.findByText("Its transcript is ready.")
    ).toBeInTheDocument()
  },
}

/** `onOpenRecording`: done offers "Open recording", with "New recording"
 * beside it. */
export const DoneWithOpen: Story = {
  args: { phase: "done", onOpenRecording: fn() },
  play: async ({ args }) => {
    await screen.findByText("Its transcript and summary are ready.")
    screen.getByRole("button", { name: "Open recording" }).click()
    await waitFor(() => expect(args.onOpenRecording).toHaveBeenCalled())
  },
}

export const Failed: Story = {
  args: { phase: "error", errorMessage: "The connection dropped." },
}

/** Simulates the full flow: form, upload with retries, processing, then
 * done. */
export const FullFlow: Story = {
  render: function Flow(args) {
    const [open, setOpen] = React.useState(false)
    const [phase, setPhase] = React.useState<SaveRecordingPhase>("form")
    const [attempt, setAttempt] = React.useState(1)

    const upload = () => {
      setPhase("uploading")
      setAttempt(1)
      setTimeout(() => setAttempt(2), 1200)
      setTimeout(() => setPhase("processing"), 2400)
      setTimeout(() => setPhase("done"), 4200)
    }

    return (
      <>
        <Button
          onClick={() => {
            setPhase("form")
            setOpen(true)
          }}
        >
          Stop and save
        </Button>
        <SaveRecordingDialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          phase={phase}
          uploadAttempt={attempt}
          uploadTotalAttempts={4}
          processingSteps={[
            { label: "Transcribing", status: "done", detail: "12:34" },
            { label: "Translating to English", status: "running" },
            { label: "Matching voices to students", status: "pending" },
            { label: "Summarizing", status: "pending" },
          ]}
          onOpenRecording={() => setOpen(false)}
          onUpload={upload}
          onDiscard={() => setOpen(false)}
          onNewRecording={() => setOpen(false)}
        />
      </>
    )
  },
}
