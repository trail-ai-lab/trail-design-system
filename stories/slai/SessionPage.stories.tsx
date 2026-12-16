import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor, within } from "storybook/test"
import {
  AudioLinesIcon,
  CalendarIcon,
  LibraryIcon,
  MoreHorizontalIcon,
  PencilIcon,
  ScrollTextIcon,
  ShapesIcon,
  SlidersHorizontalIcon,
  Trash2Icon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GoalsPanel } from "@/components/slai/goals-panel"
import type { StudentEvidence } from "@/components/slai/student-insight-card"
import { SESSION_INSIGHTS } from "./_student-fixtures"
import { useEditableGoals } from "./_editable-goals"
import { ReviewTranscript, ViewLanguagePicker } from "./_review-parts"
import { ActivityLogCard } from "@/components/slai/activity-log-card"
import { AppShell } from "@/components/slai/app-shell"
import { AudioPlayerCard } from "@/components/slai/audio-player-card"
import { ALL_GROUPS, GroupSwitcher } from "@/components/slai/group-switcher"
import type { ContributionSpeaker } from "@/components/slai/contribution-panel"
import type { RecordedEntry } from "@/components/slai/recorded-transcript-card"
import {
  SessionChatCard,
  type ChatMessage,
} from "@/components/slai/session-chat"
import { PageSidebar } from "./_page-fixtures"
import {
  GROUP_1_LINES,
  GROUP_2_LINES,
  type SessionLine,
} from "./_session-fixtures"
import {
  SummaryCard,
  type SummaryVersion,
} from "@/components/slai/summary-card"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { PanelToggle } from "@/components/patterns/panel-toggle"
import { DeleteConfirmDialog } from "@/components/slai/delete-confirm-dialog"
import { RenameDialog } from "@/components/slai/rename-dialog"
import { UploadMaterialsSheet } from "@/components/slai/upload-materials-sheet"
import { useSessionMaterials } from "./_material-fixtures"
import {
  STARTER_QUESTIONS,
  citedAnswer,
  citedLines,
  useDemoChat,
  useDemoCheck,
  useDemoSummary,
} from "./_ai-demo"

/** The shared script's lines, each with its diarized speaker's id. */
const toEntries = (
  lines: SessionLine[],
  speakers: Array<{ id: string; student?: string }>,
  names: string[]
): RecordedEntry[] =>
  lines.map(({ speaker, time, ...line }) => ({
    ...line,
    timestamp: time,
    speakerId: speakers[names.indexOf(speaker)].id,
  }))

const GROUP_1_SPEAKING: ContributionSpeaker[] = [
  { id: "g1-s1", label: "Speaker 1", seconds: 520, student: "Rosa" },
  { id: "g1-s2", label: "Speaker 2", seconds: 480, student: "Liam" },
  { id: "g1-s3", label: "Speaker 3", seconds: 390, student: "Mateo" },
  { id: "g1-s4", label: "Speaker 4", seconds: 63, student: "Noah" },
]

const GROUP_2_SPEAKING: ContributionSpeaker[] = [
  { id: "g2-s1", label: "Speaker 1", seconds: 624 },
  { id: "g2-s2", label: "Speaker 2", seconds: 503 },
  // Matched to the teacher's voiceprint
  {
    id: "g2-s3",
    label: "Speaker 3",
    seconds: 80,
    student: "Ms. Lee",
    role: "teacher",
  },
]

