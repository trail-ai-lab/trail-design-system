import * as React from "react"

import type { LanguageSettingsValue } from "@/components/slai/language-settings-form"
import {
  VoiceprintRecordDialog,
  type VoiceprintRecordStatus,
} from "@/components/slai/voiceprint-record-dialog"
import {
  SlaiSidebar,
  type SlaiNavId,
  type SidebarClass,
} from "@/components/slai/slai-sidebar"

/** The class every page story opens: a grade 4 English-Spanish classroom. */
export const CLASS_NAME = "Grade 4 Science"

/** The sample class's language settings: Spanish and English, in English. */
export const CLASS_LANGUAGES: LanguageSettingsValue = {
  transcription: true,
  mode: "specific",
  language1: "Spanish",
  language2: "English (US)",
  translation: true,
  translateTo: "English (US)",
  profanityFilter: false,
}

/** Shared sample data so every page story shows the same sidebar. */
export const CLASSES: SidebarClass[] = [
  {
    name: "Grade 4 Math",
    sessions: [{ name: "Period 1" }, { name: "Period 6" }],
  },
  {
    name: CLASS_NAME,
    sessions: [{ name: "Period 1" }, { name: "Period 3 — Aug 21" }],
  },
  { name: "Grade 4 Social Studies", sessions: [] },
]

/** Ready course materials per class, shown on each folder's "Course materials" row. */
const MATERIAL_COUNTS: Record<string, number> = {
  "Grade 4 Math": 2,
  [CLASS_NAME]: 3,
}

/** Roster size per class, shown on each folder's "Students" row. */
const ROSTER_COUNTS: Record<string, number> = {
  "Grade 4 Math": 18,
  [CLASS_NAME]: 6,
}

export const SOURCES = [
  "Inclined Plane Lab",
  "Plant Parts Discussion",
  "Fractions Review",
]

export const SIDEBAR_USER = {
  name: "Anurag Maravi",
  email: "amaravi@wisc.edu",
  initials: "AM",
}

/**
 * "Record your voiceprint" from the account menu: a pretend recording that
 * counts up, so the teacher variant can be clicked through on any page.
 */
function useTeacherVoiceprint() {
  const [open, setOpen] = React.useState(false)
  const [status, setStatus] = React.useState<VoiceprintRecordStatus>("idle")
  const [seconds, setSeconds] = React.useState(0)
  const [hasVoiceprint, setHasVoiceprint] = React.useState(false)
  React.useEffect(() => {
    if (status !== "recording") return
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [status])
  const reset = () => {
    setStatus("idle")
    setSeconds(0)
  }
  return {
    hasVoiceprint,
    openDialog: () => {
      reset()
      setOpen(true)
    },
    dialog: (
      <VoiceprintRecordDialog
        variant="teacher"
        name={SIDEBAR_USER.name}
        open={open}
        onOpenChange={setOpen}
        status={status}
        seconds={seconds}
        onStart={() => setStatus("recording")}
        onStop={() => setStatus("recorded")}
        onRetake={reset}
        onSave={() => {
          setStatus("saving")
          window.setTimeout(() => {
            setHasVoiceprint(true)
            setOpen(false)
          }, 600)
        }}
      />
    ),
  }
}

/**
 * The one sidebar every SLAI page story renders. Pass what's active; never
 * fork the data per page, or the stories drift apart.
 */
export function PageSidebar({
  activeNav,
  activeSession,
  activeMaterials,
  activeRoster,
  activeSource,
  liveSessionActive = false,
}: {
  activeNav?: SlaiNavId
  /** Highlights a session in the tree, e.g. { className: "Grade 4 Science", session: "Period 3 — Aug 21" } */
  activeSession?: { className: string; session: string }
  /** Highlights a class's "Course materials" row, e.g. "Grade 4 Science" */
  activeMaterials?: string
  /** Highlights a class's "Students" (roster) row, e.g. "Grade 4 Science" */
  activeRoster?: string
  activeSource?: string
  /** A session is running now; marks the Live nav item */
  liveSessionActive?: boolean
}) {
  const classes = CLASSES.map((klass) => ({
    ...klass,
    materials: {
      count: MATERIAL_COUNTS[klass.name] ?? 0,
      active: klass.name === activeMaterials,
    },
    roster: {
      count: ROSTER_COUNTS[klass.name] ?? 0,
      active: klass.name === activeRoster,
    },
    sessions: klass.sessions.map((session) => ({
      ...session,
      active:
        klass.name === activeSession?.className &&
        session.name === activeSession?.session,
    })),
  }))
  const voiceprint = useTeacherVoiceprint()
  return (
    <>
      <SlaiSidebar
        classes={classes}
        sources={SOURCES}
        user={SIDEBAR_USER}
        activeNav={activeNav}
        liveSessionActive={liveSessionActive}
        activeSource={activeSource}
        defaultOpenClass={
          activeSession?.className ??
          activeMaterials ??
          activeRoster ??
          CLASS_NAME
        }
        onDownload={() => {}}
        onRecordVoiceprint={voiceprint.openDialog}
        hasVoiceprint={voiceprint.hasVoiceprint}
        onLogout={() => {}}
      />
      {voiceprint.dialog}
    </>
  )
}
