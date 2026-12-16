import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor, within } from "storybook/test"
import { ScrollTextIcon } from "lucide-react"

import { ActivityPickerSheet } from "@/components/slai/activity-picker"
import { AppShell } from "@/components/slai/app-shell"
import { ALL_GROUPS, GroupSwitcher } from "@/components/slai/group-switcher"
import { InviteStudentsSheet } from "@/components/slai/invite-students-sheet"
import { LanguageSettingsSheet } from "@/components/slai/language-settings-sheet"
import { SessionActions } from "@/components/slai/session-actions"
import {
  SessionChatCard,
  type ChatMessage,
} from "@/components/slai/session-chat"
import {
  CLASS_LANGUAGES,
  CLASS_NAME,
  CLASSES,
  PageSidebar,
} from "./_page-fixtures"
import {
  SummaryCard,
  type SummaryVersion,
} from "@/components/slai/summary-card"
import {
  GroupsEmptyState,
  TranscriptCard,
  type TranscriptGroup,
} from "@/components/slai/transcript-card"
import { Button } from "@/components/ui/button"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { PanelToggle } from "@/components/patterns/panel-toggle"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GoalsPanel } from "@/components/slai/goals-panel"
import type {
  StudentEvidence,
  StudentInsight,
} from "@/components/slai/student-insight-card"
import {
  GROUP_1_LINES,
  GROUP_2_LINES,
  LIVE_LINE_COUNT,
  type SessionLine,
} from "./_session-fixtures"
import type { SessionGoalsValue } from "@/components/slai/session-goals-fields"
import { NO_GOALS, useEditableGoals } from "./_editable-goals"
import { GOAL, MULTI_GOALS, OBJECTIVE } from "./_student-fixtures"
import { cn } from "@/lib/utils"
import { UploadMaterialsSheet } from "@/components/slai/upload-materials-sheet"
import { useSessionMaterials } from "./_material-fixtures"
import { NewSessionWithMaterials } from "./_new-session-with-materials"
import {
  STARTER_QUESTIONS,
  citedAnswer,
  citedLines,
  useDemoChat,
  useDemoCheck,
  useDemoSummary,
} from "./_ai-demo"

const JOIN_URL =
  "https://trail.wcer.wisc.edu/slai/student-view?token=mn1pCSGtJnd0ZWC0"

const ACTIVITIES = [
  {
    id: "compost",
    name: "Compost",
    description:
      "Interactive composting simulation for environmental science discussions",
    tags: ["environmental-science"],
  },
  {
    id: "inclined-plane",
    name: "Inclined Plane",
    description:
      "Interactive inclined plane simulation exploring forces and motion on ramps",
    tags: ["physics"],
  },
  {
    id: "pulley",
    name: "Pulley",
    description:
      "Interactive pulley simulation exploring mechanical advantage and simple machines",
    tags: ["physics"],
  },
  {
    id: "vidyamap",
    name: "VidyaMap",
    description: "Interactive concept-map explorer for knowledge building",
    tags: ["concept-map", "biology", "physics"],
  },
]

/** The shared script's lines as the live transcript shows them. */
const toLive = (lines: SessionLine[]): TranscriptGroup["entries"] =>
  lines.map(({ speaker, time, ...line }) => ({
    ...line,
    languageCode: line.language === "Spanish" ? "ES" : "EN",
    timestamp: time,
    speaker:
      speaker === "Ms. Lee"
        ? { name: speaker, role: "teacher" as const }
        : { name: speaker },
  }))

// The adults at Group 1's table. Voice matching names them too, so their
// lines bring up the transcript's "Students only" switch.
const TEACHER_LINE: TranscriptGroup["entries"][number] = {
  id: "teacher-1",
  timestamp: "3:42 PM",
  language: "English",
  languageCode: "EN",
  speaker: { name: "Ms. Lee", role: "teacher" },
  original: "How could you find out if that's true?",
}
const AIDE_LINE: TranscriptGroup["entries"][number] = {
  id: "aide-1",
  timestamp: "3:45 PM",
  language: "English",
  languageCode: "EN",
  speaker: { name: "Pat Morgan", role: "aide" },
  original: "Check that the protractor sits flat on the table.",
}

