// Page shell / navigation
export { AppShell } from "./app-shell"
export {
  SlaiSidebar,
  type SidebarSession,
  type SidebarSource,
  type SidebarStudent,
  type SidebarItemTarget,
  type SidebarClass,
  type SidebarClassMaterials,
  type SidebarClassRoster,
  type SidebarUser,
  type SlaiNavId,
} from "./slai-sidebar"
export { SessionActions } from "./session-actions"

// SLAI-specific components
export { SessionStatusBadge, type SessionStatus } from "./session-status-badge"
export {
  LanguageSettingsForm,
  DEFAULT_LANGUAGES,
  defaultLanguageSettings,
  type LanguageSettingsValue,
} from "./language-settings-form"
export { LanguageSettingsSheet } from "./language-settings-sheet"
export type { LanguageOption, LanguageOptions } from "./lib/language-option"
export { NewSessionForm } from "./new-session-form"
export {
  SessionGoalsFields,
  sessionGoalsResult,
  standardsToPick,
  type SessionAssessmentValue,
  type SessionGoalsResult,
  type SessionGoalsValue,
} from "./session-goals-fields"
export { SessionGoalsDrawer, SessionGoalsDialog } from "./session-goals-drawer"
export {
  StandardMultiPicker,
  StandardPicker,
  type StandardFramework,
  type StandardOption,
} from "./standard-picker"
export { RecordingControl, type RecordingState } from "./recording-control"
export { LiveWaveform } from "./live-waveform"
export { GroupSetupForm, type GroupMember } from "./group-setup-form"
export { StudentChip } from "./student-chip"
export { MicPermissionError } from "./mic-permission-error"
export { StudentRecordingScreen } from "./student-recording-screen"
export { StudentActivityScreen } from "./student-activity-screen"
export { HeaderSwitch } from "./header-switch"
export {
  TranscriptCard,
  GroupsEmptyState,
  type TranscriptEntry,
  type TranscriptSpeaker,
  type TranscriptGroup,
} from "./transcript-card"
export {
  TranscriptUtteranceRow,
  type TranscriptUtterance,
} from "./transcript-utterance-row"
export { GroupSwitcher, ALL_GROUPS, type SwitcherGroup } from "./group-switcher"
export { InvitePanel, InviteStudentsSheet } from "./invite-students-sheet"
export {
  ActivityPicker,
  ActivityPickerSheet,
  type SessionActivity,
} from "./activity-picker"
export { ActivityCard } from "./activity-card"
export {
  SummaryCard,
  type SummaryPhase,
  type SummaryRange,
  type SummaryVersion,
} from "./summary-card"
export {
  SessionChatCard,
  type ChatMessage,
  type ChatMaterialSource,
  type ChatGrounding,
  type ChatFeedback,
} from "./session-chat"

// Post-session (review) components
export { AudioPlayerCard } from "./audio-player-card"
export {
  ParticipationCard,
  type ParticipationEntry,
} from "./participation-card"
export {
  RecordedTranscriptCard,
  type RecordedSpeaker,
  type RecordedEntry,
} from "./recorded-transcript-card"
export { ActivityLogCard, type ActivityLogEvent } from "./activity-log-card"

// Live-session building blocks
export { RecordingTimer } from "./recording-timer"
export { NoisyAudioBanner } from "./noisy-audio-banner"
export { AIDE_LABEL, SpeakerTags, type SpeakerRole } from "./speaker-tags"
export { SummaryText } from "./summary-text"

// Search, row actions, language pickers
export {
  GlobalSearch,
  useSearchShortcut,
  type SearchResult,
} from "./global-search"
export { RenameDialog } from "./rename-dialog"
export { NewClassDialog } from "./new-class-dialog"
export { DeleteConfirmDialog } from "./delete-confirm-dialog"
export { LanguageCombobox } from "./language-combobox"
export { LanguageMultiSelect } from "./language-multi-select"

