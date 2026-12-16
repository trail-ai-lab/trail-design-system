"use client"

import * as React from "react"
import {
  BookOpenTextIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  FileTextIcon,
  MessageSquareQuoteIcon,
  LoaderCircleIcon,
  RefreshCcwIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useControllableState } from "@/lib/use-controllable-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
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
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
import { ChatComposer, ChatRow } from "@/components/patterns/chat"
import {
  EVIDENCE_NUMBER,
  EVIDENCE_ROW,
  EVIDENCE_ROW_BUTTON,
  EvidencePassage,
  TranscriptEvidenceRow,
  type EvidenceDetails,
} from "@/components/slai/insight-blocks"
import { studentNamePattern } from "@/components/slai/lib/student-names"
import { NamedText } from "@/components/slai/named-text"

/** A course material an answer drew on, e.g. "Unit 3 slides", "p. 12". */
export interface ChatMaterialSource {
  id?: string
  name: string
  /** Section heading, e.g. "Lesson 16 > Reflection" */
  section?: string
  /** Where in it, e.g. "p. 12" or "slide 4" */
  location?: string
  /** The cited passage itself; makes the row a button that shows it */
  excerpt?: string
}

/** What an answer was grounded in: the transcript alone, or the transcript
 * plus the class's course materials (curriculum). */
export type ChatGrounding = "transcript" | "transcript-curriculum"

const GROUNDING: Record<
  ChatGrounding,
  {
    label: string
    badge: string
    description: string
    icon: typeof SparklesIcon
  }
> = {
  transcript: {
    label: "Transcript only",
    badge: "Transcript",
    description: "Answers from what students said",
    icon: MessageSquareQuoteIcon,
  },
  "transcript-curriculum": {
    label: "Transcript + curriculum",
    badge: "Transcript + curriculum",
    description: "Also draws on this class's course materials",
    icon: BookOpenTextIcon,
  },
}

/** A teacher's rating of an answer.
 * @deprecated SLAI no longer asks teachers to rate answers. */
export type ChatFeedback = "up" | "down"

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  /** The text. In an answer, `[1]`, `[2]`… cite its evidence in order:
   * `sources` first, then `materials`. Each becomes a small number that
   * opens that passage. */
  content: string
  /** The answer is still arriving: its text grows as it streams, and its
   * actions show once it's done. With no text yet, a shimmer says it's
   * thinking. */
  status?: "streaming"
  /** The teacher's rating, with `onFeedback` (controlled when set)
   * @deprecated SLAI no longer asks teachers to rate answers. */
  feedback?: ChatFeedback | null
  /** Questions to ask next; shown under the latest answer */
  followUps?: string[]
  timestamp?: string
  /** Transcript excerpts or groups the answer drew on, listed under its sources */
  sources?: string[]
  /** Each of `sources`' time, language and translation, in the same order, so
   * it reads like a line of the live transcript. With a `speaker`, a source
   * that starts with their name ("Mei: “…”") shows it beside the time. */
  sourceDetails?: (EvidenceDetails | undefined)[]
  /** Course materials the answer drew on, listed with a document icon */
  materials?: ChatMaterialSource[]
  /** What the answer was grounded in; shows a badge above it */
  grounding?: ChatGrounding
  /** Transcript entry id the answer points to; makes the row clickable
   * (with `onMessageClick`, when the answer has no `sources` to click) */
  highlight?: string
}

/** One thing an answer drew on, numbered the way `[n]` cites it. */
type Evidence =
  | {
      kind: "source"
      /** The whole source, e.g. "Mei: “Let’s time it.”" */
      name: string
      /** Without its speaker, when `details` has them */
      text: string
      details: EvidenceDetails
      index: number
    }
  | { kind: "material"; material: ChatMaterialSource }

function evidenceOf(message: ChatMessage): Evidence[] {
  return [
    ...(message.sources ?? []).map((name, index): Evidence => {
      const { speaker, ...details } = message.sourceDetails?.[index] ?? {}
      const prefix = `${speaker}: `
      const named = Boolean(speaker) && name.startsWith(prefix)
      return {
        kind: "source",
        name,
        text: named ? name.slice(prefix.length) : name,
        details: named ? { ...details, speaker } : details,
        index,
      }
    }),
    ...(message.materials ?? []).map((material): Evidence => ({
      kind: "material",
      material,
    })),
  ]
}

