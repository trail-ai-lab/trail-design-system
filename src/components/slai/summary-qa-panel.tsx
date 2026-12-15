"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SessionChatCard } from "@/components/slai/session-chat"
import { SummaryCard } from "@/components/slai/summary-card"

export type SummaryQaTab = "summary" | "qa"

/**
 * Q&A and Summary as tabs in one panel, Q&A first and open by default.
 *
 * @deprecated Live and Session review show them apart: `SessionChatCard` on
 * the left behind a "Q&A" `PanelToggle`, and `SummaryCard` as a tab beside
 * Goals and Transcript.
 */
function SummaryQaPanel({
  summary,
  chat,
  value,
  defaultValue = "qa",
  onValueChange,
  className,
}: {
  /** Props for the Summary tab's SummaryCard */
  summary: React.ComponentProps<typeof SummaryCard>
  /** Props for the Q&A tab's SessionChatCard */
  chat: React.ComponentProps<typeof SessionChatCard>
  value?: SummaryQaTab
  defaultValue?: SummaryQaTab
  onValueChange?: (value: SummaryQaTab) => void
  className?: string
}) {
  return (
    <Tabs
      data-slot="summary-qa-panel"
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as SummaryQaTab)}
      className={cn("min-h-0", className)}
    >
      <TabsList className="w-full">
        <TabsTrigger value="qa">Q&amp;A</TabsTrigger>
        <TabsTrigger value="summary">Summary</TabsTrigger>
      </TabsList>
      <TabsContent value="qa" className="min-h-0">
        <SessionChatCard {...chat} className={cn("h-full", chat.className)} />
      </TabsContent>
      <TabsContent value="summary" className="min-h-0">
        <SummaryCard {...summary} className={cn("h-full", summary.className)} />
      </TabsContent>
    </Tabs>
  )
}

export { SummaryQaPanel }
