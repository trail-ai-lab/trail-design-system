"use client"

import {
  EllipsisVerticalIcon,
  MicIcon,
  PencilIcon,
  Trash2Icon,
  UserPlusIcon,
} from "lucide-react"

import { initials } from "@/lib/format"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { RosterVoiceprint } from "@/components/slai/lib/roster"
import { VoiceprintCell } from "@/components/slai/voiceprint-cell"

/** Another adult who helps in one class and is heard in its recordings. */
export interface ClassroomAide {
  id: string
  /** Shown on their lines in transcripts, with a "Classroom Aide" badge */
  name: string
  /** Left out means no voiceprint yet */
  voiceprint?: RosterVoiceprint
}

/**
 * A class's classroom aides, below its `StudentRosterTable`: adults whose
 * voices are recorded with the students'. A voiceprint helps label their
 * turns "Classroom Aide", so they aren't counted as a student's. Row menus report
 * the aide; the app opens `RenameDialog`, `VoiceprintRecordDialog`
 * (`variant="aide"`) or `DeleteConfirmDialog`.
 */
function ClassroomAidesCard({
  aides,
  klass,
  onAdd,
  onRename,
  onDelete,
  onAddVoiceprint,
  onDeleteVoiceprint,
  getVoiceprintAudioUrl,
  className,
}: {
  aides: ClassroomAide[]
  /** The class's name, used in the description, e.g. "Physics" */
  klass?: string
  /** Shows the Add aide button; ask for a name with `RenameDialog` */
  onAdd?: () => void
  onRename: (aide: ClassroomAide) => void
  /** Confirm with `DeleteConfirmDialog` first */
  onDelete: (aide: ClassroomAide) => void
  /** Records or re-records; opens `VoiceprintRecordDialog` */
  onAddVoiceprint: (aide: ClassroomAide) => void
  /** Confirm with `DeleteConfirmDialog` first */
  onDeleteVoiceprint: (aide: ClassroomAide) => void
  /** Resolves a playable URL when a ready voiceprint's player opens */
  getVoiceprintAudioUrl?: (aide: ClassroomAide) => Promise<string>
  className?: string
}) {
  return (
    <Card data-slot="classroom-aides-card" className={className}>
      <CardHeader>
        <CardTitle>Classroom aides</CardTitle>
        <CardDescription>
          Other adults who talk with students in {klass ?? "this class"}. A
          voiceprint helps mark their turns in recordings as Classroom Aide, so
          they aren't credited to students.
        </CardDescription>
        {onAdd && (
          <CardAction>
            <Button size="sm" variant="outline" onClick={onAdd}>
              <UserPlusIcon data-icon="inline-start" />
              Add aide
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {aides.length > 0 && (
        <CardContent>
          <ul className="flex flex-col divide-y">
            {aides.map((aide) => {
              const hasVoiceprint = aide.voiceprint?.status === "ready"
              return (
                <li
                  key={aide.id}
                  className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
                >
                  <Avatar size="sm">
                    <AvatarFallback>{initials(aide.name)}</AvatarFallback>
                  </Avatar>
                  {/* The voiceprint goes below the name when they don't fit */}
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="min-w-0 flex-auto truncate text-sm font-medium">
                      {aide.name}
                    </span>
                    <VoiceprintCell
                      person={aide}
                      onAdd={onAddVoiceprint}
                      getAudioUrl={getVoiceprintAudioUrl}
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${aide.name} options`}
                      >
                        <EllipsisVerticalIcon />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-52">
                      <DropdownMenuItem onSelect={() => onRename(aide)}>
                        <PencilIcon />
                        Rename
                      </DropdownMenuItem>
                      {hasVoiceprint && (
                        <>
                          <DropdownMenuItem
                            onSelect={() => onAddVoiceprint(aide)}
                          >
                            <MicIcon />
                            Re-record voiceprint
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => onDeleteVoiceprint(aide)}
                          >
                            <Trash2Icon />
                            Delete voiceprint
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => onDelete(aide)}
                      >
                        <Trash2Icon />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              )
            })}
          </ul>
        </CardContent>
      )}
    </Card>
  )
}

export { ClassroomAidesCard }
