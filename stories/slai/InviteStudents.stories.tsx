import type { Meta, StoryObj } from "@storybook/react-vite"
import { QrCodeIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DrawerTrigger } from "@/components/ui/drawer"
import {
  InvitePanel,
  InviteStudentsSheet,
} from "@/components/slai/invite-students-sheet"

const JOIN_URL =
  "https://trail.wcer.wisc.edu/slai/student-view?token=mn1pCSGtJnd0ZWC0"

const meta: Meta<typeof InvitePanel> = {
  title: "SLAI/InviteStudents",
  component: InvitePanel,
  tags: ["autodocs"],
  args: { joinUrl: JOIN_URL },
}

export default meta
type Story = StoryObj<typeof InvitePanel>

export const Panel: Story = {
  render: (args) => (
    <div className="w-full max-w-sm">
      <InvitePanel {...args} onGenerateNewLink={() => {}} />
    </div>
  ),
}

export const InSheet: Story = {
  render: () => (
    <InviteStudentsSheet joinUrl={JOIN_URL} onGenerateNewLink={() => {}}>
      <DrawerTrigger asChild>
        <Button variant="outline">
          <QrCodeIcon data-icon="inline-start" />
          Invite students
        </Button>
      </DrawerTrigger>
    </InviteStudentsSheet>
  ),
}

/** With the switch on, students can record their own voiceprints when they join. */
export const WithVoiceSamples: Story = {
  render: () => (
    <InviteStudentsSheet
      joinUrl={JOIN_URL}
      onGenerateNewLink={() => {}}
      voiceSamplesEnabled
      onVoiceSamplesEnabledChange={() => {}}
      voiceSamplesRecorded={12}
      voiceSamplesTotal={28}
    >
      <DrawerTrigger asChild>
        <Button variant="outline">
          <QrCodeIcon data-icon="inline-start" />
          Invite students
        </Button>
      </DrawerTrigger>
    </InviteStudentsSheet>
  ),
}

/** The join link is still being created: placeholders, link actions disabled. */
export const GeneratingLink: Story = {
  args: { joinUrl: undefined },
  render: (args) => (
    <div className="w-full max-w-sm">
      <InvitePanel {...args} onGenerateNewLink={() => {}} />
    </div>
  ),
}
