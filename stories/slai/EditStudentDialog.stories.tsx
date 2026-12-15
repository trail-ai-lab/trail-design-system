import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent } from "storybook/test"

import { EditStudentDialog } from "@/components/slai/edit-student-dialog"
import { CLASS_ROSTER } from "./_roster-fixtures"

const DIEGO = CLASS_ROSTER.find((s) => s.id === "diego")!

const meta: Meta<typeof EditStudentDialog> = {
  title: "SLAI/EditStudentDialog",
  component: EditStudentDialog,
  tags: ["autodocs"],
  args: {
    open: true,
    onOpenChange: () => {},
    onSubmit: fn(),
    student: DIEGO,
  },
}

export default meta
type Story = StoryObj<typeof EditStudentDialog>

/** Name, other spellings and grade. Language and English learner status
 * aren't asked for; saved values are submitted unchanged. */
export const Default: Story = {
  play: async ({ args }) => {
    await expect(screen.queryByLabelText(/Language/)).toBeNull()
    await expect(screen.queryByRole("radio")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    await expect(args.onSubmit).toHaveBeenCalledWith({
      name: "Diego",
      aliases: ["Dieguito"],
      grade: "4",
      language: "Spanish",
      englishLearner: null,
      isNativeEnglish: false,
    })
  },
}

/** A student saved earlier as an English learner stays one after an edit. */
export const KeepsSavedEnglishStatus: Story = {
  args: { student: { ...DIEGO, isNativeEnglish: false } },
  play: async ({ args }) => {
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ englishLearner: true, isNativeEnglish: false })
    )
  },
}

/** No grade yet; Kindergarten to Grade 12 to pick from. */
export const NoGrade: Story = {
  args: { student: { ...DIEGO, grade: undefined } },
}

/** A grade saved another way stays in the list as it is. */
export const OtherGrade: Story = {
  args: { student: { ...DIEGO, grade: "Grade 7" } },
  play: async () => {
    await expect(
      screen.getByRole("combobox", { name: /Grade/ })
    ).toHaveTextContent("Grade 7")
  },
}

export const Saving: Story = { args: { loading: true } }
