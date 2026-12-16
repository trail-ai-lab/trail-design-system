"use client"

import * as React from "react"
import {
  PencilIcon,
  RefreshCwIcon,
  SparklesIcon,
  TargetIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { SessionGoalCard } from "@/components/slai/session-goal-card"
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

/** "Annu", "Annu and Mei", "Annu, Mei and Liam". */
function joinNames(names: string[]) {
  return names.length <= 1
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

/**
 * Each student's progress on the session's goals, in a card like
 * `SummaryCard` and `SessionChatCard`: when the results were checked is under
 * the title, "Check again" and the scope badge are in the header's corner, and
 * the rest scrolls (give it a height). First the class overview, then a card per
 * student with anyone below the bar first, and last the session goals (the
 * teacher's objective, each standard, WIDA and cultural connections), each
 * with its description only: how students did is in the overview and cards.
 * `onEditGoals` adds an "Edit goals" button to "Session goals" that opens
 * `SessionGoalsDrawer`, so goals can be changed during or after class and
 * the students checked again. With several standards (`goals`),
 * the overview has a column per standard, the goal card a row per
 * standard, and each student's card a verdict per standard (from
 * `StudentInsight.standards`); students sort by their overall verdict. Used
 * as the Goals tab in Session review (one recording) and in Live (what each
 * group has said so far).
 *
 * Without results it shows why (`blocked`) or a "Check students" button
 * (`onCheck`). While a check runs (`loading`), `progress` lists its steps
 * ("Reading the transcript", "Checking 4.OA.2 for 4 students"…) so a long
 * check shows where it is. `provisional` marks Live results: the line under the title says when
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
  scopeLabel,
  onEvidenceClick,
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
  /** The session rates students on WIDA: listed as a goal before
   * any results */
  widaChecks?: boolean
  /** Adds "Edit goals" to "Session goals"; open `SessionGoalsDrawer` */
  onEditGoals?: () => void
  /** @deprecated Use `onEditGoals` with `SessionGoalsDrawer`, which edits
   * every goal the way the new session form sets them. */
  standardPicker?: React.ReactNode
  /** @deprecated Leave it out: what the group discussed is in the Summary tab
   * (`SummaryCard`). Shows a group-level note above the results. */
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
  /** Why the results are out of date, above them; "Check again" is in the
   * header */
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
  /** Whose results these are, as a badge, e.g. "Group 1" */
  scopeLabel?: string
  /** Makes each quote in the students' cards a button, e.g. to show it in
   * the transcript, like Q&A's sources */
  onEvidenceClick?: (evidence: StudentEvidence, student: StudentInsight) => void
  /** Adds a play button beside each quote in the students' cards.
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
  // Only an objective or WIDA: no standard column or badge, unless a student
  // has a verdict on one anyway
  const noStandard =
    goalList.length === 0 && students.every((s) => !s.standard.verdict)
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

  // Each standard's verdict for each student, when there are several
  const verdictOn = (student: StudentInsight, code: string) =>
    student.standards?.find((r) => r.code === code)?.verdict ?? null
  const hasResults = !blocked && students.length > 0
  // WIDA and cultural connections are goals too, once students have results
  const showWida =
    widaChecks ||
    students.some((s) => s.widaLevel !== undefined || s.wida !== undefined)
  const showCultural =
    hasResults &&
    students.some(
      (s) => s.culturalConnections !== undefined || s.culturalContext
    )
  const goalCount = goalList.length + (objective ? 1 : 0) + (showWida ? 1 : 0)
  const steps =
    loading && progress && progress.length > 0 ? (
      <CheckProgress label="Check progress" steps={progress} />
    ) : null

  // Under the title: when, and how much to trust it
  const newLinesText =
    newLines && `${newLines} new ${newLines === 1 ? "line" : "lines"} since`
  const checked = !hasResults
    ? undefined
    : provisional
      ? [checkedAt && `Checked at ${checkedAt}`, newLinesText]
          .filter(Boolean)
          .join(" · ")
      : `AI-generated${checkedAt ? ` ${checkedAt}` : ""}. Check it against the recording before acting on it.`

  return (
    <Card
      data-slot="goals-panel"
      className={cn("flex min-h-0 flex-col", className)}
    >
      <CardHeader>
        <CardTitle>Goals</CardTitle>
        {/* Under the buttons, across the card: beside them it's squeezed when narrow */}
        {checked && (
          <CardDescription className="col-span-full row-start-2">
            {checked}
          </CardDescription>
        )}
        {((hasResults && onCheck) || scopeLabel) && (
          <CardAction className="row-span-1 flex flex-wrap items-center justify-end gap-2">
            {hasResults && onCheck && (
              <Button
                size="sm"
                variant="outline"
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
            {scopeLabel && <Badge variant="secondary">{scopeLabel}</Badge>}
          </CardAction>
        )}
      </CardHeader>
      {/* `relative` keeps its sr-only text from stretching the page */}
      <CardContent className="relative flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto py-1">
        {standardPicker && (
          <section className="flex flex-col gap-3">
            <SectionLabel>
              {goalsProp ? "Session standards" : "Session standard"}
            </SectionLabel>
            {standardPicker}
          </section>
        )}

        {hasResults && stale && (
          <Alert>
            <RefreshCwIcon />
            <AlertDescription>{stale}</AlertDescription>
          </Alert>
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
                ...(!noStandard && { standard: s.standard.verdict }),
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

        {hasResults && callout && (
          <InsightCallout variant="info">{callout}</InsightCallout>
        )}

        {blocked ? (
          <Empty className="flex-1 p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <TargetIcon />
              </EmptyMedia>
              <EmptyTitle>{blocked.title}</EmptyTitle>
              <EmptyDescription>{blocked.description}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : students.length === 0 ? (
          <Empty className="flex-1 p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                {onCheck ? <SparklesIcon /> : <TargetIcon />}
              </EmptyMedia>
              <EmptyTitle>
                {onCheck && goalCount === 1 && widaChecks
                  ? "Rate each student's spoken English on WIDA"
                  : onCheck && codes.length > 0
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
                    hideStandard={noStandard}
                    open={shownOpen.has(student.id)}
                    onOpenChange={(open) => setOpen(student.id, open)}
                    onEvidenceClick={
                      onEvidenceClick &&
                      ((evidence) => onEvidenceClick(evidence, student))
                    }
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
                wida={showWida ? {} : undefined}
                culturalConnections={showCultural ? {} : undefined}
                standardLabel={standardLabel}
                standards={goalList.map((g) => ({
                  code: g.code,
                  description: g.description,
                  heading: g.heading,
                }))}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                No goals set. Edit them to choose what students are checked
                against.
              </p>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  )
}

export { GoalsPanel }
