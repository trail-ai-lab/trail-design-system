"use client"

import * as React from "react"
import { CheckIcon, ChevronsUpDownIcon, TargetIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useControllableState } from "@/lib/use-controllable-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/** One standard, or one lettered part of it, that a session can work on */
export interface StandardOption {
  /** e.g. "7.RP.2" or "7.RP.2a" */
  code: string
  grade: number
  /** e.g. "Ratios and Proportional Relationships" */
  domain: string
  /** e.g. "RP" */
  domainCode: string
  text: string
  /** "a", "b"… for a lettered part, shown indented under its standard */
  part?: string | null
  /** The standard set it belongs to, a `StandardFramework.id` such as
   * "ccss-math" or "ngss". Lets one list mix sets */
  framework?: string
}

/** A standard set a session can be checked against, e.g. CCSS or NGSS */
export interface StandardFramework {
  /** Matches `StandardOption.framework`, e.g. "ccss-math" */
  id: string
  /** The short name shown on badges and in labels, e.g. "CCSS" */
  label: string
  /** e.g. "Common Core math, grades 4–8" */
  description?: string
}

/**
 * The popover body both pickers share: search, a grade switch when there is
 * more than one grade, and the standards grouped by domain. Typing searches
 * every grade. `isChosen` marks the checked rows; `onChoose` gets a code, or
 * null for the `noneLabel` row.
 */
