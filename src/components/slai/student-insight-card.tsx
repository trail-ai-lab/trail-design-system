"use client"

import * as React from "react"
import { ChevronDownIcon, GlobeIcon, LightbulbIcon } from "lucide-react"

import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useControllableState } from "@/lib/use-controllable-state"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { SectionLabel } from "@/components/patterns/section-label"
import {
  InsightItem,
  TranscriptEvidenceRow,
} from "@/components/slai/insight-blocks"
import { VerdictBadge, VerdictIcon } from "@/components/slai/verdict-badge"
import {
  VERDICT_LABELS,
  overallVerdict,
  widaLabel,
  type Verdict,
} from "@/components/slai/lib/verdict"

export interface AcademicTerm {
  term: string
  /** Language the term was said in, e.g. "ES"; omit for English */
  language?: string
}

/** A student's own words that back their verdict. */
export interface StudentEvidence {
  quote: string
  /** English translation when the quote is in another language */
  translation?: string
  /** Language the quote was said in, in plain English, e.g. "Spanish" */
  language?: string
  /** Its code, e.g. "ES", shown before the quote as in the live transcript;
   * without it `language` shows beside the time */
  languageCode?: string
  /** Where it was said, e.g. "4:12" into the recording or "10:42 AM" */
  time?: string
  /** Where it starts in the recording, in seconds, for playing it back */
  seconds?: number
}

/** A student's result on one session goal: the objective or a standard. */
export interface StudentGoalResult {
  /** null when there's no verdict on this goal */
  verdict: Verdict | null
  reasoning?: string
  /** Why there's no verdict, e.g. "Didn't discuss it" */
  noVerdictReason?: string
  /** The student's words that back this verdict */
  evidence?: StudentEvidence[]
}

/** A student's verdict on one of the session's standards. */
export interface StudentStandardResult extends StudentGoalResult {
  /** The standard's code, e.g. "7.RP.2a" */
  code: string
}

/** Where a student tied the topic to their own life, family or community. */
export interface StudentCulturalConnection extends Partial<StudentEvidence> {
  /** The connection and how it relates to the topic, in one sentence */
  description: string
}

/** One WIDA criterion, rated 1–6 from the student's English. */
export interface StudentWidaCriterion {
  /** e.g. "Cohesion of language" */
  criterion: string
  /** 1–6; null when it isn't rated */
  level: number | null
  /** Why it isn't rated, e.g. "Not enough evidence" */
  notRatedReason?: string
  reasoning?: string
  /** The student's English words behind the level */
  evidence?: StudentEvidence[]
}

/**
 * A student's WIDA speaking level. WIDA levels describe where a
 * student is, not whether they passed, so it shows neutrally ("2.3
 * Emerging"), never as Met / Partial / Not yet.
 */
export interface StudentWidaLevel {
  /** Mean of the rated criteria, 1–6 to one decimal; null when not scored */
  score: number | null
  /** Why there's no score, e.g. "Too few criteria rated" */
  notScoredReason?: string
  /** Grade-level cluster rated against, e.g. "6–8" */
  gradeCluster?: string
  /** What stood out in their English */
  reasoning?: string
  criteria?: StudentWidaCriterion[]
  /** Language functions heard, e.g. ["Explain", "Argue"] */
  functions?: string[]
}

