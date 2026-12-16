import * as React from "react"

import { splitAtNames } from "@/components/slai/lib/student-names"

/** Text with the students' names in bold (`studentNamePattern`). `start` and
 * `end` show part of it. */
export function NamedText({
  text,
  names,
  start,
  end,
}: {
  text: string
  names?: RegExp
  start?: number
  end?: number
}) {
  return splitAtNames(text, names, start, end).map((part, index) =>
    part.isName ? (
      <strong key={index} className="font-semibold">
        {part.text}
      </strong>
    ) : (
      <React.Fragment key={index}>{part.text}</React.Fragment>
    )
  )
}
