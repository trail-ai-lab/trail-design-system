"use client"

import * as React from "react"

import { useControllableState } from "@/lib/use-controllable-state"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import type {
  RosterStudentFields,
  RosterTableStudent,
} from "@/components/slai/lib/roster"

const NOT_SET = "not-set"

/** Grades offered: K, then 1-12, stored as "K", "1"… */
const GRADES = [
  { value: "K", label: "Kindergarten" },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: `Grade ${i + 1}`,
  })),
]

/**
 * Edits a roster student: display name, other spellings (aliases — names
 * typed on devices or given to speakers that should link to them) and grade
 * (Kindergarten to Grade 12; any other value already saved is kept as an
 * option). It doesn't ask for their language or whether they're an English
 * learner: every student gets a WIDA level. Values already saved for those
 * are submitted unchanged.
 */
function EditStudentDialog({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  student,
  loading = false,
  onSubmit,
}: {
  /** Element that opens the dialog; omit when controlling `open` yourself */
  trigger?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The student being edited; the form starts from their fields */
  student: RosterTableStudent | null
  loading?: boolean
  onSubmit: (fields: RosterStudentFields) => void
}) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit student</DialogTitle>
        </DialogHeader>
        {open && student && (
          <EditStudentForm
            key={student.id}
            student={student}
            loading={loading}
            onCancel={() => setOpen(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function EditStudentForm({
  student,
  loading,
  onCancel,
  onSubmit,
}: {
  student: RosterTableStudent
  loading: boolean
  onCancel: () => void
  onSubmit: (fields: RosterStudentFields) => void
}) {
  const uid = React.useId()
  const [name, setName] = React.useState(student.name)
  const [aliases, setAliases] = React.useState(
    (student.aliases ?? []).join(", ")
  )
  const [grade, setGrade] = React.useState(student.grade || NOT_SET)
  // A grade saved another way ("Grade 7", "3rd") stays pickable as it is
  const grades =
    GRADES.some((g) => g.value === grade) || grade === NOT_SET
      ? GRADES
      : [...GRADES, { value: grade, label: grade }]
  const canSubmit = name.trim().length > 0 && !loading

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSubmit) return
        onSubmit({
          name: name.trim(),
          aliases: aliases
            .split(",")
            .map((alias) => alias.trim())
            .filter(Boolean),
          grade: grade === NOT_SET ? undefined : grade,
          // Not asked for: passed through as saved
          language: student.language,
          englishLearner:
            student.isNativeEnglish === undefined
              ? null
              : !student.isNativeEnglish,
          isNativeEnglish: student.isNativeEnglish === true,
        })
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${uid}-name`}>Name</FieldLabel>
          <Input
            id={`${uid}-name`}
            required
            maxLength={80}
            value={name}
            disabled={loading}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-aliases`}>
            Other spellings
            <span className="font-normal text-muted-foreground">
              — optional
            </span>
          </FieldLabel>
          <Input
            id={`${uid}-aliases`}
            value={aliases}
            disabled={loading}
            placeholder="e.g., Meimei, Mei L."
            onChange={(event) => setAliases(event.target.value)}
          />
          <FieldDescription>
            Comma-separated. Names students type when they join link to this
            student.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${uid}-grade`}>
            Grade
            <span className="font-normal text-muted-foreground">
              — optional
            </span>
          </FieldLabel>
          <Select value={grade} disabled={loading} onValueChange={setGrade}>
            <SelectTrigger id={`${uid}-grade`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={NOT_SET}>Not set</SelectItem>
                {grades.map((g) => (
                  <SelectItem key={g.value} value={g.value}>
                    {g.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>
            WIDA levels are rated for this grade.
          </FieldDescription>
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {loading && <Spinner data-icon="inline-start" />}
          {loading ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export { EditStudentDialog }