const CITATION = /\[(\d+)\]/g

/** The answer without its `[n]` markers, e.g. to copy. */
function plainAnswer(content: string) {
  return content.replace(/\s?\[\d+\]/g, "")
}

function hasCitations(message: ChatMessage) {
  const count = evidenceOf(message).length
  return [...message.content.matchAll(CITATION)].some((match) => {
    const n = Number(match[1])
    return n >= 1 && n <= count
  })
}

function materialDetails(material: ChatMaterialSource) {
  return [material.section, material.location].filter(Boolean).join(" · ")
}

/** A course material's cited passage, as a popover shows it. */
function MaterialExcerpt({ material }: { material: ChatMaterialSource }) {
  const details = materialDetails(material)
  return (
    <>
      <PopoverHeader>
        <PopoverTitle className="text-sm wrap-anywhere">
          {material.name}
        </PopoverTitle>
        {details && (
          <PopoverDescription className="text-xs wrap-anywhere">
            {details}
          </PopoverDescription>
        )}
      </PopoverHeader>
      {material.excerpt && (
        // A long passage scrolls, and a scroll box must be reachable by
        // keyboard (axe scrollable-region-focusable).
        <blockquote
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          aria-label="Cited passage"
          className="max-h-48 overflow-y-auto rounded-xl bg-muted px-3 py-2 text-xs leading-relaxed wrap-anywhere whitespace-pre-line text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {material.excerpt}
        </blockquote>
      )}
    </>
  )
}

function MaterialRow({
  number,
  material,
}: {
  number: number
  material: ChatMaterialSource
}) {
  const details = materialDetails(material)
  const content = (
    <>
      <span className={cn(EVIDENCE_NUMBER, "mt-0.5")} aria-hidden>
        {number}
      </span>
      <FileTextIcon
        className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <span className="flex min-w-0 flex-col">
        <span>{material.name}</span>
        {details && <span className="text-muted-foreground">{details}</span>}
      </span>
    </>
  )
  if (!material.excerpt) return <div className={EVIDENCE_ROW}>{content}</div>
  // The passage opens beside the list rather than inside it, so the list of
  // sources keeps its shape and the passage can be read at full width.
  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          EVIDENCE_ROW,
          EVIDENCE_ROW_BUTTON,
          "data-[state=open]:bg-muted"
        )}
      >
        {content}
      </PopoverTrigger>
      <PopoverContent
        data-slot="material-excerpt"
        align="start"
        className="w-80 gap-3"
      >
        <MaterialExcerpt material={material} />
      </PopoverContent>
    </Popover>
  )
}

/**
 * A `[n]` in an answer: a small number that opens what that sentence drew on,
 * so each claim shows its own evidence.
 */
function Citation({
  number,
  evidence,
  onShowInTranscript,
}: {
  number: number
  evidence: Evidence
  onShowInTranscript?: () => void
}) {
  const name =
    evidence.kind === "source" ? evidence.name : evidence.material.name
  // "Show in transcript" closes the passage, which has done its job.
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-slot="citation"
        aria-label={`Source ${number}: ${name}`}
        className={cn(
          EVIDENCE_NUMBER,
          "ml-0.5 cursor-pointer align-text-top outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-accent data-[state=open]:text-foreground"
        )}
      >
        {number}
      </PopoverTrigger>
      <PopoverContent
        data-slot="citation-content"
        aria-label={`Source ${number}`}
        align="start"
        className="w-80 gap-3"
      >
        {evidence.kind === "source" ? (
          <>
            <PopoverHeader>
              <PopoverTitle className="text-sm">
                From the transcript
              </PopoverTitle>
            </PopoverHeader>
            <blockquote className="rounded-xl bg-muted px-3 py-2 text-xs leading-relaxed wrap-anywhere text-foreground">
              <EvidencePassage text={evidence.text} {...evidence.details} />
            </blockquote>
            {onShowInTranscript && (
              <Button
                size="sm"
                variant="outline"
                className="self-start"
                onClick={() => {
                  setOpen(false)
                  onShowInTranscript()
                }}
              >
                Show in transcript
              </Button>
            )}
          </>
        ) : (
          <MaterialExcerpt material={evidence.material} />
        )}
      </PopoverContent>
    </Popover>
  )
}

