"use client"

import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { CheckStep } from "@/components/slai/check-progress"
import {
  RecordingDonePanel,
  RecordingProcessingPanel,
  RecordingReadyPanel,
  RecordingUploadingPanel,
  UploadErrorPanel,
} from "@/components/slai/recording-panels"
import type { LanguageOptions } from "@/components/slai/lib/language-option"

export type SaveRecordingPhase =
  "form" | "uploading" | "processing" | "done" | "error"

/**
 * Dialog that walks a finished recording through save: name it and pick
 * languages (`form`), upload with retry progress (`uploading`), then
 * confirm (`done`) or recover (`error`). The close button is hidden while
 * uploading so the upload can't be abandoned by accident.
 *
 * Between upload and done, `processing` lists what SLAI is doing with it
 * (`processingSteps`: transcribing, translating, matching voices,
 * summarizing). That runs on the server, so the dialog can be closed.
 * `onOpenRecording` makes "Open recording" the done step's action, with
 * "New recording" beside it and `doneNote` above. If a step fails, the
 * processing step says the recording is saved and offers "Open recording"
 * and "Try again" (`onRetryProcessing`).
 */
function SaveRecordingDialog({
  open,
  onOpenChange,
  phase,
  durationSeconds,
  sizeBytes,
  defaultFilename,
  languageOptions,
  uploadAttempt,
  uploadTotalAttempts,
  errorMessage,
  onUpload,
  onDiscard,
  onNewRecording,
  onRetryUpload,
  processingSteps = [],
  onOpenRecording,
  onRetryProcessing,
  doneNote = "Its transcript and summary are ready.",
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  phase: SaveRecordingPhase
  durationSeconds: number
  sizeBytes: number
  defaultFilename: string
  /** Languages to offer; `{ value, label }` pairs report values */
  languageOptions: LanguageOptions
  uploadAttempt?: number
  uploadTotalAttempts?: number
  errorMessage?: string
  onUpload: (filename: string, languages: string[]) => void
  onDiscard?: () => void
  onNewRecording?: () => void
  onRetryUpload?: () => void
  /** The steps shown in `processing`, from the pipeline's own stages */
  processingSteps?: CheckStep[]
  /** Adds "Open recording" to the done step (and to `processing` when a
   * step fails), e.g. to go to its page */
  onOpenRecording?: () => void
  /** Adds "Try again" to `processing` when a step fails */
  onRetryProcessing?: () => void
  /** The done step's line under the title, with `onOpenRecording`; say
   * what's ready, e.g. "Its transcript is ready." */
  doneNote?: string
}) {
  const titles: Record<SaveRecordingPhase, string> = {
    form: "Save recording",
    uploading: "Uploading recording",
    processing: "Getting your recording ready",
    done: "Recording saved",
    error: "Upload failed",
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={phase !== "uploading"}
        className="sm:max-w-md"
        onInteractOutside={(event) => {
          if (phase === "uploading") event.preventDefault()
        }}
      >
        {/* Status phases show their own title in the panel, under its icon */}
        <DialogHeader className={cn(phase !== "form" && "sr-only")}>
          <DialogTitle>{titles[phase]}</DialogTitle>
          <DialogDescription className="sr-only">
            Save the recording to your account.
          </DialogDescription>
        </DialogHeader>
        {phase === "form" && (
          <RecordingReadyPanel
            durationSeconds={durationSeconds}
            sizeBytes={sizeBytes}
            defaultFilename={defaultFilename}
            languageOptions={languageOptions}
            onUpload={onUpload}
            onDiscard={onDiscard}
          />
        )}
        {phase === "uploading" && (
          <RecordingUploadingPanel
            className="p-0"
            attempt={uploadAttempt}
            totalAttempts={uploadTotalAttempts}
          />
        )}
        {phase === "processing" && (
          <RecordingProcessingPanel
            className="p-0"
            steps={processingSteps}
            onOpenRecording={onOpenRecording}
            onRetry={onRetryProcessing}
          />
        )}
        {phase === "done" &&
          (onOpenRecording ? (
            <RecordingDonePanel
              className="p-0"
              name={defaultFilename}
              durationSeconds={durationSeconds}
              sizeBytes={sizeBytes}
              note={doneNote}
              actionLabel="Open recording"
              onAction={onOpenRecording}
              secondaryActionLabel="New recording"
              onSecondaryAction={onNewRecording}
            />
          ) : (
            <RecordingDonePanel
              className="p-0"
              name={defaultFilename}
              durationSeconds={durationSeconds}
              sizeBytes={sizeBytes}
              onAction={onNewRecording}
            />
          ))}
        {phase === "error" && (
          <UploadErrorPanel
            className="p-0"
            message={errorMessage}
            onRetryUpload={onRetryUpload}
            onDiscard={onDiscard}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export { SaveRecordingDialog }
