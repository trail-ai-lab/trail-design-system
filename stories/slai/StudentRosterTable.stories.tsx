import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import type { RosterVoiceprint } from "@/components/slai/lib/roster"
import { StudentRosterTable } from "@/components/slai/student-roster-table"
import { CLASS_ROSTER } from "./_roster-fixtures"

const meta: Meta<typeof StudentRosterTable> = {
  title: "SLAI/StudentRosterTable",
  component: StudentRosterTable,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    klass: "Grade 4 Science",
    students: CLASS_ROSTER,
    onAdd: () => {},
    onEdit: () => {},
    onRemove: () => {},
    onDelete: () => {},
  },
}

export default meta
type Story = StoryObj<typeof StudentRosterTable>

export const Default: Story = {}

/** With `href`, each name links to the student's progress page. */
export const WithProgressLinks: Story = {
  args: {
    students: CLASS_ROSTER.map((s) => ({ ...s, href: `#/students/${s.id}` })),
  },
}

/** Without `sessionCount`, the Sessions column is left out. */
export const WithoutSessions: Story = {
  args: {
    students: CLASS_ROSTER.map((s) => ({ ...s, sessionCount: undefined })),
  },
}

/** Language comes only from an imported list; with none, its column is left
 * out. */
export const WithoutLanguages: Story = {
  args: {
    students: CLASS_ROSTER.map((s) => ({ ...s, language: undefined })),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("columnheader", { name: "Language" })
    ).toBeNull()
  },
}

/** A new class: the empty state's one action opens `AddStudentsDialog`. */
export const Empty: Story = { args: { students: [] } }

export const Loading: Story = { args: { students: [], loading: true } }

/** Without handlers there are no row menus or Add button (read-only). */
export const ReadOnly: Story = {
  args: {
    onAdd: undefined,
    onEdit: undefined,
    onRemove: undefined,
    onDelete: undefined,
  },
}

/**
 * With `onAddVoiceprint`, the Voiceprint column shows each student's state:
 * none, processing, ready (plays in a popover) or failed.
 */
export const WithVoiceprints: Story = {
  args: {
    students: CLASS_ROSTER.map((s, i) => ({
      ...s,
      voiceprint: [
        { status: "ready", durationSeconds: 42, recordedBy: "student" },
        { status: "processing" },
        { status: "none" },
        { status: "failed", error: "Not enough speech" },
      ][i % 4] as RosterVoiceprint,
    })),
    onAddVoiceprint: () => {},
    onDeleteVoiceprint: () => {},
    getVoiceprintAudioUrl: () =>
      Promise.reject(new Error("No audio in stories")),
  },
}
