import type { Meta, StoryObj } from "@storybook/react-vite"

import { SessionGoalsFields } from "@/components/slai/session-goals-fields"
import { SAMPLE_GOALS } from "./_editable-goals"
import { FRAMEWORK_STANDARDS, STANDARD_FRAMEWORKS } from "./_standard-fixtures"

const meta: Meta<typeof SessionGoalsFields> = {
  title: "SLAI/SessionGoalsFields",
  component: SessionGoalsFields,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    standards: FRAMEWORK_STANDARDS,
    standardFrameworks: STANDARD_FRAMEWORKS,
    widaChecks: true,
    defaultStandardGrade: 4,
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
type Story = StoryObj<typeof SessionGoalsFields>

/** Off by default, as on the new session form. */
export const Default: Story = {}

/** A session's goals: checks on, the objective, a CCSS standard and WIDA. */
export const WithGoals: Story = { args: { defaultValue: SAMPLE_GOALS } }

/** Every set's picker takes one standard. */
export const SingleStandard: Story = {
  args: { defaultValue: SAMPLE_GOALS, singleStandard: true },
}

export const Disabled: Story = {
  args: { defaultValue: SAMPLE_GOALS, disabled: true },
}
