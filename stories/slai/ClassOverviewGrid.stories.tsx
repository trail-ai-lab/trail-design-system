import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { ClassOverviewGrid } from "@/components/slai/class-overview-grid"

const meta: Meta<typeof ClassOverviewGrid> = {
  title: "SLAI/ClassOverviewGrid",
  component: ClassOverviewGrid,
  tags: ["autodocs"],
  args: {
    standardLabel: "CCSS",
    students: [
      {
        id: "mei",
        name: "Mei",
        language: "Mandarin",
        widaLevel: 3.2,
        standard: "not-yet",
      },
      {
        id: "liam",
        name: "Liam",
        language: "English",
        widaLevel: null,
        standard: "met",
      },
      {
        id: "rosa",
        name: "Rosa",
        language: "Spanish",
        widaLevel: 4.1,
        standard: "partial",
      },
      {
        id: "diego",
        name: "Diego",
        language: "Spanish",
        widaLevel: 1.9,
        standard: "not-yet",
      },
    ],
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
type Story = StoryObj<typeof ClassOverviewGrid>

/** WIDA shows each English learner's level neutrally ("3.2 · Developing");
 * a dash for native English speakers. */
export const Default: Story = {}

/** 3.11 data still works (deprecated): `wida` verdicts in color. */
export const LegacyWidaVerdicts: Story = {
  args: {
    students: [
      { id: "mei", name: "Mei", wida: "partial", standard: "not-yet" },
      { id: "liam", name: "Liam", wida: null, standard: "met" },
      { id: "rosa", name: "Rosa", wida: "met", standard: "partial" },
    ],
  },
}

export const WithoutLanguages: Story = {
  args: {
    students: [
      { id: "mei", name: "Mei", widaLevel: 3.2, standard: "not-yet" },
      { id: "liam", name: "Liam", widaLevel: null, standard: "met" },
      { id: "rosa", name: "Rosa", widaLevel: 4.1, standard: "partial" },
    ],
  },
}

/** WIDA not rated (no student has `widaLevel`): the column is hidden. */
export const StandardOnly: Story = {
  args: {
    students: [
      { id: "mei", name: "Mei", language: "Mandarin", standard: "not-yet" },
      { id: "liam", name: "Liam", language: "English", standard: "met" },
      { id: "rosa", name: "Rosa", language: "Spanish", standard: "partial" },
    ],
  },
}

/** A student with too little to judge has no standard verdict. */
export const WithNoVerdict: Story = {
  args: {
    students: [
      { id: "mei", name: "Mei", language: "Mandarin", standard: "met" },
      { id: "liam", name: "Liam", language: "English", standard: null },
      { id: "rosa", name: "Rosa", language: "Spanish", standard: "partial" },
    ],
  },
}

/** Several standards: a column per standard, from each student's
 * `standards`. */
export const SeveralStandards: Story = {
  args: {
    standardCodes: ["7.RP.1", "7.RP.2a"],
    students: [
      {
        id: "mei",
        name: "Mei",
        language: "Mandarin",
        standard: "not-yet",
        standards: { "7.RP.1": "partial", "7.RP.2a": "not-yet" },
      },
      {
        id: "liam",
        name: "Liam",
        language: "English",
        standard: "met",
        standards: { "7.RP.1": "met", "7.RP.2a": "met" },
      },
      {
        id: "noah",
        name: "Noah",
        language: "English",
        standard: null,
        standards: { "7.RP.1": null, "7.RP.2a": null },
      },
    ],
  },
}

/** Every goal: the session objective, WIDA and each standard. */
export const AllGoals: Story = {
  args: {
    standardCodes: ["7.RP.1", "7.RP.2a"],
    students: [
      {
        id: "mei",
        name: "Mei",
        language: "Mandarin",
        objective: "not-yet",
        widaLevel: 1.9,
        standard: "not-yet",
        standards: { "7.RP.1": "partial", "7.RP.2a": "not-yet" },
      },
      {
        id: "liam",
        name: "Liam",
        language: "English",
        objective: "met",
        widaLevel: null,
        standard: "met",
        standards: { "7.RP.1": "met", "7.RP.2a": "met" },
      },
      {
        id: "noah",
        name: "Noah",
        language: "English",
        objective: null,
        widaLevel: null,
        standard: null,
        standards: { "7.RP.1": null, "7.RP.2a": null },
      },
    ],
  },
  play: async ({ canvas }) => {
    const headers = canvas
      .getAllByRole("columnheader")
      .map((header) => header.textContent)
    await expect(headers).toEqual([
      "Student",
      "Objective",
      "WIDA",
      "CCSS7.RP.1",
      "CCSS7.RP.2a",
    ])
  },
}

/** In a narrow column like Live's (under 32rem): verdicts as icons, no
 * avatars, so every column fits without scrolling sideways. */
export const AllGoalsNarrow: Story = {
  ...AllGoals,
  decorators: [
    (Story) => (
      <div className="w-sm">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const table = canvasElement.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )!
    await expect(table.scrollWidth).toBeLessThanOrEqual(table.clientWidth)
    // Icons keep their names for screen readers
    await expect(canvas.getAllByRole("img", { name: "Not yet" })).toHaveLength(
      2
    )
    // WIDA is a level, never a verdict icon
    await expect(canvas.getByText("1.9")).toBeVisible()
  },
}