export interface StudentInsight {
  id: string
  name: string
  /** e.g. "Spanish"; omit when unknown */
  primaryLanguage?: string
  /** @deprecated Not shown: the card no longer has a participation bar. */
  words?: number
  /** @deprecated Not shown: the card no longer has a participation bar. */
  talkTimePct?: number
  /** The overall verdict on the session's standards. With several, use
   * the weakest (`overallVerdict`) and list each in `standards`. */
  standard: {
    /** null when there's no verdict, e.g. they said too little */
    verdict: Verdict | null
    reasoning?: string
    /** Why there's no verdict, e.g. "Said too little to judge" */
    noVerdictReason?: string
  }
  /** One result per standard when the session works on several; each gets
   * its own section in the open card */
  standards?: StudentStandardResult[]
  /** The result on the session objective, when it is checked too */
  objective?: StudentGoalResult
  /** WIDA speaking level, when students are rated. Omit when WIDA isn't
   * rated. null, for a native English speaker left unrated, shows a "Native
   * English" badge. */
  widaLevel?: StudentWidaLevel | null
  /** @deprecated Use `widaLevel`: this shows the level as a verdict color
   * and counts it toward "Not yet". Ignored when `widaLevel` is given. */
  wida?: { verdict: Verdict; score: number; reasoning?: string } | null
  /** The student's words that back `standard`. With `standards`, put each
   * standard's quotes in its `evidence`; these show under "What {name} said". */
  evidence?: StudentEvidence[]
  /** Academic vocabulary they used; an empty list shows "None heard", omit
   * it when it wasn't looked for */
  academicTerms?: AcademicTerm[]
  /** Suggested next step for the teacher */
  actionPrompt?: string
  /** Where they tied the topic to their own life, each with their words */
  culturalConnections?: StudentCulturalConnection[]
  /** @deprecated Use `culturalConnections: [{ description }]`. */
  culturalContext?: string
  /** @deprecated Use `evidence: [{ quote }]`. */
  transcriptQuote?: string
  /** Free-form teacher or AI note */
  note?: string
}

/** The `id` of a student's card, for scrolling to it. */
export function studentCardId(studentId: string) {
  return `student-card-${studentId}`
}

/**
 * One student's results on the session's goals. Collapsed it shows the
 * name, language, a badge per kind of goal (objective,
 * the standards — the weakest when there are several — and the WIDA level)
 * and a globe when they made a cultural connection. Expanded it gives each
 * goal its own section — "Session objective", "{standardLabel} {code}" for
 * each standard — with its verdict, reasoning and the quotes behind it, then
 * "WIDA speaking" (level, each criterion with its quotes, functions heard),
 * "Cultural connection", "Academic language used" and a "Next step".
 * Quotes are listed like the evidence under a Q&A answer
 * (`TranscriptEvidenceRow`), each with its translation.
 * Students marked "Not yet" on the objective or a standard get an
 * emphasized border; a WIDA level never does, since it isn't pass/fail. With
 * nothing to expand, the card doesn't open.
 */