const GROUP_1 = {
  id: "group-1",
  name: "Group 1",
  memberCount: 4,
  status: "uploaded" as const,
  durationSeconds: 1453,
  speakers: [
    { id: "g1-s1", name: "Rosa" },
    { id: "g1-s2", name: "Liam" },
    { id: "g1-s3", name: "Mateo" },
    { id: "g1-s4", name: "Noah" },
  ],
  entries: toEntries(GROUP_1_LINES, GROUP_1_SPEAKING, [
    "Rosa",
    "Liam",
    "Mateo",
    "Noah",
  ]),
  // The speaker analysis: talk time per diarized speaker, each assigned to a student.
  speakingTime: GROUP_1_SPEAKING,
  activity: [
    {
      id: "g1-a1",
      icon: ShapesIcon,
      title: "Inclined Plane",
      detail: "Activity started",
      time: "3:40 PM",
    },
    {
      id: "g1-a2",
      icon: SlidersHorizontalIcon,
      title: "Ramp angle",
      detail: "15° → 30°",
      time: "3:47 PM",
      value: "2 runs",
    },
    {
      id: "g1-a3",
      icon: SlidersHorizontalIcon,
      title: "Ball mass",
      detail: "1.0 kg → 2.0 kg",
      time: "3:51 PM",
      value: "1 run",
    },
    {
      id: "g1-a4",
      icon: SlidersHorizontalIcon,
      title: "Ramp angle",
      detail: "30° → 45°",
      time: "3:53 PM",
      value: "1 run",
    },
  ],
  summary:
    "Group 1 tested how the ramp's angle changes the ball's speed on the Inclined Plane activity. They measured each angle with a protractor and found the run at 15° took two times as long as the run at 30°. Rosa explained it in both Spanish and English; Mateo predicted the result in Spanish but compared the times by adding.",
  chat: [
    { id: "1", role: "user", content: "Did every student contribute?" },
    {
      id: "2",
      role: "assistant",
      content:
        "All four spoke. Rosa talked the most (36% of the time) and explained in both Spanish and English [1]; Noah talked the least (4%), only reporting a time [2]. Next time, ask Noah to explain what the times show.",
      grounding: "transcript",
      ...citedLines(GROUP_1_LINES[9], GROUP_1_LINES[6]),
    },
    { id: "3", role: "user", content: "How much faster was the steeper ramp?" },
    {
      id: "4",
      role: "assistant",
      content:
        "The run at thirty degrees took one second and the run at fifteen took two, so fifteen took two times as long [1]. Rosa said the same in Spanish [2]. That answers the prediction question on the lab handout [3].",
      grounding: "transcript-curriculum",
      ...citedLines(GROUP_1_LINES[8], GROUP_1_LINES[9]),
      materials: [
        {
          name: "Ramp lab handout (English-Spanish).docx",
          location: "p. 2",
          excerpt:
            "Predict / Predice: Will the ball take more time or less time at 30° than at 15°? ¿La pelota tardará más o menos tiempo?",
        },
      ],
      followUps: [
        "Who compared the times by adding?",
        "What should Group 1 try next?",
      ],
    },
  ] as ChatMessage[],
}

const GROUP_2 = {
  id: "group-2",
  name: "Group 2",
  memberCount: 2,
  status: "uploaded" as const,
  durationSeconds: 1207,
  speakers: [
    { id: "g2-s1", name: "Sofía" },
    { id: "g2-s2", name: "Diego" },
  ],
  entries: toEntries(GROUP_2_LINES, GROUP_2_SPEAKING, [
    "Sofía",
    "Diego",
    "Ms. Lee",
  ]),
  speakingTime: GROUP_2_SPEAKING,
  // No activity this session: the Activity tab is hidden.
  activity: [] as typeof GROUP_1.activity,
  // Speakers not analyzed yet: the Speakers view starts with the analysis.
  speakersAnalyzed: false,
  summary:
    "Group 2 chose to test the lowest ramp first so they could compare the others to it. Sofía explained why in Spanish, and Diego timed the first run at about three seconds.",
  chat: [
    { id: "1", role: "user", content: "Was Group 2 on track?" },
    {
      id: "2",
      role: "assistant",
      content:
        "Yes. They tested the lowest ramp first so they had something to compare to [1], and Diego timed it at about three seconds [2]. Ask Diego to predict what happens on a steeper ramp.",
      grounding: "transcript",
      ...citedLines(GROUP_2_LINES[1], GROUP_2_LINES[2]),
      followUps: [
        "Did Diego explain his thinking?",
        "How long did Sofía talk?",
      ],
    },
  ] as ChatMessage[],
}

const GROUPS = [GROUP_1, GROUP_2]

/** The lines timed from the start of the recording ("2:00"), as the review
 * shows them; Live shows clock time. */
function toOffsets(entries: RecordedEntry[]): RecordedEntry[] {
  const minutes = (time?: string) => {
    const match = time?.match(/(\d+):(\d+)\s*(AM|PM)/i)
    if (!match) return 0
    const hours = (Number(match[1]) % 12) + (/pm/i.test(match[3]) ? 12 : 0)
    return hours * 60 + Number(match[2])
  }
  const start = minutes(entries[0]?.timestamp)
  return entries.map((entry) => ({
    ...entry,
    timestamp: `${minutes(entry.timestamp) - start}:00`,
  }))
}

