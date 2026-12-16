import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { RecordedTranscriptCard } from "@/components/slai/recorded-transcript-card"

const SPEAKERS = [
  { id: "s1", name: "Aarav" },
  { id: "s2", name: "Mia" },
  { id: "s3", name: "Jordan" },
]

const ENTRIES = [
  {
    id: "1",
    speakerId: "s2",
    timestamp: "3:39 PM",
    language: "English",
    original: "Hello, hello. Okay, we're recording now.",
  },
  {
    id: "2",
    speakerId: "s3",
    timestamp: "3:40 PM",
    language: "English",
    original: "Gravity pulls the ball down the ramp, so it speeds up.",
  },
  {
    id: "3",
    speakerId: "s1",
    timestamp: "3:41 PM",
    language: "Marathi",
    original: "उताराचा कोन वाढवला तर चेंडू वेगाने जाईल.",
    translation:
      "If we increase the angle of the ramp, the ball will go faster.",
  },
  {
    id: "4",
    speakerId: "s2",
    timestamp: "3:43 PM",
    language: "English",
    original: "Let's test it with three different angles and time each run.",
  },
]

const meta: Meta<typeof RecordedTranscriptCard> = {
  title: "SLAI/RecordedTranscriptCard",
  component: RecordedTranscriptCard,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="h-[460px] w-full max-w-2xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof RecordedTranscriptCard>

// Teacher has already assigned names via "Manage speakers".
export const Named: Story = {
  args: {
    speakers: SPEAKERS,
    entries: ENTRIES,
    className: "h-full",
  },
}

// The teacher joined the group, and speaker identification tagged two speakers:
// their lines carry "Teacher" and "AI" badges. The "Students only" switch
// hides the teacher's lines.
export const WithTeacherAndAiTags: Story = {
  args: {
    speakers: [
      { id: "s1", name: "Aarav", aiTagged: true },
      { id: "s2", name: "Teacher", role: "teacher" },
      { id: "s3", name: "Jordan", aiTagged: true },
    ],
    entries: ENTRIES,
    className: "h-full",
  },
}

// A classroom aide's lines, found by voice; "Students only" hides them.
export const WithClassroomAide: Story = {
  args: {
    speakers: [
      { id: "s1", name: "Aarav" },
      { id: "s2", name: "Pat Morgan", role: "aide", aiTagged: true },
      { id: "s3", name: "Jordan" },
    ],
    entries: ENTRIES,
    className: "h-full",
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByText("Classroom Aide")[0]).toBeVisible()
    await userEvent.click(canvas.getByRole("switch", { name: "Students only" }))
    await expect(canvas.queryByText("Classroom Aide")).toBeNull()
    await expect(canvas.getAllByText("Jordan")[0]).toBeVisible()
  },
}

// Fresh diarization output — speakers are unnamed ("Speaker 1/2/3") until
// the teacher assigns names in the Manage speakers popover.
export const Unnamed: Story = {
  args: {
    speakers: SPEAKERS.map((speaker) => ({ id: speaker.id })),
    entries: ENTRIES,
    className: "h-full",
  },
}

/** `onPlayEntry` adds a per-utterance play button; `playingEntryId` marks the active one. */
export const WithSegmentPlayback: Story = {
  args: {
    speakers: SPEAKERS,
    entries: ENTRIES,
    className: "h-full",
    playingEntryId: ENTRIES[0]?.id,
    onPlayEntry: () => {},
  },
}

/**
 * `manageSpeakers={false}` when names come from elsewhere (e.g. speakers
 * assigned to students in a ContributionPanel): no rename controls, and the
 * card follows `speakers` as it changes.
 */
export const AssignedElsewhere: Story = {
  args: { speakers: SPEAKERS, entries: ENTRIES, manageSpeakers: false },
}

/**
 * `embedded`: a labelled subsection with no card chrome or scroller, for
 * inside DiarizationPanel (which scrolls). A line without a `language` hides it.
 */
export const Embedded: Story = {
  args: {
    speakers: SPEAKERS,
    entries: ENTRIES.map((entry, index) =>
      index === 0 ? { ...entry, language: undefined } : entry
    ),
    variant: "embedded",
  },
}

/** The Manage speakers popover, open (`defaultManageSpeakersOpen`; or
 * control it with `manageSpeakersOpen` / `onManageSpeakersOpenChange`). */
export const ManageSpeakersOpen: Story = {
  args: {
    speakers: SPEAKERS,
    entries: ENTRIES,
    className: "h-full",
    defaultManageSpeakersOpen: true,
  },
}

// The lines a chat answer cites, emphasized and scrolled into view.
export const HighlightedLines: Story = {
  args: {
    speakers: SPEAKERS,
    entries: ENTRIES,
    highlightedEntryIds: ["2", "4"],
    className: "h-full",
  },
}

/** With `languageCode` and `translationLanguageCode`, each text starts with its
 * language, like the live transcript; a turn in two languages has both. */
export const LanguageCodes: Story = {
  args: {
    speakers: SPEAKERS,
    entries: [
      ...ENTRIES.map((entry) => ({
        ...entry,
        languageCode: entry.language === "Marathi" ? "MR" : "EN",
      })),
      {
        id: "5",
        speakerId: "s1",
        timestamp: "3:44 PM",
        language: "Marathi, English",
        languageCode: "MR/EN",
        original: "मी वेळ मोजतो. Ready, go!",
        translation: "I'll time it. Ready, go!",
      },
    ],
    translationLanguage: "English",
    translationLanguageCode: "EN",
    className: "h-full",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("MR")).toBeVisible()
    await expect(canvas.getByText("MR/EN")).toBeInTheDocument()
  },
}
