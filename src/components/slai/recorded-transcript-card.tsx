"use client"

import * as React from "react"
import { PlusIcon, UsersIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { HeaderSwitch } from "@/components/slai/header-switch"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { initials } from "@/lib/format"
import { useControllableState } from "@/lib/use-controllable-state"
import { SectionLabel } from "@/components/patterns/section-label"
import { TranscriptUtteranceRow } from "@/components/slai/transcript-utterance-row"
import { SpeakerTags, type SpeakerRole } from "@/components/slai/speaker-tags"

export interface RecordedSpeaker {
  id: string
  /** Teacher-assigned name; blank shows the diarized "Speaker N" label */
  name?: string
  /** "teacher" when the speaker is the teacher rather than a student */
  role?: SpeakerRole
  /** Who the speaker is was identified automatically; shows an "AI" badge */
  aiTagged?: boolean
}

export interface RecordedEntry {
  id: string
  speakerId: string
  /** Formatted time of the utterance, e.g. "3:42 PM" */
  timestamp?: string
  /** Detected language in plain English, e.g. "Marathi"; omit when unknown */
  language?: string
  /** Its code, e.g. "ES" ("ES/EN" for a turn in both), at the start of the
   * words in place of `language` beside the name */
  languageCode?: string
  original: string
  /** Rendered stacked below the original; hidden when identical */
  translation?: string
}

function RecordedRow({
  entry,
  translationLanguage,
  translationLanguageCode,
  speakerLabel,
  speakerInitials,
  speaker,
  isHighlighted,
  isPlaying,
  onPlayToggle,
}: {
  entry: RecordedEntry
  translationLanguage?: string
  translationLanguageCode?: string
  speakerLabel: string
  speakerInitials: string
  speaker?: Pick<RecordedSpeaker, "role" | "aiTagged">
  isHighlighted?: boolean
  isPlaying?: boolean
  onPlayToggle?: () => void
}) {
  return (
    <TranscriptUtteranceRow
      leading={
        <Avatar size="sm" className="mt-0.5">
          <AvatarFallback>{speakerInitials}</AvatarFallback>
        </Avatar>
      }
      meta={
        <span className="inline-flex items-center gap-1.5">
          <span className="text-sm font-semibold text-foreground">
            {speakerLabel}
          </span>
          <SpeakerTags role={speaker?.role} aiTagged={speaker?.aiTagged} />
        </span>
      }
      entry={entry}
      translationLanguage={translationLanguage}
      translationLanguageCode={translationLanguageCode}
      isHighlighted={isHighlighted}
      isPlaying={isPlaying}
      onPlayToggle={onPlayToggle}
    />
  )
}

function ManageSpeakers({
  speakers,
  onRename,
  onAdd,
  onRemove,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: {
  speakers: RecordedSpeaker[]
  onRename: (id: string, name: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const titleId = React.useId()
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <UsersIcon data-icon="inline-start" />
          Manage speakers
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80" aria-labelledby={titleId}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <p id={titleId} className="text-sm font-medium">
              Speakers
            </p>
            <p className="text-xs text-muted-foreground">
              Name the speakers the recording detected, or add and remove them.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {speakers.map((speaker, index) => (
              <div key={speaker.id} className="flex items-center gap-2">
                <Avatar size="sm">
                  <AvatarFallback>
                    {speaker.name?.trim() ? initials(speaker.name) : index + 1}
                  </AvatarFallback>
                </Avatar>
                <Input
                  value={speaker.name ?? ""}
                  placeholder={`Speaker ${index + 1}`}
                  aria-label={`Name for Speaker ${index + 1}`}
                  className="h-8"
                  onChange={(event) => onRename(speaker.id, event.target.value)}
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${speaker.name?.trim() || `Speaker ${index + 1}`}`}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => onRemove(speaker.id)}
                >
                  <XIcon />
                </Button>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={onAdd}>
            <PlusIcon data-icon="inline-start" />
            Add speaker
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * Diarized transcript of a finished recording. Diarization returns anonymous
 * "Speaker N" labels; the teacher assigns names (and can add or remove
 * speakers) via Manage speakers. Attribution may differ from the live view.
 *
 * `embedded` renders it as a labelled subsection with no card chrome and no
 * scroller of its own, for use inside another card that scrolls
 * (DiarizationPanel).
 *
 * `highlightedEntryId` / `highlightedEntryIds` (e.g. the lines a chat answer
 * cites) emphasize those lines and scroll the first into view.
 *
 * A speaker marked `role: "teacher"` (matched to the teacher's voiceprint)
 * is tagged "Teacher", and a "Teacher" switch hides their lines (shown by
 * default; control it with `showTeacher`).
 */
function RecordedTranscriptCard({
  speakers: speakersProp,
  entries,
  translationLanguage,
  translationLanguageCode,
  onSpeakersChange,
  highlightedEntryId,
  highlightedEntryIds,
  playingEntryId,
  onPlayEntry,
  manageSpeakers = true,
  manageSpeakersOpen,
  defaultManageSpeakersOpen,
  onManageSpeakersOpenChange,
  showTeacher: showTeacherProp,
  defaultShowTeacher = true,
  onShowTeacherChange,
  variant = "card",
  className,
}: {
  /** Detected speakers; `name` is blank until the teacher assigns one */
  speakers: RecordedSpeaker[]
  entries: RecordedEntry[]
  /** Language the translations are in, e.g. "English" */
  translationLanguage?: string
  /** Its code, e.g. "EN", shown at the start of each translation */
  translationLanguageCode?: string
  onSpeakersChange?: (speakers: RecordedSpeaker[]) => void
  /** Entry to emphasize, e.g. the sentence a chat answer cites */
  highlightedEntryId?: string
  /** Several entries to emphasize, e.g. every passage a chat answer cites;
   * combined with `highlightedEntryId` */
  highlightedEntryIds?: string[]
  /** Entry whose audio segment is currently playing */
  playingEntryId?: string
  /** Adds a per-utterance play button; called with the entry to toggle */
  onPlayEntry?: (entry: RecordedEntry) => void
  /** Offer renaming, adding and removing speakers here. Turn off when names
   * come from elsewhere (e.g. assigned to students in a ContributionPanel):
   * the card then shows `speakers` as passed, kept in sync. */
  manageSpeakers?: boolean
  /** Whether the Manage speakers popover is open (controlled) */
  manageSpeakersOpen?: boolean
  defaultManageSpeakersOpen?: boolean
  onManageSpeakersOpenChange?: (open: boolean) => void
  /** The teacher's lines (a speaker with `role: "teacher"`) show
   * (controlled). A "Teacher" switch appears when a speaker is the teacher. */
  showTeacher?: boolean
  defaultShowTeacher?: boolean
  onShowTeacherChange?: (show: boolean) => void
  variant?: "card" | "embedded"
  className?: string
}) {
  const [managed, setSpeakers] = React.useState(speakersProp)
  // Start over from the passed speakers whenever they change (a new
  // recording or scope, or a re-analysis).
  const [syncedProp, setSyncedProp] = React.useState(speakersProp)
  if (speakersProp !== syncedProp) {
    setSyncedProp(speakersProp)
    setSpeakers(speakersProp)
  }
  const speakers = manageSpeakers ? managed : speakersProp
  const addedCount = React.useRef(0)

  const commit = (next: RecordedSpeaker[]) => {
    setSpeakers(next)
    onSpeakersChange?.(next)
  }

  const rename = (id: string, name: string) =>
    commit(
      speakers.map((speaker) =>
        speaker.id === id ? { ...speaker, name } : speaker
      )
    )

  const add = () => {
    addedCount.current += 1
    commit([...speakers, { id: `added-${addedCount.current}`, name: "" }])
  }

  const remove = (id: string) =>
    commit(speakers.filter((speaker) => speaker.id !== id))

  // Stable ordinal + name lookup for each speaker.
  const byId = React.useMemo(() => {
    const map = new Map<string, RecordedSpeaker & { ordinal: number }>()
    speakers.forEach((speaker, index) =>
      map.set(speaker.id, { ...speaker, ordinal: index + 1 })
    )
    return map
  }, [speakers])

  const highlighted = React.useMemo(() => {
    const ids = new Set(highlightedEntryIds)
    if (highlightedEntryId) ids.add(highlightedEntryId)
    return ids
  }, [highlightedEntryId, highlightedEntryIds])
  // Changes when the set of highlighted lines does, not on every new array.
  const highlightKey = [...highlighted].join("\n")

  // Bring the first highlighted line into view (in whichever box scrolls).
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!highlightKey) return
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches
    rootRef.current
      ?.querySelector(
        '[data-slot="transcript-utterance-row"][data-highlighted]'
      )
      ?.scrollIntoView({
        block: "center",
        behavior: reduceMotion ? "auto" : "smooth",
      })
  }, [highlightKey])

  const manage = manageSpeakers && (
    <ManageSpeakers
      speakers={speakers}
      onRename={rename}
      onAdd={add}
      onRemove={remove}
      open={manageSpeakersOpen}
      defaultOpen={defaultManageSpeakersOpen}
      onOpenChange={onManageSpeakersOpenChange}
    />
  )
  const [showTeacherState, setShowTeacherState] =
    React.useState(defaultShowTeacher)
  const showTeacher = showTeacherProp ?? showTeacherState
  const setShowTeacher = (show: boolean) => {
    setShowTeacherState(show)
    onShowTeacherChange?.(show)
  }
  const isTeacher = (entry: RecordedEntry) =>
    byId.get(entry.speakerId)?.role === "teacher"
  const hasTeacher = entries.some(isTeacher)
  const teacherSwitch = hasTeacher && (
    <HeaderSwitch
      label="Teacher"
      checked={showTeacher}
      onCheckedChange={setShowTeacher}
    />
  )
  const shown = showTeacher
    ? entries
    : entries.filter((entry) => !isTeacher(entry))

  const rows = shown.map((entry) => {
    const speaker = byId.get(entry.speakerId)
    const named = speaker?.name?.trim()
    const label = named ? named : `Speaker ${speaker?.ordinal ?? "?"}`
    const avatar = named ? initials(named) : String(speaker?.ordinal ?? "?")
    return (
      <RecordedRow
        key={entry.id}
        entry={entry}
        translationLanguage={translationLanguage}
        translationLanguageCode={translationLanguageCode}
        speakerLabel={label}
        speakerInitials={avatar}
        speaker={speaker}
        isHighlighted={highlighted.has(entry.id)}
        isPlaying={entry.id === playingEntryId}
        onPlayToggle={onPlayEntry && (() => onPlayEntry(entry))}
      />
    )
  })

  if (variant === "embedded") {
    return (
      <section
        ref={rootRef}
        data-slot="recorded-transcript-card"
        data-variant={variant}
        className={cn("flex flex-col gap-3", className)}
      >
        <div className="flex items-center justify-between gap-2">
          <SectionLabel>Transcript</SectionLabel>
          <div className="flex items-center gap-2">
            {teacherSwitch}
            {manage}
          </div>
        </div>
        <div className="flex flex-col gap-5">{rows}</div>
      </section>
    )
  }

  return (
    <Card
      ref={rootRef}
      data-slot="recorded-transcript-card"
      data-variant={variant}
      className={cn("flex min-h-0 flex-col", className)}
    >
      <CardHeader>
        <CardTitle>Transcript</CardTitle>
        {(manage || teacherSwitch) && (
          <CardAction className="flex items-center gap-2">
            {teacherSwitch}
            {manage}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-5 px-(--card-spacing) py-1">
            {rows}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export { RecordedTranscriptCard }
