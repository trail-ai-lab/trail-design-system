import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { RefreshCwIcon } from "lucide-react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { InsightCallout } from "@/components/slai/insight-callout"

import { ALL_GROUPS } from "@/components/slai/group-switcher"
import {
  TranscriptCard,
  type TranscriptGroup,
} from "@/components/slai/transcript-card"

const GROUPS: TranscriptGroup[] = [
  {
    id: "group-1",
    name: "Group 1",
    memberCount: 5,
    active: true,
    startedAt: "3:38 PM",
    students: ["Aarav", "Mia", "Jordan"],
    entries: [
      {
        id: "1",
        timestamp: "3:39 PM",
        language: "English",
        original: "Hello, hello. Okay, we're recording now.",
      },
      {
        id: "2",
        timestamp: "3:40 PM",
        language: "English",
        original: "Gravity pulls the ball down the ramp, so it speeds up.",
      },
      {
        id: "3",
        timestamp: "3:41 PM",
        language: "Marathi",
        original: "उताराचा कोन वाढवला तर चेंडू वेगाने जाईल.",
        translation:
          "If we increase the angle of the ramp, the ball will go faster.",
      },
      {
        id: "4",
        timestamp: "3:43 PM",
        language: "English",
        original:
          "Let's test it with three different angles and time each run.",
      },
    ],
  },
  {
    id: "group-2",
    name: "Group 2",
    memberCount: 2,
    active: true,
    startedAt: "3:41 PM",
    students: ["Sam", "Priya"],
    entries: [
      {
        id: "1",
        timestamp: "3:42 PM",
        language: "English",
        original: "Should we start with the steepest ramp or the flattest?",
      },
      {
        id: "2",
        timestamp: "3:45 PM",
        language: "English",
        original: "Flattest first, so we have a baseline to compare against.",
      },
    ],
  },
]

// a11y: scrollable-region-focusable disabled. Upstream: Radix ScrollArea's viewport isn't keyboard-focusable.
const A11Y = {
  config: {
    rules: [{ id: "scrollable-region-focusable", enabled: false }],
  },
}

