"use client"

import * as React from "react"
import { MicIcon, RefreshCwIcon, RotateCcwIcon, SquareIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useControllableState } from "@/lib/use-controllable-state"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { AudioPlayerCard } from "@/components/slai/audio-player-card"
import { LiveWaveform } from "@/components/slai/live-waveform"
import { RecordingTimer } from "@/components/slai/recording-timer"
import { useVoiceprintPrompt } from "@/components/slai/lib/voiceprint-prompts"

export type VoiceprintRecordStatus =
  "idle" | "starting" | "recording" | "recorded" | "saving"

/**
 * Records a voice sample. By default a teacher records a student
 * (`studentName`); `variant="teacher"` is the teacher recording their own
 * (`name`), so their turns in group recordings are named and kept out of
 * the students' results. `variant="aide"` records a classroom aide (`name`),
 * for the same reason. While recording, the same talking points as
 * `StudentVoiceRecorder` show: a question that moves on by itself or on
 * "New question", or a passage to read instead.
 *
 * The app owns the microphone: it passes `status`, `seconds` and `stream`
 * from its recorder, and stops at `maxSeconds`. Recording can't start until
 * the consent box is ticked, and a sample under `minSeconds` can't be saved.
 */
function VoiceprintRecordDialog({
  variant = "student",
  name,
  studentName,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  status = "idle",
  seconds = 0,
  minSeconds = 30,
  maxSeconds = 60,
  stream,
  clipUrl,
  error,
  onStart,
  onStop,
  onRetake,
  onSave,
  className,
}: {
  /** `student`: a teacher records a student. `teacher`: a teacher records
   * their own voiceprint. `aide`: a teacher records a classroom aide. */
  variant?: "student" | "teacher" | "aide"
  /** The student (or with another `variant`, the teacher or aide) being
   * recorded; used in the talking points */
  name?: string
  /** The student being recorded; same as `name` */
  studentName?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  status?: VoiceprintRecordStatus
  /** Seconds recorded so far, or the finished sample's length */
  seconds?: number
  /** Shortest sample that can be saved */
  minSeconds?: number
  /** Where the progress bar ends; the app stops the recorder here */
  maxSeconds?: number
  /** The recorder's microphone stream, for the waveform */
  stream?: MediaStream | null
  /** The finished sample, to listen to before saving */
  clipUrl?: string
  /** Why starting or saving failed */
  error?: string
  onStart?: () => void
  onStop?: () => void
  /** Discards the sample and returns to `idle` */
  onRetake?: () => void
  onSave?: () => void
  className?: string
}) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent data-slot="voiceprint-record-dialog" className={className}>
        {/* Mounted only while open, so each student starts unconfirmed. */}
        <VoiceprintRecordSteps
          variant={variant}
          name={name ?? studentName ?? ""}
          status={status}
          seconds={seconds}
          minSeconds={minSeconds}
          maxSeconds={maxSeconds}
          stream={stream}
          clipUrl={clipUrl}
          error={error}
          onCancel={() => setOpen(false)}
          onStart={onStart}
          onStop={onStop}
          onRetake={onRetake}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  )
}

