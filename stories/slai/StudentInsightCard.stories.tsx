import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { StudentInsightCard } from "@/components/slai/student-insight-card"
import { INSIGHTS, LEGACY_INSIGHTS, MULTI_INSIGHTS } from "./_student-fixtures"

const meta: Meta<typeof StudentInsightCard> = {
  title: "SLAI/StudentInsightCard",
  component: StudentInsightCard,
  tags: ["autodocs"],
  args: { standardLabel: "CCSS", standardCode: "4.OA.2" },
  decorators: [
    (Story) => (
      <div className="w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof StudentInsightCard>

/** "Not yet": emphasized border. Open, with a translated quote. */
export const NeedsAttention: Story = {
  args: { student: INSIGHTS[0], defaultOpen: true },
}

/** "Met", with two quotes, academic terms and a next step. Open, the
 * standard has its own section (verdict, reasoning, quotes), then the
 * academic language. */
export const Met: Story = {
  args: { student: INSIGHTS[1], defaultOpen: true },
  play: async ({ canvas }) => {
    for (const title of ["CCSS 4.OA.2", "Academic language used"]) {
      await expect(canvas.getByRole("heading", { name: title })).toBeVisible()
    }
    await expect(canvas.getByText("Next step")).toBeVisible()
  },
}

/** Every goal: the objective, each standard with its own quotes, WIDA, a
 * cultural connection (the globe in the row) and the academic language,
 * each in its own section. The standards badge shows the weakest. */
export const AllGoals: Story = {
  args: { student: MULTI_INSIGHTS[2], defaultOpen: true },
  play: async ({ canvas }) => {
    for (const title of [
      "Session objective",
      "CCSS 4.OA.2",
      "CCSS 4.MD.6",
      "WIDA speaking",
      "Cultural connection",
      "Academic language used",
    ]) {
      await expect(canvas.getByRole("heading", { name: title })).toBeVisible()
    }
    await expect(canvas.getByText(/el puesto de mi abuela/)).toBeVisible()
    await expect(
      canvas.getByText("Made a cultural connection")
    ).toBeInTheDocument()
  },
}

/** Several standards, with no cultural connection; each standard has
 * its own verdict, reasoning and quotes. */
export const SeveralStandards: Story = {
  args: { student: MULTI_INSIGHTS[0], defaultOpen: true },
  play: async ({ canvas }) => {
    for (const title of ["CCSS 4.OA.2", "CCSS 4.MD.6"]) {
      await expect(canvas.getByRole("heading", { name: title })).toBeVisible()
    }
  },
}

/** Academic language was looked for but none was heard. */
export const NoAcademicLanguage: Story = {
  args: {
    student: { ...INSIGHTS[2], academicTerms: [] },
    defaultOpen: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("None heard this time.")).toBeVisible()
  },
}

export const Collapsed: Story = { args: { student: INSIGHTS[2] } }

/** A WIDA level shows beside the standard's when it's rated too. */
export const WithWida: Story = {
  args: { student: INSIGHTS[2], defaultOpen: true },
}

/** An English learner's WIDA level, shown neutrally (a level, not a
 * verdict): each criterion with its level and the student's English words,
 * and the functions heard. WIDA never adds the "Not yet" border. */
export const WidaCriteria: Story = {
  args: { student: MULTI_INSIGHTS[2], defaultOpen: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("WIDA · 4.2 Expanding")).toBeVisible()
    await expect(canvas.getByText("Level 4.2 · Expanding")).toBeVisible()
    await expect(canvas.getByText("Cohesion of language")).toBeVisible()
    await expect(
      canvas.getByText("Language functions heard: Explain, Argue")
    ).toBeVisible()
  },
}

/** Not scored: fewer than 3 criteria rated. The badge and section say why,
 * and the rated criteria still show. */
export const WidaNotScored: Story = {
  args: {
    student: {
      ...MULTI_INSIGHTS[0],
      objective: undefined,
      widaLevel: {
        score: null,
        notScoredReason: "Too few criteria rated",
        gradeCluster: "4–5",
        criteria: MULTI_INSIGHTS[0].widaLevel?.criteria?.slice(2),
      },
    },
    defaultOpen: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("WIDA · Too few criteria rated")
    ).toBeVisible()
    await expect(canvas.getByText(/Not enough English to rate/)).toBeVisible()
  },
}

/** 3.11 data still works (deprecated): `wida` with a verdict shows as a
 * verdict-colored badge. */
export const LegacyWidaVerdict: Story = {
  args: {
    student: {
      ...INSIGHTS[2],
      widaLevel: undefined,
      wida: { verdict: "partial", score: 3.2 },
    },
  },
}

/** No verdict: the badge says why, and with nothing to show the card
 * doesn't open. */
export const NoVerdict: Story = {
  args: { student: INSIGHTS[3] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("CCSS · Said too little to judge")
    ).toBeVisible()
    await expect(canvas.getByRole("button")).toBeDisabled()
  },
}

/** 3.10 data still works (deprecated): a single `transcriptQuote` shows as
 * the quote, and `wida: null` shows "Native English". There's no
 * participation bar. */
export const LegacyData: Story = {
  args: { student: LEGACY_INSIGHTS[0], defaultOpen: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("progressbar")).toBeNull()
    await expect(
      canvas.getByText(/two times as long on the low ramp/)
    ).toBeVisible()
    await expect(canvas.getByText("Cultural connection")).toBeVisible()
  },
}

export const LegacyNativeEnglish: Story = {
  args: { student: LEGACY_INSIGHTS[1] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Native English")).toBeVisible()
  },
}
