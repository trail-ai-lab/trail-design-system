import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, waitFor } from "storybook/test"

import { NewSessionForm } from "@/components/slai/new-session-form"
import { CLASS_MATERIALS } from "./_material-fixtures"
import {
  FRAMEWORK_STANDARDS,
  STANDARD_FRAMEWORKS,
  STANDARDS,
} from "./_standard-fixtures"
import { NewSessionWithMaterials } from "./_new-session-with-materials"

const CLASSES = [
  "Grade 4 Math",
  "Grade 4 Reading",
  "Grade 4 Science",
  "Grade 4 Social Studies",
]

// a11y: scrollable-region-focusable disabled. Upstream: Radix ScrollArea's viewport isn't keyboard-focusable.
const A11Y = {
  config: {
    rules: [{ id: "scrollable-region-focusable", enabled: false }],
  },
}

const meta: Meta<typeof NewSessionForm> = {
  title: "SLAI/NewSessionForm",
  parameters: { a11y: A11Y },
  component: NewSessionForm,
  tags: ["autodocs"],
  args: {
    classes: CLASSES,
    className: "w-full max-w-xl",
    onStartSession: fn(),
  },
}

export default meta
type Story = StoryObj<typeof NewSessionForm>

export const Default: Story = {}

export const WithClassPreselected: Story = {
  args: { defaultClass: "Grade 4 Science" },
}

export const Starting: Story = {
  args: { defaultClass: "Grade 4 Science", loading: true },
}

export const AllowNewClass: Story = {
  args: { allowNewClass: true },
}

/** A new class can't reuse an existing class's name (ignoring case and spacing). */
export const NewClassNameTaken: Story = {
  args: { allowNewClass: true },
  play: async ({ canvas, userEvent }) => {
    const [classSelect] = canvas.getAllByRole("combobox")
    await userEvent.click(classSelect)
    await userEvent.click(
      await screen.findByRole("option", { name: "+ New class" })
    )
    await userEvent.type(
      canvas.getByLabelText("New class name"),
      "grade 4 science"
    )
    await expect(
      canvas.getByText("This class already exists. Pick it from the list.")
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Start session" })
    ).toBeDisabled()
  },
}

/**
 * With `materials`, picking a class reveals an optional "Course materials"
 * section: which of the class's materials this session looks at first.
 * Grade 4 Math has none yet — the picker offers only "Upload new…".
 */
export const WithCourseMaterials: Story = {
  args: {
    defaultClass: "Grade 4 Science",
    materials: { "Grade 4 Science": CLASS_MATERIALS, "Grade 4 Math": [] },
    onUploadMaterials: () => {},
  },
}

/**
 * Before a class is picked the section still shows, so teachers know it's
 * there; the picker and Upload wait for a class.
 */
export const CourseMaterialsBeforeClass: Story = {
  args: {
    materials: { "Grade 4 Science": CLASS_MATERIALS, "Grade 4 Math": [] },
    onUploadMaterials: () => {},
  },
}

/**
 * Upload while creating the session: the Upload button (or "Upload new…" in
 * the picker) opens `UploadMaterialsSheet` for the picked class. New files
 * join the class library and are pre-selected for this session. Try Grade 4 Math,
 * which has no materials yet.
 */
export const UploadWhileCreating: Story = {
  render: (args) => (
    <NewSessionWithMaterials
      classes={args.classes}
      defaultClass="Grade 4 Science"
      className={args.className}
    />
  ),
}

/** Every form has a "Session goals" section with a free-text objective
 * (optional). */
export const WithObjective: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    defaultObjective:
      "Students explain why two fractions are equal using a drawing or a number line.",
  },
}

/** With `standards`, "CCSS standards" picks any number of standards
 * (optional) under the objective. */
export const WithStandards: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    standards: STANDARDS,
    defaultStandardGrade: 4,
  },
}

export const StandardsChosen: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    standards: STANDARDS,
    defaultObjective:
      "Students compare two fractions and explain which is greater.",
    defaultStandardCodes: ["4.NF.2", "4.NF.1"],
  },
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Start session" }))
    await expect(args.onStartSession).toHaveBeenCalledWith(
      expect.objectContaining({
        objective:
          "Students compare two fractions and explain which is greater.",
        standardCodes: ["4.NF.2", "4.NF.1"],
        standardCode: "4.NF.2",
        // Without `goalSwitches`, derived from what was given
        assessment: {
          enabled: true,
          objective: true,
          frameworks: ["standards"],
          wida: false,
        },
      })
    )
  },
}

/** With `singleStandard`, a session works on one standard at most. */
export const SingleStandard: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    standards: STANDARDS,
    singleStandard: true,
    defaultStandardCodes: ["4.NF.2"],
  },
  play: async ({ canvas, args, userEvent }) => {
    await expect(
      canvas.getByRole("combobox", { name: /CCSS standard/ })
    ).toHaveTextContent("4.NF.2")
    await userEvent.click(canvas.getByRole("button", { name: "Start session" }))
    await expect(args.onStartSession).toHaveBeenCalledWith(
      expect.objectContaining({ standardCodes: ["4.NF.2"] })
    )
  },
}

/** With `widaChecks`, "Session goals" says WIDA speaking levels are included:
 * they're automatic for every student, so there's nothing to pick. */
export const WithWida: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    standards: STANDARDS,
    defaultStandardCodes: ["4.NF.2"],
    widaChecks: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("WIDA speaking levels")).toBeVisible()
    await expect(canvas.getByText("Automatic")).toBeVisible()
  },
}

/** At a page's full width: the session on the left, languages on the right. */
export const FullWidth: Story = {
  parameters: { layout: "padded" },
  args: { ...WithWida.args, className: "w-full" },
}

