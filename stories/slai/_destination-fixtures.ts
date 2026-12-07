import type { DestinationClass } from "@/components/slai/session-destination-fields"

/** Classes with the ended sessions a recording can join. */
export const DESTINATION_CLASSES: DestinationClass[] = [
  {
    id: "science",
    name: "Grade 4 Science",
    sessions: [
      { id: "science-period-1", name: "Period 1" },
      { id: "science-period-3", name: "Period 3 — Aug 21" },
    ],
  },
  { id: "math", name: "Grade 4 Math", sessions: [] },
]