/** The answer's text, with each valid `[n]` turned into a `Citation` and
 * students' names in bold. */
function AnswerText({
  message,
  names,
  onSourceClick,
}: {
  message: ChatMessage
  names?: RegExp
  onSourceClick?: (message: ChatMessage, index: number) => void
}) {
  const evidence = evidenceOf(message)
  const parts: React.ReactNode[] = []
  const text = message.content
  let last = 0
  const show = (start: number, end: number) => (
    <NamedText
      key={`text-${start}`}
      text={text}
      names={names}
      start={start}
      end={end}
    />
  )
  for (const match of text.matchAll(CITATION)) {
    const number = Number(match[1])
    const cited = evidence[number - 1]
    const start = match.index ?? 0
    if (!cited || start < last) continue
    // The number stays on the line of the word before it and the
    // punctuation after it, so a line never starts with ", and…".
    const before = text.slice(last, start).replace(/\s+$/, "")
    const wordStart = before.search(/\S+$/)
    // Where that word starts and ends in the whole text
    const wordEnd = last + before.length
    const wordFrom = wordStart === -1 ? wordEnd : last + wordStart
    const end = start + match[0].length
    const punctuation = /^[.,;:!?)”’"']*/.exec(text.slice(end))?.[0] ?? ""
    parts.push(show(last, wordFrom))
    parts.push(
      <span key={`${start}-${number}`} className="whitespace-nowrap">
        {show(wordFrom, wordEnd)}
        <Citation
          number={number}
          evidence={cited}
          onShowInTranscript={
            cited.kind === "source" && onSourceClick
              ? () => onSourceClick(message, cited.index)
              : undefined
          }
        />
        {punctuation}
      </span>
    )
    last = end + punctuation.length
  }
  parts.push(show(last, text.length))
  return (
    <p className="text-sm leading-relaxed wrap-anywhere text-foreground">
      {parts}
    </p>
  )
}

function GroundingBadge({ grounding }: { grounding: ChatGrounding }) {
  const { badge, icon: Icon } = GROUNDING[grounding]
  return (
    <Badge
      data-slot="grounding-badge"
      variant="outline"
      className="font-normal text-muted-foreground"
    >
      <Icon data-icon="inline-start" aria-hidden />
      {badge}
    </Badge>
  )
}

/**
 * An answer's evidence, kept out of the way so the answer stays the thing to
 * read: one line with the count, which opens into the numbered list.
 */
