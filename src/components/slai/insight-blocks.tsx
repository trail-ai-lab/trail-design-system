import { MessageSquareQuoteIcon, PlayIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Item, ItemContent, ItemMedia } from "@/components/ui/item"
import { SectionLabel } from "@/components/patterns/section-label"
import { LanguageCode } from "@/components/slai/transcript-utterance-row"

/**
 * A student's words pulled from the transcript, with an optional translation
 * for non-English speech, and with `onPlay` a button to hear it. Used in
 * insight and evidence cards.
 */
function TranscriptQuote({
  label,
  quote,
  translation,
  onPlay,
  playLabel = "Play",
  className,
}: {
  /** Attribution line, e.g. "Mei said" or "Spanish · 4:12" */
  label?: string
  quote: string
  translation?: string
  /** Adds a play button beside the label, to hear the quote */
  onPlay?: () => void
  /** The play button's accessible name, e.g. "Play from 4:12" */
  playLabel?: string
  className?: string
}) {
  return (
    <blockquote
      data-slot="transcript-quote"
      className={cn(
        "flex flex-col gap-0.5 border-l-2 border-border pl-3",
        className
      )}
    >
      {(label || onPlay) && (
        <div className="flex items-center gap-1">
          {label && (
            <SectionLabel asChild>
              <p>{label}</p>
            </SectionLabel>
          )}
          {onPlay && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={playLabel}
              onClick={onPlay}
            >
              <PlayIcon />
            </Button>
          )}
        </div>
      )}
      <p className="text-sm italic">&ldquo;{quote}&rdquo;</p>
      {translation && (
        <p className="text-xs text-muted-foreground italic">{translation}</p>
      )}
    </blockquote>
  )
}

/** The look of one row of evidence, shared with course materials in Q&A. */
export const EVIDENCE_ROW =
  "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-xs leading-relaxed wrap-anywhere text-foreground"

/** An `EVIDENCE_ROW` that is a button. */
export const EVIDENCE_ROW_BUTTON =
  "cursor-pointer outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"

/** The small number before a row, and in an answer's `[n]`. */
export const EVIDENCE_NUMBER =
  "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-sm bg-muted px-1 text-xs leading-none font-medium text-muted-foreground tabular-nums"

/** The translation to show: none when it only repeats the original. */
export function shownTranslation(original: string, translation?: string) {
  const text = translation?.trim()
  return text && text !== original.trim() ? text : undefined
}

/** When and in what language a passage was said, and its translation. */
export interface EvidenceDetails {
  /** Who said it, e.g. "Mei", before the time; leave out where the whole list
   * is one student's */
  speaker?: string
  /** Below the words; hidden when it only repeats them */
  translation?: string
  /** Above the words, e.g. "4:12" into the recording or "10:42 AM" */
  time?: string
  /** Language of the words, e.g. "Spanish"; beside the time when there's no
   * `languageCode`, which it otherwise names */
  language?: string
  /** Its code, e.g. "ES", before the words */
  languageCode?: string
  /** The translation's language code, e.g. "EN", before the translation */
  translationLanguageCode?: string
}

/**
 * A passage as the live transcript shows a line: who said it and when, then
 * the words and their translation, each after its language's code. An `icon`
 * leads the first line and the rest starts under it; with no speaker or time,
 * it stands beside the words.
 */
