import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"

import { GoalsPanel } from "@/components/slai/goals-panel"
import type { CheckStep } from "@/components/slai/check-progress"
import { useEditableGoals } from "./_editable-goals"
import {
  GOAL,
  INSIGHTS,
  LEGACY_GOAL,
  LEGACY_INSIGHTS,
  MULTI_GOALS,
  MULTI_INSIGHTS,
  OBJECTIVE,
} from "./_student-fixtures"

const meta: Meta<typeof GoalsPanel> = {
  title: "SLAI/GoalsPanel",
  component: GoalsPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { standardLabel: "CCSS", students: INSIGHTS, goal: GOAL },
  decorators: [
    (Story) => (
      <div className="w-full max-w-2xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof GoalsPanel>

/** Students below the bar are listed first, and the first card starts open. */
export const Default: Story = {}

function EditableGoalsDemo() {
  const goals = useEditableGoals()
  return (
    <>
      <GoalsPanel
        students={goals.checksOff ? [] : INSIGHTS}
        checkedAt="Nov 25, 2:14 PM"
        {...goals.panel}
      />
      {goals.dialog}
    </>
  )
}

/**
 * The class overview is on top. The edit button on "Session goals" opens
 * `SessionGoalsDrawer`, the new session form's goal switches: change the
 * objective, the CCSS or NGSS standards, or WIDA, during or after class.
 * The results then say the goals changed, and "Check again" re-checks the
 * students against the new goals.
 */
export const EditableGoals: Story = {
  render: () => <EditableGoalsDemo />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const sections = [
      ...canvasElement.querySelectorAll('[data-slot="section-label"]'),
    ].map((el) => el.textContent)
    await expect(sections[0]).toBe("Class overview")
    await step("Edit: switch the objective off", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Edit goals" }))
      const dialog = within(canvasElement.ownerDocument.body).getByRole(
        "dialog"
      )
      await userEvent.click(
        within(dialog).getByRole("switch", { name: "Session objective" })
      )
      await userEvent.click(
        within(dialog).getByRole("button", { name: "Save" })
      )
    })
    await expect(
      canvas.getByText("The session's goals changed since these results.")
    ).toBeVisible()
    await expect(canvas.queryByText(OBJECTIVE)).toBeNull()
    await step("Check again", async () => {
      // Once the dialog has closed, the page is in the accessibility tree again
      const checkAgain = await waitFor(() =>
        canvas.getByRole("button", { name: "Check again" })
      )
      await userEvent.click(checkAgain)
    })
    await expect(
      canvas.queryByText("The session's goals changed since these results.")
    ).toBeNull()
  },
}

/** Before the first check, the goals still show and can be edited. */
export const EditableGoalsNotChecked: Story = {
  args: {
    students: [],
    objective: OBJECTIVE,
    goals: MULTI_GOALS,
    widaChecks: true,
    onEditGoals: () => {},
    onCheck: () => {},
  },
}

/** No goals yet: the edit button sets them. */
export const NoGoals: Story = {
  args: {
    students: [],
    goal: undefined,
    onEditGoals: () => {},
    blocked: {
      title: "No goals yet",
      description:
        "Choose what this session checks students against to see each student's results.",
    },
  },
}

/** The teacher's objective heads the goal card. */
export const WithObjective: Story = { args: { objective: OBJECTIVE } }

/**
 * A session with several standards: the overview has a column per standard,
 * the goal card a description per standard (no student counts), and each student's card a verdict per
 * standard. Students sort by their weakest.
 */
export const SeveralStandards: Story = {
  args: {
    objective: OBJECTIVE,
    goals: MULTI_GOALS,
    students: MULTI_INSIGHTS,
    onEditGoals: () => {},
    checkedAt: "Nov 25, 2:14 PM",
    onCheck: () => {},
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Session goals")).toBeVisible()
    await expect(canvas.getByText(OBJECTIVE)).toBeVisible()
    await expect(
      canvas.getByRole("columnheader", { name: "CCSS 4.MD.6" })
    ).toBeVisible()
    const goalCard = within(
      canvasElement.querySelector<HTMLElement>(
        '[data-slot="session-goal-card"]'
      )!
    )
    for (const goal of [
      "Session objective",
      "CCSS 4.OA.2",
      "CCSS 4.MD.6",
      "WIDA speaking",
      "Cultural connections",
    ]) {
      await expect(goalCard.getByRole("heading", { name: goal })).toBeVisible()
    }
    // The goals are descriptions only: no student counts, no footer
    await expect(goalCard.queryByText(/\d+ of \d+/)).toBeNull()
    await expect(goalCard.queryByText(/learners? scored/)).toBeNull()
    await expect(canvas.queryByText(/Applies to every group/)).toBeNull()
  },
}

/** WIDA is the session's only goal: no standard column or badge, just each
 * student's level, or why there isn't one. */
export const OnlyWida: Story = {
  args: {
    goal: undefined,
    widaChecks: true,
    onEditGoals: () => {},
    onCheck: () => {},
    checkedAt: "Nov 25, 2:14 PM",
    students: INSIGHTS.map(({ id, name, widaLevel }) => ({
      id,
      name,
      standard: { verdict: null },
      widaLevel: widaLevel ?? {
        score: null,
        notScoredReason: "Grade not set",
      },
    })),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("columnheader", { name: "WIDA" })
    ).toBeVisible()
    await expect(
      canvas.queryByRole("columnheader", { name: "CCSS" })
    ).toBeNull()
    await expect(canvas.queryByText(/CCSS/)).toBeNull()
    await expect(
      canvas.getByRole("heading", { name: "WIDA speaking" })
    ).toBeVisible()
  },
}

