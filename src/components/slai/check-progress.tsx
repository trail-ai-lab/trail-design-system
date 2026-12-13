import * as React from "react"
import { CheckIcon, CircleIcon, CircleXIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

/** One step of a long AI job, e.g. "Checking 4.OA.2 for 4 students". */
export interface CheckStep {
  id?: string
  label: string
  status: "done" | "running" | "pending" | "error"
  /** After the label, e.g. "3 of 4" or "12 s" */
  detail?: string
}

const STATUS_TEXT: Record<CheckStep["status"], string> = {
  done: "done",
  running: "in progress",
  pending: "not started",
  error: "failed",
}

/**
 * What a long AI job is doing, step by step, while it runs: done steps
 * ticked, the current one shimmering, the rest waiting. Built on shadcn's
 * Trace. A polite live region, so screen readers hear each step change.
 */
function CheckProgress({
  steps,
  label = "Progress",
  className,
}: {
  steps: CheckStep[]
  /** Names the list for screen readers */
  label?: string
  className?: string
}) {
  return (
    <Trace
      data-slot="check-progress"
      role="list"
      aria-label={label}
      aria-live="polite"
      className={cn("gap-1.5", className)}
    >
      {steps.map((step, index) => (
        <div key={step.id ?? `${index}-${step.label}`} role="listitem">
          {/* Trace's "pending" fades a waiting step below AA contrast, so
              waiting steps aren't marked: the empty circle says it. */}
          <TraceLine
            status={
              step.status === "running" || step.status === "error"
                ? step.status
                : undefined
            }
          >
            <TraceIcon>
              {step.status === "done" ? (
                <CheckIcon className="text-success" />
              ) : step.status === "running" ? (
                <Spinner />
              ) : step.status === "error" ? (
                <CircleXIcon />
              ) : (
                <CircleIcon />
              )}
            </TraceIcon>
            <TraceTitle>{step.label}</TraceTitle>
            {step.detail && (
              <TraceDescription className="text-muted-foreground">
                {step.detail}
              </TraceDescription>
            )}
            <span className="sr-only">({STATUS_TEXT[step.status]})</span>
          </TraceLine>
        </div>
      ))}
    </Trace>
  )
}

export { CheckProgress }
