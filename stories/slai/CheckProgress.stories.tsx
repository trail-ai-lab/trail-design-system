import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { CheckProgress } from "@/components/slai/check-progress"

const meta: Meta<typeof CheckProgress> = {
  title: "SLAI/CheckProgress",
  component: CheckProgress,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof CheckProgress>

/** Every status: done, in progress (shimmers), not started, failed. */
export const AllStatuses: Story = {
  args: {
    label: "Check progress",
    steps: [
      { label: "Reading the transcript", status: "done", detail: "142 lines" },
      {
        label: "Checking 7.RP.A.2 for 4 students",
        status: "running",
        detail: "2 of 4",
      },
      { label: "Rating English on WIDA", status: "pending" },
      { label: "Finding cultural connections", status: "error" },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await expect(canvas.getByText("(failed)")).toBeInTheDocument()
  },
}

/** Every step done, just before the results replace it. */
export const Finished: Story = {
  args: {
    steps: [
      { label: "Reading the transcript", status: "done" },
      { label: "Checking 7.RP.A.2 for 4 students", status: "done" },
    ],
  },
}
