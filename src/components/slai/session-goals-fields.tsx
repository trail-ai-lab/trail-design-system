"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useControllableState } from "@/lib/use-controllable-state"
import {
  StandardMultiPicker,
  StandardPicker,
  type StandardFramework,
  type StandardOption,
} from "@/components/slai/standard-picker"

/** The goal row's id when `standards` come without `standardFrameworks` */
export const ALL_STANDARDS = "standards"

/** Which goals a session checks students' talk against */
export interface SessionAssessmentValue {
  /** The master switch: check students' talk at all */
  enabled: boolean
  /** Check talk against the session objective */
  objective: boolean
  /** The standard sets switched on: `StandardFramework.id`s, or "standards"
   * for the single row shown without `standardFrameworks` */
  frameworks: string[]
  /** Rate English learners' speaking on WIDA */
  wida: boolean
}

export const NO_ASSESSMENT: SessionAssessmentValue = {
  enabled: false,
  objective: false,
  frameworks: [],
  wida: false,
}

/** Everything the goal switches edit: the switches, the objective's text
 * and the standards picked (kept while their row is off) */
export interface SessionGoalsValue {
  assessment: SessionAssessmentValue
  objective: string
  standardCodes: string[]
}

/** The goals to save: only what's switched on */
export interface SessionGoalsResult {
  /** "" when the objective is off or empty */
  objective: string
  /** The codes picked under the standard sets switched on */
  standardCodes: string[]
  assessment: SessionAssessmentValue
}

/** One standards row: a framework, or every standard */
interface StandardGoal {
  id: string
  label: string
  description?: string
  standards: StandardOption[]
}

function standardGoalsOf(
  standards: StandardOption[] | undefined,
  standardFrameworks: StandardFramework[] | undefined,
  standardLabel: string
): StandardGoal[] {
  if (!standards) return []
  if (!standardFrameworks)
    return [{ id: ALL_STANDARDS, label: standardLabel, standards }]
  return standardFrameworks.map((framework) => ({
    id: framework.id,
    label: framework.label,
    description: framework.description,
    standards: standards.filter((s) => s.framework === framework.id),
  }))
}

/** Which goal row each code is picked in */
function goalOfCodes(goals: StandardGoal[]) {
  const goalOfCode = new Map<string, string>()
  for (const goal of goals) {
    for (const s of goal.standards) goalOfCode.set(s.code, goal.id)
  }
  return goalOfCode
}

/**
 * The goals to save from `SessionGoalsFields`' value: with the master switch
 * off, nothing; otherwise the objective (if on), the codes under the
 * standard sets switched on, and WIDA (if `widaChecks` and on).
 */
export function sessionGoalsResult(
  value: SessionGoalsValue,
  {
    standards,
    standardFrameworks,
    widaChecks = false,
  }: {
    standards?: StandardOption[]
    standardFrameworks?: StandardFramework[]
    widaChecks?: boolean
  }
): SessionGoalsResult {
  const { assessment } = value
  if (!assessment.enabled) {
    return {
      objective: "",
      standardCodes: [],
      assessment: { ...NO_ASSESSMENT, frameworks: [] },
    }
  }
  const goals = standardGoalsOf(standards, standardFrameworks, "")
  const goalOfCode = goalOfCodes(goals)
  const frameworks = goals
    .map((goal) => goal.id)
    .filter((id) => assessment.frameworks.includes(id))
  return {
    objective: assessment.objective ? value.objective.trim() : "",
    standardCodes: standards
      ? value.standardCodes.filter((code) =>
          frameworks.includes(goalOfCode.get(code) ?? "")
        )
      : [],
    assessment: {
      enabled: true,
      objective: assessment.objective,
      frameworks,
      wida: widaChecks && assessment.wida,
    },
  }
}

/** A goal with its own switch; what it needs shows once it's on */
function GoalSwitch({
  id,
  title,
  description,
  checked,
  onCheckedChange,
  disabled,
  children,
}: {
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  children?: React.ReactNode
}) {
  return (
    <div data-slot="goal-switch" className="flex flex-col gap-3">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor={id}>{title}</FieldLabel>
          {description && (
            <FieldDescription id={`${id}-description`}>
              {description}
            </FieldDescription>
          )}
        </FieldContent>
        <Switch
          id={id}
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          aria-describedby={description ? `${id}-description` : undefined}
        />
      </Field>
      {checked && children}
    </div>
  )
}

/**
 * The session's goals as switches: a master "Check students' talk" switch,
 * then one per goal — the session objective (with its text), each of
 * `standardFrameworks` (its own standard picker over the `standards` with
 * that `framework`), and WIDA speaking levels with `widaChecks`. Shared by
 * `NewSessionForm` (`goalSwitches`) and `SessionGoalsDrawer`, so a session's
 * goals are set the same way before and after class. Standards stay picked
 * while their row is off; `sessionGoalsResult` gives what to save.
 */
