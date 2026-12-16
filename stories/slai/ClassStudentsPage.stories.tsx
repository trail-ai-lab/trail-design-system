import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"

import { ConfirmDialog } from "@/components/patterns/confirm-dialog"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { AddStudentsDialog } from "@/components/slai/add-students-dialog"
import { AppShell } from "@/components/slai/app-shell"
import {
  ClassroomAidesCard,
  type ClassroomAide,
} from "@/components/slai/classroom-aides-card"
import { DeleteConfirmDialog } from "@/components/slai/delete-confirm-dialog"
import { EditStudentDialog } from "@/components/slai/edit-student-dialog"
import type { RosterTableStudent } from "@/components/slai/lib/roster"
import {
  NamesToLinkCard,
  type UnlinkedName,
} from "@/components/slai/names-to-link-card"
import { RenameDialog } from "@/components/slai/rename-dialog"
import { StudentRosterTable } from "@/components/slai/student-roster-table"
import {
  VoiceprintRecordDialog,
  type VoiceprintRecordStatus,
} from "@/components/slai/voiceprint-record-dialog"
import { PageSidebar } from "./_page-fixtures"
import { CLASS_ROSTER, UNLINKED_NAMES } from "./_roster-fixtures"

const byName = (a: RosterTableStudent, b: RosterTableStudent) =>
  a.name.localeCompare(b.name)