const meta: Meta<typeof TranscriptCard> = {
  title: "SLAI/TranscriptCard",
  component: TranscriptCard,
  tags: ["autodocs"],
  parameters: { layout: "padded", a11y: A11Y },
  decorators: [
    // Full-height component: needs a sized parent or h-full collapses.
    (Story) => (
      <div className="h-[480px] w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof TranscriptCard>

export const SingleGroup: Story = {
  args: {
    groups: GROUPS,
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    className: "h-full",
  },
}

const CODES: Record<string, string> = { English: "EN", Marathi: "MR" }

/** As in Live: each line starts with its language's code, and its translation
 * with the language it's in. A line in two languages shows both. */
export const LanguageCodes: Story = {
  args: {
    groups: GROUPS.map((group) => ({
      ...group,
      entries: [
        ...group.entries.map((entry) => ({
          ...entry,
          languageCode: CODES[entry.language ?? ""],
        })),
        {
          id: "mixed",
          timestamp: "3:46 PM",
          language: "Marathi, English",
          languageCode: "MR/EN",
          original: "चेंडू fast जातो.",
          translation: "The ball goes fast.",
        },
      ],
    })),
    scope: "group-1",
    translationLanguage: "English",
    translationLanguageCode: "EN",
    className: "h-full",
  },
  play: async ({ canvasElement }) => {
    const row = within(canvasElement)
      .getByText(/चेंडू वेगाने/)
      .closest('[data-slot="transcript-utterance-row"]')!
    const codes = row.querySelectorAll(
      '[data-slot="transcript-language-code"] [aria-hidden]'
    )
    await expect([...codes].map((code) => code.textContent)).toEqual([
      "MR",
      "EN",
    ])
    // The code replaces the name beside the time, and names itself to
    // screen readers
    await expect(within(row as HTMLElement).queryByText("Marathi")).toBeNull()
    await expect(within(row as HTMLElement).getByText("Marathi:")).toHaveClass(
      "sr-only"
    )
  },
}

export const AllGroups: Story = {
  args: {
    groups: GROUPS,
    scope: ALL_GROUPS,
    status: "recording",
    translationLanguage: "English",
    className: "h-full",
  },
}

// The same groups with each line's speaker matched by voice (from the
// group's own students); one line in each group stays unnamed.
const WITH_SPEAKERS: TranscriptGroup[] = GROUPS.map((group, g) => ({
  ...group,
  entries: group.entries.map((entry, i) => {
    if (i === 1) return entry
    if (g === 0 && i === 0) {
      return {
        ...entry,
        speaker: { name: "Ms. Lee", role: "teacher" as const },
      }
    }
    const names = group.students ?? []
    return names.length
      ? { ...entry, speaker: { name: names[i % names.length] } }
      : entry
  }),
}))

/** Live lines named by voice matching: the name leads the row (the
 * teacher is tagged), an unmatched line shows none. A "Students only" switch hides
 * the teacher's lines. */
export const WithSpeakers: Story = {
  args: {
    groups: WITH_SPEAKERS,
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    className: "h-full",
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Ms. Lee")).toBeVisible()
    // "Students only" is off at first
    const studentsOnly = canvas.getByRole("switch", { name: "Students only" })
    await expect(studentsOnly).not.toBeChecked()
    await userEvent.click(studentsOnly)
    await expect(canvas.queryByText("Ms. Lee")).toBeNull()
  },
}

/** A classroom aide's lines have their name and a "Classroom Aide" badge, like
 * the teacher's; "Students only" hides them along with the teacher's. */
export const WithClassroomAide: Story = {
  args: {
    ...WithSpeakers.args,
    groups: [
      {
        ...GROUPS[0],
        entries: [
          {
            id: "a1",
            at: 1,
            speaker: { name: "Pat Morgan", role: "aide" },
            original: "What happens if the ramp is steeper?",
          },
          {
            id: "a2",
            at: 2,
            speaker: { name: "Mia" },
            original: "The ball goes faster.",
          },
        ],
      },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const line = "What happens if the ramp is steeper?"
    await expect(canvas.getByText(line)).toBeVisible()
    await expect(canvas.getByText("Pat Morgan")).toBeVisible()
    await expect(canvas.getByText("Classroom Aide")).toBeVisible()
    await userEvent.click(canvas.getByRole("switch", { name: "Students only" }))
    await expect(canvas.queryByText(line)).toBeNull()
    await expect(canvas.getByText("The ball goes faster.")).toBeVisible()
  },
}

/** The deprecated `showTeacher` props still work: off is "Students only". */
export const LegacyShowTeacher: Story = {
  args: { ...WithSpeakers.args, defaultShowTeacher: false },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("switch", { name: "Students only" })
    ).toBeChecked()
    await expect(canvas.queryByText("Ms. Lee")).toBeNull()
  },
}

/** All groups: each named line keeps its group badge. */
export const WithSpeakersAllGroups: Story = {
  args: { ...WithSpeakers.args, scope: ALL_GROUPS },
}

export const NoTranslations: Story = {
  args: {
    groups: [GROUPS[1]],
    scope: "group-2",
    status: "recording",
    className: "h-full",
  },
}

export const EmptyGroup: Story = {
  args: {
    groups: [{ ...GROUPS[0], entries: [] }],
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    className: "h-full",
  },
}

/** `recordedSeconds` on the group in scope shows its recording time after the status badge. */
export const RecordingTime: Story = {
  args: {
    groups: GROUPS.map((group, index) => ({
      ...group,
      recordedSeconds: index === 0 ? 1324 : 761,
    })),
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    className: "h-full",
  },
}

export const Paused: Story = {
  args: {
    groups: GROUPS,
    scope: "group-1",
    status: "paused",
    translationLanguage: "English",
    className: "h-full",
  },
}

/**
 * After the session: the speaker-unknown transcript with a static title, no
 * status badge (`status={null}`), and a "Translation" toggle, on by default.
 */
export const SessionReview: Story = {
  args: {
    title: "Transcript",
    groups: GROUPS,
    scope: "group-1",
    status: null,
    translationToggle: true,
    autoScroll: false,
    translationLanguage: "English",
    className: "h-full",
  },
}

/** The "Translation" toggle off: only the original lines. */
export const SessionReviewTranslationsHidden: Story = {
  args: { ...SessionReview.args, defaultShowTranslations: false },
}

/** `highlightedEntryId` emphasizes the row a chat answer or search result cites. */
export const HighlightedEntry: Story = {
  args: {
    groups: GROUPS,
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    highlightedEntryId: GROUPS[0].entries[1]?.id,
    className: "h-full",
  },
}

/**
 * `highlightedEntryIds` emphasizes several rows at once, e.g. an answer that
 * cites an idea two students built across turns; the first is scrolled into
 * view.
 */
export const HighlightedEntries: Story = {
  args: {
    groups: GROUPS,
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    highlightedEntryIds: GROUPS[0].entries.slice(1, 3).map((entry) => entry.id),
    className: "h-full",
  },
}

/** Exact times (`at`) on each line, as an app has them. */
const at = (time: string) => `2026-08-21T${time}`

/**
 * Two groups speaking within the same minute: with `at`, lines interleave in
 * the order they were said (by minute alone they'd come out grouped).
 */
const SAME_MINUTE: TranscriptGroup[] = [
  {
    id: "group-1",
    name: "Group 1",
    memberCount: 3,
    entries: [
      {
        id: "a",
        timestamp: "3:42 PM",
        at: at("15:42:05"),
        language: "English",
        original: "Okay, ramp one is ready.",
      },
      {
        id: "b",
        timestamp: "3:42 PM",
        at: at("15:42:40"),
        language: "English",
        original: "Time it from when I let go.",
      },
    ],
  },
  {
    id: "group-2",
    name: "Group 2",
    memberCount: 2,
    noisyAudio: true,
    entries: [
      {
        id: "a",
        timestamp: "3:42 PM",
        at: at("15:42:20"),
        language: "English",
        original: "Which ramp is steeper?",
      },
      {
        id: "b",
        timestamp: "3:43 PM",
        at: at("15:43:10"),
        language: "English",
        original: "The blue one, by a lot.",
      },
    ],
  },
]

export const SameMinuteOrdering: Story = {
  args: {
    groups: SAME_MINUTE,
    scope: ALL_GROUPS,
    className: "h-full",
  },
}

/** "Check in" marks how far the teacher has read; a divider marks each check-in. */
export const WithCheckIn: Story = {
  args: {
    groups: SAME_MINUTE.map((group) => ({ ...group, noisyAudio: false })),
    scope: ALL_GROUPS,
    onCheckIn: () => {},
    checkIns: [
      { at: at("15:42:30"), label: "3:42 PM" },
      { at: at("15:42:10"), label: "3:42 PM · Group 1" },
    ],
    className: "h-full",
  },
}

export const CheckingIn: Story = {
  args: {
    groups: SAME_MINUTE.map((group) => ({ ...group, noisyAudio: false })),
    scope: "group-1",
    onCheckIn: () => {},
    checkingIn: true,
    className: "h-full",
  },
}

/** Nothing new was said since the last check-in. */
export const CheckInDisabled: Story = {
  args: {
    groups: SAME_MINUTE.map((group) => ({ ...group, noisyAudio: false })),
    scope: "group-1",
    onCheckIn: () => {},
    checkInDisabled: true,
    checkIns: [{ at: at("15:59:00"), label: "3:59 PM" }],
    className: "h-full",
  },
}

/** A group's audio was flagged: a warning above the lines. */
export const NoisyAudio: Story = {
  args: { groups: SAME_MINUTE, scope: "group-2", className: "h-full" },
}

/** All groups: one warning naming every noisy group. */
export const NoisyAudioAllGroups: Story = {
  args: {
    groups: SAME_MINUTE.map((group) => ({ ...group, noisyAudio: true })),
    scope: ALL_GROUPS,
    className: "h-full",
  },
}

/** Words still being recognized show muted after the last line. */
export const InProgressLine: Story = {
  args: {
    groups: [GROUPS[1]],
    scope: "group-2",
    interimText: "and then we can compare the times for",
    className: "h-full",
  },
}

/** Lines voice matching hasn't finished with stay below the transcript as
 * muted text. They join it once, already split and named, so what the teacher
 * is reading doesn't change. */
export const IdentifyingSpeakers: Story = {
  render: function Render(args) {
    const [done, setDone] = React.useState(false)
    const before = { id: "a", at: 1, timestamp: "3:44 PM", language: "English" }
    const entries: TranscriptGroup["entries"] = [
      {
        ...before,
        speaker: { name: "Mia" },
        original: "Let's try the steep ramp first.",
      },
      ...(done
        ? [
            {
              ...before,
              id: "b",
              at: 2,
              speaker: { name: "Jordan" },
              original: "I'll hold the ball.",
            },
            {
              ...before,
              id: "b2",
              at: 3,
              speaker: { name: "Aarav" },
              original: "Okay, I have the timer.",
            },
          ]
        : [
            {
              ...before,
              id: "b",
              at: 2,
              matching: true,
              original: "I'll hold the ball. Okay, I have the timer.",
            },
          ]),
    ]
    return (
      <div className="flex h-full flex-col gap-2">
        <Button
          variant="outline"
          className="self-start"
          onClick={() => setDone(true)}
        >
          Finish matching
        </Button>
        <TranscriptCard
          {...args}
          className="min-h-0 flex-1"
          groups={[{ ...GROUPS[0], entries }]}
        />
      </div>
    )
  },
  args: { scope: "group-1", interimText: "ready, set" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const lines = () =>
      canvasElement.querySelectorAll('[data-slot="transcript-utterance-row"]')
    await expect(canvas.getByText("Identifying speakers…")).toBeVisible()
    await expect(
      canvas.getByText("I'll hold the ball. Okay, I have the timer.")
    ).toBeVisible()
    await expect(lines()).toHaveLength(1)
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish matching" })
    )
    await expect(canvas.queryByText("Identifying speakers…")).toBeNull()
    await expect(lines()).toHaveLength(3)
  },
}

/** Matching in the combined view: each waiting line says its group, and a
 * highlighted one shows as a finished line so it can be pointed at. */
export const IdentifyingSpeakersAllGroups: Story = {
  args: {
    scope: ALL_GROUPS,
    groups: [
      {
        ...GROUPS[0],
        entries: [
          { id: "m1", at: 1, matching: true, original: "It rolled further." },
          { id: "m2", at: 3, matching: true, original: "Measure it again." },
        ],
      },
      {
        ...GROUPS[1],
        entries: [{ id: "m3", at: 2, original: "Ours stopped early." }],
      },
    ],
    highlightedEntryIds: ["m1"],
    className: "h-full",
  },
  play: async ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll(
      '[data-slot="transcript-utterance-row"]'
    )
    await expect([...rows].map((row) => row.textContent)).toEqual([
      expect.stringContaining("It rolled further."),
      expect.stringContaining("Ours stopped early."),
    ])
    await expect(
      within(canvasElement).getByText("Group 1: Measure it again.")
    ).toBeVisible()
  },
}

