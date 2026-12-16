"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  AudioLinesIcon,
  CaptionsOffIcon,
  CheckCheckIcon,
  ClockIcon,
  LanguagesIcon,
  ListFilterIcon,
  QrCodeIcon,
  UsersIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Card,
  CardAction,
  CardContent,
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { PanelCloseButton } from "@/components/patterns/panel-close-button"
import { HeaderSwitch } from "@/components/slai/header-switch"
import { ALL_GROUPS } from "@/components/slai/group-switcher"
import { NoisyAudioBanner } from "@/components/slai/noisy-audio-banner"
import { RecordingTimer } from "@/components/slai/recording-timer"
import {
  isStaff,
  useStudentsOnly,
  type StudentsOnlyProps,
} from "@/components/slai/lib/students-only"
import { SpeakerTags, type SpeakerRole } from "@/components/slai/speaker-tags"
import { initials } from "@/lib/format"
import {
  SessionStatusBadge,
  type SessionStatus,
} from "@/components/slai/session-status-badge"
import { StudentChip } from "@/components/slai/student-chip"
import { TranscriptUtteranceRow } from "@/components/slai/transcript-utterance-row"

/** Who said a live line, when voice matching named them. */
export interface TranscriptSpeaker {
  name: string
  /** "teacher" or "aide" (a classroom aide) when it isn't a student */
  role?: SpeakerRole
}

export interface TranscriptEntry {
  id: string
  /** Formatted time of the utterance, e.g. "3:42 PM" */
  timestamp?: string
  /** Exact time (epoch ms or ISO string). Orders lines across groups and
   * places the check-in divider; without it lines are ordered by
   * `timestamp`, to the minute. */
  at?: number | string
  /** Detected language of the utterance, e.g. "Marathi"; omit when the
   * language is unknown */
  language?: string
  /** The language's code, e.g. "ES" ("ES/EN" for a line in both): shows at
   * the start of the line instead of `language` beside the name */
  languageCode?: string
  /** Who said it, matched by voice; omit when unknown (the row then shows
   * no name) */
  speaker?: TranscriptSpeaker
  /** Voice matching hasn't finished with this line, so it may still be named
   * or split. It shows as muted text under "Identifying speakers…", after the
   * finished lines, until this is cleared. Set a time limit: matching can
   * fail. */
  matching?: boolean
  original: string
  /** Rendered stacked below the original; hidden when identical to it */
  translation?: string
}

export interface TranscriptGroup {
  id: string
  name: string
  memberCount: number
  active?: boolean
  /** Audio state for this group; colors its dot in the group switcher */
  status?: SessionStatus
  /** Formatted start time, e.g. "3:38 PM" */
  startedAt?: string
  /** Seconds this group has been recording, pauses excluded, from your own
   * clock. Shown after the status badge while this group is in scope. */
  recordedSeconds?: number
  students?: string[]
  /** The group's audio was flagged as too noisy for reliable transcription */
  noisyAudio?: boolean
  entries: TranscriptEntry[]
}

/** How close to the bottom still counts as "at the latest line". Small, so
 * even a slight scroll up stops the transcript from following. */
const PINNED_THRESHOLD_PX = 4

function toTime(at: number | string) {
  return typeof at === "number" ? at : Date.parse(at)
}

/** Chronological order: exact times when both lines have one, else minutes. */
function compareEntries(a: TranscriptEntry, b: TranscriptEntry) {
  if (a.at !== undefined && b.at !== undefined) {
    return toTime(a.at) - toTime(b.at)
  }
  return toMinutes(a.timestamp) - toMinutes(b.timestamp)
}

function CheckInDivider({ label }: { label: string }) {
  return (
    <div
      role="separator"
      aria-label={`Checked in at ${label}`}
      className="flex items-center gap-2 text-xs text-muted-foreground"
    >
      <span aria-hidden className="flex-1 border-t border-dashed" />
      Checked in · {label}
      <span aria-hidden className="flex-1 border-t border-dashed" />
    </div>
  )
}

/** "Group 1", "Group 1 and Group 2", "Group 1, Group 2 and Group 3". */
function joinNames(names: string[]) {
  return names.length <= 1
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

/** Parse a "3:41 PM" display time into minutes for chronological merging. */
function toMinutes(time?: string) {
  if (!time) return 0
  const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i)
  if (!match) return 0
  let hours = parseInt(match[1], 10) % 12
  if (/pm/i.test(match[3])) hours += 12
  return hours * 60 + parseInt(match[2], 10)
}

