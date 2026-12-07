import type { Meta, StoryObj } from "@storybook/react-vite"

import { AppShell } from "@/components/slai/app-shell"
import type { StudentProgressData } from "@/components/slai/lib/student-progress"
import { StudentProgressView } from "@/components/slai/student-progress-view"
import { PageBreadcrumb } from "@/components/patterns/page-breadcrumb"
import { CLASS_NAME, PageSidebar } from "./_page-fixtures"
import { ROSA_EARLY, ROSA_PROGRESS } from "./_student-fixtures"

/**
 * A class student's page, opened from their name on the class's Students
 * page. It shows what the app has today; WIDA and academic language over
 * time and follow-ups are in **SLAI/StudentProgressView**.
 */
function StudentProgressPage({ student }: { student: StudentProgressData }) {
  return (
    <AppShell
      sidebar={<PageSidebar activeRoster={CLASS_NAME} />}
      title={
        <PageBreadcrumb
          items={[
            { label: CLASS_NAME },
            { label: "Students", href: "#" },
            { label: student.name },
          ]}
        />
      }
    >
      <StudentProgressView
        className="min-h-0 flex-1 p-(--shell-gap)"
        student={student}
        standardLabel="CCSS"
      />
    </AppShell>
  )
}

const meta: Meta = {
  title: "SLAI/Pages/StudentProgress",
  parameters: { layout: "fullscreen" },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: () => <StudentProgressPage student={ROSA_PROGRESS} />,
}

/** Before any standards check: talk time and the first thing they said. */
export const Early: Story = {
  render: () => <StudentProgressPage student={ROSA_EARLY} />,
}