// Group 1's newest line: one line with two students' talk, muted until voice
// matching finishes, then split and named.
const WAITING_LINE: TranscriptGroup["entries"][number] = {
  id: "waiting-1",
  timestamp: "3:51 PM",
  language: "English",
  languageCode: "EN",
  original: "Should we try forty-five degrees next? Yes, I'll set it up.",
  matching: true,
}
const MATCHED_LINES: TranscriptGroup["entries"] = [
  {
    ...WAITING_LINE,
    matching: false,
    speaker: { name: "Liam" },
    original: "Should we try forty-five degrees next?",
  },
  {
    ...WAITING_LINE,
    id: "waiting-1-2",
    matching: false,
    speaker: { name: "Noah" },
    original: "Yes, I'll set it up.",
  },
]

const GROUP_1_LIVE = toLive(GROUP_1_LINES.slice(0, LIVE_LINE_COUNT))

const GROUPS: TranscriptGroup[] = [
  {
    id: "group-1",
    name: "Group 1",
    memberCount: 4,
    active: true,
    status: "recording",
    startedAt: "3:38 PM",
    recordedSeconds: 1324,
    students: ["Rosa", "Liam", "Mateo", "Noah"],
    entries: [
      ...GROUP_1_LIVE.slice(0, 3),
      TEACHER_LINE,
      ...GROUP_1_LIVE.slice(3, 6),
      AIDE_LINE,
      ...GROUP_1_LIVE.slice(6),
      WAITING_LINE,
    ],
  },
  {
    id: "group-2",
    name: "Group 2",
    memberCount: 2,
    active: true,
    status: "paused",
    startedAt: "3:41 PM",
    recordedSeconds: 761,
    students: ["Sofía", "Diego"],
    entries: toLive(GROUP_2_LINES),
  },
]

// Live goal results for Group 1, from what was said up to 3:49 PM: the
// session objective, its standard, WIDA for every student and academic
// language. Rosa's cultural connection comes later, in the session review.
const MATEO_FIFTEEN = {
  quote: "Fifteen degree, two second.",
  language: "English",
  languageCode: "EN",
  time: "3:47 PM",
}
const LIAM_TWICE = {
  quote: "Thirty degrees took one second, so fifteen took two times as long.",
  language: "English",
  languageCode: "EN",
  time: "3:48 PM",
}
const ROSA_PLAN = {
  quote: "Let's test it with three different angles and time each run.",
  language: "English",
  languageCode: "EN",
  time: "3:43 PM",
}

