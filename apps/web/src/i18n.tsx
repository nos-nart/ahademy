import type { ExamParseError } from "@ahademy/domain"
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useLayoutEffect,
	useMemo,
	useRef,
	useState
} from "react"
import type { WhiteboardCopy } from "./domains/curriculum/study-studio/whiteboard-paths"
import { m } from "./paraglide/messages"
import {
	baseLocale,
	deLocalizeUrl as paraglideDeLocalizeUrl,
	extractLocaleFromUrl,
	getLocale,
	isLocale,
	type Locale,
	locales,
	localizeUrl as paraglideLocalizeUrl,
	setLocale as paraglideSetLocale
} from "./paraglide/runtime"

export { extractLocaleFromUrl, getLocale, m }
export const SUPPORTED_LOCALES = locales
export type AhademyLocale = Locale
export const DEFAULT_LOCALE: AhademyLocale = baseLocale
export const isAhademyLocale = isLocale

export const extractLocaleFromPathname = (pathname: string): AhademyLocale | undefined => {
	const normalized = pathname.trim()
	const parsed = URL.parse(normalized, "http://localhost")
	const cleanPath = parsed?.pathname ?? normalized.split("?")[0]?.split("#")[0] ?? "/"
	if (cleanPath === "/en" || cleanPath.startsWith("/en/")) {
		return "en"
	}
	if (cleanPath === "/vi" || cleanPath.startsWith("/vi/")) {
		return "vi"
	}
	return undefined
}

export const deLocalizeUrl = (inputUrl: URL): URL => paraglideDeLocalizeUrl(inputUrl)

export const localizeUrl = (
	inputUrl: URL,
	localeOrOptions?: AhademyLocale | { readonly locale?: AhademyLocale }
): URL => {
	if (localeOrOptions === "vi" || localeOrOptions === "en") {
		return paraglideLocalizeUrl(inputUrl, { locale: localeOrOptions })
	}
	if (localeOrOptions?.locale !== undefined) {
		return paraglideLocalizeUrl(inputUrl, { locale: localeOrOptions.locale })
	}
	return paraglideLocalizeUrl(inputUrl)
}

