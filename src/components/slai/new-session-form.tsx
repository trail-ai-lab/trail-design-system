"use client"

import * as React from "react"
import { PlayIcon, UploadIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { useControllableState } from "@/lib/use-controllable-state"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SectionLabel } from "@/components/patterns/section-label"
import {
  LanguageSettingsForm,
  defaultLanguageSettings,
  type LanguageSettingsValue,
} from "@/components/slai/language-settings-form"
import type { LanguageOptions } from "@/components/slai/lib/language-option"
import type { CourseMaterial } from "@/components/slai/lib/course-material"
import { SessionMaterialsPicker } from "@/components/slai/session-materials-picker"
import { isNameTaken } from "@/components/slai/lib/name-key"
import {
  StandardMultiPicker,
  StandardPicker,
  type StandardFramework,
  type StandardOption,
} from "@/components/slai/standard-picker"
import {
  ALL_STANDARDS,
  NO_ASSESSMENT,
  SessionGoalsFields,
  pickStandardsText,
  sessionGoalsResult,
  standardsToPick,
  type SessionAssessmentValue,
} from "@/components/slai/session-goals-fields"

export type { SessionAssessmentValue }

const NEW_CLASS = "__new_class__"

/**
 * "Start a new session" card shown when no session is active.
 * Collects class, session name, language settings and — with `materials` —
 * the course materials this session's answers should look at first. The
 * materials section always shows; its picker and Upload wait for a class.
 * A "Session goals" section always has a free-text session objective
 * (optional); with `standards` it also picks the standards (e.g. CCSS) the
 * session works on — any number, all optional. With `widaChecks` it says
 * that every student also gets a WIDA speaking level.
 *
 * With `goalSwitches` the teacher picks which goals this session's talk is
 * checked against: every goal is listed with its own switch (the objective,
 * each of `standardFrameworks`, WIDA), all off by default. Only goals switched
 * on reach `onStartSession`; with none on, `assessment.enabled` is false. A
 * standard set that's on needs a standard picked before the session can start.
 *
 * Give it the page's full width: a wide card has two columns, a narrow one
 * stacks them.
 */
