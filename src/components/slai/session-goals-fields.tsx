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
  /** Whether any goal is on. Set from the goals' own switches; `false` turns
   * every goal off, whatever the rest says */
  enabled: boolean
  /** Check talk against the session objective */
  objective: boolean
  /** The standard sets switched on: `StandardFramework.id`s, or "standards"
   * for the single row shown without `standardFrameworks` */
  frameworks: string[]
  /** Rate every student's speaking on WIDA */
  wida: boolean
}

export const NO_ASSESSMENT: SessionAssessmentValue = {
  enabled: false,
  objective: false,
  frameworks: [],
  wida: false,
}

/** The goals as they count: all off while `enabled` is false */
function goalsOn(assessment: SessionAssessmentValue): SessionAssessmentValue {
  return assessment.enabled ? assessment : { ...NO_ASSESSMENT, frameworks: [] }
}

/** Sets `enabled` from the goals switched on */
function withEnabled(
  goals: Omit<SessionAssessmentValue, "enabled">
): SessionAssessmentValue {
  return {
    enabled: goals.objective || goals.frameworks.length > 0 || goals.wida,
    objective: goals.objective,
    frameworks: goals.frameworks,
    wida: goals.wida,
  }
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
 * The goals to save from `SessionGoalsFields`' value: the objective (if on),
 * the codes under the standard sets switched on, and WIDA (if `widaChecks`
 * and on). With every goal off, `assessment.enabled` is false: hide the Goals
 * tab then.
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
  const assessment = goalsOn(value.assessment)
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
    assessment: withEnabled({
      objective: assessment.objective,
      frameworks,
      wida: widaChecks && assessment.wida,
    }),
  }
}

/**
 * The standard sets switched on with no standard picked, by name ("CCSS").
 * There is nothing to check against in them, so `NewSessionForm` doesn't
 * start, and `SessionGoalsDrawer` doesn't save, until one is picked or the
 * set is switched off.
 */
export function standardsToPick(
  value: SessionGoalsValue,
  {
    standards,
    standardFrameworks,
    standardLabel = "CCSS",
  }: {
    standards?: StandardOption[]
    standardFrameworks?: StandardFramework[]
    standardLabel?: string
  }
): string[] {
  const { frameworks } = goalsOn(value.assessment)
  return standardGoalsOf(standards, standardFrameworks, standardLabel)
    .filter(
      (goal) =>
        frameworks.includes(goal.id) &&
        !goal.standards.some((s) => value.standardCodes.includes(s.code))
    )
    .map((goal) => goal.label)
}

/** "Pick a standard for CCSS, or switch it off, to start." */
export function pickStandardsText(labels: string[], action: string) {
  return labels.length === 1
    ? `Pick a standard for ${labels[0]}, or switch it off, to ${action}.`
    : `Pick a standard for ${labels.join(" and ")}, or switch them off, to ${action}.`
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
 * The session's goals, always all listed, each with its own switch: the
 * session objective (with its text), each of `standardFrameworks` (its own
 * standard picker over the `standards` with that `framework`), and WIDA
 * speaking levels with `widaChecks`. All off by default. Shared by
 * `NewSessionForm` (`goalSwitches`) and `SessionGoalsDrawer`, so a session's
 * goals are set the same way before and after class. Standards stay picked
 * while their row is off; `sessionGoalsResult` gives what to save, and
 * `standardsToPick` the sets that are on with nothing picked.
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
  description = "Turn on the goals to check what each student says against. Results show in the Goals tab, which is hidden while every goal is off.",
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
  /** Above the goals */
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
  const { objective, standardCodes } = value
  const assessment = goalsOn(value.assessment)
  const setAssessment = (next: SessionAssessmentValue) =>
    setValue({ ...value, assessment: withEnabled(next) })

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
      {description && <FieldDescription>{description}</FieldDescription>}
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
            What students should be able to say or do by the end, in your words.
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
              Every student also gets a WIDA level (1–6) for the English they
              speak, rated for their grade. Set grades on the class&apos;s
              Students page.
            </>
          }
          checked={assessment.wida}
          onCheckedChange={(on) => setAssessment({ ...assessment, wida: on })}
          disabled={disabled}
        />
      )}
    </FieldGroup>
  )
}

export { SessionGoalsFields }
