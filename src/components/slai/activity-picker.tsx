"use client"

import * as React from "react"
import { CheckIcon, CircleSlashIcon, ShapesIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer"
import {
  SideDrawer,
  SideDrawerContent,
  SideDrawerHeader,
  SideDrawerBody,
} from "@/components/patterns/side-drawer"

export interface SessionActivity {
  id: string
  name: string
  description: string
  tags?: string[]
}

/**
 * Selectable list of interactive activities for a session. Always includes
 * a "None" option at the top. Students see the chosen activity alongside
 * the recording controls.
 */
function ActivityPicker({
  activities,
  value = "none",
  onValueChange,
  className,
}: {
  activities: SessionActivity[]
  /** Selected activity id, or "none" */
  value?: string
  onValueChange?: (value: string) => void
  className?: string
}) {
  const options: SessionActivity[] = [
    {
      id: "none",
      name: "None",
      description: "No activity — recording only",
    },
    ...activities,
  ]
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const selectedIndex = Math.max(
    0,
    options.findIndex((activity) => activity.id === value)
  )

  // Radio-group keyboard pattern: arrows move and select, Tab leaves the group.
  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + options.length) % options.length
    onValueChange?.(options[next].id)
    optionRefs.current[next]?.focus()
  }

  return (
    <ItemGroup className={cn("gap-2", className)} role="radiogroup">
      {options.map((activity, index) => {
        const selected = value === activity.id
        return (
          <Item
            key={activity.id}
            asChild
            variant="outline"
            className={cn(
              "cursor-pointer",
              selected && "border-primary bg-primary/5"
            )}
          >
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              ref={(node) => {
                optionRefs.current[index] = node
              }}
              tabIndex={index === selectedIndex ? 0 : -1}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onClick={() => onValueChange?.(activity.id)}
            >
              <ItemMedia variant="icon">
                {activity.id === "none" ? <CircleSlashIcon /> : <ShapesIcon />}
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{activity.name}</ItemTitle>
                <ItemDescription>{activity.description}</ItemDescription>
                {activity.tags && activity.tags.length > 0 && (
                  <span className="mt-1 flex flex-wrap gap-1">
                    {activity.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </span>
                )}
              </ItemContent>
              {selected && <CheckIcon className="size-4 text-primary" />}
            </button>
          </Item>
        )
      })}
    </ItemGroup>
  )
}

/**
 * Side panel wrapping the activity picker.
 */
function ActivityPickerSheet({
  open,
  onOpenChange,
  activities,
  value,
  onValueChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  activities: SessionActivity[]
  value?: string
  onValueChange?: (value: string) => void
  children?: React.ReactNode
}) {
  return (
    <SideDrawer open={open} onOpenChange={onOpenChange}>
      {children}
      <SideDrawerContent>
        <SideDrawerHeader>
          <DrawerTitle>Activities</DrawerTitle>
          <DrawerDescription>
            Choose an interactive activity for this session. Students will see
            it alongside the recording controls.
          </DrawerDescription>
        </SideDrawerHeader>
        <SideDrawerBody>
          <ActivityPicker
            activities={activities}
            value={value}
            onValueChange={onValueChange}
          />
        </SideDrawerBody>
      </SideDrawerContent>
    </SideDrawer>
  )
}

export { ActivityPicker, ActivityPickerSheet }