// Diarization (speakers), recorded-audio details and upload flow
export { SpeakerForm, type SpeakerCountMode } from "./speaker-form"
export { SpeakerAssignDropdown } from "./speaker-assign-dropdown"
export {
  ContributionPanel,
  SPEAKER_FILLS,
  rosterId,
  rosterName,
  type ContributionSpeaker,
  type RosterEntry,
  type RosterStudent,
} from "./contribution-panel"
export { DiarizationPanel, type DiarizationState } from "./diarization-panel"
export {
  RecordingReadyPanel,
  RecordingUploadingPanel,
  RecordingProcessingPanel,
  RecordingDonePanel,
  UploadErrorPanel,
} from "./recording-panels"
export {
  SaveRecordingDialog,
  type SaveRecordingPhase,
} from "./save-recording-dialog"
export {
  AddSourceForm,
  type AddSourceFileState,
  type AddSourceUpload,
} from "./add-source-form"
export {
  SessionDestinationFields,
  type DestinationClass,
  type SessionDestination,
} from "./session-destination-fields"
export { MoveToSessionDialog } from "./move-to-session-dialog"

// Course materials (documents SLAI's Q&A answers from)
export {
  MATERIAL_ACCEPT,
  MATERIAL_TYPE_LABELS,
  materialIcon,
  materialScopeLabel,
  type CourseMaterial,
  type MaterialType,
} from "./lib/course-material"
export { MaterialsTable } from "./materials-table"
export { UploadMaterialsSheet } from "./upload-materials-sheet"
export { SessionMaterialsPicker } from "./session-materials-picker"

// Class roster (students linked across sessions)
export {
  parseRoster,
  type RosterImportRow,
  type RosterStudentFields,
  type RosterTableStudent,
  type RosterVoiceprint,
  type VoiceprintStatus,
} from "./lib/roster"
export { StudentRosterTable } from "./student-roster-table"
export { ClassroomAidesCard, type ClassroomAide } from "./classroom-aides-card"
export { AddStudentsDialog } from "./add-students-dialog"
export {
  VoiceprintRecordDialog,
  type VoiceprintRecordStatus,
} from "./voiceprint-record-dialog"
export {
  StudentVoiceRecorder,
  type StudentVoiceRecordStatus,
} from "./student-voice-recorder"
export { EditStudentDialog } from "./edit-student-dialog"
export { NamesToLinkCard, type UnlinkedName } from "./names-to-link-card"

// Activities
export { VidyaMapPlaceholder } from "./vidya-map-placeholder"
export { ActivityViewer } from "./activity-viewer"

// Student progress, goals and verdicts (from the SLAI prototype)
export { VerdictBadge, VerdictIcon, VerdictLegend } from "./verdict-badge"
export {
  VERDICT_LABELS,
  VERDICT_VALUE,
  WIDA_LABELS,
  widaLabel,
  widaVerdict,
  weakestVerdict,
  overallVerdict,
  type Verdict,
} from "./lib/verdict"
export type {
  ProgressMetric,
  StudentProgressData,
  StudentSessionData,
} from "./lib/student-progress"
export { InsightCallout } from "./insight-callout"
export {
  InsightItem,
  TranscriptEvidenceRow,
  type EvidenceDetails,
  TranscriptQuote,
} from "./insight-blocks"
export { ClassOverviewGrid, type OverviewStudent } from "./class-overview-grid"
export {
  StudentInsightCard,
  studentCardId,
  type StudentInsight,
  type StudentStandardResult,
  type StudentGoalResult,
  type StudentCulturalConnection,
  type StudentWidaLevel,
  type StudentWidaCriterion,
  type StudentEvidence,
  type AcademicTerm,
} from "./student-insight-card"
export {
  SessionGoalCard,
  type SessionGoalStandard,
  type SessionGoalWida,
  type SessionGoalCultural,
  type GoalCounts,
} from "./session-goal-card"
export {
  GoalsPanel,
  type GoalsPanelGoal,
  type LegacyGoalsPanelGoal,
} from "./goals-panel"
export { CheckProgress, type CheckStep } from "./check-progress"
export { ProgressChart } from "./progress-chart"
export {
  SessionEvidenceCard,
  SessionEvidenceStrip,
} from "./session-evidence-strip"
export { StudentProgressView } from "./student-progress-view"
export { SummaryQaPanel, type SummaryQaTab } from "./summary-qa-panel"
