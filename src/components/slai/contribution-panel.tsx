"use client"

import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { formatElapsed } from "@/lib/format"
import { SectionLabel } from "@/components/patterns/section-label"
import { SpeakerAssignDropdown } from "@/components/slai/speaker-assign-dropdown"
import {
  AIDE_LABEL,
  SpeakerTags,
  type SpeakerRole,
} from "@/components/slai/speaker-tags"

export interface ContributionSpeaker {
  id: string
  /** Diarized label, e.g. "Speaker 1" */
  label: string
  /** Total speaking time in seconds */
  seconds: number
  /** Assigned student name, if any */
  student?: string
  /** Roster id of the assigned student or aide, when known */
  studentId?: string
  /** "teacher" or "aide" (a classroom aide) when the speaker isn't a student */
  role?: SpeakerRole
  /** Who the speaker is was identified automatically; shows an "AI" badge */
  aiTagged?: boolean
}

/** A student on a class roster, with the stable id progress data points at. */
export interface RosterStudent {
  id: string
  name: string
  /** "aide" for a classroom aide, listed as "Pat Morgan (Classroom Aide)" */
  role?: SpeakerRole
}

/** Roster entries as `{id, name}`; plain names (no id) are still accepted. */
export type RosterEntry = string | RosterStudent

export function rosterName(entry: RosterEntry): string {
  return typeof entry === "string" ? entry : entry.name
}

export function rosterId(entry: RosterEntry): string | undefined {
  return typeof entry === "string" ? undefined : entry.id
}

/** The entry in the dropdown: an aide's says so, also apart from a student of
 * the same name. */
function optionLabel(entry: RosterEntry): string {
  const name = rosterName(entry)
  return typeof entry !== "string" && entry.role === "aide"
    ? `${name} (${AIDE_LABEL})`
    : name
}

/** Distinct, token-based fills for the stacked bar and row dots. */
export const SPEAKER_FILLS = [
  "bg-primary",
  "bg-foreground",
  "bg-primary/60",
  "bg-foreground/55",
  "bg-primary/30",
  "bg-foreground/25",
] as const

/**
 * Speaking-time breakdown for a diarized recording: a stacked bar of each
 * speaker's share and a row per speaker where the teacher assigns a student.
 * `embedded` renders it as a labelled subsection with no card chrome, for use
 * inside another card (DiarizationPanel).
 */
function ContributionPanel({
  speakers,
  students,
  onAssign,
  onAddStudent,
  status = "idle",
  variant = "card",
  className,
}: {
  speakers: ContributionSpeaker[]
  /** Student roster offered in each assignment dropdown: `{id, name}`
   * entries (preferred, so assignments carry the student id) or plain names */
  students: RosterEntry[]
  /** `studentId` is set when the chosen student is a roster entry with an id */
  onAssign?: (
    speakerId: string,
    student: string | undefined,
    studentId?: string
  ) => void
  onAddStudent?: (name: string) => void
  /** Persistence state of the latest assignment */
  status?: "idle" | "saving" | "saved"
  variant?: "card" | "embedded"
  className?: string
}) {
  // The last entry with a label wins, as ids always did
  const byLabel = new Map(students.map((entry) => [optionLabel(entry), entry]))
  const labels = Array.from(byLabel.keys())
  // An aide is picked by id, since their label isn't just their name
  const valueOf = ({ student, studentId, role }: ContributionSpeaker) => {
    const entry =
      role === "aide" && studentId
        ? students.find((s) => rosterId(s) === studentId)
        : undefined
    return entry ? optionLabel(entry) : student
  }
  const total = speakers.reduce((sum, speaker) => sum + speaker.seconds, 0)
  const percent = (seconds: number) =>
    total > 0 ? Math.round((seconds / total) * 100) : 0

  const count = <Badge variant="secondary">{speakers.length} speakers</Badge>
  const saveStatus = (
    <>
      {status === "saving" && (
        <span className="flex items-center gap-1.5">
          <Spinner className="size-3" /> Saving…
        </span>
      )}
      {status === "saved" && (
        <span className="flex items-center gap-1.5">
          <CheckIcon className="size-3" /> Saved
        </span>
      )}
    </>
  )
  const body = (
    <>
      <div
        role="img"
        aria-label="Speaking time share by speaker"
        className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        {speakers.map((speaker, index) => (
          <div
            key={speaker.id}
            className={cn(
              "h-full",
              SPEAKER_FILLS[index % SPEAKER_FILLS.length]
            )}
            style={{ width: `${percent(speaker.seconds)}%` }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-3">
        {speakers.map((speaker, index) => (
          <li key={speaker.id} className="flex items-center gap-3">
            <span
              aria-hidden
              className={cn(
                "size-2.5 shrink-0 rounded-full",
                SPEAKER_FILLS[index % SPEAKER_FILLS.length]
              )}
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-sm font-medium">
                  {speaker.student ?? speaker.label}
                </span>
                <SpeakerTags role={speaker.role} aiTagged={speaker.aiTagged} />
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {percent(speaker.seconds)}% · {formatElapsed(speaker.seconds)}
              </span>
            </div>
            <SpeakerAssignDropdown
              students={labels}
              value={valueOf(speaker)}
              onValueChange={(label) => {
                const entry = label ? byLabel.get(label) : undefined
                onAssign?.(
                  speaker.id,
                  entry ? rosterName(entry) : label,
                  entry && rosterId(entry)
                )
              }}
              onAddStudent={onAddStudent}
              aria-label={`Student for ${speaker.label}`}
            />
          </li>
        ))}
      </ul>
    </>
  )

  if (variant === "embedded") {
    return (
      <section
        data-slot="contribution-panel"
        data-variant={variant}
        className={cn("flex flex-col gap-3", className)}
      >
        <div className="flex items-center gap-2">
          <SectionLabel>Speaking time</SectionLabel>
          {count}
          <span className="ml-auto text-xs text-muted-foreground">
            {saveStatus}
          </span>
        </div>
        <div className="flex flex-col gap-4">{body}</div>
      </section>
    )
  }

  return (
    <Card
      data-slot="contribution-panel"
      data-variant={variant}
      className={className}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Speaking time
          {count}
        </CardTitle>
        <CardAction className="text-xs text-muted-foreground">
          {saveStatus}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{body}</CardContent>
    </Card>
  )
}

export { ContributionPanel }