function StudentInsightCard({
  student,
  standardLabel,
  standardCode,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onEvidenceClick,
  onPlayEvidence,
  hideStandard = false,
  className,
}: {
  student: StudentInsight
  /** Name of the standard being measured, e.g. "CCSS" */
  standardLabel: string
  /** The session's standard, e.g. "7.RP.2a", for the section title when
   * there is one standard (no `standards`) */
  standardCode?: string
  /** The session has no standard (only an objective or WIDA): leaves out the
   * "{standardLabel} · No verdict" badge */
  hideStandard?: boolean
  /** @deprecated No effect: the card no longer has a participation bar. */
  maxWords?: number
  /** @deprecated No effect: the card no longer has a participation bar. */
  maxTalkTimePct?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Makes each quote a button, e.g. to show it in the transcript (like
   * `SessionChatCard`'s `onSourceClick`) */
  onEvidenceClick?: (evidence: StudentEvidence) => void
  /** Adds a play button beside each quote, e.g. in Session review
   * where the recording is there to play (not in Live) */
  onPlayEvidence?: (evidence: StudentEvidence) => void
  className?: string
}) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { standard, academicTerms, standards = [], objective } = student
  const evidence =
    student.evidence ??
    (student.transcriptQuote ? [{ quote: student.transcriptQuote }] : [])
  const widaLevel = student.widaLevel ?? undefined
  // 3.11 data: a verdict-colored WIDA, only when there's no `widaLevel`
  const legacyWida =
    student.widaLevel === undefined ? (student.wida ?? undefined) : undefined
  const cultural =
    student.culturalConnections ??
    (student.culturalContext ? [{ description: student.culturalContext }] : [])
  // One section per goal: the objective, then each standard (or the one)
  const goals: Array<
    StudentGoalResult & { key: string; title: string; code?: string }
  > = [
    ...(objective
      ? [{ ...objective, key: "objective", title: "Session objective" }]
      : []),
    ...(standards.length > 0
      ? standards.map((result) => ({
          ...result,
          key: `standard-${result.code}`,
          title: standardLabel,
        }))
      : standard.verdict || standard.reasoning || evidence.length > 0
        ? [
            {
              ...standard,
              evidence,
              key: "standard",
              title: standardLabel,
              code: standardCode,
            },
          ]
        : []),
  ]
  // With per-standard results, any overall quotes go in their own section
  const looseEvidence = standards.length > 0 ? evidence : []
  const hasDetail =
    goals.some(
      (goal) => goal.verdict || goal.reasoning || goal.evidence?.length
    ) ||
    Boolean(widaLevel) ||
    Boolean(legacyWida?.reasoning) ||
    looseEvidence.length > 0 ||
    Boolean(academicTerms?.length) ||
    cultural.length > 0 ||
    Boolean(student.actionPrompt) ||
    Boolean(student.note)
  const needsAttention =
    overallVerdict([
      standard.verdict,
      objective?.verdict ?? null,
      legacyWida?.verdict ?? null,
      ...standards.map((result) => result.verdict),
    ]) === "not-yet"

  return (
    <EvidenceActionsContext.Provider
      value={{ onClick: onEvidenceClick, onPlay: onPlayEvidence }}
    >
      <Collapsible
        open={hasDetail && open}
        onOpenChange={setOpen}
        id={studentCardId(student.id)}
        asChild
      >
        <Card
          data-slot="student-insight-card"
          size="sm"
          className={cn(
            "scroll-mt-2 gap-0 py-0",
            needsAttention && "ring-destructive/40 dark:ring-destructive/40",
            className
          )}
        >
          <CollapsibleTrigger
            disabled={!hasDetail}
            className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-(--card-spacing) py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            <Avatar size="sm">
              <AvatarFallback>{initials(student.name)}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{student.name}</span>
            {student.primaryLanguage && (
              <span className="text-xs text-muted-foreground">
                {student.primaryLanguage}
              </span>
            )}
            <span className="ml-auto flex flex-wrap items-center gap-1.5">
              {cultural.length > 0 && (
                <span title="Made a cultural connection">
                  <GlobeIcon
                    aria-hidden
                    className="size-4 text-muted-foreground"
                  />
                  <span className="sr-only">Made a cultural connection</span>
                </span>
              )}
              {objective &&
                (objective.verdict ? (
                  <VerdictBadge
                    label="Objective"
                    verdict={objective.verdict}
                    reasoning={objective.reasoning}
                  />
                ) : (
                  <Badge variant="outline" className="text-muted-foreground">
                    Objective · {objective.noVerdictReason ?? "No verdict"}
                  </Badge>
                ))}
              {widaLevel ? (
                <WidaBadge level={widaLevel} />
              ) : legacyWida ? (
                <VerdictBadge
                  label="WIDA"
                  verdict={legacyWida.verdict}
                  score={legacyWida.score}
                  reasoning={legacyWida.reasoning}
                />
              ) : (
                (student.widaLevel === null ||
                  (student.widaLevel === undefined &&
                    student.wida === null)) && (
                  <Badge variant="outline">Native English</Badge>
                )
              )}
              {standard.verdict ? (
                <VerdictBadge
                  label={standardLabel}
                  verdict={standard.verdict}
                  reasoning={standard.reasoning}
                />
              ) : (
                !hideStandard && (
                  <Badge variant="outline" className="text-muted-foreground">
                    {standardLabel} · {standard.noVerdictReason ?? "No verdict"}
                  </Badge>
                )
              )}
              {hasDetail && (
                <ChevronDownIcon
                  aria-hidden
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    open && "rotate-180"
                  )}
                />
              )}
            </span>
          </CollapsibleTrigger>
          {hasDetail && (
            <CollapsibleContent className="flex flex-col divide-y divide-border border-t border-border px-(--card-spacing) text-sm *:py-3">
              {goals.map((goal) => (
                <DetailSection
                  key={goal.key}
                  title={goal.title}
                  code={goal.code}
                  status={
                    goal.verdict ? (
                      <span className="inline-flex items-center gap-1.5">
                        <VerdictIcon verdict={goal.verdict} />
                        {VERDICT_LABELS[goal.verdict]}
                      </span>
                    ) : (
                      (goal.noVerdictReason ?? "No verdict")
                    )
                  }
                >
                  {goal.reasoning && <p>{goal.reasoning}</p>}
                  <Quotes evidence={goal.evidence} />
                </DetailSection>
              ))}
              {widaLevel && <WidaSection level={widaLevel} />}
              {legacyWida && (
                <DetailSection
                  title="WIDA"
                  status={`Level ${legacyWida.score.toFixed(1)} · ${widaLabel(legacyWida.score)}`}
                >
                  {legacyWida.reasoning && <p>{legacyWida.reasoning}</p>}
                </DetailSection>
              )}
              {looseEvidence.length > 0 && (
                <DetailSection title={`What ${student.name} said`}>
                  <Quotes evidence={looseEvidence} />
                </DetailSection>
              )}
              {cultural.length > 0 && (
                <DetailSection
                  title="Cultural connection"
                  icon={<GlobeIcon className="text-muted-foreground" />}
                >
                  {cultural.map((item, index) => (
                    <div key={index} className="flex flex-col gap-2">
                      <p>{item.description}</p>
                      {item.quote && (
                        <Quotes evidence={[item as StudentEvidence]} />
                      )}
                    </div>
                  ))}
                </DetailSection>
              )}
              {academicTerms && (
                <DetailSection title="Academic language used">
                  {academicTerms.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {academicTerms.map(({ term, language }) => (
                        <li key={term}>
                          <Badge variant="outline" className="font-mono">
                            &ldquo;{term}&rdquo;
                            {language && (
                              <span className="text-muted-foreground">
                                · {language}
                              </span>
                            )}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">
                      None heard this time.
                    </p>
                  )}
                </DetailSection>
              )}
              {(student.note || student.actionPrompt) && (
                <div className="flex flex-col gap-3">
                  {student.note && (
                    <p className="text-xs text-muted-foreground">
                      {student.note}
                    </p>
                  )}
                  {student.actionPrompt && (
                    <InsightItem
                      icon={<LightbulbIcon className="text-info" />}
                      label="Next step"
                    >
                      <span className="font-medium">
                        {student.actionPrompt}
                      </span>
                    </InsightItem>
                  )}
                </div>
              )}
            </CollapsibleContent>
          )}
        </Card>
      </Collapsible>
    </EvidenceActionsContext.Provider>
  )
}