export interface I18nMessages {
	readonly brand: {
		readonly name: string
		readonly badge: string
		readonly tagline: string
	}
	readonly nav: {
		readonly ariaLabel: string
		readonly learn: string
		readonly applications: string
		readonly exam: string
		readonly progress: string
		readonly community: string
		readonly studio: string
		readonly schedule: string
		readonly tutor: string
		readonly admin: string
		readonly byok: string
		readonly languageLabel: string
		readonly viLabel: string
		readonly enLabel: string
		readonly themeLabel: string
		readonly lightLabel: string
		readonly darkLabel: string
		readonly systemLabel: string
		readonly moreLessons: string
		readonly skipToContent: string
		readonly menuOpenAria: string
		readonly menuTitle: string
		readonly menuDescription: string
		readonly menuClose: string
		readonly onboardingSkipButton: string
		readonly tutorOpenSidebarAria: string
	}
	readonly learnHero: {
		readonly ariaLabel: string
		readonly badge: string
		readonly title: string
		readonly subtitle: string
		readonly searchPlaceholder: string
		readonly searchClear: string
		readonly advancedButton: string
		readonly scopeAll: string
		readonly scopePreferences: string
		readonly configurePreferences: string
		readonly fallbackStageNotice: string
		readonly fallbackCatalogNotice: string
		readonly emptySearchTitle: string
		readonly emptySearchDescription: string
		readonly resetFiltersButton: string
		readonly dialogTitle: string
		readonly dialogDescription: string
		readonly queryLabel: string
		readonly stageLabel: string
		readonly gradeLabel: string
		readonly allGradesOption: string
		readonly subjectsLabel: string
		readonly topicsLabel: string
		readonly difficultyLabel: string
		readonly difficultyAll: string
		readonly difficultyBasic: string
		readonly difficultyIntermediate: string
		readonly difficultyAdvanced: string
		readonly labOnlyLabel: string
		readonly savePrefsLabel: string
		readonly applyButton: string
		readonly useProfileButton: string
		readonly clearSelectionButton: string
		readonly defaultStageLabel: string
		readonly illustrationPanelAria: string
		readonly illustrationSvgAria: string
		readonly svgGoalNode: string
		readonly svgFormulaNode: string
		readonly svgTrapNode: string
		readonly svgFactANode: string
		readonly svgFactBNode: string
		readonly selectTopicPrompt: string
		readonly interactiveLabBadge: string
		readonly allStagesOption: string
		readonly stagePrefix: string
		readonly subjectPrefix: string
		readonly subjectSelectAria: string
		readonly allSubjectsOption: string
		readonly selectedSubjectsCountFormat: (count: number) => string
		readonly topicCountBadgeFormat: (count: number) => string
		readonly adminTopicsButton: string
	}
	readonly conceptReader: {
		readonly realWorldAria: string
		readonly step1Title: string
		readonly analogyAria: string
		readonly step2Title: string
		readonly practiceAskAiButton: string
		readonly practiceCorrectFeedback: string
		readonly practiceIncorrectFeedbackFormat: (
			earned: number | string,
			max: number | string
		) => string
		readonly markRepairedButton: string
		readonly transferRetryHint: string
		readonly flowAllSteps: string
		readonly flowStep4Studio: string
		readonly methodSignalLockedCue: string
		readonly openApplicationsButton: string
		readonly contributeRequiredHint: string
		readonly practiceEmptyWarning: string
		readonly practiceWrongRecoveryHint: string
		readonly practiceRevealExplanationToggle: string
		readonly transferPriorityHint: string
		readonly nextStepMethods: string
		readonly nextStepPractice: string
		readonly nextStepStudio: string
		readonly footerHeading: string
		readonly footerHelpfulPrompt: string
		readonly footerHelpfulYes: string
		readonly footerHelpfulNo: string
		readonly footerVotedBadge: string
		readonly footerThanks: string
		readonly feedbackReasonUnclear: string
		readonly feedbackReasonTypo: string
		readonly feedbackReasonExample: string
		readonly feedbackReasonJump: string
		readonly feedbackReasonOther: string
		readonly feedbackCommentPlaceholder: string
		readonly feedbackSubmitButton: string
		readonly contribHeading: string
		readonly contribAltMethod: string
		readonly contribSimilarExercise: string
		readonly contribReportError: string
		readonly contribRealWorld: string
		readonly examArchiveHeading: string
		readonly examArchiveEmpty: string
		readonly examArchiveOpenButton: string
		readonly lessonQaButton: string
		readonly part3GridValid: string
		readonly part3GridTooLong: string
		readonly part3GridInvalid: string
		readonly tfStatementExplainPrefix: string
		readonly contribProblemTypeLabel: string
		readonly contribProblemTypePlaceholder: string
		readonly contribMethodLabel: string
		readonly contribMethodPlaceholder: string
		readonly contribWhenLabel: string
		readonly contribWhenPlaceholder: string
		readonly contribStepsLabel: string
		readonly contribStepsPlaceholder: string
		readonly contribPendingBannerFormat: (label: string) => string
		readonly methodsWorkspaceAria: string
		readonly practiceShortAriaPrefix: string
	}
	readonly stepper: {
		readonly sectionAria: string
		readonly defaultTitle: string
		readonly goalPrefix: string
		readonly startButton: string
		readonly findingFormulaPrefix: string
		readonly retryButton: string
		readonly completedMessage: string
		readonly flipToForwardButton: string
		readonly step4Title: string
		readonly finalAnswerPrefix: string
		readonly treeHeading: string
		readonly badgeGoal: string
		readonly badgeFormula: string
		readonly badgeGiven: string
		readonly badgeActive: string
		readonly badgeResolved: string
		readonly replayButton: string
		readonly askAiButton: string
		readonly hintHeading: string
	}
	readonly lab: {
		readonly barHintUnmatched: string
		readonly balanceHintTooHeavy: string
		readonly balanceHintTooLight: string
		readonly balanceSvgAria: string
		readonly sandboxHintTooLow: string
		readonly sandboxHintTooHigh: string
		readonly sandboxGaugeLabel: string
		readonly sorterBucketsHeading: string
		readonly sorterBucketEmpty: string
	}
	readonly exam: {
		readonly sectionAria: string
		readonly paletteTitle: string
		readonly timeLabel: string
		readonly submitButton: string
		readonly questionPrefix: string
		readonly flagActive: string
		readonly flagInactive: string
		readonly trueButton: string
		readonly falseButton: string
		readonly shortAnswerAria: string
		readonly shortAnswerPlaceholder: string
		readonly minutesSuffix: string
		readonly questionCountPrefix: string
		readonly questionCountSuffix: string
		readonly startExamButton: string
		readonly syncingTitle: string
		readonly syncingBody: string
		readonly continueExamButton: string
		readonly confirmSubmitTitle: string
		readonly confirmSubmitBody: string
		readonly confirmSubmitButton: string
		readonly scoreResultPrefix: string
		readonly scorePointsSuffix: string
		readonly fullyCorrectPrefix: string
		readonly inspectQuestionPrefix: string
		readonly reviewDetailPrefix: string
		readonly backToSummaryButton: string
		readonly reviewBackwardTitle: string
		readonly starterHeading: string
		readonly starterSubheading: string
		readonly switcherLabel: string
		readonly studentAnswerLabel: string
		readonly officialAnswerLabel: string
		readonly unansweredLabel: string
		readonly cancelSubmitButton: string
		readonly submitStatsSummaryFormat: (
			answered: number,
			total: number,
			unanswered: number,
			flagged: number
		) => string
		readonly modeLockedHint: string
		readonly answeredProgressFormat: (answered: number, total: number) => string
		readonly timeWarning5m: string
		readonly timeWarning1m: string
		readonly retakeButton: string
		readonly prevMissedButton: string
		readonly nextMissedButton: string
		readonly partBreakdownHeading: string
		readonly part1Label: string
		readonly part2Label: string
		readonly part3Label: string
		readonly askAiTrigger: string
		readonly whiteboardToggleShow: string
		readonly whiteboardToggleHide: string
		readonly starterNoticeGuest: string
		readonly noOfficialAnswerKeyBadge: string
		readonly modePractice: string
		readonly modeChallenge: string
		readonly modeAria: string
		readonly challengeNotice: string
		readonly flaggedCountFormat: (count: number) => string
		readonly timeRemainingAria: string
		readonly paperSubtitleFormat: (subject: string, minutes: number, count: number) => string
		readonly part1ScoringHint: string
		readonly part2ScoringHint: string
		readonly part3ScoringHint: string
		readonly whiteboardSheetTitle: string
		readonly whiteboardSheetHint: string
		readonly whiteboardSheetClose: string
		readonly whiteboardQuestionCounterFormat: (current: number, total: number) => string
		readonly paletteLegendCurrent: string
		readonly paletteLegendAnswered: string
		readonly paletteLegendFlagged: string
		readonly paletteUnansweredCountFormat: (count: number) => string
		readonly strategyPanelTitle: string
		readonly strategyShowSources: string
		readonly strategyHideSources: string
		readonly strategyPhaseFirstLabel: string
		readonly strategyPhaseFirstBody: string
		readonly strategyPhaseSecondLabel: string
		readonly strategyPhaseSecondBody: string
		readonly strategyPhaseFinalLabel: string
		readonly strategyPhaseFinalBody: string
		readonly strategyTwoPassTitle: string
		readonly strategyTwoPassSummary: string
		readonly strategyTwoPassEvidence: string
		readonly strategyTwoPassCitation: string
		readonly strategyIncubationTitle: string
		readonly strategyIncubationSummary: string
		readonly strategyIncubationEvidence: string
		readonly strategyIncubationCitation: string
		readonly strategyOffloadTitle: string
		readonly strategyOffloadSummary: string
		readonly strategyOffloadEvidence: string
		readonly strategyOffloadCitation: string
		readonly strategyRevisionTitle: string
		readonly strategyRevisionSummary: string
		readonly strategyRevisionEvidence: string
		readonly strategyRevisionCitation: string
		readonly strategyReappraisalTitle: string
		readonly strategyReappraisalSummary: string
		readonly strategyReappraisalEvidence: string
		readonly strategyReappraisalCitation: string
		readonly strategyThptScoringTitle: string
		readonly strategyThptScoringSummary: string
		readonly strategyThptScoringEvidence: string
		readonly strategyThptScoringCitation: string
		readonly contributeCta: string
		readonly contributeBackToExam: string
		readonly contributeTitle: string
		readonly contributeSubtitle: string
		readonly contributeCoverageFormat: (covered: number, total: number, votes: number) => string
		readonly contributeFilterAll: string
		readonly contributeFilterPart1: string
		readonly contributeFilterPart2: string
		readonly contributeFilterPart3: string
		readonly contributeFilterUnproposed: string
		readonly contributeFilterAria: string
		readonly contributeCommunityHeadingFormat: (votes: number) => string
		readonly contributeLeadingLabelFormat: (answer: string, percent: number) => string
		readonly contributeEmptyQuestion: string
		readonly contributeAnswerPrefixFormat: (answer: string) => string
		readonly contributeAuthorByFormat: (author: string) => string
		readonly contributeVoteBtnFormat: (count: number) => string
		readonly contributeVotedBtnFormat: (count: number) => string
		readonly contributeSubmitBtn: string
		readonly contributeShortPlaceholder: string
		readonly contributeTfPlaceholder: string
		readonly contributeNoMatches: string
		readonly contributeLobbyHint: string
		readonly contributeCompletedCta: string
		readonly libraryHeading: string
		readonly librarySubheading: string
		readonly libraryGuestSubheading: string
		readonly libraryProgressCompletedLabel: string
		readonly libraryProgressCompletedValueFormat: (attempted: number, total: number) => string
		readonly libraryProgressAvgLabel: string
		readonly libraryProgressAttemptsLabel: string
		readonly libraryProgressNoScore: string
		readonly librarySearchPlaceholder: string
		readonly librarySearchClear: string
		readonly libraryFilterSubjectAria: string
		readonly libraryFilterGradeAria: string
		readonly libraryFilterAllSubjects: string
		readonly libraryFilterAllGrades: string
		readonly libraryStatusAll: string
		readonly libraryStatusNotAttempted: string
		readonly libraryStatusAttempted: string
		readonly libraryStatusNeedsImprovement: string
		readonly libraryStatusAria: string
		readonly librarySortAria: string
		readonly librarySortDefault: string
		readonly librarySortLowest: string
		readonly librarySortHighest: string
		readonly librarySortTitle: string
		readonly libraryCountSummaryFormat: (shown: number, total: number) => string
		readonly libraryResetFilters: string
		readonly libraryNoMatchesTitle: string
		readonly libraryNoMatchesDescription: string
		readonly libraryRowLastScoreLabel: string
		readonly libraryRowBestScoreFormat: (score: string) => string
		readonly libraryRowAttemptsFormat: (count: number) => string
		readonly libraryRowNotAttempted: string
		readonly libraryRowTakeCta: string
		readonly libraryRowRetakeCta: string
		readonly libraryDeltaUpFormat: (delta: string) => string
		readonly libraryDeltaDownFormat: (delta: string) => string
		readonly libraryDeltaSame: string
		readonly backToLibrary: string
		readonly lobbyPreviousAttemptFormat: (
			last: string,
			correct: number,
			total: number,
			best: string,
			attempts: number
		) => string
		readonly scoreNormalizedLabelFormat: (score: string) => string
		readonly attemptNumberBadgeFormat: (count: number) => string
		readonly previousScoreChipFormat: (score: string) => string
		readonly bestScoreChipFormat: (score: string) => string
		readonly feedbackImprovedNewBestTitleFormat: (delta: string) => string
		readonly feedbackImprovedNewBestBodyFormat: (previous: string, current: string) => string
		readonly feedbackImprovedTitleFormat: (delta: string) => string
		readonly feedbackImprovedBodyFormat: (
			previous: string,
			current: string,
			best: string
		) => string
		readonly feedbackLowScoreTitle: string
		readonly feedbackLowScoreBodyFormat: (current: string) => string
		readonly feedbackDroppedTitle: string
		readonly feedbackDroppedBodyFormat: (
			current: string,
			previous: string,
			best: string
		) => string
		readonly feedbackBuildingTitle: string
		readonly feedbackBuildingBodyFormat: (current: string) => string
		readonly feedbackSteadyTitle: string
		readonly feedbackSteadyBodyFormat: (current: string) => string
		readonly feedbackExcellentTitle: string
		readonly feedbackExcellentBodyFormat: (current: string) => string
	}
	readonly progress: {
		readonly sectionAria: string
		readonly pageHeading: string
		readonly pageSubtitle: string
		readonly completedExamsTitle: string
		readonly averageScoreTitle: string
		readonly masteredConceptsTitle: string
		readonly needsReviewTitle: string
		readonly masteryBadgeFormat: (correct: number, attempts: number) => string
		readonly leaderboardTitle: string
		readonly colRank: string
		readonly colStudent: string
		readonly colBestScore: string
		readonly colDuration: string
		readonly reviewFlashcardsButton: string
		readonly openLessonButton: string
		readonly durationMinutesSecondsFormat: (minutes: number, seconds: number) => string
		readonly durationSecondsOnlyFormat: (seconds: number) => string
		readonly avatarStudioSummary: string
		readonly badgesSectionTitle: string
		readonly emptyMasteryTitle: string
		readonly emptyMasteryDescription: string
		readonly emptyMasteryCta: string
		readonly emptyLeaderboardTitle: string
		readonly emptyLeaderboardDescription: string
		readonly emptyLeaderboardCta: string
		readonly undoRepairedBannerFormat: (title: string) => string
		readonly undoRepairedAction: string
		readonly xpRulesSummary: string
		readonly repairHeading: string
		readonly repairSubtitle: string
		readonly repairClean: string
		readonly repairStartButton: string
		readonly repairMarkDoneButton: string
		readonly repairPriorityButton: string
		readonly avatarStudioMetaFormat: (frame: string, unlocked: number, total: number) => string
		readonly avatarStageHint: string
		readonly avatarPreviewingBannerFormat: (requirement: string) => string
		readonly avatarResetPreviewButton: string
		readonly avatarFramesLabel: string
		readonly avatarAccessoriesLabel: string
		readonly avatarPinsLabel: string
		readonly avatarPinNone: string
		readonly avatarPinEmptyHint: string
		readonly avatarEquippedLabel: string
		readonly avatarPreviewLabel: string
		readonly xpSelfStudyTitle: string
		readonly xpSelfStudyDesc: string
		readonly xpExamTitle: string
		readonly xpExamDesc: string
		readonly xpCommunityTitle: string
		readonly xpCommunityDesc: string
	}
	readonly homeFeed: {
		readonly greetingSignedInFormat: (name: string) => string
		readonly greetingGuest: string
		readonly heroIllustrationAlt: string
		readonly countdownEyebrow: string
		readonly countdownDaysLeftFormat: (days: number) => string
		readonly countdownToday: string
		readonly countdownPassed: string
		readonly countdownExamDateFormat: (date: string) => string
		readonly countdownChangeButton: string
		readonly countdownResetMilestone: string
		readonly countdownPromptTitle: string
		readonly countdownPromptSubtitleFormat: (grade: string) => string
		readonly countdownGuestPromptTitle: string
		readonly countdownGuestPromptSubtitle: string
		readonly countdownCustomButton: string
		readonly countdownDialogTitle: string
		readonly countdownDialogDescription: string
		readonly countdownNameLabel: string
		readonly countdownNamePlaceholder: string
		readonly countdownDateLabel: string
		readonly countdownDatePlaceholder: string
		readonly countdownValidationError: string
		readonly countdownSaveButton: string
		readonly countdownClearButton: string
		readonly countdownCancelButton: string
		readonly adviceEyebrow: string
		readonly adviceRepairTitleFormat: (count: number, title: string) => string
		readonly adviceRepairCta: string
		readonly adviceFlashcardsTitleFormat: (count: number, title: string) => string
		readonly adviceFlashcardsCta: string
		readonly adviceNextConceptTitleFormat: (title: string) => string
		readonly adviceNextConceptCta: string
		readonly adviceStarterTitleFormat: (title: string) => string
		readonly adviceStarterSubtitle: string
		readonly adviceStarterCta: string
		readonly pulseMastered: string
		readonly pulseMistakes: string
		readonly pulseDueCards: string
		readonly pulseExams: string
		readonly pulseViewProgress: string
		readonly pulseOpenSchedule: string
		readonly pulseScheduleEmpty: string
		readonly focusHeading: string
		readonly focusSubtitle: string
		readonly focusEditPrefs: string
		readonly focusSearchResultsHeadingFormat: (count: number) => string
		readonly focusExerciseCountFormat: (count: number) => string
		readonly focusOpenLesson: string
		readonly trendingHeading: string
		readonly trendingSubtitle: string
		readonly trendingThreadMetaFormat: (replies: number, votes: number) => string
		readonly trendingOpenCommunity: string
		readonly storiesHeading: string
		readonly storiesViewAll: string
		readonly lessonBackToHome: string
	}
	readonly applications: {
		readonly pageTitle: string
		readonly pageSubtitle: string
		readonly allSubjects: string
		readonly featuredLabel: string
		readonly readStory: string
		readonly practiceTopic: string
		readonly practiceTopicFull: string
		readonly searchPlaceholder: string
		readonly emptyTitle: string
		readonly emptyDescription: string
		readonly emptyReset: string
		readonly breadcrumbRoot: string
		readonly backToList: string
		readonly whyItMatters: string
		readonly everydayAnalogy: string
		readonly reactionPrompt: string
		readonly reactionThanks: string
		readonly practiceBandEyebrow: string
		readonly practiceBandDescription: string
		readonly nextStoryHeading: string
		readonly viewGridLabel: string
		readonly viewStackLabel: string
		readonly viewModeAria: string
		readonly newArticleButton: string
		readonly editArticleButton: string
	}
	readonly community: {
		readonly sectionAria: string
		readonly heading: string
		readonly subheading: string
		readonly newQuestionTitle: string
		readonly newQuestionDescription: string
		readonly titleInputAria: string
		readonly titleInputPlaceholder: string
		readonly bodyInputAria: string
		readonly bodyInputPlaceholder: string
		readonly postQuestionButton: string
		readonly analogiesHeading: string
		readonly byAuthorPrefix: string
		readonly helpfulButtonFormat: (count: number) => string
		readonly threadsHeading: string
		readonly explainedByPrefix: string
		readonly everydayAnalogyLabel: string
		readonly backwardHintLabel: string
		readonly replyFormHeading: string
		readonly replyAnalogyAriaPrefix: string
		readonly replyAnalogyPlaceholder: string
		readonly replyHintAriaPrefix: string
		readonly replyHintPlaceholder: string
		readonly sendExplanationButton: string
		readonly topExplainersTitle: string
		readonly topExplainersDescription: string
		readonly colMember: string
		readonly colHelpfulVotes: string
		readonly colApprovedAnalogies: string
		readonly colReplies: string
		readonly pendingReviewBannerFormat: (title: string) => string
		readonly analogiesEmptyTitle: string
		readonly analogiesEmptyDescription: string
		readonly memberDefaultBadge: string
		readonly categoryConcept: string
		readonly categoryExam: string
		readonly categoryAnalogy: string
		readonly guestReplyCta: string
		readonly replyToggleSummary: string
		readonly emptyThreadsTitle: string
		readonly emptyThreadsDescription: string
		readonly emptyExplainersTitle: string
		readonly emptyExplainersDescription: string
		readonly cancelButton: string
	}
	readonly byok: {
		readonly asideAria: string
		readonly title: string
		readonly badge: string
		readonly description: string
		readonly apiKeyLabel: string
		readonly questionLabel: string
		readonly questionPlaceholder: string
		readonly defaultPromptPlaceholder: string
		readonly missingKeyErrorFormat: (providerLabel: string) => string
		readonly missingQuestionError: string
		readonly generatingButton: string
		readonly generateButton: string
		readonly hidePromptButton: string
		readonly showPromptButton: string
		readonly systemPromptHeading: string
		readonly shareWithCommunityButton: string
		readonly practiceStepperTitle: string
		readonly groundedBadgePrefix: string
		readonly compactViewButton: string
		readonly splitQueueViewButton: string
		readonly openStudioButton: string
		readonly providerLabel: string
		readonly modelLabel: string
		readonly customModelLabel: string
		readonly intakePasteButton: string
		readonly intakeFileButton: string
		readonly intakeManualButton: string
		readonly addQueueSlotButton: string
		readonly pickerDetectedHeadingFormat: (count: number) => string
		readonly pickerDescription: string
		readonly pickerImportSelectedButtonFormat: (count: number) => string
		readonly pickerImportAllButtonFormat: (count: number) => string
		readonly pickerCancelButton: string
		readonly pickerFilterPlaceholder: string
		readonly pickerSolveSingleButton: string
		readonly queueHeadingFormat: (count: number) => string
		readonly queueStatusSolved: string
		readonly queueStatusDraft: string
		readonly queueEmptyQuestion: string
		readonly fileImportTitle: string
		readonly fileImportDescription: string
		readonly manualFormatLabel: string
		readonly manualCorrectChoiceLabel: string
		readonly manualPromptPlaceholder: string
		readonly manualLoadButton: string
		readonly splitTextButton: string
		readonly attachImageButton: string
		readonly attemptLabel: string
		readonly attemptPlaceholder: string
		readonly trapWarningTitle: string
		readonly socraticHintsHeadingFormat: (visible: number, total: number) => string
		readonly unlockNextHintButton: string
		readonly forwardSolutionTitle: string
		readonly hideSolutionButton: string
		readonly revealSolutionButton: string
		readonly finalAnswerLabel: string
		readonly followupTitle: string
		readonly followupDescription: string
		readonly followupYouLabel: string
		readonly followupPlaceholder: string
		readonly followupSendingButton: string
		readonly followupSendButton: string
		readonly apiKeyLabelOpenai: string
		readonly apiKeyLabelAnthropic: string
		readonly apiKeyLabelOpenrouter: string
		readonly apiKeyLabelOllama: string
		readonly apiKeyLabelLmstudio: string
		readonly localBaseUrlLabel: string
		readonly localBaseUrlHint: string
		readonly localKeylessBadge: string
		readonly defaultQuestionLabelFormat: (index: string | number) => string
		readonly examSectionLabel: string
		readonly customSectionLabel: string
		readonly singleQuestionDetectedStatus: string
		readonly multiQuestionDetectedStatusFormat: (count: number) => string
		readonly singleFileLoadedStatusFormat: (fileName: string) => string
		readonly pdfExtractedStatusFormat: (count: number, fileName: string) => string
		readonly docxExtractedStatusFormat: (count: number, fileName: string) => string
		readonly customModelPlaceholder: string
		readonly customModelEmptyError: string
		readonly customModelTooLongError: string
		readonly customModelBuiltinError: string
		readonly customModelDuplicateError: string
		readonly removeCustomModelAriaFormat: (slug: string) => string
		readonly fileInputAriaLabel: string
		readonly manualTypeMcqLabel: string
		readonly manualTypeTfLabel: string
		readonly manualTypeShortLabel: string
		readonly manualChoicePlaceholderFormat: (letter: string) => string
		readonly manualStatementPlaceholderFormat: (letter: string) => string
		readonly manualExpectedNumericPlaceholder: string
		readonly manualTolerancePlaceholder: string
		readonly manualExplanationPlaceholder: string
		readonly forwardStepLabelFormat: (stepNumber: number, description: string) => string
		readonly coachingPromptEli5Format: (questionId: string) => string
		readonly coachingPromptStepHintFormat: (questionId: string) => string
		readonly coachingPromptDeepFormulaFormat: (questionId: string) => string
		readonly followupSuggestionsLabel: string
		readonly followupSuggestionInsertButton: string
		readonly followupDefaultSuggestion1: string
		readonly followupDefaultSuggestion2: string
		readonly followupDefaultSuggestion3: string
		readonly followupMinimapAria: string
		readonly followupMinimapPrevButton: string
		readonly followupMinimapNextButton: string
		readonly followupMinimapTurnLabelFormat: (turnNumber: number | string) => string
		readonly followupMinimapAwaitingReply: string
		readonly followupRewindButton: string
		readonly followupHistoryHint: string
		readonly followupRichEditorHint: string
		readonly freeKeyGuideToggle: string
		readonly freeKeyGuideHide: string
		readonly freeKeyGuideStep1: string
		readonly freeKeyGuideStep2: string
		readonly freeKeyGuideStep3: string
		readonly freeKeyGuideLinkLabel: string
		readonly ollamaCorsCommandHint: string
		readonly testConnectionButton: string
		readonly testingConnectionButton: string
		readonly connectionReadyBadgeFormat: (latencyMs: number) => string
		readonly connectionUnauthenticatedBadge: string
		readonly connectionRateLimitedBadge: string
		readonly connectionModelMissingBadgeFormat: (model: string) => string
		readonly connectionUnreachableBadge: string
		readonly connectionInvalidEndpointBadge: string
		readonly connectionErrorBadge: string
		readonly discoveredModelsLabel: string
		readonly rememberKeyLabel: string
		readonly sessionOnlyBadge: string
		readonly clearKeyButton: string
		readonly stopTurnButton: string
		readonly streamingIndicator: string
		readonly errorInvalidApiKey: string
		readonly errorRateLimited: string
		readonly errorModelNotFoundFormat: (model: string) => string
		readonly errorEndpointBlocked: string
		readonly errorLocalUnreachable: string
		readonly errorContextOverflow: string
		readonly attachmentTooManyErrorFormat: (max: number) => string
		readonly attachmentUnsupportedMimeError: string
		readonly attachmentTooLargeError: string
		readonly canvasActionWhiteboardDrawnFormat: (count: number) => string
		readonly canvasActionMindmapUpdated: string
		readonly canvasActionUndo: string
		readonly canvasActionOpenStudio: string
		readonly canvasActionRunning: string
		readonly maskedKeyPrefix: string
		readonly dialogCloseLabel: string
	}
	readonly tutorWorkspace: {
		readonly backToHomeLabel: string
		readonly conversationTreeHeading: string
		readonly settledThreadsHeading: string
		readonly otherLessonsHeading: string
		readonly sourceLessonLabel: string
		readonly providerSetupToggleLabel: string
		readonly composerSkillHint: string
		readonly emptyChatHeading: string
		readonly emptyChatHint: string
		readonly modelSearchPlaceholder: string
		readonly modelSearchEmpty: string
		readonly configReadyLocalUnchecked: string
		readonly configReadyCloudKeyPresent: string
		readonly configMissingCloudKey: string
		readonly configOpenSetupAction: string
		readonly skillMenuTitle: string
		readonly skillKindCoachingBadge: string
		readonly skillKindStudioBadge: string
		readonly emptyThreadsHeading: string
		readonly emptyThreadsHint: string
		readonly newChatAction: string
		readonly deleteThreadAria: string
		readonly providerDialogTitle: string
		readonly providerDialogDescription: string
		readonly refreshAllProvidersAction: string
		readonly refreshingProvidersLabel: string
		readonly checkedJustNowLabel: string
		readonly providerStatusDisabled: string
		readonly providerStatusReady: string
		readonly providerStatusKeySaved: string
		readonly providerStatusMissingKey: string
		readonly providerStatusLocal: string
		readonly providerStatusError: string
		readonly providerStatusNotInstalled: string
		readonly providerStatusUnauthenticated: string
		readonly providerFreeBadge: string
		readonly providerLocalBadge: string
		readonly providerCliBadge: string
		readonly providerCliModelsHeading: string
		readonly providerCliOpenDocsAction: string
		readonly providerCliNoModels: string
		readonly providerDesktopCheckUpdatesAction: string
		readonly providerOpenCodeNotInstalledHint: string
		readonly providerDesktopLocalNoCorsNote: string
		readonly providerConnectionSectionHeading: string
		readonly providerModelsHeading: string
		readonly providerSearchModelsPlaceholder: string
		readonly providerEnabledToggleAria: string
		readonly providerOpenRouterFreeGuideTitle: string
		readonly providerOpenRouterFreeGuideBody: string
		readonly attachMenuAria: string
		readonly attachMenuTitle: string
		readonly attachImageAction: string
		readonly importFileAction: string
		readonly manualBuilderAction: string
		readonly analyzeBreakdownAction: string
		readonly closeExerciseToolsAction: string
		readonly generalSubjectLabel: string
		readonly subjectTreeHeading: string
		readonly newChatInSubjectAriaFormat: (subject: string) => string
		readonly homeAria: string
		readonly attachLessonAction: string
		readonly detachLessonAria: string
		readonly lessonPickerTitle: string
		readonly noLessonLinked: string
		readonly setupPromptMissingKeyTitle: string
		readonly setupPromptMissingKeyBodyFormat: (provider: string, model: string) => string
		readonly setupPromptLocalUnverifiedTitle: string
		readonly setupPromptLocalUnverifiedBodyFormat: (
			provider: string,
			model: string,
			endpoint: string
		) => string
		readonly setupPromptFailedTitle: string
		readonly setupPromptConfigureAction: string
		readonly setupPromptTestAction: string
		readonly setupPromptRetryAction: string
		readonly jumpToLatestLabel: string
		readonly starterPrompt1: string
		readonly starterPrompt2: string
		readonly starterPrompt3: string
		readonly freeGeminiTitle: string
		readonly freeGeminiSteps: string
		readonly freeOpenRouterTitle: string
		readonly freeOpenRouterSteps: string
		readonly deleteConfirmTitle: string
		readonly deleteConfirmDescription: string
		readonly deleteConfirmAction: string
		readonly deleteCancelAction: string
	}
	readonly admin: {
		readonly sectionAria: string
		readonly routeBadge: string
		readonly questionCountSuffix: string
		readonly uploadCardTitle: string
		readonly uploadCardDescription: string
		readonly uploadDropzoneTitle: string
		readonly uploadDropzoneDescription: string
		readonly uploadedPackReadyPrefix: string
		readonly questionPrefix: string
		readonly editQuestionButton: string
		readonly editingQuestionPrefix: string
		readonly insertPyramidButton: string
		readonly insertPedigreeButton: string
		readonly markdownContentAriaPrefix: string
		readonly sidebarGroupWorkspace: string
		readonly sidebarNavLessons: string
		readonly sidebarNavExams: string
		readonly sidebarNavStorage: string
		readonly sidebarNavModeration: string
		readonly sidebarBackToStudent: string
		readonly livePreviewLabel: string
		readonly guardUnauthenticatedBadge: string
		readonly lessonSaveArchivedBtn: string
		readonly lessonArchivedBannerFormat: (title: string, conceptId: string) => string
		readonly tableSearchPlaceholder: string
		readonly tableClearSearch: string
		readonly tableNoResultsTitle: string
		readonly tableNoResultsDescription: string
		readonly tableRowsPerPage: string
		readonly tablePrevPage: string
		readonly tableNextPage: string
		readonly tableShowingRangeFormat: (start: number, end: number, total: number) => string
		readonly tablePageIndicatorFormat: (page: number, pageCount: number) => string
		readonly lessonsTitle: string
		readonly lessonsDescription: string
		readonly lessonsCreateBtn: string
		readonly lessonsSearchPlaceholder: string
		readonly lessonsFilterAllSubjects: string
		readonly lessonsFilterAllStatuses: string
		readonly lessonsStatusPublished: string
		readonly lessonsStatusDraft: string
		readonly lessonsStatusArchived: string
		readonly lessonsColLesson: string
		readonly lessonsColSubjectGrade: string
		readonly lessonsColStatus: string
		readonly lessonsColContent: string
		readonly lessonsColVersion: string
		readonly lessonsColActions: string
		readonly lessonsContentSummaryFormat: (problemTypes: number, exercises: number) => string
		readonly lessonsActionEdit: string
		readonly lessonsActionPreview: string
		readonly lessonsActionDelete: string
		readonly lessonsEmptyTitle: string
		readonly lessonsEmptyDescription: string
		readonly lessonsBreadcrumbCreate: string
		readonly lessonsBreadcrumbEdit: string
		readonly lessonsBackToList: string
		readonly lessonsTabOverview: string
		readonly lessonsTabPractice: string
		readonly lessonsTabJson: string
		readonly lessonsNotFoundTitle: string
		readonly lessonsNotFoundDescriptionFormat: (conceptId: string) => string
		readonly lessonsLoadingEditor: string
		readonly examsTitle: string
		readonly examsDescription: string
		readonly examsTabLibrary: string
		readonly examsTabEditor: string
		readonly examsNewBtn: string
		readonly examsSearchPlaceholder: string
		readonly examsColExam: string
		readonly examsColSubject: string
		readonly examsColStructure: string
		readonly examsColStatus: string
		readonly examsColActions: string
		readonly examsStructureSummaryFormat: (count: number, version: number) => string
		readonly examsStatusPublic: string
		readonly examsStatusSaved: string
		readonly examsActionOpenPublic: string
		readonly examsActionActivate: string
		readonly examsActionEdit: string
		readonly examsActionDelete: string
		readonly examsEmptyTitle: string
		readonly examsEmptyDescription: string
		readonly examsEmptyCta: string
		readonly moderationTitle: string
		readonly moderationDescription: string
		readonly moderationTabThreads: string
		readonly moderationTabUsers: string
		readonly moderationTabTeachers: string
		readonly moderationSearchThreads: string
		readonly moderationSearchUsers: string
		readonly moderationSearchTeachers: string
		readonly moderationColPost: string
		readonly moderationColAuthor: string
		readonly moderationColStatus: string
		readonly moderationColActions: string
		readonly moderationColAccount: string
		readonly moderationColEmail: string
		readonly moderationColReason: string
		readonly moderationColTeacher: string
		readonly moderationColSchoolSubject: string
		readonly moderationColEvidence: string
		readonly moderationThreadHidden: string
		readonly moderationThreadVisible: string
		readonly moderationThreadApproveBtn: string
		readonly moderationThreadHideBtn: string
		readonly moderationThreadsEmptyTitle: string
		readonly moderationThreadsEmptyDesc: string
		readonly moderationBanUserIdLabel: string
		readonly moderationBanUserIdPlaceholder: string
		readonly moderationBanReasonLabel: string
		readonly moderationBanReasonPlaceholder: string
		readonly moderationBanHidePostsLabel: string
		readonly moderationBanSubmitBtn: string
		readonly moderationUnbanBtn: string
		readonly moderationUserBanned: string
		readonly moderationUserActive: string
		readonly moderationUsersEmptyTitle: string
		readonly moderationUsersEmptyDesc: string
		readonly moderationTeacherVerified: string
		readonly moderationTeacherRejected: string
		readonly moderationTeacherPending: string
		readonly moderationTeacherApproveBtn: string
		readonly moderationTeacherRejectBtn: string
		readonly moderationTeachersEmptyTitle: string
		readonly moderationTeachersEmptyDesc: string
		readonly moderationStatusThreadApprovedFormat: (threadId: string) => string
		readonly moderationStatusThreadHiddenFormat: (threadId: string) => string
		readonly moderationStatusUserBannedFormat: (userId: string) => string
		readonly moderationStatusUserUnbannedFormat: (userId: string) => string
		readonly moderationStatusTeacherApprovedFormat: (name: string) => string
		readonly moderationStatusTeacherRejectedFormat: (name: string) => string
		readonly moderationStatusFailed: string
		readonly moderationDefaultBanReason: string
		readonly moderationDefaultRejectNote: string
		readonly moderationDefaultApproveNote: string
		readonly jsonPreviewHeading: string
		readonly jsonPreviewStatusLive: string
		readonly jsonPreviewStatusStaleSyntax: string
		readonly jsonPreviewStatusStaleSchema: string
		readonly jsonPreviewSectionEli5: string
		readonly jsonPreviewSectionRealWorld: string
		readonly jsonPreviewSectionArticle: string
		readonly jsonPreviewSectionAnalogy: string
		readonly jsonPreviewSectionLab: string
		readonly jsonPreviewSectionBackwardTreeFormat: (count: number) => string
		readonly jsonPreviewSectionForwardFormat: (count: number) => string
		readonly jsonPreviewFinalAnswer: string
		readonly jsonPreviewSectionProblemTypesFormat: (count: number) => string
		readonly jsonPreviewSignalsLabel: string
		readonly jsonPreviewTrapsLabel: string
		readonly jsonPreviewCasioLabel: string
		readonly jsonPreviewMethodsLabelFormat: (count: number) => string
		readonly jsonPreviewExercisesLabelFormat: (count: number) => string
		readonly jsonPreviewGoalNode: string
		readonly jsonPreviewRuleNode: string
		readonly jsonPreviewFactNode: string
		readonly jsonPreviewStepPrefixFormat: (step: number) => string
	}
	readonly examParse: {
		readonly unsupportedFormat: string
		readonly readFailed: string
		readonly formatError: (error: ExamParseError) => string
	}
	readonly footer: {
		readonly ariaLabel: string
		readonly methodologyTitle: string
		readonly step1: string
		readonly step2: string
		readonly step3: string
		readonly step4: string
		readonly navigationTitle: string
		readonly stackTitle: string
		readonly stackR2: string
		readonly stackDb: string
		readonly stackByok: string
		readonly copyright: string
		readonly statusAria: string
		readonly statusChecking: string
		readonly statusOperational: string
		readonly statusLocalOnly: string
		readonly statusOffline: string
		readonly statusPanelTitle: string
		readonly statusWebLabel: string
		readonly statusApiLabel: string
		readonly statusAiLabel: string
		readonly statusStateOnline: string
		readonly statusStateOffline: string
		readonly statusStateLocal: string
		readonly statusStateByok: string
		readonly statusRecheck: string
		readonly illustrationAlt: string
	}
	readonly settings: {
		readonly sectionAria: string
		readonly heading: string
		readonly subheading: string
		readonly guestCardTitle: string
		readonly guestAvatarInitials: string
		readonly guestNoProfileBadge: string
		readonly guestCardDescription: string
		readonly guestLoginButton: string
		readonly badgesSuffix: string
		readonly authenticatedDescription: string
		readonly reopenOnboardingButton: string
		readonly signOutButton: string
		readonly academicCardTitle: string
		readonly academicCardDescription: string
		readonly displayNameLabel: string
		readonly displayNamePlaceholder: string
		readonly gradeTrackLabel: string
		readonly schoolLabel: string
		readonly schoolPlaceholder: string
		readonly targetSchoolLabel: string
		readonly targetSchoolPlaceholderMiddle: string
		readonly targetSchoolPlaceholderHigh: string
		readonly targetSchoolPlaceholderUniversity: string
		readonly focusSubjectsPrefix: string
		readonly saveAcademicButton: string
		readonly savedAcademicStatusFormat: (name: string, grade: string, school: string) => string
		readonly teacherCardTitle: string
		readonly teacherStatusVerified: string
		readonly teacherStatusPending: string
		readonly teacherStatusRejected: string
		readonly teacherStatusStudent: string
		readonly teacherCardDescription: string
		readonly teacherEmailLabel: string
		readonly teacherEmailPlaceholder: string
		readonly teacherCredentialLabel: string
		readonly teacherCredentialPlaceholder: string
		readonly teacherDefaultCredentialNote: string
		readonly teacherEndorsementHint: string
		readonly teacherSubmitButton: string
		readonly teacherSubmittedStatusFormat: (name: string) => string
		readonly preferencesCardTitle: string
		readonly preferencesCardDescription: string
		readonly preferencesAutoApplyLabel: string
		readonly preferencesSaveButton: string
		readonly preferencesSavedStatusFormat: (grade: string, subjects: string) => string
		readonly appearanceCardTitle: string
		readonly appearanceCardDescription: string
		readonly themeDescription: string
		readonly languageDescription: string
		readonly teacherDisclosureSummary: string
		readonly signOutConfirmTitle: string
		readonly signOutConfirmDescription: string
		readonly signOutConfirmAction: string
		readonly signOutCancelAction: string
		readonly birthDateLabel: string
		readonly birthDateHelper: string
		readonly birthDatePlaceholder: string
		readonly birthDateClearAria: string
		readonly avatarUploadButton: string
		readonly avatarUploadingButton: string
		readonly avatarRemoveButton: string
		readonly avatarRemovingButton: string
		readonly avatarFileInputAria: string
		readonly avatarUploadedStatus: string
		readonly avatarRemovedStatus: string
		readonly avatarErrorEmpty: string
		readonly avatarErrorUnsupportedType: string
		readonly avatarErrorTooLarge: string
		readonly avatarErrorDecodeFailed: string
		readonly avatarErrorStorageUnavailable: string
	}
	readonly studio: {
		readonly sectionTitle: string
		readonly sectionSubtitle: string
		readonly tabFlashcards: string
		readonly tabQuiz: string
		readonly tabMindmap: string
		readonly tabWhiteboard: string
		readonly panelTitle: string
		readonly panelSubtitle: string
		readonly foldPanel: string
		readonly unfoldPanel: string
		readonly backToLearn: string
		readonly openTutorDrawer: string
		readonly openTutorPage: string
		readonly sourceSelectAria: string
		readonly newBadge: string
		readonly toolsCountFormat: (count: number) => string
		readonly createdHeading: string
		readonly sourceBadgePrefix: string
		readonly storageDb: string
		readonly storageHybrid: string
		readonly storageOffline: string
		readonly customFlashcardTitle: string
		readonly customFlashcardSubtitle: string
		readonly customFrontPlaceholder: string
		readonly customBackPlaceholder: string
		readonly addFlashcardBtn: string
		readonly customCardsListLabel: string
		readonly deleteCardBtn: string
		readonly categoryIntuition: string
		readonly categoryFormula: string
		readonly categoryTrap: string
		readonly categoryPractice: string
		readonly quizAttemptsTitle: string
		readonly quizExportBtn: string
		readonly quizImportBtn: string
		readonly quizResetImportedBtn: string
		readonly mindmapAddBranchTitle: string
		readonly mindmapBranchPlaceholder: string
		readonly mindmapAddBranchBtn: string
		readonly mindmapResetDefaultBtn: string
		readonly examWhiteboardShow: string
		readonly examWhiteboardHide: string
	}
	readonly schedule: {
		readonly workspaceTitle: string
		readonly workspaceAria: string
		readonly newBlockButton: string
		readonly newBlockAria: string
		readonly todayButton: string
		readonly prevPeriodAria: string
		readonly nextPeriodAria: string
		readonly viewWeek: string
		readonly viewDay: string
		readonly viewMonth: string
		readonly viewModeAria: string
		readonly span6Days: string
		readonly span7Days: string
		readonly weekSpanAria: string
		readonly undoAria: string
		readonly redoAria: string
		readonly homeAria: string
		readonly miniCalendarAria: string
		readonly openSidebarAria: string
		readonly prevMonthAria: string
		readonly nextMonthAria: string
		readonly categoriesHeading: string
		readonly otherCalendarsHeading: string
		readonly vietnamHolidaysLabel: string
		readonly birthdaysCalendarLabel: string
		readonly birthdayFieldPlaceholder: string
		readonly birthdayClearAria: string
		readonly categoryLabels: {
			readonly school_class: string
			readonly extra_class: string
			readonly meeting: string
			readonly study_block: string
			readonly exam_deadline: string
		}
		readonly hoursFormat: (hours: string) => string
		readonly nextUpHeading: string
		readonly nextUpEmpty: string
		readonly syncGuestLocal: string
		readonly syncSyncing: string
		readonly syncSynced: string
		readonly syncError: string
		readonly syncRetryButton: string
		readonly weekdaysShort: {
			readonly 1: string
			readonly 2: string
			readonly 3: string
			readonly 4: string
			readonly 5: string
			readonly 6: string
			readonly 7: string
		}
		readonly weekdaysChip: {
			readonly 1: string
			readonly 2: string
			readonly 3: string
			readonly 4: string
			readonly 5: string
			readonly 6: string
			readonly 7: string
		}
		readonly weekdaysFull: {
			readonly 1: string
			readonly 2: string
			readonly 3: string
			readonly 4: string
			readonly 5: string
			readonly 6: string
			readonly 7: string
		}
		readonly gridAria: string
		readonly gridEventRoleDescription: string
		readonly gridResizeStartLabel: string
		readonly gridResizeEndLabel: string
		readonly gridDraftBlockLabel: string
		readonly gridRecurringBadge: string
		readonly gridOverrideBadge: string
		readonly monthGridAria: string
		readonly monthMoreEventsFormat: (count: number) => string
		readonly monthCreateOnDateAriaFormat: (date: string) => string
		readonly monthOpenDayAriaFormat: (date: string) => string
		readonly dialogCreateTitle: string
		readonly dialogEditTitle: string
		readonly dialogDescription: string
		readonly dialogRecurrenceLabel: string
		readonly dialogRecurrenceWeekly: string
		readonly dialogRecurrenceOneOff: string
		readonly dialogTitleLabel: string
		readonly dialogTitlePlaceholder: string
		readonly dialogCategoryLabel: string
		readonly dialogSubjectLabel: string
		readonly dialogSubjectNone: string
		readonly dialogWeekdaysLabel: string
		readonly dialogDateLabel: string
		readonly dialogDatePlaceholder: string
		readonly dialogStartTimeLabel: string
		readonly dialogEndTimeLabel: string
		readonly dialogTimeQuickPickAriaFormat: (label: string) => string
		readonly dialogDurationMinutesFormat: (minutes: number) => string
		readonly dialogDurationHoursFormat: (hours: number) => string
		readonly dialogDurationHoursMinutesFormat: (hours: number, minutes: number) => string
		readonly dialogTeacherLabel: string
		readonly dialogTeacherPlaceholder: string
		readonly dialogLocationLabel: string
		readonly dialogLocationPlaceholder: string
		readonly dialogNotesLabel: string
		readonly dialogNotesPlaceholder: string
		readonly dialogTitleRequiredError: string
		readonly dialogWeekdaysRequiredError: string
		readonly dialogTimeRangeError: string
		readonly dialogSaveButton: string
		readonly dialogDeleteButton: string
		readonly dialogCancelButton: string
		readonly scopeDialogTitle: string
		readonly scopeMoveDescriptionFormat: (date: string) => string
		readonly scopeResizeDescriptionFormat: (date: string) => string
		readonly scopeEditDescriptionFormat: (date: string) => string
		readonly scopeDeleteDescriptionFormat: (date: string) => string
		readonly scopeOnlyThisDate: string
		readonly scopeEveryWeek: string
		readonly scopeCancel: string
	}
	readonly auth: {
		readonly magicLinkCheckInboxTitle: string
		readonly magicLinkCheckInboxBodyFormat: (email: string) => string
		readonly magicLinkResendBtn: string
		readonly magicLinkDevPreviewBtn: string
		readonly magicLinkDevPreviewHint: string
		readonly googleUnconfiguredNotice: string
		readonly errorInvalidCredentials: string
		readonly errorUserExists: string
		readonly errorDisposableEmail: string
		readonly errorInvalidToken: string
		readonly errorNetwork: string
		readonly errorGeneric: string
		readonly submittingLabel: string
	}
	readonly onboarding: {
		readonly dialogAria: string
		readonly dialogTitle: string
		readonly dialogDescription: string
		readonly stepRole: string
		readonly stepStudentSchool: string
		readonly stepTeacherVerify: string
		readonly stepSubjects: string
		readonly roleStudentTitle: string
		readonly roleStudentDesc: string
		readonly roleTeacherTitle: string
		readonly roleTeacherDesc: string
		readonly displayNameLabel: string
		readonly displayNamePlaceholderStudent: string
		readonly displayNamePlaceholderTeacher: string
		readonly gradeLabel: string
		readonly stagePreviewHintFormat: (stage: string, subjects: string) => string
		readonly studentSchoolLabel: string
		readonly schoolPlaceholder: string
		readonly studentTargetSchoolLabel: string
		readonly studentTargetSchoolHint: string
		readonly targetSchoolPlaceholderMiddle: string
		readonly targetSchoolPlaceholderHigh: string
		readonly targetSchoolPlaceholderUniversity: string
		readonly teacherPrivacyTitle: string
		readonly teacherPrivacyBody: string
		readonly teacherSchoolLabel: string
		readonly teacherTrackLabel: string
		readonly teacherTrackAria: string
		readonly teacherTrackEdu: string
		readonly teacherTrackPortfolio: string
		readonly teacherDeptLabel: string
		readonly teacherDeptPlaceholder: string
		readonly teacherEmailEduLabel: string
		readonly teacherEmailContactLabel: string
		readonly teacherEmailEduPlaceholder: string
		readonly teacherEmailContactPlaceholder: string
		readonly teacherPortfolioLabel: string
		readonly teacherPortfolioPlaceholder: string
		readonly teacherNoteLabel: string
		readonly teacherNotePlaceholder: string
		readonly subjectsHeadingStudent: string
		readonly subjectsHeadingTeacher: string
		readonly subjectsHelper: string
		readonly summaryStudentFormat: (grade: string, count: number) => string
		readonly summaryStudentWithTargetFormat: (
			grade: string,
			count: number,
			targetSchool: string
		) => string
		readonly summaryTeacherFormat: (school: string, count: number) => string
		readonly errorTeacherSchoolRequired: string
		readonly errorTeacherEduEmailRequired: string
		readonly errorTeacherPortfolioRequired: string
		readonly skipButton: string
		readonly backButton: string
		readonly nextButton: string
		readonly submitStudentButton: string
		readonly submitTeacherButton: string
	}
	readonly editor: {
		readonly insertMathAria: string
		readonly flashcardFrontLabel: string
		readonly flashcardBackLabel: string
		readonly flashcardPreviewHeading: string
		readonly examEditQuestionBtn: string
		readonly examSaveQuestionBtn: string
		readonly examCancelEditBtn: string
		readonly examQuestionPromptLabel: string
		readonly examQuestionExplanationLabel: string
		readonly examOptionLabelFormat: (letter: string) => string
		readonly examStatementLabelFormat: (letter: string) => string
		readonly examExpectedNumericLabel: string
		readonly examToleranceLabel: string
		readonly examShortNumericInvalid: string
		readonly examShortToleranceInvalid: string
		readonly examAnswerKeyShortInvalidFormat: (questionNumber: number) => string
		readonly examQuestionSavedBanner: string
		readonly examProposalExplanationAria: string
		readonly examProposalExplanationPlaceholder: string
		readonly lessonMcqOptionsLabel: string
		readonly lessonTfStatementsLabel: string
		readonly paletteSearchPlaceholder: string
		readonly paletteSearchAria: string
		readonly paletteCategoryAria: string
		readonly paletteRecentLabel: string
		readonly paletteEmptyLabel: string
		readonly jsonFormatButton: string
		readonly jsonValidLabel: string
		readonly jsonInvalidLabel: string
		readonly jsonEmptyLabel: string
		readonly jsonErrorPositionFormat: (line: number, column: number) => string
	}
	readonly editorBlocks: {
		readonly addTooltip: string
		readonly addAria: string
		readonly dragTooltip: string
		readonly dragAria: string
		readonly menuAria: string
		readonly menuSearchPlaceholder: string
		readonly menuEmpty: string
		readonly groupActions: string
		readonly groupTurnInto: string
		readonly actionDuplicate: string
		readonly actionMoveUp: string
		readonly actionMoveDown: string
		readonly actionCopy: string
		readonly actionDelete: string
		readonly turnParagraph: string
		readonly turnH1: string
		readonly turnH2: string
		readonly turnH3: string
		readonly turnBullet: string
		readonly turnNumbered: string
		readonly turnTodo: string
		readonly turnQuote: string
		readonly turnCode: string
		readonly turnDivider: string
		readonly turnMath: string
		readonly turnTrap: string
		readonly turnLinkPreview: string
		readonly defaultTrapTitle: string
		readonly linkPreviewPopoverTitle: string
		readonly linkPreviewUrlPlaceholder: string
		readonly linkPreviewInsertBtn: string
		readonly linkPreviewFetching: string
		readonly linkPreviewInvalidUrl: string
		readonly linkPreviewCancelBtn: string
		readonly linkPreviewPastePrompt: string
		readonly linkPreviewPasteCreateBtn: string
		readonly linkPreviewPasteDismissBtn: string
		readonly editGeometry: string
	}
	readonly whiteboard: WhiteboardCopy & {
		readonly tools: WhiteboardCopy["tools"] & {
			readonly geometry: string
		}
		readonly editGeometry: string
	}
	readonly geometryBuilder: {
		readonly toolbarButtonLabel: string
		readonly toolbarButtonAria: string
		readonly dialogTitle: string
		readonly dialogDescription: string
		readonly mode2dLabel: string
		readonly mode3dLabel: string
		readonly modeToggleAria: string
		readonly presetLabel: string
		readonly presets2d: {
			readonly right_triangle: string
			readonly isosceles_triangle: string
			readonly circle_inscribed: string
			readonly parallelogram: string
			readonly trapezoid: string
			readonly blank: string
		}
		readonly presets3d: {
			readonly pyramid_sabcd: string
			readonly tetrahedron_sabc: string
			readonly prism_abca1b1c1: string
			readonly cube_abcd_a1b1c1d1: string
			readonly rectangular_box: string
			readonly cone: string
			readonly cylinder: string
			readonly sphere: string
			readonly frustum_cone: string
			readonly axes_oxyz: string
		}
		readonly tools2dAria: string
		readonly tools2d: {
			readonly select: string
			readonly point: string
			readonly midpoint: string
			readonly foot: string
			readonly intersection: string
			readonly segment: string
			readonly circle: string
			readonly right_angle: string
			readonly angle_arc: string
			readonly polygon: string
		}
		readonly tools3dAria: string
		readonly tools3d: {
			readonly orbit: string
			readonly edge: string
			readonly height: string
			readonly ratio_point: string
			readonly cross_section: string
		}
		readonly undoLabel: string
		readonly resetPresetLabel: string
		readonly deleteSelectedLabel: string
		readonly showGridLabel: string
		readonly interactiveRotationLabel: string
		readonly azimuthLabel: string
		readonly elevationLabel: string
		readonly radiusLabel: string
		readonly heightLabel: string
		readonly topRadiusLabel: string
		readonly styleSolidLabel: string
		readonly styleDashedLabel: string
		readonly styleAutoLabel: string
		readonly tickMarksLabel: string
		readonly parallelMarksLabel: string
		readonly angleKindLabel: string
		readonly angleKindArc: string
		readonly angleKindDoubleArc: string
		readonly angleKindRight: string
		readonly labelFieldLabel: string
		readonly resetAngleLabel: string
		readonly hint2dSelect: string
		readonly hint2dMidpoint: string
		readonly hint2dFoot: string
		readonly hint2dIntersection: string
		readonly hint2dSegment: string
		readonly hint2dCircle: string
		readonly hint2dAngle: string
		readonly hint2dPolygon: string
		readonly hint3dOrbit: string
		readonly hint3dEdge: string
		readonly hint3dHeight: string
		readonly hint3dRatioPoint: string
		readonly hint3dCrossSection: string
		readonly tabObjects: string
		readonly tabDsl: string
		readonly copyTikzLabel: string
		readonly copiedTikzLabel: string
		readonly dslPlaceholder: string
		readonly dslValidStatus: string
		readonly dslErrorPrefix: string
		readonly aiPromptPlaceholder: string
		readonly aiGenerateLabel: string
		readonly aiGeneratingLabel: string
		readonly aiErrorFallback: string
		readonly constraintLabels: {
			readonly free: string
			readonly midpoint: string
			readonly ratio: string
			readonly perpendicular_foot: string
			readonly on_circle: string
			readonly intersection_ll: string
			readonly parallel_offset: string
			readonly circumcenter: string
			readonly centroid: string
		}
		readonly unlockConstraintLabel: string
		readonly objectsEmptyLabel: string
		readonly ratioSliderLabel: string
		readonly sectionPointsLabel: string
		readonly sectionShapesLabel: string
		readonly sectionAnglesLabel: string
		readonly closeLabel: string
		readonly cancelLabel: string
		readonly insertLabel: string
		readonly updateLabel: string
		readonly canvasAria2d: string
		readonly canvasAria3d: string
		readonly zoomInLabel: string
		readonly zoomOutLabel: string
		readonly zoomResetLabel: string
		readonly zoomFitLabel: string
	}
	readonly desktop: {
		readonly badgeLabel: string
		readonly updateAvailableTitleFormat: (version: string) => string
		readonly updateDownloadingTitleFormat: (version: string, percent: number) => string
		readonly updateReadyTitleFormat: (version: string) => string
		readonly updateErrorTitleFormat: (message: string) => string
		readonly updateDownloadAction: string
		readonly updateRestartAction: string
		readonly updateRetryAction: string
		readonly updateDismissAction: string
		readonly updateCheckAction: string
	}
}

