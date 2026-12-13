import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import {
  DrawerClose,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  SideDrawer,
  SideDrawerBody,
  SideDrawerContent,
  SideDrawerFooter,
  SideDrawerHeader,
} from "@/components/patterns/side-drawer"

const meta: Meta<typeof SideDrawer> = {
  title: "Patterns/SideDrawer",
  component: SideDrawer,
  tags: ["autodocs"],
}
export default meta

type Story = StoryObj<typeof SideDrawer>

function Example({
  direction,
  defaultOpen,
  footer = true,
}: {
  direction?: "left" | "right"
  defaultOpen?: boolean
  footer?: boolean
}) {
  return (
    <SideDrawer direction={direction} defaultOpen={defaultOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline">Rename group</Button>
      </DrawerTrigger>
      <SideDrawerContent>
        <SideDrawerHeader>
          <DrawerTitle>Rename group</DrawerTitle>
          <DrawerDescription>
            Students see the new name on their recording screen.
          </DrawerDescription>
        </SideDrawerHeader>
        <SideDrawerBody>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="side-drawer-name">Group name</FieldLabel>
              <Input id="side-drawer-name" defaultValue="Group 3" />
            </Field>
          </FieldGroup>
        </SideDrawerBody>
        {footer && (
          <SideDrawerFooter>
            <DrawerClose asChild>
              <Button className="w-full">Save</Button>
            </DrawerClose>
          </SideDrawerFooter>
        )}
      </SideDrawerContent>
    </SideDrawer>
  )
}

/** From the right (default), with a footer action. */
export const Default: Story = {
  render: () => <Example defaultOpen />,
  play: async ({ canvasElement }) => {
    const drawer = within(canvasElement.ownerDocument.body).getByRole("dialog")
    await expect(
      within(drawer).getByRole("button", { name: "Close" })
    ).toBeVisible()
  },
}

/** No footer: changes apply as they're made. */
export const WithoutFooter: Story = {
  render: () => <Example defaultOpen footer={false} />,
}

/** `direction="left"`. */
export const Left: Story = {
  render: () => <Example direction="left" defaultOpen />,
}

/** Closed: a trigger opens it. */
export const WithTrigger: Story = {
  render: () => <Example />,
}
