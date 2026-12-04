import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen } from "storybook/test"

import { StandardMultiPicker } from "@/components/slai/standard-picker"
import { STANDARDS } from "./_standard-fixtures"

const meta: Meta<typeof StandardMultiPicker> = {
  title: "SLAI/StandardMultiPicker",
  component: StandardMultiPicker,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    standards: STANDARDS,
    standardLabel: "CCSS",
    "aria-label": "Session standards",
    defaultGrade: 7,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof StandardMultiPicker>

export const Default: Story = {}

/** Chosen standards list under the trigger, each named with its set
 * ("CCSS 7.RP.2a") and removable. */
export const Chosen: Story = {
  args: { defaultValue: ["7.RP.2a", "7.RP.1"] },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("combobox")).toHaveTextContent(
      "2 CCSS standards"
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove CCSS 7.RP.1" })
    )
    await expect(canvas.getByRole("combobox")).toHaveTextContent(
      "1 CCSS standard"
    )
  },
}

/** The list stays open while picking, across grades. */
export const PickSeveral: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox"))
    await userEvent.click(await screen.findByText("7.RP.1"))
    await userEvent.click(screen.getByRole("radio", { name: "6" }))
    await userEvent.click(await screen.findByText("6.RP.1"))
    await expect(canvas.getByText("CCSS 7.RP.1")).toBeInTheDocument()
    await expect(canvas.getByText("CCSS 6.RP.1")).toBeInTheDocument()
  },
}

export const Loading: Story = { args: { standards: [], loading: true } }

/** Another standard set, e.g. NGSS for science. */
export const OtherStandardSet: Story = {
  args: { standardLabel: "NGSS", defaultValue: ["7.RP.2"] },
}

/** Controlled: the parent holds the codes. */
export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<string[]>([])
    return (
      <div className="flex flex-col gap-3">
        <StandardMultiPicker {...args} value={value} onValueChange={setValue} />
        <p className="text-xs text-muted-foreground">
          Value: {value.length ? value.join(", ") : "none"}
        </p>
      </div>
    )
  },
}