const LIVE_INSIGHTS: StudentInsight[] = [
  {
    id: "mateo",
    name: "Mateo",
    primaryLanguage: "Spanish",
    objective: {
      verdict: "partial",
      reasoning:
        "Mateo predicted that a higher ramp makes the ball faster but hasn't used a time to show it yet.",
      evidence: [
        {
          quote: "Si subimos la rampa, la pelota va más rápido.",
          translation: "If we raise the ramp, the ball goes faster.",
          language: "Spanish",
          languageCode: "ES",
          time: "3:41 PM",
        },
      ],
    },
    standard: {
      verdict: "not-yet",
      reasoning: "Mateo read out one time but hasn't compared it with another.",
    },
    evidence: [MATEO_FIFTEEN],
    widaLevel: {
      score: 2.3,
      gradeCluster: "4–5",
      reasoning:
        "Mateo used short English phrases with numbers and units and explained ideas in Spanish.",
      criteria: [
        {
          criterion: "Organization of language",
          level: 2,
          reasoning: "Gave a measurement but didn't connect it to a claim.",
          evidence: [MATEO_FIFTEEN],
        },
        {
          criterion: "Density of language",
          level: 2,
          reasoning: "Short phrases of a number and a unit.",
          evidence: [MATEO_FIFTEEN],
        },
        {
          criterion: "Precision of language",
          level: 3,
          reasoning: "Named the right units for angle and time.",
          evidence: [MATEO_FIFTEEN],
        },
        {
          criterion: "Cohesion of language",
          level: null,
          notRatedReason: "Not enough English to rate",
        },
      ],
      functions: ["Inform"],
    },
    academicTerms: [{ term: "ángulo", language: "ES" }, { term: "degree" }],
    culturalConnections: [],
    actionPrompt: "Ask Mateo to compare the two times. Spanish is fine.",
  },
  {
    id: "liam",
    name: "Liam",
    primaryLanguage: "English",
    objective: {
      verdict: "met",
      reasoning:
        "Liam used both times to show that the ball is faster on the steeper ramp.",
      evidence: [LIAM_TWICE],
    },
    standard: {
      verdict: "met",
      reasoning:
        'Liam compared the two runs by multiplying and said "two times as long".',
    },
    evidence: [LIAM_TWICE],
    widaLevel: null,
    academicTerms: [{ term: "gravity" }, { term: "times as long" }],
    culturalConnections: [],
    actionPrompt:
      "Have Liam write the comparison as a multiplication equation: 2 = 2 × 1.",
  },
  {
    id: "rosa",
    name: "Rosa",
    primaryLanguage: "Spanish",
    objective: {
      verdict: "partial",
      reasoning:
        "Rosa compared the times but hasn't said yet what the angle has to do with it.",
      evidence: [ROSA_PLAN],
    },
    standard: {
      verdict: "met",
      reasoning:
        "Rosa said the time is double and gave the multiplication behind it.",
    },
    evidence: [
      {
        quote: "Es el doble, porque uno por dos es dos.",
        translation: "It's double, because one times two is two.",
        language: "Spanish",
        languageCode: "ES",
        time: "3:49 PM",
      },
    ],
    widaLevel: {
      score: 3.7,
      gradeCluster: "4–5",
      reasoning: "Rosa gave the group a clear plan in a full English sentence.",
      criteria: [
        {
          criterion: "Organization of language",
          level: 4,
          reasoning: "Stated a plan with its steps.",
          evidence: [ROSA_PLAN],
        },
        {
          criterion: "Precision of language",
          level: 4,
          reasoning: "Used angles and run correctly.",
          evidence: [ROSA_PLAN],
        },
        {
          criterion: "Grammatical complexity",
          level: 3,
          reasoning: "Joined two actions with and.",
          evidence: [ROSA_PLAN],
        },
      ],
      functions: ["Inform"],
    },
    academicTerms: [
      { term: "transportador", language: "ES" },
      { term: "el doble", language: "ES" },
      { term: "angles" },
    ],
    culturalConnections: [],
    actionPrompt: "Ask Rosa why the smaller angle takes longer.",
  },
  {
    id: "noah",
    name: "Noah",
    primaryLanguage: "English",
    objective: { verdict: null, noVerdictReason: "Said too little to judge" },
    standard: { verdict: null, noVerdictReason: "Said too little to judge" },
    widaLevel: null,
    culturalConnections: [],
  },
]

const SUMMARIES: Record<string, string> = {
  [ALL_GROUPS]:
    "Both groups are testing how a ramp's angle changes a ball's speed. Group 1 is measuring angles with a protractor and timing each run; Group 2 timed the lowest ramp first. Students are sharing ideas in both English and Spanish.",
  "group-1":
    "Group 1 is testing how the ramp's angle changes the ball's speed. Mateo predicted in Spanish that a higher ramp is faster. The run at 15° took two seconds and the run at 30° took one; Liam and Rosa call that two times as long, while Mateo says one second more.",
  "group-2":
    "Group 2 decided to test the lowest ramp first so they can compare the others to it. Sofía gave the reason in Spanish, and Diego timed the first run at about three seconds.",
}

// Earlier summaries per scope, newest first (the current one is SUMMARIES).
const EARLIER_SUMMARIES: Record<string, SummaryVersion[]> = {
  [ALL_GROUPS]: [
    {
      id: "all-2",
      label: "Aug 21, 3:50 PM",
      description: "Whole session",
      summary:
        "Both groups set up their ramps; Group 1 has started timing runs while Group 2 is still choosing a starting angle.",
    },
  ],
  "group-1": [
    {
      id: "g1-2",
      label: "Aug 21, 3:50 PM",
      description: "Since check-in",
      summary:
        "Group 1 linked gravity to the ball speeding up and proposed testing three angles.",
    },
    {
      id: "g1-1",
      label: "Aug 21, 3:42 PM",
      description: "Whole session",
      summary: "Group 1 set up the ramp and started recording.",
    },
  ],
  "group-2": [],
}

const G1 = GROUP_1_LINES
const G2 = GROUP_2_LINES

