import * as React from "react"

import { cn } from "@/lib/utils"
import { studentNamePattern } from "@/components/slai/lib/student-names"
import { NamedText } from "@/components/slai/named-text"

/**
 * Renders generated summary text: lines starting with "-", "*" or "•"
 * become a bullet list, everything else a paragraph. `studentNames` show in
 * bold. Shared by the live
 * summary, earlier phases and the session review summary.
 */
function SummaryText({
  text,
  studentNames,
  className,
}: {
  text: string
  /** Shown in bold where the text mentions them, also by first name */
  studentNames?: string[]
  className?: string
}) {
  const names = React.useMemo(
    () => studentNamePattern(studentNames),
    [studentNames]
  )
  const blocks: Array<{ type: "p" | "ul"; lines: string[] }> = []
  for (const raw of text.split("\n")) {
    const line = raw.trim()
    if (!line) continue
    const bullet = line.match(/^[-*•]\s+(.*)$/)
    const last = blocks[blocks.length - 1]
    if (bullet) {
      if (last?.type === "ul") last.lines.push(bullet[1])
      else blocks.push({ type: "ul", lines: [bullet[1]] })
    } else {
      blocks.push({ type: "p", lines: [line] })
    }
  }

  return (
    <div
      data-slot="summary-text"
      className={cn(
        "flex flex-col gap-2 text-sm leading-relaxed text-foreground",
        className
      )}
    >
      {blocks.map((block, index) =>
        block.type === "ul" ? (
          <ul key={index} className="flex list-disc flex-col gap-1 pl-5">
            {block.lines.map((line, i) => (
              <li key={i}>
                <NamedText text={line} names={names} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index}>
            <NamedText text={block.lines[0]} names={names} />
          </p>
        )
      )}
    </div>
  )
}

export { SummaryText }
