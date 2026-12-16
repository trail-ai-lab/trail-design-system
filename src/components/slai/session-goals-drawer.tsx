"use client"

import * as React from "react"

import { useControllableState } from "@/lib/use-controllable-state"
import { Button } from "@/components/ui/button"
import {
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  SideDrawer,
  SideDrawerBody,
  SideDrawerContent,
  SideDrawerFooter,
  SideDrawerHeader,
} from "@/components/patterns/side-drawer"
import { Spinner } from "@/components/ui/spinner"
import {
  SessionGoalsFields,
  pickStandardsText,
  sessionGoalsResult,
  standardsToPick,
  type SessionGoalsResult,
  type SessionGoalsValue,
} from "@/components/slai/session-goals-fields"

type FieldProps = Omit<
  React.ComponentProps<typeof SessionGoalsFields>,
  "value" | "defaultValue" | "onValueChange" | "disabled" | "className"
>

/**
 * Edit a session's goals during or after class, with the same switches as
 * the new session form (`SessionGoalsFields`): the objective, each standard
 * set's standards and WIDA. Opened from the edit
 * button on `GoalsPanel`'s "Session goals" (`onEditGoals`). Each time it
 * opens, the draft starts from `value`; Save gives `onSave` only the goals
 * switched on (`sessionGoalsResult`), and waits while a standard set is on
 * with no standard picked. Results checked against the old goals
 * go stale: show that with `GoalsPanel`'s `stale` and its "Check again".
 * It slides in from the right (`SideDrawer`), like the other side panels.
 */
function SessionGoalsDrawer({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value,
  onSave,
  loading = false,
  title = "Edit session goals",
  description = "Applies to every group in this session. Check students again to update their results.",
  ...fieldProps
}: FieldProps & {
  /** Element that opens the drawer; omit when controlling `open` yourself */
  trigger?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The session's goals now; the draft starts from them */
  value: SessionGoalsValue
  /** Receives the goals switched on */
  onSave: (goals: SessionGoalsResult, value: SessionGoalsValue) => void
  /** Saving; disables the form */
  loading?: boolean
  title?: string
  description?: string
}) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  return (
    <SideDrawer open={open} onOpenChange={setOpen}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <SideDrawerContent data-slot="session-goals-drawer">
        <SideDrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </SideDrawerHeader>
        {/* Mounted only while open, so the draft starts from `value` each time */}
        {open && (
          <GoalsDraft
            value={value}
            loading={loading}
            fieldProps={fieldProps}
            onCancel={() => setOpen(false)}
            onSave={onSave}
          />
        )}
      </SideDrawerContent>
    </SideDrawer>
  )
}

function GoalsDraft({
  value,
  loading,
  fieldProps,
  onCancel,
  onSave,
}: {
  value: SessionGoalsValue
  loading: boolean
  fieldProps: FieldProps
  onCancel: () => void
  onSave: (goals: SessionGoalsResult, value: SessionGoalsValue) => void
}) {
  const [draft, setDraft] = React.useState(value)
  const toPick = standardsToPick(draft, fieldProps)
  return (
    <>
      <SideDrawerBody className="overflow-x-hidden">
        <SessionGoalsFields
          {...fieldProps}
          value={draft}
          onValueChange={setDraft}
          disabled={loading}
        />
      </SideDrawerBody>
      <SideDrawerFooter className="flex-row flex-wrap items-center justify-end">
        {toPick.length > 0 && (
          <p role="status" className="w-full text-sm text-muted-foreground">
            {pickStandardsText(toPick, "save")}
          </p>
        )}
        <Button variant="outline" disabled={loading} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          disabled={loading || toPick.length > 0}
          onClick={() => onSave(sessionGoalsResult(draft, fieldProps), draft)}
        >
          {loading && <Spinner data-icon="inline-start" />}
          {loading ? "Saving…" : "Save"}
        </Button>
      </SideDrawerFooter>
    </>
  )
}

/** @deprecated Renamed `SessionGoalsDrawer` (it is a side drawer now). */
const SessionGoalsDialog = SessionGoalsDrawer

export { SessionGoalsDrawer, SessionGoalsDialog }