export const createMessagesForLocale = (locale: AhademyLocale): I18nMessages => {
	const opt = { locale } as const
	return {
		brand: {
			name: m.brand_name({}, opt),
			badge: m.brand_badge({}, opt),
			tagline: m.brand_tagline({}, opt)
		},
		nav: {
			ariaLabel: m.nav_aria_label({}, opt),
			learn: m.nav_learn({}, opt),
			applications: m.nav_applications({}, opt),
			exam: m.nav_exam({}, opt),
			progress: m.nav_progress({}, opt),
			community: m.nav_community({}, opt),
			studio: m.nav_studio({}, opt),
			schedule: m.nav_schedule({}, opt),
			tutor: m.nav_tutor({}, opt),
			admin: m.nav_admin({}, opt),
			byok: m.nav_byok({}, opt),
			languageLabel: m.nav_language_label({}, opt),
			viLabel: m.nav_vi_label({}, opt),
			enLabel: m.nav_en_label({}, opt),
			themeLabel: m.nav_theme_label({}, opt),
			lightLabel: m.nav_light_label({}, opt),
			darkLabel: m.nav_dark_label({}, opt),
			systemLabel: m.nav_system_label({}, opt),
			moreLessons: m.nav_more_lessons({}, opt),
			skipToContent: m.nav_skip_to_content({}, opt),
			menuOpenAria: m.nav_menu_open({}, opt),
			menuTitle: m.nav_menu_title({}, opt),
			menuDescription: m.nav_menu_description({}, opt),
			menuClose: m.nav_menu_close({}, opt),
			onboardingSkipButton: m.onboarding_skip_button({}, opt),
			tutorOpenSidebarAria: m.tutor_open_sidebar_aria({}, opt)
		},
		learnHero: {
			ariaLabel: m.learn_hero_aria({}, opt),
			badge: m.learn_hero_badge({}, opt),
			title: m.learn_hero_title({}, opt),
			subtitle: m.learn_hero_subtitle({}, opt),
			searchPlaceholder: m.learn_hero_search_placeholder({}, opt),
			searchClear: m.learn_hero_search_clear({}, opt),
			advancedButton: m.learn_hero_advanced_button({}, opt),
			scopeAll: m.learn_hero_scope_all({}, opt),
			scopePreferences: m.learn_hero_scope_preferences({}, opt),
			configurePreferences: m.learn_hero_configure_preferences({}, opt),
			fallbackStageNotice: m.learn_hero_fallback_stage_notice({}, opt),
			fallbackCatalogNotice: m.learn_hero_fallback_catalog_notice({}, opt),
			emptySearchTitle: m.learn_hero_empty_search_title({}, opt),
			emptySearchDescription: m.learn_hero_empty_search_description({}, opt),
			resetFiltersButton: m.learn_hero_reset_filters_button({}, opt),
			dialogTitle: m.learn_advanced_dialog_title({}, opt),
			dialogDescription: m.learn_advanced_dialog_description({}, opt),
			queryLabel: m.learn_advanced_query_label({}, opt),
			stageLabel: m.learn_advanced_stage_label({}, opt),
			gradeLabel: m.learn_advanced_grade_label({}, opt),
			allGradesOption: m.learn_advanced_all_grades_option({}, opt),
			subjectsLabel: m.learn_advanced_subjects_label({}, opt),
			topicsLabel: m.learn_advanced_topics_label({}, opt),
			difficultyLabel: m.learn_advanced_difficulty_label({}, opt),
			difficultyAll: m.learn_advanced_difficulty_all({}, opt),
			difficultyBasic: m.learn_advanced_difficulty_basic({}, opt),
			difficultyIntermediate: m.learn_advanced_difficulty_intermediate({}, opt),
			difficultyAdvanced: m.learn_advanced_difficulty_advanced({}, opt),
			labOnlyLabel: m.learn_advanced_lab_only_label({}, opt),
			savePrefsLabel: m.learn_advanced_save_prefs_label({}, opt),
			applyButton: m.learn_advanced_apply_button({}, opt),
			useProfileButton: m.learn_advanced_use_profile_button({}, opt),
			clearSelectionButton: m.learn_advanced_clear_selection({}, opt),
			defaultStageLabel: m.learn_hero_default_stage_label({}, opt),
			illustrationPanelAria: m.learn_hero_illustration_panel_aria({}, opt),
			illustrationSvgAria: m.learn_hero_illustration_svg_aria({}, opt),
			svgGoalNode: m.learn_hero_svg_goal_node({}, opt),
			svgFormulaNode: m.learn_hero_svg_formula_node({}, opt),
			svgTrapNode: m.learn_hero_svg_trap_node({}, opt),
			svgFactANode: m.learn_hero_svg_fact_a_node({}, opt),
			svgFactBNode: m.learn_hero_svg_fact_b_node({}, opt),
			selectTopicPrompt: m.learn_hero_select_topic_prompt({}, opt),
			interactiveLabBadge: m.learn_hero_interactive_lab_badge({}, opt),
			allStagesOption: m.learn_hero_all_stages_option({}, opt),
			stagePrefix: m.learn_hero_stage_prefix({}, opt),
			subjectPrefix: m.learn_hero_subject_prefix({}, opt),
			subjectSelectAria: m.learn_hero_subject_select_aria({}, opt),
			allSubjectsOption: m.learn_hero_all_subjects_option({}, opt),
			selectedSubjectsCountFormat: (count) => m.learn_hero_selected_subjects_count({ count }, opt),
			topicCountBadgeFormat: (count) => m.learn_hero_topic_count_badge({ count }, opt),
			adminTopicsButton: m.learn_hero_admin_topics_button({}, opt)
		},
		conceptReader: {
			realWorldAria: m.concept_reader_real_world_aria({}, opt),
			step1Title: m.concept_reader_step1_title({}, opt),
			analogyAria: m.concept_reader_analogy_aria({}, opt),
			step2Title: m.concept_reader_step2_title({}, opt),
			practiceAskAiButton: m.concept_reader_practice_ask_ai_button({}, opt),
			practiceCorrectFeedback: m.concept_reader_practice_correct_feedback({}, opt),
			practiceIncorrectFeedbackFormat: (earned, max) =>
				m.concept_reader_practice_incorrect_feedback({ earned, max }, opt),
			markRepairedButton: m.concept_reader_mark_repaired_button({}, opt),
			transferRetryHint: m.concept_reader_transfer_retry_hint({}, opt),
			flowAllSteps: m.concept_reader_flow_all_steps({}, opt),
			flowStep4Studio: m.concept_reader_flow_step4_studio({}, opt),
			methodSignalLockedCue: m.concept_reader_method_signal_locked_cue({}, opt),
			openApplicationsButton: m.concept_reader_open_applications_button({}, opt),
			contributeRequiredHint: m.concept_reader_contribute_required_hint({}, opt),
			practiceEmptyWarning: m.concept_reader_practice_empty_warning({}, opt),
			practiceWrongRecoveryHint: m.concept_reader_practice_wrong_recovery_hint({}, opt),
			practiceRevealExplanationToggle: m.concept_reader_practice_reveal_explanation_toggle({}, opt),
			transferPriorityHint: m.concept_reader_transfer_priority_hint({}, opt),
			nextStepMethods: m.concept_reader_next_step_methods({}, opt),
			nextStepPractice: m.concept_reader_next_step_practice({}, opt),
			nextStepStudio: m.concept_reader_next_step_studio({}, opt),
			footerHeading: m.concept_reader_footer_heading({}, opt),
			footerHelpfulPrompt: m.concept_reader_footer_helpful_prompt({}, opt),
			footerHelpfulYes: m.concept_reader_footer_helpful_yes({}, opt),
			footerHelpfulNo: m.concept_reader_footer_helpful_no({}, opt),
			footerVotedBadge: m.concept_reader_footer_voted_badge({}, opt),
			footerThanks: m.concept_reader_footer_thanks({}, opt),
			feedbackReasonUnclear: m.concept_reader_feedback_reason_unclear({}, opt),
			feedbackReasonTypo: m.concept_reader_feedback_reason_typo({}, opt),
			feedbackReasonExample: m.concept_reader_feedback_reason_example({}, opt),
			feedbackReasonJump: m.concept_reader_feedback_reason_jump({}, opt),
			feedbackReasonOther: m.concept_reader_feedback_reason_other({}, opt),
			feedbackCommentPlaceholder: m.concept_reader_feedback_comment_placeholder({}, opt),
			feedbackSubmitButton: m.concept_reader_feedback_submit_btn({}, opt),
			contribHeading: m.concept_reader_contrib_heading({}, opt),
			contribAltMethod: m.concept_reader_contrib_alt_method({}, opt),
			contribSimilarExercise: m.concept_reader_contrib_similar_exercise({}, opt),
			contribReportError: m.concept_reader_contrib_report_error({}, opt),
			contribRealWorld: m.concept_reader_contrib_real_world({}, opt),
			examArchiveHeading: m.concept_reader_exam_archive_heading({}, opt),
			examArchiveEmpty: m.concept_reader_exam_archive_empty({}, opt),
			examArchiveOpenButton: m.concept_reader_exam_archive_open_btn({}, opt),
			lessonQaButton: m.concept_reader_lesson_qa_btn({}, opt),
			part3GridValid: m.concept_reader_part3_grid_valid({}, opt),
			part3GridTooLong: m.concept_reader_part3_grid_too_long({}, opt),
			part3GridInvalid: m.concept_reader_part3_grid_invalid({}, opt),
			tfStatementExplainPrefix: m.concept_reader_tf_statement_explain_prefix({}, opt),
			contribProblemTypeLabel: m.concept_reader_contrib_problem_type_label({}, opt),
			contribProblemTypePlaceholder: m.concept_reader_contrib_problem_type_placeholder({}, opt),
			contribMethodLabel: m.concept_reader_contrib_method_label({}, opt),
			contribMethodPlaceholder: m.concept_reader_contrib_method_placeholder({}, opt),
			contribWhenLabel: m.concept_reader_contrib_when_label({}, opt),
			contribWhenPlaceholder: m.concept_reader_contrib_when_placeholder({}, opt),
			contribStepsLabel: m.concept_reader_contrib_steps_label({}, opt),
			contribStepsPlaceholder: m.concept_reader_contrib_steps_placeholder({}, opt),
			contribPendingBannerFormat: (label) =>
				m.concept_reader_contrib_pending_banner({ label }, opt),
			methodsWorkspaceAria: m.concept_reader_methods_workspace_aria({}, opt),
			practiceShortAriaPrefix: m.concept_reader_practice_short_aria_prefix({}, opt)
		},
		stepper: {
			sectionAria: m.stepper_section_aria({}, opt),
			defaultTitle: m.stepper_default_title({}, opt),
			goalPrefix: m.stepper_goal_prefix({}, opt),
			startButton: m.stepper_start_button({}, opt),
			findingFormulaPrefix: m.stepper_finding_formula_prefix({}, opt),
			retryButton: m.stepper_retry_button({}, opt),
			completedMessage: m.stepper_completed_message({}, opt),
			flipToForwardButton: m.stepper_flip_to_forward_button({}, opt),
			step4Title: m.stepper_step4_title({}, opt),
			finalAnswerPrefix: m.stepper_final_answer_prefix({}, opt),
			treeHeading: m.stepper_tree_heading({}, opt),
			badgeGoal: m.stepper_badge_goal({}, opt),
			badgeFormula: m.stepper_badge_formula({}, opt),
			badgeGiven: m.stepper_badge_given({}, opt),
			badgeActive: m.stepper_badge_active({}, opt),
			badgeResolved: m.stepper_badge_resolved({}, opt),
			replayButton: m.stepper_replay_button({}, opt),
			askAiButton: m.stepper_ask_ai_button({}, opt),
			hintHeading: m.stepper_hint_heading({}, opt)
		},
		lab: {
			barHintUnmatched: m.lab_bar_hint_unmatched({}, opt),
			balanceHintTooHeavy: m.lab_balance_hint_too_heavy({}, opt),
			balanceHintTooLight: m.lab_balance_hint_too_light({}, opt),
			balanceSvgAria: m.lab_balance_svg_aria({}, opt),
			sandboxHintTooLow: m.lab_sandbox_hint_too_low({}, opt),
			sandboxHintTooHigh: m.lab_sandbox_hint_too_high({}, opt),
			sandboxGaugeLabel: m.lab_sandbox_gauge_label({}, opt),
			sorterBucketsHeading: m.lab_sorter_buckets_heading({}, opt),
			sorterBucketEmpty: m.lab_sorter_bucket_empty({}, opt)
		},
		exam: {
			sectionAria: m.exam_section_aria({}, opt),
			paletteTitle: m.exam_palette_title({}, opt),
			timeLabel: m.exam_time_label({}, opt),
			submitButton: m.exam_submit_button({}, opt),
			questionPrefix: m.exam_question_prefix({}, opt),
			flagActive: m.exam_flag_active({}, opt),
			flagInactive: m.exam_flag_inactive({}, opt),
			trueButton: m.exam_true_button({}, opt),
			falseButton: m.exam_false_button({}, opt),
			shortAnswerAria: m.exam_short_answer_aria({}, opt),
			shortAnswerPlaceholder: m.exam_short_answer_placeholder({}, opt),
			minutesSuffix: m.exam_minutes_suffix({}, opt),
			questionCountPrefix: m.exam_question_count_prefix({}, opt),
			questionCountSuffix: m.exam_question_count_suffix({}, opt),
			startExamButton: m.exam_start_exam_button({}, opt),
			syncingTitle: m.exam_syncing_title({}, opt),
			syncingBody: m.exam_syncing_body({}, opt),
			continueExamButton: m.exam_continue_exam_button({}, opt),
			confirmSubmitTitle: m.exam_confirm_submit_title({}, opt),
			confirmSubmitBody: m.exam_confirm_submit_body({}, opt),
			confirmSubmitButton: m.exam_confirm_submit_button({}, opt),
			scoreResultPrefix: m.exam_score_result_prefix({}, opt),
			scorePointsSuffix: m.exam_score_points_suffix({}, opt),
			fullyCorrectPrefix: m.exam_fully_correct_prefix({}, opt),
			inspectQuestionPrefix: m.exam_inspect_question_prefix({}, opt),
			reviewDetailPrefix: m.exam_review_detail_prefix({}, opt),
			backToSummaryButton: m.exam_back_to_summary_button({}, opt),
			reviewBackwardTitle: m.exam_review_backward_title({}, opt),
			starterHeading: m.exam_starter_heading({}, opt),
			starterSubheading: m.exam_starter_subheading({}, opt),
			switcherLabel: m.exam_switcher_label({}, opt),
			studentAnswerLabel: m.exam_student_answer_label({}, opt),
			officialAnswerLabel: m.exam_official_answer_label({}, opt),
			unansweredLabel: m.exam_unanswered_label({}, opt),
			cancelSubmitButton: m.exam_cancel_submit_button({}, opt),
			submitStatsSummaryFormat: (answered, total, unanswered, flagged) =>
				m.exam_submit_stats_summary({ answered, total, unanswered, flagged }, opt),
			modeLockedHint: m.exam_mode_locked_hint({}, opt),
			answeredProgressFormat: (answered, total) =>
				m.exam_answered_progress({ answered, total }, opt),
			timeWarning5m: m.exam_time_warning_5m({}, opt),
			timeWarning1m: m.exam_time_warning_1m({}, opt),
			retakeButton: m.exam_retake_button({}, opt),
			prevMissedButton: m.exam_prev_missed_button({}, opt),
			nextMissedButton: m.exam_next_missed_button({}, opt),
			partBreakdownHeading: m.exam_part_breakdown_heading({}, opt),
			part1Label: m.exam_part1_label({}, opt),
			part2Label: m.exam_part2_label({}, opt),
			part3Label: m.exam_part3_label({}, opt),
			askAiTrigger: m.exam_ask_ai_trigger({}, opt),
			whiteboardToggleShow: m.exam_whiteboard_toggle_show({}, opt),
			whiteboardToggleHide: m.exam_whiteboard_toggle_hide({}, opt),
			starterNoticeGuest: m.exam_starter_notice_guest({}, opt),
			noOfficialAnswerKeyBadge: m.exam_no_official_answer_key_badge({}, opt),
			modePractice: m.exam_mode_practice({}, opt),
			modeChallenge: m.exam_mode_challenge({}, opt),
			modeAria: m.exam_mode_aria({}, opt),
			challengeNotice: m.exam_challenge_notice({}, opt),
			flaggedCountFormat: (count) => m.exam_flagged_count({ count }, opt),
			timeRemainingAria: m.exam_time_remaining_aria({}, opt),
			paperSubtitleFormat: (subject, minutes, count) =>
				m.exam_paper_subtitle_format({ subject, minutes, count }, opt),
			part1ScoringHint: m.exam_part1_scoring_hint({}, opt),
			part2ScoringHint: m.exam_part2_scoring_hint({}, opt),
			part3ScoringHint: m.exam_part3_scoring_hint({}, opt),
			whiteboardSheetTitle: m.exam_whiteboard_sheet_title({}, opt),
			whiteboardSheetHint: m.exam_whiteboard_sheet_hint({}, opt),
			whiteboardSheetClose: m.exam_whiteboard_sheet_close({}, opt),
			whiteboardQuestionCounterFormat: (current, total) =>
				m.exam_whiteboard_question_counter({ current, total }, opt),
			paletteLegendCurrent: m.exam_palette_legend_current({}, opt),
			paletteLegendAnswered: m.exam_palette_legend_answered({}, opt),
			paletteLegendFlagged: m.exam_palette_legend_flagged({}, opt),
			paletteUnansweredCountFormat: (count) => m.exam_palette_unanswered_count({ count }, opt),
			strategyPanelTitle: m.exam_strategy_panel_title({}, opt),
			strategyShowSources: m.exam_strategy_show_sources({}, opt),
			strategyHideSources: m.exam_strategy_hide_sources({}, opt),
			strategyPhaseFirstLabel: m.exam_strategy_phase_first_label({}, opt),
			strategyPhaseFirstBody: m.exam_strategy_phase_first_body({}, opt),
			strategyPhaseSecondLabel: m.exam_strategy_phase_second_label({}, opt),
			strategyPhaseSecondBody: m.exam_strategy_phase_second_body({}, opt),
			strategyPhaseFinalLabel: m.exam_strategy_phase_final_label({}, opt),
			strategyPhaseFinalBody: m.exam_strategy_phase_final_body({}, opt),
			strategyTwoPassTitle: m.exam_strategy_two_pass_title({}, opt),
			strategyTwoPassSummary: m.exam_strategy_two_pass_summary({}, opt),
			strategyTwoPassEvidence: m.exam_strategy_two_pass_evidence({}, opt),
			strategyTwoPassCitation: m.exam_strategy_two_pass_citation({}, opt),
			strategyIncubationTitle: m.exam_strategy_incubation_title({}, opt),
			strategyIncubationSummary: m.exam_strategy_incubation_summary({}, opt),
			strategyIncubationEvidence: m.exam_strategy_incubation_evidence({}, opt),
			strategyIncubationCitation: m.exam_strategy_incubation_citation({}, opt),
			strategyOffloadTitle: m.exam_strategy_offload_title({}, opt),
			strategyOffloadSummary: m.exam_strategy_offload_summary({}, opt),
			strategyOffloadEvidence: m.exam_strategy_offload_evidence({}, opt),
			strategyOffloadCitation: m.exam_strategy_offload_citation({}, opt),
			strategyRevisionTitle: m.exam_strategy_revision_title({}, opt),
			strategyRevisionSummary: m.exam_strategy_revision_summary({}, opt),
			strategyRevisionEvidence: m.exam_strategy_revision_evidence({}, opt),
			strategyRevisionCitation: m.exam_strategy_revision_citation({}, opt),
			strategyReappraisalTitle: m.exam_strategy_reappraisal_title({}, opt),
			strategyReappraisalSummary: m.exam_strategy_reappraisal_summary({}, opt),
			strategyReappraisalEvidence: m.exam_strategy_reappraisal_evidence({}, opt),
			strategyReappraisalCitation: m.exam_strategy_reappraisal_citation({}, opt),
			strategyThptScoringTitle: m.exam_strategy_thpt_scoring_title({}, opt),
			strategyThptScoringSummary: m.exam_strategy_thpt_scoring_summary({}, opt),
			strategyThptScoringEvidence: m.exam_strategy_thpt_scoring_evidence({}, opt),
			strategyThptScoringCitation: m.exam_strategy_thpt_scoring_citation({}, opt),
			contributeCta: m.exam_contribute_cta({}, opt),
			contributeBackToExam: m.exam_contribute_back_to_exam({}, opt),
			contributeTitle: m.exam_contribute_title({}, opt),
			contributeSubtitle: m.exam_contribute_subtitle({}, opt),
			contributeCoverageFormat: (covered, total, votes) =>
				m.exam_contribute_coverage({ covered, total, votes }, opt),
			contributeFilterAll: m.exam_contribute_filter_all({}, opt),
			contributeFilterPart1: m.exam_contribute_filter_part1({}, opt),
			contributeFilterPart2: m.exam_contribute_filter_part2({}, opt),
			contributeFilterPart3: m.exam_contribute_filter_part3({}, opt),
			contributeFilterUnproposed: m.exam_contribute_filter_unproposed({}, opt),
			contributeFilterAria: m.exam_contribute_filter_aria({}, opt),
			contributeCommunityHeadingFormat: (votes) =>
				m.exam_contribute_community_heading({ votes }, opt),
			contributeLeadingLabelFormat: (answer, percent) =>
				m.exam_contribute_leading_label({ answer, percent }, opt),
			contributeEmptyQuestion: m.exam_contribute_empty_question({}, opt),
			contributeAnswerPrefixFormat: (answer) => m.exam_contribute_answer_prefix({ answer }, opt),
			contributeAuthorByFormat: (author) => m.exam_contribute_author_by({ author }, opt),
			contributeVoteBtnFormat: (count) => m.exam_contribute_vote_btn({ count }, opt),
			contributeVotedBtnFormat: (count) => m.exam_contribute_voted_btn({ count }, opt),
			contributeSubmitBtn: m.exam_contribute_submit_btn({}, opt),
			contributeShortPlaceholder: m.exam_contribute_short_placeholder({}, opt),
			contributeTfPlaceholder: m.exam_contribute_tf_placeholder({}, opt),
			contributeNoMatches: m.exam_contribute_no_matches({}, opt),
			contributeLobbyHint: m.exam_contribute_lobby_hint({}, opt),
			contributeCompletedCta: m.exam_contribute_completed_cta({}, opt),
			libraryHeading: m.exam_library_heading({}, opt),
			librarySubheading: m.exam_library_subheading({}, opt),
			libraryGuestSubheading: m.exam_library_guest_subheading({}, opt),
			libraryProgressCompletedLabel: m.exam_library_progress_completed_label({}, opt),
			libraryProgressCompletedValueFormat: (attempted, total) =>
				m.exam_library_progress_completed_value({ attempted, total }, opt),
			libraryProgressAvgLabel: m.exam_library_progress_avg_label({}, opt),
			libraryProgressAttemptsLabel: m.exam_library_progress_attempts_label({}, opt),
			libraryProgressNoScore: m.exam_library_progress_no_score({}, opt),
			librarySearchPlaceholder: m.exam_library_search_placeholder({}, opt),
			librarySearchClear: m.exam_library_search_clear({}, opt),
			libraryFilterSubjectAria: m.exam_library_filter_subject_aria({}, opt),
			libraryFilterGradeAria: m.exam_library_filter_grade_aria({}, opt),
			libraryFilterAllSubjects: m.exam_library_filter_all_subjects({}, opt),
			libraryFilterAllGrades: m.exam_library_filter_all_grades({}, opt),
			libraryStatusAll: m.exam_library_status_all({}, opt),
			libraryStatusNotAttempted: m.exam_library_status_not_attempted({}, opt),
			libraryStatusAttempted: m.exam_library_status_attempted({}, opt),
			libraryStatusNeedsImprovement: m.exam_library_status_needs_improvement({}, opt),
			libraryStatusAria: m.exam_library_status_aria({}, opt),
			librarySortAria: m.exam_library_sort_aria({}, opt),
			librarySortDefault: m.exam_library_sort_default({}, opt),
			librarySortLowest: m.exam_library_sort_lowest({}, opt),
			librarySortHighest: m.exam_library_sort_highest({}, opt),
			librarySortTitle: m.exam_library_sort_title({}, opt),
			libraryCountSummaryFormat: (shown, total) =>
				m.exam_library_count_summary({ shown, total }, opt),
			libraryResetFilters: m.exam_library_reset_filters({}, opt),
			libraryNoMatchesTitle: m.exam_library_no_matches_title({}, opt),
			libraryNoMatchesDescription: m.exam_library_no_matches_description({}, opt),
			libraryRowLastScoreLabel: m.exam_library_row_last_score_label({}, opt),
			libraryRowBestScoreFormat: (score) => m.exam_library_row_best_score({ score }, opt),
			libraryRowAttemptsFormat: (count) => m.exam_library_row_attempts({ count }, opt),
			libraryRowNotAttempted: m.exam_library_row_not_attempted({}, opt),
			libraryRowTakeCta: m.exam_library_row_take_cta({}, opt),
			libraryRowRetakeCta: m.exam_library_row_retake_cta({}, opt),
			libraryDeltaUpFormat: (delta) => m.exam_library_delta_up({ delta }, opt),
			libraryDeltaDownFormat: (delta) => m.exam_library_delta_down({ delta }, opt),
			libraryDeltaSame: m.exam_library_delta_same({}, opt),
			backToLibrary: m.exam_back_to_library({}, opt),
			lobbyPreviousAttemptFormat: (last, correct, total, best, attempts) =>
				m.exam_lobby_previous_attempt({ last, correct, total, best, attempts }, opt),
			scoreNormalizedLabelFormat: (score) => m.exam_score_normalized_label({ score }, opt),
			attemptNumberBadgeFormat: (count) => m.exam_attempt_number_badge({ count }, opt),
			previousScoreChipFormat: (score) => m.exam_previous_score_chip({ score }, opt),
			bestScoreChipFormat: (score) => m.exam_best_score_chip({ score }, opt),
			feedbackImprovedNewBestTitleFormat: (delta) =>
				m.exam_feedback_improved_new_best_title({ delta }, opt),
			feedbackImprovedNewBestBodyFormat: (previous, current) =>
				m.exam_feedback_improved_new_best_body({ previous, current }, opt),
			feedbackImprovedTitleFormat: (delta) => m.exam_feedback_improved_title({ delta }, opt),
			feedbackImprovedBodyFormat: (previous, current, best) =>
				m.exam_feedback_improved_body({ previous, current, best }, opt),
			feedbackLowScoreTitle: m.exam_feedback_low_score_title({}, opt),
			feedbackLowScoreBodyFormat: (current) => m.exam_feedback_low_score_body({ current }, opt),
			feedbackDroppedTitle: m.exam_feedback_dropped_title({}, opt),
			feedbackDroppedBodyFormat: (current, previous, best) =>
				m.exam_feedback_dropped_body({ current, previous, best }, opt),
			feedbackBuildingTitle: m.exam_feedback_building_title({}, opt),
			feedbackBuildingBodyFormat: (current) => m.exam_feedback_building_body({ current }, opt),
			feedbackSteadyTitle: m.exam_feedback_steady_title({}, opt),
			feedbackSteadyBodyFormat: (current) => m.exam_feedback_steady_body({ current }, opt),
			feedbackExcellentTitle: m.exam_feedback_excellent_title({}, opt),
			feedbackExcellentBodyFormat: (current) => m.exam_feedback_excellent_body({ current }, opt)
		},
		progress: {
			sectionAria: m.progress_section_aria({}, opt),
			pageHeading: m.progress_page_heading({}, opt),
			pageSubtitle: m.progress_page_subtitle({}, opt),
			completedExamsTitle: m.progress_completed_exams_title({}, opt),
			averageScoreTitle: m.progress_average_score_title({}, opt),
			masteredConceptsTitle: m.progress_mastered_concepts_title({}, opt),
			needsReviewTitle: m.progress_needs_review_title({}, opt),
			masteryBadgeFormat: (correct, attempts) =>
				m.progress_mastery_badge({ correct, attempts }, opt),
			leaderboardTitle: m.progress_leaderboard_title({}, opt),
			colRank: m.progress_col_rank({}, opt),
			colStudent: m.progress_col_student({}, opt),
			colBestScore: m.progress_col_best_score({}, opt),
			colDuration: m.progress_col_duration({}, opt),
			reviewFlashcardsButton: m.progress_review_flashcards_button({}, opt),
			openLessonButton: m.progress_open_lesson_button({}, opt),
			durationMinutesSecondsFormat: (minutes, seconds) =>
				m.progress_duration_minutes_seconds({ minutes, seconds }, opt),
			durationSecondsOnlyFormat: (seconds) => m.progress_duration_seconds_only({ seconds }, opt),
			avatarStudioSummary: m.progress_avatar_studio_summary({}, opt),
			badgesSectionTitle: m.progress_badges_section_title({}, opt),
			emptyMasteryTitle: m.progress_empty_mastery_title({}, opt),
			emptyMasteryDescription: m.progress_empty_mastery_description({}, opt),
			emptyMasteryCta: m.progress_empty_mastery_cta({}, opt),
			emptyLeaderboardTitle: m.progress_empty_leaderboard_title({}, opt),
			emptyLeaderboardDescription: m.progress_empty_leaderboard_description({}, opt),
			emptyLeaderboardCta: m.progress_empty_leaderboard_cta({}, opt),
			undoRepairedBannerFormat: (title) => m.progress_undo_repaired_banner({ title }, opt),
			undoRepairedAction: m.progress_undo_repaired_action({}, opt),
			xpRulesSummary: m.progress_xp_rules_summary({}, opt),
			repairHeading: m.progress_repair_heading({}, opt),
			repairSubtitle: m.progress_repair_subtitle({}, opt),
			repairClean: m.progress_repair_clean({}, opt),
			repairStartButton: m.progress_repair_start_btn({}, opt),
			repairMarkDoneButton: m.progress_repair_mark_done_btn({}, opt),
			repairPriorityButton: m.progress_repair_priority_btn({}, opt),
			avatarStudioMetaFormat: (frame, unlocked, total) =>
				m.progress_avatar_studio_meta({ frame, unlocked, total }, opt),
			avatarStageHint: m.progress_avatar_stage_hint({}, opt),
			avatarPreviewingBannerFormat: (requirement) =>
				m.progress_avatar_previewing_banner({ requirement }, opt),
			avatarResetPreviewButton: m.progress_avatar_reset_preview_btn({}, opt),
			avatarFramesLabel: m.progress_avatar_frames_label({}, opt),
			avatarAccessoriesLabel: m.progress_avatar_accessories_label({}, opt),
			avatarPinsLabel: m.progress_avatar_pins_label({}, opt),
			avatarPinNone: m.progress_avatar_pin_none({}, opt),
			avatarPinEmptyHint: m.progress_avatar_pin_empty_hint({}, opt),
			avatarEquippedLabel: m.progress_avatar_equipped_label({}, opt),
			avatarPreviewLabel: m.progress_avatar_preview_label({}, opt),
			xpSelfStudyTitle: m.progress_xp_self_study_title({}, opt),
			xpSelfStudyDesc: m.progress_xp_self_study_desc({}, opt),
			xpExamTitle: m.progress_xp_exam_title({}, opt),
			xpExamDesc: m.progress_xp_exam_desc({}, opt),
			xpCommunityTitle: m.progress_xp_community_title({}, opt),
			xpCommunityDesc: m.progress_xp_community_desc({}, opt)
		},
		homeFeed: {
			greetingSignedInFormat: (name) => m.home_greeting_signed_in({ name }, opt),
			greetingGuest: m.home_greeting_guest({}, opt),
			heroIllustrationAlt: m.home_hero_illustration_alt({}, opt),
			countdownEyebrow: m.home_countdown_eyebrow({}, opt),
			countdownDaysLeftFormat: (days) => m.home_countdown_days_left({ days }, opt),
			countdownToday: m.home_countdown_today({}, opt),
			countdownPassed: m.home_countdown_passed({}, opt),
			countdownExamDateFormat: (date) => m.home_countdown_exam_date({ date }, opt),
			countdownChangeButton: m.home_countdown_change_button({}, opt),
			countdownResetMilestone: m.home_countdown_reset_milestone({}, opt),
			countdownPromptTitle: m.home_countdown_prompt_title({}, opt),
			countdownPromptSubtitleFormat: (grade) => m.home_countdown_prompt_subtitle({ grade }, opt),
			countdownGuestPromptTitle: m.home_countdown_guest_prompt_title({}, opt),
			countdownGuestPromptSubtitle: m.home_countdown_guest_prompt_subtitle({}, opt),
			countdownCustomButton: m.home_countdown_custom_button({}, opt),
			countdownDialogTitle: m.home_countdown_dialog_title({}, opt),
			countdownDialogDescription: m.home_countdown_dialog_description({}, opt),
			countdownNameLabel: m.home_countdown_name_label({}, opt),
			countdownNamePlaceholder: m.home_countdown_name_placeholder({}, opt),
			countdownDateLabel: m.home_countdown_date_label({}, opt),
			countdownDatePlaceholder: m.home_countdown_date_placeholder({}, opt),
			countdownValidationError: m.home_countdown_validation_error({}, opt),
			countdownSaveButton: m.home_countdown_save_button({}, opt),
			countdownClearButton: m.home_countdown_clear_button({}, opt),
			countdownCancelButton: m.home_countdown_cancel_button({}, opt),
			adviceEyebrow: m.home_advice_eyebrow({}, opt),
			adviceRepairTitleFormat: (count, title) => m.home_advice_repair_title({ count, title }, opt),
			adviceRepairCta: m.home_advice_repair_cta({}, opt),
			adviceFlashcardsTitleFormat: (count, title) =>
				m.home_advice_flashcards_title({ count, title }, opt),
			adviceFlashcardsCta: m.home_advice_flashcards_cta({}, opt),
			adviceNextConceptTitleFormat: (title) => m.home_advice_next_concept_title({ title }, opt),
			adviceNextConceptCta: m.home_advice_next_concept_cta({}, opt),
			adviceStarterTitleFormat: (title) => m.home_advice_starter_title({ title }, opt),
			adviceStarterSubtitle: m.home_advice_starter_subtitle({}, opt),
			adviceStarterCta: m.home_advice_starter_cta({}, opt),
			pulseMastered: m.home_pulse_mastered({}, opt),
			pulseMistakes: m.home_pulse_mistakes({}, opt),
			pulseDueCards: m.home_pulse_due_cards({}, opt),
			pulseExams: m.home_pulse_exams({}, opt),
			pulseViewProgress: m.home_pulse_view_progress({}, opt),
			pulseOpenSchedule: m.home_pulse_open_schedule({}, opt),
			pulseScheduleEmpty: m.home_pulse_schedule_empty({}, opt),
			focusHeading: m.home_focus_heading({}, opt),
			focusSubtitle: m.home_focus_subtitle({}, opt),
			focusEditPrefs: m.home_focus_edit_prefs({}, opt),
			focusSearchResultsHeadingFormat: (count) =>
				m.home_focus_search_results_heading({ count }, opt),
			focusExerciseCountFormat: (count) => m.home_focus_exercise_count({ count }, opt),
			focusOpenLesson: m.home_focus_open_lesson({}, opt),
			trendingHeading: m.home_trending_heading({}, opt),
			trendingSubtitle: m.home_trending_subtitle({}, opt),
			trendingThreadMetaFormat: (replies, votes) =>
				m.home_trending_thread_meta({ replies, votes }, opt),
			trendingOpenCommunity: m.home_trending_open_community({}, opt),
			storiesHeading: m.home_stories_heading({}, opt),
			storiesViewAll: m.home_stories_view_all({}, opt),
			lessonBackToHome: m.home_lesson_back_to_home({}, opt)
		},
		applications: {
			pageTitle: m.apps_page_title({}, opt),
			pageSubtitle: m.apps_page_subtitle({}, opt),
			allSubjects: m.apps_all_subjects({}, opt),
			featuredLabel: m.apps_featured_label({}, opt),
			readStory: m.apps_read_story({}, opt),
			practiceTopic: m.apps_practice_topic({}, opt),
			practiceTopicFull: m.apps_practice_topic_full({}, opt),
			searchPlaceholder: m.apps_search_placeholder({}, opt),
			emptyTitle: m.apps_empty_title({}, opt),
			emptyDescription: m.apps_empty_description({}, opt),
			emptyReset: m.apps_empty_reset({}, opt),
			breadcrumbRoot: m.apps_breadcrumb_root({}, opt),
			backToList: m.apps_back_to_list({}, opt),
			whyItMatters: m.apps_why_it_matters({}, opt),
			everydayAnalogy: m.apps_everyday_analogy({}, opt),
			reactionPrompt: m.apps_reaction_prompt({}, opt),
			reactionThanks: m.apps_reaction_thanks({}, opt),
			practiceBandEyebrow: m.apps_practice_band_eyebrow({}, opt),
			practiceBandDescription: m.apps_practice_band_description({}, opt),
			nextStoryHeading: m.apps_next_story_heading({}, opt),
			viewGridLabel: m.apps_view_grid_label({}, opt),
			viewStackLabel: m.apps_view_stack_label({}, opt),
			viewModeAria: m.apps_view_mode_aria({}, opt),
			newArticleButton: m.apps_new_article_btn({}, opt),
			editArticleButton: m.apps_edit_article_btn({}, opt)
		},
		community: {
			sectionAria: m.community_section_aria({}, opt),
			heading: m.community_heading({}, opt),
			subheading: m.community_subheading({}, opt),
			newQuestionTitle: m.community_new_question_title({}, opt),
			newQuestionDescription: m.community_new_question_description({}, opt),
			titleInputAria: m.community_title_input_aria({}, opt),
			titleInputPlaceholder: m.community_title_input_placeholder({}, opt),
			bodyInputAria: m.community_body_input_aria({}, opt),
			bodyInputPlaceholder: m.community_body_input_placeholder({}, opt),
			postQuestionButton: m.community_post_question_button({}, opt),
			analogiesHeading: m.community_analogies_heading({}, opt),
			byAuthorPrefix: m.community_by_author_prefix({}, opt),
			helpfulButtonFormat: (count) => m.community_helpful_button({ count }, opt),
			threadsHeading: m.community_threads_heading({}, opt),
			explainedByPrefix: m.community_explained_by_prefix({}, opt),
			everydayAnalogyLabel: m.community_everyday_analogy_label({}, opt),
			backwardHintLabel: m.community_backward_hint_label({}, opt),
			replyFormHeading: m.community_reply_form_heading({}, opt),
			replyAnalogyAriaPrefix: m.community_reply_analogy_aria_prefix({}, opt),
			replyAnalogyPlaceholder: m.community_reply_analogy_placeholder({}, opt),
			replyHintAriaPrefix: m.community_reply_hint_aria_prefix({}, opt),
			replyHintPlaceholder: m.community_reply_hint_placeholder({}, opt),
			sendExplanationButton: m.community_send_explanation_button({}, opt),
			topExplainersTitle: m.community_top_explainers_title({}, opt),
			topExplainersDescription: m.community_top_explainers_description({}, opt),
			colMember: m.community_col_member({}, opt),
			colHelpfulVotes: m.community_col_helpful_votes({}, opt),
			colApprovedAnalogies: m.community_col_approved_analogies({}, opt),
			colReplies: m.community_col_replies({}, opt),
			pendingReviewBannerFormat: (title) => m.community_pending_review_banner({ title }, opt),
			analogiesEmptyTitle: m.community_analogies_empty_title({}, opt),
			analogiesEmptyDescription: m.community_analogies_empty_description({}, opt),
			memberDefaultBadge: m.community_member_default_badge({}, opt),
			categoryConcept: m.community_category_concept({}, opt),
			categoryExam: m.community_category_exam({}, opt),
			categoryAnalogy: m.community_category_analogy({}, opt),
			guestReplyCta: m.community_guest_reply_cta({}, opt),
			replyToggleSummary: m.community_reply_toggle_summary({}, opt),
			emptyThreadsTitle: m.community_empty_threads_title({}, opt),
			emptyThreadsDescription: m.community_empty_threads_description({}, opt),
			emptyExplainersTitle: m.community_empty_explainers_title({}, opt),
			emptyExplainersDescription: m.community_empty_explainers_description({}, opt),
			cancelButton: m.community_cancel_button({}, opt)
		},
		byok: {
			asideAria: m.byok_aside_aria({}, opt),
			title: m.byok_title({}, opt),
			badge: m.byok_badge({}, opt),
			description: m.byok_description({}, opt),
			apiKeyLabel: m.byok_api_key_label({}, opt),
			questionLabel: m.byok_question_label({}, opt),
			questionPlaceholder: m.byok_question_placeholder({}, opt),
			defaultPromptPlaceholder: m.byok_default_prompt_placeholder({}, opt),
			missingKeyErrorFormat: (providerLabel) => m.byok_missing_key_error({ providerLabel }, opt),
			missingQuestionError: m.byok_missing_question_error({}, opt),
			generatingButton: m.byok_generating_button({}, opt),
			generateButton: m.byok_generate_button({}, opt),
			hidePromptButton: m.byok_hide_prompt_button({}, opt),
			showPromptButton: m.byok_show_prompt_button({}, opt),
			systemPromptHeading: m.byok_system_prompt_heading({}, opt),
			shareWithCommunityButton: m.byok_share_with_community_button({}, opt),
			practiceStepperTitle: m.byok_practice_stepper_title({}, opt),
			groundedBadgePrefix: m.byok_grounded_badge_prefix({}, opt),
			compactViewButton: m.byok_compact_view_button({}, opt),
			splitQueueViewButton: m.byok_split_queue_view_button({}, opt),
			openStudioButton: m.byok_open_studio_button({}, opt),
			providerLabel: m.byok_provider_label({}, opt),
			modelLabel: m.byok_model_label({}, opt),
			customModelLabel: m.byok_custom_model_label({}, opt),
			intakePasteButton: m.byok_intake_paste_button({}, opt),
			intakeFileButton: m.byok_intake_file_button({}, opt),
			intakeManualButton: m.byok_intake_manual_button({}, opt),
			addQueueSlotButton: m.byok_add_queue_slot_button({}, opt),
			pickerDetectedHeadingFormat: (count) => m.byok_picker_detected_heading({ count }, opt),
			pickerDescription: m.byok_picker_description({}, opt),
			pickerImportSelectedButtonFormat: (count) =>
				m.byok_picker_import_selected_button({ count }, opt),
			pickerImportAllButtonFormat: (count) => m.byok_picker_import_all_button({ count }, opt),
			pickerCancelButton: m.byok_picker_cancel_button({}, opt),
			pickerFilterPlaceholder: m.byok_picker_filter_placeholder({}, opt),
			pickerSolveSingleButton: m.byok_picker_solve_single_button({}, opt),
			queueHeadingFormat: (count) => m.byok_queue_heading({ count }, opt),
			queueStatusSolved: m.byok_queue_status_solved({}, opt),
			queueStatusDraft: m.byok_queue_status_draft({}, opt),
			queueEmptyQuestion: m.byok_queue_empty_question({}, opt),
			fileImportTitle: m.byok_file_import_title({}, opt),
			fileImportDescription: m.byok_file_import_description({}, opt),
			manualFormatLabel: m.byok_manual_format_label({}, opt),
			manualCorrectChoiceLabel: m.byok_manual_correct_choice_label({}, opt),
			manualPromptPlaceholder: m.byok_manual_prompt_placeholder({}, opt),
			manualLoadButton: m.byok_manual_load_button({}, opt),
			splitTextButton: m.byok_split_text_button({}, opt),
			attachImageButton: m.byok_attach_image_button({}, opt),
			attemptLabel: m.byok_attempt_label({}, opt),
			attemptPlaceholder: m.byok_attempt_placeholder({}, opt),
			trapWarningTitle: m.byok_trap_warning_title({}, opt),
			socraticHintsHeadingFormat: (visible, total) =>
				m.byok_socratic_hints_heading({ visible, total }, opt),
			unlockNextHintButton: m.byok_unlock_next_hint_button({}, opt),
			forwardSolutionTitle: m.byok_forward_solution_title({}, opt),
			hideSolutionButton: m.byok_hide_solution_button({}, opt),
			revealSolutionButton: m.byok_reveal_solution_button({}, opt),
			finalAnswerLabel: m.byok_final_answer_label({}, opt),
			followupTitle: m.byok_followup_title({}, opt),
			followupDescription: m.byok_followup_description({}, opt),
			followupYouLabel: m.byok_followup_you_label({}, opt),
			followupPlaceholder: m.byok_followup_placeholder({}, opt),
			followupSendingButton: m.byok_followup_sending_button({}, opt),
			followupSendButton: m.byok_followup_send_button({}, opt),
			apiKeyLabelOpenai: m.byok_api_key_label_openai({}, opt),
			apiKeyLabelAnthropic: m.byok_api_key_label_anthropic({}, opt),
			apiKeyLabelOpenrouter: m.byok_api_key_label_openrouter({}, opt),
			apiKeyLabelOllama: m.byok_api_key_label_ollama({}, opt),
			apiKeyLabelLmstudio: m.byok_api_key_label_lmstudio({}, opt),
			localBaseUrlLabel: m.byok_local_base_url_label({}, opt),
			localBaseUrlHint: m.byok_local_base_url_hint({}, opt),
			localKeylessBadge: m.byok_local_keyless_badge({}, opt),
			defaultQuestionLabelFormat: (index) => m.byok_default_question_label({ index }, opt),
			examSectionLabel: m.byok_exam_section_label({}, opt),
			customSectionLabel: m.byok_custom_section_label({}, opt),
			singleQuestionDetectedStatus: m.byok_single_question_detected_status({}, opt),
			multiQuestionDetectedStatusFormat: (count) =>
				m.byok_multi_question_detected_status({ count }, opt),
			singleFileLoadedStatusFormat: (fileName) =>
				m.byok_single_file_loaded_status({ fileName }, opt),
			pdfExtractedStatusFormat: (count, fileName) =>
				m.byok_pdf_extracted_status({ count, fileName }, opt),
			docxExtractedStatusFormat: (count, fileName) =>
				m.byok_docx_extracted_status({ count, fileName }, opt),
			customModelPlaceholder: m.byok_custom_model_placeholder({}, opt),
			customModelEmptyError: m.byok_custom_model_empty_error({}, opt),
			customModelTooLongError: m.byok_custom_model_too_long_error({}, opt),
			customModelBuiltinError: m.byok_custom_model_builtin_error({}, opt),
			customModelDuplicateError: m.byok_custom_model_duplicate_error({}, opt),
			removeCustomModelAriaFormat: (slug) => m.byok_remove_custom_model_aria({ slug }, opt),
			fileInputAriaLabel: m.byok_file_input_aria_label({}, opt),
			manualTypeMcqLabel: m.byok_manual_type_mcq_label({}, opt),
			manualTypeTfLabel: m.byok_manual_type_tf_label({}, opt),
			manualTypeShortLabel: m.byok_manual_type_short_label({}, opt),
			manualChoicePlaceholderFormat: (letter) => m.byok_manual_choice_placeholder({ letter }, opt),
			manualStatementPlaceholderFormat: (letter) =>
				m.byok_manual_statement_placeholder({ letter }, opt),
			manualExpectedNumericPlaceholder: m.byok_manual_expected_numeric_placeholder({}, opt),
			manualTolerancePlaceholder: m.byok_manual_tolerance_placeholder({}, opt),
			manualExplanationPlaceholder: m.byok_manual_explanation_placeholder({}, opt),
			forwardStepLabelFormat: (stepNumber, description) =>
				m.byok_forward_step_label({ stepNumber, description }, opt),
			coachingPromptEli5Format: (questionId) => m.byok_coaching_prompt_eli5({ questionId }, opt),
			coachingPromptStepHintFormat: (questionId) =>
				m.byok_coaching_prompt_step_hint({ questionId }, opt),
			coachingPromptDeepFormulaFormat: (questionId) =>
				m.byok_coaching_prompt_deep_formula({ questionId }, opt),
			followupSuggestionsLabel: m.byok_followup_suggestions_label({}, opt),
			followupSuggestionInsertButton: m.byok_followup_suggestion_insert_button({}, opt),
			followupDefaultSuggestion1: m.byok_followup_default_suggestion_1({}, opt),
			followupDefaultSuggestion2: m.byok_followup_default_suggestion_2({}, opt),
			followupDefaultSuggestion3: m.byok_followup_default_suggestion_3({}, opt),
			followupMinimapAria: m.byok_followup_minimap_aria({}, opt),
			followupMinimapPrevButton: m.byok_followup_minimap_prev_button({}, opt),
			followupMinimapNextButton: m.byok_followup_minimap_next_button({}, opt),
			followupMinimapTurnLabelFormat: (turnNumber) =>
				m.byok_followup_minimap_turn_label({ turnNumber }, opt),
			followupMinimapAwaitingReply: m.byok_followup_minimap_awaiting_reply({}, opt),
			followupRewindButton: m.byok_followup_rewind_button({}, opt),
			followupHistoryHint: m.byok_followup_history_hint({}, opt),
			followupRichEditorHint: m.byok_followup_rich_editor_hint({}, opt),
			freeKeyGuideToggle: m.byok_free_key_guide_toggle({}, opt),
			freeKeyGuideHide: m.byok_free_key_guide_hide({}, opt),
			freeKeyGuideStep1: m.byok_free_key_guide_step1({}, opt),
			freeKeyGuideStep2: m.byok_free_key_guide_step2({}, opt),
			freeKeyGuideStep3: m.byok_free_key_guide_step3({}, opt),
			freeKeyGuideLinkLabel: m.byok_free_key_guide_link_label({}, opt),
			ollamaCorsCommandHint: m.byok_ollama_cors_command_hint({}, opt),
			testConnectionButton: m.byok_test_connection_button({}, opt),
			testingConnectionButton: m.byok_testing_connection_button({}, opt),
			connectionReadyBadgeFormat: (latencyMs) => m.byok_connection_ready_badge({ latencyMs }, opt),
			connectionUnauthenticatedBadge: m.byok_connection_unauthenticated_badge({}, opt),
			connectionRateLimitedBadge: m.byok_connection_rate_limited_badge({}, opt),
			connectionModelMissingBadgeFormat: (model) =>
				m.byok_connection_model_missing_badge({ model }, opt),
			connectionUnreachableBadge: m.byok_connection_unreachable_badge({}, opt),
			connectionInvalidEndpointBadge: m.byok_connection_invalid_endpoint_badge({}, opt),
			connectionErrorBadge: m.byok_connection_error_badge({}, opt),
			discoveredModelsLabel: m.byok_discovered_models_label({}, opt),
			rememberKeyLabel: m.byok_remember_key_label({}, opt),
			sessionOnlyBadge: m.byok_session_only_badge({}, opt),
			clearKeyButton: m.byok_clear_key_button({}, opt),
			stopTurnButton: m.byok_stop_turn_button({}, opt),
			streamingIndicator: m.byok_streaming_indicator({}, opt),
			errorInvalidApiKey: m.byok_error_invalid_api_key({}, opt),
			errorRateLimited: m.byok_error_rate_limited({}, opt),
			errorModelNotFoundFormat: (model) => m.byok_error_model_not_found({ model }, opt),
			errorEndpointBlocked: m.byok_error_endpoint_blocked({}, opt),
			errorLocalUnreachable: m.byok_error_local_unreachable({}, opt),
			errorContextOverflow: m.byok_error_context_overflow({}, opt),
			attachmentTooManyErrorFormat: (max) => m.byok_attachment_too_many_error({ max }, opt),
			attachmentUnsupportedMimeError: m.byok_attachment_unsupported_mime_error({}, opt),
			attachmentTooLargeError: m.byok_attachment_too_large_error({}, opt),
			canvasActionWhiteboardDrawnFormat: (count) =>
				m.byok_canvas_action_whiteboard_drawn({ count }, opt),
			canvasActionMindmapUpdated: m.byok_canvas_action_mindmap_updated({}, opt),
			canvasActionUndo: m.byok_canvas_action_undo({}, opt),
			canvasActionOpenStudio: m.byok_canvas_action_open_studio({}, opt),
			canvasActionRunning: m.byok_canvas_action_running({}, opt),
			maskedKeyPrefix: m.byok_masked_key_prefix({}, opt),
			dialogCloseLabel: m.byok_dialog_close_label({}, opt)
		},
		tutorWorkspace: {
			backToHomeLabel: m.tutor_workspace_back_to_home_label({}, opt),
			conversationTreeHeading: m.tutor_workspace_conversation_tree_heading({}, opt),
			settledThreadsHeading: m.tutor_workspace_settled_threads_heading({}, opt),
			otherLessonsHeading: m.tutor_workspace_other_lessons_heading({}, opt),
			sourceLessonLabel: m.tutor_workspace_source_lesson_label({}, opt),
			providerSetupToggleLabel: m.tutor_workspace_provider_setup_toggle_label({}, opt),
			composerSkillHint: m.tutor_workspace_composer_skill_hint({}, opt),
			emptyChatHeading: m.tutor_workspace_empty_chat_heading({}, opt),
			emptyChatHint: m.tutor_workspace_empty_chat_hint({}, opt),
			modelSearchPlaceholder: m.tutor_workspace_model_search_placeholder({}, opt),
			modelSearchEmpty: m.tutor_workspace_model_search_empty({}, opt),
			configReadyLocalUnchecked: m.tutor_workspace_config_ready_local_unchecked({}, opt),
			configReadyCloudKeyPresent: m.tutor_workspace_config_ready_cloud_key_present({}, opt),
			configMissingCloudKey: m.tutor_workspace_config_missing_cloud_key({}, opt),
			configOpenSetupAction: m.tutor_workspace_config_open_setup_action({}, opt),
			skillMenuTitle: m.tutor_workspace_skill_menu_title({}, opt),
			skillKindCoachingBadge: m.tutor_workspace_skill_kind_coaching_badge({}, opt),
			skillKindStudioBadge: m.tutor_workspace_skill_kind_studio_badge({}, opt),
			emptyThreadsHeading: m.tutor_workspace_empty_threads_heading({}, opt),
			emptyThreadsHint: m.tutor_workspace_empty_threads_hint({}, opt),
			newChatAction: m.tutor_workspace_new_chat_action({}, opt),
			deleteThreadAria: m.tutor_workspace_delete_thread_aria({}, opt),
			providerDialogTitle: m.tutor_workspace_provider_dialog_title({}, opt),
			providerDialogDescription: m.tutor_workspace_provider_dialog_description({}, opt),
			refreshAllProvidersAction: m.tutor_workspace_refresh_all_providers_action({}, opt),
			refreshingProvidersLabel: m.tutor_workspace_refreshing_providers_label({}, opt),
			checkedJustNowLabel: m.tutor_workspace_checked_just_now_label({}, opt),
			providerStatusDisabled: m.tutor_workspace_provider_status_disabled({}, opt),
			providerStatusReady: m.tutor_workspace_provider_status_ready({}, opt),
			providerStatusKeySaved: m.tutor_workspace_provider_status_key_saved({}, opt),
			providerStatusMissingKey: m.tutor_workspace_provider_status_missing_key({}, opt),
			providerStatusLocal: m.tutor_workspace_provider_status_local({}, opt),
			providerStatusError: m.tutor_workspace_provider_status_error({}, opt),
			providerStatusNotInstalled: m.tutor_workspace_provider_status_not_installed(
				{},
				opt
			),
			providerStatusUnauthenticated:
				m.tutor_workspace_provider_status_unauthenticated({}, opt),
			providerFreeBadge: m.tutor_workspace_provider_free_badge({}, opt),
			providerLocalBadge: m.tutor_workspace_provider_local_badge({}, opt),
			providerCliBadge: m.tutor_workspace_provider_cli_badge({}, opt),
			providerCliModelsHeading: m.tutor_workspace_provider_cli_models_heading(
				{},
				opt
			),
			providerCliOpenDocsAction: m.tutor_workspace_provider_cli_open_docs({}, opt),
			providerCliNoModels: m.tutor_workspace_provider_cli_no_models({}, opt),
			providerDesktopCheckUpdatesAction: m.desktop_update_check_action({}, opt),
			providerOpenCodeNotInstalledHint: m.tutor_workspace_provider_opencode_not_installed_hint(
				{},
				opt
			),
			providerDesktopLocalNoCorsNote: m.tutor_workspace_provider_desktop_local_no_cors_note(
				{},
				opt
			),
			providerConnectionSectionHeading: m.tutor_workspace_provider_connection_section_heading(
				{},
				opt
			),
			providerModelsHeading: m.tutor_workspace_provider_models_heading({}, opt),
			providerSearchModelsPlaceholder: m.tutor_workspace_provider_search_models_placeholder(
				{},
				opt
			),
			providerEnabledToggleAria: m.tutor_workspace_provider_enabled_toggle_aria({}, opt),
			providerOpenRouterFreeGuideTitle: m.tutor_workspace_provider_openrouter_free_guide_title(
				{},
				opt
			),
			providerOpenRouterFreeGuideBody: m.tutor_workspace_provider_openrouter_free_guide_body(
				{},
				opt
			),
			attachMenuAria: m.tutor_workspace_attach_menu_aria({}, opt),
			attachMenuTitle: m.tutor_workspace_attach_menu_title({}, opt),
			attachImageAction: m.tutor_workspace_attach_image_action({}, opt),
			importFileAction: m.tutor_workspace_import_file_action({}, opt),
			manualBuilderAction: m.tutor_workspace_manual_builder_action({}, opt),
			analyzeBreakdownAction: m.tutor_workspace_analyze_breakdown_action({}, opt),
			closeExerciseToolsAction: m.tutor_workspace_close_exercise_tools_action({}, opt),
			generalSubjectLabel: m.tutor_workspace_general_subject_label({}, opt),
			subjectTreeHeading: m.tutor_workspace_subject_tree_heading({}, opt),
			newChatInSubjectAriaFormat: (subject) =>
				m.tutor_workspace_new_chat_in_subject_aria({ subject }, opt),
			homeAria: m.tutor_workspace_home_aria({}, opt),
			attachLessonAction: m.tutor_workspace_attach_lesson_action({}, opt),
			detachLessonAria: m.tutor_workspace_detach_lesson_aria({}, opt),
			lessonPickerTitle: m.tutor_workspace_lesson_picker_title({}, opt),
			noLessonLinked: m.tutor_workspace_no_lesson_linked({}, opt),
			setupPromptMissingKeyTitle: m.tutor_workspace_setup_prompt_missing_key_title({}, opt),
			setupPromptMissingKeyBodyFormat: (provider, model) =>
				m.tutor_workspace_setup_prompt_missing_key_body({ provider, model }, opt),
			setupPromptLocalUnverifiedTitle: m.tutor_workspace_setup_prompt_local_unverified_title(
				{},
				opt
			),
			setupPromptLocalUnverifiedBodyFormat: (provider, model, endpoint) =>
				m.tutor_workspace_setup_prompt_local_unverified_body({ provider, model, endpoint }, opt),
			setupPromptFailedTitle: m.tutor_workspace_setup_prompt_failed_title({}, opt),
			setupPromptConfigureAction: m.tutor_workspace_setup_prompt_configure_action({}, opt),
			setupPromptTestAction: m.tutor_workspace_setup_prompt_test_action({}, opt),
			setupPromptRetryAction: m.tutor_workspace_setup_prompt_retry_action({}, opt),
			jumpToLatestLabel: m.tutor_workspace_jump_to_latest({}, opt),
			starterPrompt1: m.tutor_workspace_starter_prompt_1({}, opt),
			starterPrompt2: m.tutor_workspace_starter_prompt_2({}, opt),
			starterPrompt3: m.tutor_workspace_starter_prompt_3({}, opt),
			freeGeminiTitle: m.tutor_workspace_free_gemini_title({}, opt),
			freeGeminiSteps: m.tutor_workspace_free_gemini_steps({}, opt),
			freeOpenRouterTitle: m.tutor_workspace_free_openrouter_title({}, opt),
			freeOpenRouterSteps: m.tutor_workspace_free_openrouter_steps({}, opt),
			deleteConfirmTitle: m.tutor_workspace_delete_confirm_title({}, opt),
			deleteConfirmDescription: m.tutor_workspace_delete_confirm_description({}, opt),
			deleteConfirmAction: m.tutor_workspace_delete_confirm_action({}, opt),
			deleteCancelAction: m.tutor_workspace_delete_cancel_action({}, opt)
		},
		admin: {
			sectionAria: m.admin_section_aria({}, opt),
			routeBadge: m.admin_route_badge({}, opt),
			questionCountSuffix: m.admin_question_count_suffix({}, opt),
			uploadCardTitle: m.admin_upload_card_title({}, opt),
			uploadCardDescription: m.admin_upload_card_description({}, opt),
			uploadDropzoneTitle: m.admin_upload_dropzone_title({}, opt),
			uploadDropzoneDescription: m.admin_upload_dropzone_description({}, opt),
			uploadedPackReadyPrefix: m.admin_uploaded_pack_ready_prefix({}, opt),
			questionPrefix: m.admin_question_prefix({}, opt),
			editQuestionButton: m.admin_edit_question_button({}, opt),
			editingQuestionPrefix: m.admin_editing_question_prefix({}, opt),
			insertPyramidButton: m.admin_insert_pyramid_button({}, opt),
			insertPedigreeButton: m.admin_insert_pedigree_button({}, opt),
			markdownContentAriaPrefix: m.admin_markdown_content_aria_prefix({}, opt),
			sidebarGroupWorkspace: m.admin_sidebar_group_workspace({}, opt),
			sidebarNavLessons: m.admin_sidebar_nav_lessons({}, opt),
			sidebarNavExams: m.admin_sidebar_nav_exams({}, opt),
			sidebarNavStorage: m.admin_sidebar_nav_storage({}, opt),
			sidebarNavModeration: m.admin_sidebar_nav_moderation({}, opt),
			sidebarBackToStudent: m.admin_sidebar_back_to_student({}, opt),
			livePreviewLabel: m.admin_live_preview_label({}, opt),
			guardUnauthenticatedBadge: m.admin_guard_unauthenticated_badge({}, opt),
			lessonSaveArchivedBtn: m.admin_lesson_save_archived_btn({}, opt),
			lessonArchivedBannerFormat: (title, conceptId) =>
				m.admin_lesson_archived_banner({ title, conceptId }, opt),
			tableSearchPlaceholder: m.admin_table_search_placeholder({}, opt),
			tableClearSearch: m.admin_table_clear_search({}, opt),
			tableNoResultsTitle: m.admin_table_no_results_title({}, opt),
			tableNoResultsDescription: m.admin_table_no_results_description({}, opt),
			tableRowsPerPage: m.admin_table_rows_per_page({}, opt),
			tablePrevPage: m.admin_table_prev_page({}, opt),
			tableNextPage: m.admin_table_next_page({}, opt),
			tableShowingRangeFormat: (start, end, total) =>
				m.admin_table_showing_range({ start, end, total }, opt),
			tablePageIndicatorFormat: (page, pageCount) =>
				m.admin_table_page_indicator({ page, pageCount }, opt),
			lessonsTitle: m.admin_lessons_title({}, opt),
			lessonsDescription: m.admin_lessons_description({}, opt),
			lessonsCreateBtn: m.admin_lessons_create_btn({}, opt),
			lessonsSearchPlaceholder: m.admin_lessons_search_placeholder({}, opt),
			lessonsFilterAllSubjects: m.admin_lessons_filter_all_subjects({}, opt),
			lessonsFilterAllStatuses: m.admin_lessons_filter_all_statuses({}, opt),
			lessonsStatusPublished: m.admin_lessons_status_published({}, opt),
			lessonsStatusDraft: m.admin_lessons_status_draft({}, opt),
			lessonsStatusArchived: m.admin_lessons_status_archived({}, opt),
			lessonsColLesson: m.admin_lessons_col_lesson({}, opt),
			lessonsColSubjectGrade: m.admin_lessons_col_subject_grade({}, opt),
			lessonsColStatus: m.admin_lessons_col_status({}, opt),
			lessonsColContent: m.admin_lessons_col_content({}, opt),
			lessonsColVersion: m.admin_lessons_col_version({}, opt),
			lessonsColActions: m.admin_lessons_col_actions({}, opt),
			lessonsContentSummaryFormat: (problemTypes, exercises) =>
				m.admin_lessons_content_summary({ problemTypes, exercises }, opt),
			lessonsActionEdit: m.admin_lessons_action_edit({}, opt),
			lessonsActionPreview: m.admin_lessons_action_preview({}, opt),
			lessonsActionDelete: m.admin_lessons_action_delete({}, opt),
			lessonsEmptyTitle: m.admin_lessons_empty_title({}, opt),
			lessonsEmptyDescription: m.admin_lessons_empty_description({}, opt),
			lessonsBreadcrumbCreate: m.admin_lessons_breadcrumb_create({}, opt),
			lessonsBreadcrumbEdit: m.admin_lessons_breadcrumb_edit({}, opt),
			lessonsBackToList: m.admin_lessons_back_to_list({}, opt),
			lessonsTabOverview: m.admin_lessons_tab_overview({}, opt),
			lessonsTabPractice: m.admin_lessons_tab_practice({}, opt),
			lessonsTabJson: m.admin_lessons_tab_json({}, opt),
			lessonsNotFoundTitle: m.admin_lessons_not_found_title({}, opt),
			lessonsNotFoundDescriptionFormat: (conceptId) =>
				m.admin_lessons_not_found_description({ conceptId }, opt),
			lessonsLoadingEditor: m.admin_lessons_loading_editor({}, opt),
			examsTitle: m.admin_exams_title({}, opt),
			examsDescription: m.admin_exams_description({}, opt),
			examsTabLibrary: m.admin_exams_tab_library({}, opt),
			examsTabEditor: m.admin_exams_tab_editor({}, opt),
			examsNewBtn: m.admin_exams_new_btn({}, opt),
			examsSearchPlaceholder: m.admin_exams_search_placeholder({}, opt),
			examsColExam: m.admin_exams_col_exam({}, opt),
			examsColSubject: m.admin_exams_col_subject({}, opt),
			examsColStructure: m.admin_exams_col_structure({}, opt),
			examsColStatus: m.admin_exams_col_status({}, opt),
			examsColActions: m.admin_exams_col_actions({}, opt),
			examsStructureSummaryFormat: (count, version) =>
				m.admin_exams_structure_summary({ count, version }, opt),
			examsStatusPublic: m.admin_exams_status_public({}, opt),
			examsStatusSaved: m.admin_exams_status_saved({}, opt),
			examsActionOpenPublic: m.admin_exams_action_open_public({}, opt),
			examsActionActivate: m.admin_exams_action_activate({}, opt),
			examsActionEdit: m.admin_exams_action_edit({}, opt),
			examsActionDelete: m.admin_exams_action_delete({}, opt),
			examsEmptyTitle: m.admin_exams_empty_title({}, opt),
			examsEmptyDescription: m.admin_exams_empty_description({}, opt),
			examsEmptyCta: m.admin_exams_empty_cta({}, opt),
			moderationTitle: m.admin_moderation_title({}, opt),
			moderationDescription: m.admin_moderation_description({}, opt),
			moderationTabThreads: m.admin_moderation_tab_threads({}, opt),
			moderationTabUsers: m.admin_moderation_tab_users({}, opt),
			moderationTabTeachers: m.admin_moderation_tab_teachers({}, opt),
			moderationSearchThreads: m.admin_moderation_search_threads({}, opt),
			moderationSearchUsers: m.admin_moderation_search_users({}, opt),
			moderationSearchTeachers: m.admin_moderation_search_teachers({}, opt),
			moderationColPost: m.admin_moderation_col_post({}, opt),
			moderationColAuthor: m.admin_moderation_col_author({}, opt),
			moderationColStatus: m.admin_moderation_col_status({}, opt),
			moderationColActions: m.admin_moderation_col_actions({}, opt),
			moderationColAccount: m.admin_moderation_col_account({}, opt),
			moderationColEmail: m.admin_moderation_col_email({}, opt),
			moderationColReason: m.admin_moderation_col_reason({}, opt),
			moderationColTeacher: m.admin_moderation_col_teacher({}, opt),
			moderationColSchoolSubject: m.admin_moderation_col_school_subject({}, opt),
			moderationColEvidence: m.admin_moderation_col_evidence({}, opt),
			moderationThreadHidden: m.admin_moderation_thread_hidden({}, opt),
			moderationThreadVisible: m.admin_moderation_thread_visible({}, opt),
			moderationThreadApproveBtn: m.admin_moderation_thread_approve_btn({}, opt),
			moderationThreadHideBtn: m.admin_moderation_thread_hide_btn({}, opt),
			moderationThreadsEmptyTitle: m.admin_moderation_threads_empty_title({}, opt),
			moderationThreadsEmptyDesc: m.admin_moderation_threads_empty_desc({}, opt),
			moderationBanUserIdLabel: m.admin_moderation_ban_user_id_label({}, opt),
			moderationBanUserIdPlaceholder: m.admin_moderation_ban_user_id_placeholder({}, opt),
			moderationBanReasonLabel: m.admin_moderation_ban_reason_label({}, opt),
			moderationBanReasonPlaceholder: m.admin_moderation_ban_reason_placeholder({}, opt),
			moderationBanHidePostsLabel: m.admin_moderation_ban_hide_posts_label({}, opt),
			moderationBanSubmitBtn: m.admin_moderation_ban_submit_btn({}, opt),
			moderationUnbanBtn: m.admin_moderation_unban_btn({}, opt),
			moderationUserBanned: m.admin_moderation_user_banned({}, opt),
			moderationUserActive: m.admin_moderation_user_active({}, opt),
			moderationUsersEmptyTitle: m.admin_moderation_users_empty_title({}, opt),
			moderationUsersEmptyDesc: m.admin_moderation_users_empty_desc({}, opt),
			moderationTeacherVerified: m.admin_moderation_teacher_verified({}, opt),
			moderationTeacherRejected: m.admin_moderation_teacher_rejected({}, opt),
			moderationTeacherPending: m.admin_moderation_teacher_pending({}, opt),
			moderationTeacherApproveBtn: m.admin_moderation_teacher_approve_btn({}, opt),
			moderationTeacherRejectBtn: m.admin_moderation_teacher_reject_btn({}, opt),
			moderationTeachersEmptyTitle: m.admin_moderation_teachers_empty_title({}, opt),
			moderationTeachersEmptyDesc: m.admin_moderation_teachers_empty_desc({}, opt),
			moderationStatusThreadApprovedFormat: (threadId) =>
				m.admin_moderation_status_thread_approved({ threadId }, opt),
			moderationStatusThreadHiddenFormat: (threadId) =>
				m.admin_moderation_status_thread_hidden({ threadId }, opt),
			moderationStatusUserBannedFormat: (userId) =>
				m.admin_moderation_status_user_banned({ userId }, opt),
			moderationStatusUserUnbannedFormat: (userId) =>
				m.admin_moderation_status_user_unbanned({ userId }, opt),
			moderationStatusTeacherApprovedFormat: (name) =>
				m.admin_moderation_status_teacher_approved({ name }, opt),
			moderationStatusTeacherRejectedFormat: (name) =>
				m.admin_moderation_status_teacher_rejected({ name }, opt),
			moderationStatusFailed: m.admin_moderation_status_failed({}, opt),
			moderationDefaultBanReason: m.admin_moderation_default_ban_reason({}, opt),
			moderationDefaultRejectNote: m.admin_moderation_default_reject_note({}, opt),
			moderationDefaultApproveNote: m.admin_moderation_default_approve_note({}, opt),
			jsonPreviewHeading: m.admin_json_preview_heading({}, opt),
			jsonPreviewStatusLive: m.admin_json_preview_status_live({}, opt),
			jsonPreviewStatusStaleSyntax: m.admin_json_preview_status_stale_syntax({}, opt),
			jsonPreviewStatusStaleSchema: m.admin_json_preview_status_stale_schema({}, opt),
			jsonPreviewSectionEli5: m.admin_json_preview_section_eli5({}, opt),
			jsonPreviewSectionRealWorld: m.admin_json_preview_section_real_world({}, opt),
			jsonPreviewSectionArticle: m.admin_json_preview_section_article({}, opt),
			jsonPreviewSectionAnalogy: m.admin_json_preview_section_analogy({}, opt),
			jsonPreviewSectionLab: m.admin_json_preview_section_lab({}, opt),
			jsonPreviewSectionBackwardTreeFormat: (count) =>
				m.admin_json_preview_section_backward_tree({ count }, opt),
			jsonPreviewSectionForwardFormat: (count) =>
				m.admin_json_preview_section_forward({ count }, opt),
			jsonPreviewFinalAnswer: m.admin_json_preview_final_answer({}, opt),
			jsonPreviewSectionProblemTypesFormat: (count) =>
				m.admin_json_preview_section_problem_types({ count }, opt),
			jsonPreviewSignalsLabel: m.admin_json_preview_signals_label({}, opt),
			jsonPreviewTrapsLabel: m.admin_json_preview_traps_label({}, opt),
			jsonPreviewCasioLabel: m.admin_json_preview_casio_label({}, opt),
			jsonPreviewMethodsLabelFormat: (count) => m.admin_json_preview_methods_label({ count }, opt),
			jsonPreviewExercisesLabelFormat: (count) =>
				m.admin_json_preview_exercises_label({ count }, opt),
			jsonPreviewGoalNode: m.admin_json_preview_goal_node({}, opt),
			jsonPreviewRuleNode: m.admin_json_preview_rule_node({}, opt),
			jsonPreviewFactNode: m.admin_json_preview_fact_node({}, opt),
			jsonPreviewStepPrefixFormat: (step) => m.admin_json_preview_step_prefix({ step }, opt)
		},
		examParse: {
			unsupportedFormat: m.exam_parse_unsupported_format({}, opt),
			readFailed: m.exam_parse_read_failed({}, opt),
			formatError: (error: ExamParseError): string => {
				switch (error.reason) {
					case "INVALID_ARCHIVE":
						return error.format === "docx"
							? m.exam_parse_invalid_docx_archive({}, opt)
							: m.exam_parse_invalid_pdf_archive({}, opt)
					case "MISSING_DOCUMENT_XML":
						return m.exam_parse_missing_document_xml({}, opt)
					case "DECOMPRESSION_FAILED":
						return m.exam_parse_decompression_failed({ format: error.format }, opt)
					case "NO_QUESTIONS_FOUND":
						return error.format === "docx"
							? m.exam_parse_no_questions_docx({}, opt)
							: m.exam_parse_no_questions_pdf({}, opt)
				}
			}
		},
		footer: {
			ariaLabel: m.footer_aria_label({}, opt),
			methodologyTitle: m.footer_methodology_title({}, opt),
			step1: m.footer_step1({}, opt),
			step2: m.footer_step2({}, opt),
			step3: m.footer_step3({}, opt),
			step4: m.footer_step4({}, opt),
			navigationTitle: m.footer_navigation_title({}, opt),
			stackTitle: m.footer_stack_title({}, opt),
			stackR2: m.footer_stack_r2({}, opt),
			stackDb: m.footer_stack_db({}, opt),
			stackByok: m.footer_stack_byok({}, opt),
			copyright: m.footer_copyright({}, opt),
			statusAria: m.footer_status_aria({}, opt),
			statusChecking: m.footer_status_checking({}, opt),
			statusOperational: m.footer_status_operational({}, opt),
			statusLocalOnly: m.footer_status_local_only({}, opt),
			statusOffline: m.footer_status_offline({}, opt),
			statusPanelTitle: m.footer_status_panel_title({}, opt),
			statusWebLabel: m.footer_status_web_label({}, opt),
			statusApiLabel: m.footer_status_api_label({}, opt),
			statusAiLabel: m.footer_status_ai_label({}, opt),
			statusStateOnline: m.footer_status_state_online({}, opt),
			statusStateOffline: m.footer_status_state_offline({}, opt),
			statusStateLocal: m.footer_status_state_local({}, opt),
			statusStateByok: m.footer_status_state_byok({}, opt),
			statusRecheck: m.footer_status_recheck({}, opt),
			illustrationAlt: m.footer_illustration_alt({}, opt)
		},
		settings: {
			sectionAria: m.settings_section_aria({}, opt),
			heading: m.settings_heading({}, opt),
			subheading: m.settings_subheading({}, opt),
			guestCardTitle: m.settings_guest_card_title({}, opt),
			guestAvatarInitials: m.settings_guest_avatar_initials({}, opt),
			guestNoProfileBadge: m.settings_guest_no_profile_badge({}, opt),
			guestCardDescription: m.settings_guest_card_description({}, opt),
			guestLoginButton: m.settings_guest_login_button({}, opt),
			badgesSuffix: m.settings_badges_suffix({}, opt),
			authenticatedDescription: m.settings_authenticated_description({}, opt),
			reopenOnboardingButton: m.settings_reopen_onboarding_button({}, opt),
			signOutButton: m.settings_sign_out_button({}, opt),
			academicCardTitle: m.settings_academic_card_title({}, opt),
			academicCardDescription: m.settings_academic_card_description({}, opt),
			displayNameLabel: m.settings_display_name_label({}, opt),
			displayNamePlaceholder: m.settings_display_name_placeholder({}, opt),
			gradeTrackLabel: m.settings_grade_track_label({}, opt),
			schoolLabel: m.settings_school_label({}, opt),
			schoolPlaceholder: m.settings_school_placeholder({}, opt),
			targetSchoolLabel: m.settings_target_school_label({}, opt),
			targetSchoolPlaceholderMiddle: m.onboarding_target_school_placeholder_middle({}, opt),
			targetSchoolPlaceholderHigh: m.onboarding_target_school_placeholder_high({}, opt),
			targetSchoolPlaceholderUniversity: m.onboarding_target_school_placeholder_university({}, opt),
			focusSubjectsPrefix: m.settings_focus_subjects_prefix({}, opt),
			saveAcademicButton: m.settings_save_academic_button({}, opt),
			savedAcademicStatusFormat: (name, grade, school) =>
				m.settings_saved_academic_status({ name, grade, school }, opt),
			teacherCardTitle: m.settings_teacher_card_title({}, opt),
			teacherStatusVerified: m.settings_teacher_status_verified({}, opt),
			teacherStatusPending: m.settings_teacher_status_pending({}, opt),
			teacherStatusRejected: m.settings_teacher_status_rejected({}, opt),
			teacherStatusStudent: m.settings_teacher_status_student({}, opt),
			teacherCardDescription: m.settings_teacher_card_description({}, opt),
			teacherEmailLabel: m.settings_teacher_email_label({}, opt),
			teacherEmailPlaceholder: m.settings_teacher_email_placeholder({}, opt),
			teacherCredentialLabel: m.settings_teacher_credential_label({}, opt),
			teacherCredentialPlaceholder: m.settings_teacher_credential_placeholder({}, opt),
			teacherDefaultCredentialNote: m.settings_teacher_default_credential_note({}, opt),
			teacherEndorsementHint: m.settings_teacher_endorsement_hint({}, opt),
			teacherSubmitButton: m.settings_teacher_submit_button({}, opt),
			teacherSubmittedStatusFormat: (name) => m.settings_teacher_submitted_status({ name }, opt),
			preferencesCardTitle: m.settings_preferences_card_title({}, opt),
			preferencesCardDescription: m.settings_preferences_card_description({}, opt),
			preferencesAutoApplyLabel: m.settings_preferences_auto_apply_label({}, opt),
			preferencesSaveButton: m.settings_preferences_save_button({}, opt),
			preferencesSavedStatusFormat: (grade, subjects) =>
				m.settings_preferences_saved_status({ grade, subjects }, opt),
			appearanceCardTitle: m.settings_appearance_card_title({}, opt),
			appearanceCardDescription: m.settings_appearance_card_description({}, opt),
			themeDescription: m.settings_theme_description({}, opt),
			languageDescription: m.settings_language_description({}, opt),
			teacherDisclosureSummary: m.settings_teacher_disclosure_summary({}, opt),
			signOutConfirmTitle: m.settings_signout_confirm_title({}, opt),
			signOutConfirmDescription: m.settings_signout_confirm_description({}, opt),
			signOutConfirmAction: m.settings_signout_confirm_action({}, opt),
			signOutCancelAction: m.settings_signout_cancel_action({}, opt),
			birthDateLabel: m.settings_birth_date_label({}, opt),
			birthDateHelper: m.settings_birth_date_helper({}, opt),
			birthDatePlaceholder: m.settings_birth_date_placeholder({}, opt),
			birthDateClearAria: m.settings_birth_date_clear_aria({}, opt),
			avatarUploadButton: m.settings_avatar_upload_button({}, opt),
			avatarUploadingButton: m.settings_avatar_uploading_button({}, opt),
			avatarRemoveButton: m.settings_avatar_remove_button({}, opt),
			avatarRemovingButton: m.settings_avatar_removing_button({}, opt),
			avatarFileInputAria: m.settings_avatar_file_input_aria({}, opt),
			avatarUploadedStatus: m.settings_avatar_uploaded_status({}, opt),
			avatarRemovedStatus: m.settings_avatar_removed_status({}, opt),
			avatarErrorEmpty: m.settings_avatar_error_empty({}, opt),
			avatarErrorUnsupportedType: m.settings_avatar_error_unsupported_type({}, opt),
			avatarErrorTooLarge: m.settings_avatar_error_too_large({}, opt),
			avatarErrorDecodeFailed: m.settings_avatar_error_decode_failed({}, opt),
			avatarErrorStorageUnavailable: m.settings_avatar_error_storage_unavailable({}, opt)
		},
		studio: {
			sectionTitle: m.studio_section_title({}, opt),
			sectionSubtitle: m.studio_section_subtitle({}, opt),
			tabFlashcards: m.studio_tab_flashcards({}, opt),
			tabQuiz: m.studio_tab_quiz({}, opt),
			tabMindmap: m.studio_tab_mindmap({}, opt),
			tabWhiteboard: m.studio_tab_whiteboard({}, opt),
			panelTitle: m.studio_panel_title({}, opt),
			panelSubtitle: m.studio_panel_subtitle({}, opt),
			foldPanel: m.studio_fold_panel({}, opt),
			unfoldPanel: m.studio_unfold_panel({}, opt),
			backToLearn: m.studio_back_to_learn({}, opt),
			openTutorDrawer: m.studio_open_tutor_drawer({}, opt),
			openTutorPage: m.studio_open_tutor_page({}, opt),
			sourceSelectAria: m.studio_source_select_aria({}, opt),
			newBadge: m.studio_new_badge({}, opt),
			toolsCountFormat: (count) => m.studio_tools_count({ count }, opt),
			createdHeading: m.studio_created_heading({}, opt),
			sourceBadgePrefix: m.studio_source_badge_prefix({}, opt),
			storageDb: m.studio_storage_db({}, opt),
			storageHybrid: m.studio_storage_hybrid({}, opt),
			storageOffline: m.studio_storage_offline({}, opt),
			customFlashcardTitle: m.studio_custom_flashcard_title({}, opt),
			customFlashcardSubtitle: m.studio_custom_flashcard_subtitle({}, opt),
			customFrontPlaceholder: m.studio_custom_front_placeholder({}, opt),
			customBackPlaceholder: m.studio_custom_back_placeholder({}, opt),
			addFlashcardBtn: m.studio_add_flashcard_btn({}, opt),
			customCardsListLabel: m.studio_custom_cards_list_label({}, opt),
			deleteCardBtn: m.studio_delete_card_btn({}, opt),
			categoryIntuition: m.studio_category_intuition({}, opt),
			categoryFormula: m.studio_category_formula({}, opt),
			categoryTrap: m.studio_category_trap({}, opt),
			categoryPractice: m.studio_category_practice({}, opt),
			quizAttemptsTitle: m.studio_quiz_attempts_title({}, opt),
			quizExportBtn: m.studio_quiz_export_btn({}, opt),
			quizImportBtn: m.studio_quiz_import_btn({}, opt),
			quizResetImportedBtn: m.studio_quiz_reset_imported_btn({}, opt),
			mindmapAddBranchTitle: m.studio_mindmap_add_branch_title({}, opt),
			mindmapBranchPlaceholder: m.studio_mindmap_branch_placeholder({}, opt),
			mindmapAddBranchBtn: m.studio_mindmap_add_branch_btn({}, opt),
			mindmapResetDefaultBtn: m.studio_mindmap_reset_default_btn({}, opt),
			examWhiteboardShow: m.exam_whiteboard_show({}, opt),
			examWhiteboardHide: m.exam_whiteboard_hide({}, opt)
		},
		schedule: {
			workspaceTitle: m.schedule_workspace_title({}, opt),
			workspaceAria: m.schedule_workspace_aria({}, opt),
			newBlockButton: m.schedule_new_block_button({}, opt),
			newBlockAria: m.schedule_new_block_aria({}, opt),
			todayButton: m.schedule_today_button({}, opt),
			prevPeriodAria: m.schedule_prev_period_aria({}, opt),
			nextPeriodAria: m.schedule_next_period_aria({}, opt),
			viewWeek: m.schedule_view_week({}, opt),
			viewDay: m.schedule_view_day({}, opt),
			viewMonth: m.schedule_view_month({}, opt),
			viewModeAria: m.schedule_view_mode_aria({}, opt),
			span6Days: m.schedule_span_6_days({}, opt),
			span7Days: m.schedule_span_7_days({}, opt),
			weekSpanAria: m.schedule_week_span_aria({}, opt),
			undoAria: m.schedule_undo_aria({}, opt),
			redoAria: m.schedule_redo_aria({}, opt),
			homeAria: m.schedule_home_aria({}, opt),
			miniCalendarAria: m.schedule_mini_calendar_aria({}, opt),
			openSidebarAria: m.schedule_open_sidebar_aria({}, opt),
			prevMonthAria: m.schedule_prev_month_aria({}, opt),
			nextMonthAria: m.schedule_next_month_aria({}, opt),
			categoriesHeading: m.schedule_categories_heading({}, opt),
			otherCalendarsHeading: m.schedule_other_calendars_heading({}, opt),
			vietnamHolidaysLabel: m.schedule_vietnam_holidays_label({}, opt),
			birthdaysCalendarLabel: m.schedule_birthdays_calendar_label({}, opt),
			birthdayFieldPlaceholder: m.schedule_birthday_field_placeholder({}, opt),
			birthdayClearAria: m.schedule_birthday_clear_aria({}, opt),
			categoryLabels: {
				school_class: m.schedule_category_school_class({}, opt),
				extra_class: m.schedule_category_extra_class({}, opt),
				meeting: m.schedule_category_meeting({}, opt),
				study_block: m.schedule_category_study_block({}, opt),
				exam_deadline: m.schedule_category_exam_deadline({}, opt)
			},
			hoursFormat: (hours) => m.schedule_hours_format({ hours }, opt),
			nextUpHeading: m.schedule_next_up_heading({}, opt),
			nextUpEmpty: m.schedule_next_up_empty({}, opt),
			syncGuestLocal: m.schedule_sync_guest_local({}, opt),
			syncSyncing: m.schedule_sync_syncing({}, opt),
			syncSynced: m.schedule_sync_synced({}, opt),
			syncError: m.schedule_sync_error({}, opt),
			syncRetryButton: m.schedule_sync_retry_button({}, opt),
			weekdaysShort: {
				1: m.schedule_weekday_short_1({}, opt),
				2: m.schedule_weekday_short_2({}, opt),
				3: m.schedule_weekday_short_3({}, opt),
				4: m.schedule_weekday_short_4({}, opt),
				5: m.schedule_weekday_short_5({}, opt),
				6: m.schedule_weekday_short_6({}, opt),
				7: m.schedule_weekday_short_7({}, opt)
			},
			weekdaysChip: {
				1: m.schedule_weekday_chip_1({}, opt),
				2: m.schedule_weekday_chip_2({}, opt),
				3: m.schedule_weekday_chip_3({}, opt),
				4: m.schedule_weekday_chip_4({}, opt),
				5: m.schedule_weekday_chip_5({}, opt),
				6: m.schedule_weekday_chip_6({}, opt),
				7: m.schedule_weekday_chip_7({}, opt)
			},
			weekdaysFull: {
				1: m.schedule_weekday_full_1({}, opt),
				2: m.schedule_weekday_full_2({}, opt),
				3: m.schedule_weekday_full_3({}, opt),
				4: m.schedule_weekday_full_4({}, opt),
				5: m.schedule_weekday_full_5({}, opt),
				6: m.schedule_weekday_full_6({}, opt),
				7: m.schedule_weekday_full_7({}, opt)
			},
			gridAria: m.schedule_grid_aria({}, opt),
			gridEventRoleDescription: m.schedule_grid_event_role_description({}, opt),
			gridResizeStartLabel: m.schedule_grid_resize_start_label({}, opt),
			gridResizeEndLabel: m.schedule_grid_resize_end_label({}, opt),
			gridDraftBlockLabel: m.schedule_grid_draft_block_label({}, opt),
			gridRecurringBadge: m.schedule_grid_recurring_badge({}, opt),
			gridOverrideBadge: m.schedule_grid_override_badge({}, opt),
			monthGridAria: m.schedule_month_grid_aria({}, opt),
			monthMoreEventsFormat: (count) => m.schedule_month_more_events({ count }, opt),
			monthCreateOnDateAriaFormat: (date) => m.schedule_month_create_on_date_aria({ date }, opt),
			monthOpenDayAriaFormat: (date) => m.schedule_month_open_day_aria({ date }, opt),
			dialogCreateTitle: m.schedule_dialog_create_title({}, opt),
			dialogEditTitle: m.schedule_dialog_edit_title({}, opt),
			dialogDescription: m.schedule_dialog_description({}, opt),
			dialogRecurrenceLabel: m.schedule_dialog_recurrence_label({}, opt),
			dialogRecurrenceWeekly: m.schedule_dialog_recurrence_weekly({}, opt),
			dialogRecurrenceOneOff: m.schedule_dialog_recurrence_oneoff({}, opt),
			dialogTitleLabel: m.schedule_dialog_title_label({}, opt),
			dialogTitlePlaceholder: m.schedule_dialog_title_placeholder({}, opt),
			dialogCategoryLabel: m.schedule_dialog_category_label({}, opt),
			dialogSubjectLabel: m.schedule_dialog_subject_label({}, opt),
			dialogSubjectNone: m.schedule_dialog_subject_none({}, opt),
			dialogWeekdaysLabel: m.schedule_dialog_weekdays_label({}, opt),
			dialogDateLabel: m.schedule_dialog_date_label({}, opt),
			dialogDatePlaceholder: m.schedule_dialog_date_placeholder({}, opt),
			dialogStartTimeLabel: m.schedule_dialog_start_time_label({}, opt),
			dialogEndTimeLabel: m.schedule_dialog_end_time_label({}, opt),
			dialogTimeQuickPickAriaFormat: (label) =>
				m.schedule_dialog_time_quick_pick_aria({ label }, opt),
			dialogDurationMinutesFormat: (minutes) =>
				m.schedule_dialog_duration_minutes({ minutes }, opt),
			dialogDurationHoursFormat: (hours) => m.schedule_dialog_duration_hours({ hours }, opt),
			dialogDurationHoursMinutesFormat: (hours, minutes) =>
				m.schedule_dialog_duration_hours_minutes({ hours, minutes }, opt),
			dialogTeacherLabel: m.schedule_dialog_teacher_label({}, opt),
			dialogTeacherPlaceholder: m.schedule_dialog_teacher_placeholder({}, opt),
			dialogLocationLabel: m.schedule_dialog_location_label({}, opt),
			dialogLocationPlaceholder: m.schedule_dialog_location_placeholder({}, opt),
			dialogNotesLabel: m.schedule_dialog_notes_label({}, opt),
			dialogNotesPlaceholder: m.schedule_dialog_notes_placeholder({}, opt),
			dialogTitleRequiredError: m.schedule_dialog_title_required_error({}, opt),
			dialogWeekdaysRequiredError: m.schedule_dialog_weekdays_required_error({}, opt),
			dialogTimeRangeError: m.schedule_dialog_time_range_error({}, opt),
			dialogSaveButton: m.schedule_dialog_save_button({}, opt),
			dialogDeleteButton: m.schedule_dialog_delete_button({}, opt),
			dialogCancelButton: m.schedule_dialog_cancel_button({}, opt),
			scopeDialogTitle: m.schedule_scope_dialog_title({}, opt),
			scopeMoveDescriptionFormat: (date) => m.schedule_scope_move_description({ date }, opt),
			scopeResizeDescriptionFormat: (date) => m.schedule_scope_resize_description({ date }, opt),
			scopeEditDescriptionFormat: (date) => m.schedule_scope_edit_description({ date }, opt),
			scopeDeleteDescriptionFormat: (date) => m.schedule_scope_delete_description({ date }, opt),
			scopeOnlyThisDate: m.schedule_scope_only_this_date({}, opt),
			scopeEveryWeek: m.schedule_scope_every_week({}, opt),
			scopeCancel: m.schedule_scope_cancel({}, opt)
		},
		auth: {
			magicLinkCheckInboxTitle: m.auth_magic_link_check_inbox_title({}, opt),
			magicLinkCheckInboxBodyFormat: (email) => m.auth_magic_link_check_inbox_body({ email }, opt),
			magicLinkResendBtn: m.auth_magic_link_resend_btn({}, opt),
			magicLinkDevPreviewBtn: m.auth_magic_link_dev_preview_btn({}, opt),
			magicLinkDevPreviewHint: m.auth_magic_link_dev_preview_hint({}, opt),
			googleUnconfiguredNotice: m.auth_google_unconfigured_notice({}, opt),
			errorInvalidCredentials: m.auth_error_invalid_credentials({}, opt),
			errorUserExists: m.auth_error_user_exists({}, opt),
			errorDisposableEmail: m.auth_error_disposable_email({}, opt),
			errorInvalidToken: m.auth_error_invalid_token({}, opt),
			errorNetwork: m.auth_error_network({}, opt),
			errorGeneric: m.auth_error_generic({}, opt),
			submittingLabel: m.auth_submitting_label({}, opt)
		},
		onboarding: {
			dialogAria: m.onboarding_dialog_aria({}, opt),
			dialogTitle: m.onboarding_dialog_title({}, opt),
			dialogDescription: m.onboarding_dialog_description({}, opt),
			stepRole: m.onboarding_step_role({}, opt),
			stepStudentSchool: m.onboarding_step_student_school({}, opt),
			stepTeacherVerify: m.onboarding_step_teacher_verify({}, opt),
			stepSubjects: m.onboarding_step_subjects({}, opt),
			roleStudentTitle: m.onboarding_role_student_title({}, opt),
			roleStudentDesc: m.onboarding_role_student_desc({}, opt),
			roleTeacherTitle: m.onboarding_role_teacher_title({}, opt),
			roleTeacherDesc: m.onboarding_role_teacher_desc({}, opt),
			displayNameLabel: m.onboarding_display_name_label({}, opt),
			displayNamePlaceholderStudent: m.onboarding_display_name_placeholder_student({}, opt),
			displayNamePlaceholderTeacher: m.onboarding_display_name_placeholder_teacher({}, opt),
			gradeLabel: m.onboarding_grade_label({}, opt),
			stagePreviewHintFormat: (stage, subjects) =>
				m.onboarding_stage_preview_hint({ stage, subjects }, opt),
			studentSchoolLabel: m.onboarding_student_school_label({}, opt),
			schoolPlaceholder: m.onboarding_school_placeholder({}, opt),
			studentTargetSchoolLabel: m.onboarding_student_target_school_label({}, opt),
			studentTargetSchoolHint: m.onboarding_student_target_school_hint({}, opt),
			targetSchoolPlaceholderMiddle: m.onboarding_target_school_placeholder_middle({}, opt),
			targetSchoolPlaceholderHigh: m.onboarding_target_school_placeholder_high({}, opt),
			targetSchoolPlaceholderUniversity: m.onboarding_target_school_placeholder_university({}, opt),
			teacherPrivacyTitle: m.onboarding_teacher_privacy_title({}, opt),
			teacherPrivacyBody: m.onboarding_teacher_privacy_body({}, opt),
			teacherSchoolLabel: m.onboarding_teacher_school_label({}, opt),
			teacherTrackLabel: m.onboarding_teacher_track_label({}, opt),
			teacherTrackAria: m.onboarding_teacher_track_aria({}, opt),
			teacherTrackEdu: m.onboarding_teacher_track_edu({}, opt),
			teacherTrackPortfolio: m.onboarding_teacher_track_portfolio({}, opt),
			teacherDeptLabel: m.onboarding_teacher_dept_label({}, opt),
			teacherDeptPlaceholder: m.onboarding_teacher_dept_placeholder({}, opt),
			teacherEmailEduLabel: m.onboarding_teacher_email_edu_label({}, opt),
			teacherEmailContactLabel: m.onboarding_teacher_email_contact_label({}, opt),
			teacherEmailEduPlaceholder: m.onboarding_teacher_email_edu_placeholder({}, opt),
			teacherEmailContactPlaceholder: m.onboarding_teacher_email_contact_placeholder({}, opt),
			teacherPortfolioLabel: m.onboarding_teacher_portfolio_label({}, opt),
			teacherPortfolioPlaceholder: m.onboarding_teacher_portfolio_placeholder({}, opt),
			teacherNoteLabel: m.onboarding_teacher_note_label({}, opt),
			teacherNotePlaceholder: m.onboarding_teacher_note_placeholder({}, opt),
			subjectsHeadingStudent: m.onboarding_subjects_heading_student({}, opt),
			subjectsHeadingTeacher: m.onboarding_subjects_heading_teacher({}, opt),
			subjectsHelper: m.onboarding_subjects_helper({}, opt),
			summaryStudentFormat: (grade, count) => m.onboarding_summary_student({ grade, count }, opt),
			summaryStudentWithTargetFormat: (grade, count, targetSchool) =>
				m.onboarding_summary_student_with_target({ grade, count, targetSchool }, opt),
			summaryTeacherFormat: (school, count) => m.onboarding_summary_teacher({ school, count }, opt),
			errorTeacherSchoolRequired: m.onboarding_error_teacher_school_required({}, opt),
			errorTeacherEduEmailRequired: m.onboarding_error_teacher_edu_email_required({}, opt),
			errorTeacherPortfolioRequired: m.onboarding_error_teacher_portfolio_required({}, opt),
			skipButton: m.onboarding_skip_button({}, opt),
			backButton: m.onboarding_back_button({}, opt),
			nextButton: m.onboarding_next_button({}, opt),
			submitStudentButton: m.onboarding_submit_student_button({}, opt),
			submitTeacherButton: m.onboarding_submit_teacher_button({}, opt)
		},
		editor: {
			insertMathAria: m.editor_insert_math_aria({}, opt),
			flashcardFrontLabel: m.editor_flashcard_front_label({}, opt),
			flashcardBackLabel: m.editor_flashcard_back_label({}, opt),
			flashcardPreviewHeading: m.editor_flashcard_preview_heading({}, opt),
			examEditQuestionBtn: m.editor_exam_edit_question_btn({}, opt),
			examSaveQuestionBtn: m.editor_exam_save_question_btn({}, opt),
			examCancelEditBtn: m.editor_exam_cancel_edit_btn({}, opt),
			examQuestionPromptLabel: m.editor_exam_question_prompt_label({}, opt),
			examQuestionExplanationLabel: m.editor_exam_question_explanation_label({}, opt),
			examOptionLabelFormat: (letter) => m.editor_exam_option_label({ letter }, opt),
			examStatementLabelFormat: (letter) => m.editor_exam_statement_label({ letter }, opt),
			examExpectedNumericLabel: m.editor_exam_expected_numeric_label({}, opt),
			examToleranceLabel: m.editor_exam_tolerance_label({}, opt),
			examShortNumericInvalid: m.editor_exam_short_numeric_invalid({}, opt),
			examShortToleranceInvalid: m.editor_exam_short_tolerance_invalid({}, opt),
			examAnswerKeyShortInvalidFormat: (questionNumber) =>
				m.editor_exam_answer_key_short_invalid({ number: String(questionNumber) }, opt),
			examQuestionSavedBanner: m.editor_exam_question_saved_banner({}, opt),
			examProposalExplanationAria: m.editor_exam_proposal_explanation_aria({}, opt),
			examProposalExplanationPlaceholder: m.editor_exam_proposal_explanation_placeholder({}, opt),
			lessonMcqOptionsLabel: m.editor_lesson_mcq_options_label({}, opt),
			lessonTfStatementsLabel: m.editor_lesson_tf_statements_label({}, opt),
			paletteSearchPlaceholder: m.editor_palette_search_placeholder({}, opt),
			paletteSearchAria: m.editor_palette_search_aria({}, opt),
			paletteCategoryAria: m.editor_palette_category_aria({}, opt),
			paletteRecentLabel: m.editor_palette_recent_label({}, opt),
			paletteEmptyLabel: m.editor_palette_empty_label({}, opt),
			jsonFormatButton: m.editor_json_format_button({}, opt),
			jsonValidLabel: m.editor_json_valid_label({}, opt),
			jsonInvalidLabel: m.editor_json_invalid_label({}, opt),
			jsonEmptyLabel: m.editor_json_empty_label({}, opt),
			jsonErrorPositionFormat: (line, column) => m.editor_json_error_position({ line, column }, opt)
		},
		editorBlocks: {
			addTooltip: m.editor_block_add_tooltip({}, opt),
			addAria: m.editor_block_add_aria({}, opt),
			dragTooltip: m.editor_block_drag_tooltip({}, opt),
			dragAria: m.editor_block_drag_aria({}, opt),
			menuAria: m.editor_block_menu_aria({}, opt),
			menuSearchPlaceholder: m.editor_block_menu_search_placeholder({}, opt),
			menuEmpty: m.editor_block_menu_empty({}, opt),
			groupActions: m.editor_block_group_actions({}, opt),
			groupTurnInto: m.editor_block_group_turn_into({}, opt),
			actionDuplicate: m.editor_block_action_duplicate({}, opt),
			actionMoveUp: m.editor_block_action_move_up({}, opt),
			actionMoveDown: m.editor_block_action_move_down({}, opt),
			actionCopy: m.editor_block_action_copy({}, opt),
			actionDelete: m.editor_block_action_delete({}, opt),
			turnParagraph: m.editor_block_turn_paragraph({}, opt),
			turnH1: m.editor_block_turn_h1({}, opt),
			turnH2: m.editor_block_turn_h2({}, opt),
			turnH3: m.editor_block_turn_h3({}, opt),
			turnBullet: m.editor_block_turn_bullet({}, opt),
			turnNumbered: m.editor_block_turn_numbered({}, opt),
			turnTodo: m.editor_block_turn_todo({}, opt),
			turnQuote: m.editor_block_turn_quote({}, opt),
			turnCode: m.editor_block_turn_code({}, opt),
			turnDivider: m.editor_block_turn_divider({}, opt),
			turnMath: m.editor_block_turn_math({}, opt),
			turnTrap: m.editor_block_turn_trap({}, opt),
			turnLinkPreview: m.editor_block_turn_link_preview({}, opt),
			defaultTrapTitle: m.editor_block_default_trap_title({}, opt),
			linkPreviewPopoverTitle: m.editor_link_preview_popover_title({}, opt),
			linkPreviewUrlPlaceholder: m.editor_link_preview_url_placeholder({}, opt),
			linkPreviewInsertBtn: m.editor_link_preview_insert_btn({}, opt),
			linkPreviewFetching: m.editor_link_preview_fetching({}, opt),
			linkPreviewInvalidUrl: m.editor_link_preview_invalid_url({}, opt),
			linkPreviewCancelBtn: m.editor_link_preview_cancel_btn({}, opt),
			linkPreviewPastePrompt: m.editor_link_preview_paste_prompt({}, opt),
			linkPreviewPasteCreateBtn: m.editor_link_preview_paste_create_btn({}, opt),
			linkPreviewPasteDismissBtn: m.editor_link_preview_paste_dismiss_btn({}, opt),
			editGeometry: m.editor_block_edit_geometry({}, opt)
		},
		whiteboard: {
			tools: {
				select: m.whiteboard_tool_select({}, opt),
				hand: m.whiteboard_tool_hand({}, opt),
				freedraw: m.whiteboard_tool_freedraw({}, opt),
				line: m.whiteboard_tool_line({}, opt),
				arrow: m.whiteboard_tool_arrow({}, opt),
				rectangle: m.whiteboard_tool_rectangle({}, opt),
				diamond: m.whiteboard_tool_diamond({}, opt),
				ellipse: m.whiteboard_tool_ellipse({}, opt),
				text: m.whiteboard_tool_text({}, opt),
				eraser: m.whiteboard_tool_eraser({}, opt),
				geometry: m.whiteboard_tool_geometry({}, opt)
			},
			editGeometry: m.whiteboard_edit_geometry({}, opt),
			undo: m.whiteboard_undo({}, opt),
			redo: m.whiteboard_redo({}, opt),
			clear: m.whiteboard_clear({}, opt),
			exportJson: m.whiteboard_export_json({}, opt),
			exportSvg: m.whiteboard_export_svg({}, opt),
			importJson: m.whiteboard_import_json({}, opt),
			textPlaceholder: m.whiteboard_text_placeholder({}, opt),
			textCommit: m.whiteboard_text_commit({}, opt),
			textCancel: m.whiteboard_text_cancel({}, opt),
			insertMath: m.whiteboard_insert_math({}, opt),
			zoomIn: m.whiteboard_zoom_in({}, opt),
			zoomOut: m.whiteboard_zoom_out({}, opt),
			resetView: m.whiteboard_reset_view({}, opt),
			backgroundDots: m.whiteboard_background_dots({}, opt),
			backgroundGrid: m.whiteboard_background_grid({}, opt),
			backgroundNone: m.whiteboard_background_none({}, opt),
			cycleBackground: m.whiteboard_cycle_background({}, opt),
			toolbarAria: m.whiteboard_toolbar_aria({}, opt),
			strokeStyleGroupAria: m.whiteboard_stroke_style_group_aria({}, opt),
			strokeStyles: {
				solid: m.whiteboard_stroke_solid({}, opt),
				dashed: m.whiteboard_stroke_dashed({}, opt),
				dotted: m.whiteboard_stroke_dotted({}, opt)
			},
			clearConfirmTitle: m.whiteboard_clear_confirm_title({}, opt),
			clearConfirmDescription: m.whiteboard_clear_confirm_description({}, opt),
			clearConfirmAction: m.whiteboard_clear_confirm_action({}, opt),
			clearCancelAction: m.whiteboard_clear_cancel_action({}, opt),
			colors: {
				ink: m.whiteboard_color_ink({}, opt),
				grey: m.whiteboard_color_grey({}, opt),
				red: m.whiteboard_color_red({}, opt),
				green: m.whiteboard_color_green({}, opt),
				blue: m.whiteboard_color_blue({}, opt),
				amber: m.whiteboard_color_amber({}, opt),
				violet: m.whiteboard_color_violet({}, opt)
			}
		},
		geometryBuilder: {
			toolbarButtonLabel: m.geometry_builder_toolbar_button_label({}, opt),
			toolbarButtonAria: m.geometry_builder_toolbar_button_aria({}, opt),
			dialogTitle: m.geometry_builder_dialog_title({}, opt),
			dialogDescription: m.geometry_builder_dialog_description({}, opt),
			mode2dLabel: m.geometry_builder_mode_2d_label({}, opt),
			mode3dLabel: m.geometry_builder_mode_3d_label({}, opt),
			modeToggleAria: m.geometry_builder_mode_toggle_aria({}, opt),
			presetLabel: m.geometry_builder_preset_label({}, opt),
			presets2d: {
				right_triangle: m.geometry_builder_preset_2d_right_triangle({}, opt),
				isosceles_triangle: m.geometry_builder_preset_2d_isosceles_triangle({}, opt),
				circle_inscribed: m.geometry_builder_preset_2d_circle_inscribed({}, opt),
				parallelogram: m.geometry_builder_preset_2d_parallelogram({}, opt),
				trapezoid: m.geometry_builder_preset_2d_trapezoid({}, opt),
				blank: m.geometry_builder_preset_2d_blank({}, opt)
			},
			presets3d: {
				pyramid_sabcd: m.geometry_builder_preset_3d_pyramid_sabcd({}, opt),
				tetrahedron_sabc: m.geometry_builder_preset_3d_tetrahedron_sabc({}, opt),
				prism_abca1b1c1: m.geometry_builder_preset_3d_prism_abca1b1c1({}, opt),
				cube_abcd_a1b1c1d1: m.geometry_builder_preset_3d_cube_abcd_a1b1c1d1({}, opt),
				rectangular_box: m.geometry_builder_preset_3d_rectangular_box({}, opt),
				cone: m.geometry_builder_preset_3d_cone({}, opt),
				cylinder: m.geometry_builder_preset_3d_cylinder({}, opt),
				sphere: m.geometry_builder_preset_3d_sphere({}, opt),
				frustum_cone: m.geometry_builder_preset_3d_frustum_cone({}, opt),
				axes_oxyz: m.geometry_builder_preset_3d_axes_oxyz({}, opt)
			},
			tools2dAria: m.geometry_builder_tools_2d_aria({}, opt),
			tools2d: {
				select: m.geometry_builder_tool_2d_select({}, opt),
				point: m.geometry_builder_tool_2d_point({}, opt),
				midpoint: m.geometry_builder_tool_2d_midpoint({}, opt),
				foot: m.geometry_builder_tool_2d_foot({}, opt),
				intersection: m.geometry_builder_tool_2d_intersection({}, opt),
				segment: m.geometry_builder_tool_2d_segment({}, opt),
				circle: m.geometry_builder_tool_2d_circle({}, opt),
				right_angle: m.geometry_builder_tool_2d_right_angle({}, opt),
				angle_arc: m.geometry_builder_tool_2d_angle_arc({}, opt),
				polygon: m.geometry_builder_tool_2d_polygon({}, opt)
			},
			tools3dAria: m.geometry_builder_tools_3d_aria({}, opt),
			tools3d: {
				orbit: m.geometry_builder_tool_3d_orbit({}, opt),
				edge: m.geometry_builder_tool_3d_edge({}, opt),
				height: m.geometry_builder_tool_3d_height({}, opt),
				ratio_point: m.geometry_builder_tool_3d_ratio_point({}, opt),
				cross_section: m.geometry_builder_tool_3d_cross_section({}, opt)
			},
			undoLabel: m.geometry_builder_undo_label({}, opt),
			resetPresetLabel: m.geometry_builder_reset_preset_label({}, opt),
			deleteSelectedLabel: m.geometry_builder_delete_selected_label({}, opt),
			showGridLabel: m.geometry_builder_show_grid_label({}, opt),
			interactiveRotationLabel: m.geometry_builder_interactive_rotation_label({}, opt),
			azimuthLabel: m.geometry_builder_azimuth_label({}, opt),
			elevationLabel: m.geometry_builder_elevation_label({}, opt),
			radiusLabel: m.geometry_builder_radius_label({}, opt),
			heightLabel: m.geometry_builder_height_label({}, opt),
			topRadiusLabel: m.geometry_builder_top_radius_label({}, opt),
			styleSolidLabel: m.geometry_builder_style_solid_label({}, opt),
			styleDashedLabel: m.geometry_builder_style_dashed_label({}, opt),
			styleAutoLabel: m.geometry_builder_style_auto_label({}, opt),
			tickMarksLabel: m.geometry_builder_tick_marks_label({}, opt),
			parallelMarksLabel: m.geometry_builder_parallel_marks_label({}, opt),
			angleKindLabel: m.geometry_builder_angle_kind_label({}, opt),
			angleKindArc: m.geometry_builder_angle_kind_arc({}, opt),
			angleKindDoubleArc: m.geometry_builder_angle_kind_double_arc({}, opt),
			angleKindRight: m.geometry_builder_angle_kind_right({}, opt),
			labelFieldLabel: m.geometry_builder_label_field_label({}, opt),
			resetAngleLabel: m.geometry_builder_reset_angle_label({}, opt),
			hint2dSelect: m.geometry_builder_hint_2d_select({}, opt),
			hint2dMidpoint: m.geometry_builder_hint_2d_midpoint({}, opt),
			hint2dFoot: m.geometry_builder_hint_2d_foot({}, opt),
			hint2dIntersection: m.geometry_builder_hint_2d_intersection({}, opt),
			hint2dSegment: m.geometry_builder_hint_2d_segment({}, opt),
			hint2dCircle: m.geometry_builder_hint_2d_circle({}, opt),
			hint2dAngle: m.geometry_builder_hint_2d_angle({}, opt),
			hint2dPolygon: m.geometry_builder_hint_2d_polygon({}, opt),
			hint3dOrbit: m.geometry_builder_hint_3d_orbit({}, opt),
			hint3dEdge: m.geometry_builder_hint_3d_edge({}, opt),
			hint3dHeight: m.geometry_builder_hint_3d_height({}, opt),
			hint3dRatioPoint: m.geometry_builder_hint_3d_ratio_point({}, opt),
			hint3dCrossSection: m.geometry_builder_hint_3d_cross_section({}, opt),
			tabObjects: m.geometry_builder_tab_objects({}, opt),
			tabDsl: m.geometry_builder_tab_dsl({}, opt),
			copyTikzLabel: m.geometry_builder_copy_tikz_label({}, opt),
			copiedTikzLabel: m.geometry_builder_copied_tikz_label({}, opt),
			dslPlaceholder: m.geometry_builder_dsl_placeholder({}, opt),
			dslValidStatus: m.geometry_builder_dsl_valid_status({}, opt),
			dslErrorPrefix: m.geometry_builder_dsl_error_prefix({}, opt),
			aiPromptPlaceholder: m.geometry_builder_ai_prompt_placeholder({}, opt),
			aiGenerateLabel: m.geometry_builder_ai_generate_label({}, opt),
			aiGeneratingLabel: m.geometry_builder_ai_generating_label({}, opt),
			aiErrorFallback: m.geometry_builder_ai_error_fallback({}, opt),
			constraintLabels: {
				free: m.geometry_builder_constraint_free({}, opt),
				midpoint: m.geometry_builder_constraint_midpoint({}, opt),
				ratio: m.geometry_builder_constraint_ratio({}, opt),
				perpendicular_foot: m.geometry_builder_constraint_perpendicular_foot({}, opt),
				on_circle: m.geometry_builder_constraint_on_circle({}, opt),
				intersection_ll: m.geometry_builder_constraint_intersection_ll({}, opt),
				parallel_offset: m.geometry_builder_constraint_parallel_offset({}, opt),
				circumcenter: m.geometry_builder_constraint_circumcenter({}, opt),
				centroid: m.geometry_builder_constraint_centroid({}, opt)
			},
			unlockConstraintLabel: m.geometry_builder_unlock_constraint_label({}, opt),
			objectsEmptyLabel: m.geometry_builder_objects_empty_label({}, opt),
			ratioSliderLabel: m.geometry_builder_ratio_slider_label({}, opt),
			sectionPointsLabel: m.geometry_builder_section_points_label({}, opt),
			sectionShapesLabel: m.geometry_builder_section_shapes_label({}, opt),
			sectionAnglesLabel: m.geometry_builder_section_angles_label({}, opt),
			closeLabel: m.geometry_builder_close_label({}, opt),
			cancelLabel: m.geometry_builder_cancel_label({}, opt),
			insertLabel: m.geometry_builder_insert_label({}, opt),
			updateLabel: m.geometry_builder_update_label({}, opt),
			canvasAria2d: m.geometry_builder_canvas_aria_2d({}, opt),
			canvasAria3d: m.geometry_builder_canvas_aria_3d({}, opt),
			zoomInLabel: m.geometry_builder_zoom_in_label({}, opt),
			zoomOutLabel: m.geometry_builder_zoom_out_label({}, opt),
			zoomResetLabel: m.geometry_builder_zoom_reset_label({}, opt),
			zoomFitLabel: m.geometry_builder_zoom_fit_label({}, opt)
		},
		desktop: {
			badgeLabel: m.desktop_badge_label({}, opt),
			updateAvailableTitleFormat: (version) =>
				m.desktop_update_available_title({ version }, opt),
			updateDownloadingTitleFormat: (version, percent) =>
				m.desktop_update_downloading_title({ version, percent }, opt),
			updateReadyTitleFormat: (version) =>
				m.desktop_update_ready_title({ version }, opt),
			updateErrorTitleFormat: (message) =>
				m.desktop_update_error_title({ message }, opt),
			updateDownloadAction: m.desktop_update_download_action({}, opt),
			updateRestartAction: m.desktop_update_restart_action({}, opt),
			updateRetryAction: m.desktop_update_retry_action({}, opt),
			updateDismissAction: m.desktop_update_dismiss_action({}, opt),
			updateCheckAction: m.desktop_update_check_action({}, opt)
		}
	}
}

