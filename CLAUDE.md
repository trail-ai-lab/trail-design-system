# Trail Design System - Claude Code Rules

## Purpose & Scope

- This is the shared design system for every TRAIL lab tool. All tools should look consistent and follow the same structure; layouts vary with each tool's needs, but the overall feel stays the same.
- Current consumers: the **Lab Website** (`src/components/lab-website/`, already built on this system), **SLAI** (`src/components/slai/`, the first tool designed) and **Clue AI** (`src/components/clue-ai/`). More tools will follow and most of what they need will be shared. (Other `src/components/{tool}/` folders exist but are not in active scope.)
- Structure it like a standard design system: foundations (tokens) → primitives (`ui/`) → shared patterns (`patterns/`) → tool-specific components (`{tool}/`) → page stories. When a pattern appears in two places (e.g. Lab Website and SLAI, or two SLAI screens), promote it to `patterns/` instead of duplicating it.

## Visual Direction

- `src/components/blocks/preview` and `blocks/preview-02` are unmodified shadcn examples and the visual bar for the whole system: aim for the same polish and consistency.
- Use them as inspiration only: reach for the same `ui/` primitives they compose (Card, CardHeader/CardAction, Table, Badge, Avatar, Field, Empty, …) and match their hierarchy, spacing and density — rebuilt with semantic tokens.
- NEVER modify anything under `blocks/` or the content of its stories (`stories/_preview/**`, shown in Storybook under **Preview**: Showcase 01/02, Blocks 01/02), never import from it, and never copy its raw class strings. Only story titles/organization may change.

## Platform & Releases (decided 2026-10-07)

- **Brand:** red is the primary color (TRAIL lab theme). Use it the way shadcn uses `--primary`: main call-to-action buttons, active/selected states, focus and links. Don't use red to express meaning (that's `destructive`/status tokens); destructive actions are distinguished by their `destructive` variant and a confirmation step.
- **Platform:** latest versions only — React 19, current Next.js, Tailwind CSS v4, current Storybook. No React 18 / older Next support; tools upgrade to match.
- **Releases:** consumers install from git tags (`github:trail-ai-lab/trail-design-system#vX.Y.Z`). Semver since `1.0.0`, per [VERSIONING.md](VERSIONING.md): the tag must equal `package.json` `version`; tags are never moved or deleted. Record every change in CHANGELOG.md under `## Unreleased`, in the section matching its bump (`Major Changes` with _Migrate:_ notes, `Minor Changes`, `Deprecated`, `Patch Changes`). When unsure whether a change is breaking, treat it as major.

## SLAI Product Model

