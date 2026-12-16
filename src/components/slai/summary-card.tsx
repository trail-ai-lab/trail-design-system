"use client"

import {
  CheckCheckIcon,
  ChevronDownIcon,
  HistoryIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  FileTextIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useControllableState } from "@/lib/use-controllable-state"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { SummaryText } from "@/components/slai/summary-text"

/** A saved summary, for the history menu. */
export interface SummaryVersion {
  id: string
  /** When it was generated, formatted, e.g. "Oct 9, 3:42 PM" */
  label: string
  /** What it covers, e.g. "Since check-in" or "Whole session" */
  description?: string
  summary: string
}

/** What a live summary covers: since the latest check-in, or the whole session. */
export type SummaryRange = "since-checkin" | "whole-session"

export interface SummaryPhase {
  id: string
  /** Time of the check-in that closed this phase, e.g. "10:42 AM" */
  checkinAt: string
  summary: string
}

/**
 * AI summary of the live transcript. The scope (a single group or all
 * groups) is driven by the workspace GroupSwitcher and shown as a badge;
 * Summarize sits beside it, like TranscriptCard's header action.
 *
 * `versions` (newest first) adds a history menu: picking an earlier version
 * shows it with a way back to the latest.
 *
 * Session review passes `onRegenerate`: "Summarize" covers the whole session.
 * Live passes only `onSummarizeSinceCheckIn`: "Summarize since {lastCheckIn}"
 * covers what was said since then, and reads "Summarize" until there is a
 * check-in or summary to start from. A badge says which one is shown (`range`, with `since` for the check-in time).
 * Checking in itself happens on `TranscriptCard`.
 */