/** The consumer keeps only the latest lines (here 12): each new line drops
 * the oldest, so the count never changes. The card still follows the newest
 * line. */
export const FollowsLatestLinesWindow: Story = {
  render: function Render(args) {
    const WINDOW = 12
    const [next, setNext] = React.useState(WINDOW)
    const entries = Array.from({ length: WINDOW }, (_, i) => {
      const n = next - WINDOW + i + 1
      return {
        id: `line-${n}`,
        at: n,
        language: "English",
        original: `Line ${n}: we measured the water temperature again.`,
      }
    })
    return (
      <div className="flex h-full flex-col gap-2">
        <Button
          variant="outline"
          className="self-start"
          onClick={() => setNext((n) => n + 1)}
        >
          Add a line
        </Button>
        <TranscriptCard
          {...args}
          className="min-h-0 flex-1"
          groups={[{ ...GROUPS[0], entries }]}
          scope="group-1"
        />
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Add a line" })
    for (let i = 0; i < 3; i++) await userEvent.click(button)
    await canvas.findByText(/^Line 15:/)
    const viewport = canvasElement.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]'
    )!
    await waitFor(() =>
      expect(
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
      ).toBeLessThanOrEqual(1)
    )
  },
}

/** Scrolling up pauses following: new lines don't pull the reader back
 * down, and "Back to latest" returns them to the newest line. */
