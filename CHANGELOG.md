# @trail-ai-lab/trail-design-system

All notable changes are recorded here. Versions follow [Semantic Versioning](https://semver.org);
see [VERSIONING.md](VERSIONING.md) for which changes bump which number.

## Unreleased

## 3.18.0

Install with `github:trail-ai-lab/trail-design-system#v3.18.0`.

### Minor Changes

- **The transcript has its own panel.** On SLAI's Live, Session and Recording pages the right panel
  is the transcript, open by default, and the toolbar's "Q&A" toggle is now "Transcript". The left
  panel holds Goals, Summary and Q&A as tabs, in that order, and opens on the first. Clicking a quote
  or a Q&A source shows its line without leaving the tab it's on. Stories: **SLAI/Pages/Live ›
  Close transcript**, **SLAI/Pages/Session**, **SLAI/Pages/Recording**.
- `TranscriptCard` and `DiarizationPanel` `onClose` adds a "Close transcript" button in the header's
  corner. Story: **SLAI/TranscriptCard › Closable**.
- New pattern **`PanelCloseButton`**: closes a panel from its own header, for one a `PanelToggle`
  opens again. Story: **Patterns/PanelCloseButton**.
- **Goals is a card like Summary and Q&A.** `GoalsPanel` has a header: when the results were checked
  under the title, and "Check again" with a scope badge (`scopeLabel`) in the corner, also when the
  results are out of date. It scrolls inside itself, so give it a height (`h-full`) and drop any
  scrolling wrapper. Stories: **SLAI/GoalsPanel**, **SLAI/Pages/Live**, **SLAI/Pages/Session**.
- **Classroom aides.** New `ClassroomAidesCard` lists a class's other adults and their voiceprints,
  below `StudentRosterTable`. `SpeakerRole` takes `"aide"`, and `SpeakerTags`,
  `ContributionPanel` and the transcript cards show a "Classroom Aide" badge (`AIDE_LABEL`) beside
  the aide's name, like "Teacher". `RosterStudent.role` lists an aide in `ContributionPanel`'s
  dropdown as "Pat Morgan (Classroom Aide)".
  `VoiceprintRecordDialog` takes `variant="aide"`, and `RenameDialog` takes `submitLabel`. Stories:
  **SLAI/ClassroomAidesCard**, **SLAI/Pages/ClassStudents**, **With classroom aide** under
  **SLAI/TranscriptCard** and **SLAI/RecordedTranscriptCard**, and **SLAI/Pages/Live**.
- **One "Students only" switch** replaces the "Teacher" switch in `TranscriptCard` and
  `RecordedTranscriptCard`: off by default, it hides the teacher's and classroom aides' lines
  together (`studentsOnly` / `defaultStudentsOnly` / `onStudentsOnlyChange`).
  On the Live page the setting is in the Session menu: `SessionActions` takes `studentsOnly` and
  `onStudentsOnlyChange` ("Students-only transcript"), and a `TranscriptCard` given `studentsOnly`
  without `onStudentsOnlyChange` has no switch, only a "Students only" note in its header while it's
  on. Stories: **SLAI/Pages/Live › Students only**, **SLAI/Shell/SessionActions › With students only**.
- **Students' names are bold** in summaries and Q&A answers: pass `studentNames` to `SummaryCard`,
  `SummaryText` and `SessionChatCard`. First names alone match too. Stories: **SLAI/Pages/Live**,
  **SLAI/SummaryText › With student names**.
- `TranscriptCard` no longer says "Names matched by voice" in its header.
- Evidence in `GoalsPanel` and `SessionChatCard` (`TranscriptEvidenceRow`) starts its language codes
  and words under the quote icon, which now leads the time's line.
- **Live lines no longer change under the reader.** `TranscriptEntry.matching` marks a line voice
  matching hasn't finished with: `TranscriptCard` shows it, and any line after it, as muted text under
  "Identifying speakers…" below the transcript. It joins the transcript once the flag is cleared,
  already split and named. Stories: **SLAI/TranscriptCard › Identifying speakers**, **Identifying
  speakers all groups**, **SLAI/Pages/Live › Identifying speakers**.
- **Evidence looks the same in Goals and Q&A.** New **`TranscriptEvidenceRow`**: a numbered
  transcript passage with its translation below, used for a Q&A answer's sources and for the quotes
  in `StudentInsightCard` (goals, WIDA criteria, cultural connections). Quotes read like the live
  transcript: the time, then the quote and its translation, each after its language's code
  (`StudentEvidence.languageCode`). Stories:
  **SLAI/InsightBlocks › Evidence rows**, **SLAI/StudentInsightCard › Clickable evidence**.
- **Students' evidence opens in the transcript:** `GoalsPanel` and `StudentInsightCard`
  `onEvidenceClick` make each quote a button, like `SessionChatCard` `onSourceClick`. Stories:
  **SLAI/Pages/Live** and **Session › Show evidence in transcript**.
- **Q&A sources read like the live transcript too:** `ChatMessage.sourceDetails`, in the order of
  `sources`, gives each passage its speaker, time, language codes and translation, in the list and
  behind its `[n]`. Story: **SLAI/SessionChat › Source details**.
- **Empty Q&A invites a first question.** `SessionChatCard` with `suggestions` says "Start with one of
  these, or type your own question.", and scrolls when they don't fit. Its text no longer reads "what
  All groups is discussing". Story: **SLAI/SessionChat › Empty**.
- **A session can't start with a standard set on and no standard picked.** `NewSessionForm` (with
  `goalSwitches`) disables "Start session" and says which set needs one; `SessionGoalsDrawer` does the
  same for Save. New `standardsToPick` lists those sets. Story:
  **SLAI/NewSessionForm › Standard not picked**.
- **Live summarizes only since the last check-in or summary.** `SummaryCard` shows the whole-session
  "Summarize" only with `onRegenerate` (Session review); it used to show without a handler too. With
  only `onSummarizeSinceCheckIn` (Live) there is one button, "Summarize since {lastCheckIn}", or
  "Summarize" before there is a `lastCheckIn`. Stories: **SLAI/SummaryCard › With check in / Live first
  summary**.
- **Transcript lines start with their language's code** ("ES …", then "EN …" for the translation):
  `TranscriptEntry.languageCode` and `TranscriptCard` `translationLanguageCode` (also on
  `TranscriptUtteranceRow`), and for lines by speaker `RecordedEntry.languageCode` and
  `RecordedTranscriptCard` `translationLanguageCode`. The code replaces the language's name beside the speaker's; without one
  the row is unchanged. Stories: **SLAI/TranscriptCard › Language codes**,
  **SLAI/RecordedTranscript › Language codes**.
- Transcripts (`TranscriptCard`, `RecordedTranscriptCard`): speakers' names are larger and bolder, so
  they're easier to spot, and translations are italic, like the ones under evidence.

### Deprecated

- `TranscriptCard` and `RecordedTranscriptCard` `showTeacher`, `defaultShowTeacher` and
  `onShowTeacherChange`: use `studentsOnly`, `defaultStudentsOnly` and `onStudentsOnlyChange`, their
  opposites, which cover classroom aides too. The old ones still work.
- `SessionChatCard` `onFeedback`, `ChatMessage.feedback` and `ChatFeedback`: SLAI no longer shows
  thumbs up and down under answers. They still work when passed; leave them out.

### Patch Changes

- `DiarizationPanel`: its header wraps like `TranscriptCard`'s, so the switches no longer squeeze the
  title in a narrow card.
- Showing a line from Goals or Q&A no longer pushes `TranscriptCard`'s header out of sight.
  Screen-reader text in any `ScrollArea` now stays inside the scrolled area.
- `SessionChatCard`: the Copy and "Ask again" icons under an answer are smaller and no longer cut off on
  the left.
- `TranscriptCard`: in a narrow card (beside another panel) the title is no longer squeezed or cut off;
  the switches, "Check in" and group badge move to their own row when they don't fit beside it. Story:
  **SLAI/TranscriptCard › Narrow header**.

## 3.17.0

Install with `github:trail-ai-lab/trail-design-system#v3.17.0`.

### Minor Changes

- **`GoalsPanel` session goals are descriptions only:** the goal card no longer says how many
  students met each goal ("2 of 4 students met it."), how many English learners were scored or how
  many students made a cultural connection; the class overview and student cards still show each
  student's results. The "Applies to every group in this session." line is gone.
- **The new session form always lists every goal:** `SessionGoalsFields` (in `NewSessionForm`
  `goalSwitches` and `SessionGoalsDrawer`) no longer hides the goals behind a "Check students'
  talk" switch. The objective, each standard set and WIDA show with their own switches, still off
  by default. `assessment.enabled` is now true when any goal is on; when it's false, hide the Goals
  tab. Its `description` shows above the goals. Stories: **SLAI/NewSessionForm › Goal switches**,
  **SLAI/Pages/Live › No goals**.
- `SessionGoalCard` `culturalConnections` `students` and `total` are optional: pass `{}` to list
  cultural connections without a tally (as `wida` already does). Its tally props still work.
  Story: **SLAI/SessionGoalCard › Without tallies**.
- **Summary is a tab beside Goals and Transcript; Q&A has the left panel to itself** in the Live,
  Session review and Recording page stories. The toolbar toggle reads "Q&A", uses `PanelToggle`'s
  default `outline` look and starts off. Compose `SessionChatCard` and `SummaryCard` directly.
  Stories: **SLAI/Pages/Live › Open Q&A / Summary**, **SLAI/Pages/Session**,
  **SLAI/Pages/Recording**.
- `SessionActions`: Invite moved after the Session menu, just before End session.
- **WIDA is for every student, not only English learners.** The new session form, the session goals
  drawer and the goal card say so. `StudentProgressView` charts a student's WIDA levels even with
  `isNativeEnglish`.
- `ProgressChart` draws WIDA on its whole scale, levels 1 to 6 (it was set up for 1.5 to 5).
- **`GoalsPanel` without a standard** (only a session objective or WIDA) leaves out the standard column
  and the "CCSS · No verdict" badges. `OverviewStudent.standard` is optional, and `StudentInsightCard`
  takes `hideStandard`. Story: **SLAI/GoalsPanel › Only WIDA**.
- **`EditStudentDialog` no longer asks for language or English learner status:** it has name, other
  spellings and grade. `onSubmit` still sends `language`, `englishLearner` and `isNativeEnglish` as
  they were saved, so an edit never clears them. `StudentRosterTable` drops its "Native English" /
  "English learner" badges and leaves out the Language column when no student has one. Stories:
  **SLAI/EditStudentDialog**, **SLAI/StudentRosterTable › Without languages**.

### Deprecated

- `RosterStudentFields` `language`, `englishLearner` and `isNativeEnglish`: no longer asked for; they
  repeat the student's saved values until the next major.
- `GoalsPanel` `callout` (the blue group note): leave it out; the Summary tab says what the group
  discussed. It works until the next major.
- `SummaryQaPanel`: use `SessionChatCard` for Q&A and `SummaryCard` in a tab. It works until the
  next major.

## 3.16.0

Install with `github:trail-ai-lab/trail-design-system#v3.16.0`.

### Minor Changes

- **Side panels are drawers now.** New **`SideDrawer`** pattern (`SideDrawer`,
  `SideDrawerContent`, `SideDrawerHeader`, `SideDrawerBody`, `SideDrawerFooter`): shadcn's
  `Drawer` from the right (or `direction="left"`), full width on phones and `max-w-md` from `sm`,
  with a close button. It closes by its close button, Escape or a click outside, not by dragging
  (dragging swallowed clicks on the switches inside). `InviteStudentsSheet`,
  `ActivityPickerSheet`, `LanguageSettingsSheet`, `UploadMaterialsSheet` and the lab website
  `Header`'s mobile menu use it; their names and props are unchanged. A trigger passed as
  `children` is now a `DrawerTrigger` (was `SheetTrigger`).
- **New `SessionGoalsDrawer`**, the session goals editor as a side drawer like the other side
  panels (it was a centered dialog). Same props as `SessionGoalsDialog`.
  Live and Session review page stories use it.

- **Teachers record their own voiceprint.** `VoiceprintRecordDialog` `variant="teacher"` (with
  `name`) is the teacher recording themselves: "Record your voiceprint", their own consent box.
  `SlaiSidebar` `onRecordVoiceprint` adds "Record your voiceprint" to the account menu
  ("Re-record your voiceprint" with `hasVoiceprint`). The dialog takes `name` as well as
  `studentName`.
- **Talking points while recording a voiceprint:** `VoiceprintRecordDialog` (teacher recording a
  student, or themselves) now shows the student recorder's prompts while recording: a question that
  moves on by itself or on "New question", or "Read instead" for a passage. Its tips say so.
- **Hide the teacher's turns:** `TranscriptCard` and `RecordedTranscriptCard` show a "Teacher"
  switch when a line's speaker is the teacher (`role: "teacher"`, matched to their voiceprint).
  Their lines show by default; switch it off to hide them (`showTeacher` / `defaultShowTeacher` /
  `onShowTeacherChange`). The teacher is never a student: leave their turns out of
  `StudentInsight`s, speaking counts and goal checks.
- **Play evidence in Session review:** `GoalsPanel` and `StudentInsightCard` `onPlayEvidence` add a
  play button beside each quote's time (goals, WIDA criteria, cultural connections).
  `StudentEvidence.seconds` gives where the quote starts in the recording. `TranscriptQuote` takes
  `onPlay`. Pass it in Session review only; Live has no recording to play.