const CHATS: Record<string, ChatMessage[]> = {
  [ALL_GROUPS]: [
    {
      id: "1",
      role: "user",
      content:
        "Which group is closest to explaining how the angle changes the speed?",
    },
    {
      id: "2",
      role: "assistant",
      // [n] cites `sources` in order, then `materials`.
      content:
        "Group 1. Mateo predicted that a higher ramp is faster [1], and they've timed runs at two angles to compare [2]. That's the comparison the unit asks for [3]. Group 2 has only timed the lowest ramp so far [4].",
      grounding: "transcript-curriculum",
      ...citedLines(G1[2], G1[6], G2[2]),
      materials: [
        {
          name: "Unit 3 — Energy and motion.pptx",
          location: "slide 14",
          excerpt:
            "A faster ball takes less time to go the same distance. Compare the times to see which ramp makes the ball faster.",
        },
      ],
      followUps: ["What should I ask Group 2 next?", "Who hasn't spoken yet?"],
    },
  ],
  "group-1": [
    {
      id: "1",
      role: "user",
      content: "Is Group 1 running a fair test?",
    },
    {
      id: "2",
      role: "assistant",
      content:
        "Yes. Rosa planned to change only the ramp's angle and time each run [1], and Mateo split the jobs so each run is measured the same way [2].",
      grounding: "transcript",
      ...citedLines(G1[3], G1[4]),
      followUps: [
        "Are they reading the protractor correctly?",
        "Does everyone agree on “two times as long”?",
      ],
    },
  ],
  "group-2": [],
}

/** The answer a new question gets: canned, cited from that scope's lines. */
function demoAnswer(question: string, scope: string) {
  return citedAnswer(
    question,
    scope === "group-2" ? G2.slice(1) : G1.slice(5, 9),
    ["What should I ask them next?", "Summarize misconceptions"]
  )
}

/** The steps a live goal check reports while it runs. */
const CHECK_STEPS = [
  { label: "Reading the transcript", detail: () => "14 lines" },
  { label: "Matching lines to students" },
  {
    label: "Checking the objective and 4.OA.2 for 4 students",
    detail: (done: boolean) => (done ? "4 of 4" : "2 of 4"),
  },
  { label: "Rating English on WIDA" },
]

const SLAI_SIDEBAR = <PageSidebar activeNav="live" liveSessionActive />

