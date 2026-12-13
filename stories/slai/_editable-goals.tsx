import * as React from "react"

import type { GoalsPanel } from "@/components/slai/goals-panel"
import { SessionGoalsDrawer } from "@/components/slai/session-goals-drawer"
import {
  sessionGoalsResult,
  type SessionGoalsResult,
  type SessionGoalsValue,
} from "@/components/slai/session-goals-fields"
import { FRAMEWORK_STANDARDS, STANDARD_FRAMEWORKS } from "./_standard-fixtures"
import { GOAL, OBJECTIVE } from "./_student-fixtures"

const LABELS: Record<string, string> = { "ccss-math": "CCSS", ngss: "NGSS" }

/** The goals the sample results were checked against */
export const SAMPLE_GOALS: SessionGoalsValue = {
  assessment: {
    enabled: true,
    objective: true,
    frameworks: ["ccss-math"],
    wida: true,
  },
  objective: OBJECTIVE,
  standardCodes: [GOAL.code],
}

const OPTIONS = {
  standards: FRAMEWORK_STANDARDS,
  standardFrameworks: STANDARD_FRAMEWORKS,
  widaChecks: true,
}

function goalOf(code: string) {
  const standard = FRAMEWORK_STANDARDS.find((s) => s.code === code)!
  return {
    heading:
      standard.framework === "ngss"
        ? `High school · ${standard.domain}`
        : `Grade ${standard.grade} · ${standard.domain}`,
    code,
    description: standard.text,
  }
}

const keyOf = (goals: SessionGoalsResult) => JSON.stringify(goals)

/**
 * A session's goals as a page story keeps them: `GoalsPanel` props (the
 * goals, the edit button, "changed since these results" once they're
 * edited) and the `SessionGoalsDrawer` that edits them. Checking again
 * clears the stale note.
 */
export function useEditableGoals({ onCheck }: { onCheck?: () => void } = {}) {
  const [value, setValue] = React.useState(SAMPLE_GOALS)
  const [open, setOpen] = React.useState(false)
  const saved = sessionGoalsResult(value, OPTIONS)
  const [checkedKey, setCheckedKey] = React.useState(() => keyOf(saved))
  const checksOff = !saved.assessment.enabled
  const labels = new Set(
    saved.standardCodes.map(
      (code) =>
        LABELS[
          FRAMEWORK_STANDARDS.find((s) => s.code === code)?.framework ?? ""
        ] ?? "CCSS"
    )
  )

  const panel = {
    standardLabel: labels.size > 1 ? "Standards" : ([...labels][0] ?? "CCSS"),
    objective: saved.objective || undefined,
    goals: saved.standardCodes.map(goalOf),
    widaChecks: saved.assessment.wida,
    onEditGoals: () => setOpen(true),
    stale:
      keyOf(saved) === checkedKey
        ? undefined
        : "The session's goals changed since these results.",
    onCheck: () => {
      setCheckedKey(keyOf(saved))
      onCheck?.()
    },
    ...(checksOff && {
      students: [],
      blocked: {
        title: "Student checks are off",
        description:
          "This session doesn't check students' talk. Edit the session goals to turn checks on.",
      },
    }),
  } satisfies Partial<React.ComponentProps<typeof GoalsPanel>>

  const dialog = (
    <SessionGoalsDrawer
      open={open}
      onOpenChange={setOpen}
      value={value}
      onSave={(_, draft) => {
        setValue(draft)
        setOpen(false)
      }}
      {...OPTIONS}
      defaultStandardGrade={4}
    />
  )
  return { panel, dialog, checksOff }
}