function AnswerEvidence({
  message,
  onSourceClick,
}: {
  message: ChatMessage
  onSourceClick?: (message: ChatMessage, index: number) => void
}) {
  const evidence = evidenceOf(message)
  const count = evidence.length
  const rootRef = React.useRef<HTMLDivElement>(null)
  return (
    <TraceCollapsible
      ref={rootRef}
      onOpenChange={(open) => {
        if (!open) return
        // The latest answer sits at the bottom of the thread, where the list
        // would otherwise open out of sight. A list too tall to fit keeps the
        // row that closes it at the top.
        requestAnimationFrame(() =>
          rootRef.current?.scrollIntoView({ block: "nearest" })
        )
      }}
    >
      <TraceCollapsibleTrigger className="text-xs">
        {count} {count === 1 ? "source" : "sources"}
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="mt-1 mb-0 flex flex-col gap-0.5 pl-1">
        {evidence.map((item, i) =>
          item.kind === "source" ? (
            <TranscriptEvidenceRow
              key={`s-${item.index}`}
              number={i + 1}
              text={item.text}
              {...item.details}
              onClick={
                onSourceClick && (() => onSourceClick(message, item.index))
              }
            />
          ) : (
            <MaterialRow
              key={`m-${item.material.id ?? item.material.name}-${item.material.section ?? ""}-${item.material.location ?? ""}`}
              number={i + 1}
              material={item.material}
            />
          )
        )}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

/** A scroller item clips whatever paints outside it (`content-visibility`);
 * this room on the sides keeps icon buttons and focus rings whole. */
const ITEM_INSET = "-mx-2 px-2"

/** An icon button under an answer, named by its tooltip. */
function AnswerAction({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={label}
          className={cn("text-muted-foreground", className)}
          {...props}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * Copy and ask again under a finished answer. Copy is built in; "Ask again"
 * (and the deprecated thumbs up/down) show when their handler is passed.
 */
function AnswerActions({
  message,
  onRegenerate,
  onFeedback,
}: {
  message: ChatMessage
  onRegenerate?: (message: ChatMessage) => void
  onFeedback?: (message: ChatMessage, feedback: ChatFeedback | null) => void
}) {
  const [copied, setCopied] = React.useState(false)
  const [feedback, setFeedback] = useControllableState<ChatFeedback | null>({
    value: message.feedback,
    defaultValue: null,
    onChange: (next) => onFeedback?.(message, next),
  })
  React.useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timeout)
  }, [copied])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plainAnswer(message.content))
      setCopied(true)
    } catch {
      // No clipboard access (an insecure page, or permission denied).
    }
  }
  const rate = (value: ChatFeedback) =>
    setFeedback(feedback === value ? null : value)
  return (
    <TooltipProvider>
      <div
        data-slot="answer-actions"
        role="group"
        aria-label="Answer actions"
        // Lines the first icon up with the text above
        className="-ml-1.5 flex items-center gap-0.5"
      >
        {/* shadcn's order: copy, the rating, then retry */}
        <AnswerAction label={copied ? "Copied" : "Copy"} onClick={copy}>
          {copied ? <CheckIcon /> : <CopyIcon />}
        </AnswerAction>
        {onFeedback && (
          <>
            <AnswerAction
              label="Good response"
              aria-pressed={feedback === "up"}
              onClick={() => rate("up")}
            >
              <ThumbsUpIcon
                className={feedback === "up" ? "fill-current" : undefined}
              />
            </AnswerAction>
            <AnswerAction
              label="Bad response"
              aria-pressed={feedback === "down"}
              onClick={() => rate("down")}
            >
              <ThumbsDownIcon
                className={feedback === "down" ? "fill-current" : undefined}
              />
            </AnswerAction>
          </>
        )}
        {onRegenerate && (
          <AnswerAction label="Ask again" onClick={() => onRegenerate(message)}>
            <RefreshCcwIcon />
          </AnswerAction>
        )}
      </div>
    </TooltipProvider>
  )
}

/** Questions to send in one click: the empty state's suggestions, and the
 * follow-ups under the latest answer. */
function SuggestionChips({
  suggestions,
  onSend,
  label,
  className,
}: {
  suggestions: string[]
  onSend?: (text: string) => void
  label: string
  className?: string
}) {
  return (
    <div
      data-slot="suggestions"
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {suggestions.map((suggestion) => (
        <Badge
          key={suggestion}
          variant="outline"
          className="h-auto py-1 font-normal text-wrap hover:bg-muted"
          asChild
        >
          <button type="button" onClick={() => onSend?.(suggestion)}>
            {suggestion}
          </button>
        </Badge>
      ))}
    </div>
  )
}

/** shadcn's "Thinking" row: a spinner and a shimmering label (e.g.
 * "Reading the transcript"), while an answer is on its way. */
function ThinkingLabel({ label }: { label: string }) {
  return (
    <Trace data-slot="thinking-label" role="status">
      <TraceLine status="running">
        <TraceIcon>
          <LoaderCircleIcon className="animate-spin motion-reduce:animate-none" />
        </TraceIcon>
        <TraceTitle>{label}…</TraceTitle>
      </TraceLine>
    </Trace>
  )
}

