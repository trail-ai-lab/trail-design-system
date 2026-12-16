import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { SessionGoalsDrawer } from "@/components/slai/session-goals-drawer"
import { SAMPLE_GOALS } from "./_editable-goals"
import { FRAMEWORK_STANDARDS, STANDARD_FRAMEWORKS } from "./_standard-fixtures"

// a11y: scrollable-region-focusable disabled. Upstream: the standard picker's cmdk list (Radix ScrollArea) isn't keyboard-focusable.
const A11Y = {
  config: {
    rules: [{ id: "scrollable-region-focusable", enabled: false }],
  },
}

const meta: Meta<typeof SessionGoalsDrawer> = {
  title: "SLAI/SessionGoalsDrawer",
  component: SessionGoalsDrawer,
  tags: ["autodocs"],
  parameters: { a11y: A11Y },
  args: {
    trigger: <Button variant="outline">Edit session goals</Button>,
    value: SAMPLE_GOALS,
    standards: FRAMEWORK_STANDARDS,
    standardFrameworks: STANDARD_FRAMEWORKS,
    widaChecks: true,
    defaultStandardGrade: 4,
    onSave: fn(),
  },
}

export default meta
type Story = StoryObj<typeof SessionGoalsDrawer>

/** Opened from the Goals tab: the same switches as the new session form,
 * starting from the session's goals. Save sends only what's switched on, and
 * waits while a standard set is on with no standard picked. */
export const Default: Story = {
  args: { defaultOpen: true },
  play: async ({ canvasElement, args, userEvent }) => {
    const drawer = within(canvasElement.ownerDocument.body).getByRole("dialog")
    await expect(
      within(drawer).getByRole("switch", { name: "Session objective" })
    ).toBeChecked()
    await userEvent.click(
      within(drawer).getByRole("switch", { name: "NGSS standards" })
    )
    const save = within(drawer).getByRole("button", { name: "Save" })
    await expect(save).toBeDisabled()
    await expect(
      within(drawer).getByText(
        "Pick a standard for NGSS, or switch it off, to save."
      )
    ).toBeVisible()
    await userEvent.click(
      within(drawer).getByRole("switch", { name: "NGSS standards" })
    )
    await userEvent.click(
      within(drawer).getByRole("switch", { name: "WIDA speaking levels" })
    )
    await userEvent.click(save)
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        standardCodes: SAMPLE_GOALS.standardCodes,
        assessment: expect.objectContaining({
          frameworks: ["ccss-math"],
          wida: false,
        }),
      }),
      expect.anything()
    )
  },
}

/** Saving. */
export const Saving: Story = { args: { defaultOpen: true, loading: true } }

/** Closed: a trigger opens it. */
export const WithTrigger: Story = {}
