import type { Meta, StoryObj } from "@storybook/react-vite"

import { SessionGoalCard } from "@/components/slai/session-goal-card"

const meta: Meta<typeof SessionGoalCard> = {
  title: "SLAI/SessionGoalCard",
  component: SessionGoalCard,
  tags: ["autodocs"],
  args: {
    standardCode: "3.OA.A.2",
    languageObjective:
      'Explain how to share items equally using "each" and "the same".',
    standardDescription:
      "Interpret whole-number quotients as the number of objects in each share.",
    counts: { met: 2, partial: 1, notYet: 1, total: 4 },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SessionGoalCard>

export const Default: Story = {}

/** The objective, then several standards, each with its own tally. */
export const SeveralStandards: Story = {
  args: {
    languageObjective: undefined,
    standardCode: undefined,
    standardDescription: undefined,
    objective:
      "Students decide whether a recipe table is proportional and explain what the constant means.",
    standardLabel: "CCSS",
    standards: [
      {
        code: "7.RP.1",
        heading: "Grade 7 · Ratios and Proportional Relationships",
        description: "Compute unit rates associated with ratios of fractions.",
        counts: { met: 2, partial: 1, notYet: 0, total: 4 },
      },
      {
        code: "7.RP.2a",
        heading: "Grade 7 · Ratios and Proportional Relationships",
        description:
          "Decide whether two quantities are in a proportional relationship.",
        counts: { met: 1, partial: 1, notYet: 1, total: 4 },
      },
    ],
    counts: { met: 1, partial: 1, notYet: 1, total: 4 },
  },
}

/** Every kind of goal: the objective and each standard with tallies, WIDA
 * and cultural connections. */
export const AllGoals: Story = {
  args: {
    ...SeveralStandards.args,
    objectiveCounts: { met: 1, partial: 1, notYet: 1, total: 4 },
    wida: { scored: 2, average: 3.15 },
    culturalConnections: { students: 1, total: 4 },
  },
}

/** Descriptions only, as `GoalsPanel` shows it: no tallies. */
export const WithoutTallies: Story = {
  args: {
    ...SeveralStandards.args,
    standards: SeveralStandards.args?.standards?.map((standard) => ({
      ...standard,
      counts: undefined,
    })),
    counts: undefined,
    wida: {},
    culturalConnections: {},
  },
}

/** Collapsed: the objective and a badge per goal. */
export const AllGoalsCollapsed: Story = {
  args: { ...AllGoals.args, defaultOpen: false },
}

export const Collapsed: Story = { args: { defaultOpen: false } }

/** Zero "partial" / "not yet" counts are left out of the tally. */
export const AllMet: Story = {
  args: { counts: { met: 4, partial: 0, notYet: 0, total: 4 } },
}
