"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
} from "@/components/ui/drawer"

/**
 * A panel that slides in from the side of the screen: shadcn's `Drawer`
 * (vaul) opened from the right by default. Every side panel uses it
 * (invite students, language settings, course materials, session goals, the
 * mobile site menu). Compose
 * it like a Drawer: `SideDrawerContent` → `SideDrawerHeader` (`DrawerTitle`,
 * `DrawerDescription`) → `SideDrawerBody` → optional `SideDrawerFooter`.
 * `direction` is the edge it slides in from: `"right"` (default) or `"left"`.
 *
 * It closes from its close button, Escape or a click outside, not by
 * dragging: side panels are full of switches and fields, and vaul's drag
 * captures the pointer, so clicks on those controls would be lost
 * (`handleOnly`; there is no handle on a side drawer).
 */
function SideDrawer({
  direction = "right",
  ...props
}: React.ComponentProps<typeof Drawer>) {
  return <Drawer direction={direction} handleOnly {...props} />
}

/** The panel: full width on phones, `max-w-md` from `sm`, with a close button. */
function SideDrawerContent({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: React.ComponentProps<typeof DrawerContent> & {
  showCloseButton?: boolean
  /** Accessible name of the close button */
  closeLabel?: string
}) {
  return (
    <DrawerContent
      data-slot="side-drawer-content"
      className={cn(
        "gap-0 data-[vaul-drawer-direction=left]:w-full data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=left]:sm:max-w-md data-[vaul-drawer-direction=right]:sm:max-w-md",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DrawerClose asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-6 right-6 bg-secondary"
            aria-label={closeLabel}
          >
            <XIcon />
          </Button>
        </DrawerClose>
      )}
    </DrawerContent>
  )
}

/** Title and description, clear of the close button. */
function SideDrawerHeader({
  className,
  ...props
}: React.ComponentProps<typeof DrawerHeader>) {
  return (
    <DrawerHeader
      data-slot="side-drawer-header"
      className={cn("pr-12", className)}
      {...props}
    />
  )
}

/** The scrolling middle. Inset so focus rings aren't clipped by its edges. */
function SideDrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="side-drawer-body"
      className={cn("min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-4", className)}
      {...props}
    />
  )
}

/** Actions pinned to the bottom, under a border. */
function SideDrawerFooter({
  className,
  ...props
}: React.ComponentProps<typeof DrawerFooter>) {
  return (
    <DrawerFooter
      data-slot="side-drawer-footer"
      className={cn("mt-0 border-t", className)}
      {...props}
    />
  )
}

export {
  SideDrawer,
  SideDrawerContent,
  SideDrawerHeader,
  SideDrawerBody,
  SideDrawerFooter,
}