function TranscriptRow({
  entry,
  groupName,
  translationLanguage,
  translationLanguageCode,
  isHighlighted,
}: {
  entry: TranscriptEntry
  translationLanguage?: string
  translationLanguageCode?: string
  /** Set in the combined view to show which group the line came from */
  groupName?: string
  isHighlighted?: boolean
}) {
  return (
    <TranscriptUtteranceRow
      isHighlighted={isHighlighted}
      leading={
        <Avatar size="sm" className="mt-0.5" aria-hidden>
          <AvatarFallback>
            {entry.speaker ? (
              initials(entry.speaker.name)
            ) : (
              <AudioLinesIcon className="size-3" />
            )}
          </AvatarFallback>
        </Avatar>
      }
      meta={
        (entry.speaker || groupName) && (
          <>
            {entry.speaker && (
              <span className="inline-flex items-center gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  {entry.speaker.name}
                </span>
                <SpeakerTags role={entry.speaker.role} />
              </span>
            )}
            {groupName && (
              <Badge variant="outline" className="h-4 px-1.5 text-xs">
                {groupName}
              </Badge>
            )}
          </>
        )
      }
      entry={entry}
      translationLanguage={translationLanguage}
      translationLanguageCode={translationLanguageCode}
    />
  )
}

/** A line whose speakers aren't known yet: its words, muted like the ones
 * still being recognized, so it doesn't read as a finished line. */
function MatchingLine({
  entry,
  groupName,
}: {
  entry: TranscriptEntry
  /** Set in the combined view to show which group the line came from */
  groupName?: string
}) {
  return (
    <div
      data-slot="transcript-matching-line"
      className="flex flex-col gap-0.5 pl-9 text-sm leading-relaxed text-muted-foreground italic"
    >
      <p>
        {groupName && `${groupName}: `}
        {entry.original}
      </p>
      {entry.translation && entry.translation !== entry.original && (
        <p className="text-xs">{entry.translation}</p>
      )}
    </div>
  )
}

/**
 * Hero card for the live session. Shows the active group's transcript — or
 * every group's, interleaved in time order and badged — with translations
 * stacked below each utterance. A line names its speaker when voice
 * matching identified them (`TranscriptEntry.speaker`), and stays below the
 * finished lines as muted text while that runs (`matching`), so lines don't
 * change once they're in the transcript. With `languageCode`
 * on entries and `translationLanguageCode`, each text starts with its
 * language's code ("ES …", then "EN …" below); without, the language's name
 * is beside the speaker's. Also used after a session (with
 * `title="Transcript"`) to show the raw, speaker-unknown transcript
 * alongside the diarized one.
 *
 * A single group's students show as `StudentChip`s under the header, as on
 * the student's recording screen; without names, the meta line counts them.
 * A single group's `recordedSeconds` shows as a timer after the status badge.
 * Groups flagged `noisyAudio` get a warning above the lines; `checkIns` mark
 * where each check-in happened, and `onCheckIn` adds the "Check in" button
 * that lets a teacher mark how far they have read; `interimText` shows words still being
 * recognized; `transcriptionEnabled={false}` explains that live
 * transcription is off.
 *
 * Lines voice-matched to the teacher (`speaker.role: "teacher"`) are tagged
 * "Teacher", and a classroom aide's (`"aide"`) "Classroom Aide". Once
 * either has a line, a "Students only" switch in the header hides them (off by
 * default; control it with `studentsOnly`). On the Live page the setting is in
 * the Session menu instead: pass `studentsOnly` alone, and the header only says
 * "Students only" while it's on.
 *
 * After a session, pass `status={null}` to drop the status badge, and
 * `translationToggle` to add a "Translation" switch that shows or hides the
 * translations (shown by default; control it with `showTranslations`).
 *
 * `highlightedEntryId` (e.g. the line a chat answer cites) scrolls that line
 * into view and emphasizes it; `highlightedEntryIds` does the same for
 * several lines (e.g. an idea built across turns by different speakers),
 * scrolling to the first. While a line is highlighted, `autoScroll` pauses
 * so new lines don't carry it away; with `onHighlightedEntryIdChange` or
 * `onHighlightedEntryIdsChange` a "Back to latest" button clears it and
 * resumes following. `autoScroll` also pauses while the reader has scrolled
 * up from the newest line, with "Back to latest" to return to it.
 */