function SessionGoalsFields({
  value: valueProp,
  defaultValue,
  onValueChange,
  standards,
  standardFrameworks,
  standardLabel = "CCSS",
  standardsLoading = false,
  singleStandard = false,
  widaChecks = false,
  defaultStandardGrade,
  onStandardGradeChange,
  description = "Checks what each student says against the goals you turn on. Results show in the live session and the session review.",
  disabled = false,
  className,
}: {
  value?: SessionGoalsValue
  defaultValue?: Partial<SessionGoalsValue>
  onValueChange?: (value: SessionGoalsValue) => void
  /** Every standard teachers can pick, each with its `framework` when
   * `standardFrameworks` is given */
  standards?: StandardOption[]
  /** One row per standard set; without it, one row for all `standards` */
  standardFrameworks?: StandardFramework[]
  /** The single row's name without `standardFrameworks`, e.g. "CCSS" */
  standardLabel?: string
  standardsLoading?: boolean
  /** One standard per row instead of any number */
  singleStandard?: boolean
  /** Adds the WIDA speaking levels switch */
  widaChecks?: boolean
  /** The grade the standard pickers open on */
  defaultStandardGrade?: number
  onStandardGradeChange?: (grade: number) => void
  /** Under the master switch */
  description?: React.ReactNode
  disabled?: boolean
  className?: string
}) {
  const uid = React.useId()
  const [value, setValue] = useControllableState<SessionGoalsValue>({
    value: valueProp,
    defaultValue: {
      assessment: { ...NO_ASSESSMENT, ...defaultValue?.assessment },
      objective: defaultValue?.objective ?? "",
      standardCodes: defaultValue?.standardCodes ?? [],
    },
    onChange: onValueChange,
  })
  const { assessment, objective, standardCodes } = value
  const setAssessment = (next: SessionAssessmentValue) =>
    setValue({ ...value, assessment: next })

  const standardGoals = standardGoalsOf(
    standards,
    standardFrameworks,
    standardLabel
  )
  const goalOfCode = goalOfCodes(standardGoals)
  const setGoalCodes = (goalId: string, next: string[]) => {
    const kept = standardCodes.filter(
      (code) => goalOfCode.get(code) !== goalId || next.includes(code)
    )
    setValue({
      ...value,
      standardCodes: [...kept, ...next.filter((code) => !kept.includes(code))],
    })
  }
  const toggleFramework = (goalId: string, on: boolean) =>
    setAssessment({
      ...assessment,
      frameworks: on
        ? [...assessment.frameworks.filter((id) => id !== goalId), goalId]
        : assessment.frameworks.filter((id) => id !== goalId),
    })

  return (
    <FieldGroup
      data-slot="session-goals-fields"
      className={cn("gap-4", className)}
    >
      <GoalSwitch
        id={`${uid}-goal-enabled`}
        title="Check students' talk"
        description={description}
        checked={assessment.enabled}
        onCheckedChange={(enabled) => setAssessment({ ...assessment, enabled })}
        disabled={disabled}
      >
        <FieldGroup className="gap-4 border-l pl-4">
          <GoalSwitch
            id={`${uid}-goal-objective`}
            title="Session objective"
            description="A goal in your own words."
            checked={assessment.objective}
            onCheckedChange={(on) =>
              setAssessment({ ...assessment, objective: on })
            }
            disabled={disabled}
          >
            <Field>
              <Textarea
                id={`${uid}-objective`}
                aria-label="Session objective"
                aria-describedby={`${uid}-objective-description`}
                placeholder="e.g., Students explain why two fractions are equal using a drawing or a number line."
                value={objective}
                onChange={(event) =>
                  setValue({ ...value, objective: event.target.value })
                }
                disabled={disabled}
                className="min-h-20"
              />
              <FieldDescription id={`${uid}-objective-description`}>
                What students should be able to say or do by the end, in your
                words.
              </FieldDescription>
            </Field>
          </GoalSwitch>
          {standardGoals.map((goal) => {
            const pickerId = `${uid}-goal-${goal.id}-standards`
            const goalCodes = standardCodes.filter(
              (code) => goalOfCode.get(code) === goal.id
            )
            const name = `${goal.label} ${singleStandard ? "standard" : "standards"}`
            return (
              <GoalSwitch
                key={goal.id}
                id={`${uid}-goal-${goal.id}`}
                title={name}
                description={
                  goal.description ??
                  (singleStandard
                    ? "The one standard the session works on."
                    : "Pick as many as the session works on.")
                }
                checked={assessment.frameworks.includes(goal.id)}
                onCheckedChange={(on) => toggleFramework(goal.id, on)}
                disabled={disabled}
              >
                {singleStandard ? (
                  <StandardPicker
                    id={pickerId}
                    aria-label={name}
                    standards={goal.standards}
                    loading={standardsLoading}
                    value={goalCodes[0] ?? null}
                    onValueChange={(code) =>
                      setGoalCodes(goal.id, code ? [code] : [])
                    }
                    noneLabel="No standard"
                    defaultGrade={defaultStandardGrade}
                    onGradeChange={onStandardGradeChange}
                    disabled={disabled}
                  />
                ) : (
                  <StandardMultiPicker
                    id={pickerId}
                    aria-label={name}
                    standards={goal.standards}
                    standardLabel={goal.label}
                    loading={standardsLoading}
                    value={goalCodes}
                    onValueChange={(codes) => setGoalCodes(goal.id, codes)}
                    defaultGrade={defaultStandardGrade}
                    onGradeChange={onStandardGradeChange}
                    disabled={disabled}
                  />
                )}
              </GoalSwitch>
            )
          })}
          {widaChecks && (
            <GoalSwitch
              id={`${uid}-goal-wida`}
              title="WIDA speaking levels"
              description={
                <>
                  English learners also get a WIDA level (1–6) for the English
                  they speak, rated for their grade. Mark who is an English
                  learner on the class&apos;s Students page.
                </>
              }
              checked={assessment.wida}
              onCheckedChange={(on) =>
                setAssessment({ ...assessment, wida: on })
              }
              disabled={disabled}
            />
          )}
        </FieldGroup>
      </GoalSwitch>
    </FieldGroup>
  )
}

export { SessionGoalsFields }