/** "WIDA · 2.3 Emerging", neutral (WIDA levels aren't verdicts), with what
 * stood out in their English on hover, like the verdict badges. */
function WidaBadge({ level }: { level: StudentWidaLevel }) {
  const badge = (
    <Badge
      variant="outline"
      className={cn(level.score === null && "text-muted-foreground")}
    >
      WIDA ·{" "}
      {level.score !== null
        ? `${level.score.toFixed(1)} ${widaLabel(level.score)}`
        : (level.notScoredReason ?? "Not scored")}
    </Badge>
  )
  if (!level.reasoning) return badge
  // Own provider so the badge works without an app-level TooltipProvider.
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{badge}</TooltipTrigger>
        <TooltipContent className="max-w-64">
          <p className="font-medium">WIDA reasoning</p>
          <p>{level.reasoning}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/** "WIDA speaking": the level (or why there's none), what stood out, each
 * criterion with its level and quotes, and the functions heard. */
function WidaSection({ level }: { level: StudentWidaLevel }) {
  return (
    <DetailSection
      title="WIDA speaking"
      status={
        level.score !== null
          ? `Level ${level.score.toFixed(1)} · ${widaLabel(level.score)}`
          : (level.notScoredReason ?? "Not scored")
      }
    >
      {level.gradeCluster && (
        <p className="text-xs text-muted-foreground">
          Grades {level.gradeCluster}
        </p>
      )}
      {level.reasoning && <p>{level.reasoning}</p>}
      {level.criteria && level.criteria.length > 0 && (
        <ul className="flex flex-col gap-3">
          {level.criteria.map((criterion) => (
            <li key={criterion.criterion} className="flex flex-col gap-1.5">
              <p className="text-xs">
                <span className="font-medium">{criterion.criterion}</span>
                <span className="text-muted-foreground">
                  {" · "}
                  {criterion.level !== null
                    ? `Level ${criterion.level}`
                    : (criterion.notRatedReason ?? "Not rated")}
                </span>
              </p>
              {criterion.reasoning && (
                <p className="text-muted-foreground">{criterion.reasoning}</p>
              )}
              <Quotes evidence={criterion.evidence} />
            </li>
          ))}
        </ul>
      )}
      {level.functions && level.functions.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Language functions heard: {level.functions.join(", ")}
        </p>
      )}
    </DetailSection>
  )
}