/** Earlier summaries (newest first) per scope; the current one is the latest. */
const EARLIER_SUMMARIES: Record<string, SummaryVersion[]> = {
  "group-1": [
    {
      id: "g1-v2",
      label: "Aug 21, 4:30 PM",
      summary:
        "Group 1 compared fifteen and thirty degrees and noticed the steeper run was faster.",
    },
    {
      id: "g1-v1",
      label: "Aug 21, 4:12 PM",
      summary: "Group 1 set up the ramp and described their plan.",
    },
  ],
  [ALL_GROUPS]: [
    {
      id: "all-v1",
      label: "Aug 21, 4:15 PM",
      summary:
        "Both groups set up the Inclined Plane activity; Group 1 began comparing angles.",
    },
  ],
}

/** The latest summary first, then the earlier ones, for the history menu. */
function summaryVersions(scope: string, summary: string): SummaryVersion[] {
  const earlier = EARLIER_SUMMARIES[scope] ?? []
  return earlier.length === 0
    ? []
    : [{ id: `${scope}-latest`, label: "Aug 21, 4:41 PM", summary }, ...earlier]
}

const ALL_SUMMARY =
  "Both groups studied how a ramp's angle changes a ball's speed. Group 1 measured three angles and found the ball is faster on a steeper ramp; Group 2 timed the lowest ramp first. Students explained their thinking in both English and Spanish."

const ALL_CHAT: ChatMessage[] = [
  {
    id: "1",
    role: "user",
    content: "Which group needs the most follow-up?",
  },
  {
    id: "2",
    role: "assistant",
    content:
      "Group 2 only timed the lowest ramp [1], so they need time to try a steeper one. Group 1 finished the comparison [2] and is ready for a harder question, like predicting the time at 60°, the extension in Unit 3 [3].",
    grounding: "transcript-curriculum",
    ...citedLines(GROUP_2_LINES[2], GROUP_1_LINES[8]),
    followUps: [
      "Which students spoke the least?",
      "Where did students mix up speed and time?",
    ],
    materials: [
      {
        name: "Unit 3 — Energy and motion.pptx",
        section: "Extension",
        location: "slide 18",
        excerpt:
          "Extension: predict the time at 60°, then test it. Does the pattern from 15° and 30° still hold?",
      },
    ],
  },
]

const SUMMARIES: Record<string, string> = {
  [ALL_GROUPS]: ALL_SUMMARY,
  [GROUP_1.id]: GROUP_1.summary,
  [GROUP_2.id]: GROUP_2.summary,
}

const CHATS: Record<string, ChatMessage[]> = {
  [ALL_GROUPS]: ALL_CHAT,
  [GROUP_1.id]: GROUP_1.chat,
  [GROUP_2.id]: GROUP_2.chat,
}

/** The answer a new question gets: canned, cited from that scope's lines. */
function demoAnswer(question: string, scope: string) {
  return citedAnswer(
    question,
    scope === GROUP_2.id
      ? GROUP_2_LINES.slice(1)
      : scope === GROUP_1.id
        ? GROUP_1_LINES.slice(8, 10)
        : [GROUP_1_LINES[8], GROUP_2_LINES[2]],
    ["What should I teach next?", "Who needs follow-up?"]
  )
}

/** The steps a check of the recording reports while it runs. */
const CHECK_STEPS = [
  { label: "Reading the recording's transcript", detail: () => "14 lines" },
  { label: "Matching voices to students" },
  {
    label: "Checking the objective and 4.OA.2 for 4 students",
    detail: (done: boolean) => (done ? "4 of 4" : "2 of 4"),
  },
  { label: "Rating English on WIDA" },
  { label: "Finding cultural connections" },
]

const SLAI_SIDEBAR = (
  <PageSidebar
    activeSession={{
      className: "Grade 4 Science",
      session: "Period 3 — Aug 21",
    }}
  />
)

