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
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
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

type EnglishStatus = "learner" | "native" | typeof NOT_SET

const ENGLISH_OPTIONS: Array<{ value: EnglishStatus; label: string }> = [
  { value: "learner", label: "English learner" },
  { value: "native", label: "Native English speaker" },
  { value: NOT_SET, label: "Not set" },
]

/**
 * Edits a roster student: display name, other spellings (aliases — names
 * typed on devices or given to speakers that should link to them), primary
 * language, grade (Kindergarten to Grade 12; any other value already saved
 * is kept as an option) and whether they're an English learner, a native
 * English speaker or not set. Only English learners get a WIDA level, so
 * "Not set" is never saved as either answer (`englishLearner: null`).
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
  const [language, setLanguage] = React.useState(student.language ?? "")
  const [grade, setGrade] = React.useState(student.grade || NOT_SET)
  const [english, setEnglish] = React.useState<EnglishStatus>(
    student.isNativeEnglish === true
      ? "native"
      : student.isNativeEnglish === false
        ? "learner"
        : NOT_SET
  )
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
          language: language.trim() || undefined,
          grade: grade === NOT_SET ? undefined : grade,
          englishLearner: english === NOT_SET ? null : english === "learner",
          isNativeEnglish: english === "native",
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
        <div className="grid grid-cols-2 gap-4">
          <Field>
            <FieldLabel htmlFor={`${uid}-language`}>
              Language
              <span className="font-normal text-muted-foreground">
                — optional
              </span>
            </FieldLabel>
            <Input
              id={`${uid}-language`}
              maxLength={40}
              value={language}
              disabled={loading}
              onChange={(event) => setLanguage(event.target.value)}
            />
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
          </Field>
        </div>
        <FieldSet>
          <FieldLegend variant="label">English</FieldLegend>
          <FieldDescription>
            Only English learners get a WIDA speaking level.
          </FieldDescription>
          <RadioGroup
            value={english}
            disabled={loading}
            onValueChange={(value) => setEnglish(value as EnglishStatus)}
          >
            {ENGLISH_OPTIONS.map((option) => (
              <Field key={option.value} orientation="horizontal">
                <RadioGroupItem
                  value={option.value}
                  id={`${uid}-english-${option.value}`}
                />
                <FieldLabel
                  htmlFor={`${uid}-english-${option.value}`}
                  className="font-normal"
                >
                  {option.label}
                </FieldLabel>
              </Field>
            ))}
          </RadioGroup>
        </FieldSet>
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
