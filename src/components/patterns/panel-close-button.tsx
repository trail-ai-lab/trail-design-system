"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

/**
 * Closes a panel from its own header, for a panel the toolbar's
 * `PanelToggle` opens again. Goes last in the header, in the top right
 * corner. `aria-label` names the panel, e.g. "Close transcript".
 */
function PanelCloseButton({
  "aria-label": ariaLabel,
  ...props
}: Omit<
  React.ComponentProps<typeof Button>,
  "variant" | "size" | "asChild" | "children"
> & {
  "aria-label": string
}) {
  return (
    <Button
      data-slot="panel-close-button"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={ariaLabel}
      {...props}
    >
      <XIcon />
    </Button>
  )
}

export { PanelCloseButton }