function SessionReviewPage({
  defaultTab = "goals",
}: {
  /** The left panel's open tab */
  defaultTab?: "goals" | "summary" | "qa" | "activity"
}) {
  const [scope, setScope] = React.useState(GROUPS[0].id)
  const [audioVisible, setAudioVisible] = React.useState(false)
  // The transcript shows on the right until the teacher closes it.
  const [transcriptVisible, setTranscriptVisible] = React.useState(true)
  // Sample results exist for GOAL only; another standard makes them stale.
  // The session's goals, editable after class from the Goals tab; editing
  // them makes the results stale until the students are checked again.
  // A check walks through its steps (CheckProgress) before the results.
  const check = useDemoCheck(CHECK_STEPS)
  const goals = useEditableGoals({ onCheck: check.run })
  // Q&A and summaries stream in; answers cite and suggest follow-ups.
  const chatFor = useDemoChat(CHATS, demoAnswer)
  const summaryFor = useDemoSummary(SUMMARIES)
  const [dialog, setDialog] = React.useState<
    "rename" | "delete" | "delete-group" | "materials" | null
  >(null)
  // Course materials: what this session's Q&A uses; add what you forgot after class.
  const sessionMaterials = useSessionMaterials("Period 3 — Aug 21")
  // Whether new answers also draw on course materials; off by default.
  const [curriculum, setCurriculum] = React.useState(false)
  const chatMaterials = {
    materials: sessionMaterials.counts,
    onMaterialsClick: () => setDialog("materials"),
    curriculum,
    onCurriculumChange: setCurriculum,
  }
  const isAll = scope === ALL_GROUPS
  const activeGroup = GROUPS.find((group) => group.id === scope)
  const scopeLabel = isAll ? "All groups" : (activeGroup?.name ?? "")
  const summaryText = SUMMARIES[scope] ?? ""
  const versions = summaryVersions(scope, summaryText)
  const stream = summaryFor(scope)
  const summaryProps = {
    scopeLabel,
    summary: stream.summary ?? summaryText,
    loading: stream.loading,
    streaming: stream.streaming,
    versions,
    onRegenerate: stream.summarize,
  }
  const chatProps = {
    scopeLabel,
    ...chatFor(scope),
    thinkingLabel: isAll
      ? "Reading every group's transcript"
      : `Reading ${scopeLabel}'s transcript`,
    ...chatMaterials,
  }
  const hasActivity = (activeGroup?.activity.length ?? 0) > 0
  const [tabState, setTab] = React.useState<string>(defaultTab)
  // A group without activity has no Activity tab to stay on.
  const picked = tabState === "activity" && !hasActivity ? "goals" : tabState
  // No goal on: no Goals tab.
  const tab = picked === "goals" && goals.checksOff ? "summary" : picked
  // Clicking an answer shows the line it cites in the transcript.
  const [highlight, setHighlight] = React.useState<{
    scope: string
    entryId?: string
  }>()
  const highlightedEntryId =
    highlight?.scope === scope ? highlight.entryId : undefined
  // "Show in transcript" on a cited passage opens that group's transcript
  // on the line (from All groups, it switches to the group).
  const showSource = (message: ChatMessage, index: number) => {
    const source = message.sources?.[index] ?? ""
    for (const group of GROUPS) {
      const entry = group.entries.find((line) => source.includes(line.original))
      if (entry && (isAll || group.id === scope)) {
        setScope(group.id)
        setHighlight({ scope: group.id, entryId: entry.id })
        setTranscriptVisible(true)
        return
      }
    }
  }

  // A student's quote in Goals does the same, like the sources in Q&A.
  const showEvidence = (evidence: StudentEvidence) => {
    const entry = activeGroup?.entries.find((line) =>
      line.original.includes(evidence.quote)
    )
    if (!entry) return
    setTranscriptVisible(true)
    setHighlight({ scope, entryId: entry.id })
  }

  return (
    <AppShell
      sidebar={SLAI_SIDEBAR}
      title={
        <PageBreadcrumb
          items={[{ label: "Grade 4 Science" }, { label: "Period 3 — Aug 21" }]}
        />
      }
      toolbar={
        <>
          <GroupSwitcher
            groups={GROUPS}
            value={scope}
            onValueChange={setScope}
          />
          {/* When the session was held */}
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarIcon className="size-4" aria-hidden />
            Fri, Aug 21, 2026, 3:38 PM
          </span>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            {!isAll && (
              <PanelToggle
                pressed={transcriptVisible}
                onPressedChange={setTranscriptVisible}
              >
                <ScrollTextIcon data-icon="inline-start" />
                Transcript
              </PanelToggle>
            )}
            {!isAll && (
              <PanelToggle
                pressed={audioVisible}
                onPressedChange={setAudioVisible}
              >
                <AudioLinesIcon data-icon="inline-start" />
                Audio
              </PanelToggle>
            )}
            <ViewLanguagePicker />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onSelect={() => setDialog("materials")}>
                  <LibraryIcon />
                  Course materials
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setDialog("rename")}>
                  <PencilIcon />
                  Rename session
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {!isAll && (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setDialog("delete-group")}
                  >
                    <Trash2Icon />
                    Delete group
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setDialog("delete")}
                >
                  <Trash2Icon />
                  Delete session
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isAll ? (
          // Combined view: only Summary and Q&A make sense across groups, so
          // they fill the page.
          <div className="p-(--shell-gap) lg:h-full">
            <Tabs
              value={tab === "qa" ? "qa" : "summary"}
              onValueChange={setTab}
              className="h-(--shell-panel-h) min-h-0 lg:h-full"
            >
              <TabsList className="w-full">
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="qa">Q&amp;A</TabsTrigger>
              </TabsList>
              <TabsContent value="summary" className="min-h-0">
                <SummaryCard className="h-full" {...summaryProps} />
              </TabsContent>
              <TabsContent value="qa" className="min-h-0">
                <SessionChatCard
                  className="h-full"
                  {...chatProps}
                  suggestions={STARTER_QUESTIONS}
                  onSourceClick={showSource}
                />
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          activeGroup && (
            <div className="flex flex-col gap-(--shell-gap) p-(--shell-gap) lg:h-full">
              {audioVisible && (
                <AudioPlayerCard
                  title={`${activeGroup.name} recording`}
                  durationSeconds={activeGroup.durationSeconds}
                  onDownload={() => {}}
                />
              )}

              <div
                className={cn(
                  "grid gap-(--shell-gap) lg:min-h-0 lg:flex-1",
                  transcriptVisible && "lg:grid-cols-2"
                )}
              >
                <Tabs
                  value={tab}
                  onValueChange={setTab}
                  className="h-(--shell-panel-h) min-h-0 lg:h-full"
                >
                  <TabsList className="w-full">
                    {!goals.checksOff && (
                      <TabsTrigger value="goals">Goals</TabsTrigger>
                    )}
                    <TabsTrigger value="summary">Summary</TabsTrigger>
                    <TabsTrigger value="qa">Q&amp;A</TabsTrigger>
                    {hasActivity && (
                      <TabsTrigger value="activity">Activity</TabsTrigger>
                    )}
                  </TabsList>
                  <TabsContent value="goals" className="min-h-0">
                    <GoalsPanel
                      className="h-full"
                      scopeLabel={scopeLabel}
                      // The recording is here, so each quote can be played:
                      // the app seeks the player to `evidence.seconds`. The
                      // story opens the audio panel.
                      onPlayEvidence={() => setAudioVisible(true)}
                      onEvidenceClick={showEvidence}
                      students={scope === "group-1" ? SESSION_INSIGHTS : []}
                      checkedAt={
                        scope === "group-1" ? "Aug 21, 4:12 PM" : undefined
                      }
                      {...goals.panel}
                      loading={check.loading}
                      progress={check.progress}
                    />
                    {goals.dialog}
                  </TabsContent>
                  <TabsContent value="summary" className="min-h-0">
                    <SummaryCard className="h-full" {...summaryProps} />
                  </TabsContent>
                  <TabsContent value="qa" className="min-h-0">
                    <SessionChatCard
                      className="h-full"
                      {...chatProps}
                      suggestions={STARTER_QUESTIONS}
                      onSourceClick={showSource}
                    />
                  </TabsContent>
                  {hasActivity && (
                    <TabsContent value="activity" className="min-h-0">
                      <ActivityLogCard
                        className="h-full"
                        scopeLabel={scopeLabel}
                        events={activeGroup.activity}
                      />
                    </TabsContent>
                  )}
                </Tabs>
                {transcriptVisible && (
                  <ReviewTranscript
                    key={activeGroup.id}
                    className="h-(--shell-panel-h) lg:h-full"
                    onClose={() => setTranscriptVisible(false)}
                    scopeLabel={scopeLabel}
                    entries={toOffsets(activeGroup.entries)}
                    speakers={activeGroup.speakingTime}
                    students={activeGroup.speakers.map((s) => s.name)}
                    defaultState={
                      "speakersAnalyzed" in activeGroup ? "idle" : "ready"
                    }
                    highlightedEntryId={highlightedEntryId}
                  />
                )}
              </div>
            </div>
          )
        )}
      </div>
      <UploadMaterialsSheet
        open={dialog === "materials"}
        onOpenChange={(open) => !open && setDialog(null)}
        klass="Grade 4 Science"
        {...sessionMaterials.sheetProps}
      />
      <RenameDialog
        open={dialog === "rename"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Rename session"
        currentName={"Period 3 — Aug 21"}
        onSubmit={() => setDialog(null)}
      />
      <DeleteConfirmDialog
        open={dialog === "delete-group"}
        onOpenChange={(open) => !open && setDialog(null)}
        itemKind="group"
        itemName={scopeLabel}
        onConfirm={() => setDialog(null)}
      />
      <DeleteConfirmDialog
        open={dialog === "delete"}
        onOpenChange={(open) => !open && setDialog(null)}
        itemKind="session"
        itemName={"Period 3 — Aug 21"}
        onConfirm={() => setDialog(null)}
      />
    </AppShell>
  )
}

