import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"

import { AppShell } from "@/components/slai/app-shell"
import {
  GlobalSearch,
  useSearchShortcut,
  type SearchResult,
} from "@/components/slai/global-search"
import { PageSidebar } from "./_page-fixtures"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"

const RESULTS: SearchResult[] = [
  {
    id: "1",
    className: "Grade 4 Science",
    sessionName: "Period 3 — Aug 21",
    groupName: "Group 1",
    speaker: "Liam",
    snippet: "Gravity pulls the ball down the ramp, so it speeds up.",
    timestamp: "3:40 PM",
  },
  {
    id: "2",
    className: "Grade 4 Science",
    sessionName: "Period 3 — Aug 21",
    groupName: "Group 1",
    speaker: "Mateo",
    snippet: "Si subimos la rampa, la pelota va más rápido.",
    timestamp: "3:41 PM",
  },
]

function GlobalSearchPage() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  useSearchShortcut(() => setOpen((value) => !value))

  return (
    <AppShell
      sidebar={<PageSidebar />}
      title={<PageBreadcrumb items={[{ label: "Search" }]} />}
      onSearch={() => setOpen(true)}
    >
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        Click Search or press ⌘K.
      </div>
      <GlobalSearch
        open={open}
        onOpenChange={setOpen}
        query={query}
        onQueryChange={setQuery}
        results={query.trim().length >= 2 ? RESULTS : []}
      />
    </AppShell>
  )
}

const meta: Meta = {
  title: "SLAI/Pages/GlobalSearch",
  parameters: { layout: "fullscreen" },
}

export default meta
type Story = StoryObj

export const Default: Story = { render: () => <GlobalSearchPage /> }