function SessionChatRow({
  message,
  names,
  onMessageClick,
  onSourceClick,
  onRegenerate,
  onFeedback,
  thinkingLabel,
  showActions = true,
}: {
  message: ChatMessage
  /** Students' names, bold in answers */
  names?: RegExp
  onMessageClick?: (message: ChatMessage) => void
  onSourceClick?: (message: ChatMessage, index: number) => void
  onRegenerate?: (message: ChatMessage) => void
  onFeedback?: (message: ChatMessage, feedback: ChatFeedback | null) => void
  thinkingLabel?: string
  showActions?: boolean
}) {
  if (message.role === "user") {
    return (
      <ChatRow from="self" tone="muted">
        {message.content}
      </ChatRow>
    )
  }
  const streaming = message.status === "streaming"
  const hasSources = Boolean(message.sources && message.sources.length > 0)
  const hasEvidence =
    hasSources || Boolean(message.materials && message.materials.length > 0)
  const cited = hasCitations(message)
  // Clickable sources replace the clickable answer, and an answer with
  // citations holds buttons of its own.
  const clickable = Boolean(
    message.highlight &&
    onMessageClick &&
    !(hasSources && onSourceClick) &&
    !cited
  )
  let body: React.ReactNode
  if (streaming && !message.content) {
    body = <ThinkingLabel label={thinkingLabel ?? "Reading the transcript"} />
  } else if (clickable) {
    body = (
      <button
        type="button"
        onClick={() => onMessageClick?.(message)}
        className="cursor-pointer rounded-md text-left text-sm leading-relaxed wrap-anywhere text-foreground underline-offset-4 outline-none hover:underline focus-visible:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <NamedText text={message.content} names={names} />
      </button>
    )
  } else {
    body = (
      <AnswerText
        message={message}
        names={names}
        onSourceClick={onSourceClick}
      />
    )
  }
  return (
    <ChatRow
      from="other"
      header={
        message.grounding && <GroundingBadge grounding={message.grounding} />
      }
      footer={
        !streaming &&
        (hasEvidence || showActions) && (
          <div className="flex flex-col gap-1.5">
            {hasEvidence && (
              <AnswerEvidence message={message} onSourceClick={onSourceClick} />
            )}
            {showActions && (
              <AnswerActions
                message={message}
                onRegenerate={onRegenerate}
                onFeedback={onFeedback}
              />
            )}
          </div>
        )
      }
    >
      {body}
    </ChatRow>
  )
}

function MaterialsLine({
  materials,
  onClick,
  withPicker = false,
}: {
  materials: { ready: number; processing?: number }
  onClick?: () => void
  /** The answer-source picker sits beside it and already says whether the
   * transcript alone is used, so the line only counts materials. */
  withPicker?: boolean
}) {
  const { ready, processing = 0 } = materials
  const none = ready === 0 && processing === 0
  const count = `${ready} course material${ready === 1 ? "" : "s"}`
  const label = withPicker
    ? none
      ? onClick
        ? ""
        : "No course materials"
      : count
    : none
      ? "Transcript only"
      : `Transcript + ${count}`
  const action = none ? "Add course materials" : undefined
  return (
    <span data-slot="materials-line" className="flex flex-wrap gap-x-1">
      <span>
        {label}
        {processing > 0 && ` · ${processing} processing`}
        {onClick && label && " ·"}
      </span>
      {onClick && (
        <button
          type="button"
          onClick={onClick}
          className="cursor-pointer rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {action ?? "Manage"}
        </button>
      )}
    </span>
  )
}

/**
 * Picks what new answers draw on, like a composer's model picker: a quiet
 * button under the input that opens a short list with a description each.
 */