/** Before the first check, with several standards. */
export const SeveralStandardsNotChecked: Story = {
  args: {
    objective: OBJECTIVE,
    goals: MULTI_GOALS,
    students: [],
    onCheck: () => {},
  },
}

/** Deprecated: the group-level note above the results. Pages leave it out;
 * the Summary tab says what the group discussed. */
export const WithGroupCallout: Story = {
  args: {
    callout:
      'Most of the group agreed on "two times as long" after Liam compared both runs out loud.',
  },
}

/** Before the first check: a button runs it. */
export const NotCheckedYet: Story = {
  args: { students: [], onCheck: () => {} },
}

function CheckingDemo() {
  const [loading, setLoading] = React.useState(true)
  return (
    <GoalsPanel
      standardLabel="CCSS"
      goal={GOAL}
      students={[]}
      loading={loading}
      onCheck={() => setLoading(true)}
    />
  )
}

/** A check is running. */
export const Checking: Story = { render: () => <CheckingDemo /> }

const PROGRESS: CheckStep[] = [
  { label: "Reading the transcript", status: "done", detail: "142 lines" },
  { label: "Matching lines to students", status: "done" },
  {
    label: "Checking 7.RP.A.2 for 4 students",
    status: "running",
    detail: "2 of 4",
  },
  { label: "Rating English on WIDA", status: "pending" },
]

/** `progress` lists a running check's steps (from the pipeline's own stages),
 * the current one shimmering. */
export const CheckingWithProgress: Story = {
  args: { students: [], loading: true, onCheck: () => {}, progress: PROGRESS },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Check progress" })
    await expect(list).toHaveTextContent(
      "Checking 7.RP.A.2 for 4 students2 of 4(in progress)"
    )
  },
}

/** Checking again: the steps show under the line below the button, above the old
 * results. */
export const CheckingAgainWithProgress: Story = {
  args: {
    loading: true,
    onCheck: () => {},
    checkedAt: "3:49 PM",
    provisional: true,
    progress: PROGRESS,
  },
}

/** Something changed since the results: they stay, with "Check again". */
export const Stale: Story = {
  args: {
    stale: "Speakers were assigned to different students since these results.",
    onCheck: () => {},
  },
}

/** Results can't be produced yet. */
export const Blocked: Story = {
  args: {
    students: [],
    goal: undefined,
    blocked: {
      title: "No standard yet",
      description:
        "Choose the standard this session works on to check each student's talk against it.",
    },
  },
}

/** In Live: provisional results, with when they were checked and how much has
 * been said since under "Check again". */
export const Live: Story = {
  args: {
    provisional: true,
    checkedAt: "10:42 AM",
    newLines: 14,
    onCheck: () => {},
  },
  play: async ({ canvas }) => {
    const checked = canvas.getByText(
      "Checked at 10:42 AM · 14 new lines since."
    )
    const button = canvas.getByRole("button", { name: "Check again" })
    await expect(checked.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      button.getBoundingClientRect().bottom
    )
  },
}

/** In Live, before the first check. */
export const LiveNotCheckedYet: Story = {
  args: { provisional: true, students: [], onCheck: () => {} },
}

/** Students without a voice sample can't be named in Live, so they get no
 * verdict. */
export const MissingVoiceSamples: Story = {
  args: {
    provisional: true,
    checkedAt: "10:42 AM",
    onCheck: () => {},
    missingSamples: ["Noah", "Sofía"],
  },
}

export const Empty: Story = { args: { students: [] } }

/** 3.10 props still work (deprecated): the old `goal` field names and
 * students with talk-time shares. */
export const LegacyProps: Story = {
  args: { goal: LEGACY_GOAL, students: LEGACY_INSIGHTS },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(GOAL.heading)).toBeVisible()
    await expect(canvas.getByText("Native English")).toBeVisible()
  },
}
