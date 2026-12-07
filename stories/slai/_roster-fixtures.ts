import type { UnlinkedName } from "@/components/slai/names-to-link-card"
import type { RosterTableStudent } from "@/components/slai/lib/roster"

/** The grade 4 class's roster: the same six students as the session, goals
 * and progress stories. Diego's English learner status isn't set yet, and
 * Diego has no voiceprint, so Live can't name Diego. */
export const CLASS_ROSTER: RosterTableStudent[] = [
  {
    id: "diego",
    name: "Diego",
    aliases: ["Dieguito"],
    language: "Spanish",
    grade: "4",
    sessionCount: 4,
  },
  {
    id: "liam",
    name: "Liam",
    language: "English",
    isNativeEnglish: true,
    grade: "4",
    voiceprint: { status: "ready", durationSeconds: 46 },
    sessionCount: 5,
  },
  {
    id: "mateo",
    name: "Mateo",
    aliases: ["Teo"],
    language: "Spanish",
    isNativeEnglish: false,
    grade: "4",
    voiceprint: { status: "ready", durationSeconds: 42, recordedBy: "student" },
    sessionCount: 4,
  },
  {
    id: "noah",
    name: "Noah",
    language: "English",
    isNativeEnglish: true,
    grade: "4",
    voiceprint: { status: "ready", durationSeconds: 38, recordedBy: "student" },
    sessionCount: 5,
  },
  {
    id: "rosa",
    name: "Rosa",
    language: "Spanish",
    isNativeEnglish: false,
    grade: "4",
    voiceprint: { status: "ready", durationSeconds: 51 },
    sessionCount: 4,
  },
  {
    id: "sofia",
    name: "Sofía",
    aliases: ["Sofi"],
    language: "Spanish",
    isNativeEnglish: false,
    grade: "4",
    voiceprint: { status: "processing" },
    sessionCount: 4,
  },
]

/** Names from groups and speakers that link to no one on the roster. */
export const UNLINKED_NAMES: UnlinkedName[] = [
  { name: "Rosita", groupCount: 2, recordingCount: 1 },
  { name: "Noa", recordingCount: 1 },
  { name: "Lucía", groupCount: 1 },
]