function GroundingPicker({
  value,
  onValueChange,
  curriculumDisabled = false,
}: {
  value: ChatGrounding
  onValueChange: (value: ChatGrounding) => void
  /** No course materials ready yet */
  curriculumDisabled?: boolean
}) {
  const { label } = GROUNDING[value]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          data-slot="grounding-picker"
          variant="ghost"
          size="xs"
          aria-label={`Answers use: ${label}`}
          className="ml-auto shrink-0 text-muted-foreground"
        >
          {label}
          <ChevronDownIcon data-icon="inline-end" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next) => onValueChange(next as ChatGrounding)}
          >
            {(Object.keys(GROUNDING) as ChatGrounding[]).map((key) => {
              const option = GROUNDING[key]
              const disabled =
                key === "transcript-curriculum" && curriculumDisabled
              return (
                <DropdownMenuRadioItem
                  key={key}
                  value={key}
                  disabled={disabled}
                  className="items-start"
                >
                  <option.icon
                    className="mt-0.5 text-muted-foreground"
                    aria-hidden
                  />
                  <span className="flex flex-col">
                    <span>{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {disabled
                        ? "Add course materials to use this"
                        : option.description}
                    </span>
                  </span>
                </DropdownMenuRadioItem>
              )
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * Q&A over the live transcript as a chat thread, with the question
 * input pinned to the bottom of the card.
 *
 * The thread keeps the teacher's place: a new question moves to the top and
 * its answer grows below it, and scrolling up to reread doesn't jump back
 * while an answer streams ("Scroll to end" brings it back). Finished answers
 * get Copy, plus "Ask again" (`onRegenerate`); the latest answer's `followUps` show under it.
 */
function SessionChatCard({
  messages,
  studentNames,
  onSend,
  scopeLabel,
  placeholder,
  loading = false,
  suggestions = [],
  welcomeMessage,
  onMessageClick,
  onSourceClick,
  onRegenerate,
  onFeedback,
  thinkingLabel = "Reading the transcript",
  showDisclaimer = false,
  materials,
  onMaterialsClick,
  curriculum,
  defaultCurriculum = false,
  onCurriculumChange,
  className,
}: {
  messages: ChatMessage[]
  /** Students' names, in bold where an answer mentions them */
  studentNames?: string[]
  onSend?: (text: string) => void
  /** Label of the active scope, e.g. "Group 1" or "All groups" */
  scopeLabel?: string
  placeholder?: string
  /** The answer hasn't started yet: shows `thinkingLabel` with a shimmer.
   * Once text arrives, pass it as an answer with `status: "streaming"`. */
  loading?: boolean
  /** What the shimmer says while waiting, without the ellipsis */
  thinkingLabel?: string
  /** Questions to start with, sent in one click; shown while there are no
   * messages (and no `welcomeMessage`) */
  suggestions?: string[]
  /** Assistant greeting pinned at the top of the thread */
  welcomeMessage?: string
  /** Called when an assistant message with a `highlight` is clicked. With
   * `onSourceClick`, only answers without `sources` are clickable. */
  onMessageClick?: (message: ChatMessage) => void
  /** Makes each of an answer's `sources` a button, e.g. to show that passage
   * in the transcript; called with the answer and the source's index */
  onSourceClick?: (message: ChatMessage, index: number) => void
  /** Adds "Ask again" under each answer, e.g. to ask its question again */
  onRegenerate?: (message: ChatMessage) => void
  /** Adds thumbs up and down under each answer; called with the new rating,
   * or `null` when it's taken back.
   * @deprecated SLAI no longer asks teachers to rate answers; leave it out. */
  onFeedback?: (message: ChatMessage, feedback: ChatFeedback | null) => void
  /** Footer reminding that AI answers can be wrong. Not shown once the
   * row under the input has `materials` or the curriculum picker.
   * @deprecated Use `materials` and `onCurriculumChange`; the row under the
   * input says what answers draw on instead. */
  showDisclaimer?: boolean
  /** Course materials Q&A can draw on; shows a line under the input, on the left */
  materials?: { ready: number; processing?: number }
  /** Makes the materials line a button, e.g. to open `UploadMaterialsSheet` */
  onMaterialsClick?: () => void
  /** Whether new answers also draw on course materials (controlled) */
  curriculum?: boolean
  /** Starting value when uncontrolled; off by default */
  defaultCurriculum?: boolean
  /** Shows a picker under the input, on the right, to turn curriculum on or
   * off. Called with the new value. */
  onCurriculumChange?: (curriculum: boolean) => void
  className?: string
}) {
  const names = React.useMemo(
    () => studentNamePattern(studentNames),
    [studentNames]
  )
  const [curriculumOn, setCurriculumOn] = useControllableState({
    value: curriculum,
    defaultValue: defaultCurriculum,
    onChange: onCurriculumChange,
  })
  const showPicker = Boolean(onCurriculumChange) || curriculum !== undefined
  const showToolbar = showPicker || Boolean(materials)
  const resolvedPlaceholder =
    placeholder ??
    (scopeLabel ? `Ask about ${scopeLabel}...` : "Ask about the session…")
  const latest = messages[messages.length - 1] as ChatMessage | undefined
  const followUps =
    !loading && latest?.role === "assistant" && latest.status !== "streaming"
      ? (latest.followUps ?? [])
      : []
  const busy = loading || latest?.status === "streaming"

  return (
    <Card className={cn("flex min-h-0 flex-col", className)}>
      <CardHeader>
        <CardTitle>Ask SLAI</CardTitle>
        {scopeLabel && (
          <CardAction>
            <Badge variant="secondary">{scopeLabel}</Badge>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        {messages.length === 0 && !loading && !welcomeMessage ? (
          // Scrolls when the questions don't fit, e.g. in a short window
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <Empty className="min-h-full p-4">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SparklesIcon />
                </EmptyMedia>
                <EmptyTitle>Ask about this session</EmptyTitle>
                <EmptyDescription>
                  {suggestions.length > 0
                    ? "Start with one of these, or type your own question."
                    : "Ask anything about what students are saying."}
                </EmptyDescription>
              </EmptyHeader>
              {suggestions.length > 0 && (
                <EmptyContent>
                  <SuggestionChips
                    label="Suggested questions"
                    suggestions={suggestions}
                    onSend={onSend}
                    className="justify-center"
                  />
                </EmptyContent>
              )}
            </Empty>
          </div>
        ) : (
          <MessageScrollerProvider defaultScrollPosition="last-anchor">
            <MessageScroller className="flex-1">
              <MessageScrollerViewport aria-label="Questions and answers">
                <MessageScrollerContent
                  data-slot="chat-log"
                  aria-label="Conversation"
                  aria-live="polite"
                  aria-busy={busy}
                  className="gap-6 px-(--card-spacing) py-1"
                >
                  {welcomeMessage && (
                    <MessageScrollerItem
                      messageId="welcome"
                      className={ITEM_INSET}
                    >
                      <SessionChatRow
                        message={{
                          id: "welcome",
                          role: "assistant",
                          content: welcomeMessage,
                        }}
                        showActions={false}
                      />
                    </MessageScrollerItem>
                  )}
                  {messages.map((message) => (
                    <MessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      // A new question moves to the top, its answer below
                      scrollAnchor={message.role === "user"}
                      // and slides up into place, as in shadcn's Chat
                      className={cn(
                        ITEM_INSET,
                        message.role === "user" &&
                          "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
                      )}
                    >
                      <SessionChatRow
                        message={message}
                        names={names}
                        onMessageClick={onMessageClick}
                        onSourceClick={onSourceClick}
                        onRegenerate={onRegenerate}
                        onFeedback={onFeedback}
                        thinkingLabel={thinkingLabel}
                      />
                    </MessageScrollerItem>
                  ))}
                  {loading && (
                    <MessageScrollerItem
                      messageId="thinking"
                      className={ITEM_INSET}
                    >
                      <ChatRow from="other">
                        <ThinkingLabel label={thinkingLabel} />
                      </ChatRow>
                    </MessageScrollerItem>
                  )}
                  {followUps.length > 0 && (
                    <MessageScrollerItem
                      messageId="follow-ups"
                      className={ITEM_INSET}
                    >
                      <SuggestionChips
                        label="Ask next"
                        suggestions={followUps}
                        onSend={onSend}
                      />
                    </MessageScrollerItem>
                  )}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        )}
      </CardContent>
      <CardFooter className="flex-col items-stretch">
        <ChatComposer
          className="w-full"
          placeholder={resolvedPlaceholder}
          onSend={onSend}
          sendLabel="Send question"
          toolbar={
            showToolbar && (
              <>
                {materials && (
                  <MaterialsLine
                    materials={materials}
                    onClick={onMaterialsClick}
                    withPicker={showPicker}
                  />
                )}
                {showPicker && (
                  <GroundingPicker
                    value={
                      curriculumOn ? "transcript-curriculum" : "transcript"
                    }
                    onValueChange={(next) =>
                      setCurriculumOn(next === "transcript-curriculum")
                    }
                    curriculumDisabled={
                      materials !== undefined && materials.ready === 0
                    }
                  />
                )}
              </>
            )
          }
        />
      </CardFooter>
      {showDisclaimer && !showToolbar && (
        <p className="px-(--card-spacing) text-center text-xs text-muted-foreground">
          SLAI can make mistakes. Double-check important responses.
        </p>
      )}
    </Card>
  )
}

export { SessionChatCard }