function NewSessionForm({
  classes,
  defaultClass,
  onStartSession,
  loading = false,
  allowNewClass = false,
  defaultLanguages = defaultLanguageSettings,
  languages,
  spokenLanguages,
  translationLanguages,
  materials,
  materialIds: materialIdsProp,
  defaultMaterialIds = [],
  onMaterialIdsChange,
  onUploadMaterials,
  objective: objectiveProp,
  defaultObjective = "",
  onObjectiveChange,
  standards,
  standardsLoading = false,
  standardLabel = "CCSS",
  standardCodes: standardCodesProp,
  defaultStandardCodes,
  onStandardCodesChange,
  standardCode: standardCodeProp,
  defaultStandardCode = null,
  onStandardCodeChange,
  defaultStandardGrade,
  onStandardGradeChange,
  singleStandard = false,
  widaChecks = false,
  goalSwitches = false,
  standardFrameworks,
  assessment: assessmentProp,
  defaultAssessment,
  onAssessmentChange,
  className,
}: {
  classes: string[]
  defaultClass?: string
  onStartSession?: (session: {
    klass: string
    session: string
    languages: LanguageSettingsValue
    /** Picked course materials' ids; empty without `materials` */
    materialIds: string[]
    /** The session objective as typed, trimmed; "" without one */
    objective: string
    /** The standards picked, in the order picked; empty without `standards` */
    standardCodes: string[]
    /** @deprecated Use `standardCodes`. The first standard picked, or null. */
    standardCode: string | null
    /** Which goals the session's talk is checked against. Without
     * `goalSwitches`, derived from the objective and standards given */
    assessment: SessionAssessmentValue
  }) => void
  /** Session is being created; disables the form and shows a spinner */
  loading?: boolean
  /**
   * Adds a "+ New class" option that reveals a free-text class input. A new
   * name matching one of `classes` (ignoring case and spacing) is refused.
   */
  allowNewClass?: boolean
  /** Initial language settings, e.g. the teacher's saved preference */
  defaultLanguages?: LanguageSettingsValue
  /** Language lists, passed to `LanguageSettingsForm` */
  languages?: LanguageOptions
  spokenLanguages?: LanguageOptions
  translationLanguages?: LanguageOptions
  /** Each class's course materials, keyed by class name; shows the "Course materials" section (disabled until a class is picked) */
  materials?: Record<string, CourseMaterial[]>
  /** Picked materials' ids. Control it to pre-select files uploaded from here */
  materialIds?: string[]
  defaultMaterialIds?: string[]
  onMaterialIdsChange?: (materialIds: string[]) => void
  /**
   * Shows an Upload button beside the materials picker (and "Upload new…" in
   * it); open `UploadMaterialsSheet` for `klass` and add the new files to
   * `materialIds` so this session uses them
   */
  onUploadMaterials?: (klass: string) => void
  /** What students should be able to do by the end of the session, in the
   * teacher's words */
  objective?: string
  defaultObjective?: string
  onObjectiveChange?: (objective: string) => void
  /** The standards a session can work on; shows the standards field */
  standards?: StandardOption[]
  /** The standards are still loading */
  standardsLoading?: boolean
  /** The standard set's name, shown in the field label and on each chosen
   * standard. Defaults to "CCSS" */
  standardLabel?: string
  /** The picked standards' codes, in the order picked */
  standardCodes?: string[]
  defaultStandardCodes?: string[]
  onStandardCodesChange?: (codes: string[]) => void
  /** @deprecated Use `standardCodes`. Controls the first picked standard. */
  standardCode?: string | null
  /** @deprecated Use `defaultStandardCodes`. */
  defaultStandardCode?: string | null
  /** @deprecated Use `onStandardCodesChange`. Gets the first picked standard, or null. */
  onStandardCodeChange?: (code: string | null) => void
  /** Passed to `StandardPicker`: the grade it opens on, e.g. the last one used */
  defaultStandardGrade?: number
  onStandardGradeChange?: (grade: number) => void
  /** A session works on one standard at most: picks one instead of several */
  singleStandard?: boolean
  /** Checks also rate every student's speaking on WIDA; says so under the
   * goals. Nothing to pick: it's automatic */
  widaChecks?: boolean
  /**
   * Lists every goal with its own switch, off by default; only goals switched
   * on are checked and sent
   */
  goalSwitches?: boolean
  /** With `goalSwitches`, one row per standard set, picking from the
   * `standards` whose `framework` matches. Without it, one row for all */
  standardFrameworks?: StandardFramework[]
  /** With `goalSwitches`, which goals are switched on */
  assessment?: SessionAssessmentValue
  defaultAssessment?: Partial<SessionAssessmentValue>
  onAssessmentChange?: (assessment: SessionAssessmentValue) => void
  className?: string
}) {
  const uid = React.useId()
  const [klass, setKlass] = React.useState(defaultClass ?? "")
  const [session, setSession] = React.useState("")
  const [newClass, setNewClass] = React.useState("")
  const creatingClass = klass === NEW_CLASS
  const resolvedClass = creatingClass ? newClass.trim() : klass
  const classTaken = creatingClass && isNameTaken(newClass, classes)
  const languagesRef = React.useRef<LanguageSettingsValue>(defaultLanguages)
  const [materialIds, setMaterialIds] = useControllableState({
    value: materialIdsProp,
    defaultValue: defaultMaterialIds,
    onChange: onMaterialIdsChange,
  })
  const classMaterials = materials?.[resolvedClass] ?? []
  const [objective, setObjective] = useControllableState({
    value: objectiveProp,
    defaultValue: defaultObjective,
    onChange: onObjectiveChange,
  })
  // The 3.10 single-standard props still work, as a one-item list
  const [standardCodes, setStandardCodes] = useControllableState<string[]>({
    value:
      standardCodesProp ??
      (standardCodeProp !== undefined
        ? standardCodeProp
          ? [standardCodeProp]
          : []
        : undefined),
    defaultValue:
      defaultStandardCodes ??
      (defaultStandardCode ? [defaultStandardCode] : []),
    onChange: (codes) => {
      onStandardCodesChange?.(codes)
      onStandardCodeChange?.(codes[0] ?? null)
    },
  })
  const [assessment, setAssessment] =
    useControllableState<SessionAssessmentValue>({
      value: assessmentProp,
      defaultValue: { ...NO_ASSESSMENT, ...defaultAssessment },
      onChange: onAssessmentChange,
    })

  const toPick = goalSwitches
    ? standardsToPick(
        { assessment, objective, standardCodes },
        { standards, standardFrameworks, standardLabel }
      )
    : []

  const startSession = () => {
    const codes = standards ? standardCodes : []
    let sentObjective = objective.trim()
    let sentCodes = codes
    let sentAssessment: SessionAssessmentValue
    if (!goalSwitches) {
      const frameworkOf = new Map(
        (standards ?? []).map((s) => [s.code, s.framework])
      )
      sentAssessment = {
        enabled: true,
        objective: sentObjective !== "",
        frameworks: [
          ...new Set(
            codes.map((code) => frameworkOf.get(code) ?? ALL_STANDARDS)
          ),
        ],
        wida: widaChecks,
      }
    } else {
      const goals = sessionGoalsResult(
        { assessment, objective, standardCodes: codes },
        { standards, standardFrameworks, widaChecks }
      )
      sentObjective = goals.objective
      sentCodes = goals.standardCodes
      sentAssessment = goals.assessment
    }
    onStartSession?.({
      klass: resolvedClass,
      session,
      languages: languagesRef.current,
      materialIds,
      objective: sentObjective,
      standardCodes: sentCodes,
      standardCode: sentCodes[0] ?? null,
      assessment: sentAssessment,
    })
  }

  const objectiveDescription =
    "What students should be able to say or do by the end, in your words."
  const wida = (
    <>
      Every student also gets a WIDA level (1–6) for the English they speak,
      rated for their grade. Set grades on the class&apos;s Students page.
    </>
  )

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Start a new session</CardTitle>
        <CardDescription>
          Pick the class and name this session. Groups join with the invite link
          once it starts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Two columns when the card is wide: the session on the left, its
            languages on the right. The outer group is the size container. */}
        <FieldGroup>
          <div className="grid items-start gap-x-10 gap-y-6 @3xl/field-group:grid-cols-2">
            <FieldGroup>
              <FieldSet>
                <SectionLabel asChild>
                  <legend className="mb-3">Session details</legend>
                </SectionLabel>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={classTaken || undefined}>
                    <FieldLabel htmlFor={`${uid}-new-session-class`}>
                      Class
                    </FieldLabel>
                    <Select
                      value={klass}
                      onValueChange={(next) => {
                        setKlass(next)
                        setMaterialIds([])
                      }}
                    >
                      <SelectTrigger
                        id={`${uid}-new-session-class`}
                        className="w-full"
                      >
                        <SelectValue placeholder="Select a class…" />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.length > 0 && (
                          <SelectGroup>
                            {classes.map((name) => (
                              <SelectItem key={name} value={name}>
                                {name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        )}
                        {allowNewClass && (
                          <>
                            {classes.length > 0 && <SelectSeparator />}
                            <SelectGroup>
                              <SelectItem value={NEW_CLASS}>
                                + New class
                              </SelectItem>
                            </SelectGroup>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                    {creatingClass && (
                      <Input
                        aria-label="New class name"
                        aria-invalid={classTaken || undefined}
                        aria-describedby={
                          classTaken ? `${uid}-new-class-error` : undefined
                        }
                        placeholder="e.g., Grade 4 Math"
                        value={newClass}
                        onChange={(event) => setNewClass(event.target.value)}
                      />
                    )}
                    {classTaken && (
                      <FieldError id={`${uid}-new-class-error`}>
                        This class already exists. Pick it from the list.
                      </FieldError>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`${uid}-new-session-name`}>
                      Session
                    </FieldLabel>
                    <Input
                      id={`${uid}-new-session-name`}
                      placeholder="e.g., Period 3 — Aug 21"
                      value={session}
                      onChange={(event) => setSession(event.target.value)}
                    />
                  </Field>
                </div>
              </FieldSet>

              {materials && (
                <FieldSet>
                  <SectionLabel asChild>
                    <legend className="mb-3">Course materials</legend>
                  </SectionLabel>
                  <Field>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel htmlFor={`${uid}-new-session-materials`}>
                        For this session
                        <span className="font-normal text-muted-foreground">
                          — optional
                        </span>
                      </FieldLabel>
                      {onUploadMaterials && (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={!resolvedClass}
                          onClick={() => onUploadMaterials(resolvedClass)}
                        >
                          <UploadIcon data-icon="inline-start" />
                          Upload
                        </Button>
                      )}
                    </div>
                    <SessionMaterialsPicker
                      id={`${uid}-new-session-materials`}
                      materials={classMaterials}
                      value={materialIds}
                      onValueChange={setMaterialIds}
                      disabled={!resolvedClass}
                      placeholder={
                        !resolvedClass
                          ? "Pick a class first"
                          : classMaterials.length === 0
                            ? `No materials in ${resolvedClass} yet`
                            : "Select materials"
                      }
                      onUploadNew={
                        onUploadMaterials
                          ? () => onUploadMaterials(resolvedClass)
                          : undefined
                      }
                    />
                  </Field>
                </FieldSet>
              )}

              <FieldSet>
                <SectionLabel asChild>
                  <legend className="mb-3">Session goals</legend>
                </SectionLabel>
                {goalSwitches ? (
                  <SessionGoalsFields
                    value={{ assessment, objective, standardCodes }}
                    onValueChange={(next) => {
                      setAssessment(next.assessment)
                      setObjective(next.objective)
                      setStandardCodes(next.standardCodes)
                    }}
                    standards={standards}
                    standardFrameworks={standardFrameworks}
                    standardLabel={standardLabel}
                    standardsLoading={standardsLoading}
                    singleStandard={singleStandard}
                    widaChecks={widaChecks}
                    defaultStandardGrade={defaultStandardGrade}
                    onStandardGradeChange={onStandardGradeChange}
                    disabled={loading}
                  />
                ) : (
                  <FieldGroup className="gap-4">
                    <Field>
                      <FieldLabel htmlFor={`${uid}-new-session-objective`}>
                        Session objective
                        <span className="font-normal text-muted-foreground">
                          — optional
                        </span>
                      </FieldLabel>
                      <Textarea
                        id={`${uid}-new-session-objective`}
                        placeholder="e.g., Students explain why two fractions are equal using a drawing or a number line."
                        value={objective}
                        onChange={(event) => setObjective(event.target.value)}
                        disabled={loading}
                        className="min-h-20"
                      />
                      <FieldDescription>
                        {objectiveDescription}
                      </FieldDescription>
                    </Field>
                    {standards && (
                      <Field>
                        <FieldLabel htmlFor={`${uid}-new-session-standards`}>
                          {standardLabel}{" "}
                          {singleStandard ? "standard" : "standards"}
                          <span className="font-normal text-muted-foreground">
                            — optional
                          </span>
                        </FieldLabel>
                        {singleStandard ? (
                          <StandardPicker
                            id={`${uid}-new-session-standards`}
                            standards={standards}
                            loading={standardsLoading}
                            value={standardCodes[0] ?? null}
                            onValueChange={(code) =>
                              setStandardCodes(code ? [code] : [])
                            }
                            noneLabel="No standard"
                            defaultGrade={defaultStandardGrade}
                            onGradeChange={onStandardGradeChange}
                            disabled={loading}
                          />
                        ) : (
                          <StandardMultiPicker
                            id={`${uid}-new-session-standards`}
                            standards={standards}
                            standardLabel={standardLabel}
                            loading={standardsLoading}
                            value={standardCodes}
                            onValueChange={setStandardCodes}
                            defaultGrade={defaultStandardGrade}
                            onGradeChange={onStandardGradeChange}
                            disabled={loading}
                          />
                        )}
                        <FieldDescription>
                          {singleStandard
                            ? "Each student's talk is checked against it after the session; you can also change it later."
                            : "Pick as many as the session works on. Each student's talk is checked against them after the session; you can also change them later."}
                        </FieldDescription>
                      </Field>
                    )}
                    {widaChecks && (
                      <Field>
                        <FieldContent>
                          <FieldTitle>
                            WIDA speaking levels
                            <Badge variant="secondary">Automatic</Badge>
                          </FieldTitle>
                          <FieldDescription>{wida}</FieldDescription>
                        </FieldContent>
                      </Field>
                    )}
                  </FieldGroup>
                )}
              </FieldSet>
            </FieldGroup>

            <FieldSet>
              <SectionLabel asChild>
                <legend className="mb-3">Languages</legend>
              </SectionLabel>
              <LanguageSettingsForm
                defaultValue={defaultLanguages}
                languages={languages}
                spokenLanguages={spokenLanguages}
                translationLanguages={translationLanguages}
                onValueChange={(value) => {
                  languagesRef.current = value
                }}
              />
            </FieldSet>
          </div>
        </FieldGroup>
      </CardContent>
      <CardFooter className="@container/new-session-footer flex-wrap justify-end gap-3">
        {toPick.length > 0 && (
          <p role="status" className="text-sm text-muted-foreground">
            {pickStandardsText(toPick, "start")}
          </p>
        )}
        <Button
          className="w-full @3xl/new-session-footer:w-auto"
          disabled={
            !resolvedClass || classTaken || loading || toPick.length > 0
          }
          onClick={startSession}
        >
          {loading ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <PlayIcon data-icon="inline-start" />
          )}
          {loading ? "Starting…" : "Start session"}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { NewSessionForm }