function ActiveSessionPage({
  defaultTab = "goals",
  initialGoals,
  matchable = false,
}: {
  /** Adds a button that finishes matching Group 1's waiting line */
  matchable?: boolean
  /** The goals the session started with; sample goals by default */
  initialGoals?: SessionGoalsValue
  /** The left panel's open tab */
  defaultTab?: "goals" | "summary" | "qa"
}) {
  const [tabState, setTab] = React.useState(defaultTab)
  // A check walks through its steps (CheckProgress) before the results.
  const check = useDemoCheck(CHECK_STEPS)
  // The session's goals, editable from the Goals tab; sample results exist
  // for the starting goals only, so editing them makes the results stale.
  const goals = useEditableGoals({ onCheck: check.run, initial: initialGoals })
  // No goal on: no Goals tab.
  const tab = tabState === "goals" && goals.checksOff ? "summary" : tabState
  // Q&A and summaries stream in; answers cite and suggest follow-ups.
  const chatFor = useDemoChat(CHATS, demoAnswer)
  const summaryFor = useDemoSummary(SUMMARIES)
  // The transcript shows on the right until the teacher closes it; the left
  // panel (Goals, Summary, Q&A) always shows.
  const [transcriptVisible, setTranscriptVisible] = React.useState(true)
  // Set in the Session menu
  const [studentsOnly, setStudentsOnly] = React.useState(false)
  const [sheet, setSheet] = React.useState<
    "activity" | "materials" | "language" | "invite" | null
  >(null)
  // Course materials: the class library and what this session uses.
  const sessionMaterials = useSessionMaterials("Period 3 — Aug 21")
  // Whether new answers also draw on course materials; off by default.
  const [curriculum, setCurriculum] = React.useState(false)
  const [activity, setActivity] = React.useState("none")
  const [voiceSamples, setVoiceSamples] = React.useState(true)
  const [groups, setGroups] = React.useState(GROUPS)
  const [scope, setScope] = React.useState(GROUPS[0].id)

  // What the app does when voice matching finishes: the waiting line is
  // replaced by its named parts.
  const finishMatching = () =>
    setGroups((list) =>
      list.map((group) => ({
        ...group,
        entries: group.entries.flatMap((entry) =>
          entry.id === WAITING_LINE.id ? MATCHED_LINES : [entry]
        ),
      }))
    )

  const activeGroup = groups.find((group) => group.id === scope)
  const removeActiveGroup = () => {
    const remaining = groups.filter((group) => group.id !== scope)
    setGroups(remaining)
    setScope(remaining[0]?.id ?? ALL_GROUPS)
  }
  const scopeLabel = scope === ALL_GROUPS ? "All groups" : activeGroup?.name
  // Live summarizes only what was said since the latest check-in (3:50 PM
  // here), which the transcript's "Check in" marks; the whole session is
  // summarized in Session review.
  const [checkingIn, setCheckingIn] = React.useState(false)
  const checkIn = () => {
    setCheckingIn(true)
    setTimeout(() => setCheckingIn(false), 800)
  }
  const versions: SummaryVersion[] = [
    {
      id: `${scope}-latest`,
      label: "Aug 21, 4:02 PM",
      description: "Since check-in",
      summary: SUMMARIES[scope],
    },
    ...(EARLIER_SUMMARIES[scope] ?? []),
  ]
  // Clicking an answer highlights the line it cites; new lines stop
  // scrolling it away until "Back to latest".
  const [highlight, setHighlight] = React.useState<{
    scope: string
    entryId?: string
  }>()
  const highlightedEntryId =
    highlight?.scope === scope ? highlight.entryId : undefined
  // "Show in transcript" on a cited passage highlights that line.
  const showSource = (message: ChatMessage, index: number) => {
    const source = message.sources?.[index] ?? ""
    const scopes = groups.filter(
      (group) => scope === ALL_GROUPS || group.id === scope
    )
    for (const group of scopes) {
      const entry = group.entries.find((line) => source.includes(line.original))
      if (entry) {
        setTranscriptVisible(true)
        setHighlight({ scope, entryId: entry.id })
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
  const summary = summaryFor(scope)
  const studentNames = groups.flatMap((group) => group.students ?? [])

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
          {matchable && (
            <Button size="sm" variant="outline" onClick={finishMatching}>
              Finish matching
            </Button>
          )}
          <GroupSwitcher
            groups={groups}
            value={scope}
            onValueChange={setScope}
          />
          <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
            <PanelToggle
              pressed={transcriptVisible}
              onPressedChange={setTranscriptVisible}
            >
              <ScrollTextIcon data-icon="inline-start" />
              Transcript
            </PanelToggle>
            <SessionActions
              onAddActivity={() => setSheet("activity")}
              onOpenMaterials={() => setSheet("materials")}
              onOpenLanguageSettings={() => setSheet("language")}
              studentsOnly={studentsOnly}
              onStudentsOnlyChange={setStudentsOnly}
              onInviteStudents={() => setSheet("invite")}
              onEndSession={() => {}}
              groupName={activeGroup?.name}
              onRemoveGroup={removeActiveGroup}
            />
          </div>
        </>
      }
    >
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-(--shell-gap) p-(--shell-gap)",
          transcriptVisible && "lg:grid lg:grid-cols-2"
        )}
      >
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as typeof tab)}
          className={cn(
            "h-(--shell-panel-h) min-h-0 lg:h-full",
            !transcriptVisible && "h-auto flex-1"
          )}
        >
          <TabsList className="w-full">
            {!goals.checksOff && <TabsTrigger value="goals">Goals</TabsTrigger>}
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="qa">Q&amp;A</TabsTrigger>
          </TabsList>
          <TabsContent value="goals" className="min-h-0">
            <GoalsPanel
              className="h-full"
              scopeLabel={scopeLabel}
              students={scope === "group-1" ? LIVE_INSIGHTS : []}
              provisional
              checkedAt={scope === "group-1" ? "3:49 PM" : undefined}
              newLines={scope === "group-1" ? 2 : undefined}
              loading={check.loading}
              progress={check.progress}
              missingSamples={scope === "group-2" ? ["Diego"] : undefined}
              onEvidenceClick={showEvidence}
              {...goals.panel}
            />
            {goals.dialog}
          </TabsContent>
          <TabsContent value="summary" className="min-h-0">
            <SummaryCard
              className="h-full"
              scopeLabel={scopeLabel}
              summary={summary.summary ?? SUMMARIES[scope]}
              studentNames={studentNames}
              loading={summary.loading}
              streaming={summary.streaming}
              range="since-checkin"
              since="3:50 PM"
              versions={versions}
              onSummarizeSinceCheckIn={summary.summarize}
              lastCheckIn="3:50 PM"
            />
          </TabsContent>
          <TabsContent value="qa" className="min-h-0">
            <SessionChatCard
              className="h-full"
              scopeLabel={scopeLabel}
              {...chatFor(scope)}
              studentNames={studentNames}
              thinkingLabel={
                scope === ALL_GROUPS
                  ? "Reading every group's transcript"
                  : `Reading ${scopeLabel}'s transcript`
              }
              onSourceClick={showSource}
              materials={sessionMaterials.counts}
              onMaterialsClick={() => setSheet("materials")}
              curriculum={curriculum}
              onCurriculumChange={setCurriculum}
              suggestions={STARTER_QUESTIONS}
            />
          </TabsContent>
        </Tabs>
        {transcriptVisible && (
          <TranscriptCard
            className="h-(--shell-panel-h) lg:h-full"
            groups={groups}
            scope={scope}
            status={activeGroup?.status ?? "recording"}
            translationLanguage="English"
            translationLanguageCode="EN"
            highlightedEntryId={highlightedEntryId}
            onHighlightedEntryIdChange={(entryId) =>
              setHighlight({ scope, entryId })
            }
            onCheckIn={checkIn}
            checkingIn={checkingIn}
            studentsOnly={studentsOnly}
            onClose={() => setTranscriptVisible(false)}
          />
        )}
      </div>

      <ActivityPickerSheet
        open={sheet === "activity"}
        onOpenChange={(open) => setSheet(open ? "activity" : null)}
        activities={ACTIVITIES}
        value={activity}
        onValueChange={setActivity}
      />
      <UploadMaterialsSheet
        open={sheet === "materials"}
        onOpenChange={(open) => setSheet(open ? "materials" : null)}
        klass="Grade 4 Science"
        {...sessionMaterials.sheetProps}
      />
      <LanguageSettingsSheet
        defaultValue={CLASS_LANGUAGES}
        open={sheet === "language"}
        onOpenChange={(open) => setSheet(open ? "language" : null)}
      />
      <InviteStudentsSheet
        open={sheet === "invite"}
        onOpenChange={(open) => setSheet(open ? "invite" : null)}
        joinUrl={JOIN_URL}
        onGenerateNewLink={() => {}}
        voiceSamplesEnabled={voiceSamples}
        onVoiceSamplesEnabledChange={setVoiceSamples}
        voiceSamplesRecorded={4}
        voiceSamplesTotal={6}
      />
    </AppShell>
  )
}