- **AI answers, citations and progress (shadcn AI Elements).** New primitives `MessageScroller`,
  `Trace`, `Message` and `Bubble` (`pnpm ui:update`; adds the `@shadcn/react` dependency).
  - `ChatRow` (`patterns/chat`) is built on `Message` and `Bubble`, so SLAI's Q&A and Clue AI's
    teammate chat share shadcn's chat look; its props are unchanged. Clue AI's own bubbles stay
    `foreground`, and the teammate's proposal text uses `Bubble variant="muted"`.
  - The Q&A now looks like shadcn's Chat: your questions in a muted bubble (`ChatRow`
    `tone="muted"`), answers as plain text with no avatar, more room between turns, and a Trace
    "Thinking" row (spinner and shimmer) while waiting. The actions under an answer are
    shadcn's: Copy, Good / Bad response (filled when picked), then Ask again.
  - `ChatComposer` is shadcn's Chat composer: a text box (Enter sends, Shift+Enter is a new
    line) with the `toolbar` and a round ↑ send button inside it, the button grey until there's
    something to send. New `footer` for a note under the box; Clue AI's "You have the final
    say" note moves there.
  - `SessionChatCard` keeps the teacher's place: a new question moves to the top with its answer
    below, scrolling up to reread doesn't jump back, and "Scroll to end" returns.
  - Answers cite their evidence inline: `[1]`, `[2]`… in `ChatMessage.content` (sources, then
    materials) become numbers that open the passage, with "Show in transcript" (`onSourceClick`).
    The sources list is numbered to match.
  - Under a finished answer: Copy, "Ask again" (`onRegenerate`) and a rating (`onFeedback`,
    `ChatMessage.feedback`, new `ChatFeedback` type). The latest answer's `ChatMessage.followUps`
    show under it, one click to send.
  - Streaming: `ChatMessage.status: "streaming"` shows an answer as it grows, its actions waiting
    until it's done; `loading` shows a shimmer (`thinkingLabel`, "Reading the transcript…") in
    place of the spinner. `SummaryCard` gets the same: a shimmer while `loading`, and `streaming`
    shows the summary as it's written.
  - New `CheckProgress` (`CheckStep`) lists a long AI job's steps; `GoalsPanel` `progress` shows it
    while a check runs.
  - `SaveRecordingDialog` gains a `processing` phase between upload and done: SLAI's steps
    (`processingSteps`: transcribing, translating, matching voices, summarizing) with
    `CheckProgress`. It can be closed, since processing runs on the server. `onOpenRecording`
    makes "Open recording" the done step's action, with "New recording" beside it. New
    `RecordingProcessingPanel`; `RecordingDonePanel` takes `secondaryActionLabel` /
    `onSecondaryAction`.
    - When a step fails (`status: "error"`), `RecordingProcessingPanel` swaps the spinner for an
      error mark and says the recording is saved, with "Try again" (`onRetry`) and "Open
      recording" (`onOpenRecording`); the dialog passes these as `onRetryProcessing` /
      `onOpenRecording`. The titles are `failedTitle` / `failedDescription`.
    - `doneNote` sets the done step's line, e.g. "Its transcript is ready." when there's no
      summary.
  - A citation number stays on the line of the word before it and the punctuation after it;
    "Show in transcript" closes its popover.

### Deprecated

- `SessionGoalsDialog`: renamed `SessionGoalsDrawer`. The old name still works and renders the
  drawer.

### Patch Changes

- **`StudentInsightCard`: WIDA reasoning on hover.** The collapsed card's WIDA badge now shows
  `widaLevel.reasoning` in a tooltip ("WIDA reasoning"), like the objective's and the standard's
  badges. The open card's WIDA section already shows it with each criterion's reasoning and quotes.
- **`GoalsPanel` layout:** when the results were checked and **Check again** now sit at the top
  (they were under the students), and **Session goals** moved to the bottom, below the students.
  Live's line reads "Checked at 3:49 PM · 1 new line since." without "Final results come from the
  recording after upload.", and the "Live · provisional" badge is gone. The edit button beside
  "Session goals" has a label: **Edit goals** (it was an icon named "Edit session goals"; tests
  that find it by name need the new one). Edit goals and Check again are both small outline
  buttons (Check again was ghost unless Live had new lines).
- `GoalsPanel`'s empty state before the first check reads "Search for evidence of 7.RP.2a"
  (was "Check students against 7.RP.2a"), or "Search for evidence of the session goals".