function StandardList({
  standards,
  isChosen,
  onChoose,
  grade,
  onGradeSwitch,
  noneLabel,
  noneChosen,
}: {
  standards: StandardOption[]
  isChosen: (code: string) => boolean
  onChoose: (code: string | null) => void
  /** The grade listed while not searching */
  grade: number | undefined
  onGradeSwitch: (grade: number) => void
  noneLabel?: string
  noneChosen?: boolean
}) {
  const [search, setSearch] = React.useState("")
  const grades = React.useMemo(
    () => [...new Set(standards.map((s) => s.grade))],
    [standards]
  )
  const searching = search.trim() !== ""
  const domains = React.useMemo(() => {
    const out = new Map<string, StandardOption[]>()
    for (const s of standards) {
      if (!searching && s.grade !== grade) continue
      const key = `${s.domain} (${s.grade}.${s.domainCode})`
      out.set(key, [...(out.get(key) ?? []), s])
    }
    return [...out]
  }, [standards, searching, grade])

  return (
    <Command filter={matchesEveryWord}>
      <CommandInput
        value={search}
        onValueChange={setSearch}
        placeholder={
          grades.length > 1
            ? "Search every grade by code or words"
            : "Search by code or words"
        }
      />
      {grades.length > 1 && (
        <div className="flex items-center gap-2 border-b px-3 py-2">
          <span className="text-xs text-muted-foreground">Grade</span>
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            value={searching ? "" : String(grade)}
            onValueChange={(next) => {
              if (!next) return
              onGradeSwitch(Number(next))
              setSearch("")
            }}
            aria-label="Grade"
          >
            {grades.map((g) => (
              <ToggleGroupItem
                key={g}
                value={String(g)}
                className="px-3 tabular-nums"
              >
                {g}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      <CommandList className="max-h-80">
        <CommandEmpty>No standard found.</CommandEmpty>
        {noneLabel && (
          <CommandGroup>
            <CommandItem value={noneLabel} onSelect={() => onChoose(null)}>
              {noneLabel}
              {noneChosen && <CheckIcon className="ml-auto" />}
            </CommandItem>
          </CommandGroup>
        )}
        {domains.map(([domain, items]) => (
          <CommandGroup key={domain} heading={domain}>
            {items.map((s) => (
              <CommandItem
                key={s.code}
                value={`${s.code} ${s.text}`}
                onSelect={() => onChoose(s.code)}
                className={cn("items-start", s.part && "pl-6")}
              >
                <span className="w-16 shrink-0 font-medium tabular-nums">
                  {s.code}
                </span>
                <span className="line-clamp-2 text-xs text-muted-foreground">
                  {s.text}
                </span>
                {isChosen(s.code) && <CheckIcon className="ml-auto shrink-0" />}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  )
}

/** The grade a picker lists: the one switched to, else `fallback`, else the default, else the first. */
function useListedGrade(
  standards: StandardOption[],
  fallback: number | undefined,
  defaultGrade: number | undefined
) {
  const [pickedGrade, setPickedGrade] = React.useState<number>()
  const grades = new Set(standards.map((s) => s.grade))
  const grade =
    pickedGrade ??
    fallback ??
    (defaultGrade !== undefined && grades.has(defaultGrade)
      ? defaultGrade
      : standards[0]?.grade)
  return [grade, setPickedGrade] as const
}

/**
 * Searchable single-select of content standards (e.g. Common Core math),
 * grouped by domain. With more than one grade, a grade switch picks the
 * grade listed; typing searches every grade, by code or words. `noneLabel`
 * adds a first option that clears the value. To pick several, use
 * `StandardMultiPicker`.
 */
function StandardPicker({
  standards,
  value,
  onValueChange,
  defaultGrade,
  onGradeChange,
  placeholder = "Choose a standard…",
  noneLabel,
  disabled = false,
  loading = false,
  id,
  "aria-label": ariaLabel,
  className,
}: {
  standards: StandardOption[]
  value?: string | null
  onValueChange?: (code: string | null) => void
  /** The grade listed when nothing is chosen, e.g. the last one used; else the first grade */
  defaultGrade?: number
  /** A grade was switched to, or a standard of that grade chosen */
  onGradeChange?: (grade: number) => void
  placeholder?: string
  noneLabel?: string
  disabled?: boolean
  /** The standards are loading; disables the trigger */
  loading?: boolean
  id?: string
  "aria-label"?: string
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const chosen = standards.find((s) => s.code === value)
  const [grade, setPickedGrade] = useListedGrade(
    standards,
    chosen?.grade,
    defaultGrade
  )

  // Each opening starts on the value's grade with an empty search
  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (!next) setPickedGrade(undefined)
  }

  const choose = (code: string | null) => {
    const picked = standards.find((s) => s.code === code)
    if (picked) onGradeChange?.(picked.grade)
    onValueChange?.(code)
    changeOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button
          data-slot="standard-picker"
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          disabled={disabled || loading}
          className={cn(
            "h-auto min-h-9 w-full justify-between py-2 font-normal",
            className
          )}
        >
          <span
            className={cn(
              "flex min-w-0 items-start gap-2 text-left",
              !chosen && "text-muted-foreground"
            )}
          >
            <TargetIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {chosen ? (
              <span className="min-w-0 whitespace-normal">
                <span className="block font-medium">{chosen.code}</span>
                <span className="line-clamp-2 text-xs text-muted-foreground">
                  {chosen.text}
                </span>
              </span>
            ) : (
              <span className="truncate">
                {loading
                  ? "Loading standards…"
                  : noneLabel && value === null
                    ? noneLabel
                    : placeholder}
              </span>
            )}
          </span>
          <ChevronsUpDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Standards"
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-80 p-0"
      >
        <StandardList
          standards={standards}
          isChosen={(code) => code === value}
          onChoose={choose}
          grade={grade}
          onGradeSwitch={(g) => {
            setPickedGrade(g)
            onGradeChange?.(g)
          }}
          noneLabel={noneLabel}
          noneChosen={!value}
        />
      </PopoverContent>
    </Popover>
  )
}

/**
 * Searchable multi-select of content standards, for a session that works on
 * more than one. Same list as `StandardPicker` (domains, grade switch,
 * search across grades); the list stays open while picking. Chosen
 * standards are listed under the trigger in the order picked, each with its
 * code, text and a remove button. `standardLabel` names the set everywhere
 * it shows, e.g. "CCSS 7.RP.2a".
 */
function StandardMultiPicker({
  standards,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  standardLabel = "CCSS",
  defaultGrade,
  onGradeChange,
  placeholder,
  disabled = false,
  loading = false,
  id,
  "aria-label": ariaLabel,
  className,
}: {
  standards: StandardOption[]
  /** The chosen standards' codes, in the order picked */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (codes: string[]) => void
  /** The standard set's name, shown in the trigger and before each code */
  standardLabel?: string
  /** The grade listed first, e.g. the last one used; else the first chosen standard's, else the first grade */
  defaultGrade?: number
  /** A grade was switched to, or a standard of that grade chosen */
  onGradeChange?: (grade: number) => void
  /** Trigger text with nothing chosen; defaults to "Choose {standardLabel} standards…" */
  placeholder?: string
  disabled?: boolean
  /** The standards are loading; disables the trigger */
  loading?: boolean
  id?: string
  /** Accessible name when there's no visible <label htmlFor={id}> */
  "aria-label"?: string
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  })
  const chosen = value
    .map((code) => standards.find((s) => s.code === code))
    .filter((s): s is StandardOption => Boolean(s))
  const [grade, setPickedGrade] = useListedGrade(
    standards,
    defaultGrade === undefined ? chosen[0]?.grade : undefined,
    defaultGrade
  )

  const toggle = (code: string | null) => {
    if (code === null) return
    const picked = standards.find((s) => s.code === code)
    if (picked && !value.includes(code)) onGradeChange?.(picked.grade)
    setValue(
      value.includes(code) ? value.filter((c) => c !== code) : [...value, code]
    )
  }

  return (
    <div
      data-slot="standard-multi-picker"
      className={cn("flex flex-col gap-2", className)}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-label={ariaLabel}
            aria-expanded={open}
            disabled={disabled || loading}
            className="w-full justify-between font-normal"
          >
            <span
              className={cn(
                "flex min-w-0 items-center gap-2",
                chosen.length === 0 && "text-muted-foreground"
              )}
            >
              <TargetIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">
                {loading
                  ? "Loading standards…"
                  : chosen.length === 0
                    ? (placeholder ?? `Choose ${standardLabel} standards…`)
                    : `${chosen.length} ${standardLabel} ${chosen.length === 1 ? "standard" : "standards"}`}
              </span>
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          aria-label={`${standardLabel} standards`}
          align="start"
          className="w-(--radix-popover-trigger-width) min-w-80 p-0"
        >
          <StandardList
            standards={standards}
            isChosen={(code) => value.includes(code)}
            onChoose={toggle}
            grade={grade}
            onGradeSwitch={(g) => {
              setPickedGrade(g)
              onGradeChange?.(g)
            }}
          />
        </PopoverContent>
      </Popover>

      {chosen.length > 0 && (
        <ul
          aria-label={`Chosen ${standardLabel} standards`}
          className="flex flex-col gap-1.5"
        >
          {chosen.map((s) => (
            <li
              key={s.code}
              className="flex items-start gap-2 rounded-lg border border-border px-2.5 py-2"
            >
              <Badge variant="secondary" className="shrink-0 tabular-nums">
                {standardLabel} {s.code}
              </Badge>
              <span className="line-clamp-2 min-w-0 flex-1 text-xs text-muted-foreground">
                {s.text}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Remove ${standardLabel} ${s.code}`}
                disabled={disabled}
                onClick={() => toggle(s.code)}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * Keeps the list's order: an item matches when it contains every word typed
 * (code or text), and all matches score the same so none jump ahead.
 */
function matchesEveryWord(value: string, search: string) {
  const haystack = value.toLowerCase()
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
    ? 1
    : 0
}

export { StandardMultiPicker, StandardPicker }