/** A silent clip, so a voiceprint's player has something to play. */
async function silentClip(seconds: number) {
  const rate = 8000
  const size = rate * seconds
  const view = new DataView(new ArrayBuffer(44))
  const text = (at: number, value: string) =>
    [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  text(0, "RIFF")
  view.setUint32(4, 36 + size, true)
  text(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  text(36, "data")
  view.setUint32(40, size, true)
  const samples = new Uint8Array(size).fill(128)
  return URL.createObjectURL(
    new Blob([view.buffer, samples], { type: "audio/wav" })
  )
}

/** Records a voiceprint against a simulated clock (five times real speed). */
function SimulatedVoiceprintRecorder({
  name,
  variant,
  onClose,
  onSave,
}: {
  name: string
  variant?: "student" | "aide"
  onClose: () => void
  onSave: (seconds: number) => void
}) {
  const [status, setStatus] = React.useState<VoiceprintRecordStatus>("idle")
  const [seconds, setSeconds] = React.useState(0)
  React.useEffect(() => {
    if (status !== "recording") return
    const id = setInterval(() => setSeconds((s) => Math.min(s + 1, 60)), 200)
    return () => clearInterval(id)
  }, [status])
  return (
    <VoiceprintRecordDialog
      open
      onOpenChange={(open) => !open && onClose()}
      variant={variant}
      name={name}
      status={status === "recording" && seconds >= 60 ? "recorded" : status}
      seconds={seconds}
      onStart={() => {
        setSeconds(0)
        setStatus("recording")
      }}
      onStop={() => setStatus("recorded")}
      onRetake={() => {
        setSeconds(0)
        setStatus("idle")
      }}
      onSave={() => onSave(seconds)}
    />
  )
}

/**
 * A class's roster, opened from its "Students" row in the sidebar. Teachers
 * add the roster once (pasted names or a CSV), link names students typed on
 * their devices or gave to speakers, and edit, remove or delete students.
 * Everything here is simulated in memory.
 */
function ClassStudentsPage({
  initialStudents,
  initialNames = [],
  loading = false,
  addOpen = false,
}: {
  initialStudents: RosterTableStudent[]
  initialNames?: UnlinkedName[]
  loading?: boolean
  addOpen?: boolean
}) {
  const [students, setStudents] = React.useState(initialStudents)
  const [names, setNames] = React.useState(initialNames)
  const [adding, setAdding] = React.useState(addOpen)
  const [editing, setEditing] = React.useState<RosterTableStudent | null>(null)
  const [removing, setRemoving] = React.useState<RosterTableStudent | null>(
    null
  )
  const [deleting, setDeleting] = React.useState<RosterTableStudent | null>(
    null
  )
  const [recording, setRecording] = React.useState<RosterTableStudent | null>(
    null
  )
  const [erasing, setErasing] = React.useState<RosterTableStudent | null>(null)
  const setVoiceprint = (
    id: string | undefined,
    voiceprint: RosterTableStudent["voiceprint"]
  ) =>
    setStudents((list) =>
      list.map((s) => (s.id === id ? { ...s, voiceprint } : s))
    )
  const [aides, setAides] = React.useState<ClassroomAide[]>([
    {
      id: "aide-1",
      name: "Pat Morgan",
      voiceprint: { status: "ready", durationSeconds: 42 },
    },
  ])
  const [aideDialog, setAideDialog] = React.useState<{
    kind: "add" | "rename" | "record" | "erase" | "delete"
    aide?: ClassroomAide
  }>()
  const updateAide = (id: string, change: Partial<ClassroomAide>) =>
    setAides((list) => list.map((a) => (a.id === id ? { ...a, ...change } : a)))
  const closeAide = () => setAideDialog(undefined)
  const dropName = (name: string) =>
    setNames((list) => list.filter((n) => n.name !== name))

  return (
    <AppShell
      sidebar={<PageSidebar activeRoster="Grade 4 Science" />}
      title={
        <PageBreadcrumb
          items={[{ label: "Grade 4 Science" }, { label: "Students" }]}
        />
      }
    >
      <div className="flex-1 overflow-y-auto p-(--shell-gap)">
        <div className="flex w-full flex-col gap-(--shell-gap)">
          {names.length > 0 && !loading && (
            <NamesToLinkCard
              names={names}
              students={students.map(({ id, name }) => ({ id, name }))}
              onLink={(name, studentId) => {
                setStudents((list) =>
                  list.map((s) =>
                    s.id === studentId
                      ? { ...s, aliases: [...(s.aliases ?? []), name] }
                      : s
                  )
                )
                dropName(name)
              }}
              onCreate={(name) => {
                setStudents((list) =>
                  [...list, { id: `new-${name}`, name, sessionCount: 1 }].sort(
                    byName
                  )
                )
                dropName(name)
              }}
            />
          )}
          <StudentRosterTable
            klass="Grade 4 Science"
            students={students}
            loading={loading}
            onAdd={() => setAdding(true)}
            onEdit={setEditing}
            onRemove={setRemoving}
            onDelete={setDeleting}
            onAddVoiceprint={setRecording}
            onDeleteVoiceprint={setErasing}
            getVoiceprintAudioUrl={(student) =>
              silentClip(student.voiceprint?.durationSeconds ?? 30)
            }
          />
          {!loading && (
            <ClassroomAidesCard
              klass="Grade 4 Science"
              aides={aides}
              onAdd={() => setAideDialog({ kind: "add" })}
              onRename={(aide) => setAideDialog({ kind: "rename", aide })}
              onDelete={(aide) => setAideDialog({ kind: "delete", aide })}
              onAddVoiceprint={(aide) =>
                setAideDialog({ kind: "record", aide })
              }
              onDeleteVoiceprint={(aide) =>
                setAideDialog({ kind: "erase", aide })
              }
              getVoiceprintAudioUrl={(aide) =>
                silentClip(aide.voiceprint?.durationSeconds ?? 30)
              }
            />
          )}
        </div>
      </div>
      <RenameDialog
        open={aideDialog?.kind === "add" || aideDialog?.kind === "rename"}
        onOpenChange={(open) => !open && closeAide()}
        title={
          aideDialog?.kind === "rename" ? "Rename aide" : "Add classroom aide"
        }
        description="Shown on their lines in transcripts, with a Classroom Aide badge."
        currentName={aideDialog?.aide?.name ?? ""}
        takenNames={aides
          .filter((a) => a.id !== aideDialog?.aide?.id)
          .map((a) => a.name)}
        submitLabel={aideDialog?.kind === "rename" ? "Save" : "Add"}
        onSubmit={(name) => {
          if (aideDialog?.aide) {
            updateAide(aideDialog.aide.id, { name })
            closeAide()
            return
          }
          const aide = { id: `aide-${name}`, name }
          setAides((list) => [...list, aide])
          setAideDialog({ kind: "record", aide })
        }}
      />
      {aideDialog?.kind === "record" && aideDialog.aide && (
        <SimulatedVoiceprintRecorder
          key={aideDialog.aide.id}
          variant="aide"
          name={aideDialog.aide.name}
          onClose={closeAide}
          onSave={(durationSeconds) => {
            updateAide(aideDialog.aide!.id, {
              voiceprint: { status: "ready", durationSeconds },
            })
            closeAide()
          }}
        />
      )}
      <DeleteConfirmDialog
        open={aideDialog?.kind === "erase" || aideDialog?.kind === "delete"}
        onOpenChange={(open) => !open && closeAide()}
        itemKind={
          aideDialog?.kind === "erase" ? "voiceprint" : "classroom aide"
        }
        itemName={aideDialog?.aide?.name ?? ""}
        onConfirm={() => {
          const aide = aideDialog?.aide
          if (aide && aideDialog.kind === "erase") {
            updateAide(aide.id, { voiceprint: undefined })
          } else {
            setAides((list) => list.filter((a) => a.id !== aide?.id))
          }
          closeAide()
        }}
      />
      {recording && (
        <SimulatedVoiceprintRecorder
          name={recording.name}
          onClose={() => setRecording(null)}
          onSave={(durationSeconds) => {
            setVoiceprint(recording.id, { status: "ready", durationSeconds })
            setRecording(null)
          }}
        />
      )}
      <DeleteConfirmDialog
        open={erasing !== null}
        onOpenChange={(open) => !open && setErasing(null)}
        itemKind="voiceprint"
        itemName={erasing?.name ?? ""}
        description={`${erasing?.name ?? ""}'s voice recording and voiceprint will be permanently deleted. This cannot be undone.`}
        onConfirm={() => {
          setVoiceprint(erasing?.id, undefined)
          setErasing(null)
        }}
      />
      <AddStudentsDialog
        open={adding}
        onOpenChange={setAdding}
        klass="Grade 4 Science"
        onSubmit={(rows) => {
          const taken = new Set(students.map((s) => s.name.toLowerCase()))
          const added = rows
            .filter((row) => !taken.has(row.name.toLowerCase()))
            .map((row) => ({
              id: `new-${row.name}`,
              name: row.name,
              language: row.language,
              grade: row.grade,
            }))
          setStudents((list) => [...list, ...added].sort(byName))
          setAdding(false)
        }}
      />
      <EditStudentDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        student={editing}
        onSubmit={({ name, aliases, grade }) => {
          setStudents((list) =>
            list
              .map((s) =>
                s.id === editing?.id ? { ...s, name, aliases, grade } : s
              )
              .sort(byName)
          )
          setEditing(null)
        }}
      />
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove from class"
        description={`${removing?.name ?? ""} will be removed from Grade 4 Science. Their record and other classes are kept.`}
        confirmLabel="Remove"
        onConfirm={() => {
          setStudents((list) => list.filter((s) => s.id !== removing?.id))
          setRemoving(null)
        }}
      />
      <DeleteConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        itemKind="student"
        itemName={deleting?.name ?? ""}
        description={`${deleting?.name ?? ""} will be permanently deleted and removed from every class. Their names in recordings stay, unlinked. This cannot be undone.`}
        onConfirm={() => {
          setStudents((list) => list.filter((s) => s.id !== deleting?.id))
          setDeleting(null)
        }}
      />
    </AppShell>
  )
}

const meta: Meta = {
  title: "SLAI/Pages/ClassStudents",
  parameters: { layout: "fullscreen" },
}

export default meta
type Story = StoryObj

/** An established class with a few names still to link. */
export const Default: Story = {
  render: () => (
    <ClassStudentsPage
      initialStudents={CLASS_ROSTER}
      initialNames={UNLINKED_NAMES}
    />
  ),
}

/** Every name links to a student: only the roster shows. */
export const AllLinked: Story = {
  render: () => <ClassStudentsPage initialStudents={CLASS_ROSTER} />,
}

/** A new class: the empty state's one action opens Add students. */
export const Empty: Story = {
  render: () => <ClassStudentsPage initialStudents={[]} />,
}

/** Add students open over the page; paste names or choose a CSV. */
export const AddingStudents: Story = {
  render: () => <ClassStudentsPage initialStudents={[]} addOpen />,
}

/** Names from earlier sessions but no roster yet: add them as students. */
export const NamesBeforeRoster: Story = {
  render: () => (
    <ClassStudentsPage initialStudents={[]} initialNames={UNLINKED_NAMES} />
  ),
}

export const Loading: Story = {
  render: () => <ClassStudentsPage initialStudents={[]} loading />,
}
