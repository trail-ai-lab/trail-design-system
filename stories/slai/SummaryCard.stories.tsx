import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn } from "storybook/test"

import {
  SummaryCard,
  type SummaryVersion,
} from "@/components/slai/summary-card"

const meta: Meta<typeof SummaryCard> = {
  title: "SLAI/SummaryCard",
  component: SummaryCard,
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
type Story = StoryObj<typeof SummaryCard>

export const Empty: Story = {
  args: { scopeLabel: "Group 1" },
}

/** In a tall panel (Live, review): the empty state sits in the middle. */
export const EmptyInPanel: Story = {
  args: { scopeLabel: "Group 1", className: "h-120" },
}

/** Session review: "Summarize" covers the whole session. */
export const WithSummary: Story = {
  args: {
    scopeLabel: "Group 1",
    summary:
      "Group 1 is testing how ramp angle affects ball speed. They connected steeper ramps to greater acceleration and are designing a three-angle comparison.",
    onRegenerate: () => {},
  },
}

export const AllGroups: Story = {
  args: {
    scopeLabel: "All groups",
    summary:
      "Both groups are investigating how ramp angle affects ball speed. Group 1 is timing runs across three angles; Group 2 is establishing a flat baseline first.",
    onRegenerate: () => {},
  },
}

/** Before any text arrives, a shimmer says what's happening. */
export const Loading: Story = {
  args: { scopeLabel: "Group 1", loading: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("Summarizing what Group 1 discussed…")
    ).toBeInTheDocument()
  },
}

/** `streaming`: the summary shows as it's written; Summarize waits. */
export const Streaming: Story = {
  args: {
    scopeLabel: "Group 1",
    streaming: true,
    onRegenerate: () => {},
    summary:
      "Group 1 is testing how ramp angle affects ball speed. They connected steeper ramps",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Summarize" })
    ).toBeDisabled()
  },
}

/** Live: the one button summarizes what was said since the latest check-in or
 * summary. The whole session is summarized in Session review. */
export const WithCheckIn: Story = {
  args: {
    scopeLabel: "Group 1",
    summary: "Group 1 is comparing ramp angles.",
    range: "since-checkin",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "10:42 AM",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Summarize since 10:42 AM" })
    ).toBeEnabled()
    await expect(canvas.queryByRole("button", { name: "Summarize" })).toBeNull()
  },
}

/** Live, before any check-in or summary: the button covers everything so far. */
export const LiveFirstSummary: Story = {
  args: { scopeLabel: "Group 1", onSummarizeSinceCheckIn: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Summarize" }))
    await expect(args.onSummarizeSinceCheckIn).toHaveBeenCalledTimes(1)
  },
}

/** Nothing was said since the check-in, so there is nothing to summarize yet. */
export const NothingNewSinceCheckIn: Story = {
  args: {
    scopeLabel: "Group 1",
    summary: "Group 1 is comparing ramp angles.",
    range: "whole-session",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "10:42 AM",
    noNewLines: true,
  },
}

/** In All groups, groups can have different check-in times. */
export const EachGroupsCheckIn: Story = {
  args: {
    scopeLabel: "All groups",
    since: "each group's last check-in",
    summary:
      "- Group 1 moved on to graphing\n- Group 2 is still building ramps",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "each group's last check-in",
  },
}

export const SinceCheckin: Story = {
  args: {
    scopeLabel: "Group 1",
    since: "10:42 AM",
    summary:
      "- Compared three ramp angles\n- Connected steeper ramps to faster balls\n- Still deciding how to measure speed",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "10:42 AM",
  },
}

export const ThinSummary: Story = {
  args: {
    scopeLabel: "Group 2",
    since: "10:55 AM",
    thinSummaryTurns: 3,
    summary: "Group 2 has only just started discussing friction.",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "10:42 AM",
  },
}

export const WithEarlierPhases: Story = {
  args: {
    scopeLabel: "Group 1",
    since: "10:55 AM",
    summary: "- Moved on to graphing speed against angle",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "10:42 AM",
    earlierPhases: [
      {
        id: "p2",
        checkinAt: "10:55 AM",
        summary: "- Built the ramps\n- Agreed on three test angles",
      },
      {
        id: "p1",
        checkinAt: "10:42 AM",
        summary: "Group 1 brainstormed what could affect ball speed.",
      },
    ],
  },
}

const VERSIONS: SummaryVersion[] = [
  {
    id: "v3",
    label: "Oct 9, 3:42 PM",
    summary:
      "- Compared three ramp angles\n- Connected steeper ramps to faster balls\n- Planned a trial with heavier balls",
  },
  {
    id: "v2",
    label: "Oct 9, 3:30 PM",
    summary:
      "- Compared three ramp angles\n- Still deciding how to measure speed",
  },
  {
    id: "v1",
    label: "Oct 9, 3:18 PM",
    summary: "Group 1 brainstormed what could affect ball speed.",
  },
]

/** Each generate is saved: the history menu (clock icon) lists them, newest first. */
export const WithHistory: Story = {
  args: {
    scopeLabel: "Group 1",
    summary: VERSIONS[0].summary,
    versions: VERSIONS,
    onRegenerate: () => {},
  },
}

/** An earlier version is shown with when it was made and a way back to the latest. */
export const EarlierVersion: Story = {
  args: { ...WithHistory.args, defaultVersionId: "v2" },
}

/** A summary of the whole session: the badge says so. */
export const WholeSession: Story = {
  args: {
    scopeLabel: "Group 1",
    range: "whole-session",
    summary:
      "- Built the ramps and agreed on three angles\n- Compared the angles and connected steepness to speed\n- Moved on to graphing speed against angle",
    onRegenerate: () => {},
  },
}

/** Since-check-in and whole-session summaries share one history. */
export const MixedHistory: Story = {
  args: {
    scopeLabel: "Group 1",
    since: "3:30 PM",
    summary: "- Moved on to graphing speed against angle",
    onSummarizeSinceCheckIn: () => {},
    lastCheckIn: "10:42 AM",
    versions: [
      {
        ...VERSIONS[0],
        summary: "- Moved on to graphing speed against angle",
        description: "Since check-in",
      },
      { ...VERSIONS[1], description: "Whole session" },
      { ...VERSIONS[2], description: "Since check-in" },
    ],
  },
}
