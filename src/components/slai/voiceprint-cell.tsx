"use client"

import * as React from "react"
import { MicIcon, PlayIcon, RotateCcwIcon } from "lucide-react"

import { formatElapsed } from "@/lib/format"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { AudioPlayerCard } from "@/components/slai/audio-player-card"
import type { RosterVoiceprint } from "@/components/slai/lib/roster"

/** Someone with a voiceprint: a roster student or a classroom aide. */
interface VoiceprintPerson {
  name: string
  voiceprint?: RosterVoiceprint
}

/** Listen to a voiceprint: the audio URL is fetched when the popover opens. */
function VoiceprintPlayer<T extends VoiceprintPerson>({
  person,
  getAudioUrl,
}: {
  person: T
  getAudioUrl: (person: T) => Promise<string>
}) {
  const [src, setSrc] = React.useState<string>()
  const [error, setError] = React.useState<string>()
  const duration = person.voiceprint?.durationSeconds

  const load = (open: boolean) => {
    // Signed URLs are short-lived, so each opening asks for a fresh one.
    setSrc(undefined)
    setError(undefined)
    if (!open) return
    getAudioUrl(person).then(setSrc, () =>
      setError("Couldn't load the voiceprint.")
    )
  }

  return (
    <Popover onOpenChange={load}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          aria-label={`Play ${person.name}'s voiceprint`}
        >
          <PlayIcon data-icon="inline-start" />
          <span className="tabular-nums">
            {duration !== undefined ? formatElapsed(duration) : "Play"}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-2">
        <AudioPlayerCard
          compact
          title={`${person.name}'s voiceprint`}
          src={src}
          durationSeconds={duration}
          loading={!src && !error}
          error={error}
        />
      </PopoverContent>
    </Popover>
  )
}

/** The Voiceprint cell: add one, wait for it, listen to it, or try again. */
function VoiceprintCell<T extends VoiceprintPerson>({
  person,
  onAdd,
  getAudioUrl,
}: {
  person: T
  onAdd: (person: T) => void
  getAudioUrl?: (person: T) => Promise<string>
}) {
  const voiceprint = person.voiceprint
  if (voiceprint?.status === "processing") {
    return (
      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Spinner />
        Processing…
      </span>
    )
  }
  if (voiceprint?.status === "ready") {
    return (
      <span className="flex flex-wrap items-center gap-2">
        {getAudioUrl ? (
          <VoiceprintPlayer person={person} getAudioUrl={getAudioUrl} />
        ) : (
          <Badge variant="secondary">Added</Badge>
        )}
        {voiceprint.recordedBy === "student" && (
          <Badge variant="outline">Recorded by student</Badge>
        )}
      </span>
    )
  }
  if (voiceprint?.status === "failed") {
    return (
      <span className="flex items-center gap-2">
        <Button
          variant="outline"
          size="xs"
          aria-label={`Record ${person.name}'s voiceprint again`}
          onClick={() => onAdd(person)}
        >
          <RotateCcwIcon data-icon="inline-start" />
          Try again
        </Button>
        {voiceprint.error && (
          <span className="text-sm text-destructive">{voiceprint.error}</span>
        )}
      </span>
    )
  }
  return (
    <Button
      variant="outline"
      size="xs"
      aria-label={`Add ${person.name}'s voiceprint`}
      onClick={() => onAdd(person)}
    >
      <MicIcon data-icon="inline-start" />
      Add
    </Button>
  )
}

export { VoiceprintCell }