function TranscriptCard({
  title = "Live transcript",
  groups,
  scope = ALL_GROUPS,
  status = "recording",
  translationLanguage,
  translationLanguageCode,
  allLabel = "All groups",
  autoScroll = true,
  highlightedEntryId,
  onHighlightedEntryIdChange,
  highlightedEntryIds,
  onHighlightedEntryIdsChange,
  checkIns: checkInsProp,
  checkIn,
  onCheckIn,
  checkingIn = false,
  checkInDisabled = false,
  interimText,
  transcriptionEnabled = true,
  onOpenLanguageSettings,
  translationToggle = false,
  showTranslations: showTranslationsProp,
  defaultShowTranslations = true,
  onShowTranslationsChange,
  studentsOnly: studentsOnlyProp,
  defaultStudentsOnly,
  onStudentsOnlyChange,
  showTeacher,
  defaultShowTeacher,
  onShowTeacherChange,
  action,
  onClose,
  notice,
  className,
}: StudentsOnlyProps & {
  title?: React.ReactNode
  groups: TranscriptGroup[]
  /** Active group id, or `ALL_GROUPS` for the combined view */
  scope?: string
  /** Audio state shown as a badge beside the title; `null` hides it */
  status?: SessionStatus | null
  /** Language translations are rendered in, e.g. "English" */
  translationLanguage?: string
  /** Its code, e.g. "EN", shown at the start of each translation */
  translationLanguageCode?: string
  /** Label for the combined view, shown in the scope badge */
  allLabel?: string
  /** Keep the newest entries in view as they arrive */
  autoScroll?: boolean
  /** Entry to emphasize, e.g. the sentence a chat answer cites; scrolled
   * into view, and pauses `autoScroll` while set */
  highlightedEntryId?: string
  /** Clears the highlight ("Back to latest" while following new lines) */
  onHighlightedEntryIdChange?: (id: string | undefined) => void
  /** Several entries to emphasize, e.g. every line a chat answer cites;
   * combined with `highlightedEntryId`. The first in transcript order is
   * scrolled into view. */
  highlightedEntryIds?: string[]
  /** Clears `highlightedEntryIds` (called with `[]` by "Back to latest") */
  onHighlightedEntryIdsChange?: (ids: string[]) => void
  /** Check-ins to mark with a divider where each falls among the lines (needs
   * `at` on entries). `label` is what follows "Checked in", e.g. "3:42 PM". */
  checkIns?: { at: number | string; label: string }[]
  /** @deprecated Use `checkIns` instead. */
  checkIn?: { at: number | string; label: string }
  /** Adds a "Check in" button beside the scope badge */
  onCheckIn?: () => void
  /** Check-in request in flight */
  checkingIn?: boolean
  /** Disables "Check in", e.g. when nothing new was said since the last one */
  checkInDisabled?: boolean
  /** Words still being recognized, shown muted after the last line */
  interimText?: string
  /** Live transcription is on for the session; when off, the card says so */
  transcriptionEnabled?: boolean
  /** Adds a "Language settings" button to the transcription-off state */
  onOpenLanguageSettings?: () => void
  /** Adds a "Translation" switch to the header that shows or hides translations */
  translationToggle?: boolean
  /** Translations are shown under each line (controlled) */
  showTranslations?: boolean
  defaultShowTranslations?: boolean
  onShowTranslationsChange?: (show: boolean) => void
  /**
   * Header actions beside the scope badge, after the Translation switch, e.g.
   * a "Speakers" `HeaderSwitch` and a "Retranscribe…" button
   */
  action?: React.ReactNode
  /** Adds a "Close transcript" button in the header's corner, for a panel the
   * toolbar's "Transcript" `PanelToggle` opens again */
  onClose?: () => void
  /** A callout above the lines, e.g. an InsightCallout saying the transcript
   * may be unreliable; shown with the noisy-audio warning */
  notice?: React.ReactNode
  className?: string
}) {
  const isAll = scope === ALL_GROUPS
  const activeGroup = groups.find((group) => group.id === scope)
  const scopeLabel = isAll ? allLabel : activeGroup?.name
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [showTranslationsState, setShowTranslationsState] = React.useState(
    defaultShowTranslations
  )
  const showTranslations = showTranslationsProp ?? showTranslationsState
  const setShowTranslations = (show: boolean) => {
    setShowTranslationsState(show)
    onShowTranslationsChange?.(show)
  }

  const [studentsOnly, setStudentsOnly] = useStudentsOnly({
    studentsOnly: studentsOnlyProp,
    defaultStudentsOnly,
    onStudentsOnlyChange,
    showTeacher,
    defaultShowTeacher,
    onShowTeacherChange,
  })

  const allRows = React.useMemo(() => {
    if (isAll) {
      return groups
        .flatMap((group) => group.entries.map((entry) => ({ entry, group })))
        .sort((a, b) => compareEntries(a.entry, b.entry))
    }
    return (activeGroup?.entries ?? []).map((entry) => ({
      entry,
      group: activeGroup,
    }))
  }, [isAll, groups, activeGroup])
  // Set from outside, e.g. the Session menu: no switch here
  const studentsOnlySetElsewhere =
    studentsOnlyProp !== undefined && !onStudentsOnlyChange
  const hasStaff = allRows.some(({ entry }) => isStaff(entry.speaker?.role))
  const rows = React.useMemo(
    () =>
      studentsOnly
        ? allRows.filter(({ entry }) => !isStaff(entry.speaker?.role))
        : allRows,
    [allRows, studentsOnly]
  )

  // Each divider goes before the first line after its check-in, or after the
  // last line when nothing has been said since. Keyed by that line's index.
  const dividers = React.useMemo(() => {
    const byIndex = new Map<number, { at: number | string; label: string }[]>()
    if (rows.length === 0) return byIndex
    if (!rows.every(({ entry }) => entry.at !== undefined)) return byIndex
    const checkIns = checkInsProp ?? (checkIn ? [checkIn] : [])
    const oldestFirst = [...checkIns].sort(
      (a, b) => toTime(a.at) - toTime(b.at)
    )
    for (const checkIn of oldestFirst) {
      const time = toTime(checkIn.at)
      const found = rows.findIndex(({ entry }) => toTime(entry.at!) > time)
      const index = found === -1 ? rows.length : found
      byIndex.set(index, [...(byIndex.get(index) ?? []), checkIn])
    }
    return byIndex
  }, [checkInsProp, checkIn, rows])

  const highlighted = React.useMemo(() => {
    const ids = new Set(highlightedEntryIds)
    if (highlightedEntryId) ids.add(highlightedEntryId)
    return ids
  }, [highlightedEntryId, highlightedEntryIds])

  // Where the lines still being matched start. Later lines wait with them, so
  // finished lines are only ever added at the end; a highlighted line (and
  // the ones before it) shows as finished, so it can be pointed at.
  const matchingFrom = React.useMemo(() => {
    const shown = rows.reduce(
      (last, { entry }, index) => (highlighted.has(entry.id) ? index : last),
      -1
    )
    const first = rows.findIndex(
      ({ entry }, index) => entry.matching && index > shown
    )
    return first === -1 ? rows.length : first
  }, [rows, highlighted])

  const noisyGroups = (isAll ? groups : activeGroup ? [activeGroup] : [])
    .filter((group) => group.noisyAudio)
    .map((group) => group.name)

  // Changes when the set of highlighted lines does, not on every new array.
  const highlightKey = [...highlighted].join("\n")

  const getViewport = React.useCallback(
    () =>
      scrollRef.current?.querySelector<HTMLElement>(
        '[data-slot="scroll-area-viewport"]'
      ) ?? null,
    []
  )

  // Pinned while the reader is at the bottom. Scrolling up, even a little,
  // unpins, so new lines don't pull the reader away from what they're
  // reading; scrolling back to the bottom (or "Back to latest") re-pins.
  const [pinned, setPinned] = React.useState(true)
  React.useEffect(() => {
    const viewport = getViewport()
    if (!viewport) return
    const onScroll = () => {
      const fromBottom =
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
      setPinned(fromBottom <= PINNED_THRESHOLD_PX)
    }
    viewport.addEventListener("scroll", onScroll, { passive: true })
    return () => viewport.removeEventListener("scroll", onScroll)
  }, [getViewport])

  // A different scope starts at its newest line.
  const [pinnedScope, setPinnedScope] = React.useState(scope)
  if (pinnedScope !== scope) {
    setPinnedScope(scope)
    setPinned(true)
  }

  // Follow new lines while pinned and no line is highlighted. A layout
  // effect, so the jump lands before the browser paints or fires a scroll
  // event for the grown content (which would read as "scrolled up"). Keyed
  // on `rows` rather than the count: a consumer that keeps only the latest N
  // lines adds one and drops one, and a late translation grows a line.
  const following = autoScroll && pinned && highlighted.size === 0
  React.useLayoutEffect(() => {
    if (!following) return
    const viewport = getViewport()
    viewport?.scrollTo({ top: viewport.scrollHeight })
  }, [following, getViewport, scope, rows, interimText, showTranslations])

  const canClearHighlight = Boolean(
    onHighlightedEntryIdChange || onHighlightedEntryIdsChange
  )
  const showBackToLatest =
    autoScroll && (!pinned || (highlighted.size > 0 && canClearHighlight))
  const backToLatest = () => {
    onHighlightedEntryIdChange?.(undefined)
    onHighlightedEntryIdsChange?.([])
    setPinned(true)
    const viewport = getViewport()
    viewport?.scrollTo({ top: viewport.scrollHeight })
  }

  // Bring the highlighted line into view (the page too, on small screens).
  React.useEffect(() => {
    if (!highlightKey) return
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches
    scrollRef.current
      ?.querySelector(
        '[data-slot="transcript-utterance-row"][data-highlighted]'
      )
      ?.scrollIntoView({
        block: "center",
        behavior: reduceMotion ? "auto" : "smooth",
      })
  }, [highlightKey, scope])

  const studentNames = (!isAll && activeGroup?.students) || []

  return (
    <Card
      data-slot="transcript-card"
      className={cn("flex min-h-0 flex-col", className)}
    >
      <CardHeader className="flex items-start gap-x-3">
        {/* Wraps, so in a narrow card (beside another panel) the actions get
            their own row instead of squeezing the title; the close button
            stays in the corner. */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
          <CardTitle className="flex flex-auto flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>{title}</span>
            {status && <SessionStatusBadge status={status} />}
            {!isAll && activeGroup?.recordedSeconds !== undefined && (
              <RecordingTimer
                seconds={activeGroup.recordedSeconds}
                compact
                className="text-sm text-muted-foreground"
              />
            )}
          </CardTitle>
          {(scopeLabel || action || translationToggle || onCheckIn) && (
            <CardAction className="flex flex-wrap items-center gap-2">
              {translationToggle && (
                <HeaderSwitch
                  label="Translation"
                  checked={showTranslations}
                  onCheckedChange={setShowTranslations}
                />
              )}
              {action}
              {onCheckIn && transcriptionEnabled && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onCheckIn}
                  disabled={checkingIn || checkInDisabled}
                >
                  {checkingIn ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <CheckCheckIcon data-icon="inline-start" />
                  )}
                  Check in
                </Button>
              )}
              {scopeLabel && <Badge variant="secondary">{scopeLabel}</Badge>}
            </CardAction>
          )}
          {/* The details wrap beside the switch, which keeps its corner */}
          <div className="flex w-full items-center gap-x-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {isAll ? (
                <span className="flex items-center gap-1">
                  <UsersIcon className="size-3.5" />
                  {groups.length} groups ·{" "}
                  {groups.reduce(
                    (total, group) => total + group.memberCount,
                    0
                  )}{" "}
                  students
                </span>
              ) : (
                <>
                  {activeGroup?.startedAt && (
                    <span className="flex items-center gap-1">
                      <ClockIcon className="size-3.5" />
                      Started {activeGroup.startedAt}
                    </span>
                  )}
                  {!studentNames.length &&
                    (activeGroup?.memberCount ?? 0) > 0 && (
                      <span className="flex items-center gap-1">
                        <UsersIcon className="size-3.5" />
                        {activeGroup?.memberCount} students
                      </span>
                    )}
                </>
              )}
              {translationLanguage && showTranslations && (
                <span className="flex items-center gap-1">
                  <LanguagesIcon className="size-3.5" />
                  Translated to {translationLanguage}
                </span>
              )}
              {studentsOnlySetElsewhere && studentsOnly && (
                <span className="flex items-center gap-1">
                  <ListFilterIcon className="size-3.5" />
                  Students only
                </span>
              )}
            </div>
            {hasStaff && !studentsOnlySetElsewhere && (
              <HeaderSwitch
                label="Students only"
                checked={studentsOnly}
                onCheckedChange={setStudentsOnly}
                className="shrink-0"
              />
            )}
          </div>
          {studentNames.length > 0 && (
            <div className="mt-1 flex w-full flex-wrap gap-2">
              {studentNames.map((name, index) => (
                <StudentChip key={`${name}-${index}`} name={name} />
              ))}
            </div>
          )}
        </div>
        {onClose && (
          <PanelCloseButton aria-label="Close transcript" onClick={onClose} />
        )}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        {transcriptionEnabled && (noisyGroups.length > 0 || notice) && (
          <div className="flex flex-col gap-3 px-(--card-spacing) pb-3">
            {notice}
            {noisyGroups.length > 0 && (
              <NoisyAudioBanner
                title={
                  isAll
                    ? `Audio may be too noisy in ${joinNames(noisyGroups)}`
                    : undefined
                }
              />
            )}
          </div>
        )}
        <div className="relative flex min-h-0 flex-1 flex-col">
          <ScrollArea ref={scrollRef} className="min-h-0 flex-1">
            {!transcriptionEnabled ? (
              <Empty className="h-full">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <CaptionsOffIcon />
                  </EmptyMedia>
                  <EmptyTitle>Live transcription is off</EmptyTitle>
                  <EmptyDescription>
                    Turn it on in language settings to see what groups say.
                  </EmptyDescription>
                </EmptyHeader>
                {onOpenLanguageSettings && (
                  <EmptyContent>
                    <Button variant="outline" onClick={onOpenLanguageSettings}>
                      <LanguagesIcon data-icon="inline-start" />
                      Language settings
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            ) : rows.length === 0 && !interimText ? (
              <Empty className="h-full">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <AudioLinesIcon />
                  </EmptyMedia>
                  <EmptyTitle>Waiting for students to speak</EmptyTitle>
                  <EmptyDescription>
                    Lines appear here as each group talks.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div
                role="log"
                aria-live="polite"
                aria-label="Transcript"
                className="flex flex-col gap-5 px-(--card-spacing) py-1"
              >
                {rows.map(({ entry, group }, index) => (
                  <React.Fragment key={`${group?.id}-${entry.id}`}>
                    {dividers.get(index)?.map((checkIn) => (
                      <CheckInDivider
                        key={`${checkIn.at}-${checkIn.label}`}
                        label={checkIn.label}
                      />
                    ))}
                    {index === matchingFrom && (
                      <p
                        data-slot="transcript-matching-label"
                        className="flex items-center gap-2 pl-9 text-xs text-muted-foreground"
                      >
                        <Spinner className="size-3" />
                        Identifying speakers…
                      </p>
                    )}
                    {index >= matchingFrom ? (
                      <MatchingLine
                        entry={
                          showTranslations
                            ? entry
                            : { ...entry, translation: undefined }
                        }
                        groupName={isAll ? group?.name : undefined}
                      />
                    ) : (
                      <TranscriptRow
                        entry={
                          showTranslations
                            ? entry
                            : { ...entry, translation: undefined }
                        }
                        translationLanguage={translationLanguage}
                        translationLanguageCode={translationLanguageCode}
                        groupName={isAll ? group?.name : undefined}
                        isHighlighted={highlighted.has(entry.id)}
                      />
                    )}
                  </React.Fragment>
                ))}
                {dividers.get(rows.length)?.map((checkIn) => (
                  <CheckInDivider
                    key={`${checkIn.at}-${checkIn.label}`}
                    label={checkIn.label}
                  />
                ))}
                {interimText && (
                  <p
                    data-slot="transcript-interim"
                    className="pl-9 text-sm text-muted-foreground italic"
                  >
                    {interimText}
                  </p>
                )}
              </div>
            )}
          </ScrollArea>
          {showBackToLatest && (
            <Button
              variant="secondary"
              size="sm"
              className="absolute bottom-3 left-1/2 -translate-x-1/2 shadow-raised"
              onClick={backToLatest}
            >
              <ArrowDownIcon data-icon="inline-start" />
              Back to latest
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Shown when a session is running but no student groups have joined yet.
 */
function GroupsEmptyState({
  onShowInvite,
  className,
}: {
  onShowInvite?: () => void
  className?: string
}) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <UsersIcon />
        </EmptyMedia>
        <EmptyTitle>No groups yet</EmptyTitle>
        <EmptyDescription>
          Share the invite link or QR code and groups will appear here once
          students join.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onShowInvite}>
          <QrCodeIcon data-icon="inline-start" />
          Show invite
        </Button>
      </EmptyContent>
    </Empty>
  )
}

export { TranscriptCard, GroupsEmptyState }