// a11y: scrollable-region-focusable disabled. Upstream: Radix ScrollArea's viewport isn't keyboard-focusable.
const A11Y = {
  config: {
    rules: [{ id: "scrollable-region-focusable", enabled: false }],
  },
}

const meta: Meta = {
  title: "SLAI/Pages/Session",
  parameters: { layout: "fullscreen", a11y: A11Y },
}

export default meta
type Story = StoryObj

export const Review: Story = { render: () => <SessionReviewPage /> }

/** Asking about the recording: the shimmer, then a cited answer streams in;
 * once it's done come Copy, Ask again and follow-ups. */
export const AskAQuestion: Story = {
  render: () => <SessionReviewPage defaultTab="qa" />,
  play: async ({ canvas, userEvent }) => {
    const qa = within(canvas.getByRole("log", { name: "Conversation" }))
    await userEvent.click(
      qa.getByRole("button", { name: "What should Group 1 try next?" })
    )
    await expect(
      await qa.findByText("Reading Group 1's transcript…")
    ).toBeInTheDocument()
    await waitFor(
      () => expect(qa.getAllByRole("button", { name: "Copy" })).toHaveLength(3),
      { timeout: 5000 }
    )
  },
}

/** A citation's "Show in transcript" shows that line in the transcript;
 * from All groups, which has none, it switches to the group that said it. */
