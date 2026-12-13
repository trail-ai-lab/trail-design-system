"use client"

import * as React from "react"
import {
  PencilIcon,
  RefreshCwIcon,
  SparklesIcon,
  TargetIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { SectionLabel } from "@/components/patterns/section-label"
import { CheckProgress, type CheckStep } from "@/components/slai/check-progress"
import { ClassOverviewGrid } from "@/components/slai/class-overview-grid"
import { InsightCallout } from "@/components/slai/insight-callout"
import {
  SessionGoalCard,
  type GoalCounts,
} from "@/components/slai/session-goal-card"
import {
  StudentInsightCard,
  studentCardId,
  type StudentEvidence,
  type StudentInsight,
} from "@/components/slai/student-insight-card"

const ORDER = { "not-yet": 0, partial: 1, met: 2 } as const

/** The session's standard, as `GoalsPanel` shows it. */
export interface GoalsPanelGoal {
  /** e.g. "Grade 7 · Ratios and Proportional Relationships" */
  heading: string
  code: string
  description: string
}

/** @deprecated The 3.10 shape of `GoalsPanel`'s `goal`; use `GoalsPanelGoal`. */
export interface LegacyGoalsPanelGoal {
  languageObjective: string
  standardCode: string
  standardDescription: string
}

function toGoal(goal?: GoalsPanelGoal | LegacyGoalsPanelGoal) {
  if (!goal || "heading" in goal) return goal
  return {
    heading: goal.languageObjective,
    code: goal.standardCode,
    description: goal.standardDescription,
  }
}

/** Not yet → Partial → Met → no verdict, then by name. */
function sortStudents(students: StudentInsight[]) {
  return [...students].sort(
    (a, b) =>
      (a.standard.verdict ? ORDER[a.standard.verdict] : 3) -
        (b.standard.verdict ? ORDER[b.standard.verdict] : 3) ||
      a.name.localeCompare(b.name)
  )
}

/** Students per outcome, from the verdicts given. */
function countVerdicts(
  verdicts: Array<StudentInsight["standard"]["verdict"]>
): GoalCounts {
  return {
    total: verdicts.length,
    met: verdicts.filter((v) => v === "met").length,
    partial: verdicts.filter((v) => v === "partial").length,
    notYet: verdicts.filter((v) => v === "not-yet").length,
  }
}

/** "Annu", "Annu and Mei", "Annu, Mei and Liam". */
function joinNames(names: string[]) {
  return names.length <= 1
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

/**
 * Each student's progress on the session's goals: when the results were
 * checked and "Check again" on top, then the class overview, a card per
 * student with anyone below the bar first, and last the session goals (the
 * teacher's objective, each standard, WIDA and cultural connections, each
 * with its tally when students have those results).
 * `onEditGoals` adds an "Edit goals" button to "Session goals" that opens
 * `SessionGoalsDrawer`, so goals can be changed during or after class and
 * the students checked again. With several standards (`goals`),
 * the overview has a column per standard, the goal card a tally per
 * standard, and each student's card a verdict per standard (from
 * `StudentInsight.standards`); students sort by their overall verdict. Used
 * as the Goals tab in Session review (one recording) and in Live (what each
 * group has said so far).
 *
 * Without results it shows why (`blocked`) or a "Check students" button
 * (`onCheck`). While a check runs (`loading`), `progress` lists its steps
 * ("Reading the transcript", "Checking 4.OA.2 for 4 students"…) so a long
 * check shows where it is. `provisional` marks Live results: the line on top says when
 * they were checked and how many lines came in since (`newLines`).
 */
function GoalsPanel({
  students,
  standardLabel,
  goal: goalProp,
  goals: goalsProp,
  objective,
  widaChecks = false,
  onEditGoals,
  standardPicker,
  callout,
  blocked,
  onCheck,
  loading = false,
  progress,
  stale,
  checkedAt,
  newLines,
  provisional = false,
  missingSamples = [],
  onPlayEvidence,
  className,
}: {
  /** Students with results; empty before the first check */
  students: StudentInsight[]
  /** Name of the standard being measured, e.g. "CCSS" */
  standardLabel: string
  /** The session's standard. The 3.10 shape (`languageObjective`,
   * `standardCode`, `standardDescription`) still works but is deprecated. */
  goal?: GoalsPanelGoal | LegacyGoalsPanelGoal
  /** The session's standards, when it works on several; takes the place of
   * `goal` */
  goals?: GoalsPanelGoal[]
  /** The session objective, in the teacher's words; heads the goal card */
  objective?: string
  /** The session rates English learners on WIDA: listed as a goal before
   * any results */
  widaChecks?: boolean
  /** Adds "Edit goals" to "Session goals"; open `SessionGoalsDrawer` */
  onEditGoals?: () => void
  /** @deprecated Use `onEditGoals` with `SessionGoalsDrawer`, which edits
   * every goal the way the new session form sets them. */
  standardPicker?: React.ReactNode
  /** Group-level note shown above the results */
  callout?: string
  /** Results can't be produced yet, e.g. "No standard yet" */
  blocked?: { title: string; description: string }
  /** Runs the check; shows "Check students" (or "Check again") */
  onCheck?: () => void
  /** A check is running */
  loading?: boolean
  /** The running check's steps, shown while `loading`; take them from the
   * pipeline's own stages */
  progress?: CheckStep[]
  /** Why the results are out of date; shows them with a "Check again" */
  stale?: string
  /** When the results were produced, formatted, e.g. "10:42 AM" */
  checkedAt?: string
  /** Transcript lines added since the last check (Live) */
  newLines?: number
  /** Live results, replaced by the recording's after upload */
  provisional?: boolean
  /** Names of students without a voice sample: their lines aren't named,
   * so they get no verdict */
  missingSamples?: string[]
  /** Adds a play button beside each quote's time in the students' cards.
   * Session review only: Live has no recording to play yet. */
  onPlayEvidence?: (evidence: StudentEvidence, student: StudentInsight) => void
  className?: string
}) {
  const goalList = React.useMemo(() => {
    if (goalsProp) return goalsProp
    const single = toGoal(goalProp)
    return single ? [single] : []
  }, [goalsProp, goalProp])
  const several = goalList.length > 1
  const codes = goalList.map((g) => g.code)
  const sorted = React.useMemo(() => sortStudents(students), [students])
  // Students whose cards are open; the first with a verdict starts open
  const [openIds, setOpenIds] = React.useState<Set<string>>()
  const shownOpen =
    openIds ??
    new Set(
      sorted
        .slice(0, 1)
        .filter((s) => s.standard.verdict)
        .map((s) => s.id)
    )
  const setOpen = (id: string, open: boolean) => {
    const next = new Set(shownOpen)
    if (open) next.add(id)
    else next.delete(id)
    setOpenIds(next)
  }
  const showStudent = (id: string) => {
    setOpen(id, true)
    requestAnimationFrame(() =>
      document
        .getElementById(studentCardId(id))
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    )
  }

  const checkButton = (label: string) =>
    onCheck && (
      <Button onClick={onCheck} disabled={loading}>
        {loading ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <SparklesIcon data-icon="inline-start" />
        )}
        {loading ? "Checking…" : label}
      </Button>
    )

  const counts = countVerdicts(students.map((s) => s.standard.verdict))
  // Each standard's verdict for each student, when there are several
  const verdictOn = (student: StudentInsight, code: string) =>
    student.standards?.find((r) => r.code === code)?.verdict ?? null
  // The other goals' tallies, when students have those results
  const withObjective = students.filter((s) => s.objective)
  const objectiveCounts =
    withObjective.length > 0
      ? countVerdicts(withObjective.map((s) => s.objective?.verdict ?? null))
      : undefined
  // `widaLevel`, else (3.11 data) the verdict-colored `wida`
  const widaOf = (s: StudentInsight) =>
    s.widaLevel !== undefined ? s.widaLevel : s.wida
  const widaScores = students.flatMap((s) => {
    const score = widaOf(s)?.score
    return typeof score === "number" ? [score] : []
  })
  const wida = students.some((s) => widaOf(s) !== undefined)
    ? {
        scored: widaScores.length,
        average:
          widaScores.length > 0
            ? widaScores.reduce((sum, score) => sum + score, 0) /
              widaScores.length
            : undefined,
      }
    : undefined
  const culturalConnections = students.some(
    (s) => s.culturalConnections !== undefined || s.culturalContext
  )
    ? {
        students: students.filter(
          (s) => s.culturalConnections?.length || s.culturalContext
        ).length,
        total: students.length,
      }
    : undefined
  const goalCount =
    goalList.length + (objective ? 1 : 0) + (wida || widaChecks ? 1 : 0)
  const hasResults = !blocked && students.length > 0
  const steps =
    loading && progress && progress.length > 0 ? (
      <CheckProgress label="Check progress" steps={progress} />
    ) : null

  return (
    <div
      data-slot="goals-panel"
      className={cn("flex flex-col gap-5", className)}
    >
      {standardPicker && (
        <section className="flex flex-col gap-3">
          <SectionLabel>
            {goalsProp ? "Session standards" : "Session standard"}
          </SectionLabel>
          {standardPicker}
          <p className="text-xs text-muted-foreground">
            Applies to every group in this session.
          </p>
        </section>
      )}

      {hasResults && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {provisional
              ? [
                  checkedAt && `Checked at ${checkedAt}`,
                  newLines
                    ? `${newLines} new ${newLines === 1 ? "line" : "lines"} since`
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(" · ") + (checkedAt || newLines ? "." : "")
              : `AI-generated${checkedAt ? ` ${checkedAt}` : ""}. Check it against the recording before acting on it.`}
          </span>
          {onCheck && !stale && (
            <Button
              size="sm"
              variant="outline"
              className="ml-auto"
              onClick={onCheck}
              disabled={loading}
            >
              {loading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RefreshCwIcon data-icon="inline-start" />
              )}
              {loading ? "Checking…" : "Check again"}
            </Button>
          )}
        </div>
      )}
      {hasResults && steps}

      {hasResults && (
        <section className="flex flex-col gap-3">
          <SectionLabel>Class overview</SectionLabel>
          <ClassOverviewGrid
            standardLabel={standardLabel}
            standardCodes={several ? codes : undefined}
            onSelectStudent={showStudent}
            students={sorted.map((s) => ({
              id: s.id,
              name: s.name,
              language: s.primaryLanguage,
              ...(s.objective && { objective: s.objective.verdict }),
              ...(s.widaLevel !== undefined
                ? { widaLevel: s.widaLevel?.score ?? null }
                : s.wida !== undefined && {
                    wida: s.wida?.verdict ?? null,
                  }),
              standard: s.standard.verdict,
              ...(several && {
                standards: Object.fromEntries(
                  codes.map((code) => [code, verdictOn(s, code)])
                ),
              }),
            }))}
          />
        </section>
      )}

      {missingSamples.length > 0 && (
        <InsightCallout variant="warning">
          No voice sample for {joinNames(missingSamples)}, so{" "}
          {missingSamples.length === 1 ? "their" : "these students'"} lines
          aren&apos;t named and{" "}
          {missingSamples.length === 1 ? "they get" : "get"} no verdict.
        </InsightCallout>
      )}

      {hasResults && stale && (
        <Alert>
          <RefreshCwIcon />
          <AlertDescription>{stale}</AlertDescription>
          {onCheck && (
            <AlertAction>
              <Button size="sm" onClick={onCheck} disabled={loading}>
                {loading && <Spinner data-icon="inline-start" />}
                Check again
              </Button>
            </AlertAction>
          )}
        </Alert>
      )}
      {hasResults && callout && (
        <InsightCallout variant="info">{callout}</InsightCallout>
      )}

      {blocked ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TargetIcon />
            </EmptyMedia>
            <EmptyTitle>{blocked.title}</EmptyTitle>
            <EmptyDescription>{blocked.description}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : students.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {onCheck ? <SparklesIcon /> : <TargetIcon />}
            </EmptyMedia>
            <EmptyTitle>
              {onCheck && codes.length > 0
                ? `Search for evidence of ${joinNames(codes)}`
                : onCheck && goalCount > 0
                  ? "Search for evidence of the session goals"
                  : "No goals yet"}
            </EmptyTitle>
            <EmptyDescription>
              {!onCheck
                ? "Goal results appear here once the talk has been checked."
                : provisional
                  ? "AI reads what each student has said so far and says whether it shows each goal, with their words as evidence."
                  : "AI reads this recording and says, for each student, whether what they said shows each goal, with their words as evidence."}
            </EmptyDescription>
          </EmptyHeader>
          {onCheck && (
            <EmptyContent>
              {checkButton("Check students")}
              {steps && <div className="mt-2 self-stretch">{steps}</div>}
            </EmptyContent>
          )}
        </Empty>
      ) : null}

      {hasResults && (
        <>
          <section className="flex flex-col gap-3">
            <SectionLabel>Students</SectionLabel>
            <div className="flex flex-col gap-2">
              {sorted.map((student) => (
                <StudentInsightCard
                  key={student.id}
                  student={student}
                  standardLabel={standardLabel}
                  standardCode={several ? undefined : codes[0]}
                  open={shownOpen.has(student.id)}
                  onOpenChange={(open) => setOpen(student.id, open)}
                  onPlayEvidence={
                    onPlayEvidence &&
                    ((evidence) => onPlayEvidence(evidence, student))
                  }
                />
              ))}
            </div>
          </section>
        </>
      )}

      {(goalCount > 0 || onEditGoals) && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <SectionLabel>
              {goalCount > 1 ? "Session goals" : "Session goal"}
            </SectionLabel>
            {onEditGoals && (
              <Button size="sm" variant="outline" onClick={onEditGoals}>
                <PencilIcon data-icon="inline-start" />
                Edit goals
              </Button>
            )}
          </div>
          {goalCount > 0 ? (
            <SessionGoalCard
              objective={objective}
              objectiveCounts={hasResults ? objectiveCounts : undefined}
              wida={hasResults && wida ? wida : widaChecks ? {} : undefined}
              culturalConnections={hasResults ? culturalConnections : undefined}
              standardLabel={standardLabel}
              standards={goalList.map((g) => ({
                code: g.code,
                description: g.description,
                heading: g.heading,
                ...(hasResults &&
                  several && {
                    counts: countVerdicts(
                      students.map((s) => verdictOn(s, g.code))
                    ),
                  }),
              }))}
              counts={hasResults ? counts : undefined}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              No goals set. Edit them to choose what students are checked
              against.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Applies to every group in this session.
          </p>
        </section>
      )}
    </div>
  )
}

export { GoalsPanel }
