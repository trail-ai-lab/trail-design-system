import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"
import { ScrollTextIcon } from "lucide-react"

import { PanelCloseButton, PanelToggle } from "@/components/patterns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const meta: Meta<typeof PanelCloseButton> = {
  title: "Patterns/PanelCloseButton",
  component: PanelCloseButton,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { "aria-label": "Close transcript" },
}
export default meta

type Story = StoryObj<typeof PanelCloseButton>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

function PanelDemo() {
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex w-80 flex-col items-start gap-3">
      <PanelToggle pressed={open} onPressedChange={setOpen}>
        <ScrollTextIcon data-icon="inline-start" />
        Transcript
      </PanelToggle>
      {open && (
        <Card className="w-full">
          <CardHeader className="flex items-start justify-between">
            <CardTitle>Transcript</CardTitle>
            <PanelCloseButton
              aria-label="Close transcript"
              onClick={() => setOpen(false)}
            />
          </CardHeader>
          <CardContent>What was said.</CardContent>
        </Card>
      )}
    </div>
  )
}

/** In a panel's header, beside the toolbar's `PanelToggle`: either one closes
 * the panel, and the toggle opens it again. */
export const InAPanel: Story = {
  render: () => <PanelDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Close transcript" })
    )
    const toggle = canvas.getByRole("button", { name: "Transcript" })
    await expect(toggle).toHaveAttribute("aria-pressed", "false")
    await expect(canvas.queryByText("What was said.")).toBeNull()
    await userEvent.click(toggle)
    await expect(canvas.getByText("What was said.")).toBeVisible()
  },
}
