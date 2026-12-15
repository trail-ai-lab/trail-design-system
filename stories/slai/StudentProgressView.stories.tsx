import type { Meta, StoryObj } from "@storybook/react-vite"

import { StudentProgressView } from "@/components/slai/student-progress-view"
import { LIAM, ROSA, ROSA_EARLY, SESSION_LABELS } from "./_student-fixtures"

const meta: Meta<typeof StudentProgressView> = {
  title: "SLAI/StudentProgressView",
  component: StudentProgressView,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    sessionLabels: SESSION_LABELS,
    standardLabel: "CCSS",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof StudentProgressView>

export const MultilingualLearner: Story = {
  args: {
    student: ROSA,
    insight:
      "Rosa's WIDA score has climbed from 3.1 to 4.2 across four sessions, with participation holding steady.",
  },
}

export const Warning: Story = {
  args: {
    student: ROSA,
    insightVariant: "warning",
    insight:
      "Rosa's participation has dropped in the last 2 sessions. A proactive check-in is recommended.",
  },
}

/** No WIDA chart while none of their sessions were rated. */
export const NativeEnglish: Story = { args: { student: LIAM } }

/**
 * Before any assessment: no verdicts or charts except participation — the
 * header and, per session, the group, talk time and first substantive line.
 * Absent sessions stay as muted cards; a session with no assigned speaker
 * says so.
 */
export const Early: Story = {
  args: {
    student: ROSA_EARLY,
    sessionLabels: undefined,
    standardLabel: undefined,
  },
}

/** A student on the roster who hasn't been in a session yet. */
export const NoSessions: Story = {
  args: {
    student: { ...ROSA_EARLY, sessions: [] },
    sessionLabels: undefined,
    standardLabel: undefined,
  },
}
