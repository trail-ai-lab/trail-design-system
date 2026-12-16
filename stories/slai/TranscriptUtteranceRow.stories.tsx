import type { Meta, StoryObj } from "@storybook/react-vite"
import { AudioLinesIcon } from "lucide-react"

import { TranscriptUtteranceRow } from "@/components/slai/transcript-utterance-row"

const Leading = (
  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
    <AudioLinesIcon className="size-3.5 text-muted-foreground" />
  </div>
)

const meta: Meta<typeof TranscriptUtteranceRow> = {
  title: "SLAI/TranscriptUtteranceRow",
  component: TranscriptUtteranceRow,
  tags: ["autodocs"],
  args: {
    leading: Leading,
    entry: {
      timestamp: "3:42 PM",
      language: "Marathi",
      original: "आपण हे एकत्र सोडवूया.",
      translation: "Let's solve this together.",
    },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof TranscriptUtteranceRow>

export const Default: Story = {}

/** Each text starts with its language's code, as in the live transcript. */
export const LanguageCodes: Story = {
  args: {
    meta: <span className="font-medium text-foreground">Mei</span>,
    entry: {
      timestamp: "3:42 PM",
      language: "Spanish",
      languageCode: "ES",
      original: "El ángulo es más grande, entonces la pelota baja más rápido.",
      translation: "The angle is bigger, so the ball goes down faster.",
    },
    translationLanguage: "English",
    translationLanguageCode: "EN",
  },
}

export const WithMeta: Story = {
  args: {
    meta: <span className="font-medium text-foreground">Student 1</span>,
  },
}

export const NoTranslation: Story = {
  args: {
    entry: { timestamp: "3:43 PM", language: "English", original: "I agree." },
  },
}

export const IdenticalTranslationHidden: Story = {
  args: {
    entry: {
      language: "English",
      original: "Same text",
      translation: "Same text",
    },
  },
}

/** The line a chat answer or search result points to. */
export const Highlighted: Story = { args: { isHighlighted: true } }

/** `onPlayToggle` adds a play button; `isPlaying` shows it as pause. */
export const WithPlayback: Story = {
  args: { onPlayToggle: () => {} },
}

export const Playing: Story = {
  args: { onPlayToggle: () => {}, isPlaying: true },
}

/** Without a detected language the label and its separator are hidden. */
export const NoLanguage: Story = {
  args: { entry: { timestamp: "0:12", original: "Let's measure it again." } },
}