- `SessionGoalCard` tallies name who they count: "1 of 4 students met it." (was "1 of 4 met
  it."; "student" when there is one).
- **shadcn primitives updated** to the shadcn 4.24.1 registry (`radix-rhea`; the `shadcn`
  dependency is now `^4.24.1`). `InputGroup` no longer shows its focus or invalid ring when the
  focused or invalid control sits in a popover inside the group (e.g. a combobox popup), and
  `Item size="xs"` drops its padding inside Base UI menus as it already did in dropdown menus.
  No API changes.
- `pnpm ui:update` now drops the `"use client"` directive from `src/components/ui/` (the CLI
  added or removed it on every run; `components.json` has `rsc: false`). The build still prepends
  it to every `dist` entry, so nothing changes for consumers.

## 3.15.0

Install with `github:trail-ai-lab/trail-design-system#v3.15.0`.

### Minor Changes

- **Session goals can be edited after the session starts:** `GoalsPanel` `onEditGoals` adds an edit
  button to "Session goals", which opens the new **`SessionGoalsDialog`**: the new session form's
  goal switches (checks on or off, the objective, each standard set's standards, WIDA). The switches
  themselves are the new **`SessionGoalsFields`**, shared with `NewSessionForm` `goalSwitches`, and
  `sessionGoalsResult` gives the goals switched on. After a save, show `stale` with "Check again" to
  re-check students against the new goals. Live and Session review page stories use it.
- **`GoalsPanel` puts the class overview on top**, then alerts, then "Session goals" and the
  students. The goals show before the first check too, and `widaChecks` lists WIDA as a goal before
  any results. `SessionGoalWida.scored` is optional (no tally without it).
- **`SummaryQaPanel` opens on Q&A:** Q&A is now the first tab and the default (`defaultValue`
  `"qa"`); pass `defaultValue="summary"` to open on Summary as before.
- **`SummaryCard`'s "Summarize since {lastCheckIn}" moved up beside Summarize** in the header
  (it was in the footer); "Nothing new since {lastCheckIn}" shows under the title.
- **SLAI/Pages/Live:** no Transcript toggle; the right panel (Goals, Transcript) always shows, and
  "Summary & Q&A" only hides the left one. The **Summary Qa Only** story is removed.
- **`NewSessionForm` can switch goals on per session:** `goalSwitches` turns "Session goals" into
  switches, all off by default: a master "Check students' talk" switch, then one per goal — the
  session objective, each of `standardFrameworks` (its own `StandardMultiPicker` over the
  `standards` with that `framework`), and WIDA speaking levels with `widaChecks`. Only goals switched
  on are sent: control which with `assessment` / `defaultAssessment` / `onAssessmentChange`
  (`SessionAssessmentValue`). `onStartSession` now also gets `assessment`; without `goalSwitches`
  it's derived from the objective, the standards picked and `widaChecks`. Stories:
  **SLAI/NewSessionForm › Goal Switches** and **› Goal Switches On**; the SLAI page uses them too:
  **SLAI/Pages/Live › New Session** (checks off, as SLAI starts) and **› New Session Goals On**
  (objective, CCSS, NGSS and WIDA on).
- **Standards can come from several sets:** `StandardOption.framework` names the set a standard
  belongs to, and the new `StandardFramework` (`id`, `label`, `description`) describes it, e.g.
  CCSS and NGSS.

### Deprecated

- **`GoalsPanel` `standardPicker`:** use `onEditGoals` with `SessionGoalsDialog`, which edits every
  goal the way the new session form sets them.

## 3.14.0

Install with `github:trail-ai-lab/trail-design-system#v3.14.0`.

### Minor Changes

- **`NewSessionForm` can show WIDA:** `widaChecks` adds a "WIDA speaking levels" line under the session
  goals, saying English learners get a level automatically. Pass the app's own `widaChecks` flag.
  Story: **SLAI/NewSessionForm › With Wida**.
- **`NewSessionForm` fills a wide page:** given the width, it lays out in two columns (the session on
  the left, languages on the right); narrow cards are unchanged. Drop the page's `max-w-lg` to use it.
  Story: **SLAI/NewSessionForm › Full Width**.
- **`AddSourceForm` fills a wide page** the same way: with `multiple`, the files on the left, languages
  and destination on the right. Story: **SLAI/AddSourceForm › Full Width**.
- **`NewSessionForm` can pick one standard:** `singleStandard` shows `StandardPicker` and one-standard
  copy, for apps whose sessions work on one standard. Story: **SLAI/NewSessionForm › Single Standard**.

### Deprecated

- **`StudentSessionData.widaVerdictOverride`:** WIDA is a level, not a verdict. Leave it out to show the
  level neutrally.

### Patch Changes

- **`SessionEvidenceCard` shows WIDA neutrally** ("WIDA · 3.4 Developing"), like the Goals cards,
  instead of as Met / Partial / Not yet.
- **Grade 4 examples:** the class and objective placeholders in `NewSessionForm` and
  `SessionDestinationFields` use grade 4 examples. The SLAI page stories now show a grade 4
  English-Spanish class, and the sample standards cover grades 4 to 8.

## 3.13.0

Install with `github:trail-ai-lab/trail-design-system#v3.13.0`.

### Minor Changes

- **Auth patterns translate:** `LoginForm`, `SignupForm`, `ForgotPasswordForm`,
  `ResetPasswordCard` and `VerifyEmailCard` take `labels` (a partial of `LoginFormLabels`,
  `SignupFormLabels`, `ForgotPasswordFormLabels`, `ResetPasswordCardLabels`,
  `VerifyEmailCardLabels`) to replace every piece of their text; values that need data are functions
  of one object (`sentDescription({ email })`, `resendIn({ seconds })`). Defaults are exported as
  `default…Labels`. `AuthAside` takes `moreToolsLabel`. Each root now has its `data-slot`. Stories:
  **Patterns/Auth/… › Translated**.
- **`EvidenceFigure` opens full size:** pressing an exhibit's image opens it in a dialog so small print
  in a scan can be read. New labels `evidence.expandImage({ alt })` and `evidence.closeImage`.

### Patch Changes

- **`AppShell` no longer lets the page scroll past the content on large screens.** Screen-reader
  text and the hidden inputs behind radios and selects are absolutely positioned; with no
  positioned ancestor they hung below the shell, so the document scrolled into empty space under
  the content and pulled overlays out of place. The shell's root and content region are now
  `relative`.
- **`PartnerChatPanel` topic picker opens above its trigger** (`position="popper"`), scrolling within
  the space there, so every sentence can be reached; the item-aligned list ran off the bottom of the
  screen.

## 3.12.0

Install with `github:trail-ai-lab/trail-design-system#v3.12.0`.

### Minor Changes

- **`StandardMultiPicker`** (new, `…/slai`): pick any number of content standards from the same
  list as `StandardPicker` (domains, grade switch, search across grades); the list stays open while
  picking. Chosen standards are listed under the trigger, each named with its set ("CCSS 7.RP.2a"),
  its text and a remove button. `standardLabel` (default "CCSS") names the set; `value` /
  `defaultValue` / `onValueChange` take codes in the order picked. Stories:
  **SLAI/StandardMultiPicker**.
- **`NewSessionForm` session goals:** a "Session goals" section replaces "Standard". It always has a
  free-text **Session objective** (optional; `objective` / `defaultObjective` /
  `onObjectiveChange`), and with `standards` a **"CCSS standards"** field that picks several
  (`standardCodes` / `defaultStandardCodes` / `onStandardCodesChange`; `standardLabel` renames
  "CCSS", e.g. "NGSS"). `onStartSession` now also gets `objective` (trimmed, `""` without one) and
  `standardCodes` (empty without `standards`). Stories: **SLAI/NewSessionForm › With objective /
  With standards / Standards chosen**.
- **`StudentInsightCard` sections, one per goal:** an open card gives each goal its own titled
  section with its verdict, reasoning and the quotes behind it — "Session objective", then each
  standard ("CCSS 7.RP.2a"; with one standard, "CCSS" plus the new `standardCode` prop), then
  "WIDA" (level and reasoning) — followed by **"Cultural connection"** (each description with the
  student's words), **"Academic language used"** over the term chips ("None heard this time." when
  `academicTerms` is an empty list) and "Next step". New data, all optional:
  - `StudentInsight.objective` (`StudentGoalResult`: `verdict`, `reasoning`, `noVerdictReason`,
    `evidence`): the result on the session objective, with an "Objective" badge in the row.
  - `StudentStandardResult.evidence`: each standard's own quotes. Top-level `evidence` stays the
    single standard's quotes; with `standards` it shows under "What {name} said".
  - `StudentInsight.culturalConnections` (`StudentCulturalConnection[]`: `description` plus the
    quote, translation, language and time); the collapsed row shows a globe when there is one.
  - Exports `StudentGoalResult` and `StudentCulturalConnection`.

  Stories: **SLAI/StudentInsightCard › All goals / Met / No academic language**.
- **Goals tab with an objective and several standards:**
  - `GoalsPanel` takes `objective` (heads the goal card) and `goals: GoalsPanelGoal[]` for a
    session with several standards (in place of `goal`). The overview gets a column per standard,
    the goal card a tally per standard, "Session standards" labels the picker slot (pass a
    `StandardMultiPicker`), and the empty state reads "Check students against 7.RP.1 and 7.RP.2a".
    Stories: **SLAI/GoalsPanel › Several standards / With objective**, **SLAI/Pages/Session**.
  - `StudentInsight.standards` (`StudentStandardResult[]`: `code`, `verdict`, `reasoning`,
    `noVerdictReason`, `evidence`): a verdict per standard, each in its own section of the open
    card. `standard` stays the overall verdict (badge, sorting) — use the new `overallVerdict()`
    (the weakest with a verdict, else null). Stories: **SLAI/StudentInsightCard › Several
    standards**.
  - `ClassOverviewGrid` `standardCodes` and `OverviewStudent.standards`: one column per standard,
    headed "CCSS" over the code. Story: **SLAI/ClassOverviewGrid › Several standards**.
  - `SessionGoalCard` takes `objective`, `standards: SessionGoalStandard[]` (code, description,
    optional heading and per-standard `counts`) and `standardLabel` (codes read "CCSS 7.RP.2a");
    `counts` is optional. With several standards, a last line tallies who met every standard. The
    collapsed card now shows the objective with a badge per goal under it.
  - `SessionGoalCard` lists every goal in its own row, open: "Session objective" (with
    `objectiveCounts`), each standard, **"WIDA speaking"** (`wida`: how many English learners were
    scored and their average level) and **"Cultural connections"** (`culturalConnections`: how many
    students made one); the open trigger says how many goals there are. `GoalsPanel` fills these
    from its students (`objective`, `wida`, `culturalConnections`). Exports `GoalCounts`,
    `SessionGoalWida` and `SessionGoalCultural`. Stories: **SLAI/SessionGoalCard › Several standards
    / All goals / All goals collapsed**.
- **`EditStudentDialog` grade and English learner:** Grade is now a list (Not set, Kindergarten,
  Grade 1–12; a grade saved another way, like "Grade 7", stays as its own option) and "Native
  English speaker" is now an **English** choice of English learner / Native English speaker / Not
  set, noting that only English learners get a WIDA speaking level. `onSubmit` gets the new
  `RosterStudentFields.englishLearner` (`true`, `false`, or `null` when not set), so saving a student
  no longer turns "not set" into "not a native speaker". `StudentRosterTable` shows an "English
  learner" badge when `isNativeEnglish` is `false`. Stories: **SLAI/EditStudentDialog › English
  learner / No grade / Other grade**.
- **`ClassOverviewGrid` objective column:** `OverviewStudent.objective` (a verdict, `null` for "No
  verdict") adds an **Objective** column after the student, shown when any student has it.
  `GoalsPanel` fills it from each student's `objective`. Story: **SLAI/ClassOverviewGrid › All
  goals**.
- **`ClassOverviewGrid` fits narrow columns:** under 32rem wide (like Live's right column) verdicts
  show as icons only (each keeps its name for screen readers), "No verdict" as a dash, avatars are
  hidden, names truncate and headers are smaller, so every column fits without scrolling sideways.
  Story: **SLAI/ClassOverviewGrid › All goals narrow**.
- **`StudentInsightCard` has no participation bar:** the collapsed row is the name, language and
  goal badges; the word-count / talk-time bar is gone. `GoalsPanel` no longer passes `maxWords`.

- **WIDA levels shown neutrally, with their criteria:** `StudentInsight.widaLevel`
  (`StudentWidaLevel`: `score` 1–6 or `null` with `notScoredReason`, `gradeCluster`, `reasoning`,
  `criteria` and `functions`; `null` for a native English speaker). The card's badge reads "WIDA ·
  2.3 Emerging" (or why there's no score) in neutral styling, and the open card has a **"WIDA
  speaking"** section: the level, each criterion (`StudentWidaCriterion`: `level` or
  `notRatedReason`, `reasoning`, the student's English quotes) and the language functions heard.
  WIDA never adds the "Not yet" border. `ClassOverviewGrid` takes `OverviewStudent.widaLevel` (a
  number, shown as "2.3 · Emerging", the number alone when narrow; `null` a dash), and `GoalsPanel`
  fills it and the goal card's WIDA row from `widaLevel`. Exports `StudentWidaLevel` and
  `StudentWidaCriterion`. Stories: **SLAI/StudentInsightCard › Wida criteria / Wida not scored /
  Legacy wida verdict**, **SLAI/ClassOverviewGrid › Legacy wida verdicts**.

### Deprecated

- `StudentInsight.wida` and `OverviewStudent.wida`: use `widaLevel`. They show WIDA as a verdict
  color (and the card counts it toward "Not yet"), which WIDA levels aren't; still shown when
  `widaLevel` is absent.
- `StudentInsight.words` / `talkTimePct` and `StudentInsightCard`'s `maxWords` / `maxTalkTimePct`:
  no longer shown or used (the participation bar is gone). Still accepted.
- `NewSessionForm`'s single-standard props `standardCode` / `defaultStandardCode` /
  `onStandardCodeChange` and `onStartSession`'s `standardCode`: use `standardCodes` /
  `defaultStandardCodes` / `onStandardCodesChange`. They still work as the first chosen standard.
  Story: **SLAI/NewSessionForm › Legacy single standard**.
- `SessionGoalCard`'s `languageObjective` / `standardCode` / `standardDescription`: use
  `objective` and `standards`. They still render as one standard.
- `StudentInsight.culturalContext`: use `culturalConnections: [{ description }]`. It still shows as
  one connection.
- `RosterStudentFields.isNativeEnglish`: use `englishLearner`. It is still sent, `true` only for a
  native English speaker, so it can't tell an English learner from "not set".

## 3.11.0

Install with `github:trail-ai-lab/trail-design-system#v3.11.0`.

### Minor Changes

- **`StudentInsight` / `StudentInsightCard` match the standards assessment:** a student's result is
  a verdict on the session's standard, or a reason there is none, backed by their own words. New:
  `words` (and `maxWords` on the card) for how much they said; `standard.verdict` may be `null`
  with `standard.noVerdictReason` (the badge reads e.g. "CCSS · Said too little to judge");
  `evidence: StudentEvidence[]` (quote, translation, language, time); `primaryLanguage` and `wida`
  are optional (omit `wida` for no WIDA badge, `null` still shows "Native English"). The card can
  be controlled (`open` / `onOpenChange`) and doesn't open when it has nothing to show; the empty
  "Academic language used" line is gone. `studentCardId(id)` gives a card's element id. Stories:
  **SLAI/StudentInsightCard**.
- **`GoalsPanel` is the whole Goals tab, for Session review and Live:** `goal` takes
  `{ heading, code, description }` (`GoalsPanelGoal`) and is optional. New: `standardPicker` (a
  "Session standard" section on top), `blocked` (why results can't be produced), `onCheck` /
  `loading` ("Check students", "Check again"), `stale` (results kept with a "Check again" alert),
  `checkedAt`, and for Live `provisional` (a "Live · provisional" badge and footer), `newLines`
  (lines since the last check) and `missingSamples` (students with no voice sample, so no
  verdict). Students sort Not yet → Partial → Met → no verdict, and the first with a verdict starts
  open; picking one in the class overview opens and scrolls to their card. Stories:
  **SLAI/GoalsPanel**, **SLAI/Pages/Live › Goals**.
- **`TranscriptEntry.speaker`** (`{ name, role? }`, type `TranscriptSpeaker`): who said a live line,
  when voice matching named them. The row leads with their initials and name (a "Teacher" tag for
  the teacher; in All groups, the group badge follows) and the header adds "Names matched by
  voice". Lines without one look as before. Stories: **SLAI/TranscriptCard › With speakers**.
- **`PanelToggle`** (new, `…/patterns`): the toolbar switch that shows or hides one of a page's
  panels ("Summary & Q&A", "Transcript", "Audio"). `variant="primary"` (brand outline, filled while
  pressed) for the page's most-used panel, `outline` for the rest; its visible label is its name.
  Replaces the hand-styled `Toggle` in the Session page story; the Live page story now has "Summary
  & Q&A" and "Transcript" toggles, the last panel showing can't be hidden. Stories:
  **Patterns/PanelToggle**, **SLAI/Pages/Live › Transcript only / Summary Q&A only**.

### Deprecated

- `StudentInsight.talkTimePct` and `StudentInsightCard`'s `maxTalkTimePct`: use `words` and
  `maxWords`. The bar still shows the talk-time share when `words` is absent.
- `StudentInsight.transcriptQuote`: use `evidence: [{ quote }]`; it still shows as the quote when
  `evidence` is absent.
- `GoalsPanel`'s 3.10 `goal` shape `{ languageObjective, standardCode, standardDescription }`
  (`LegacyGoalsPanelGoal`): use `{ heading, code, description }`. Both work until the next major.
  Stories: **SLAI/StudentInsightCard › Legacy data**, **SLAI/GoalsPanel › Legacy props**.

## 3.10.0

Install with `github:trail-ai-lab/trail-design-system#v3.10.0`.

### Minor Changes

- **`StandardPicker`** (new, `…/slai`): a searchable single-select of content standards (e.g.
  Common Core math), grouped by domain, with lettered parts indented under their standard. With more
  than one grade, a grade switch picks the grade listed (`defaultGrade`, `onGradeChange`); typing
  searches every grade by code or words. Takes `StandardOption[]` (also exported). Stories:
  **SLAI/StandardPicker**.
- **`NewSessionForm` standard:** pass `standards` to add a "Standard" section with a `StandardPicker`
  (optional field). Control it with `standardCode` / `defaultStandardCode` / `onStandardCodeChange`;
  `standardsLoading`, `defaultStandardGrade` and `onStandardGradeChange` pass through to the picker.
  `onStartSession` now also gets `standardCode` (`null` without one). Without `standards` nothing
  changes.
- **`HeaderSwitch`** (new, `…/slai`): the labelled switch for a card header's view options
  ("Translation", "Speakers"). `TranscriptCard`'s Translation switch now uses it.
- **`DiarizationPanel` `title` and `action`:** the title (default "Speakers") and header actions
  before the scope badge, so a recording with one transcript can show its speaker view as the same
  "Transcript" card with the same header (Translation, Speakers, Retranscribe). Story:
  **SLAI/DiarizationPanel › As transcript**.

- **`ClassOverviewGrid` without WIDA, and students without a verdict:** `OverviewStudent.wida` is
  optional; when no student has it, the WIDA column is hidden (null still means a native English
  speaker, shown as "–"). `standard` may be `null`, shown as "No verdict". Existing data renders as
  before. Stories: **SLAI/ClassOverviewGrid › Standard only**, **› With no verdict**.

### Patch Changes

- **`SummaryCard` empty state is centered:** "No summary yet" sits in the middle of the card, like the
  other empty panels, instead of at the top. With earlier phases and no summary it's one line above
  them.
- **`TranscriptCard` has no "SLAI can make mistakes" line:** a transcript isn't an AI answer, and the
  system doesn't use the disclaimer (see Composition Patterns, "AI answers show their grounding").

## 3.9.0

Install with `github:trail-ai-lab/trail-design-system#v3.9.0`.

### Minor Changes

- **Clue AI is translatable:** every built-in string in the Clue AI components (titles, buttons,
  placeholders, aria-labels, screen-reader text, tooltips, defaults) now comes from
  `useClueAiLabels()`. Wrap the app in `ClueAiLabelsProvider labels={…}` with any subset of
  `ClueAiLabels` — the rest stays English. New exports from `…/clue-ai`: `ClueAiLabelsProvider`,
  `useClueAiLabels`, `usePlayerLabel`, `defaultClueAiLabels`, `mergeClueAiLabels`, and the types
  `ClueAiLabels` / `ClueAiLabelsOverrides`. Without a provider nothing changes. `playerLabel` takes an
  optional second argument (the word for the current player, default "You") and `chatTopicLabel` an
  optional `labels` argument (`useClueAiLabels().chat.topic`); existing calls keep working. Every
  Clue AI component is now a client component (`"use client"`). New story: **ClueAI/Localization**.
- **`CaseSidebar` `onSelectNav`:** called when a nav item without a `navHrefs` link is picked, for
  apps that switch the briefing / suspects / final call views in state instead of by route.

### Patch Changes

- **React peer range is `^19.2.0`:** the bundle uses `Activity` (via `react-resizable-panels`), which
  React added in 19.2, so apps on 19.0–19.1 failed to build. In Next.js apps this means Next 16, whose
  bundled React has it.

## 3.8.0

Install with `github:trail-ai-lab/trail-design-system#v3.8.0`.

### Minor Changes

- **Clue AI components:** new `@trail-ai-lab/trail-design-system/clue-ai` subpath with
  the tool's design: `AiSummaryCard` and `SummarySentence` (sentence-by-sentence critique with
  highlighter tints and an answer-key mode), `ClassificationPicker` / `ClassificationBadge`
  (Accurate · Misrepresentation · Hallucination), `EvidencePanel` with `EvidenceSection`,
  `EvidenceTranscript` and `EvidenceFigure`, `ReconcileCard` / `ReconcileSentence` (agree on team
  answers), `VerdictForm` (solo and team verdicts, with motive), `FinalCallForm`, `SuspectCard`,
  `AttemptsMeter`, `PhaseTimer`, `TeamStatus`, `SessionLobbyCard`, `SherlockNote`,
  `BreakingNewsCard`, `CaseOutcome` and `CaseSidebar`, plus the `lib/case` model
  (`CLASSIFICATIONS`, `VERDICTS`, `Player`, `Suspect`, …). Page stories under
  **ClueAI/Pages** cover the whole game. No new color tokens.
- **`AppShell` is a shared pattern:** it moves to `patterns/` and is exported from
  `@trail-ai-lab/trail-design-system/patterns` (and the main entry) so every tool uses the same page
  chrome. The `…/slai` export and `@/components/slai/app-shell` path keep working.
- **Shared Chat pattern:** `ChatLog`, `ChatRow`, `ChatTypingRow` and `ChatComposer` in
  `@trail-ai-lab/trail-design-system/patterns` — the message list, bubbles, typing row and composer
  every TRAIL chat shares. SLAI's `SessionChatCard` and Clue AI's partner chat are both built on it.
- **Clue AI — play with an AI teammate:** `PlayModeForm` (solo, with a friend, or with an AI
  teammate picked by name from `aiTeammates` — one per behavior, presented identically; submits a
  `PlayModeValue` of `{ mode, teammateId }`), `PartnerChatPanel` (deliberation chat with topic tags, cited files, Accept / Keep
  mine proposals and change-of-mind events), `PartnerDebriefCard` (reveals the AI's behavior after
  the case), `PlayerAvatar` / `AiTag` and `CitedDocuments`. `Player` gains `isAi`; `lib/case` adds
  `PlayMode`, `AiPartnerBehavior` (`defensive` · `reasonable`), `Rationale` and `CitedDocument`.
  `ReconcileCard` takes `rationales`, `onOpenDocument`, `discussingSentenceId` and `onDiscuss`;
  `VerdictForm` takes `description`. New page stories under **ClueAI/Pages/AIPartner**.
- **Clue AI end screen is a closing front page:** `CaseOutcome` now bookends the opening
  `BreakingNewsCard` — the person your call sent to court fills the photo under a rubber stamp
  (Charged · Released · Convicted, grayscale when the case goes cold), with a headline and deck, an
  `aside` for who walked free or that the real killer is still at large, a score row (`stats`) and
  a detective `rank`. New props: `headline` (required), `masthead`, `dateline`, `featured`,
  `stamp`, `aside`, `stats`, `rank`; new type `CaseOutcomeAside`.

### Patch Changes

- **Clue AI design review:** progress bars, the verdicts meter, the phase timer and your own
  partner-chat bubbles are neutral instead of brand red (red stays "Hallucination"); disabled
  primary buttons read as grey "not yet" (`notYetClassName`); new `CasePanels` keeps the source
  and chat one tap away on phones (pinned bar + drawer); `PartnerChatPanel` drops its duplicate
  header, puts the AI's messages in Sherlock-style bubbles, fades the top edge and gives Accept /
  Keep mine equal weight; `ReconcileSentence` groups Check source and Discuss; `AiSummaryCard`
  and `EvidencePanel` titles are text only; `SuspectCard` moves its status badge onto the photo so names fit and roles get two lines;
  `CaseSidebar` marks the current suspect with an icon instead of a red dot; `TeamStatus` shows
  only status dots on phones.
- `PageBreadcrumb` collapses to a back arrow and the current page on phones.
- `ChatRow` takes `tone="neutral"` for the person's own bubble and `bubble` for the other side.

- `SessionChatCard` renders through the shared Chat pattern. No API or visual change.

## 3.7.0

Install with `github:trail-ai-lab/trail-design-system#v3.7.0`.

### Minor Changes

- **Q&A says what each answer drew on:** `SessionChatCard` shows a badge above an answer with the
  new `ChatMessage.grounding` — "Transcript" (`"transcript"`) or "Transcript + curriculum"
  (`"transcript-curriculum"`). New exported type `ChatGrounding`. Answers without `grounding` show
  no badge.
- **Curriculum evidence opens:** a course material in an answer's sources with the new
  `ChatMaterialSource.excerpt` is a button that opens the cited passage in a popover, with the file
  name, section and page above it. Materials without `excerpt` stay plain rows.
- **Curriculum picker under the input:** `SessionChatCard` takes `curriculum`, `defaultCurriculum`
  (off by default) and `onCurriculumChange`, which add a picker on the right of a new row under the
  input: "Transcript only" or "Transcript + curriculum", each with a short description. It can't
  turn curriculum on while `materials.ready` is 0.
- **Materials line moves under the input:** `materials` now shows on the left of that row instead
  of under the title. With the picker it only counts materials ("3 course materials · Manage", or
  "Add course materials"), since the picker says whether the transcript is used alone.

### Deprecated

- `SessionChatCard`'s `showDisclaimer`: the row under the input replaces it, and it no longer shows
  when `materials` or the curriculum picker is used.

## 3.6.2

Install with `github:trail-ai-lab/trail-design-system#v3.6.2`.

### Patch Changes

- `TranscriptCard` stops following new lines once the reader scrolls up, even slightly, so a teacher
  reading earlier lines is no longer pulled back to the bottom when a line or interim text arrives.
  "Back to latest" now shows whenever the reader is away from the newest line (not only while a line
  is highlighted) and returns them there; following resumes when they scroll back to the bottom.

## 3.6.1

Install with `github:trail-ai-lab/trail-design-system#v3.6.1`.

### Patch Changes

- `StudentVoiceRecorder` keeps each question up for 25 seconds rather than 15, so shy students have
  time to answer.

## 3.6.0

Install with `github:trail-ai-lab/trail-design-system#v3.6.0`.

### Minor Changes

- **One student list:** `GroupSetupForm` shows the roster as the same rows with or without a Voice
  column, in place of name buttons and chips. Names not on the roster still show as chips. No code
  changes needed.
- `StudentVoiceRecorder`'s first screen is shorter.

### Patch Changes

- `GroupSetupForm`'s Voice title lines up with its column.

## 3.5.0

Install with `github:trail-ai-lab/trail-design-system#v3.5.0`.

### Minor Changes

- **Students record their own voiceprints:** a new `StudentVoiceRecorder` walks a student in grades
  4 to 8 through recording, with instructions written for them and questions to answer.
  `GroupSetupForm` takes `voiceStatuses` and `onRecordVoice`, which turn the roster into rows with a
  Voice column. `InviteStudentsSheet` takes `voiceSamplesEnabled`, `onVoiceSamplesEnabledChange`,
  `voiceSamplesRecorded` and `voiceSamplesTotal`, which add the teacher's switch and a count.
  `RosterVoiceprint` takes `recordedBy`, and `StudentRosterTable` marks a student's own recording.

## 3.4.0

Install with `github:trail-ai-lab/trail-design-system#v3.4.0`.

### Minor Changes

- **Check-in moves to the transcript:** checking in now only marks how far a teacher has read, and
  summarizing is separate. `TranscriptCard` takes `onCheckIn`, `checkingIn` and `checkInDisabled`,
  which add a "Check in" button beside the scope badge, and `checkIns`, which marks every check-in
  with a divider. `SummaryCard` takes `onSummarizeSinceCheckIn` with `lastCheckIn`, which add
  "Summarize since {lastCheckIn}", and `noNewLines`, which disables it with a note.

### Deprecated

- `SummaryCard`'s `onCheckIn` and `checkingIn` ("Check in & summarize"): use `onCheckIn` and
  `checkingIn` on `TranscriptCard`, and `onSummarizeSinceCheckIn` here.
- `TranscriptCard`'s `checkIn`: use `checkIns`.

## 3.3.0

Install with `github:trail-ai-lab/trail-design-system#v3.3.0`.

### Minor Changes

- **Answer sources open from one line:** `SessionChatCard` replaces each answer's evidence chips
  and "Show more" with a single "3 sources" row that opens into the full list: each passage in
  full, and each material with its file name, section and page. With `onSourceClick` the passages
  stay buttons. Props are unchanged.

## 3.2.0

Install with `github:trail-ai-lab/trail-design-system#v3.2.0`.

### Minor Changes

- **Shorter evidence chips:** `SessionChatCard` keeps each answer's chips on one line and shows
  three of them, with "Show N more" (or "Show more" when text is cut off) to reveal the rest and
  their full text. Hovering a cut-off chip shows it in full. New optional
  `ChatMaterialSource.section` holds a heading that only appears once expanded, so `location` can
  stay short and always readable (e.g. "p. 12"). Props are otherwise unchanged.

## 3.1.0

Install with `github:trail-ai-lab/trail-design-system#v3.1.0`.

### Minor Changes

- **New class button:** `SlaiSidebar` takes `onNewClass`, which shows a "New class" button on the
  group that holds the classes. New `NewClassDialog` asks for the name and refuses one already in
  `takenNames`. The group is now labelled "Classes" and its empty text is "No classes yet".
- **Voiceprints on the roster:** `StudentRosterTable` takes `onAddVoiceprint`, which shows a
  Voiceprint column with add, processing, play and try-again states from the new
  `RosterTableStudent.voiceprint`. `getVoiceprintAudioUrl` plays a ready one in a popover, and the
  row menu gains "Re-record voiceprint" and `onDeleteVoiceprint`'s "Delete voiceprint". Without
  `onAddVoiceprint` the table is unchanged. New `VoiceprintRecordDialog` guides recording a sample.

## 3.0.0

Install with `github:trail-ai-lab/trail-design-system#v3.0.0`.

### Major Changes

- **`ModeToggle` switches theme in one click:** the button no longer opens a Light / Dark /
  System popover; each click flips between light and dark, starting from the theme currently
  shown. A provider's `defaultTheme="system"` still applies until the first click, but people
  can no longer pick "System" from the toggle. Props are unchanged. Its icon now follows the
  `dark` class, so it renders the same on server and client.
  _Migrate:_ nothing to change in code. Keep `defaultTheme="system"` and `enableSystem` on the
  `ThemeProvider` if new visitors should follow their OS setting. An app that still needs a
  System choice has to build its own control on `useTheme()`.

### Minor Changes

- **Class names are unique:** `NewSessionForm` with `allowNewClass` refuses a new class name
  that matches one of `classes` (ignoring case and spacing): it shows "This class already
  exists" and disables Start. `RenameDialog` takes an optional `takenNames` and refuses a name
  that matches one of them the same way. New stories: `NewClassNameTaken`, `NameTaken`.

## 2.5.2

Install with `github:trail-ai-lab/trail-design-system#v2.5.2`.

### Patch Changes

- **`TranscriptCard` follows new lines once the transcript is capped:** auto-scroll now
  follows the newest line instead of the line count. A consumer that keeps only the latest N
  lines (SLAI shows each group's newest 200) adds one and drops one per new line, so the count
  stayed the same and new lines were left hidden below the scroll area. New story:
  `FollowsLatestLinesWindow`.

## 2.5.1

Install with `github:trail-ai-lab/trail-design-system#v2.5.1`.

### Patch Changes

- **Course-material chips wrap like transcript chips:** in `SessionChatCard`, a
  `ChatMessage.materials` chip no longer truncates a long file name or greys out its
  location. It wraps onto more lines in full-strength text, matching the `sources` chips, and
  its document icon keeps its size. New story: `LongMaterialCitations`.

## 2.5.0

Install with `github:trail-ai-lab/trail-design-system#v2.5.0`.

### Minor Changes

- **Teacher and AI speaker badges:** a speaker can be marked as the teacher, and as identified
  automatically, in the speaker list and the transcript.
  - New `SpeakerTags` (`SLAI/SpeakerTags`) and `SpeakerRole` type: a "Teacher" badge for
    `role="teacher"` and an "AI" badge for `aiTagged`. Renders nothing when neither is set.
  - `ContributionSpeaker` and `RecordedSpeaker`: new optional `role` and `aiTagged`.
    `ContributionPanel` shows the badges beside the speaker's name, also once a student is
    assigned. `RecordedTranscriptCard` shows them beside the speaker on each line.
  - Stories: `SpeakerTags`, and `WithTeacherAndAiTags` for `ContributionPanel` and
    `RecordedTranscriptCard`.

## 2.4.0

Install with `github:trail-ai-lab/trail-design-system#v2.4.0`.

### Minor Changes

- **Early student progress:** `StudentProgressView` and `SessionEvidenceStrip` work before any
  assessment exists, showing only what the data has.
  - `StudentSessionData`: everything but `sessionId`, `sessionLabel` and `sessionIndex` is
    optional (`widaScore`, `standardVerdict`, `participationPct`, `academicTermCount`,
    `transcriptQuote`, `actionPrompt`, `actionDone`). New optional fields: `dateLabel`,
    `groupName`, `absent`, `talkSeconds`, `quoteLabel`, `quoteLanguage` and `href`.
    `StudentProgressData.primaryLanguage` is optional.
  - `StudentProgressView`: `sessionLabels` and `standardLabel` are optional (chart labels
    default to each session's `dateLabel`, else its label). Header badges and chart tabs appear
    only for metrics some session measured; a single metric shows without tabs ("Participation
    over time"). The count reads "In 3 of 4 sessions" when the student missed some. A student
    with no sessions gets an empty state.
  - `SessionEvidenceCard`: shows the date and group, talk time (share and duration, with a
    bar), the quote labelled with its language, and an "Open recording" link (`href`). Verdict
    badges and the follow-up only show when set. An `absent` session is a muted "Absent" card,
    and a session with no quote says no lines are assigned yet. "Latest" marks the last session
    the student was in.
  - `ProgressChart`: skips sessions that are absent or didn't measure the metric;
    `standardLabel` is optional.

## 2.3.0

Install with `github:trail-ai-lab/trail-design-system#v2.3.0`.

### Minor Changes

- **Class roster page (`SLAI/Pages/ClassStudents`):** what the sidebar's "Students" row opens.
  - `StudentRosterTable`: one row per student (avatar, name and other spellings, language
    with a "Native English" badge, grade, sessions), skeleton and empty states, and row menus
    for `onEdit` / `onRemove` (from this class) / `onDelete`. `onAdd` shows "Add students".
    A student's `href` links their name to their progress page. Types: `RosterTableStudent`.
  - `AddStudentsDialog`: paste names one per line or choose a CSV (name, optional language
    and grade columns); counts the students found. `onSubmit(rows: RosterImportRow[])`.
    The parser is exported as `parseRoster`.
  - `EditStudentDialog`: name, other spellings (aliases), language, grade and native English;
    `onSubmit(fields: RosterStudentFields)`.
  - `NamesToLinkCard`: names from groups and speakers that match no roster student
    (`UnlinkedName`), each with "Link to…" a student (`onLink`) or "Add as student"
    (`onCreate`); `loadingName` disables the row being resolved.
- **`SidebarClass.roster`:** a class's "Students" row (the class roster) after course
  materials and before its sessions, with `href`, `active` and `count`
  (`SidebarClassRoster`). Materials and Students share one row component.
- **`ContributionPanel` roster ids:** `students` takes `{id, name}` entries (`RosterStudent`)
  as well as plain names (`RosterEntry`), and `onAssign(speakerId, student, studentId?)` also
  passes the roster id of the chosen student. `ContributionSpeaker.studentId` is optional.
  `rosterName` / `rosterId` read either form.
- **`GroupSetupForm` `roster`:** with the class roster, students tap their names (filtered as
  they type) instead of typing them; a typed name that matches the roster gets its id.
  `onContinue` also receives `members: GroupMember[]` (`{name, studentId?}`). Without a
  roster the form is unchanged.

## 2.2.0

Install with `github:trail-ai-lab/trail-design-system#v2.2.0`.

### Minor Changes

- **`DateTimePicker` (pattern):** a date and time of day from a calendar popover with a time
  input under it. `value` / `defaultValue` / `onValueChange` with `null` for no date;
  `clearable` adds a × button.
- **`SessionDestinationFields`:** class → session pickers, each with "+ New …", plus an
  optional date and time for a new session. Reports a `SessionDestination` (`classId?`,
  `className`, `sessionId?`, `sessionName`, `sessionDate`), or `null` while incomplete. Pass
  only sessions a recording can join (`DestinationClass.sessions`).
- **`MoveToSessionDialog`:** moves a saved recording into a new or existing session as its own
  group. `onSubmit` receives the destination and `groupName` (defaults to `recordingName`);
  `defaultSessionDate` pre-fills a new session's date, `error` shows why a move failed.
- **`AddSourceForm` `multiple`:** picks several audio files, each with an optional name, and
  shared languages. With `classes` it adds "Save to": separate recordings, or a session (each
  file becomes a group named after it). Reports through `onUploadMany(uploads, { languages,
  destination })`; `fileStates` shows each file's upload state and `onRetry` retries a failed
  one. The single-file mode is unchanged.
- **`SlaiSidebar` `onMove`:** adds "Move to session…" to source rows' menu;
  `SidebarSource.movable: false` leaves it out for a row (e.g. a recording already in a
  session).

## 2.1.1

Install with `github:trail-ai-lab/trail-design-system#v2.1.1`.

### Patch Changes

- **`SlaiSidebar` session rows:** the ⋮ button on a session now opens its Rename / Delete
  menu. The trigger dropped the props the dropdown passes, so clicking it did nothing.

## 2.1.0

Install with `github:trail-ai-lab/trail-design-system#v2.1.0`.

### Minor Changes

- **`SessionChatCard` `onSourceClick`:** makes each of an answer's `sources` chips a button,
  called with the answer and the chip's index (e.g. to show that passage in the transcript).
  With it, an answer that has `sources` is no longer clickable itself; `onMessageClick` still
  applies to answers without chips.
- **`RecordedTranscriptCard` `highlightedEntryIds`:** emphasizes several lines (e.g. every
  passage a chat answer cites), combined with `highlightedEntryId`, and scrolls the first
  highlighted line into view — in the card's own scroller or the containing one when embedded.

### Patch Changes

- **`SessionChatCard` no longer clips its thread:** a long source chip or unbroken text widened
  the whole thread past the card, cutting off questions, answers and chips on the right. Chips
  now wrap, long words break, and the thread stays at the card's width.

## 2.0.0

Install with `github:trail-ai-lab/trail-design-system#v2.0.0`.

### Major Changes

- **`DiarizationPanel` is one "Speakers" card in every state:** once `state` is `"ready"`, the
  results now render inside the same card as the form (title, scope badge, then `form`), as
  subsections divided by separators, and the card's content scrolls. Before, the ready state
  dropped the card and its children brought their own.
  _Migrate:_ pass the new `variant="embedded"` `ContributionPanel` / `ParticipationCard` and
  `RecordedTranscriptCard` as `children` (cards inside the card would be nested), and give the
  panel a bounded height (e.g. `min-h-0 flex-1` in a flex column) so its content scrolls.
- **`AddSourceForm` accepts audio only by default:** `accept` now defaults to `"audio/*"` (was
  `"application/pdf,audio/*"`), and the copy says "Add recording" / "Audio files".
  _Migrate:_ to keep offering PDFs, pass `accept="application/pdf,audio/*"`.
- **`SpeakerForm` follows the controlled-value convention:** the mode is `value` / `defaultValue`
  (`"auto"`) / `onValueChange`, and `speakerCount` gains `defaultSpeakerCount` (2); both are now
  optional, so the form can run uncontrolled.
  _Migrate:_ rename `mode` → `value` and `onModeChange` → `onValueChange`.
- **`TranscriptUtteranceRow` state props read as `isX`:** `highlighted` → `isHighlighted`,
  `playing` → `isPlaying`.
  _Migrate:_ rename the two props where you render the row directly (`TranscriptCard` and
  `RecordedTranscriptCard` are unchanged).

### Minor Changes

- **`embedded` variant** on `ContributionPanel`, `ParticipationCard` and `RecordedTranscriptCard`:
  a labelled subsection (`SectionLabel` heading, like `GoalsPanel`'s sections) with no card
  chrome, for use inside `DiarizationPanel`. The embedded transcript has no scroller of its own,
  and the embedded participation list leaves the scope badge to the containing card.
- **Language is optional on transcript lines:** `TranscriptUtterance.language`,
  `RecordedEntry.language` and `TranscriptEntry.language` are now optional; a line without one
  hides the language and its "·" separator instead of rendering an empty label.
- **`AddSourceForm` `loading` and `progress`:** the upload-in-flight prop now follows the
  `loading` convention, and `progress` (0–100) shows on the picked file as an upload bar.
- **`TranscriptCard` `notice`:** a callout above the lines (shown with the noisy-audio warning),
  e.g. an `InsightCallout` saying the transcript may not match the languages spoken.
- **Manage speakers open state:** `RecordedTranscriptCard` takes `manageSpeakersOpen` /
  `defaultManageSpeakersOpen` / `onManageSpeakersOpenChange` for its popover.
- **`--shell-panel-h` layout token** (`60svh`): the height of a stacked panel (Summary & Q&A,
  analysis tabs) below `lg`, e.g. `h-(--shell-panel-h) lg:h-full`. Page stories use it instead of
  `h-[60svh]`.
- **`SLAI/Pages/Recording` story:** the review of an uploaded recording — audio, Summary & Q&A,
  Transcript and the one-card Speakers tab.

### Deprecated

- **`AddSourceForm` `uploading`:** use `loading`. It keeps working until the next major.

### Patch Changes

- **`SummaryCard` scrolls:** a long summary (or the earlier-version banner and earlier phases) now
  scrolls inside the card instead of being cut off, like `SessionChatCard`.
- **"Recordings" copy (SLAI):** the sidebar's nav item reads "Add recording" and its group
  "Recordings" ("No recordings yet"); the add form's title is "Add recording". Prop names, the
  `"source"` nav id and `SidebarSource.type: "pdf"` are unchanged.
- **`AudioPlayerCard` keeps outside seeks:** a seek through `audioRef` (e.g. playing a transcript
  line) made while a MediaRecorder WebM's length is being probed is no longer reset to the start,
  and the probe returns to where playback was rather than to 0. Scrubbing before the length is
  known is no longer dropped. Simulated playback (no `src`) now runs in real time (was 4×).
- **`RecordedTranscriptCard` follows `speakers`:** with `manageSpeakers`, the card now starts over
  from `speakers` when the prop changes (a new recording or re-analysis) instead of keeping the
  first list. Remove buttons are labelled with the speaker's name once it has one.
- **Session page story matches SLAI's Speakers tab:** `SLAI/Pages/Session` now shows Speaking time
  (`ContributionPanel`, speakers assigned to students) and the transcript by speaker with names
  from those assignments, recording offsets and play buttons, like `SLAI/Pages/Recording`, instead
  of the turn-based `ParticipationCard` and the Manage speakers popover. Story language labels use
  plain names ("English").
- **Segment play button** in `TranscriptUtteranceRow` is a `Button` (`secondary`, `icon-xs`)
  instead of a hand-styled `<button>`, and reports `aria-pressed`.
- `data-slot` on the roots of `AddSourceForm`, `SummaryCard`, `TranscriptCard`,
  `RecordedTranscriptCard`, `ParticipationCard` and `ContributionPanel`.

## 1.11.0

Install with `github:trail-ai-lab/trail-design-system#v1.11.0`.

### Minor Changes

- **`TranscriptCard` highlights several lines:** new `highlightedEntryIds` (with
  `onHighlightedEntryIdsChange`) emphasizes several entries at once, e.g. every line a chat answer
  cites when students built an idea across turns. It combines with `highlightedEntryId`; the first
  highlighted line in transcript order is scrolled into view, `autoScroll` pauses while any line is
  highlighted, and "Back to latest" clears both.

## 1.10.0

Install with `github:trail-ai-lab/trail-design-system#v1.10.0`.

### Minor Changes

- **`NewSessionForm` course materials always visible:** with `materials`, the "Course materials"
  section now shows before a class is picked, so teachers see it while filling in the form. Until
  a class is chosen, the picker reads "Pick a class first" and it and Upload are disabled. (It used
  to appear only once a class was picked.)

## 1.9.0

Install with `github:trail-ai-lab/trail-design-system#v1.9.0`.

### Minor Changes

- **Course materials (SLAI):** teachers can upload a class's syllabus, slides, readings and
  rubrics for Q&A to answer from. Materials belong to a class; a session can link the ones it
  should check first. New types `CourseMaterial` and `MaterialType`, with the helpers
  `MATERIAL_TYPE_LABELS`, `MATERIAL_ACCEPT`, `materialIcon` and `materialScopeLabel`.
  - `MaterialsTable`: a class's materials with name and size, type, "Used in" (whole class or
    sessions) and status. Row menus offer Retry, Download, Rename, a Type submenu and Delete; each
    appears only when you pass its handler. Includes empty and loading states. Page story
    `SLAI/Pages/ClassMaterials`.
  - `UploadMaterialsSheet`: a side sheet for uploading several files at once. Files start
    uploading as soon as they're dropped and report back through `uploads`, so there's no submit
    step. With `session`, a "Link to {session}" checkbox (on by default) links new files to that
    session. Also pass the class library as `materials` and the sheet opens with a "Used in
    {session}" picker for linking existing materials (`linkedIds` / `defaultLinkedIds` /
    `onLinkedIdsChange`); its title then reads "Course materials". The Live and Session review page
    stories open it from the Session / More actions menu and the Q&A "Manage" link, and their answers
    cite materials.
  - `SessionMaterialsPicker`: a searchable multi-select over the class library, with "Upload
    new…" at the end. It notes when picked materials are still processing.
- **`FileUploadItem` and `UploadStatusBadge` patterns:** a file row (icon, name, size) with a
  progress bar while uploading and an Uploading / Processing / Ready / Failed badge under the name,
  plus optional retry and remove buttons. Without `status` it's a plain selected file.
  `AddSourceForm` now uses it; its remove button reads "Remove {file name}".
- **`NewSessionForm` `materials`:** pass each class's materials (keyed by class name) to add an
  optional "Course materials" section, between Session details and Languages, once a class is
  picked. `onStartSession` now also receives `materialIds`. With `onUploadMaterials(klass)`, an
  Upload button beside the picker (and "Upload new…" in it) lets teachers upload while creating the
  session: open `UploadMaterialsSheet`, then add the new ids through the controllable
  `materialIds` / `defaultMaterialIds` / `onMaterialIdsChange` so they're pre-selected.
- **`SessionChatCard` materials:** `materials` (`{ ready, processing? }`) adds a line under "Ask
  SLAI", e.g. "Transcript + 3 course materials · 1 processing", or "Transcript only" when there
  are none. With `onMaterialsClick`, that line gets a "Manage" or "Add course materials" link.
  `ChatMessage.materials` (`ChatMaterialSource[]`: `name`, optional `location` like "slide 14")
  shows the materials an answer cited as chips next to its transcript `sources`.
- **`SessionActions` `onOpenMaterials`:** adds "Course materials" to the Session menu.
- **`SlaiSidebar` class materials:** `SidebarClass.materials` (`SidebarClassMaterials`: `href`,
  `active`, `count`) adds a "Course materials" row at the top of the class folder.

## 1.8.1

Install with `github:trail-ai-lab/trail-design-system#v1.8.1`.

### Patch Changes

- **`SummaryCard` history menu:** dates like "Oct 10, 11:44 AM" no longer wrap; the menu grows to
  fit them.

## 1.8.0

Install with `github:trail-ai-lab/trail-design-system#v1.8.0`.

### Minor Changes

- **`AudioPlayerCard` waveform:** a row of bars above the scrubber fills in with primary as it
  plays (as in the SLAI prototype). The bars are decorative — an even pattern, not the
  recording's loudness — unless you pass real `peaks` (0–1 per bar). `waveform={false}` hides
  them; they're left out in `compact`.
- **`TranscriptCard` translation switch:** `translationToggle` now renders a labelled
  "Translation" `Switch` in the header (as in the Showcase's Kitchen Island card) instead of an
  outline toggle button. Same props and behavior.
- **`SummaryCard` history:** `versions` (newest first, `{ id, label, summary }`) adds a history
  menu (clock icon) when there are two or more. Picking an earlier version shows it under an
  "Earlier version · …" note with "Show latest". Control the shown version with `versionId` /
  `defaultVersionId` / `onVersionIdChange` (`null` is the latest). New types `SummaryVersion`,
  `SummaryRange`.
- **`SummaryCard` "Summarize":** the header button reads "Summarize" (it read "Generate" /
  "Regenerate"); the prop is still `onRegenerate`. The empty state reads "Summarize what …
  discussed."
- **`SummaryCard` live summaries:** the check-in button is an outline button reading "Check in &
  summarize" (summarize what was said since the previous check-in, then start a new one);
  Summarize covers the whole session. `range` labels the shown summary: "Whole session", or
  "Since {since}" as before. `SummaryVersion.description` (e.g. "Check-in", "Whole session")
  shows under each entry in the history menu.
- **`TranscriptCard` highlighted line:** `highlightedEntryId` now scrolls that line into view. While
  a line is highlighted, `autoScroll` pauses so new lines don't carry it away; new
  `onHighlightedEntryIdChange` adds a "Back to latest" button that clears it and resumes
  following. The Live and Session page stories show clicking an answer to find its line (the
  session story switches to the Transcript tab).

## 1.7.0

Install with `github:trail-ai-lab/trail-design-system#v1.7.0`.

### Minor Changes

- **`TranscriptCard` students:** a single group's `students` now show as `StudentChip`s under the
  header (the same initials-avatar pills as `StudentRecordingScreen`) instead of a comma-separated
  line. Without names, the meta line still reads "N students". Applies to Live transcript and the
  session review "Transcript" tab.
- **`SessionChatCard` title:** reads "Ask SLAI" instead of "Q&A". The `SummaryQaPanel` tab stays
  "Q&A".
- **`SlaiSidebar` live marker:** the pulsing marker on "Live session" (`liveSessionActive`) reads
  "Running" instead of "Now".
- **`NewSessionForm` class picker:** a separator now sits between the class list and "+ New class"
  (when there are classes), matching `SpeakerAssignDropdown`'s "Add" item.
- **`RecordingUploadingPanel` `showAttempts`:** `false` hides the retry progress bar and
  "Attempt N of M" (default `true`). SLAI's student screen hides it.
- **`RecordingDonePanel` `actionVariant`:** `"outline"` shows the action as a secondary button
  (default `"default"`), for fallback actions such as the student's "Join as a new group".
- **`DetailList` pattern:** label–value facts in a muted box (muted labels left, `font-medium`
  tabular values right), matching the Showcase's Claimable Balance card. `RecordingReadyPanel`
  and `RecordingDonePanel` (name, duration, size) and `ActivityLogCard`'s expanded details now
  use it in place of their plain grids.
- **Status cards follow the Showcase "Syncing your accounts" card:** icon tile, then title,
  description and actions, built from `Empty` inside `Card` → `CardContent className="p-0"`.
  - `RecordingUploadingPanel`, `RecordingDonePanel` and `UploadErrorPanel` now show their own
    title under the icon, with a new `title` prop (defaults "Uploading recording", "Recording
    saved", "Upload failed"). Put them in `CardContent className="p-0"`, not under a `CardTitle`.
    `RecordingDonePanel`'s `note` moves above the details as the description.
  - `SaveRecordingDialog` hides its header visually in the uploading, done and error phases,
    since the panel shows the title.
  - `VerifyEmailCard` (verifying), `ResetPasswordCard` (checking link, password updated) and
    `AccessGate` (error, unverified, pending) use the same layout in place of a loose icon
    above a `CardTitle`. "Password updated" gains a success icon.
  - `MicPermissionError` uses the default empty-state title size, like the other status cards,
    and its buttons read "Reload page" and "Try again" (sentence case).
- **`SummaryCard` Generate / Regenerate** moves from the footer to the header, beside the scope
  badge, like `TranscriptCard`'s header action. The footer now only holds "Check in" (when
  `onCheckIn` is set).
- **`DiarizationPanel` card:** until speakers are found (idle, analyzing, failed, no speech) the
  form and status sit in a "Speakers" card, like the other review tabs. New `scopeLabel` prop
  shows the scope badge. Once `ready`, the form still sits above `children`.
- **`TranscriptCard` after a session:**
  - `status={null}` hides the status badge (no "Uploaded" badge in session review).
  - `translationToggle` adds a "Translation" toggle to the header that shows or hides each
    line's translation; on by default. Control it with `showTranslations` /
    `defaultShowTranslations` / `onShowTranslationsChange`. "Translated to …" hides with them.
- **`LiveWaveform`** (new, SLAI): scrolling bars of the microphone level, modeled on the
  Showcase's live audio waveform. It reads the recorder's own `stream` (never opens the mic or
  stops its tracks): a dotted line while idle, red bars while recording, frozen and dimmed while
  paused, a gentle wave while `loading`. Decorative (`aria-hidden`); the timer and caption carry
  the state.
- **`RecordingControl` `audioStream`** (and `StudentRecordingScreen` `audioStream`): pass the
  recorder's mic stream (`null` until it has one) to show a `LiveWaveform` under the timer.

### Patch Changes

- **Select padding:** `NewSessionForm`, `GlobalSearch` and `VidyaMapPlaceholder` selects now wrap
  their items in `SelectGroup`, which carries the list's padding, so the items are inset like
  the Showcase examples instead of touching the popup's edges. When you build a `Select`, always
  put its items inside a `SelectGroup`.

## 1.6.0

Install with `github:trail-ai-lab/trail-design-system#v1.6.0`.

### Minor Changes

- **`UploadErrorPanel` `onDiscard`:** a "Discard" button that confirms before throwing the
  recording away, like `RecordingReadyPanel`'s.
- **`GroupSetupForm` `maxStudents`:** caps how many students a group can add (default 6, matching
  SLAI's API). At the cap the student input locks with "Groups can have up to 6 students." and the
  counter reads "6/6 added".

### Patch Changes

- **`SaveRecordingDialog` upload error:** the error phase showed an unconfirmed "Start over" wired
  to `onDiscard`, so one click after a failed upload deleted the recording. It now shows "Discard"
  behind the same confirmation as the form phase.

## 1.5.0

Install with `github:trail-ai-lab/trail-design-system#v1.5.0`. (This tag's `package.json` still
reads `1.4.0`; the code is 1.5.0.)

### Minor Changes

- **`TranscriptGroup.recordedSeconds`:** a group's recording time (pauses excluded, from your own
  clock). `TranscriptCard` shows it as a small `RecordingTimer` after the status badge while that
  group is in scope; the combined "All groups" view shows none. The Live page story drops its
  session-wide toolbar timer in favor of it.

### Patch Changes

- **`SlaiSidebar` nav:** the "Live" item is now labeled "Live session" (`id` stays `"live"`).
- **`SlaiSidebar` nav:** "Record audio" is now labeled "Quick record" (`id` stays `"record"`).
- **`NewSessionForm` section headings:** "Session details" and "Languages" now use `SectionLabel`,
  the same uppercase label as "Class overview" / "Session goal" / "Students" in `GoalsPanel`.
- **Insight labels:** the `label` of `InsightItem` and `TranscriptQuote`, and "Academic language
  used" in `StudentInsightCard`, now use `SectionLabel`, so the expanded student card's sub-headings
  match the rest of the Goals tab. Also applies to the "Said" label in `SessionEvidenceStrip`.

## 1.4.0

Install with `github:trail-ai-lab/trail-design-system#v1.4.0`.

### Minor Changes

- **`ActivityLogCard` expandable events:** `ActivityLogEvent.details` (`{ label, value }[]`) adds a
  "Show details" toggle that reveals them under the event, e.g. every setting and result of a run.
- **`TranscriptCard` `action`:** a header action beside the scope badge, e.g. "Retranscribe…".
- **`RecordedTranscriptCard` `manageSpeakers`:** set `false` when speaker names come from elsewhere
  (e.g. assigned to students in a `ContributionPanel`). The card then hides its rename / add /
  remove controls and shows `speakers` as passed; before, later changes to `speakers` were ignored.

## 1.3.0

Install with `github:trail-ai-lab/trail-design-system#v1.3.0`.

### Minor Changes

- **`LanguageSettingsForm` / `LanguageSettingsSheet` `showProfanityFilter`:** set `false` to leave
  out the profanity filter where it isn't supported (e.g. quick recordings).
- **`StudentActivityScreen` (new):** the student's screen when a session has an activity — the
  activity fills the phone under a compact bar with the group, timer, record / stop and pause.
  Same rules as `StudentRecordingScreen`: status and Discard (confirmed) while recording, Leave
  otherwise, and `noAudioDetected` shows a warning.
- **`ActivityCard` `href`:** the whole card links to the activity (via `CardLink`), with a hover
  state.
- **`LanguageSettingsSheet` `description`:** the line under the title (default unchanged: "Changes
  may take up to 5 minutes to apply to active recordings.").

### Patch Changes

- **`TranscriptCard`:** a group with no known students no longer says "0 students".

## 1.2.0

Install with `github:trail-ai-lab/trail-design-system#v1.2.0`.

### Minor Changes

- **`cn` is exported** from the main entry: the class-name helper configured with Trail's named
  scales, so apps merging classes like `text-h2` or `shadow-raised` don't lose them (a plain
  `tailwind-merge` mistakes `text-h2` for a text color).
- **`AuthLayout` `header` and `footer`:** content at the top of the form side (e.g. a small logo
  link, so phones still show the brand) and under the form (e.g. a consent note).
- **`LoginForm` / `SignupForm` `description`:** the line under the title (defaults unchanged:
  "Sign in to continue", "Get started in a minute").
- **`VerifyEmailCard` `linkSent={false}`:** a "Send verification email" state for when no link
  has been sent yet; it calls `onResend`.
- **`ResetPasswordCard` `email`:** names the account in the description ("Choose a new password
  for jane@school.edu.").
- **`AccessGate` `messageMaxLength`:** caps the request note and shows a character count.

### Patch Changes

- **`LoginForm` / `SignupForm` in dark mode:** the "or continue with" label showed as a dark box
  on the card (it masked the divider with the page background); it now uses the card color.

## 1.1.1

Install with `github:trail-ai-lab/trail-design-system#v1.1.1`.

### Patch Changes

- **Next.js dev builds failed on `styles.css`** ("@import rules must precede all rules"): the
  Google Fonts `@import` sat in `globals.css` after `@import "tailwindcss"`, so once Tailwind
  expanded its import the font import was no longer first. It now opens `styles.css`; fonts load
  as before. Storybook's font import moved to the top of `storybook.css` the same way.

## 1.1.0

Install with `github:trail-ai-lab/trail-design-system#v1.1.0`.

### Minor Changes

- **`LinkProvider` (new pattern):** sets the component design-system links render with. Wrap the
  app once — `<LinkProvider component={Link}>` with Next.js `Link` — so links navigate
  client-side and respect the app's `basePath`. Without it, links stay plain `<a>` elements.
  `AppLink` renders an in-app link with it; `useLinkComponent()` reads it; type `LinkComponent`.
- **In-app links use `LinkProvider`:** `PageBreadcrumb` (`items[].href`), `CardLink`,
  `PersonRow` (`href`), `LoginForm` (`forgotPasswordHref`, `signupHref`), `SignupForm` and
  `ForgotPasswordForm` (`loginHref`). External links (`AuthLayout` home and tool links,
  `ActivityViewer`'s "Open in new tab", the invite join link) stay plain `<a>`.
- **`SlaiSidebar` navigates.** Every row was a button with no way to act on a click; now:
  - `navHrefs` (`Partial<Record<SlaiNavId, string>>`) turns the nav items into links.
  - `href` on `SidebarSession`, `SidebarSource` and `SidebarStudent` turns those rows into links.
  - Links use the `LinkProvider` component. Items without an href render as before.
- **`SlaiSidebar` row ids:** optional `id` on `SidebarClass`, `SidebarSession` and
  `SidebarSource`, used as the row key and reported back in `SidebarItemTarget` (`id`, plus
  `parentId` for a session's class), so apps don't have to look rows up by name. `activeSource`
  and `defaultOpenClass` accept an id or a name.
- **`SlaiSidebar` Download:** `onDownload(target)` adds a Download item to source rows' menu.
- **`SlaiSidebar` account menu:** `onLogout()` turns the footer's "…" button into an account menu
  with "Log out". `SidebarUser.avatarUrl` shows a profile photo (initials as the fallback).
- **`RecordingControl` can be driven by a real recorder.** New `state` (`RecordingState`:
  `"idle" | "recording" | "paused"`) and `seconds` props, and `onStart` / `onStop` / `onPause` /
  `onResume` events. Without `state` it keeps its own state and clock as before; the events fire
  either way. `pausable={false}` hides Pause / Resume for recorders that can't pause.
- **`RecordingControl` layout and captions:** Pause / Resume is now a labeled button under the
  record button (was an icon-only button beside it). One caption set for teacher and student
  screens: "Tap to start recording" · "Recording…" · "Paused — resume to continue, or stop to
  finish" (replaces "Tap to record" and the student "Tap to pause recording", which was wrong —
  tapping stops). The caption is a polite live region.
- **`StudentRecordingScreen` can be driven by a real recorder:** passes `state`, `seconds`,
  `status` and the recording events through to `RecordingControl`. While recording or paused,
  the header shows a `SessionStatusBadge` ("Recording" / "Paused") in place of Leave, so a
  student can't leave mid-recording. New `onDiscard` adds "Discard recording" with a
  confirmation ("Discard this recording?" · Keep recording / Discard). New `noAudioDetected`
  shows a "No audio detected" warning above the controls while recording.
- **`AudioPlayerCard` plays real audio.** New `src` plays the file on an `<audio>` element and
  takes the length from it (including `MediaRecorder` WebM files that report no duration).
  Without `src`, playback is simulated over `durationSeconds` as before. Also new: a mute button,
  `downloading` (spinner on the download button), `error` (shown inline in place of the controls;
  playback failures show "Audio playback failed."), and `audioRef` for seeking from outside, e.g.
  when a transcript line is played.
- **`AudioPlayerCard` layout:** the decorative waveform is removed (its bars didn't reflect the
  audio). `compact` is now a single row — play, "0:12 / 5:00", scrubber, mute, download — and
  keeps the download button.
- **Language pickers take `{ value, label }` options** (new types `LanguageOption`,
  `LanguageOptions`), so apps can store codes (e.g. `en-US`) and show names ("English (US)").
  Plain strings still work as both value and label. Applies to `LanguageCombobox` (`languages`),
  `LanguageMultiSelect` (`options`), `LanguageSettingsForm`, and the `languageOptions` of
  `AddSourceForm`, `RecordingReadyPanel` and `SaveRecordingDialog`. Search matches labels and
  codes.
- **`LanguageSettingsForm` separate lists:** `spokenLanguages` (Language 1 / 2) and
  `translationLanguages` ("Translate to"), for apps whose speech-to-text and translation
  languages differ; `languages` still sets both. `LanguageSettingsSheet` forwards all three.
- **`NewSessionForm`:** `defaultLanguages` seeds the language settings (e.g. the teacher's saved
  preference) and the three language list props are forwarded to the form.
- **`LanguageSettingsForm` with transcription off:** live translation and the profanity filter
  are hidden (they apply to the transcript), and turning transcription off also turns
  translation off.
- **`ActivityViewer` hosts real activities:**
  - `onMessage(data, event)` receives what the activity posts (e.g. simulation events). Only
    messages from the activity's own frame arrive; other windows are ignored.
  - `sandbox={null}` renders the iframe without a sandbox (Unity WebGL needs this). New `allow`
    (default `"autoplay; fullscreen"`), and fullscreen is allowed.
  - `variant="vidyamap"` takes `children`: the app's native activity fills the viewer in place
    of the placeholder form.
- **`ActivityViewer` on phones:** the iframe fills the area edge to edge (no card frame); place
  the viewer without padding there (`sm:p-(--shell-gap)`).
- **`TranscriptCard` live-session states:**
  - `TranscriptEntry.at` (exact time, epoch ms or ISO string) orders the "All groups" view by
    when lines were said. Without it lines are still ordered by `timestamp`, to the minute.
  - `checkIn` (`{ at, label }`) adds a "Checked in · 3:42 PM" divider where the latest
    check-in falls among the lines.
  - `TranscriptGroup.noisyAudio` shows a noisy-audio warning above the lines; in "All groups" one
    warning names every flagged group ("Audio may be too noisy in Group 1 and Group 2").
  - `interimText` shows words still being recognized, muted, after the last line.
  - `transcriptionEnabled={false}` shows "Live transcription is off"; `onOpenLanguageSettings`
    adds a "Language settings" button to it.
- **`NoisyAudioBanner` default copy:** "Repetitive output was removed, so this transcript may be
  incomplete. Move the device closer or reduce background noise."
- **`SessionActions` can remove a group:** with a single group selected, pass its name as
  `groupName` and handle `onRemoveGroup`. The Session menu then offers "Remove {group}…" (set
  apart, destructive), confirmed first: "Remove Group 2?" · "Group 2 leaves this session and its
  transcript is no longer shown. Students in it go back to set up a new group." · Remove group.
  The Session menu now also shows when removal is the only action.
- **`InvitePanel` / `InviteStudentsSheet` while the link is created:** `joinUrl` is optional;
  without it the QR code is a placeholder, the link field reads "Generating link…", and copy,
  open and "Generate new link" are disabled.
- **`GroupSetupForm`:** `loading` (the group is being created: "Joining…" with a spinner, button
  disabled so it can't be submitted twice) and `notice` (a warning at the top of the card, e.g.
  "Your group was removed by the teacher. Please set up a new group to continue.").

### Deprecated

- **`ActivityViewer` `onClose`:** the floating close button can cover the activity's own
  controls. Put the activity's name and a "Close activity" button in the page toolbar instead.
  Still works; removed in the next major version.

### Patch Changes

- **`SlaiSidebar`:** the footer's "…" button did nothing; it now only renders when `onLogout` is
  set. Row menus separate Delete from the other items with a divider.
- **`AudioPlayerCard`:** the download button rendered even without `onDownload` and did nothing;
  it now only shows when `onDownload` is set. At the end of a recording the play button is
  labeled "Replay".
- **`SessionActions`:** the Session menu has a minimum width, so "Language settings" no longer
  wraps onto two lines.
- **`GroupSetupForm`:** the group name is trimmed before `onContinue`, and the same student can't
  be added twice ("Mei is already in the group.").

## 1.0.0

Install with `github:trail-ai-lab/trail-design-system#v1.0.0`.

**First stable release.** The public API (exports, props, tokens, CSS files — see VERSIONING.md)
is now covered by semver: breaking changes only happen in a new major version, with migration
notes. Earlier tags (`v0.1.0`–`v0.5.0`) used a different numbering; see "Pre-1.0 history" below.

_Upgrading from an earlier tag:_ apply the migration notes of every pre-1.0 entry newer than
the version your tag shipped (e.g. from `v0.4.2`, which shipped 2.1.1: the 3.0.0 notes), then
the changes below.

### Major Changes

- **`RecordingCard` removed.** The quick recording page now shows `RecordingControl` directly in
  the content area, without a card, matching the student recording screen. _Migrate:_ render
  `<RecordingControl />` centered in the page (`flex flex-1 items-center justify-center
  p-(--shell-gap)`); the activity and language options are in the page toolbar.

- **`GroupSwitcher`: groups first, "All groups" last.** The first group is now the default
  selection instead of `ALL_GROUPS`. _Migrate:_ pages that seed their scope state with
  `ALL_GROUPS` should seed it with the first group's id; pass `defaultValue={ALL_GROUPS}` to keep
  the old default.

### Patch Changes

- **`StudentProgressView`:** the metric picker is now a `Tabs` list (matching Session review)
  above the progress chart, replacing the outline toggle group and its "Metric" label.
- **`ActivityViewer` (`variant="vidyamap"`):** the VidyaMap form now renders as a standalone,
  vertically centered card at form width (`max-w-sm`) instead of filling a full-size outer card.
- **Card headers are text only:** removed the header icon tile from `VidyaMapPlaceholder`,
  `ForgotPasswordForm` (sent state), `VerifyEmailCard` and `ResetPasswordCard` (invalid state).
  `VidyaMapPlaceholder`'s header is now left-aligned like the other in-app forms.
- **Clipped card edges in scroll containers:** `SessionEvidenceStrip` cards lost their top edge
  (a horizontal scroller clips vertically too); the strip now insets its content. The Activity,
  Invite and Language sheet bodies get a `pt-1` inset so the first item's focus ring isn't cut off.
- **Single-card pages are vertically centered** (`items-center-safe`) instead of top-aligned.

## Pre-1.0 history

Before 1.0.0, release tags didn't follow `package.json`. Each entry below is the `package.json`
version at the time, with the tag it shipped in. Entries marked "never tagged" were only
available as part of a later tag.

### 3.0.0 (shipped as tag `v0.5.0`)

#### Major Changes

- **Platform: React 19 only.** `peerDependencies` are now `react`/`react-dom` `^19.0.0`; React 18
  and the unused `next` peer are dropped. Built against Next.js 16, Tailwind CSS 4, Storybook 10,
  TypeScript 6. Requires Node 20.9+.
- **`trail/` is now `patterns/`.** The shared layer is renamed to match standard design-system
  terminology. Root (`.`) exports are unchanged. _Migrate:_ nothing, unless you imported the
  short-lived `./trail` subpath — use `./patterns` instead.
- **Placeholder tool subpaths removed:** `./aibat`, `./bias-audit`, `./casting-lab`,
  `./murder-mystery`, `./trail-console` (they exported nothing). They return when a tool ships
  its first component.
- **SLAI exports removed** (unused by any SLAI screen): `CheckinDivider`, `ConversationTimeline`,
  `FileList`, `GroupBuilder`, `GroupCard`, `LanguageChip`, `LiveGroupCard`, `LiveWaveform`,
  `RetranscribeToolbar`, `ScopeToggle`, `SessionGroupList`, `SessionSetupForm`, `SourceMetaCard`
  (and their types `RosterStudent`, `SessionGroup`, `GroupPreset`, `UploadedFile`,
  `SessionSetupValues`, `TimelineSegment`, `InsightScope`, `SessionGroupListItem`).
- **`SlaiSidebar` follows the Class → Session model.** _Migrate:_ `sessions` → `classes`,
  `defaultOpenSession` → `defaultOpenClass`, type `SidebarSession { periods }` →
  `SidebarClass { sessions }`, type `SidebarPeriod` → `SidebarSession`,
  `SidebarItemTarget.kind` `"session" | "period"` → `"class" | "session"`, nav id `"manage"` →
  `"live"`. New `liveSessionActive` prop shows a "Now" marker on the **Live** nav item.
- **`GroupSwitcher`:** `SwitcherGroup.memberCount` and `chunkCount` removed; tabs show the name only.
- **SLAI formatters moved:** `@/components/slai/lib/format` → `@/lib/format` (`initials`,
  `formatDuration`, `formatElapsed`, `formatBytes`).
- **Status color tokens are aliases now:** `--status-recording/paused/uploaded` =
  `var(--destructive/--warning/--info)`. Paused amber is slightly deeper (`--warning` meets 4.5:1
  as text). "Stopped" status renders neutral instead of blue.

#### Foundations

- **Token layers.** Hand-maintained tokens moved out of the generated `globals.css` into
  `semantic.css`, so regenerating the preset no longer drops them. Both new files are included in
  `styles.css`; `./semantic.css` and `./scales.css` are also exported. _Migrate:_ import `styles.css`
  instead of `globals.css` (or add `semantic.css` + `scales.css` after it).
- **Contrast fixes (WCAG AA):** dark-mode `--primary` is lighter (L 0.65) with dark
  `--primary-foreground` — 5.5:1 as text, was 2.35:1. Light `--muted-foreground` darkened to
  4.5:1 on `--muted`. `--ring` is now the brand primary and every focus ring is drawn at full
  strength (was 2.4:1 at best).
- **New scales** (`scales.css`): type `text-display|h1|h2|h3|title|body|body-sm|label|caption`,
  elevation `shadow-raised|overlay|modal`, motion `duration-fast|base|slow` and
  `ease-standard|emphasized`, stacking `z-raised|sticky|overlay|toast`.
- **Reduced motion:** all animation and transitions collapse when the OS setting is on.
- Removed the unused `--overlay` token.
- Foundations docs: new Radius, Elevation, Motion, Focus and Stacking pages; Typography documents
  the new scale. `SectionLabel` uses `text-label`.

#### Primitives

- **All shadcn primitives updated** to the latest registry (`radix-rhea` style) via the new
  `pnpm ui:update` script: React 19 function components (no more `forwardRef`), improved focus
  styling for checkboxes and field labels, dropdown menus match their trigger width, calendar
  class handling fixes.
- **`cn` replaces `clsx` + `tailwind-merge`** (shadcn's compiled merge engine, same output).
  `cn` is now configured with Trail's scales, fixing a bug where `cn("text-label",
  "text-muted-foreground")` dropped the size (any `text-<scale>` combined with a text color).

#### Quality gates

- **CI** (`.github/workflows/ci.yml`): format check, TypeScript, ESLint, unit tests, package and
  Storybook builds, and every story rendered in Chromium with axe accessibility checks — on every
  push and PR. Version tags must equal `package.json` `version`. Run it all locally with
  `pnpm check`.
- **ESLint** with Trail token rules: `trail/no-raw-colors` (palette colors, hex/rgb/hsl/oklch in
  class strings) and `trail/no-arbitrary-values` (`text-[…]`, `z-[…]`, `shadow-[…]`, …).
- **Prettier** with Tailwind class sorting; the repo is formatted once.
- **Storybook moved to Vite** (`@storybook/react-vite`) so stories run as Vitest browser tests;
  `next` is no longer a dev dependency. Chromatic (never configured) removed.
- **Accessibility fixes found by the new checks:** contrast of meaning colors on their own tints
  (`--warning`, `--destructive`, `--success`, `--info`, `--muted-foreground` darkened), faded
  text (opacity / `/70`) replaced, `SlaiSidebar` list structure, labels for language/speaker
  pickers and progress bars, `LanguageSettingsForm` duplicate IDs (now `useId`), `Dropzone`
  nested controls, footer heading order. Remaining upstream issues are disabled per rule, per
  story, with the reason.
- **Bug fixes:** `EventDetail` crashed when it had related papers (a duplicated heading inside
  `SectionLabel`); `RenameDialog` no longer resets its draft from an effect; the search
  shortcut label no longer sets state in an effect; `TranscriptCard` now shows its
  `translationLanguage`.
- _Migrate:_ wrap your app root in `TooltipProvider` (shadcn's Tooltip now requires it).

#### Component conventions

- **API conventions** (CLAUDE.md "Component API Conventions"): `value`/`defaultValue`/
  `onValueChange`, `open`/`defaultOpen`/`onOpenChange` (all optional), `loading` vs a `status`
  union, `isX` booleans, `data-slot` on every component root, accessibility as part of the API.
  New `useControllableState` helper (`src/lib`).
- _Migrate:_
  - `LanguageMultiSelect`, `LanguageSettingsForm`, `LanguageSettingsSheet`: `onChange` →
    `onValueChange` (all now also accept `defaultValue`; the sheet accepts `defaultOpen`).
  - `StudentChip`: `selected` → `isSelected`.
  - `RecordingControl`: `pending` → `status`.
  - `RenameDialog`, `DeleteConfirmDialog`, `SaveRecordingDialog`, `GlobalSearch`: `open` and
    `onOpenChange` are optional; `RenameDialog` gains `trigger` + `defaultOpen`.
- **New pattern `StatusBadge`** (tone + icon or dot): `SessionStatusBadge`, `VerdictBadge` and
  `EventStatusBadge` are built on it. `EventStatusBadge` "Upcoming" is now a tinted primary pill
  (was solid), matching the other status pills.
- **`GroupSwitcher`** is a single-select toggle group (radio semantics) instead of tabs without
  panels; same look. Accepts `defaultValue`.
- **Accessibility:** live regions on the live transcript, chat and summary; `StudentChip` is
  keyboard-operable (`aria-pressed`); chat citations are real buttons; lab header links set
  `aria-current="page"`; pickers accept `aria-label`.
- **New primitives:** `pagination`, `navigation-menu`, `drawer`. `collapsible` and `scroll-area`
  are now exported (they were installed but missing from the package).
- **`formatClock`** (m:ss) added to `lib/format`, replacing the audio player's private copy;
  formatters have unit tests.

#### Composition consistency

- **Summary on the right in both modes:** new `SummaryQaPanel` (Summary + Q&A tabs) is the right
  column on Live and Session review. Session review's left tabs are Goals, Transcript, Speakers,
  Activity; its primary toggle is now "Summary & Q&A". The All-groups view shows the panel full width.
- **Forms share one shape:** `GroupSetupForm` and `RecordingCard` are now Cards with a footer
  action; `NewSessionForm`'s description moved below its title; primary actions are default size.
  Task pages share one frame (top-aligned, `max-w-lg`; student screens `max-w-sm`).
- **Type scale in use:** headings across patterns, SLAI and the Lab Website use
  `text-h1|h2|h3` / `md:text-display`; new `text-hero` step for the home hero. Lab `h3`s now
  share one size (FocusAreas 24→20px, Pillars 18→20px).
- **Empty and error states:** transcript, chat, summary and search use `Empty`; search states
  render outside the result listbox; the sidebar gets "No sources yet". Blocking errors use one
  tinted `EmptyMedia`; inline errors use `Alert`; `IconTile` gains a `success` variant.
- **No nested cards / duplicated titles:** `VidyaMapPlaceholder` has `variant="embedded"`;
  recording panels no longer repeat the dialog title (_migrate:_ `RecordingUploadingPanel`'s
  `title` prop is removed).
- People rows use small avatars; `StudentInsightCard` shows one.
- All form IDs come from `React.useId()` (auth forms, new session, add source, recording,
  invite, VidyaMap). Field labels "Rename"/"File name" → "Name"; typographic ellipses (…).

#### Minor Changes

- **Stylesheet entry `styles.css`** (recommended): imports the theme, layout tokens and font
  tokens, and adds the Tailwind `@source` for the package — no manual `@source` needed. Also
  exported individually: `./globals.css`, `./layout.css` (page-chrome spacing used by
  `AppShell`, previously not shipped), `./fonts.css` (default font families).
- **Meaning color tokens:** `--success`, `--warning`, `--info` (+ `-foreground`), contrast-checked
  in both themes. Rule: one hue, one meaning.
- **New shared patterns:** `SectionLabel`, `PageBreadcrumb`, `PersonRow`, `IconTile`, `CardLink`,
  `ConfirmDialog`. `ModeToggle` gains `size`.
- **New SLAI pieces:** `InsightItem`, `TranscriptQuote`; `InsightCallout` gains `title`;
  `TranscriptCard` gains `title`; `statusLabel()` helper.
- **New lab-website piece:** `EventStatusBadge`.
- SLAI cards, rows and badges rebuilt on `Card` / `Item` / `Badge` / `Progress`; lab-website cards
  use `CardHeader`/`CardAction` and default `CardTitle` sizing; section labels unified.
- End session, discard recording and generate-new-link now ask for confirmation.
- Accessibility: keyboard-operable chat suggestions and activity picker (arrow keys), screen-reader
  status for group tabs, larger hit areas for small icon buttons.

- Switch the color preset from teal/green to red: new `--primary`, `--sidebar-primary`, `--chart-1..5`, and neutral ramp (`--muted`, `--accent`, `--border`, `--input`, `--ring`, `--foreground`) values in `src/tokens/globals.css` for both light and dark. Hand-added tokens (`--status-*`, `--overlay`, `--radius-card`) are unchanged.

- Add `ResearchDetail`, a full single-page layout for one research area (title, funders, a
  rendered-content slot for markdown/MDX body copy, an optional people section, and an optional
  publications slot) — the research-page counterpart to `EventDetail`. The Research listing page
  had a card (`ResearchCard`) and a Storybook-only page recipe, but no detail-page layout; this
  fills that gap for consumers building a `/research/[id]`-style page.

  Also adds `ResearchIntro`, the Research listing page's opening section — a mission statement
  paired with a numbered FAQ list, split two-up. The `LabWebsite/Pages/Research` Storybook recipe
  now composes `PageHeader` + `ResearchIntro` + `Pillars` (reused for a "Contributions" icon grid)
  + `ResearchCard` grid, matching the homepage recipe's use of real, reusable section components
  instead of page-local markup.

### 2.1.1 (shipped as tags `v0.3.1`–`v0.4.2`)

#### Patch Changes

- Every composed page story (`HomePage`, `NewsPage`, `PeoplePage`, etc.) was rendering
  `<LabFooter />` with no props, showing only the crest — Contact, Affiliations, and the
  feedback line never appeared since they're all conditional on props. Added a shared demo-props
  fixture (`stories/lab-website/lab-footer-demo-props.tsx`) and wired it into every composed page
  story so Storybook now shows the footer's full content everywhere. No component changes.

### 2.1.0 (never tagged)

#### Minor Changes

- `FocusAreas`: add an optional `iconClassName` prop (defaults to `size-16 text-primary`, matching
  prior behavior) so consumers passing a richer illustration instead of a small Lucide-style icon
  can size it appropriately. Also adds `overflow-hidden` to the icon card so larger icons stay
  clipped to its rounded corners.

### 2.0.3 (never tagged)

#### Patch Changes

- Add weight 400 to the Montserrat fallback `@import` in `globals.css`. Headings (`h1`–`h4`,
  and any `font-heading` element) render at `font-weight: 400` by default with no explicit
  weight utility, but the font-family only shipped 500/600/700 — so browsers substituted the
  nearest available weight (500), rendering every heading visibly heavier than intended.
  Consumers using their own font loader (e.g. `next/font`) for `--font-heading` should make sure
  it also includes weight 400.

### 2.0.2 (shipped as tag `v0.3.0`)

#### Patch Changes

- Fix duplicated dividers in `NewsArchive` and `EventDetail`'s important-dates list: both drew a
  leading border on the outer container _and_ a trailing border on every item (including the
  last), producing an extra line above the first item — redundant with a `PageHeader`'s own
  bottom border directly above it — and a stray trailing line after the last item. Switched both
  to the same "border between items only" pattern already used by `PublicationList`
  (`border-t` + `first:border-t-0`) for visual consistency across all list-style components.

### 2.0.1 (never tagged)

#### Patch Changes

- Update the neutral gray family in `globals.css` (`background`, `foreground`, `muted`, `accent`,
  `border`, `input`, `ring`, `sidebar-*`) to match the design system's actual preset — these had
  drifted to a different (cooler, bluer) neutral than intended. Also add a `::selection` rule using
  `--primary`/`--primary-foreground` so text selection is consistent with the theme instead of
  falling back to the browser default.

### 2.0.0 (never tagged)

#### Major Changes

- Move `UwCrest` and `UwMasthead` from the shared `trail/` namespace (and the root `.` export) into
  `lab-website/`. Both are specific to the marketing-site chrome and aren't used by any other tool,
  so they no longer belong in the cross-tool `trail/` namespace. Import them from
  `@trail-ai-lab/trail-design-system/lab-website` instead of the root package.

### 1.0.0 (never tagged)

#### Major Changes

- Remove `lab-website/Footer`. `LabFooter` now covers everything it did (UW compliance links via
  the crest + "Part of the Universities of Wisconsin", plus the copyright line) and more —
  there's no remaining reason to keep both. Consumers importing `Footer` should switch to
  `LabFooter`.

### 0.6.0 (never tagged)

#### Minor Changes

- `LabFooter`: replace the `coordinates` prop with a built-in copyright line (Logo + `labName` +
  `year`, matching `Footer`'s copyright text). `LabFooter` is now a complete, self-sufficient
  footer — pages using it no longer need to also render `Footer`.

### 0.5.0 (never tagged)

#### Minor Changes

- Add `lab-website/LabFooter`: the rich marketing-site footer band (UW crest + tagline, Contact,
  Affiliations, optional feedback/coordinates strip) that was previously bespoke per-consumer
  code. The crest doubles as the lab's identity mark, so it's not paired with a wordmark — pair
  with the plain compliance `Footer` underneath (`showCrest={false}`) for the University links
  and copyright line.

### 0.4.0 (never tagged)

#### Minor Changes

- Extract `UwCrest` (previously a private helper inside `Footer`) into its own `trail/UwCrest`
  component so consumers can place the crest graphic elsewhere on the page — e.g. as a lab's
  visual identity mark in a footer, replacing a redundant wordmark repeat. `Footer`'s own
  `showCrest` behavior is unchanged.

### 0.3.0 (shipped as tag `v0.2.1`)

#### Minor Changes

- `Header`: add an optional `actions` prop, rendered between the nav links and the mobile menu
  button (visible on both desktop and mobile). Lets consumers drop in a theme toggle or similar
  control without forking the component. Non-breaking.

### 0.2.0 (shipped as tag `v0.2.0`)

#### Minor Changes

- a1a962f: Normalize component APIs toward Button's canonical patterns (Section 3 of the design
  system audit). Breaking prop renames:

  - `size` props across `Avatar`, `Card`, `Select`, `Switch`, `NativeSelect`, and
    `Sidebar`'s menu buttons now draw from a shared `ButtonSize` type exported from
    `ui/button.tsx`. `SidebarMenuSubButton`'s `size="md"` is now `size="default"`.
  - `LanguageChip`'s `kind` prop is now `variant`. `ResourceCard`'s `Resource` union
    discriminant is now `variant` instead of `type`. `ResearchCard`'s `item` prop is now
    `research`.
  - `DialogFooter`'s `showCloseButton` (the footer "Close" button) is now
    `showCloseAction`, disambiguating it from `DialogContent`'s `showCloseButton` (the
    corner close icon) — same name, two different elements, previously.
  - `SessionChatCard`'s `thinking` prop is now `loading`, matching `SummaryCard`.
  - `group-setup-form.tsx`'s internal `StepNumber` prop is now `isActive` instead of
    `active`.

  Non-breaking additions and fixes:

  - All 18 `lab-website` components now accept and forward `className`.
  - `InputGroupButton`'s `size="sm"` now actually renders at Button's real `sm` height
    (previously silently no-op'd at Button's default height due to the size prop never
    being forwarded).
  - Fixed callback-override bugs in `SidebarRail` and `InputGroupAddon` — a
    consumer-supplied `onClick` no longer silently replaces the built-in behavior.
    `Spinner`'s `role`/`aria-label` are now explicitly overridable.
  - `Publication.year` is now `number`, matching every other `year` field in the system.
  - `Combobox`'s `sideOffset` default changed from `6` to `4`, matching
    `Popover`/`DropdownMenu`.

- Prepare `lab-website` components for the trail-lab-website migration:

  - `EventDetail`: extend `EventDetailData` with `conferenceInfo`, `session`, `callForParticipation`,
    `submissionGuidelines`, `relatedPapers`, and an `actions` slot for app-level buttons (e.g. RSVP).
    `EventOrganizer` gains an optional `image`, rendered via `Avatar`. All additions are optional and
    non-breaking.
  - `Header`: fix the mobile menu button, which previously had no `onClick` handler and did nothing.
    It now opens a `Sheet` with the nav routes.
  - `Footer`: add an optional `showCrest` prop (default `true`) that renders the official UW crest
    graphic above the affiliation links, for visual parity with sites that previously hand-rolled it.
  - Add `trail/UwMasthead`, the University of Wisconsin–Madison compliance top bar (university +
    department links), shared chrome for any Trail tool site.
  - Add `trail/ModeToggle`, a light/dark/system theme switcher built on `next-themes` + `Popover` +
    `Tabs`, promoted out of a site-local implementation since the pattern is shared across tools.

- a1a962f: Section 5 (story/documentation coverage) of the design system audit. Mostly additive —
  new stories and JSDoc comments — plus two small component changes surfaced while writing
  them:

  - `RecordingControl` gains an optional `defaultState` prop (`"idle" | "recording" |
"paused"`, defaulting to `"idle"`) so its non-idle states can be demonstrated in
    Storybook without a real interaction. Real usage is unaffected — nothing currently
    passes this prop.
  - `ActivityLogCard` now renders a proper empty state (icon + "No activity yet" +
    description) instead of a blank, headerless table when `events` is `[]`.

  Also: added missing stories for `Collapsible` and `ScrollArea` (previously undocumented);
  expanded `Sidebar`'s story coverage (skeleton loading, nested submenus, actions/badges,
  outline variant, collapsed/icon mode); added JSDoc usage comments to all 18
  `lab-website` components disambiguating near-duplicates (`NewsArchive` vs `RecentNews`,
  `ResearchCard` vs `ResourceCard` vs `PublicationList`); documented the hand-added SLAI
  status color tokens in `ColorPalette.stories.tsx`; added missing states to
  `DropdownMenu`, `Combobox`, `RecordingControl`, and `ActivityLogCard` stories; and filled
  smaller gaps in `Table`, `Chart`, `Sheet`, and `Typography` stories.

- a1a962f: Wire `lab-website` into the build and export map. `@trail/ui/lab-website` now resolves
  correctly for consumers — previously the subpath didn't exist in the published package
  despite the components being fully built.

#### Patch Changes

- a1a962f: Fix invalid `hsl(var(--sidebar-border))` shadow (oklch wrapped in `hsl()` was silently
  dropped by the browser) and replace raw-color/arbitrary-value patterns with semantic
  tokens: `Slider` thumb now uses `bg-background`/`ring-foreground` instead of
  `bg-white`/`ring-black`; new `--overlay`, `--radius-card`, and `--radius-xs` tokens
  replace repeated `bg-black/30` and `rounded-[...]` arbitrary values in
  `AlertDialog`/`Dialog`/`Sheet`/`Card`/`Chart`/`Tooltip`; `Sidebar`'s width constants
  moved from JS into `--shell-sidebar-*` tokens in `layout.css`.

### 0.1.0 (shipped as tags `v0.1.0`–`v0.1.4`)

Initial release.

- `ui/` — full Shadcn-based primitive set (Radix + Base UI), exported from the package root.
- `slai/` — SLAI tool components (recording flow, transcripts, activities, sidebar shell).
- `lab-website/` — Trail Lab marketing site components (`@trail/ui/lab-website`).
- `aibat`, `bias-audit`, `casting-lab`, `murder-mystery`, `trail-console` — stub subpackages, no components yet.

From here on, changes are tracked via [changesets](https://github.com/changesets/changesets) —
see [`.changeset/README.md`](.changeset/README.md) for how to add one to a PR. This file is
appended to automatically by `changeset version`; don't hand-edit entries above this line once
a real release has shipped.