export const PausesWhileReadingEarlierLines: Story = {
  render: FollowsLatestLinesWindow.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const viewport = canvasElement.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]'
    )!
    const fromBottom = () =>
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
    await waitFor(() => expect(fromBottom()).toBeLessThanOrEqual(1))
    expect(canvas.queryByRole("button", { name: "Back to latest" })).toBeNull()

    // Scroll up a little, as a teacher starting to read back would.
    viewport.scrollTop -= 40
    const backToLatest = await canvas.findByRole("button", {
      name: "Back to latest",
    })
    // The line being read; the window drops the oldest line as one arrives,
    // so compare where it sits on screen rather than scrollTop.
    const reading = canvas.getByText(/^Line 10:/)
    const readingAt = reading.getBoundingClientRect().top

    await userEvent.click(canvas.getByRole("button", { name: "Add a line" }))
    await canvas.findByText(/^Line 13:/)
    expect(
      Math.abs(reading.getBoundingClientRect().top - readingAt)
    ).toBeLessThanOrEqual(1)
    expect(fromBottom()).toBeGreaterThan(1)

    await userEvent.click(backToLatest)
    await waitFor(() => expect(fromBottom()).toBeLessThanOrEqual(1))
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: "Back to latest" })
      ).toBeNull()
    )

    // Back at the bottom, new lines are followed again.
    await userEvent.click(canvas.getByRole("button", { name: "Add a line" }))
    await canvas.findByText(/^Line 14:/)
    await waitFor(() => expect(fromBottom()).toBeLessThanOrEqual(1))
  },
}