function VoiceprintRecordSteps({
  variant,
  name,
  status,
  seconds,
  minSeconds,
  maxSeconds,
  stream,
  clipUrl,
  error,
  onCancel,
  onStart,
  onStop,
  onRetake,
  onSave,
}: {
  variant: "student" | "teacher" | "aide"
  name: string
  status: VoiceprintRecordStatus
  seconds: number
  minSeconds: number
  maxSeconds: number
  stream?: MediaStream | null
  clipUrl?: string
  error?: string
  onCancel: () => void
  onStart?: () => void
  onStop?: () => void
  onRetake?: () => void
  onSave?: () => void
}) {
  const [confirmed, setConfirmed] = React.useState(false)
  const consentId = React.useId()
  const busy = status === "starting" || status === "saving"
  const before = status === "idle" || status === "starting"
  const tooShort = status === "recorded" && seconds < minSeconds
  const isSelf = variant === "teacher"

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isSelf ? "Record your voiceprint" : `Record ${name}'s voiceprint`}
        </DialogTitle>
        <DialogDescription>
          {isSelf
            ? `A ${minSeconds} to ${maxSeconds} second sample helps tell your voice apart from your students' in group recordings, so your turns are marked as yours and not counted as theirs.`
            : variant === "aide"
              ? `A ${minSeconds} to ${maxSeconds} second sample helps tell ${name}'s voice apart from the students' in this class's group recordings, so their turns are marked Classroom Aide and not counted as a student's.`
              : `A ${minSeconds} to ${maxSeconds} second sample helps match ${name} to their voice in group recordings.`}
        </DialogDescription>
      </DialogHeader>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {before && (
        <>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground">
            {isSelf ? (
              <>
                <li>
                  Questions show on screen while you record: answer them out
                  loud, or read the passage instead.
                </li>
                <li>Talk in your usual classroom voice.</li>
              </>
            ) : (
              <>
                <li>
                  Questions show on screen while you record: {name} answers them
                  out loud, or reads the passage instead.
                </li>
                <li>
                  {variant === "aide"
                    ? "Ask them to talk as they do with students."
                    : "If they speak more than one language, ask them to use each."}
                </li>
              </>
            )}
            <li>
              Hold the microphone about as far away as it is in group work.
            </li>
          </ul>
          <Field orientation="horizontal">
            <Checkbox
              id={consentId}
              checked={confirmed}
              disabled={busy}
              onCheckedChange={(checked) => setConfirmed(checked === true)}
            />
            <FieldLabel htmlFor={consentId} className="font-normal">
              {isSelf
                ? "I agree to have my voice recorded."
                : `${name} has agreed to have their voice recorded.`}
            </FieldLabel>
          </Field>
        </>
      )}

      {status === "recording" && (
        <div className="flex flex-col gap-3">
          <TalkingPoint name={name} />
          <LiveWaveform stream={stream} state="recording" className="h-16" />
          <Progress
            value={Math.min(100, (seconds / maxSeconds) * 100)}
            aria-label="Recording length"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <RecordingTimer compact seconds={seconds} />
            <span>
              {seconds < minSeconds
                ? `Keep going to at least ${minSeconds} seconds`
                : "Long enough; stop when ready"}
            </span>
          </div>
        </div>
      )}

      {(status === "recorded" || status === "saving") && (
        <div className="flex flex-col gap-3">
          <AudioPlayerCard
            compact
            title={isSelf ? "Your sample" : `${name}'s sample`}
            src={clipUrl}
            durationSeconds={seconds}
          />
          {tooShort && (
            <Alert variant="destructive">
              <AlertDescription>
                This sample is too short. Record at least {minSeconds} seconds.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      <DialogFooter>
        {before && (
          <>
            <Button variant="outline" disabled={busy} onClick={onCancel}>
              Cancel
            </Button>
            <Button disabled={!confirmed || busy} onClick={onStart}>
              {busy ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <MicIcon data-icon="inline-start" />
              )}
              {busy ? "Starting…" : "Start recording"}
            </Button>
          </>
        )}
        {status === "recording" && (
          <Button onClick={onStop}>
            <SquareIcon data-icon="inline-start" />
            Stop
          </Button>
        )}
        {(status === "recorded" || status === "saving") && (
          <>
            <Button variant="outline" disabled={busy} onClick={onRetake}>
              <RotateCcwIcon data-icon="inline-start" />
              Record again
            </Button>
            <Button disabled={tooShort || busy} onClick={onSave}>
              {status === "saving" && <Spinner data-icon="inline-start" />}
              {status === "saving" ? "Saving…" : "Save voiceprint"}
            </Button>
          </>
        )}
      </DialogFooter>
    </>
  )
}

/** The question (or passage) to talk about, as on the student's recorder. */
function TalkingPoint({ name }: { name: string }) {
  const { prompt, isReading, next, read } = useVoiceprintPrompt(name)
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
      <p className="text-label text-muted-foreground">
        {isReading ? "Read this out loud" : "Talk about this"}
      </p>
      <p
        aria-live="polite"
        className={cn("font-medium", isReading ? "text-body" : "text-title")}
      >
        {prompt}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={next}>
          <RefreshCwIcon data-icon="inline-start" />
          New question
        </Button>
        {!isReading && (
          <Button variant="ghost" size="sm" onClick={read}>
            Read instead
          </Button>
        )}
      </div>
    </div>
  )
}

export { VoiceprintRecordDialog }
