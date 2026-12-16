import * as React from "react"
import { RefreshCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  ContributionPanel,
  type ContributionSpeaker,
} from "@/components/slai/contribution-panel"
import {
  DiarizationPanel,
  type DiarizationState,
} from "@/components/slai/diarization-panel"
import { HeaderSwitch } from "@/components/slai/header-switch"
import { InsightCallout } from "@/components/slai/insight-callout"
import { LanguageCombobox } from "@/components/slai/language-combobox"
import { DEFAULT_LANGUAGES } from "@/components/slai/language-settings-form"
import {
  RecordedTranscriptCard,
  type RecordedEntry,
} from "@/components/slai/recorded-transcript-card"
import {
  SpeakerForm,
  type SpeakerCountMode,
} from "@/components/slai/speaker-form"
import { TranscriptCard } from "@/components/slai/transcript-card"
import { LANGUAGE_CODES } from "./_ai-demo"

/** The review toolbar's language: what summaries, transcripts and answers
 * are shown in. */
export function ViewLanguagePicker() {
  const [value, setValue] = React.useState<string | undefined>("English (US)")
  return (
    <LanguageCombobox
      aria-label="View in language"
      className="w-44"
      languages={DEFAULT_LANGUAGES}
      noneLabel="Original"
      value={value}
      onValueChange={setValue}
    />
  )
}

/** "Retranscribe…" in the transcript's header, as the app builds it. */
function RetranscribeDialog() {
  const uid = React.useId()
  const [language1, setLanguage1] = React.useState<string | undefined>(
    "Spanish"
  )
  const [language2, setLanguage2] = React.useState<string | undefined>(
    "English (US)"
  )
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Retranscribe">
          <RefreshCwIcon data-icon="inline-start" />
          <span className="hidden @xl/card-header:inline">Retranscribe…</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Retranscribe recording</DialogTitle>
          <DialogDescription>
            Transcribes the whole recording again from its audio.
          </DialogDescription>
        </DialogHeader>
        <InsightCallout
          variant="warning"
          title="This updates what you've reviewed"
        >
          The transcript and summary are replaced. Speakers and goals may need
          to be analyzed again.
        </InsightCallout>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={`${uid}-language-1`}>
              Spoken language
            </FieldLabel>
            <LanguageCombobox
              id={`${uid}-language-1`}
              languages={DEFAULT_LANGUAGES}
              noneLabel="Auto-detect"
              value={language1}
              onValueChange={(value) => {
                setLanguage1(value)
                if (!value) setLanguage2(undefined)
              }}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${uid}-language-2`}>
              Second language
              <span className="font-normal text-muted-foreground">
                — optional
              </span>
            </FieldLabel>
            <LanguageCombobox
              id={`${uid}-language-2`}
              languages={DEFAULT_LANGUAGES}
              noneLabel="None"
              value={language2}
              onValueChange={setLanguage2}
              disabled={!language1}
            />
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Retranscribe</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * A recording's one transcript, as both review pages show it: plain lines,
 * or lines by speaker with the "Speakers" switch on (speaking time, who each
 * speaker is, and a play button per line). Key it by recording.
 */
export function ReviewTranscript({
  entries: entriesProp,
  speakers,
  students,
  scopeLabel,
  defaultShowSpeakers = false,
  defaultState = "ready",
  highlightedEntryId,
  onClose,
  className,
}: {
  entries: RecordedEntry[]
  speakers: ContributionSpeaker[]
  /** Who a speaker can be assigned to */
  students: string[]
  scopeLabel?: string
  defaultShowSpeakers?: boolean
  /** Where the speaker analysis stands */
  defaultState?: DiarizationState
  highlightedEntryId?: string
  /** Closes the transcript panel */
  onClose?: () => void
  className?: string
}) {
  // Each line starts with its language's code, like the live transcript
  const entries = entriesProp.map((entry) => ({
    ...entry,
    languageCode: entry.language && LANGUAGE_CODES[entry.language],
  }))
  const [showSpeakers, setShowSpeakers] = React.useState(defaultShowSpeakers)
  const [showTranslations, setShowTranslations] = React.useState(true)
  const [state, setState] = React.useState(defaultState)
  const [mode, setMode] = React.useState<SpeakerCountMode>("auto")
  const [count, setCount] = React.useState(2)
  const [assigned, setAssigned] = React.useState<
    Record<string, string | undefined>
  >(() => Object.fromEntries(speakers.map((s) => [s.id, s.student])))
  const [playingEntryId, setPlayingEntryId] = React.useState<string>()

  React.useEffect(() => {
    if (state !== "loading") return
    const id = setTimeout(() => setState("ready"), 2500)
    return () => clearTimeout(id)
  }, [state])

  const actions = (
    <>
      <HeaderSwitch
        label="Speakers"
        checked={showSpeakers}
        onCheckedChange={setShowSpeakers}
      />
      <RetranscribeDialog />
    </>
  )

  if (!showSpeakers)
    return (
      <TranscriptCard
        className={className}
        onClose={onClose}
        title="Transcript"
        groups={[
          {
            id: "recording",
            name: scopeLabel ?? "",
            memberCount: scopeLabel ? students.length : 0,
            students: scopeLabel ? students : undefined,
            entries,
          },
        ]}
        scope="recording"
        status={null}
        translationToggle
        showTranslations={showTranslations}
        onShowTranslationsChange={setShowTranslations}
        translationLanguage="English"
        translationLanguageCode="EN"
        autoScroll={false}
        highlightedEntryId={highlightedEntryId}
        action={actions}
      />
    )

  return (
    <DiarizationPanel
      className={className}
      onClose={onClose}
      title="Transcript"
      action={
        <>
          <HeaderSwitch
            label="Translation"
            checked={showTranslations}
            onCheckedChange={setShowTranslations}
          />
          {actions}
        </>
      }
      state={state}
      scopeLabel={scopeLabel}
      elapsedSeconds={2}
      form={
        <SpeakerForm
          value={mode}
          onValueChange={setMode}
          speakerCount={count}
          onSpeakerCountChange={setCount}
          analyzed={state === "ready"}
          onAnalyze={() => setState("loading")}
        />
      }
    >
      <ContributionPanel
        variant="embedded"
        speakers={speakers.map((speaker) => ({
          ...speaker,
          student: assigned[speaker.id],
        }))}
        students={students}
        onAssign={(speakerId, student) =>
          setAssigned((prev) => ({ ...prev, [speakerId]: student }))
        }
      />
      <RecordedTranscriptCard
        variant="embedded"
        // Names come from Speaking time, so no popover here.
        manageSpeakers={false}
        speakers={speakers.map((speaker) => ({
          id: speaker.id,
          name: assigned[speaker.id] ?? "",
          role: speaker.role,
        }))}
        entries={
          showTranslations
            ? entries
            : entries.map((entry) => ({ ...entry, translation: undefined }))
        }
        translationLanguage="English"
        translationLanguageCode="EN"
        highlightedEntryId={highlightedEntryId}
        playingEntryId={playingEntryId}
        onPlayEntry={(entry) =>
          setPlayingEntryId((id) => (id === entry.id ? undefined : entry.id))
        }
      />
    </DiarizationPanel>
  )
}