/** Live transcription is off for the session. */
export const TranscriptionOff: Story = {
  args: {
    groups: GROUPS,
    scope: ALL_GROUPS,
    transcriptionEnabled: false,
    onOpenLanguageSettings: () => {},
    className: "h-full",
  },
}

/** One live stream with no known students (e.g. a teacher's quick recording): no member line. */
export const SingleStream: Story = {
  args: {
    groups: [
      {
        id: "recording",
        name: "This recording",
        memberCount: 0,
        entries: GROUPS[0].entries,
      },
    ],
    scope: "recording",
    translationLanguage: "English",
    interimText: "so the steeper ramp",
    className: "h-full",
  },
}

/** `action` adds a header button beside the scope badge, e.g. Retranscribe. */
export const WithAction: Story = {
  args: {
    title: "Transcript",
    groups: GROUPS,
    scope: "group-1",
    autoScroll: false,
    action: (
      <Button variant="outline" size="sm">
        <RefreshCwIcon data-icon="inline-start" />
        Retranscribe…
      </Button>
    ),
    className: "h-full",
  },
}

/** `notice` puts a callout above the lines, e.g. when the transcript is a
 * last-resort English pass and may not match the languages spoken. */
export const WithNotice: Story = {
  args: {
    title: "Transcript",
    groups: GROUPS,
    scope: "group-1",
    autoScroll: false,
    notice: (
      <InsightCallout variant="warning" title="Transcribed as English">
        The languages spoken weren&apos;t recognized, so this may not match what
        was said. Retranscribe with the languages spoken.
      </InsightCallout>
    ),
    className: "h-full",
  },
}

/** A narrow card (beside another panel): the title stays whole, and the
 * switches and buttons that don't fit beside it get their own row, while the
 * close button keeps the corner. */
export const NarrowHeader: Story = {
  args: {
    groups: WITH_SPEAKERS.map((group) => ({ ...group, recordedSeconds: 1324 })),
    scope: "group-1",
    status: "recording",
    translationLanguage: "English",
    onCheckIn: () => {},
    onClose: () => {},
    className: "h-full",
  },
  decorators: [
    (Story) => (
      <div className="h-full w-96">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const title = canvas.getByText("Live transcript")
    // On one line, with nothing past the card's edge
    await expect(title.getClientRects()).toHaveLength(1)
    const card = title.closest('[data-slot="transcript-card"]')!
    const actions = card.querySelector('[data-slot="card-action"]')!
    const edge = card.getBoundingClientRect().right
    await expect(actions.getBoundingClientRect().right).toBeLessThan(edge)
    await expect(title.getBoundingClientRect().height).toBeLessThanOrEqual(24)
    await expect(actions.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      title.getBoundingClientRect().bottom
    )
    const close = canvas.getByRole("button", { name: "Close transcript" })
    await expect(close.getBoundingClientRect().top).toBeLessThan(
      title.getBoundingClientRect().bottom
    )
  },
}

/** `onClose` adds a close button in the header's corner, for pages where the
 * transcript is a panel a toolbar `PanelToggle` opens again. */
export const Closable: Story = {
  args: {
    groups: GROUPS,
    scope: "group-1",
    onClose: fn(),
    className: "h-full",
  },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Close transcript" })
    )
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}
