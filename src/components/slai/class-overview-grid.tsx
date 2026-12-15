"use client"

import { cn } from "@/lib/utils"
import { initials } from "@/lib/format"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { VerdictIcon } from "@/components/slai/verdict-badge"
import {
  VERDICT_LABELS,
  widaLabel,
  type Verdict,
} from "@/components/slai/lib/verdict"

export interface OverviewStudent {
  id: string
  name: string
  /** Primary language, shown under the name */
  language?: string
  /**
   * Verdict on the session objective; null when there wasn't enough to
   * judge. Leave it out when there's no objective: with no student's set,
   * the Objective column is hidden.
   */
  objective?: Verdict | null
  /**
   * WIDA speaking level (1–6, e.g. 2.3), shown neutrally; null for a native
   * English speaker or a learner who wasn't scored (a dash). Leave it out
   * when WIDA isn't rated: with no student's set, the WIDA column is hidden.
   */
  widaLevel?: number | null
  /** @deprecated Use `widaLevel`: this shows WIDA as a verdict color.
   * Ignored when `widaLevel` is given. */
  wida?: Verdict | null
  /** Null when there wasn't enough to judge (e.g. the student barely spoke).
   * Leave it out when the session has no standard: with no student's set, the
   * standard column is hidden. */
  standard?: Verdict | null
  /** Verdict per standard code, for the grid's `standardCodes` columns */
  standards?: Record<string, Verdict | null>
}

function VerdictCell({
  verdict,
  emptyLabel,
}: {
  verdict: Verdict | null | undefined
  /** Shown when there's no verdict; a dash without it */
  emptyLabel?: string
}) {
  if (!verdict) {
    if (!emptyLabel) return <span className="text-muted-foreground">–</span>
    // Narrow: a dash, with the label for screen readers
    return (
      <span className="text-muted-foreground">
        <span aria-hidden className="@lg:hidden">
          –
        </span>
        <span className="sr-only @lg:not-sr-only">{emptyLabel}</span>
      </span>
    )
  }
  // Narrow: the icon alone; its shape and accessible name carry the verdict
  return (
    <span className="inline-flex items-center gap-1.5">
      <VerdictIcon verdict={verdict} />
      <span aria-hidden className="hidden text-muted-foreground @lg:inline">
        {VERDICT_LABELS[verdict]}
      </span>
    </span>
  )
}

/** A WIDA level, neutral: "2.3 · Emerging" (the number alone when narrow),
 * a dash without one. */
function WidaCell({ level }: { level: number | null }) {
  if (level === null) return <span className="text-muted-foreground">–</span>
  return (
    <span className="tabular-nums">
      {level.toFixed(1)}
      <span className="hidden text-muted-foreground @lg:inline">
        {" · "}
        {widaLabel(level)}
      </span>
    </span>
  )
}

/**
 * Class-at-a-glance card: one table row per student with their verdicts on
 * the session objective, WIDA and the standards. The Objective column shows
 * only when some student has `objective` set (null shows "No verdict"). Selecting a row calls `onSelectStudent` so the page can
 * scroll to that student's card. The WIDA column shows only when some
 * student has `widaLevel` set (null counts: a dash), as the level and its
 * name ("2.3 · Emerging", the number alone when narrow); a student
 * without a standard verdict shows "No verdict". With `standardCodes`,
 * there is one column per standard (headed e.g. "CCSS" over "7.RP.2a")
 * instead of a single one, read from each student's `standards`.
 *
 * It fits its container: below 32rem (e.g. Live's right column) verdicts
 * show as icons only, avatars are hidden and headers are smaller, so every
 * column fits without scrolling sideways.
 */
function ClassOverviewGrid({
  students,
  standardLabel,
  standardCodes,
  onSelectStudent,
  className,
}: {
  students: OverviewStudent[]
  /** Name of the standard being measured, e.g. "CCSS" or "NGSS" */
  standardLabel: string
  /** The session's standards, one column each; omit for one overall column */
  standardCodes?: string[]
  onSelectStudent?: (id: string) => void
  className?: string
}) {
  const showObjective = students.some(
    (student) => student.objective !== undefined
  )
  const showWida = students.some(
    (student) => student.widaLevel !== undefined || student.wida !== undefined
  )
  const showStandard = students.some(
    (student) => student.standard !== undefined
  )
  return (
    <Card
      data-slot="class-overview-grid"
      className={cn("@container", className)}
    >
      <CardContent>
        <Table aria-label="Class overview">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-xs text-muted-foreground @lg:text-sm">
                Student
              </TableHead>
              {showObjective && (
                <TableHead
                  className="text-xs text-muted-foreground @lg:text-sm"
                  title="Session objective"
                >
                  Objective
                </TableHead>
              )}
              {showWida && (
                <TableHead
                  className="text-xs text-muted-foreground @lg:text-sm"
                  title="WIDA proficiency level"
                >
                  WIDA
                </TableHead>
              )}
              {standardCodes && standardCodes.length > 0
                ? standardCodes.map((code) => (
                    <TableHead
                      key={code}
                      className="h-auto py-2 text-xs text-muted-foreground @lg:text-sm"
                    >
                      <span className="flex flex-col leading-tight">
                        <span className="text-xs">{standardLabel}</span>
                        <span className="tabular-nums">{code}</span>
                      </span>
                    </TableHead>
                  ))
                : showStandard && (
                    <TableHead
                      className="text-xs text-muted-foreground @lg:text-sm"
                      title="Content standard"
                    >
                      {standardLabel}
                    </TableHead>
                  )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow
                key={student.id}
                onClick={() => onSelectStudent?.(student.id)}
                className={cn(onSelectStudent && "cursor-pointer")}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" className="hidden @lg:flex">
                      <AvatarFallback>{initials(student.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex max-w-24 min-w-0 flex-col @lg:max-w-48">
                      {onSelectStudent ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectStudent(student.id)
                          }}
                          className="truncate rounded-sm text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {student.name}
                        </button>
                      ) : (
                        <span className="truncate font-medium">
                          {student.name}
                        </span>
                      )}
                      {student.language && (
                        <span className="text-xs text-muted-foreground">
                          {student.language}
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                {showObjective && (
                  <TableCell>
                    <VerdictCell
                      verdict={student.objective}
                      emptyLabel="No verdict"
                    />
                  </TableCell>
                )}
                {showWida && (
                  <TableCell>
                    {student.widaLevel !== undefined ? (
                      <WidaCell level={student.widaLevel} />
                    ) : (
                      <VerdictCell verdict={student.wida} />
                    )}
                  </TableCell>
                )}
                {standardCodes && standardCodes.length > 0
                  ? standardCodes.map((code) => (
                      <TableCell key={code}>
                        <VerdictCell
                          verdict={student.standards?.[code] ?? null}
                          emptyLabel="No verdict"
                        />
                      </TableCell>
                    ))
                  : showStandard && (
                      <TableCell>
                        <VerdictCell
                          verdict={student.standard}
                          emptyLabel="No verdict"
                        />
                      </TableCell>
                    )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export { ClassOverviewGrid }