export const ShowInTranscript: Story = {
  render: () => <SessionReviewPage defaultTab="qa" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /All groups/ }))
    await userEvent.click(
      await canvas.findByRole("button", { name: /^Source 1: Diego/ })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Show in transcript" })
    )
    await waitFor(() =>
      expect(canvas.getByRole("log", { name: "Transcript" })).toBeVisible()
    )
    // Q&A stays open beside it
    await expect(canvas.getByRole("tab", { name: "Q&A" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
  },
}

/** A quote behind a student's result is listed like Q&A's sources, with its
 * translation; clicking it shows that line in the transcript, opening it
 * first if it's closed. */
export const ShowEvidenceInTranscript: Story = {
  render: () => <SessionReviewPage />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Close transcript" })
    )
    await userEvent.click(
      canvas.getAllByRole("button", {
        name: /^Show in transcript: “Es un segundo más/,
      })[0]
    )
    await expect(canvas.getByRole("log", { name: "Transcript" })).toBeVisible()
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-highlighted="true"]')
      ).toHaveTextContent("Es un segundo más.")
    )
  },
}

/** Checking the recording again: the steps tick off, then the results
 * return. */
export const CheckingGoals: Story = {
  render: () => <SessionReviewPage />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Check again" }))
    const steps = await canvas.findByRole("list", { name: "Check progress" })
    await expect(steps).toHaveTextContent("Matching voices to students")
    await waitFor(
      () =>
        expect(
          canvas.queryByRole("list", { name: "Check progress" })
        ).toBeNull(),
      { timeout: 6000 }
    )
  },
}