export const MESSAGES = {
	vi: createMessagesForLocale("vi"),
	en: createMessagesForLocale("en")
} as const satisfies Record<AhademyLocale, I18nMessages>

export interface AhademyI18nContextValue {
	readonly locale: AhademyLocale
	readonly setLocale: (next: AhademyLocale) => void
	readonly t: I18nMessages
}

const AhademyI18nContext = createContext<AhademyI18nContextValue>({
	locale: DEFAULT_LOCALE,
	setLocale: () => {},
	t: MESSAGES[DEFAULT_LOCALE]
})

const AhademyI18nProvidedContext = createContext<boolean>(false)

export function AhademyI18nProvider({
	initialLocale,
	onLocaleChange,
	children
}: {
	readonly initialLocale?: AhademyLocale | undefined
	readonly onLocaleChange?: ((locale: AhademyLocale) => void) | undefined
	readonly children: ReactNode
}) {
	const hasParentProvider = useContext(AhademyI18nProvidedContext)
	const isPassthrough =
		hasParentProvider && initialLocale === undefined && onLocaleChange === undefined
	const [localeState, setLocaleState] = useState<{
		readonly locale: AhademyLocale
		readonly prevInitialLocale: AhademyLocale | undefined
	}>(() => ({
		locale: initialLocale ?? getLocale(),
		prevInitialLocale: initialLocale
	}))
	const locale =
		initialLocale !== undefined && initialLocale !== localeState.prevInitialLocale
			? initialLocale
			: localeState.locale

	const onLocaleChangeRef = useRef(onLocaleChange)
	const initialLocaleRef = useRef(initialLocale)
	const lastSyncedParaglideLocaleRef = useRef<AhademyLocale | null>(null)
	useLayoutEffect(() => {
		onLocaleChangeRef.current = onLocaleChange
		initialLocaleRef.current = initialLocale
		if (initialLocale !== undefined && initialLocale !== localeState.prevInitialLocale) {
			setLocaleState({
				locale: initialLocale,
				prevInitialLocale: initialLocale
			})
		}
	})

	useLayoutEffect(() => {
		if (isPassthrough) {
			return
		}
		if (lastSyncedParaglideLocaleRef.current !== locale) {
			lastSyncedParaglideLocaleRef.current = locale
			if (initialLocale !== undefined || getLocale() !== locale) {
				void paraglideSetLocale(locale, { reload: false })
			}
		}
	}, [initialLocale, isPassthrough, locale])

	const setLocale = useCallback((next: AhademyLocale) => {
		setLocaleState({
			locale: next,
			prevInitialLocale: initialLocaleRef.current
		})
		lastSyncedParaglideLocaleRef.current = next
		void paraglideSetLocale(next, { reload: false })
		onLocaleChangeRef.current?.(next)
	}, [])

	const contextValue = useMemo(
		() => ({
			locale,
			setLocale,
			t: MESSAGES[locale]
		}),
		[locale, setLocale]
	)

	if (isPassthrough) {
		return <>{children}</>
	}

	return (
		<AhademyI18nProvidedContext.Provider value={true}>
			<AhademyI18nContext.Provider value={contextValue}>{children}</AhademyI18nContext.Provider>
		</AhademyI18nProvidedContext.Provider>
	)
}

export const useI18n = (): AhademyI18nContextValue => useContext(AhademyI18nContext)

export const useHasAhademyI18nProvider = (): boolean => useContext(AhademyI18nProvidedContext)
