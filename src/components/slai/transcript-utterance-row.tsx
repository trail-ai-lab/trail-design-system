import * as React from "react"
import { LanguagesIcon, PauseIcon, PlayIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface TranscriptUtterance {
  /** Formatted time of the utterance, e.g. "3:42 PM" */
  timestamp?: string
  /** Detected language of the utterance in plain English, e.g. "Marathi";
   * omitted when unknown, which hides it */
  language?: string
  /** The language's code, e.g. "ES" ("ES/EN" for a line in both). Shows at
   * the start of the words, in place of `language` in the label line;
   * `language` is then what screen readers and the tooltip say. */
  languageCode?: string
  original: string
  /** Rendered stacked below the original; hidden when identical to it */
  translation?: string
}

/** A language code before the words it's for, all in one column. */
function LanguageCode({ code, name }: { code?: string; name?: string }) {
  return (
    <span
      data-slot="transcript-language-code"
      title={name}
      className="min-w-6 shrink-0 font-mono text-xs font-medium text-muted-foreground"
    >
      {code && name ? (
        <>
          <span aria-hidden>{code}</span>
          <span className="sr-only">{name}: </span>
        </>
      ) : (
        code
      )}
    </span>
  )
}

/**
 * One utterance row shared by TranscriptCard's live view and
 * RecordedTranscriptCard's diarized view. `leading` is the speaker/group
 * indicator (an avatar or icon circle); `meta` is the first item in the
 * label line (a speaker name or group badge) — everything else about the
 * row (language, timestamp, original + translation text) is identical
 * between the two views.
 *
 * With `entry.languageCode` and `translationLanguageCode` each text starts
 * with its language ("ES …", then "EN …" below), and the label line no
 * longer names it.
 */
function TranscriptUtteranceRow({
  leading,
  meta,
  entry,
  translationLanguage,
  translationLanguageCode,
  isHighlighted = false,
  isPlaying,
  onPlayToggle,
  className,
}: {
  leading: React.ReactNode
  meta?: React.ReactNode
  entry: TranscriptUtterance
  /** The translation's language, e.g. "English"; names its code */
  translationLanguage?: string
  /** The translation's language code, e.g. "EN", shown where its icon was */
  translationLanguageCode?: string
  /** Marks the row as the one a chat answer or search result points to */
  isHighlighted?: boolean
  /** Whether this utterance's audio is playing; only used with `onPlayToggle` */
  isPlaying?: boolean
  /** Adds a play/pause button that plays just this utterance's audio */
  onPlayToggle?: () => void
  className?: string
}) {
  const showTranslation =
    Boolean(entry.translation) && entry.translation !== entry.original
  const translationCode = showTranslation ? translationLanguageCode : undefined
  // A line of unknown language keeps the column when its translation has one
  const hasCodes = Boolean(entry.languageCode || translationCode)
  const language = entry.languageCode ? undefined : entry.language
  const hasLabels = Boolean(meta || onPlayToggle || language || entry.timestamp)

  return (
    <div
      data-slot="transcript-utterance-row"
      data-highlighted={isHighlighted || undefined}
      className={cn(
        "flex gap-3 data-[highlighted]:-mx-2 data-[highlighted]:rounded-xl data-[highlighted]:bg-primary/10 data-[highlighted]:px-2 data-[highlighted]:py-1.5",
        className
      )}
    >
      {leading}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {hasLabels && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            {meta}
            {onPlayToggle && (
              <Button
                variant="secondary"
                size="icon-xs"
                className="rounded-full"
                onClick={onPlayToggle}
                aria-label={isPlaying ? "Pause segment" : "Play segment"}
                aria-pressed={isPlaying}
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </Button>
            )}
            {language && <span>{language}</span>}
            {language && entry.timestamp && <span aria-hidden>·</span>}
            {entry.timestamp && (
              <span className="tabular-nums">{entry.timestamp}</span>
            )}
          </div>
        )}
        <p
          className={cn(
            "text-sm leading-relaxed text-foreground",
            hasCodes && "flex items-baseline gap-2"
          )}
        >
          {hasCodes ? (
            <>
              <LanguageCode code={entry.languageCode} name={entry.language} />
              <span className="min-w-0">{entry.original}</span>
            </>
          ) : (
            entry.original
          )}
        </p>
        {showTranslation &&
          (translationCode ? (
            <p className="flex items-baseline gap-2 text-sm leading-relaxed text-muted-foreground">
              <LanguageCode code={translationCode} name={translationLanguage} />
              <span className="min-w-0 italic">{entry.translation}</span>
            </p>
          ) : (
            <p className="flex items-start gap-1.5 text-sm leading-relaxed text-muted-foreground">
              <LanguagesIcon className="mt-1 size-3 shrink-0" />
              <span className="min-w-0 italic">{entry.translation}</span>
            </p>
          ))}
      </div>
    </div>
  )
}

export { LanguageCode, TranscriptUtteranceRow }