- Object model, used in every label, prop and type: **Class** (Physics) → **Session** (one class meeting, e.g. "Period 3 — Aug 21") → **Group** → **Recording**. **Sources** are recordings outside a session (quick recordings, uploaded audio); in copy they are "Recordings" ("Add recording" nav, "Recordings" sidebar group) — `source` stays only in code identifiers. PDF upload is off in the UI; `SidebarSource.type: "pdf"` remains for legacy rows.
- SLAI has two modes with different priorities:
  - **Live** (nav item "Live session", page stories `SLAI/Pages/Live`) — used during class: watching groups, live transcript, quick summary/Q&A. Glanceable and low-friction. The nav item shows a "Running" marker while a session runs.
  - **Session review** (opened from the sidebar's "Classes" tree, page stories `SLAI/Pages/Session`) — used after class: recordings, one transcript (its Speakers switch shows who spoke), goal verdicts and WIDA levels, summary, Q&A. Deeper analysis.
- Keep the two modes structurally consistent:
  - Layout: tabs on the left (Goals, Summary, Q&A, then Activity when there is one), opening on the first; the transcript on the right, open by default. The toolbar's "Transcript" toggle and the close button in the transcript's header hide it, and the left panel then fills the page. "All groups" in Session review has no transcript, so no toggle.
  - Recording time is per group: in Live it sits beside the transcript title (`TranscriptGroup.recordedSeconds`, pauses excluded) — no session-wide timer in the toolbar. A single-recording page (quick recording) keeps its `RecordingTimer compact` in the toolbar. Timing never goes in the breadcrumb title.
  - Page titles use `PageBreadcrumb`; page stories use the shared `PageSidebar` from `stories/slai/_page-fixtures.tsx`.
- Irreversible or disruptive actions (end session, delete, discard, reset an invite link) always go through `ConfirmDialog` / `DeleteConfirmDialog`.
- Copy is sentence case everywhere (nav, titles, buttons, tabs).

## Clue AI Product Model

- Object model: **Case** (the Harpe murder) → **Suspect** → **Summary sentence**. Two players (a **team**, paired in a session by code) check an AI's summary of each suspect sentence by sentence against its source (**evidence**), mark each one, then give a **verdict** (guilty / inconclusive, plus a **motive** when guilty). The case ends with the **final call** (murderer + motive).
- Classifications are always the three in `lib/case.ts` (`CLASSIFICATIONS`): Accurate = `success`, Misrepresentation = `warning`, Hallucination = `destructive`, each with its icon so color is never the only cue. Shown picked with `ClassificationPicker`, read-only with `ClassificationBadge`, and as a highlighter tint on the sentence.
- Layout of every working screen (investigate, compare, answer key): the summary (and the verdict under it) on the left, the open source in `EvidencePanel` on the right — mirroring SLAI's AI-left / content-right split. Phase timers (`PhaseTimer`) and `TeamStatus` sit in the `AppShell` toolbar, never in the breadcrumb.
- **Red is not progress.** The brand red is also "Hallucination", so Clue AI keeps it for that and the main call to action only: progress bars, meters, timers and your own chat bubbles are `foreground`; a primary button that can't be pressed yet uses `notYetClassName` (grey, not faded red). AI suggestions get equal-weight Accept / Keep mine buttons so the UI doesn't nudge players.
- The right-hand side of a working screen is `CasePanels`: a column (tabs when there's more than one panel) on large screens, a pinned bar that opens a drawer on phones.
- Sherlock (the narrator) speaks through `SherlockNote` — briefings, nudges and feedback — never as a card title or toast.
- **Play modes** (`PlayMode`): solo, with a friend, or with an AI teammate (`PlayModeForm`). The AI teammate is a `Player` with `isAi` — `PlayerAvatar` gives it the bot mark and `AiTag`, everywhere a player shows. Each behavior (`AiPartnerBehavior`: `defensive` marks every summary sentence accurate and defends it; `reasonable` weighs the evidence and concedes) is its own named teammate — Quinn and Riley in the stories — and the player picks one by name in `PlayModeForm` (`aiTeammates`). Teammates look identical and share one description, so nothing on screen says which is which; shuffle their order per player. Players play once, so no one meets both. The behavior is revealed only in `PartnerDebriefCard` after the case.
- AI deliberation: `ReconcileCard` on the left with the AI's `rationales` (reasoning + `CitedDocuments`) under its picks and a Discuss button per sentence; the right column is `CasePanels` — "Chat with {name}" (`PartnerChatPanel`) and "Source" (`EvidencePanel`). The AI can propose team answers (Accept / Keep mine) but never submit them; the person has the final say.
- **All chrome text comes from `useClueAiLabels()`** (`lib/labels.tsx`): titles, buttons, placeholders, aria-labels, sr-only text, tooltips and defaults. Never hardcode an English string in a Clue AI component — add it to `ClueAiLabels` and `defaultClueAiLabels` instead (a function of one object argument when it needs values; return `React.ReactNode` only when part of it is emphasized). Apps translate by wrapping in `ClueAiLabelsProvider` with partial overrides. `CLASSIFICATIONS` / `VERDICTS` / `AI_PARTNER_BEHAVIORS` stay for tone and icon; read their text from the labels.
- Page stories use `CasePage` from `stories/clue-ai/_page-shell.tsx` and the shared fixtures in `_case-fixtures.tsx` (AI teammate data in `_ai-partner-fixtures.tsx`).

## Component Rules

- NEVER use raw Tailwind color classes: bg-blue-500, text-gray-600, border-gray-200
- ALWAYS use semantic classes: bg-primary, text-muted-foreground, border-border
- Layout and spacing classes are fine: p-4, gap-2, flex, grid, w-full
- Check src/components/ui/ before building any new component
- Check src/components/patterns/ before building tool-specific components

## New Components

- Shadcn components go in src/components/ui/ (installed via CLI only, never manually). Update them all with `pnpm ui:update` (or `pnpm ui:update <name>`), then review `git diff src/components/ui`. Everything imports `cn` from `@/lib/utils` — it's configured with Trail's scales; never import from `cn`, `clsx` or `tailwind-merge` directly.
- Shared patterns (used across tools) go in src/components/patterns/
- Tool-specific components go in src/components/{tool}/
- Every new component must have a corresponding story in stories/{namespace}/
- Placeholder tool folders (`aibat`, `bias-audit`, …) have no package entry; when a tool gets its first component, add it to `tsup.config.ts` and `package.json` `exports`

## Composition Patterns (one shape per job)

- **Single-task forms** (new session, add recording, group setup, auth, recording): `Card` → `CardHeader` (`CardTitle`, then `CardDescription` — never above it) → `CardContent` with `FieldGroup` → `CardFooter` with one full-width, default-size primary action. Optional fields say "— optional"; no asterisks.
- **Page frames:** single-card task pages center the card vertically and horizontally (`flex items-center-safe justify-center overflow-y-auto p-(--shell-gap)`; `-safe` keeps tall cards scrollable), forms `max-w-lg` (except SLAI's teacher forms, New session and Add recording: full width from the top, two columns, the action right-aligned); student (phone) screens `max-w-sm`, centered the same way. Content areas pad with `--shell-gap`.
- **Card headers** are text only (`CardTitle` + `CardDescription`) — no icon tiles above the title.
- **Headings** use the type scale by role: page title `text-h2 md:text-h1` (marketing `md:text-display`, home hero `lg:text-hero`), section `text-h2 md:text-h1`, subsection and dialog/auth card titles `text-h3`, card titles default `CardTitle`.
- **Status cards** (loading, saving, saved, failed, pending — anything without a form) follow the Showcase's "Syncing your accounts": `Card` → `CardContent className="p-0"` → `Empty className="p-4"` with icon → title → description → actions. Never a `CardTitle` above an icon.
- **Empty states:** always `Empty` (`EmptyMedia variant="icon"` + `EmptyTitle` + `EmptyDescription`, actions in `EmptyContent`). Inside a listbox (cmdk), render states outside the list — only options belong in it.
- **Errors:** inline → `Alert variant="destructive"`; blocking → `Empty` with `EmptyMedia` tinted `bg-destructive/10 text-destructive`. Status icons outside an `Empty` use `IconTile` (`destructive` / `success` variants).
- **Scroll containers:** `Card`'s ring and shadow (and focus rings) paint outside the box, so any `overflow-*-auto` box clips them where its content sits flush. Give the scroller an inset on every edge content can touch — `p-1`, or `-mx-1 px-1` / `-mt-1 pt-1` to keep alignment. A horizontal scroller clips vertically too. Make the scroller `relative` when it holds `sr-only` text, which otherwise escapes it and stretches the page.
- **No nesting:** a card never renders inside another card — give the inner one an `embedded` variant. A dialog's title isn't repeated in its body.
- **Select items** always sit inside a `SelectGroup` (it carries the list's padding; `SelectContent` has none), as in the Showcase. An action item at the end ("+ New class") goes in its own `SelectGroup` after a `SelectSeparator`.
- **Label–value facts** (a recording's name/duration/size, event details) use `DetailList` — not a hand-rolled `dl` grid.
- **People in lists** get an `Avatar size="sm"` (or `PersonRow`); color dots only where color is the key (speaker mapping).
- **Goals, Summary, Q&A and Transcript:** in both Live and Session review, Goals (`GoalsPanel`), Summary (`SummaryCard`) and Q&A (`SessionChatCard`) are the left panel's tabs, in that order; with no goal on, there's no Goals tab and Summary is first. The transcript is the right panel behind a default (`outline`) "Transcript" `PanelToggle`, pressed by default, and gets `onClose` (a `PanelCloseButton` in its header). Showing a cited line opens the transcript if it's closed and leaves the left tab as it is. Live summarizes only since the last check-in or summary; the whole-session "Summarize" is in Session review only. `SummaryQaPanel` is deprecated.
- **AI answers show their grounding:** every Q&A answer says what it drew on with a badge above it ("Transcript" / "Transcript + curriculum", `ChatMessage.grounding`), and every piece of evidence can be opened — transcript passages (`TranscriptEvidenceRow`, with their translation; the same row lists students' quotes in Goals) jump to the transcript, course-material passages open the cited excerpt in a popover (prose, not a code block). What new answers draw on is picked in the row under the Q&A input: materials line on the left, `GroundingPicker`-style ghost dropdown on the right (curriculum off by default). No "AI can make mistakes" disclaimer; the grounding and openable evidence do that job.

## Component API Conventions (Radix/shadcn style)

- **Controlled values:** `value` / `defaultValue` / `onValueChange` — never `onChange` for a component's value (`onChange` is only for native inputs passed through). Both `value` and `onValueChange` are optional; without `value` the component manages its own state from `defaultValue`.
- **Open state:** `open` / `defaultOpen` / `onOpenChange`, all optional, on every dialog, sheet, popover and menu-like component.
- **Events:** `on<Event>` for things that happen (`onSubmit`, `onDelete`, `onSelectStudent`); `on<Prop>Change` only for controlled props.
- **Async:** `loading` (boolean) for one in-flight operation. A component with several phases takes a `status` union instead (`"idle" | "sending" | "sent"`, `"connecting" | "stopping"`), never `pending` or ad-hoc booleans.
- **Booleans** describing a component's own state read as `isX` (`isActive`, `isSelected`, `isLatest`); domain data fields stay plain (`active`, `selected`) — see below.
- **Roots:** every component renders `data-slot="<component-name>"` on its root element (styling hook, matching `ui/`) and accepts and merges `className`.
- **Accessibility is part of the API:** icon-only buttons take an `aria-label`; any `role="combobox"` trigger needs a `<label htmlFor>` or `aria-label` (comboboxes don't take their name from content); IDs come from `React.useId()`, never hard-coded; streaming content (live transcript, chat, summaries) is a live region.

## Prop Naming

- `size` props: draw from Button's canonical scale (`xs | sm | default | lg | icon | icon-xs | icon-sm | icon-lg`, exported as `ButtonSize` from `src/lib/types.ts`). Use `Extract<ButtonSize, ...>` for the subset a component needs — never invent a new size name (e.g. `md`).
- `variant` is the standard name for "which visual/structural variant" of a component — not `kind`, `type`, or other synonyms (see `insight-callout.tsx`, `resource-card.tsx`). Domain data may still use `type`/`kind` for what a thing _is_ (`SidebarSource.type: "audio" | "pdf"`, `SidebarItemTarget.kind`).
- lab-website "card" components (`EventCard`, `PersonCard`, `ResearchCard`, `ResourceCard`, `EventDetail`, `PersonProfile`) take a single data-object prop named after the domain it represents (`event`, `person`, `research`, `resource`) — not a generic name like `item` or `data`.
- Every lab-website component accepts and forwards a `className` prop, matching `ui/` and `slai/`.
- "Is this the active one" uses `isActive` for component props (`SidebarMenuButton`, `SidebarMenuSubButton`, `StepNumber`) and `active` for data fields on domain interfaces (`SwitcherGroup.active`, `SidebarPeriod.active`, `TranscriptGroup.active`) that get read into `isActive` at render time. This split is intentional — keep it.
- "An async operation is in flight" uses `loading` (`SummaryCard.loading`, `SessionChatCard.loading`) — not `thinking`, `pending`, or other synonyms.
- Radix `asChild?: boolean` props intersect the shared `AsChildProp` type from `src/lib/types.ts` rather than redeclaring the field inline.
- Overlay `sideOffset` follows the shadcn defaults: `4` for Popover and DropdownMenu, `6` for Combobox, `0` for Tooltip (its arrow's position math assumes a flush relationship with the trigger). Don't override them per instance.

## Token Rules

- All colors must come from CSS variables in src/tokens/globals.css
- Never hardcode hex values, rgba, or hsl values directly in components
- Never modify globals.css — it is generated from the shadcn preset (components.json) and only ever replaced by regenerating it. After regenerating, delete its Google Fonts `@import url(...)` line: that import lives at the top of `styles.css` (an @import after other rules breaks Next.js builds). Everything Trail adds or adjusts lives in hand-maintained files imported after it (all bundled by `styles.css`):
  - `semantic.css` — meaning colors (`success`/`warning`/`info`), status aliases, contrast fixes to preset values, the full-strength focus ring, `rounded-card`.
  - `scales.css` — type scale, elevation, motion, z-index utilities, reduced-motion handling.
  - `layout.css` — page-chrome spacing (`--shell-*`). `fonts.css` — default font families.
- Use the named scales instead of raw values: type `text-display|h1|h2|h3|title|body|body-sm|label|caption`; elevation `shadow-raised|overlay|modal`; motion `duration-fast|base|slow` + `ease-standard|emphasized`; stacking `z-raised|sticky|overlay|toast`. No arbitrary values (`text-[…]`, `z-[…]`, `shadow-[…]`).
- New color tokens must meet WCAG AA in both themes (4.5:1 for text, 3:1 for UI and focus indicators) — check before adding.
- Each hue carries one meaning: `success` = met/good, `warning` = needs attention, `info` = neutral notice, `destructive` = error/danger/not met. `status-recording|paused|uploaded` are aliases used only for recording state — never borrow them to express a meaning.

## Stories

- Every component must have a Storybook story
- Storybook sidebar: **Foundations** documents tokens (colors, typography, spacing; `stories/foundations/`), **UI** the shadcn primitives, **Patterns** the shared components (`stories/patterns/`), then each tool (**SLAI**, **LabWebsite**), and **Preview** (inspiration only) last. Order is set by `storySort` in `.storybook/preview.ts`.
- Stories must show all variants
- Stories must import globals.css via .storybook/preview.ts (already configured)
- Verify with `pnpm check` (what CI runs): Prettier, TypeScript over src/stories/.storybook, ESLint (incl. the `trail/no-raw-colors` and `trail/no-arbitrary-values` token rules), unit tests and every story rendered in Chromium with axe accessibility checks (`a11y.test: "error"`), then the build.
- An accessibility violation fails the build. Fix it; only if the cause is upstream (a shadcn/Radix/cmdk primitive) or a scheduled redesign, disable that single axe rule on that story file with a comment saying why — never switch a story to `todo`/`off`.
- Storybook runs on Vite (`@storybook/react-vite`) and loads one stylesheet, `.storybook/storybook.css`, mirroring `src/tokens/styles.css` — new token files must be added to both.
