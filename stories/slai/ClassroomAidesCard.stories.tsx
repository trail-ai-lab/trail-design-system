import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, waitFor } from "storybook/test"

import { ClassroomAidesCard } from "@/components/slai/classroom-aides-card"

const meta: Meta<typeof ClassroomAidesCard> = {
  title: "SLAI/ClassroomAidesCard",
  component: ClassroomAidesCard,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    klass: "Grade 4 Science",
    aides: [
      {
        id: "a1",
        name: "Pat Morgan",
        voiceprint: { status: "ready", durationSeconds: 42 },
      },
      { id: "a2", name: "Sam Ortiz" },
    ],
    onAdd: fn(),
    onRename: fn(),
    onDelete: fn(),
    onAddVoiceprint: fn(),
    onDeleteVoiceprint: fn(),
    getVoiceprintAudioUrl: () =>
      Promise.reject(new Error("No audio in stories")),
  },
}

export default meta
type Story = StoryObj<typeof ClassroomAidesCard>

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Add Sam Ortiz's voiceprint" })
    )
    await expect(args.onAddVoiceprint).toHaveBeenCalledWith(args.aides[1])
    await userEvent.click(
      canvas.getByRole("button", { name: "Pat Morgan options" })
    )
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Delete voiceprint" })
    )
    await expect(args.onDeleteVoiceprint).toHaveBeenCalledWith(args.aides[0])
    // The closed menu hides the page until it's gone
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
  },
}

/** Every voiceprint state: processing, and one that couldn't be used. */
export const VoiceprintStates: Story = {
  args: {
    aides: [
      { id: "a1", name: "Pat Morgan", voiceprint: { status: "processing" } },
      {
        id: "a2",
        name: "Sam Ortiz",
        voiceprint: { status: "failed", error: "Not enough speech" },
      },
    ],
  },
}

/** No aides yet: the description says what adding one does. */
export const Empty: Story = { args: { aides: [] } }
