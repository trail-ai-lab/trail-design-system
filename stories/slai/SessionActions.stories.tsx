import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { SessionActions } from "@/components/slai/session-actions"

const meta: Meta<typeof SessionActions> = {
  title: "SLAI/Shell/SessionActions",
  tags: ["autodocs"],
  component: SessionActions,
  parameters: { layout: "centered" },
}

export default meta
type Story = StoryObj<typeof SessionActions>

/** Full action set for an active session: Invite sits just before End
 * session. */
export const ActiveSession: Story = {
  args: {
    onAddActivity: () => {},
    onOpenMaterials: () => {},
    onOpenLanguageSettings: () => {},
    onInviteStudents: () => {},
    onEndSession: () => {},
  },
  play: async ({ canvas }) => {
    const names = canvas.getAllByRole("button").map((b) => b.textContent)
    await expect(names).toEqual(["Session", "Invite", "End session"])
  },
}

/**
 * Waiting for groups: no activity/language handlers, so the Session menu is
 * hidden and only Invite + End session remain.
 */
export const WaitingForGroups: Story = {
  args: {
    onInviteStudents: () => {},
    onEndSession: () => {},
  },
}

/** A single group selected: the Session menu offers to remove it, after confirming. */
export const WithGroupSelected: Story = {
  args: {
    onAddActivity: () => {},
    onOpenLanguageSettings: () => {},
    onInviteStudents: () => {},
    onEndSession: () => {},
    groupName: "Group 2",
    onRemoveGroup: () => {},
  },
}
