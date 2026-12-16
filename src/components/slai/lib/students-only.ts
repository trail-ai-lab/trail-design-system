import { useControllableState } from "@/lib/use-controllable-state"
import type { SpeakerRole } from "@/components/slai/speaker-tags"

/** The "Students only" switch of `TranscriptCard` and
 * `RecordedTranscriptCard`. */
export interface StudentsOnlyProps {
  /** Hides the teacher's and classroom aides' lines (controlled). The
   * "Students only" switch appears once one of them has a line. In
   * `TranscriptCard`, leave out `onStudentsOnlyChange` when the setting is
   * elsewhere (`SessionActions`): the card then has no switch, and its header
   * says "Students only" while it's on. */
  studentsOnly?: boolean
  defaultStudentsOnly?: boolean
  onStudentsOnlyChange?: (studentsOnly: boolean) => void
  /** @deprecated Use `studentsOnly`, its opposite; it covers aides too. */
  showTeacher?: boolean
  /** @deprecated Use `defaultStudentsOnly`, its opposite. */
  defaultShowTeacher?: boolean
  /** @deprecated Use `onStudentsOnlyChange`. */
  onShowTeacherChange?: (show: boolean) => void
}

export function useStudentsOnly({
  studentsOnly,
  defaultStudentsOnly,
  onStudentsOnlyChange,
  showTeacher,
  defaultShowTeacher = true,
  onShowTeacherChange,
}: StudentsOnlyProps) {
  return useControllableState<boolean>({
    value:
      studentsOnly ?? (showTeacher === undefined ? undefined : !showTeacher),
    defaultValue: defaultStudentsOnly ?? !defaultShowTeacher,
    onChange: (next) => {
      onStudentsOnlyChange?.(next)
      onShowTeacherChange?.(!next)
    },
  })
}

/** The teacher or a classroom aide. Unnamed speakers may be students. */
export function isStaff(role?: SpeakerRole) {
  return role === "teacher" || role === "aide"
}
