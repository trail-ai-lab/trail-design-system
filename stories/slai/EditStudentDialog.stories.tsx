import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent } from "storybook/test"

import { EditStudentDialog } from "@/components/slai/edit-student-dialog"
import { PHYSICS_ROSTER } from "./_roster-fixtures"

const MEI = PHYSICS_ROSTER.find((s) => s.id === "mei")!

const meta: Meta<typeof EditStudentDialog> = {
  title: "SLAI/EditStudentDialog",
  component: EditStudentDialog,
  tags: ["autodocs"],
  args: {
    open: true,
    onOpenChange: () => {},
    onSubmit: fn(),
    student: MEI,
  },
}

export default meta
type Story = StoryObj<typeof EditStudentDialog>

/** English learner status not set: saving keeps it unset (`null`), never
 * "not a native speaker". */
export const Default: Story = {
  play: async ({ args }) => {
    await expect(screen.getByRole("radio", { name: "Not set" })).toBeChecked()
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ grade: "3", englishLearner: null })
    )
  },
}

/** An English learner: the one case that gets a WIDA level. */
export const EnglishLearner: Story = {
  args: { student: { ...MEI, isNativeEnglish: false } },
  play: async ({ args }) => {
    await expect(
      screen.getByRole("radio", { name: "English learner" })
    ).toBeChecked()
    await userEvent.click(
      screen.getByRole("radio", { name: "Native English speaker" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ englishLearner: false, isNativeEnglish: true })
    )
  },
}

/** A native English speaker with no other spellings. */
export const NativeEnglish: Story = {
  args: { student: PHYSICS_ROSTER.find((s) => s.id === "liam")! },
}

/** No grade yet; Kindergarten to Grade 12 to pick from. */
export const NoGrade: Story = {
  args: { student: { ...MEI, grade: undefined } },
}

/** A grade saved another way stays in the list as it is. */
export const OtherGrade: Story = {
  args: { student: { ...MEI, grade: "Grade 7" } },
  play: async () => {
    await expect(
      screen.getByRole("combobox", { name: /Grade/ })
    ).toHaveTextContent("Grade 7")
  },
}

export const Saving: Story = { args: { loading: true } }
