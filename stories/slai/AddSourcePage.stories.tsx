import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"

import {
  AddSourceForm,
  type AddSourceFileState,
} from "@/components/slai/add-source-form"
import { AppShell } from "@/components/slai/app-shell"
import { DEFAULT_LANGUAGES } from "@/components/slai/language-settings-form"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { DESTINATION_CLASSES } from "./_destination-fixtures"
import { PageSidebar } from "./_page-fixtures"

function AddSourcePage() {
  const [fileStates, setFileStates] = React.useState<AddSourceFileState[]>()
  return (
    <AppShell
      sidebar={<PageSidebar activeNav="source" />}
      title={<PageBreadcrumb items={[{ label: "Add recording" }]} />}
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-(--shell-gap)">
        <AddSourceForm
          multiple
          className="w-full"
          languageOptions={DEFAULT_LANGUAGES}
          classes={DESTINATION_CLASSES}
          loading={fileStates !== undefined}
          fileStates={fileStates}
          onUploadMany={(files) =>
            setFileStates(
              files.map((_, i) =>
                i === 0
                  ? { status: "ready" }
                  : { status: "uploading", progress: 60 }
              )
            )
          }
        />
      </div>
    </AppShell>
  )
}

const FILES = ["group-1.webm", "group-2.webm"].map(
  (name) => new File(["audio"], name, { type: "audio/webm" })
)

const meta: Meta = {
  title: "SLAI/Pages/AddSource",
  parameters: { layout: "fullscreen" },
  render: () => <AddSourcePage />,
}

export default meta
type Story = StoryObj

export const Default: Story = {}

/** Several files at once: keep them separate, or add them to a class session. */
export const FilesChosen: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')
    if (input) await userEvent.upload(input, FILES)
  },
}

export const Uploading: Story = {
  play: async (context) => {
    await FilesChosen.play?.(context)
    await context.userEvent.click(
      context.canvas.getByRole("button", { name: "Upload 2 recordings" })
    )
  },
}
