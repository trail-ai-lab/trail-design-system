"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { SectionLabel } from "@/components/patterns/section-label"
import { widaLabel } from "@/components/slai/lib/verdict"
import { Card } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

/** Students per outcome, for a tally sentence. */
export interface GoalCounts {
  met: number
  partial: number
  notYet: number
  total: number
}

/** One standard the session works on, as `SessionGoalCard` lists it. */
export interface SessionGoalStandard {
  /** e.g. "7.RP.2a" */
  code: string
  description: string
  /** e.g. "Grade 7 · Ratios and Proportional Relationships" */
  heading?: string
  /** How students did on this standard; omit to leave out its tally */
  counts?: GoalCounts
}

/** "2 of 4 students met it. 1 partially met. 1 not yet." */
function tally(counts: GoalCounts, subject: string) {
  const students = counts.total === 1 ? "student" : "students"
  const parts = [`${counts.met} of ${counts.total} ${students} met ${subject}.`]
  if (counts.partial > 0) parts.push(`${counts.partial} partially met.`)
  if (counts.notYet > 0) parts.push(`${counts.notYet} not yet.`)
  return parts.join(" ")
}

/** How the session's students did on WIDA, for the goal card. */
export interface SessionGoalWida {
  /** Students with a WIDA level; omit before any results to list
   * WIDA as a goal without a tally */
  scored?: number
  /** Their mean level, e.g. 3.1 */
  average?: number
}

/** How many students tied the topic to their own lives; omit both to list
 * cultural connections without a tally. */
export interface SessionGoalCultural {
  students?: number
  total?: number
}

/**
 * Every goal of the session, one row each: the teacher's objective, each
 * standard with its description, WIDA and cultural connections, with how
 * many students met each one when tallies are passed (`GoalsPanel` passes
 * none). Collapsed it shows the objective (or the
 * first standard's heading) and a badge per goal; open, it says how many
 * goals there are and lists them. Collapsible; open by default.
 *
 * The 3.10 single-standard props (`languageObjective`, `standardCode`,
 * `standardDescription`) still work, deprecated.
 */
function SessionGoalCard({
  objective,
  objectiveCounts,
  standards: standardsProp,
  standardLabel,
  counts,
  wida,
  culturalConnections,
  languageObjective,
  standardCode,
  standardDescription,
  defaultOpen = true,
  className,
}: {
  /** The session objective, in the teacher's words */
  objective?: string
  /** Students per outcome on the objective, when it is checked */
  objectiveCounts?: GoalCounts
  /** The session's standards, in the order chosen */
  standards?: SessionGoalStandard[]
  /** The standard set's name, e.g. "CCSS"; shown before each code */
  standardLabel?: string
  /** Students per overall outcome. With one standard and no per-standard
   * counts, it is that standard's tally; with several, it sums them up. */
  counts?: GoalCounts
  /** WIDA results, when students are scored on WIDA */
  wida?: SessionGoalWida
  /** Cultural connections made, when they are looked for */
  culturalConnections?: SessionGoalCultural
  /** @deprecated Use `objective`, or `standards[].heading`. */
  languageObjective?: string
  /** @deprecated Use `standards`. e.g. "3.OA.A.2" */
  standardCode?: string
  /** @deprecated Use `standards`. */
  standardDescription?: string
  defaultOpen?: boolean
  className?: string
}) {
  const standards: SessionGoalStandard[] =
    standardsProp ??
    (standardCode
      ? [
          {
            code: standardCode,
            description: standardDescription ?? "",
            heading: languageObjective,
          },
        ]
      : [])
  const several = standards.length > 1
  // With one standard, the overall tally is its tally
  const listed = standards.map((s) =>
    !several && !s.counts && counts ? { ...s, counts } : s
  )
  const goalObjective = objective ?? languageObjective
  const title = goalObjective ?? standards[0]?.heading ?? "Session goals"
  const named = (code: string) =>
    standardLabel ? `${standardLabel} ${code}` : code
  const badges = [
    ...(goalObjective && standards.length > 0 ? ["Objective"] : []),
    ...standards.map((s) => named(s.code)),
    ...(wida ? ["WIDA"] : []),
  ]
  const [open, setOpen] = React.useState(defaultOpen)
  const goalCount = (goalObjective ? 1 : 0) + standards.length + (wida ? 1 : 0)

  return (
    <Collapsible open={open} onOpenChange={setOpen} asChild>
      <Card
        data-slot="session-goal-card"
        size="sm"
        className={cn("gap-0 py-0", className)}
      >
        <CollapsibleTrigger className="group/goal flex w-full items-start gap-2 px-(--card-spacing) py-3 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30">
          {open ? (
            <span className="flex-1 text-muted-foreground">
              {goalCount === 1 ? "1 goal" : `${goalCount} goals`}
            </span>
          ) : (
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <span>{title}</span>
              {badges.length > 0 && (
                <span className="flex flex-wrap gap-1.5">
                  {badges.map((badge) => (
                    <Badge key={badge} variant="secondary">
                      {badge}
                    </Badge>
                  ))}
                </span>
              )}
            </span>
          )}
          <ChevronDownIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/goal:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="flex flex-col divide-y divide-border border-t border-border px-(--card-spacing) text-sm *:py-3">
          {goalObjective && (
            <GoalRow
              label="Session objective"
              text={goalObjective}
              outcome={objectiveCounts && tally(objectiveCounts, "it")}
            />
          )}
          {listed.map((s) => (
            <GoalRow
              key={s.code}
              label={standardLabel}
              code={s.code}
              heading={s.heading !== goalObjective ? s.heading : undefined}
              text={s.description}
              outcome={
                s.counts &&
                tally(s.counts, several ? "it" : "this goal independently")
              }
            />
          ))}
          {several && counts && (
            <p className="text-muted-foreground">
              {tally(counts, "every standard")}
            </p>
          )}
          {wida && (
            <GoalRow
              label="WIDA speaking"
              text="English language development, levels 1 (Entering) to 6 (Reaching)."
              outcome={
                wida.scored === undefined
                  ? undefined
                  : wida.scored === 0
                    ? "No students scored."
                    : `${wida.scored} ${wida.scored === 1 ? "student" : "students"} scored${
                        wida.average !== undefined
                          ? `, average level ${wida.average.toFixed(1)} (${widaLabel(wida.average)})`
                          : ""
                      }.`
              }
            />
          )}
          {culturalConnections && (
            <GoalRow
              label="Cultural connections"
              text="Students tying the topic to their own lives, families or communities."
              outcome={
                culturalConnections.students === undefined ||
                culturalConnections.total === undefined
                  ? undefined
                  : `${culturalConnections.students} of ${culturalConnections.total} made one.`
              }
            />
          )}
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

/** One goal: its name, what it asks and how students did. */
function GoalRow({
  label,
  code,
  heading,
  text,
  outcome,
}: {
  label?: string
  /** A standard's code after the label, kept in its own case */
  code?: string
  heading?: string
  text: string
  outcome?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <SectionLabel asChild>
        <h4>
          {label}
          {code && " "}
          {code && <span className="normal-case">{code}</span>}
        </h4>
      </SectionLabel>
      {heading && (
        <span className="text-xs text-muted-foreground">{heading}</span>
      )}
      <p>{text}</p>
      {outcome && <p className="text-muted-foreground">{outcome}</p>}
    </div>
  )
}

export { SessionGoalCard }
