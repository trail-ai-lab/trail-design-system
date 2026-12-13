"use client"

import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer"
import {
  SideDrawer,
  SideDrawerContent,
  SideDrawerHeader,
  SideDrawerBody,
} from "@/components/patterns/side-drawer"
import {
  LanguageSettingsForm,
  type LanguageSettingsValue,
} from "@/components/slai/language-settings-form"
import type { LanguageOptions } from "@/components/slai/lib/language-option"

/**
 * Side panel for changing language settings on an active session.
 */
function LanguageSettingsSheet({
  open,
  defaultOpen,
  onOpenChange,
  value,
  defaultValue,
  onValueChange,
  languages,
  spokenLanguages,
  translationLanguages,
  showProfanityFilter,
  description = "Changes may take up to 5 minutes to apply to active recordings.",
  children,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  value?: LanguageSettingsValue
  defaultValue?: LanguageSettingsValue
  onValueChange?: (value: LanguageSettingsValue) => void
  /** Language lists, passed to `LanguageSettingsForm` */
  languages?: LanguageOptions
  spokenLanguages?: LanguageOptions
  translationLanguages?: LanguageOptions
  showProfanityFilter?: boolean
  /** Line under the title */
  description?: string
  /** Optional trigger, e.g. <DrawerTrigger asChild><Button/></DrawerTrigger> */
  children?: React.ReactNode
}) {
  return (
    <SideDrawer
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {children}
      <SideDrawerContent>
        <SideDrawerHeader>
          <DrawerTitle>Language settings</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </SideDrawerHeader>
        <SideDrawerBody>
          <LanguageSettingsForm
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
            languages={languages}
            spokenLanguages={spokenLanguages}
            translationLanguages={translationLanguages}
            showProfanityFilter={showProfanityFilter}
          />
        </SideDrawerBody>
      </SideDrawerContent>
    </SideDrawer>
  )
}

export { LanguageSettingsSheet }