function SummaryCard({
  scopeLabel,
  summary,
  studentNames,
  loading = false,
  streaming = false,
  onRegenerate,
  onSummarizeSinceCheckIn,
  lastCheckIn,
  noNewLines = false,
  onCheckIn,
  checkingIn = false,
  since,
  thinSummaryTurns,
  earlierPhases = [],
  versions = [],
  versionId: versionIdProp,
  defaultVersionId = null,
  onVersionIdChange,
  range,
  className,
}: {
  /** Label of the active scope, e.g. "Group 1" or "All groups" */
  scopeLabel?: string
  /** Generated summary text; empty shows the placeholder */
  summary?: string
  /** Students' names, in bold where the summary mentions them */
  studentNames?: string[]
  /** A summary is being written and no text has arrived yet: a shimmer says
   * so above placeholder lines */
  loading?: boolean
  /** `summary` is still arriving: it shows as it grows, and the buttons wait
   * until it's done */
  streaming?: boolean
  /** Adds "Summarize", for the whole session (Session review). Without it
   * there is no whole-session button. */
  onRegenerate?: () => void
  /** Adds "Summarize since {lastCheckIn}" (Live). Before there is a
   * `lastCheckIn` it reads "Summarize", unless `onRegenerate` already does. */
  onSummarizeSinceCheckIn?: () => void
  /** Where "Summarize since" starts: the latest check-in or summary, e.g.
   * "10:42 AM" or "each group's last check-in" */
  lastCheckIn?: string
  /** Nothing was said since `lastCheckIn`, so there is nothing to summarize */
  noNewLines?: boolean
  /** @deprecated Use `onCheckIn` on `TranscriptCard` and `onSummarizeSinceCheckIn` here instead. */
  onCheckIn?: () => void
  /** @deprecated Use `checkingIn` on `TranscriptCard` instead. */
  checkingIn?: boolean
  /** Time the current summary window started, e.g. "10:42 AM" */
  since?: string
  /** Turn count since the last check-in; a small number shows a thin-data warning */
  thinSummaryTurns?: number
  /** Summaries from before earlier check-ins, newest first */
  earlierPhases?: SummaryPhase[]
  /** Saved summaries, newest first; two or more add a history menu. The
   * newest is shown as `summary` (which may be translated). */
  versions?: SummaryVersion[]
  /** The version shown (controlled); `null` is the latest */
  versionId?: string | null
  defaultVersionId?: string | null
  onVersionIdChange?: (versionId: string | null) => void
  /** What the shown summary covers, as a badge: "Whole session", or
   * "Since {since}" for a check-in summary */
  range?: SummaryRange
  className?: string
}) {
  const [versionId, setVersionId] = useControllableState<string | null>({
    value: versionIdProp,
    defaultValue: defaultVersionId,
    onChange: onVersionIdChange,
  })
  const latestId = versions[0]?.id
  // An earlier version, while one is picked (the latest shows `summary`).
  // A summary being written is always the one shown.
  const earlier =
    !streaming && versionId && versionId !== latestId
      ? versions.find((version) => version.id === versionId)
      : undefined
  const shownSummary = earlier?.summary ?? summary
  const coverage =
    range === "whole-session"
      ? "Whole session"
      : since
        ? `Since ${since}`
        : undefined

  // With nothing to start from, it covers everything so far, as "Summarize"
  const canSummarizeSince = Boolean(
    onSummarizeSinceCheckIn && (lastCheckIn || !onRegenerate)
  )

  // Summarizing, with or without text yet
  const busy = loading || streaming
  const isEmpty =
    !busy && !shownSummary && !earlier && earlierPhases.length === 0

  return (
    <Card
      data-slot="summary-card"
      className={cn("flex min-h-0 flex-col", className)}
    >
      <CardHeader>
        <CardTitle>Summary</CardTitle>
        {canSummarizeSince && lastCheckIn && noNewLines && (
          <CardDescription>Nothing new since {lastCheckIn}</CardDescription>
        )}
        <CardAction className="flex flex-wrap items-center justify-end gap-2">
          {versions.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Summary history"
                  disabled={busy}
                >
                  <HistoryIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuLabel>Summary history</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={earlier?.id ?? latestId}
                  onValueChange={(id) =>
                    setVersionId(id === latestId ? null : id)
                  }
                >
                  {versions.map((version, index) => (
                    <DropdownMenuRadioItem key={version.id} value={version.id}>
                      <span className="flex flex-col">
                        <span className="whitespace-nowrap tabular-nums">
                          {version.label}
                        </span>
                        {version.description && (
                          <span className="text-xs text-muted-foreground">
                            {version.description}
                          </span>
                        )}
                      </span>
                      {index === 0 && (
                        <Badge variant="secondary" className="ml-auto">
                          Latest
                        </Badge>
                      )}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {onRegenerate && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRegenerate}
              disabled={busy}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Summarize
            </Button>
          )}
          {canSummarizeSince && (
            <Button
              variant="outline"
              size="sm"
              onClick={onSummarizeSinceCheckIn}
              disabled={busy || noNewLines}
            >
              <RefreshCwIcon data-icon="inline-start" />
              {lastCheckIn ? `Summarize since ${lastCheckIn}` : "Summarize"}
            </Button>
          )}
          {scopeLabel && <Badge variant="secondary">{scopeLabel}</Badge>}
        </CardAction>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        {/* Nothing to scroll: centered in the card, like the other empty panels */}
        {isEmpty ? (
          <Empty className="flex-1 p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileTextIcon />
              </EmptyMedia>
              <EmptyTitle>No summary yet</EmptyTitle>
              <EmptyDescription>
                Summarize what {scopeLabel ?? "the class"} discussed.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ScrollArea className="min-h-0 flex-1">
            <div
              aria-live="polite"
              aria-busy={busy}
              className="px-(--card-spacing) py-1"
            >
              {earlier && !busy && (
                <div
                  data-slot="summary-earlier-version"
                  className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground"
                >
                  <span className="flex items-center gap-1.5">
                    <HistoryIcon className="size-3.5" />
                    Earlier version · {earlier.label}
                    {earlier.description && ` · ${earlier.description}`}
                  </span>
                  <Button
                    variant="link"
                    size="xs"
                    className="h-auto p-0"
                    onClick={() => setVersionId(null)}
                  >
                    Show latest
                  </Button>
                </div>
              )}
              {loading && !(streaming && summary) ? (
                <div className="flex flex-col gap-2">
                  <p
                    data-slot="summary-thinking"
                    role="status"
                    className="shimmer text-sm text-muted-foreground motion-reduce:shimmer-none"
                  >
                    Summarizing what {scopeLabel ?? "the class"} discussed…
                  </p>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-3/5" />
                </div>
              ) : shownSummary ? (
                <div className="flex flex-col gap-3">
                  {coverage && !earlier && (
                    <Badge
                      variant="outline"
                      className="w-fit text-muted-foreground"
                    >
                      {coverage}
                    </Badge>
                  )}
                  {thinSummaryTurns !== undefined && !earlier && (
                    <p className="flex items-center gap-1.5 text-xs text-warning">
                      <TriangleAlertIcon className="size-3.5" />
                      Only {thinSummaryTurns} turns since the last check-in —
                      the summary may be thin.
                    </p>
                  )}
                  <SummaryText
                    text={shownSummary}
                    studentNames={studentNames}
                  />
                </div>
              ) : (
                // No summary yet, above the earlier phases
                <p className="text-sm text-muted-foreground">
                  No summary yet. Summarize what {scopeLabel ?? "the class"}{" "}
                  discussed.
                </p>
              )}
              {earlierPhases.length > 0 && (
                <Collapsible className="mt-4 border-t border-border pt-3">
                  <CollapsibleTrigger className="group/phases flex w-full items-center gap-1.5 text-xs font-medium text-muted-foreground outline-none hover:text-foreground">
                    <ChevronDownIcon className="size-3.5 transition-transform group-data-[state=open]/phases:rotate-180" />
                    {earlierPhases.length} earlier{" "}
                    {earlierPhases.length === 1 ? "phase" : "phases"}
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3 flex flex-col gap-3">
                    {earlierPhases.map((phase) => (
                      <div key={phase.id} className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          Before {phase.checkinAt}
                        </span>
                        <SummaryText
                          text={phase.summary}
                          studentNames={studentNames}
                          className="line-clamp-3 text-muted-foreground"
                        />
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
      {onCheckIn && (
        <CardFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={onCheckIn}
            disabled={checkingIn}
          >
            {checkingIn ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <CheckCheckIcon data-icon="inline-start" />
            )}
            {checkingIn ? "Checking in…" : "Check in & summarize"}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

export { SummaryCard }