/** The card's `onEvidenceClick` and `onPlayEvidence`, for every quote in it
 * (goals, WIDA criteria, cultural connections). */
const EvidenceActionsContext = React.createContext<{
  onClick?: (evidence: StudentEvidence) => void
  onPlay?: (evidence: StudentEvidence) => void
}>({})

/** The student's quotes, numbered like the evidence under a Q&A answer, each
 * laid out like a live transcript line: the time, the quote, then its English
 * translation, each text after its language's code. */
function Quotes({ evidence = [] }: { evidence?: StudentEvidence[] }) {
  const { onClick, onPlay } = React.useContext(EvidenceActionsContext)
  if (evidence.length === 0) return null
  return (
    // Rows have their own padding; line their numbers up with the text above
    <div data-slot="student-evidence" className="-mx-2 flex flex-col gap-0.5">
      {evidence.map((item, index) => {
        const canPlay = onPlay && (item.time || item.seconds !== undefined)
        return (
          <TranscriptEvidenceRow
            key={index}
            number={index + 1}
            text={`“${item.quote}”`}
            translation={
              item.translation === item.quote ? undefined : item.translation
            }
            time={item.time}
            language={item.language}
            languageCode={item.languageCode}
            translationLanguageCode="EN"
            onClick={onClick && (() => onClick(item))}
            onPlay={canPlay ? () => onPlay(item) : undefined}
            playLabel={item.time ? `Play from ${item.time}` : "Play"}
          />
        )
      })}
    </div>
  )
}

/** One titled part of an open card: a goal, cultural connection, academic
 * language. `status` sits after the title, e.g. the goal's verdict. */
function DetailSection({
  title,
  code,
  status,
  icon,
  children,
}: {
  title: string
  /** A standard's code after the title, kept in its own case */
  code?: string
  status?: React.ReactNode
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 [&_svg]:size-3.5">
        {icon}
        <SectionLabel asChild>
          <h4>
            {title}
            {code && " "}
            {code && <span className="normal-case">{code}</span>}
          </h4>
        </SectionLabel>
        {status && (
          <span className="text-xs text-muted-foreground">{status}</span>
        )}
      </div>
      {children}
    </section>
  )
}

export { StudentInsightCard }
