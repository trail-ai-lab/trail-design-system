import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent } from "storybook/test"

import { VoiceprintRecordDialog } from "@/components/slai/voiceprint-record-dialog"

// a11y: aria-input-field-name disabled. Upstream: shadcn's Slider doesn't pass aria-label to the Radix thumb.
const A11Y = {
  config: {
    rules: [{ id: "aria-input-field-name", enabled: false }],
  },
}

const meta: Meta<typeof VoiceprintRecordDialog> = {
  title: "SLAI/VoiceprintRecordDialog",
  component: VoiceprintRecordDialog,
  tags: ["autodocs"],
  parameters: { a11y: A11Y },
  args: {
    open: true,
    onOpenChange: () => {},
    studentName: "Lucia",
  },
}

export default meta
type Story = StoryObj<typeof VoiceprintRecordDialog>

/** Recording stays disabled until the teacher confirms the student agreed. */
export const Idle: Story = {
  play: async () => {
    const start = await screen.findByRole("button", { name: "Start recording" })
    await expect(start).toBeDisabled()
    await userEvent.click(screen.getByRole("checkbox"))
    await expect(start).toBeEnabled()
  },
}

export const Starting: Story = { args: { status: "starting" } }

/** While recording, the student's talking points show: a question that
 * moves on by itself or on "New question", or a passage to read instead. */
export const Recording: Story = {
  args: { status: "recording", seconds: 18 },
  play: async () => {
    await expect(
      await screen.findByText('Say: "My name is Lucia."')
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Read instead" }))
    await expect(screen.getByText("Read this out loud")).toBeInTheDocument()
  },
}

export const LongEnough: Story = { args: { status: "recording", seconds: 44 } }

export const Recorded: Story = { args: { status: "recorded", seconds: 47 } }

/** Under `minSeconds`, the sample can only be recorded again. */
export const TooShort: Story = {
  args: { status: "recorded", seconds: 12 },
  play: async () => {
    await expect(
      await screen.findByRole("button", { name: "Save voiceprint" })
    ).toBeDisabled()
  },
}

export const Saving: Story = { args: { status: "saving", seconds: 47 } }

export const MicrophoneBlocked: Story = {
  args: { error: "Microphone access denied." },
}

/** `variant="teacher"`: the teacher records their own voiceprint (from the
 * account menu), so their turns are named and kept out of the students'
 * results. Same talking points; the consent box is their own. */
export const Teacher: Story = {
  args: { variant: "teacher", name: "Ms. Lee", studentName: undefined },
  play: async () => {
    await expect(
      await screen.findByRole("heading", { name: "Record your voiceprint" })
    ).toBeInTheDocument()
    await expect(
      screen.getByText("I agree to have my voice recorded.")
    ).toBeInTheDocument()
  },
}

/** `variant="aide"`: the teacher records a classroom aide, so the aide's turns
 * in that class aren't counted as a student's. */
export const ClassroomAide: Story = {
  args: { variant: "aide", name: "Pat Morgan", studentName: undefined },
  play: async () => {
    await expect(
      await screen.findByText(/marked Classroom Aide/)
    ).toBeInTheDocument()
    await expect(
      screen.getByText("Pat Morgan has agreed to have their voice recorded.")
    ).toBeInTheDocument()
  },
}

/** The teacher recording: their name in the first talking point. */
export const TeacherRecording: Story = {
  args: {
    variant: "teacher",
    name: "Ms. Lee",
    studentName: undefined,
    status: "recording",
    seconds: 22,
  },
}