/** The 3.10 single-standard props (deprecated) still work, as one chosen
 * standard. */
export const LegacySingleStandard: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    standards: STANDARDS,
    defaultStandardCode: "4.NF.2",
  },
}

export const StandardsLoading: Story = {
  args: { defaultClass: "Grade 4 Math", standards: [], standardsLoading: true },
}

/**
 * With `goalSwitches`, the teacher picks which goals this session's talk is
 * checked against. Every goal is listed, off by default; only goals switched
 * on are sent.
 */
export const GoalSwitches: Story = {
  args: {
    defaultClass: "Grade 4 Math",
    goalSwitches: true,
    widaChecks: true,
    standards: FRAMEWORK_STANDARDS,
    standardFrameworks: STANDARD_FRAMEWORKS,
    defaultStandardGrade: 4,
    defaultObjective:
      "Students compare two fractions and explain which is greater.",
  },
  play: async ({ canvas, args, userEvent, step }) => {
    const start = canvas.getByRole("button", { name: "Start session" })
    await step("Every goal is listed, off: nothing is checked", async () => {
      for (const name of [
        "Session objective",
        "CCSS standards",
        "NGSS standards",
        "WIDA speaking levels",
      ]) {
        const goal = canvas.getByRole("switch", { name })
        await expect(goal).toBeVisible()
        await expect(goal).not.toBeChecked()
      }
      await expect(
        canvas.queryByRole("switch", { name: "Check students' talk" })
      ).toBeNull()
      await userEvent.click(start)
      await expect(args.onStartSession).toHaveBeenLastCalledWith(
        expect.objectContaining({
          objective: "",
          standardCodes: [],
          standardCode: null,
          assessment: {
            enabled: false,
            objective: false,
            frameworks: [],
            wida: false,
          },
        })
      )
    })
    await step("Objective on: only the objective is sent", async () => {
      await userEvent.click(
        canvas.getByRole("switch", { name: "Session objective" })
      )
      await expect(
        canvas.getByRole("textbox", { name: "Session objective" })
      ).toBeVisible()
      await userEvent.click(start)
      await expect(args.onStartSession).toHaveBeenLastCalledWith(
        expect.objectContaining({
          objective:
            "Students compare two fractions and explain which is greater.",
          standardCodes: [],
          assessment: {
            enabled: true,
            objective: true,
            frameworks: [],
            wida: false,
          },
        })
      )
    })
    await step("Objective off again: nothing is checked", async () => {
      await userEvent.click(
        canvas.getByRole("switch", { name: "Session objective" })
      )
      await userEvent.click(start)
      await expect(args.onStartSession).toHaveBeenLastCalledWith(
        expect.objectContaining({
          objective: "",
          assessment: expect.objectContaining({ enabled: false }),
        })
      )
    })
  },
}

/** A standard set that's on needs a standard: the session can't start until
 * one is picked, or the set is switched off again. */
export const StandardNotPicked: Story = {
  args: { ...GoalSwitches.args },
  play: async ({ canvas, userEvent }) => {
    const start = canvas.getByRole("button", { name: "Start session" })
    await userEvent.click(
      canvas.getByRole("switch", { name: "NGSS standards" })
    )
    const ccss = canvas.getByRole("switch", { name: "CCSS standards" })
    await userEvent.click(ccss)
    await expect(
      canvas.getByText(
        "Pick a standard for CCSS and NGSS, or switch them off, to start."
      )
    ).toBeVisible()
    await expect(start).toBeDisabled()
    await userEvent.click(
      canvas.getByRole("switch", { name: "NGSS standards" })
    )
    await expect(start).toBeDisabled()
    await userEvent.click(
      canvas.getByRole("combobox", { name: "CCSS standards" })
    )
    await userEvent.click(
      await screen.findByRole("option", { name: /4\.NF\.2/ })
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(start).toBeEnabled())
    await userEvent.click(ccss)
    await expect(start).toBeEnabled()
    // Leave it as a teacher would see it: on, with nothing picked
    await userEvent.click(
      canvas.getByRole("switch", { name: "NGSS standards" })
    )
    await expect(start).toBeDisabled()
  },
}

/** Every goal switched on (`defaultAssessment`), with standards from both
 * sets picked. Turning a set off keeps its picks for when it's back on, but
 * leaves them out of the session. */
export const GoalSwitchesOn: Story = {
  args: {
    ...GoalSwitches.args,
    defaultAssessment: {
      enabled: true,
      objective: true,
      frameworks: ["ccss-math", "ngss"],
      wida: true,
    },
    defaultStandardCodes: ["4.NF.2", "HS-LS1-5", "4.NF.1"],
  },
  play: async ({ canvas, args, userEvent }) => {
    const ngss = canvas.getByRole("switch", { name: "NGSS standards" })
    await expect(
      canvas.getByRole("button", { name: "Remove NGSS HS-LS1-5" })
    ).toBeVisible()
    await userEvent.click(ngss)
    await expect(
      canvas.queryByRole("button", { name: "Remove NGSS HS-LS1-5" })
    ).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Start session" }))
    await expect(args.onStartSession).toHaveBeenLastCalledWith(
      expect.objectContaining({
        objective:
          "Students compare two fractions and explain which is greater.",
        standardCodes: ["4.NF.2", "4.NF.1"],
        standardCode: "4.NF.2",
        assessment: {
          enabled: true,
          objective: true,
          frameworks: ["ccss-math"],
          wida: true,
        },
      })
    )
    await userEvent.click(ngss)
    await expect(
      canvas.getByRole("button", { name: "Remove NGSS HS-LS1-5" })
    ).toBeVisible()
  },
}