function WaitingForGroupsPage() {
  const [inviteOpen, setInviteOpen] = React.useState(false)

  return (
    <AppShell
      sidebar={SLAI_SIDEBAR}
      title={
        <PageBreadcrumb
          items={[{ label: "Grade 4 Science" }, { label: "Period 3 — Aug 21" }]}
        />
      }
      toolbar={
        <div className="ml-auto">
          <SessionActions
            onInviteStudents={() => setInviteOpen(true)}
            onEndSession={() => {}}
          />
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 items-center justify-center p-(--shell-gap)">
        <GroupsEmptyState onShowInvite={() => setInviteOpen(true)} />
      </div>
      <InviteStudentsSheet
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        joinUrl={JOIN_URL}
      />
    </AppShell>
  )
}

function NewSessionPage({
  defaultAssessment,
  defaultStandardCodes,
}: Pick<
  React.ComponentProps<typeof NewSessionWithMaterials>,
  "defaultAssessment" | "defaultStandardCodes"
>) {
  return (
    <AppShell
      sidebar={<PageSidebar activeNav="live" />}
      title={
        <PageBreadcrumb
          items={[{ label: "Live session" }, { label: "New session" }]}
        />
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-(--shell-gap)">
        <NewSessionWithMaterials
          classes={CLASSES.map((c) => c.name)}
          defaultClass={CLASS_NAME}
          defaultObjective={OBJECTIVE}
          defaultStandardCodes={defaultStandardCodes}
          defaultAssessment={defaultAssessment}
          className="w-full"
        />
      </div>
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
  title: "SLAI/Pages/Live",
  parameters: { layout: "fullscreen", a11y: A11Y },
}

export default meta
type Story = StoryObj

/** The transcript has Group 1's teacher and classroom aide (Session ›
 * Students-only transcript hides their lines) and a newest line still waiting for voice
 * matching. Goals, Summary and Q&A on the left, the transcript on the right. The left
 * panel opens on Goals: each student's progress so far on every session goal
 * (the objective, the standard, WIDA), plus cultural connections and academic
 * language (provisional until the recording is uploaded). Group 2 shows the
 * not-checked-yet state, with a student who has no voice sample. */
export const ActiveSession: Story = { render: () => <ActiveSessionPage /> }

/** Session › Students-only transcript hides the teacher's and classroom
 * aide's lines. The transcript's header says so while it's on. */
export const StudentsOnly: Story = {
  render: () => <ActiveSessionPage />,
  play: async ({ canvas, userEvent }) => {
    const log = within(canvas.getByRole("log", { name: "Transcript" }))
    await expect(log.getByText(TEACHER_LINE.original)).toBeInTheDocument()
    await expect(log.getByText(AIDE_LINE.original)).toBeInTheDocument()
    await expect(canvas.queryByText("Students only")).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Session" }))
    const item = await screen.findByRole("menuitemcheckbox", {
      name: "Students-only transcript",
    })
    await expect(item).not.toBeChecked()
    await userEvent.click(item)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(canvas.getByText("Students only")).toBeVisible()
    await expect(log.queryByText(TEACHER_LINE.original)).toBeNull()
    await expect(log.queryByText(AIDE_LINE.original)).toBeNull()
    await expect(log.getByText("First run took two seconds.")).toBeVisible()
  },
}

/** The newest line waits as muted text under "Identifying speakers…" until
 * voice matching finishes. "Finish matching" (only in this story) does that:
 * the line joins the transcript split between the two students who spoke. */
export const IdentifyingSpeakers: Story = {
  render: () => <ActiveSessionPage matchable />,
  play: async ({ canvas }) => {
    const log = within(canvas.getByRole("log", { name: "Transcript" }))
    await expect(log.getByText("Identifying speakers…")).toBeVisible()
    await expect(log.getByText(WAITING_LINE.original)).toBeVisible()
  },
}

/** The same line once matching has finished. */
export const SpeakersIdentified: Story = {
  render: () => <ActiveSessionPage matchable />,
  play: async ({ canvas, userEvent }) => {
    const log = within(canvas.getByRole("log", { name: "Transcript" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish matching" })
    )
    await expect(log.queryByText("Identifying speakers…")).toBeNull()
    for (const line of MATCHED_LINES) {
      await expect(log.getByText(line.original)).toBeVisible()
    }
  },
}

/** A quote behind a student's result is listed like Q&A's sources, with its
 * translation; clicking it shows that line in the transcript, opening it
 * first if it's closed. */
export const ShowEvidenceInTranscript: Story = {
  render: () => <ActiveSessionPage />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Close transcript" })
    )
    await userEvent.click(
      canvas.getAllByRole("button", {
        name: /^Show in transcript: “Fifteen degree/,
      })[0]
    )
    await expect(canvas.getByRole("log", { name: "Transcript" })).toBeVisible()
    // Goals stays open beside it
    await expect(canvas.getByRole("tab", { name: "Goals" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-highlighted="true"]')
      ).toHaveTextContent("Fifteen degree, two second.")
    )
    // Only the lines scroll to it: the card, with its header, stays put
    const card = canvasElement.querySelector('[data-slot="transcript-card"]')!
    const lines = card.querySelector('[data-slot="scroll-area-viewport"]')!
    const row = card.querySelector('[data-highlighted="true"]')!
    await waitFor(() => {
      const box = lines.getBoundingClientRect()
      expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(box.top)
      expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.bottom)
    })
    await expect(card.scrollTop).toBe(0)
    await expect(card.scrollHeight).toBe(card.clientHeight)
  },
}
/** A session started with every goal off: there's no Goals tab, so
 * the left panel opens on Summary. */
export const NoGoals: Story = {
  render: () => <ActiveSessionPage initialGoals={NO_GOALS} />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("tab", { name: "Goals" })).toBeNull()
    await expect(canvas.getByRole("tab", { name: "Summary" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
  },
}
/** Asking a question: the shimmer while SLAI reads the transcript, then
 * the answer streams in with numbered citations; once it's done come Copy,
 * Ask again and follow-up questions. A citation's "Show in
 * transcript" jumps to that line. */
export const AskAQuestion: Story = {
  render: () => <ActiveSessionPage defaultTab="qa" />,
  play: async ({ canvas, userEvent }) => {
    const qa = within(canvas.getByRole("log", { name: "Conversation" }))
    await userEvent.click(
      qa.getByRole("button", {
        name: "Are they reading the protractor correctly?",
      })
    )
    await expect(
      await qa.findByText("Reading Group 1's transcript…")
    ).toBeInTheDocument()
    await waitFor(
      () => expect(qa.getAllByRole("button", { name: "Copy" })).toHaveLength(2),
      { timeout: 5000 }
    )
    await expect(
      qa.getAllByRole("button", { name: /^Source 1:/ })
    ).toHaveLength(2)
  },
}

/** Checking the students again: the steps tick off as the check runs, then
 * the results return. */
export const CheckingGoals: Story = {
  render: () => <ActiveSessionPage />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Check again" }))
    const steps = await canvas.findByRole("list", { name: "Check progress" })
    await expect(steps).toHaveTextContent("Reading the transcript")
    await waitFor(
      () =>
        expect(
          canvas.queryByRole("list", { name: "Check progress" })
        ).toBeNull(),
      { timeout: 5000 }
    )
  },
}

/** The teacher records their own voiceprint from the account menu, so their
 * turns (Ms. Lee's) are known; the transcript's "Students only" switch
 * hides them. */
export const TeacherVoiceprint: Story = {
  render: () => <ActiveSessionPage />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account menu" }))
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Record your voiceprint" })
    )
    await expect(
      await screen.findByRole("heading", { name: "Record your voiceprint" })
    ).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

/** The transcript is open on the right at first. Its close button, or the
 * toolbar's "Transcript", hides it, and the left panel fills the page. */
export const CloseTranscript: Story = {
  render: () => <ActiveSessionPage />,
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: "Transcript" })
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Close transcript" })
    )
    await expect(canvas.queryByRole("log", { name: "Transcript" })).toBeNull()
    await expect(toggle).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(toggle)
    await expect(canvas.getByRole("log", { name: "Transcript" })).toBeVisible()
  },
}
/** The Summary tab, between Goals and Q&A. */
export const Summary: Story = {
  render: () => <ActiveSessionPage defaultTab="summary" />,
  play: async ({ canvas }) => {
    // Only "Summarize since…": the whole session is for Session review
    await expect(
      canvas.getByRole("button", { name: "Summarize since 3:50 PM" })
    ).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Summarize" })).toBeNull()
  },
}
export const WaitingForGroups: Story = {
  render: () => <WaitingForGroupsPage />,
}
/** Filled in for a grade 4 English-Spanish class: its objective, a grade 4
 * standard, WIDA (automatic for every student) and both languages. */
/** Starting a session. Every goal (the objective, CCSS standards, NGSS
 * standards, WIDA levels) is listed with its own switch, off by default, and
 * only the goals switched on are checked in the live session. */
export const NewSession: Story = {
  render: () => <NewSessionPage defaultStandardCodes={[GOAL.code]} />,
}
/** Every goal switched on: the objective, two CCSS
 * standards, an NGSS performance expectation (grade 9 in the picker) and
 * WIDA levels. Each framework's picker takes any number of standards. */
export const NewSessionGoalsOn: Story = {
  render: () => (
    <NewSessionPage
      defaultStandardCodes={[...MULTI_GOALS.map((g) => g.code), "HS-LS1-5"]}
      defaultAssessment={{
        enabled: true,
        objective: true,
        frameworks: ["ccss-math", "ngss"],
        wida: true,
      }}
    />
  ),
}
