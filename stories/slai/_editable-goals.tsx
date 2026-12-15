import * as React from "react"

import type { GoalsPanel } from "@/components/slai/goals-panel"
import { SessionGoalsDrawer } from "@/components/slai/session-goals-drawer"
import {
  NO_ASSESSMENT,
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

/** A session started with every goal off */
export const NO_GOALS: SessionGoalsValue = {
  assessment: NO_ASSESSMENT,
  objective: "",
  standardCodes: [],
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
 * clears the stale note. With every goal off (`checksOff`), pages hide the
 * Goals tab.
 */
export function useEditableGoals({
  onCheck,
  initial = SAMPLE_GOALS,
}: { onCheck?: () => void; initial?: SessionGoalsValue } = {}) {
  const [value, setValue] = React.useState(initial)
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
        title: "No goals on",
        description:
          "Edit the session goals to choose what students' talk is checked against.",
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
