import type { Meta, StoryObj } from "@storybook/react-vite"

import {
  SessionEvidenceCard,
  SessionEvidenceStrip,
} from "@/components/slai/session-evidence-strip"
import { LIAM, ROSA, ROSA_EARLY } from "./_student-fixtures"

const meta: Meta<typeof SessionEvidenceStrip> = {
  title: "SLAI/SessionEvidenceStrip",
  component: SessionEvidenceStrip,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { sessions: ROSA.sessions, standardLabel: "CCSS" },
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SessionEvidenceStrip>

export const Default: Story = {}

export const NativeEnglish: Story = { args: { sessions: LIAM.sessions } }

export const SingleCard: Story = {
  render: () => (
    <SessionEvidenceCard
      session={ROSA.sessions[2]}
      standardLabel="CCSS"
      isLatest
    />
  ),
}

/** Before assessments: talk time and first line; absent and not-yet-assigned sessions. */
export const Early: Story = {
  args: { sessions: ROSA_EARLY.sessions, standardLabel: undefined },
}