export function EvidencePassage({
  text,
  speaker,
  translation,
  time,
  language,
  languageCode,
  translationLanguageCode,
  icon,
  className,
}: EvidenceDetails & {
  text: string
  icon?: React.ReactNode
  className?: string
}) {
  const translated = shownTranslation(text, translation)
  const translationCode = translated ? translationLanguageCode : undefined
  // Words of unknown language keep the column when their translation has one
  const hasCodes = Boolean(languageCode || translationCode)
  const meta = [languageCode ? undefined : language, time]
    .filter(Boolean)
    .join(" · ")
  const hasHeading = Boolean(speaker || meta)
  const passage = (
    <span
      data-slot="evidence-passage"
      className={cn("flex min-w-0 flex-col", className)}
    >
      {hasHeading && (
        <span className="flex flex-wrap items-baseline gap-x-1.5">
          {icon && <span className="self-center">{icon}</span>}
          {speaker && <span className="font-semibold">{speaker}</span>}
          {meta && (
            <span className="text-muted-foreground tabular-nums">{meta}</span>
          )}
        </span>
      )}
      <span className={cn(hasCodes && "flex items-baseline gap-2")}>
        {hasCodes && <LanguageCode code={languageCode} name={language} />}
        <span className="min-w-0">{text}</span>
      </span>
      {translated && (
        <span
          className={cn(
            "text-muted-foreground",
            hasCodes && "flex items-baseline gap-2"
          )}
        >
          {hasCodes && <LanguageCode code={translationCode} />}
          <span data-slot="evidence-translation" className="min-w-0 italic">
            {translated}
          </span>
        </span>
      )}
    </span>
  )
  if (!icon || hasHeading) return passage
  return (
    <>
      <span className="mt-0.5 shrink-0">{icon}</span>
      {passage}
    </>
  )
}

/**
 * One transcript passage that backs an AI result, numbered and laid out like a
 * line of the live transcript (see `EvidenceDetails`). With `onClick` the row
 * is a button that shows the passage in the transcript. Q&A answers and
 * students' goals list their evidence with it, so evidence looks and works the
 * same in both.
 */
function TranscriptEvidenceRow({
  number,
  text,
  onClick,
  onPlay,
  playLabel = "Play",
  className,
  ...details
}: EvidenceDetails & {
  /** Its place in the list, as `[n]` cites it */
  number: number
  /** The words, quoted, e.g. "“Let’s time it.”" */
  text: string
  /** Makes the row a button, e.g. to show the passage in the transcript */
  onClick?: () => void
  /** Adds a play button beside the row, to hear the passage */
  onPlay?: () => void
  /** The play button's accessible name, e.g. "Play from 4:12" */
  playLabel?: string
  className?: string
}) {
  const { speaker, translation, language, time } = details
  const content = (
    <>
      <span className={cn(EVIDENCE_NUMBER, "mt-0.5")} aria-hidden>
        {number}
      </span>
      <EvidencePassage
        text={text}
        {...details}
        icon={
          <MessageSquareQuoteIcon
            className="size-3.5 text-muted-foreground"
            aria-hidden
          />
        }
      />
    </>
  )
  return (
    <div
      data-slot="transcript-evidence-row"
      className={cn("flex items-start gap-1", className)}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={[
            `Show in transcript: ${speaker ? `${speaker}: ` : ""}${text}`,
            shownTranslation(text, translation),
            language,
            time,
          ]
            .filter(Boolean)
            .join(" · ")}
          className={cn(EVIDENCE_ROW, EVIDENCE_ROW_BUTTON)}
        >
          {content}
        </button>
      ) : (
        <div className={EVIDENCE_ROW}>{content}</div>
      )}
      {onPlay && (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={playLabel}
          onClick={onPlay}
        >
          <PlayIcon />
        </Button>
      )}
    </div>
  )
}

/**
 * Muted inset with a leading icon: a cultural connection, a suggested next
 * step, a tip. Built on `Item variant="muted"`.
 */
function InsightItem({
  icon,
  label,
  children,
  className,
}: {
  /** Leading icon element; color it to carry meaning, e.g. `text-info` */
  icon: React.ReactNode
  /** Small label above the text, e.g. "Cultural connection" */
  label?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Item variant="muted" size="sm" className={className}>
      <ItemMedia variant="icon" className="self-start">
        {icon}
      </ItemMedia>
      <ItemContent>
        {label && (
          <SectionLabel asChild>
            <p>{label}</p>
          </SectionLabel>
        )}
        <div className="text-sm">{children}</div>
      </ItemContent>
    </Item>
  )
}

export { InsightItem, TranscriptEvidenceRow, TranscriptQuote }
