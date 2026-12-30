import { SEED_THPT_MOCK_EXAMS } from "@ahademy/content-cli/exams"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli/vi"
import {
	type AdminGuardActor,
	buildPersonalizedHomeFeed,
	ConceptId,
	type ConceptPack,
	computeStudentGamificationState,
	countActiveConceptSearchFilters,
	createDefaultUserAcademicProfile,
	createInitialHomeSearchProfileSyncState,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	deriveConceptSearchCriteriaFromProfile,
	type EducationStage,
	evaluateAdminRouteGuard,
	filterAndRankConceptPacks,
	formatSubjectLabel,
	type HomeSearchProfileSyncState,
	isGuestAcademicProfile,
	type QuestionAiCoachingRequest,
	reconcileHomeSearchCriteriaWithProfile,
	SELECTABLE_STEM_SUBJECTS,
	type StudentGradeTrack,
	type Subject
} from "@ahademy/domain"
import {
	AhademyBrandMark,
	Avatar,
	Button,
	ButtonGroup,
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	navigationMenuTriggerStyle,
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
	SubjectIcon,
	UiDrawer
} from "@ahademy/ui"
import { useAtom, useAtomMount, useAtomValue } from "@effect/atom-react"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { AlertOctagon, Menu, User, X } from "lucide-react"
import {
	type ComponentProps,
	type ComponentType,
	memo,
	Suspense,
	useCallback,
	useEffect,
	useMemo,
	useState
} from "react"
import type { ByokHomeworkSolverDrawer as ByokHomeworkSolverDrawerComponent } from "./ByokHomeworkSolverDrawer"
import type { CommunityForum as CommunityForumComponent } from "./CommunityForum"
import type { ConceptReader as ConceptReaderComponent } from "./ConceptReader"
import type {
	AdminAccessDeniedView as AdminAccessDeniedViewComponent,
	AdminExamsWorkspaceView as AdminExamsWorkspaceViewComponent,
	AdminLessonEditorView as AdminLessonEditorViewComponent,
	AdminLessonsCatalogView as AdminLessonsCatalogViewComponent,
	AdminModerationView as AdminModerationViewComponent,
	AdminSidebar as AdminSidebarComponent,
	AdminWorkspaceSection
} from "./domains/admin"
import {
	type AdminRouteTarget,
	adminRouteTargetFromLegacySection
} from "./domains/admin/admin-route-state"
import { HomePersonalizedFeed } from "./domains/curriculum/HomePersonalizedFeed"
import { LearnHeroAndSearch } from "./domains/curriculum/LearnHeroAndSearch"
import type { RealWorldApplicationsView as RealWorldApplicationsViewComponent } from "./domains/curriculum/RealWorldApplicationsView"
import type {
	StudyStudioTab,
	StudyStudioWorkspace as StudyStudioWorkspaceComponent
} from "./domains/curriculum/study-studio"
import type { AuthLoginScreen as AuthLoginScreenComponent } from "./domains/identity/AuthLoginScreen"
import type { OnboardingStepperDialog as OnboardingStepperDialogComponent } from "./domains/identity/OnboardingWizardScreen"
import {
	buildOnboardingRedirectPath,
	type InternalRedirectPath,
	sanitizePostAuthRedirectPath
} from "./domains/identity/redirect"
import type {
	AhademyTheme,
	UserSettingsScreen as UserSettingsScreenComponent
} from "./domains/identity/UserSettingsScreen"
import { DressedAvatar } from "./domains/progress/AvatarDressingAndBadges"
import type { StudentScheduleWorkspace as StudentScheduleWorkspaceComponent } from "./domains/schedule"
import { AhademyFooter } from "./domains/shell/AhademyFooter"
import { AuthApiError } from "./shared/auth-client"
import { revokeObjectUrlSafe } from "./shared/file-import"
import type { ExamContributeWorkspaceProps } from "./ExamContributeWorkspace"
import type { ExamSimulator as ExamSimulatorComponent } from "./ExamSimulator"
import {
	type AhademyLocale,
	AhademyI18nProvider,
	DEFAULT_LOCALE,
	useHasAhademyI18nProvider,
	useI18n
} from "./i18n"
import { getTodayLocalIsoDate } from "./shared/calendar-locale"
import { ChunkErrorBoundary } from "./shared/ChunkErrorBoundary"
import { DesktopUpdateBanner } from "./shared/DesktopUpdateBanner"
import {
	registerUserSessionResetHook,
	storageServiceImplementation
} from "./shared/storage-service-live"
import type { StudentProgressDashboard as StudentProgressDashboardComponent } from "./StudentProgressDashboard"
import {
	AhademyAtomRegistryProvider,
	banUserAccountInAtoms,
	castCommunityHelpfulVoteInAtoms,
	completeUserOnboardingInAtoms,
	createCommunityThreadInAtoms,
	deleteConceptPackFromAtoms,
	dismissUserOnboardingInAtoms,
	draftAdminExamAtom,
	EMPTY_COMMUNITY_VIEW_DATA,
	EMPTY_PROGRESS_VIEW_DATA,
	endorseCommunityReplyAsTeacherInAtoms,
	hydrateAuthenticatedSessionInAtoms,
	hydrateAuthenticatedSessionOnceFromServer,
	hydrateConceptCatalogFromRpc,
	hydrateExamCatalogFromRpc,
	hydratedAdminGuardActorAtom,
	isAsyncResultLoading,
	loadStoredCustomConceptPacks,
	markMistakeRepairedInAtoms,
	mergeConceptCatalogWithSeeds,
	mergePublishedExamsWithSeeds,
	pendingAvatarPreviewAtom,
	publishExamToAtoms,
	removeExamFromAtoms,
	removeUserAvatarOptimistically,
	reopenMistakeInAtoms,
	replyToCommunityThreadInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	saveAcademicProfileOptimistically,
	saveLearningPreferencesInAtoms,
	saveLearningPreferencesOptimistically,
	selectActiveExamInAtoms,
	selectedSimulatorExamIdAtom,
	signInUserInAtoms,
	signOutSessionWithServer,
	studentProgressAtom,
	submitCommunityAnalogyInAtoms,
	syncOnboardingProfileToAuthServer,
	toggleCommunityThreadHiddenInAtoms,
	unbanUserAccountInAtoms,
	updateAvatarDressingInAtoms,
	updateUserAcademicProfileInAtoms,
	updateUserBirthDateInAtoms,
	updateUserCustomExamCountdownInAtoms,
	uploadUserAvatarOptimistically,
	upsertConceptPackInAtoms,
	useAhademyAtomRegistry,
	useCommunityStateResult,
	useConceptCatalogResult,
	useDraftAdminExamResult,
	useExamCatalogResult,
	usePublishedExamResult,
	useStudentProgressResult
} from "./state/ahademy-atoms"

export interface AhademyShellViews {
	readonly AdminAccessDeniedView: ComponentType<
		ComponentProps<typeof AdminAccessDeniedViewComponent>
	>
	readonly AdminExamsWorkspaceView: ComponentType<
		ComponentProps<typeof AdminExamsWorkspaceViewComponent>
	>
	readonly AdminLessonEditorView: ComponentType<
		ComponentProps<typeof AdminLessonEditorViewComponent>
	>
	readonly AdminLessonsCatalogView: ComponentType<
		ComponentProps<typeof AdminLessonsCatalogViewComponent>
	>
	readonly AdminModerationView: ComponentType<ComponentProps<typeof AdminModerationViewComponent>>
	readonly AdminSidebar: ComponentType<ComponentProps<typeof AdminSidebarComponent>>
	readonly AuthLoginScreen: ComponentType<ComponentProps<typeof AuthLoginScreenComponent>>
	readonly ByokHomeworkSolverDrawer: ComponentType<
		ComponentProps<typeof ByokHomeworkSolverDrawerComponent>
	>
	readonly CommunityForum: ComponentType<ComponentProps<typeof CommunityForumComponent>>
	readonly ConceptReader: ComponentType<ComponentProps<typeof ConceptReaderComponent>>
	readonly ExamContributeWorkspace: ComponentType<ExamContributeWorkspaceProps>
	readonly ExamSimulator: ComponentType<ComponentProps<typeof ExamSimulatorComponent>>
	readonly OnboardingStepperDialog: ComponentType<
		ComponentProps<typeof OnboardingStepperDialogComponent>
	>
	readonly RealWorldApplicationsView: ComponentType<
		ComponentProps<typeof RealWorldApplicationsViewComponent>
	>
	readonly StudentProgressDashboard: ComponentType<
		ComponentProps<typeof StudentProgressDashboardComponent>
	>
	readonly StudentScheduleWorkspace: ComponentType<
		ComponentProps<typeof StudentScheduleWorkspaceComponent>
	>
	readonly StudyStudioWorkspace: ComponentType<ComponentProps<typeof StudyStudioWorkspaceComponent>>
	readonly UserSettingsScreen: ComponentType<ComponentProps<typeof UserSettingsScreenComponent>>
}

const ROUTE_SUSPENSE_FALLBACK = (
	<div
		data-slot="route-loading-fallback"
		className="min-h-[240px] w-full animate-pulse rounded border border-border/50 bg-muted/20"
	/>
)

function RouteSuspenseBoundary({
	resetKey,
	fallback = ROUTE_SUSPENSE_FALLBACK,
	errorFallback,
	children
}: {
	readonly resetKey?: string | undefined
	readonly fallback?: React.ReactNode | undefined
	readonly errorFallback?: React.ReactNode | undefined
	readonly children: React.ReactNode
}) {
	return (
		<ChunkErrorBoundary resetKey={resetKey} fallback={errorFallback}>
			<Suspense fallback={fallback}>{children}</Suspense>
		</ChunkErrorBoundary>
	)
}

export {
	type AdminGuardActor,
	type AdminWorkspaceSection,
	type AhademyTheme,
	evaluateAdminRouteGuard,
	LearnHeroAndSearch
}

export type AhademyNavTab =
	| "learn"
	| "applications"
	| "exam"
	| "progress"
	| "community"
	| "studio"
	| "schedule"
	| "tutor"
	| "admin"
	| "settings"
	| "login"
	| "onboarding"

export interface AhademyAppShellProps {
	readonly initialTab?: AhademyNavTab | undefined
	readonly examView?: "simulator" | "contribute" | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly adminRouteAtom?: Atom.Atom<AdminRouteTarget> | undefined
	readonly initialStudioTool?: StudyStudioTab | undefined
	readonly initialSelectedStage?: "all" | EducationStage | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialAdvancedSearchOpen?: boolean | undefined
	readonly initialLocale?: AhademyLocale | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly loginRedirectTarget?: InternalRedirectPath | undefined
	readonly adminDeniedReason?: "unauthenticated" | "forbidden_role" | "banned" | undefined
	readonly onDismissAdminDenied?: (() => void) | undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly verifiedOnboardingAuth?: boolean | undefined
	readonly atomRegistry?: AtomRegistry.AtomRegistry | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onNavigateConcept?: ((conceptId: string) => void) | undefined
	readonly onNavigateArticle?: ((articleId: string | undefined) => void) | undefined
	readonly onNavigateAdminSection?: ((section: AdminWorkspaceSection) => void) | undefined
	readonly onNavigateAdminLessonNew?: ((defaultSubject?: Subject) => void) | undefined
	readonly onNavigateAdminLessonEdit?: ((conceptId: string) => void) | undefined
	readonly onNavigateAdminLessonsCatalog?: (() => void) | undefined
	readonly onNavigateAdminExamsView?: ((view: "library" | "editor") => void) | undefined
	readonly onLocaleChange?: ((locale: AhademyLocale) => void) | undefined
}

type PrimaryNavTab =
	| "learn"
	| "applications"
	| "exam"
	| "progress"
	| "community"
	| "studio"
	| "schedule"
	| "tutor"
	| "admin"

const NAV_TABS: ReadonlyArray<PrimaryNavTab> = [
	"learn",
	"applications",
	"exam",
	"progress",
	"community",
	"studio",
	"schedule",
	"tutor",
	"admin"
]

interface ByokCoachingProps {
	examQuestion: QuestionAiCoachingRequest["question"]
	referenceSolutionMarkdown: string
	coachingStyle: QuestionAiCoachingRequest["coachingStyle"]
	initialStudentAttempt?: string
	initialQuestion: string
}

interface ConceptCatalogHydrationQuery {
	stage?: EducationStage
	gradeOrTrack?: StudentGradeTrack
	subject?: Subject
	query?: string
	includeUnpublished?: boolean
}

type MutableGamificationStateInput = {
	-readonly [K in keyof Parameters<typeof computeStudentGamificationState>[0]]: Parameters<
		typeof computeStudentGamificationState
	>[0][K]
}

const buildByokCoachingProps = (
	activeAiRequest: QuestionAiCoachingRequest | null,
	byokMessages: {
		readonly coachingPromptEli5Format: (questionId: string) => string
		readonly coachingPromptStepHintFormat: (questionId: string) => string
		readonly coachingPromptDeepFormulaFormat: (questionId: string) => string
	}
) => {
	if (activeAiRequest === null) {
		return {}
	}
	const props: ByokCoachingProps = {
		examQuestion: activeAiRequest.question,
		referenceSolutionMarkdown: activeAiRequest.referenceSolutionMarkdown,
		coachingStyle: activeAiRequest.coachingStyle,
		initialQuestion:
			activeAiRequest.coachingStyle === "eli5"
				? byokMessages.coachingPromptEli5Format(activeAiRequest.question.questionId)
				: activeAiRequest.coachingStyle === "step_by_step_hint"
					? byokMessages.coachingPromptStepHintFormat(activeAiRequest.question.questionId)
					: byokMessages.coachingPromptDeepFormulaFormat(activeAiRequest.question.questionId)
	}
	if (
		activeAiRequest.studentAttemptMarkdown !== undefined &&
		activeAiRequest.studentAttemptMarkdown.trim().length > 0
	) {
		props.initialStudentAttempt = activeAiRequest.studentAttemptMarkdown
	}
	return props
}

export const SHELL_CONTAINER_CLASS = "mx-auto w-full max-w-6xl px-6"

const TAB_HREFS = {
	learn: "/",
	applications: "/applications",
	exam: "/exam",
	progress: "/progress",
	community: "/community",
	studio: "/studio",
	schedule: "/schedule",
	tutor: "/tutor",
	admin: "/admin",
	settings: "/settings",
	login: "/login",
	onboarding: "/onboarding"
} as const satisfies Record<AhademyNavTab, string>

export { AhademyFooter }

const activeStudioToolOverrideAtom = Atom.make<StudyStudioTab | null>(null)
registerUserSessionResetHook((registry) => {
	registry.set(activeStudioToolOverrideAtom, null)
})

const navigateAfterPostAuthRedirect = (
	loginRedirectTarget: InternalRedirectPath | undefined,
	selectTab: (tab: AhademyNavTab) => void,
	onNavigateInternalPath?: ((path: string) => void) | undefined
): void => {
	if (loginRedirectTarget !== undefined && onNavigateInternalPath !== undefined) {
		onNavigateInternalPath(sanitizePostAuthRedirectPath(loginRedirectTarget))
		return
	}
	selectTab("learn")
}

const AHADEMY_THEME_STORAGE_KEY = "ahademy:ui-theme:v1"

function readStoredThemePreference(): AhademyTheme | undefined {
	const raw = storageServiceImplementation.getItem(AHADEMY_THEME_STORAGE_KEY)
	if (raw === "light" || raw === "dark" || raw === "system") {
		return raw
	}
	return undefined
}

function persistThemePreference(nextTheme: AhademyTheme): void {
	storageServiceImplementation.setItem(AHADEMY_THEME_STORAGE_KEY, nextTheme)
}

function AhademyByokDrawerOverlay({
	views,
	isOpen,
	defaultProviderSettingsOpen = false,
	activeConcept,
	activeAiRequest,
	registry,
	onClose,
	onOpenStudioPage,
	activeStudioTool,
	onFocusStudioTool,
	onOpenFullPageTutor
}: {
	readonly views: AhademyShellViews
	readonly isOpen: boolean
	readonly defaultProviderSettingsOpen?: boolean | undefined
	readonly activeConcept: ConceptPack
	readonly activeAiRequest: QuestionAiCoachingRequest | null
	readonly registry: AtomRegistry.AtomRegistry
	readonly onClose: () => void
	readonly onOpenStudioPage?: (() => void) | undefined
	readonly activeStudioTool?: StudyStudioTab | undefined
	readonly onFocusStudioTool?: ((tool: "whiteboard" | "mindmap") => void) | undefined
	readonly onOpenFullPageTutor: () => void
}) {
	const { t } = useI18n()
	const ByokDrawer = views.ByokHomeworkSolverDrawer
	return (
		<UiDrawer.Root
			open={isOpen}
			side="right"
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					onClose()
				}
			}}
		>
			<UiDrawer.Content
				aria-label={t.byok.asideAria}
				data-slot="byok-chat-drawer-panel"
				backdropClassName="bg-black/45 backdrop-blur-[1px]"
				className="w-full max-w-2xl overflow-hidden border-l-2 border-border bg-background"
			>
				<div
					data-slot="byok-chat-drawer-overlay"
					className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
				>
					{isOpen ? (
						<RouteSuspenseBoundary
							resetKey={
								activeAiRequest
									? `${activeAiRequest.question.questionId}:${activeAiRequest.coachingStyle}`
									: `${activeConcept.conceptId}:${defaultProviderSettingsOpen ? "settings" : "chat"}`
							}
						>
							<ByokDrawer
								key={
									activeAiRequest
										? `${activeAiRequest.question.questionId}:${activeAiRequest.coachingStyle}`
										: `${activeConcept.conceptId}:${defaultProviderSettingsOpen ? "settings" : "chat"}`
								}
								mode="drawer"
								defaultProviderSettingsOpen={defaultProviderSettingsOpen}
								conceptId={activeConcept.conceptId}
								conceptPack={activeConcept}
								onShareAnalogy={(analogy) => {
									submitCommunityAnalogyInAtoms(registry, {
										conceptId: activeConcept.conceptId,
										title: analogy.title,
										bodyMarkdown: analogy.bodyMarkdown
									})
								}}
								onOpenStudioPage={onOpenStudioPage}
								activeStudioTool={activeStudioTool}
								onFocusStudioTool={onFocusStudioTool}
								onOpenFullPageTutor={onOpenFullPageTutor}
								onCloseDrawer={onClose}
								{...buildByokCoachingProps(activeAiRequest, t.byok)}
							/>
						</RouteSuspenseBoundary>
					) : null}
				</div>
			</UiDrawer.Content>
		</UiDrawer.Root>
	)
}

function buildCatalogHydrationQuery(input: {
	readonly searchStage: "all" | EducationStage
	readonly searchGradeOrTrack: "all" | StudentGradeTrack
	readonly primarySearchSubject: Subject | undefined
	readonly searchQuery: string
	readonly isAdminActor: boolean
}): ConceptCatalogHydrationQuery {
	const catalogQuery: ConceptCatalogHydrationQuery = {}
	if (input.searchStage !== "all") {
		catalogQuery.stage = input.searchStage
	}
	if (input.searchGradeOrTrack !== "all") {
		catalogQuery.gradeOrTrack = input.searchGradeOrTrack
	}
	if (input.primarySearchSubject !== undefined) {
		catalogQuery.subject = input.primarySearchSubject
	}
	const trimmedQuery = input.searchQuery.trim()
	if (trimmedQuery.length > 0) {
		catalogQuery.query = trimmedQuery
	}
	if (input.isAdminActor) {
		catalogQuery.includeUnpublished = true
	}
	return catalogQuery
}

function resolveSeedPacksForLocale(
	locale: AhademyLocale,
	enSeedPacks: ReadonlyArray<ConceptPack> | undefined,
	viCatalogPacks: ReadonlyArray<ConceptPack>
): ReadonlyArray<ConceptPack> {
	if (locale !== "en" || enSeedPacks === undefined) {
		return viCatalogPacks
	}
	return mergeConceptCatalogWithSeeds(
		[
			...loadStoredCustomConceptPacks(),
			...viCatalogPacks.filter(
				(pack) => !HIGH_SCHOOL_SEED_PACKS.some((seed) => seed.conceptId === pack.conceptId)
			)
		],
		enSeedPacks
	)
}

function resolveActiveConceptPack(input: {
	readonly selectedConceptId: string | undefined
	readonly filteredLearnPacks: ReadonlyArray<ConceptPack>
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly seedPacks: ReadonlyArray<ConceptPack>
}): ConceptPack {
	if (input.selectedConceptId !== undefined) {
		const matched =
			input.filteredLearnPacks.find((pack) => pack.conceptId === input.selectedConceptId) ??
			input.studentVisiblePacks.find((pack) => pack.conceptId === input.selectedConceptId)
		if (matched !== undefined) {
			return matched
		}
	}
	return input.filteredLearnPacks[0] ?? input.studentVisiblePacks[0] ?? input.seedPacks[0]!
}

function filterCommunityStateForDisplay(
	communityState: ReturnType<typeof useCommunityStateResult> extends AsyncResult.AsyncResult<
		infer A,
		infer _E
	>
		? A
		: never
) {
	const bannedUserIds = new Set(
		communityState.moderationUsers.filter((u) => u.isBanned).map((u) => u.userId)
	)
	const visibleCommunityThreads = communityState.threads
		.filter((item) => !item.thread.isHidden && !bannedUserIds.has(item.thread.authorId))
		.map((item) => {
			const visibleReplies = item.replies.filter((reply) => !bannedUserIds.has(reply.authorId))
			return visibleReplies.length === item.replies.length
				? item
				: {
						thread: {
							...item.thread,
							replyCount: visibleReplies.length
						},
						replies: visibleReplies
					}
		})
	const visibleCommunityAnalogies = communityState.communityAnalogies.filter(
		(analogy) => analogy.status === "approved" && !bannedUserIds.has(analogy.authorId)
	)
	return { visibleCommunityThreads, visibleCommunityAnalogies }
}

function resolveAdminRouteHeaderTitle(
	target: AdminRouteTarget,
	adminMessages: ReturnType<typeof useI18n>["t"]["admin"]
): string {
	switch (target.section) {
		case "lessons":
			switch (target.mode) {
				case "catalog":
					return adminMessages.sidebarNavLessons
				case "create":
					return adminMessages.lessonsBreadcrumbCreate
				case "edit":
					return adminMessages.lessonsBreadcrumbEdit
			}
		case "exams":
			return target.view === "editor" ? adminMessages.examsTabEditor : adminMessages.examsTabLibrary
		case "moderation":
			return adminMessages.sidebarNavModeration
	}
}

function resolveAdminDeniedBannerMessage(
	adminDeniedReason: "unauthenticated" | "forbidden_role" | "banned",
	locale: AhademyLocale
): string | null {
	const actor: AdminGuardActor | undefined =
		adminDeniedReason === "unauthenticated"
			? undefined
			: adminDeniedReason === "banned"
				? { role: "admin", banned: true }
				: { role: "student" }
	const guardDecision = evaluateAdminRouteGuard(actor, locale)
	return guardDecision.allowed ? null : guardDecision.message
}

function computeCommunityUserLevel(
	studentProgress: ShellStudentProgressData,
	locale: AhademyLocale
): number {
	const baseInput: MutableGamificationStateInput = {
		summary: studentProgress.summary,
		mastery: studentProgress.mastery,
		leaderboard: studentProgress.leaderboard,
		mistakeQueue: studentProgress.mistakeQueue ?? []
	}
	if (studentProgress.profile !== undefined) {
		baseInput.profile = studentProgress.profile
	}
	if (studentProgress.xpCounters !== undefined) {
		baseInput.xpCounters = studentProgress.xpCounters
	}
	return computeStudentGamificationState(baseInput, locale).level
}

function buildRelatedExamsForConcept(
	publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null,
	publishedExamList: ReadonlyArray<Parameters<typeof selectActiveExamInAtoms>[1]>
) {
	return [
		...(publishedExam !== null ? [publishedExam] : []),
		...publishedExamList,
		...SEED_THPT_MOCK_EXAMS
	].filter(
		(exam, idx, list) => list.findIndex((item) => item.examId === exam.examId) === idx
	)
}

function isStandaloneShellTab(tab: AhademyNavTab): boolean {
	return (
		tab === "admin" || tab === "login" || tab === "schedule" || tab === "tutor" || tab === "studio"
	)
}

const AdminInsetHeaderTitle = memo(function AdminInsetHeaderTitle({
	adminRouteAtom
}: {
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
}) {
	const { t } = useI18n()
	const target = useAtomValue(adminRouteAtom)

	return (
		<span data-slot="admin-inset-header-title" className="text-sm font-semibold text-foreground">
			{resolveAdminRouteHeaderTitle(target, t.admin)}
		</span>
	)
})

export const ShellAdminInsetHeader = memo(function ShellAdminInsetHeader({
	adminRouteAtom,
	locale,
	theme,
	onSetLocale,
	onSetTheme
}: {
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly onSetLocale: (next: AhademyLocale) => void
	readonly onSetTheme: (next: AhademyTheme) => void
}) {
	const { t } = useI18n()
	const themeOptions: ReadonlyArray<{
		readonly value: AhademyTheme
		readonly label: string
	}> = [
		{ value: "light", label: t.nav.lightLabel },
		{ value: "dark", label: t.nav.darkLabel },
		{ value: "system", label: t.nav.systemLabel }
	]

	return (
		<header
			data-slot="admin-inset-header"
			className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/90 px-6 backdrop-blur-xs"
		>
			<div className="flex items-center gap-3">
				<SidebarTrigger />
				<span className="h-4 w-px bg-border" aria-hidden="true" />
				<AdminInsetHeaderTitle adminRouteAtom={adminRouteAtom} />
			</div>

			<div className="flex items-center gap-2">
				<ButtonGroup aria-label={t.nav.languageLabel}>
					<Button
						type="button"
						size="xs"
						variant={locale === "vi" ? "default" : "secondary"}
						onClick={() => onSetLocale("vi")}
					>
						VI
					</Button>
					<Button
						type="button"
						size="xs"
						variant={locale === "en" ? "default" : "secondary"}
						onClick={() => onSetLocale("en")}
					>
						EN
					</Button>
				</ButtonGroup>

				<ButtonGroup aria-label={t.nav.themeLabel}>
					{themeOptions.map((option) => (
						<Button
							key={option.value}
							type="button"
							size="xs"
							variant={theme === option.value ? "default" : "secondary"}
							onClick={() => onSetTheme(option.value)}
						>
							{option.label}
						</Button>
					))}
				</ButtonGroup>
			</div>
		</header>
	)
})

function ShellAdminSectionContent({
	views,
	registry,
	adminRouteAtom,
	seedPacks,
	adminPreviewExam,
	publishedExam,
	catalogEntries,
	communityState,
	conceptCatalogResult,
	draftAdminExamResult,
	examCatalogResult,
	communityStateResult,
	onOpenConceptLesson,
	onOpenAdminLessonNew,
	onOpenAdminLessonEdit,
	onOpenAdminLessonsCatalog,
	onOpenAdminExamsView,
	onOpenExamSimulator
}: {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
	readonly seedPacks: ReadonlyArray<ConceptPack>
	readonly adminPreviewExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly catalogEntries: ComponentProps<typeof AdminExamsWorkspaceViewComponent>["catalogEntries"]
	readonly communityState: typeof EMPTY_COMMUNITY_VIEW_DATA
	readonly conceptCatalogResult: ReturnType<typeof useConceptCatalogResult>
	readonly draftAdminExamResult: ReturnType<typeof useDraftAdminExamResult>
	readonly examCatalogResult: ReturnType<typeof useExamCatalogResult>
	readonly communityStateResult: ReturnType<typeof useCommunityStateResult>
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onOpenAdminLessonNew: (defaultSubject?: Subject) => void
	readonly onOpenAdminLessonEdit: (conceptId: string) => void
	readonly onOpenAdminLessonsCatalog: () => void
	readonly onOpenAdminExamsView: (view: "library" | "editor") => void
	readonly onOpenExamSimulator: (examId?: string | null) => void
}) {
	const adminRouteTarget = useAtomValue(adminRouteAtom)
	const {
		AdminExamsWorkspaceView,
		AdminLessonEditorView,
		AdminLessonsCatalogView,
		AdminModerationView
	} = views
	const adminRouteResetKey =
		adminRouteTarget.section === "lessons"
			? adminRouteTarget.mode === "edit"
				? `lessons:edit:${adminRouteTarget.conceptId}`
				: `lessons:${adminRouteTarget.mode}`
			: adminRouteTarget.section === "exams"
				? `exams:${adminRouteTarget.view}`
				: "moderation"

	let sectionContent: React.ReactNode
	switch (adminRouteTarget.section) {
		case "lessons":
			switch (adminRouteTarget.mode) {
				case "catalog":
					sectionContent = (
						<AdminLessonsCatalogView
							packs={seedPacks}
							isLoading={isAsyncResultLoading(conceptCatalogResult)}
							onOpenCreateLesson={onOpenAdminLessonNew}
							onOpenEditLesson={onOpenAdminLessonEdit}
							onOpenStudentLesson={onOpenConceptLesson}
							onDeleteConceptPack={(id) => deleteConceptPackFromAtoms(registry, id)}
						/>
					)
					break
				case "create":
					sectionContent = (
						<AdminLessonEditorView
							mode="create"
							defaultSubject={adminRouteTarget.defaultSubject}
							packs={seedPacks}
							isLoading={isAsyncResultLoading(conceptCatalogResult)}
							onSaveConceptPack={(nextPack) => upsertConceptPackInAtoms(registry, nextPack)}
							onCreatedConceptPack={onOpenAdminLessonEdit}
							onBackToCatalog={onOpenAdminLessonsCatalog}
							onOpenStudentLesson={onOpenConceptLesson}
						/>
					)
					break
				case "edit":
					sectionContent = (
						<AdminLessonEditorView
							mode="edit"
							conceptId={adminRouteTarget.conceptId}
							packs={seedPacks}
							isLoading={isAsyncResultLoading(conceptCatalogResult)}
							onSaveConceptPack={(nextPack) => upsertConceptPackInAtoms(registry, nextPack)}
							onBackToCatalog={onOpenAdminLessonsCatalog}
							onOpenStudentLesson={onOpenConceptLesson}
						/>
					)
					break
			}
			break
		case "exams": {
			const isPreviewExamPublished =
				adminPreviewExam !== null &&
				((publishedExam !== null &&
					publishedExam.examId === adminPreviewExam.examId) ||
					catalogEntries.some(
						(entry) => entry.exam.examId === adminPreviewExam.examId
					))
			sectionContent = (
				<AdminExamsWorkspaceView
					activeView={adminRouteTarget.view}
					onChangeView={onOpenAdminExamsView}
					catalogEntries={catalogEntries}
					activeExamId={publishedExam?.examId ?? null}
					isCatalogLoading={isAsyncResultLoading(examCatalogResult)}
					exam={adminPreviewExam}
					isExamLoading={isAsyncResultLoading(draftAdminExamResult)}
					isPublished={isPreviewExamPublished}
					onImportDocxExam={(nextExam) =>
						registry.set(draftAdminExamAtom, AsyncResult.success(nextExam))
					}
					onPublishExam={(nextExam, imageBytes) =>
						publishExamToAtoms(registry, nextExam, imageBytes)
					}
					onOpenPublicExam={() =>
						onOpenExamSimulator(
							adminPreviewExam?.examId ?? publishedExam?.examId ?? null
						)
					}
					onActivateExam={(chosenExam) => {
						selectActiveExamInAtoms(registry, chosenExam)
						onOpenExamSimulator(chosenExam.examId)
					}}
					onEditExamInBuilder={(chosenExam) => {
						registry.set(draftAdminExamAtom, AsyncResult.success(chosenExam))
						onOpenAdminExamsView("editor")
					}}
					onDeleteExam={(examIdToDelete) => removeExamFromAtoms(registry, examIdToDelete)}
				/>
			)
			break
		}
		case "moderation":
			sectionContent = (
				<AdminModerationView
					threads={communityState.threads}
					users={communityState.moderationUsers}
					teacherVerificationRequests={communityState.teacherVerificationRequests}
					isLoading={isAsyncResultLoading(communityStateResult)}
					onToggleThreadHidden={(threadId, nextHidden) =>
						toggleCommunityThreadHiddenInAtoms(registry, threadId, nextHidden)
					}
					onBanUser={(input) => banUserAccountInAtoms(registry, input)}
					onUnbanUser={(userId) => unbanUserAccountInAtoms(registry, userId)}
					onReviewTeacherVerification={(input) => reviewTeacherVerificationInAtoms(registry, input)}
				/>
			)
			break
	}

	return (
		<RouteSuspenseBoundary resetKey={adminRouteResetKey}>
			{sectionContent}
		</RouteSuspenseBoundary>
	)
}

const ShellAdminLayoutView = memo(function ShellAdminLayoutView({
	views,
	registry,
	locale,
	theme,
	resolvedDark,
	defaultSidebarOpen,
	adminRouteAtom,
	resolvedAdminGuardActor,
	isGuestUser,
	activeProfileRole,
	seedPacks,
	adminPreviewExam,
	publishedExam,
	catalogEntries,
	communityState,
	conceptCatalogResult,
	draftAdminExamResult,
	examCatalogResult,
	communityStateResult,
	onSetLocale,
	onSetTheme,
	onSelectAdminSection,
	onOpenAdminLessonNew,
	onOpenAdminLessonEdit,
	onOpenAdminLessonsCatalog,
	onOpenAdminExamsView,
	onOpenConceptLesson,
	onOpenExamSimulator,
	onSelectTab
}: {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly resolvedDark: boolean
	readonly defaultSidebarOpen: boolean
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
	readonly resolvedAdminGuardActor: AdminGuardActor | undefined
	readonly isGuestUser: boolean
	readonly activeProfileRole: AdminGuardActor["role"]
	readonly seedPacks: ReadonlyArray<ConceptPack>
	readonly adminPreviewExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly catalogEntries: ComponentProps<typeof AdminExamsWorkspaceViewComponent>["catalogEntries"]
	readonly communityState: typeof EMPTY_COMMUNITY_VIEW_DATA
	readonly conceptCatalogResult: ReturnType<typeof useConceptCatalogResult>
	readonly draftAdminExamResult: ReturnType<typeof useDraftAdminExamResult>
	readonly examCatalogResult: ReturnType<typeof useExamCatalogResult>
	readonly communityStateResult: ReturnType<typeof useCommunityStateResult>
	readonly onSetLocale: (next: AhademyLocale) => void
	readonly onSetTheme: (next: AhademyTheme) => void
	readonly onSelectAdminSection: (section: AdminWorkspaceSection) => void
	readonly onOpenAdminLessonNew: (defaultSubject?: Subject) => void
	readonly onOpenAdminLessonEdit: (conceptId: string) => void
	readonly onOpenAdminLessonsCatalog: () => void
	readonly onOpenAdminExamsView: (view: "library" | "editor") => void
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onOpenExamSimulator: (examId?: string | null) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
}) {
	const { AdminAccessDeniedView, AdminSidebar } = views
	const handleBackToStudent = useCallback(() => {
		onSelectTab("learn")
	}, [onSelectTab])
	const effectiveAdminActor: AdminGuardActor | undefined =
		resolvedAdminGuardActor ?? (!isGuestUser ? { role: activeProfileRole } : undefined)
	const guardDecision = evaluateAdminRouteGuard(effectiveAdminActor, locale)
	if (!guardDecision.allowed) {
		return (
			<div data-theme={theme} className={resolvedDark ? "dark" : undefined}>
				<RouteSuspenseBoundary resetKey="admin-denied">
					<AdminAccessDeniedView
						decision={guardDecision}
						locale={locale}
						onBackToStudent={handleBackToStudent}
					/>
				</RouteSuspenseBoundary>
			</div>
		)
	}

	return (
		<div
			data-slot="admin-layout"
			data-theme={theme}
			className={`min-h-screen bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
		>
			<SidebarProvider defaultOpen={defaultSidebarOpen}>
				<AdminSidebar
					adminRouteAtom={adminRouteAtom}
					onSelectSection={onSelectAdminSection}
					onBackToStudent={handleBackToStudent}
				/>

				<SidebarInset className="bg-background">
					<ShellAdminInsetHeader
						adminRouteAtom={adminRouteAtom}
						locale={locale}
						theme={theme}
						onSetLocale={onSetLocale}
						onSetTheme={onSetTheme}
					/>

					<div
						data-slot="admin-content"
						className="min-w-0 w-full flex-1 px-4 py-6 sm:px-6 lg:px-8"
					>
						<ShellAdminSectionContent
							views={views}
							registry={registry}
							adminRouteAtom={adminRouteAtom}
							seedPacks={seedPacks}
							adminPreviewExam={adminPreviewExam}
							publishedExam={publishedExam}
							catalogEntries={catalogEntries}
							communityState={communityState}
							conceptCatalogResult={conceptCatalogResult}
							draftAdminExamResult={draftAdminExamResult}
							examCatalogResult={examCatalogResult}
							communityStateResult={communityStateResult}
							onOpenConceptLesson={onOpenConceptLesson}
							onOpenAdminLessonNew={onOpenAdminLessonNew}
							onOpenAdminLessonEdit={onOpenAdminLessonEdit}
							onOpenAdminLessonsCatalog={onOpenAdminLessonsCatalog}
							onOpenAdminExamsView={onOpenAdminExamsView}
							onOpenExamSimulator={onOpenExamSimulator}
						/>
					</div>
				</SidebarInset>
			</SidebarProvider>
		</div>
	)
})

function ShellFullscreenStage({
	layout,
	routeTab,
	heightClass,
	theme,
	resolvedDark,
	children,
	overlay
}: {
	readonly layout: string
	readonly routeTab: AhademyNavTab
	readonly heightClass: string
	readonly theme: AhademyTheme
	readonly resolvedDark: boolean
	readonly children: React.ReactNode
	readonly overlay?: React.ReactNode
}) {
	return (
		<div
			data-slot="app-shell"
			data-layout={layout}
			data-theme={theme}
			className={`flex ${heightClass} w-screen flex-col overflow-hidden bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
		>
			<div
				data-slot="route-transition-stage"
				data-route-tab={routeTab}
				className="flex h-full w-full flex-1 overflow-hidden"
			>
				<RouteSuspenseBoundary resetKey={routeTab}>{children}</RouteSuspenseBoundary>
			</div>
			{overlay}
		</div>
	)
}

function ShellLoginFullscreenView({
	views,
	registry,
	locale,
	theme,
	resolvedDark,
	loginRedirectTarget,
	onSelectTheme,
	onSelectTab,
	onNavigateInternalPath
}: {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly resolvedDark: boolean
	readonly loginRedirectTarget: InternalRedirectPath | undefined
	readonly onSelectTheme: (next: AhademyTheme) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
}) {
	const { AuthLoginScreen } = views
	return (
		<div
			data-slot="app-shell"
			data-layout="auth-fullscreen"
			data-theme={theme}
			className={`flex min-h-screen w-full flex-col bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
		>
			<RouteSuspenseBoundary resetKey="login">
				<AuthLoginScreen
					locale={locale}
					redirectTarget={loginRedirectTarget}
					theme={theme}
					isDark={resolvedDark}
					onSelectTheme={onSelectTheme}
					onSignInSuccess={(input) => {
						const nextLoop =
							input.sessionUser !== undefined
								? hydrateAuthenticatedSessionInAtoms(registry, input.sessionUser)
								: signInUserInAtoms(registry, input)
						if (nextLoop.profile?.onboardingCompleted === true) {
							navigateAfterPostAuthRedirect(
								loginRedirectTarget,
								onSelectTab,
								onNavigateInternalPath
							)
							return
						}
						if (onNavigateInternalPath !== undefined) {
							onNavigateInternalPath(buildOnboardingRedirectPath(loginRedirectTarget))
							return
						}
						onSelectTab("onboarding")
					}}
					onCancelToGuest={() => onSelectTab("learn")}
				/>
			</RouteSuspenseBoundary>
		</div>
	)
}

function ShellStudioFullscreenView({
	views,
	registry,
	theme,
	resolvedDark,
	activeConcept,
	studentVisiblePacks,
	activeProfileUserId,
	initialStudioTool,
	activeStudioToolOverride,
	isByokDrawerOpen,
	activeAiRequest,
	onNavigateStudioTool,
	onSetActiveStudioTool,
	onSetSelectedConceptId,
	onSelectTab,
	onSetActiveAiRequest,
	onSetIsByokDrawerOpen
}: {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly theme: AhademyTheme
	readonly resolvedDark: boolean
	readonly activeConcept: ConceptPack
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly activeProfileUserId: ReturnType<typeof createDefaultUserAcademicProfile>["userId"]
	readonly initialStudioTool: StudyStudioTab
	readonly activeStudioToolOverride: StudyStudioTab | null
	readonly isByokDrawerOpen: boolean
	readonly activeAiRequest: QuestionAiCoachingRequest | null
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onSetActiveStudioTool: (tool: StudyStudioTab) => void
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onSetActiveAiRequest: (req: QuestionAiCoachingRequest | null) => void
	readonly onSetIsByokDrawerOpen: (open: boolean) => void
}) {
	const { StudyStudioWorkspace } = views
	const toolProp =
		onNavigateStudioTool !== undefined
			? { activeTool: initialStudioTool }
			: activeStudioToolOverride !== null
				? { activeTool: activeStudioToolOverride }
				: { initialTool: initialStudioTool }

	return (
		<ShellFullscreenStage
			layout="studio-fullscreen"
			routeTab="studio"
			heightClass="h-[100dvh]"
			theme={theme}
			resolvedDark={resolvedDark}
			overlay={
				<AhademyByokDrawerOverlay
					views={views}
					isOpen={isByokDrawerOpen}
					activeConcept={activeConcept}
					activeAiRequest={activeAiRequest}
					registry={registry}
					onClose={() => {
						onSetIsByokDrawerOpen(false)
						onSetActiveAiRequest(null)
					}}
					activeStudioTool={activeStudioToolOverride ?? initialStudioTool}
					onFocusStudioTool={(tool) => {
						onSetActiveStudioTool(tool)
						onNavigateStudioTool?.(tool)
					}}
					onOpenFullPageTutor={() => {
						onSetIsByokDrawerOpen(false)
						onSelectTab("tutor")
					}}
				/>
			}
		>
			<StudyStudioWorkspace
				pack={activeConcept}
				availableConceptPacks={studentVisiblePacks}
				userId={activeProfileUserId}
				{...toolProp}
				onSelectTool={(nextTool) => {
					onSetActiveStudioTool(nextTool)
					onNavigateStudioTool?.(nextTool)
				}}
				onSelectConceptId={(nextId) => onSetSelectedConceptId(nextId)}
				onBackToLearn={() => onSelectTab("learn")}
				onOpenTutorDrawer={() => {
					onSetActiveAiRequest(null)
					onSetIsByokDrawerOpen(true)
				}}
				onOpenTutorPage={() => onSelectTab("tutor")}
				onAskAiAboutExercise={(request) => {
					onSetActiveAiRequest(request)
					onSetIsByokDrawerOpen(true)
				}}
			/>
		</ShellFullscreenStage>
	)
}

function ShellLearnNavDropdown({
	locale,
	isCurrent,
	activeConceptId,
	studentVisiblePacks,
	onSelectTab,
	onOpenConceptLesson
}: {
	readonly locale: AhademyLocale
	readonly isCurrent: boolean
	readonly activeConceptId: string
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onOpenConceptLesson: (conceptId: string) => void
}) {
	const { t } = useI18n()
	return (
		<NavigationMenuItem>
			<NavigationMenuTrigger
				data-active={isCurrent ? "" : undefined}
				onClick={() => onSelectTab("learn")}
			>
				{t.nav.learn}
			</NavigationMenuTrigger>
			<NavigationMenuContent>
				<div
					data-slot="nav-lessons-grouped"
					className="grid w-[min(28rem,calc(100vw-2rem))] gap-3 p-3 sm:grid-cols-2"
				>
					{SELECTABLE_STEM_SUBJECTS.map((subj) => {
						const subjectPacks = studentVisiblePacks.filter((p) => p.subject === subj)
						if (subjectPacks.length === 0) return null
						const shown = subjectPacks.slice(0, 4)
						const hasMore = subjectPacks.length > 4
						return (
							<div key={subj} className="space-y-1">
								<div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
									<SubjectIcon subject={subj} size="xs" />
									<span>{formatSubjectLabel(subj, locale)}</span>
								</div>
								<ul className="space-y-0.5">
									{shown.map((pack) => (
										<li key={pack.conceptId}>
											<NavigationMenuLink
												href={`/learn/${pack.conceptId}`}
												active={isCurrent && pack.conceptId === activeConceptId}
												onClick={(event) => {
													event.preventDefault()
													onOpenConceptLesson(pack.conceptId)
												}}
											>
												<div className="text-xs font-medium leading-snug text-foreground">
													{pack.title}
												</div>
											</NavigationMenuLink>
										</li>
									))}
								</ul>
								{hasMore ? (
									<button
										type="button"
										className="px-1 text-[11px] font-medium text-accent-ink hover:underline"
										onClick={() => onSelectTab("learn")}
									>
										{t.nav.moreLessons}
									</button>
								) : null}
							</div>
						)
					}).filter(Boolean)}
				</div>
			</NavigationMenuContent>
		</NavigationMenuItem>
	)
}

function ShellMobileNavDrawer({
	activeTab,
	visibleNavTabs,
	onSelectTab
}: {
	readonly activeTab: AhademyNavTab
	readonly visibleNavTabs: ReadonlyArray<PrimaryNavTab>
	readonly onSelectTab: (tab: AhademyNavTab) => void
}) {
	const { t } = useI18n()
	return (
		<UiDrawer.Root side="left">
			<UiDrawer.Trigger
				data-slot="mobile-nav-drawer-trigger"
				aria-label={t.nav.menuOpenAria}
				className="inline-flex size-9 items-center justify-center rounded border-2 border-border bg-secondary text-secondary-foreground transition-colors hover:border-primary-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
			>
				<Menu className="size-4" aria-hidden="true" />
			</UiDrawer.Trigger>
			<UiDrawer.Content className="w-[min(20rem,88vw)]">
				<UiDrawer.Header>
					<div className="min-w-0">
						<UiDrawer.Title>{t.nav.menuTitle}</UiDrawer.Title>
						<UiDrawer.Description>{t.nav.menuDescription}</UiDrawer.Description>
					</div>
					<UiDrawer.Close className="inline-flex min-h-8 shrink-0 whitespace-nowrap items-center rounded border-2 border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:border-primary-border">
						{t.nav.menuClose}
					</UiDrawer.Close>
				</UiDrawer.Header>
				<nav
					aria-label={t.nav.ariaLabel}
					className="flex flex-1 flex-col gap-1 overflow-y-auto p-3"
				>
					{visibleNavTabs.map((tab) => {
						const isCurrent = activeTab === tab
						return (
							<UiDrawer.Close
								key={tab}
								onClick={() => onSelectTab(tab)}
								className={`flex min-h-10 w-full items-center justify-between rounded border-2 px-3 py-2 text-left text-sm font-medium transition-colors ${
									isCurrent
										? "border-primary-border bg-primary text-primary-foreground"
										: "border-transparent text-foreground hover:border-border hover:bg-muted/60"
								}`}
							>
								<span>{t.nav[tab]}</span>
							</UiDrawer.Close>
						)
					})}
				</nav>
			</UiDrawer.Content>
		</UiDrawer.Root>
	)
}

const ShellAppHeader = memo(function ShellAppHeader({
	activeTab,
	locale,
	visibleNavTabs,
	studentVisiblePacks,
	activeConceptId,
	isGuestUser,
	displayName,
	avatarUrl,
	headerGamification,
	onSelectTab,
	onOpenConceptLesson
}: {
	readonly activeTab: AhademyNavTab
	readonly locale: AhademyLocale
	readonly visibleNavTabs: ReadonlyArray<PrimaryNavTab>
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly activeConceptId: string
	readonly isGuestUser: boolean
	readonly displayName: string
	readonly avatarUrl?: string | undefined
	readonly headerGamification: ReturnType<typeof computeStudentGamificationState> | null
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onOpenConceptLesson: (conceptId: string) => void
}) {
	const { t } = useI18n()

	return (
		<header
			data-slot="app-header"
			className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md"
		>
			<div
				data-slot="app-container"
				className={`${SHELL_CONTAINER_CLASS} flex h-14 min-w-0 items-center justify-between gap-2 sm:gap-3`}
			>
				<div className="flex shrink-0 items-center gap-2">
					<ShellMobileNavDrawer
						activeTab={activeTab}
						visibleNavTabs={visibleNavTabs}
						onSelectTab={onSelectTab}
					/>

					<button
						type="button"
						onClick={() => onSelectTab("learn")}
						className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-foreground transition-opacity duration-150 ease-out hover:opacity-80"
					>
						<AhademyBrandMark size="md" />
						<span>{t.brand.name}</span>
					</button>
				</div>

				<div className="flex min-w-0 shrink-0 items-center gap-2">
					<div className="hidden lg:flex">
						<NavigationMenu aria-label={t.nav.ariaLabel}>
							<NavigationMenuList className="flex-nowrap">
								{visibleNavTabs.map((tab) => {
									const isCurrent = activeTab === tab
									if (tab === "learn") {
										return (
											<ShellLearnNavDropdown
												key={tab}
												locale={locale}
												isCurrent={isCurrent}
												activeConceptId={activeConceptId}
												studentVisiblePacks={studentVisiblePacks}
												onSelectTab={onSelectTab}
												onOpenConceptLesson={onOpenConceptLesson}
											/>
										)
									}
									return (
										<NavigationMenuItem key={tab}>
											<NavigationMenuLink
												href={TAB_HREFS[tab]}
												active={isCurrent}
												className={navigationMenuTriggerStyle()}
												onClick={(event) => {
													event.preventDefault()
													onSelectTab(tab)
												}}
											>
												{t.nav[tab]}
											</NavigationMenuLink>
										</NavigationMenuItem>
									)
								})}
							</NavigationMenuList>
						</NavigationMenu>
					</div>

					{isGuestUser ? (
						<Button
							type="button"
							size="xs"
							data-slot="header-login-button"
							onClick={() => onSelectTab("login")}
						>
							{locale === "en" ? "Sign In" : "Đăng nhập"}
						</Button>
					) : null}

					<button
						type="button"
						data-slot="user-avatar-trigger"
						aria-label={
							isGuestUser
								? locale === "en"
									? "Account & Settings (Guest)"
									: "Tài khoản & Cài đặt (Khách)"
								: displayName
						}
						title={
							isGuestUser
								? locale === "en"
									? "Account & Settings (Guest)"
									: "Tài khoản & Cài đặt (Khách)"
								: displayName
						}
						onClick={() => onSelectTab("settings")}
						className={`flex shrink-0 items-center rounded-full p-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeTab === "settings" ? "ring-2 ring-ring" : ""}`}
					>
						{isGuestUser || headerGamification === null ? (
							<Avatar className="size-8">
								<Avatar.Fallback
									data-slot="guest-avatar-fallback"
									className="text-xs font-bold text-foreground"
								>
									<User className="size-4 text-muted-foreground" aria-hidden="true" />
								</Avatar.Fallback>
							</Avatar>
						) : (
							<DressedAvatar
								displayName={displayName}
								avatarUrl={avatarUrl}
								frameId={headerGamification.activeFrameId}
								accessoryId={headerGamification.activeAccessoryId}
								pinnedBadgeId={headerGamification.activePinnedBadgeId}
								size="sm"
							/>
						)}
					</button>
				</div>
			</div>
		</header>
	)
})

function ShellLearnHomeView({
	locale,
	registry,
	studentVisiblePacks,
	searchCriteria,
	searchResult,
	activeProfile,
	isGuestUser,
	isUsingPreferences,
	isAdminActor,
	personalizedHomeFeed,
	initialAdvancedSearchOpen,
	onSetHomeSearchState,
	onSetSelectedConceptId,
	onOpenConceptLesson,
	onNavigateArticle,
	onSetStandaloneArticleId,
	onSetActiveTabState,
	onSelectTab,
	onOpenStudioFlashcards,
	onOpenAdminSection
}: {
	readonly locale: AhademyLocale
	readonly registry: AtomRegistry.AtomRegistry
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly searchCriteria: HomeSearchProfileSyncState["criteria"]
	readonly searchResult: ReturnType<typeof filterAndRankConceptPacks>
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly isGuestUser: boolean
	readonly isUsingPreferences: boolean
	readonly isAdminActor: boolean
	readonly personalizedHomeFeed: ReturnType<typeof buildPersonalizedHomeFeed>
	readonly initialAdvancedSearchOpen: boolean
	readonly onSetHomeSearchState: React.Dispatch<React.SetStateAction<HomeSearchProfileSyncState>>
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onNavigateArticle?: ((articleId: string | undefined) => void) | undefined
	readonly onSetStandaloneArticleId: (articleId: string | undefined) => void
	readonly onSetActiveTabState: (tab: AhademyNavTab) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onOpenStudioFlashcards: (targetConceptId?: string) => void
	readonly onOpenAdminSection: (section: AdminWorkspaceSection) => void
}) {
	const activeFilterCount = countActiveConceptSearchFilters(searchCriteria)
	const hasExplicitSearch =
		searchCriteria.query.trim().length > 0 || (!isUsingPreferences && activeFilterCount > 0)

	return (
		<div>
			<LearnHeroAndSearch
				locale={locale}
				containerClassName={SHELL_CONTAINER_CLASS}
				allPacks={studentVisiblePacks}
				criteria={searchCriteria}
				activeFilterCount={activeFilterCount}
				profile={activeProfile}
				isUsingPreferences={isUsingPreferences}
				countdown={personalizedHomeFeed.countdown}
				initialAdvancedSearchOpen={initialAdvancedSearchOpen}
				onUpdateCriteria={(nextCriteria, fromPreferences = false) => {
					onSetHomeSearchState((prev) => ({
						...prev,
						criteria: nextCriteria,
						isUsingPreferences: fromPreferences
					}))
					onSetSelectedConceptId(undefined)
				}}
				onSaveDefaultPreferences={(patch) => {
					if (!isGuestUser) {
						void saveLearningPreferencesOptimistically(registry, patch)
						const latestProgress = AsyncResult.getOrElse(
							registry.get(studentProgressAtom),
							() => EMPTY_PROGRESS_VIEW_DATA
						)
						onSetHomeSearchState((prev) => ({
							...prev,
							isUsingPreferences: true,
							syncedProfile: latestProgress.profile ?? prev.syncedProfile
						}))
						return
					}
					const nextLoop = saveLearningPreferencesInAtoms(registry, patch)
					onSetHomeSearchState((prev) => ({
						...prev,
						isUsingPreferences: true,
						syncedProfile: nextLoop.profile ?? prev.syncedProfile
					}))
				}}
				onSaveCustomExam={(customExam) => {
					updateUserCustomExamCountdownInAtoms(registry, customExam)
				}}
			/>

			<div data-slot="app-container" className={`${SHELL_CONTAINER_CLASS} py-10 sm:py-12`}>
				<HomePersonalizedFeed
					locale={locale}
					feed={personalizedHomeFeed}
					profile={activeProfile}
					criteria={searchCriteria}
					filteredPacks={searchResult.packs}
					matchTier={searchResult.matchTier}
					hasExplicitSearch={hasExplicitSearch}
					hasActiveFilters={activeFilterCount > 0}
					isUsingPreferences={isUsingPreferences}
					isAdminActor={isAdminActor}
					onResetSearch={() => {
						onSetHomeSearchState((prev) => ({
							...prev,
							criteria: DEFAULT_CONCEPT_SEARCH_CRITERIA,
							isUsingPreferences: false
						}))
					}}
					onApplyProfilePreferences={() => {
						const profileCriteria = deriveConceptSearchCriteriaFromProfile(activeProfile)
						onSetHomeSearchState((prev) => ({
							...prev,
							criteria: profileCriteria,
							isUsingPreferences: true
						}))
					}}
					onOpenConcept={(conceptId) => {
						onOpenConceptLesson(conceptId)
					}}
					onOpenApplicationArticle={(conceptId) => {
						if (onNavigateArticle !== undefined) {
							onNavigateArticle(conceptId)
						} else {
							onSetStandaloneArticleId(conceptId)
							onSetActiveTabState("applications")
						}
					}}
					onOpenApplications={() => onSelectTab("applications")}
					onOpenProgress={() => onSelectTab("progress")}
					onOpenFlashcards={(targetConceptId) => {
						onOpenStudioFlashcards(targetConceptId)
					}}
					onOpenSchedule={() => onSelectTab("schedule")}
					onOpenCommunity={() => onSelectTab("community")}
					onOpenSettingsPreferences={() => onSelectTab("settings")}
					onOpenAdminLessonBuilder={() => onOpenAdminSection("lessons")}
				/>
			</div>
		</div>
	)
}

function ShellLearnLessonView({
	ConceptReader,
	registry,
	locale,
	activeConcept,
	publishedExam,
	publishedExamList,
	isAdminActor,
	onSetSelectedConceptId,
	onSelectTab,
	onOpenExamSimulator,
	onOpenAdminSection,
	onAskAiAboutExercise
}: {
	readonly ConceptReader: AhademyShellViews["ConceptReader"]
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly activeConcept: ConceptPack
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExamList: ReadonlyArray<Parameters<typeof selectActiveExamInAtoms>[1]>
	readonly isAdminActor: boolean
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onOpenExamSimulator: (examId?: string | null) => void
	readonly onOpenAdminSection: (section: AdminWorkspaceSection) => void
	readonly onAskAiAboutExercise: (request: QuestionAiCoachingRequest) => void
}) {
	const { t } = useI18n()
	return (
		<div id="ahademy-lesson-reader" className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
				<button
					type="button"
					data-slot="lesson-back-to-home-btn"
					onClick={() => {
						onSetSelectedConceptId(undefined)
						onSelectTab("learn")
					}}
					className="text-xs font-semibold text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{t.homeFeed.lessonBackToHome}
				</button>
				{isAdminActor ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						data-slot="open-admin-lesson-builder-btn"
						onClick={() => onOpenAdminSection("lessons")}
					>
						{t.learnHero.adminTopicsButton}
					</Button>
				) : null}
			</div>

			<RouteSuspenseBoundary
				resetKey={`${activeConcept.conceptId}:${locale}:v${activeConcept.version}`}
			>
				<ConceptReader
					resetKey={`${activeConcept.conceptId}:${locale}:v${activeConcept.version}`}
					pack={activeConcept}
					relatedExams={buildRelatedExamsForConcept(publishedExam, publishedExamList)}
					onOpenApplications={() => onSelectTab("applications")}
					onOpenExamForQuestion={(chosenExam) => {
						selectActiveExamInAtoms(registry, chosenExam)
						onOpenExamSimulator(chosenExam.examId)
					}}
					onOpenCommunityForConcept={() => {
						onSelectTab("community")
					}}
					onAskAiAboutExercise={onAskAiAboutExercise}
					onContributeLessonMethod={(contribution) =>
						createCommunityThreadInAtoms(registry, {
							category: "concept_question",
							conceptId: ConceptId.makeUnsafe(contribution.conceptId),
							title: `[Đóng góp Bài học • ${contribution.conceptId}] ${contribution.problemTypeTitle} — ${contribution.methodLabel}`,
							bodyMarkdown: `**Khi nào nên dùng:** ${contribution.whenToUse}\n\n${contribution.solutionStepsMarkdown}`
						})
					}
				/>
			</RouteSuspenseBoundary>
		</div>
	)
}

type ShellStudentProgressData =
	ReturnType<typeof useStudentProgressResult> extends AsyncResult.AsyncResult<infer A, infer _E>
		? A
		: never

function ShellApplicationsTabView({
	RealWorldApplicationsView,
	registry,
	locale,
	studentVisiblePacks,
	isAdminActor,
	initialSelectedConceptId,
	standaloneArticleId,
	onNavigateArticle,
	onSetStandaloneArticleId,
	onOpenConceptLesson,
	onSelectTab
}: {
	readonly RealWorldApplicationsView: AhademyShellViews["RealWorldApplicationsView"]
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly isAdminActor: boolean
	readonly initialSelectedConceptId: string | undefined
	readonly standaloneArticleId: string | undefined
	readonly onNavigateArticle?: ((articleId: string | undefined) => void) | undefined
	readonly onSetStandaloneArticleId: (articleId: string | undefined) => void
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
}) {
	return (
		<RouteSuspenseBoundary resetKey="applications">
			<RealWorldApplicationsView
				packs={studentVisiblePacks}
				locale={locale}
				isAdmin={isAdminActor}
				initialSelectedConceptId={
					onNavigateArticle !== undefined ? initialSelectedConceptId : standaloneArticleId
				}
				onNavigateArticle={
					onNavigateArticle ?? ((nextArticleId) => onSetStandaloneArticleId(nextArticleId))
				}
				onSaveConceptPack={(nextPack) => {
					upsertConceptPackInAtoms(registry, nextPack)
				}}
				onOpenConceptLesson={(conceptIndex, conceptId) => {
					if (conceptId !== undefined) {
						onOpenConceptLesson(conceptId)
						return
					}
					const chosen = studentVisiblePacks[conceptIndex]
					if (chosen !== undefined) {
						onOpenConceptLesson(chosen.conceptId)
					} else {
						onSelectTab("learn")
					}
				}}
			/>
		</RouteSuspenseBoundary>
	)
}

function ShellExamTabView({
	ExamSimulator,
	ExamContributeWorkspace,
	examView,
	registry,
	publishedExam,
	publishedExamList,
	activeSimulatorExam,
	attemptSummaries,
	isExamCatalogLoading,
	publishedExamResult,
	isGuestUser,
	isAdminActor,
	onSelectTab,
	onSelectSimulatorExamId,
	onNavigateInternalPath,
	onSetActiveAiRequest,
	onSetByokDrawerMode
}: {
	readonly ExamSimulator: AhademyShellViews["ExamSimulator"]
	readonly ExamContributeWorkspace: AhademyShellViews["ExamContributeWorkspace"]
	readonly examView: "simulator" | "contribute"
	readonly registry: AtomRegistry.AtomRegistry
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExamList: ReadonlyArray<Parameters<typeof selectActiveExamInAtoms>[1]>
	readonly activeSimulatorExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly attemptSummaries: ComponentProps<typeof ExamSimulatorComponent>["attemptSummaries"]
	readonly isExamCatalogLoading: boolean
	readonly publishedExamResult: ReturnType<typeof usePublishedExamResult>
	readonly isGuestUser: boolean
	readonly isAdminActor: boolean
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onSelectSimulatorExamId: (examId: string | null) => void
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onSetActiveAiRequest: (req: QuestionAiCoachingRequest | null) => void
	readonly onSetByokDrawerMode: (mode: "closed" | "chat" | "settings") => void
}) {
	if (examView === "contribute") {
		return (
			<RouteSuspenseBoundary resetKey="exam-contribute">
				<ExamContributeWorkspace
					exam={activeSimulatorExam ?? publishedExam}
					starterExams={publishedExamList}
					isLoading={isAsyncResultLoading(publishedExamResult) || isExamCatalogLoading}
					isGuest={isGuestUser}
					onSelectStarterExam={(chosenExam) => {
						selectActiveExamInAtoms(registry, chosenExam)
						onSelectSimulatorExamId(chosenExam.examId)
					}}
					onBackToExam={() => {
						if (onNavigateInternalPath !== undefined) {
							onNavigateInternalPath("/exam")
							return
						}
						onSelectTab("exam")
					}}
					onOpenAdmin={isAdminActor ? () => onSelectTab("admin") : undefined}
					onRequireLogin={() => {
						if (onNavigateInternalPath !== undefined) {
							onNavigateInternalPath("/login?redirect=%2Fexam%2Fcontribute")
							return
						}
						onSelectTab("login")
					}}
				/>
			</RouteSuspenseBoundary>
		)
	}

	return (
		<RouteSuspenseBoundary resetKey="exam-simulator">
			<ExamSimulator
				exam={activeSimulatorExam}
				starterExams={publishedExamList}
				attemptSummaries={attemptSummaries}
				isLoading={isAsyncResultLoading(publishedExamResult) || isExamCatalogLoading}
				isGuest={isGuestUser}
				onSelectStarterExam={(chosenExam) => {
					selectActiveExamInAtoms(registry, chosenExam)
					onSelectSimulatorExamId(chosenExam.examId)
				}}
				onBackToLibrary={() => onSelectSimulatorExamId(null)}
				onOpenAdmin={isAdminActor ? () => onSelectTab("admin") : undefined}
				onOpenContribute={
					onNavigateInternalPath !== undefined
						? () => {
								onNavigateInternalPath("/exam/contribute")
							}
						: undefined
				}
				onRequireLogin={() => {
					if (onNavigateInternalPath !== undefined) {
						onNavigateInternalPath("/login?redirect=%2Fexam")
						return
					}
					onSelectTab("login")
				}}
				onAskAiAboutQuestion={(request) => {
					onSetActiveAiRequest(request)
					onSetByokDrawerMode("chat")
				}}
			/>
		</RouteSuspenseBoundary>
	)
}

function ShellProgressTabView({
	StudentProgressDashboard,
	registry,
	studentProgress,
	studentProgressResult,
	studentVisiblePacks,
	effectiveAvatarUrl,
	onOpenConceptLesson,
	onOpenStudioFlashcards,
	onSetSelectedConceptId,
	onSelectTab
}: {
	readonly StudentProgressDashboard: AhademyShellViews["StudentProgressDashboard"]
	readonly registry: AtomRegistry.AtomRegistry
	readonly studentProgress: ShellStudentProgressData
	readonly studentProgressResult: ReturnType<typeof useStudentProgressResult>
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly effectiveAvatarUrl?: string | undefined
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onOpenStudioFlashcards: (targetConceptId?: string) => void
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
}) {
	return (
		<RouteSuspenseBoundary resetKey={String(studentProgress.summary.userId)}>
			<StudentProgressDashboard
				key={studentProgress.summary.userId}
				summary={studentProgress.summary}
				mastery={studentProgress.mastery}
				leaderboard={studentProgress.leaderboard}
				mistakeQueue={studentProgress.mistakeQueue}
				spacedReviews={studentProgress.spacedReviews}
				conceptCatalog={studentVisiblePacks}
				profile={studentProgress.profile}
				avatarUrl={effectiveAvatarUrl}
				xpCounters={studentProgress.xpCounters}
				isLoading={isAsyncResultLoading(studentProgressResult)}
				onOpenConceptRepair={(conceptId) => {
					onOpenConceptLesson(conceptId)
				}}
				onOpenSpacedReviewStudio={(conceptId) => {
					onOpenStudioFlashcards(conceptId)
				}}
				onMarkMistakeRepaired={(mistakeId) => {
					markMistakeRepairedInAtoms(registry, mistakeId)
				}}
				onReopenMistake={(mistakeId) => {
					reopenMistakeInAtoms(registry, mistakeId)
				}}
				onUpdateAvatarDressing={(patch) => {
					updateAvatarDressingInAtoms(registry, patch)
				}}
				onExploreLessons={() => {
					onSetSelectedConceptId(undefined)
					onSelectTab("learn")
				}}
				onOpenExam={() => onSelectTab("exam")}
			/>
		</RouteSuspenseBoundary>
	)
}

function ShellCommunityTabView({
	CommunityForum,
	registry,
	locale,
	studentProgress,
	communityState,
	communityStateResult,
	visibleCommunityThreads,
	visibleCommunityAnalogies,
	isGuestUser,
	onNavigateInternalPath,
	onSelectTab
}: {
	readonly CommunityForum: AhademyShellViews["CommunityForum"]
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly studentProgress: ShellStudentProgressData
	readonly communityState: typeof EMPTY_COMMUNITY_VIEW_DATA
	readonly communityStateResult: ReturnType<typeof useCommunityStateResult>
	readonly visibleCommunityThreads: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityThreads"]
	readonly visibleCommunityAnalogies: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityAnalogies"]
	readonly isGuestUser: boolean
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onSelectTab: (tab: AhademyNavTab) => void
}) {
	return (
		<RouteSuspenseBoundary resetKey="community">
			<CommunityForum
				threads={visibleCommunityThreads}
				communityAnalogies={visibleCommunityAnalogies}
				topExplainers={communityState.topExplainers}
				currentUserProfile={studentProgress.profile}
				currentUserLevel={computeCommunityUserLevel(studentProgress, locale)}
				endorsedReplyIds={communityState.endorsedReplyIds}
				isLoading={isAsyncResultLoading(communityStateResult)}
				isGuest={isGuestUser}
				onRequireLogin={() => {
					if (onNavigateInternalPath !== undefined) {
						onNavigateInternalPath("/login?redirect=%2Fcommunity")
						return
					}
					onSelectTab("login")
				}}
				onCreateThread={(input) => createCommunityThreadInAtoms(registry, input)}
				onReplyToThread={(input) => replyToCommunityThreadInAtoms(registry, input)}
				onCastHelpfulVote={(targetType, targetId) =>
					castCommunityHelpfulVoteInAtoms(registry, targetType, targetId)
				}
				onEndorseReplyAsTeacher={(replyId) =>
					endorseCommunityReplyAsTeacherInAtoms(registry, replyId)
				}
			/>
		</RouteSuspenseBoundary>
	)
}

function ShellSettingsTabView({
	UserSettingsScreen,
	registry,
	locale,
	theme,
	activeProfile,
	effectiveAvatarUrl,
	studentProgress,
	studentVisiblePacks,
	isGuestUser,
	onSelectTab,
	onOpenOnboarding,
	onSetLocale,
	onSetTheme,
	onSetActiveAiRequest,
	onSetByokDrawerMode
}: {
	readonly UserSettingsScreen: AhademyShellViews["UserSettingsScreen"]
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly effectiveAvatarUrl?: string | undefined
	readonly studentProgress: ShellStudentProgressData
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly isGuestUser: boolean
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onOpenOnboarding: () => void
	readonly onSetLocale: (next: AhademyLocale) => void
	readonly onSetTheme: (next: AhademyTheme) => void
	readonly onSetActiveAiRequest: (req: QuestionAiCoachingRequest | null) => void
	readonly onSetByokDrawerMode: (mode: "closed" | "chat" | "settings") => void
}) {
	return (
		<RouteSuspenseBoundary resetKey={String(activeProfile.userId)}>
			<UserSettingsScreen
				key={activeProfile.userId}
				locale={locale}
				theme={theme}
				profile={activeProfile}
				avatarUrl={effectiveAvatarUrl}
				xpCounters={studentProgress.xpCounters}
				availableCatalogPacks={studentVisiblePacks}
				onSaveAcademicProfile={(patch) => {
					if (!isGuestUser) {
						return saveAcademicProfileOptimistically(registry, patch)
					}
					updateUserAcademicProfileInAtoms(registry, patch)
					return undefined
				}}
				onSaveLearningPreferences={(patch) => {
					if (!isGuestUser) {
						return saveLearningPreferencesOptimistically(registry, patch)
					}
					saveLearningPreferencesInAtoms(registry, patch)
					return undefined
				}}
				onUploadAvatar={
					!isGuestUser
						? (prepared) => {
								const latestProgress = AsyncResult.getOrElse(
									registry.get(studentProgressAtom),
									() => EMPTY_PROGRESS_VIEW_DATA
								)
								if (
									String(latestProgress.profile?.userId ?? "") !==
									String(activeProfile.userId)
								) {
									revokeObjectUrlSafe(prepared.previewObjectUrl)
									return Promise.resolve({
										ok: false,
										error: new AuthApiError({
											status: 401,
											code: "SESSION_CHANGED",
											message: "Session changed before avatar upload started."
										})
									})
								}
								return uploadUserAvatarOptimistically(registry, prepared)
							}
						: undefined
				}
				onRemoveAvatar={!isGuestUser ? () => removeUserAvatarOptimistically(registry) : undefined}
				onSaveBirthDate={(birthDate) => updateUserBirthDateInAtoms(registry, birthDate)}
				onSubmitTeacherVerification={(input) => requestTeacherVerificationInAtoms(registry, input)}
				onOpenLogin={() => onSelectTab("login")}
				onOpenOnboarding={onOpenOnboarding}
				onSignOut={() => {
					void signOutSessionWithServer(registry)
				}}
				onSelectLocale={onSetLocale}
				onSelectTheme={onSetTheme}
				onOpenByokDrawer={() => {
					onSetActiveAiRequest(null)
					onSetByokDrawerMode("settings")
				}}
			/>
		</RouteSuspenseBoundary>
	)
}

function ShellMainTabContent({
	views,
	registry,
	activeTab,
	examView,
	locale,
	theme,
	isHomeFeedView,
	activeConcept,
	studentVisiblePacks,
	activeProfile,
	effectiveAvatarUrl,
	isGuestUser,
	isAdminActor,
	publishedExam,
	publishedExamList,
	activeSimulatorExam,
	isExamCatalogLoading,
	publishedExamResult,
	studentProgress,
	studentProgressResult,
	communityState,
	communityStateResult,
	visibleCommunityThreads,
	visibleCommunityAnalogies,
	initialSelectedConceptId,
	standaloneArticleId,
	onNavigateArticle,
	onSetStandaloneArticleId,
	onOpenConceptLesson,
	onOpenStudioFlashcards,
	onSelectTab,
	onSelectSimulatorExamId,
	onOpenExamSimulator,
	onOpenOnboarding,
	onNavigateInternalPath,
	onSetSelectedConceptId,
	onOpenAdminSection,
	onSetLocale,
	onSetTheme,
	onSetActiveAiRequest,
	onSetByokDrawerMode
}: {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly activeTab: AhademyNavTab
	readonly examView: "simulator" | "contribute"
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly isHomeFeedView: boolean
	readonly activeConcept: ConceptPack
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly effectiveAvatarUrl?: string | undefined
	readonly isGuestUser: boolean
	readonly isAdminActor: boolean
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExamList: ReadonlyArray<Parameters<typeof selectActiveExamInAtoms>[1]>
	readonly activeSimulatorExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly isExamCatalogLoading: boolean
	readonly publishedExamResult: ReturnType<typeof usePublishedExamResult>
	readonly studentProgress: ShellStudentProgressData
	readonly studentProgressResult: ReturnType<typeof useStudentProgressResult>
	readonly communityState: typeof EMPTY_COMMUNITY_VIEW_DATA
	readonly communityStateResult: ReturnType<typeof useCommunityStateResult>
	readonly visibleCommunityThreads: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityThreads"]
	readonly visibleCommunityAnalogies: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityAnalogies"]
	readonly initialSelectedConceptId: string | undefined
	readonly standaloneArticleId: string | undefined
	readonly onNavigateArticle?: ((articleId: string | undefined) => void) | undefined
	readonly onSetStandaloneArticleId: (articleId: string | undefined) => void
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onOpenStudioFlashcards: (targetConceptId?: string) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onSelectSimulatorExamId: (examId: string | null) => void
	readonly onOpenExamSimulator: (examId?: string | null) => void
	readonly onOpenOnboarding: () => void
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onOpenAdminSection: (section: AdminWorkspaceSection) => void
	readonly onSetLocale: (next: AhademyLocale) => void
	readonly onSetTheme: (next: AhademyTheme) => void
	readonly onSetActiveAiRequest: (req: QuestionAiCoachingRequest | null) => void
	readonly onSetByokDrawerMode: (mode: "closed" | "chat" | "settings") => void
}) {
	if (activeTab === "learn" && !isHomeFeedView) {
		return (
			<ShellLearnLessonView
				ConceptReader={views.ConceptReader}
				registry={registry}
				locale={locale}
				activeConcept={activeConcept}
				publishedExam={publishedExam}
				publishedExamList={publishedExamList}
				isAdminActor={isAdminActor}
				onSetSelectedConceptId={onSetSelectedConceptId}
				onSelectTab={onSelectTab}
				onOpenExamSimulator={onOpenExamSimulator}
				onOpenAdminSection={onOpenAdminSection}
				onAskAiAboutExercise={(request) => {
					onSetActiveAiRequest(request)
					onSetByokDrawerMode("chat")
				}}
			/>
		)
	}

	switch (activeTab) {
		case "applications":
			return (
				<ShellApplicationsTabView
					RealWorldApplicationsView={views.RealWorldApplicationsView}
					registry={registry}
					locale={locale}
					studentVisiblePacks={studentVisiblePacks}
					isAdminActor={isAdminActor}
					initialSelectedConceptId={initialSelectedConceptId}
					standaloneArticleId={standaloneArticleId}
					onNavigateArticle={onNavigateArticle}
					onSetStandaloneArticleId={onSetStandaloneArticleId}
					onOpenConceptLesson={onOpenConceptLesson}
					onSelectTab={onSelectTab}
				/>
			)
		case "exam":
			return (
				<ShellExamTabView
					ExamSimulator={views.ExamSimulator}
					ExamContributeWorkspace={views.ExamContributeWorkspace}
					examView={examView}
					registry={registry}
					publishedExam={publishedExam}
					publishedExamList={publishedExamList}
					activeSimulatorExam={activeSimulatorExam}
					attemptSummaries={studentProgress.examAttemptSummaries ?? []}
					isExamCatalogLoading={isExamCatalogLoading}
					publishedExamResult={publishedExamResult}
					isGuestUser={isGuestUser}
					isAdminActor={isAdminActor}
					onSelectTab={onSelectTab}
					onSelectSimulatorExamId={onSelectSimulatorExamId}
					onNavigateInternalPath={onNavigateInternalPath}
					onSetActiveAiRequest={onSetActiveAiRequest}
					onSetByokDrawerMode={onSetByokDrawerMode}
				/>
			)
		case "progress":
			return (
				<ShellProgressTabView
					StudentProgressDashboard={views.StudentProgressDashboard}
					registry={registry}
					studentProgress={studentProgress}
					studentProgressResult={studentProgressResult}
					studentVisiblePacks={studentVisiblePacks}
					effectiveAvatarUrl={effectiveAvatarUrl}
					onOpenConceptLesson={onOpenConceptLesson}
					onOpenStudioFlashcards={onOpenStudioFlashcards}
					onSetSelectedConceptId={onSetSelectedConceptId}
					onSelectTab={onSelectTab}
				/>
			)
		case "community":
			return (
				<ShellCommunityTabView
					CommunityForum={views.CommunityForum}
					registry={registry}
					locale={locale}
					studentProgress={studentProgress}
					communityState={communityState}
					communityStateResult={communityStateResult}
					visibleCommunityThreads={visibleCommunityThreads}
					visibleCommunityAnalogies={visibleCommunityAnalogies}
					isGuestUser={isGuestUser}
					onNavigateInternalPath={onNavigateInternalPath}
					onSelectTab={onSelectTab}
				/>
			)
		case "settings":
			return (
				<ShellSettingsTabView
					UserSettingsScreen={views.UserSettingsScreen}
					registry={registry}
					locale={locale}
					theme={theme}
					activeProfile={activeProfile}
					effectiveAvatarUrl={effectiveAvatarUrl}
					studentProgress={studentProgress}
					studentVisiblePacks={studentVisiblePacks}
					isGuestUser={isGuestUser}
					onSelectTab={onSelectTab}
					onOpenOnboarding={onOpenOnboarding}
					onSetLocale={onSetLocale}
					onSetTheme={onSetTheme}
					onSetActiveAiRequest={onSetActiveAiRequest}
					onSetByokDrawerMode={onSetByokDrawerMode}
				/>
			)
		default:
			return null
	}
}

function ShellOnboardingModal({
	OnboardingStepperDialog,
	registry,
	locale,
	activeProfile,
	isGuestUser,
	activeTab,
	isManualOnboardingOpen,
	loginRedirectTarget,
	onCloseManualOnboarding,
	onSelectTab,
	onNavigateInternalPath
}: {
	readonly OnboardingStepperDialog: AhademyShellViews["OnboardingStepperDialog"]
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly isGuestUser: boolean
	readonly activeTab: AhademyNavTab
	readonly isManualOnboardingOpen: boolean
	readonly loginRedirectTarget: InternalRedirectPath | undefined
	readonly onCloseManualOnboarding: () => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
}) {
	return (
		<RouteSuspenseBoundary resetKey="onboarding" fallback={null} errorFallback={null}>
			<OnboardingStepperDialog
				open
				locale={locale}
				profile={activeProfile}
				onCompleteStudentOnboarding={(input) => {
					completeUserOnboardingInAtoms(registry, {
						role: "student",
						...input
					})
					void syncOnboardingProfileToAuthServer({
						name: input.displayName,
						gradeOrTrack: input.gradeOrTrack,
						schoolName: input.schoolName,
						targetSchoolName: input.targetSchoolName,
						focusSubjectsJson: input.focusSubjects,
						onboardingCompleted: true
					})
					onCloseManualOnboarding()
					if (!isManualOnboardingOpen) {
						navigateAfterPostAuthRedirect(loginRedirectTarget, onSelectTab, onNavigateInternalPath)
					}
				}}
				onCompleteTeacherOnboarding={(input) => {
					completeUserOnboardingInAtoms(registry, {
						role: "teacher",
						...input
					})
					void syncOnboardingProfileToAuthServer({
						name: input.displayName,
						schoolName: input.schoolName,
						focusSubjectsJson: input.focusSubjects,
						onboardingCompleted: true
					})
					onCloseManualOnboarding()
					if (!isManualOnboardingOpen) {
						navigateAfterPostAuthRedirect(loginRedirectTarget, onSelectTab, onNavigateInternalPath)
					}
				}}
				onSkipOnboarding={() => {
					onCloseManualOnboarding()
					if (activeProfile.onboardingCompleted !== true) {
						dismissUserOnboardingInAtoms(registry)
						if (!isGuestUser) {
							void syncOnboardingProfileToAuthServer({
								onboardingCompleted: true
							})
						}
					}
					if (!isManualOnboardingOpen && activeTab === "onboarding") {
						navigateAfterPostAuthRedirect(loginRedirectTarget, onSelectTab, onNavigateInternalPath)
					}
				}}
			/>
		</RouteSuspenseBoundary>
	)
}

function useAhademyShellNavigation(input: {
	readonly registry: AtomRegistry.AtomRegistry
	readonly initialTab: AhademyNavTab
	readonly initialAdminSection: AdminWorkspaceSection
	readonly externalAdminRouteAtom?: Atom.Atom<AdminRouteTarget> | undefined
	readonly initialSelectedConceptId: string | undefined
	readonly initialTheme: AhademyTheme | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onNavigateConcept?: ((conceptId: string) => void) | undefined
	readonly onNavigateAdminSection?: ((section: AdminWorkspaceSection) => void) | undefined
	readonly onNavigateAdminLessonNew?: ((defaultSubject?: Subject) => void) | undefined
	readonly onNavigateAdminLessonEdit?: ((conceptId: string) => void) | undefined
	readonly onNavigateAdminLessonsCatalog?: (() => void) | undefined
	readonly onNavigateAdminExamsView?: ((view: "library" | "editor") => void) | undefined
}) {
	const {
		registry,
		initialTab,
		initialAdminSection,
		externalAdminRouteAtom,
		initialSelectedConceptId,
		initialTheme,
		onNavigateTab,
		onNavigateStudioTool,
		onNavigateConcept,
		onNavigateAdminSection,
		onNavigateAdminLessonNew,
		onNavigateAdminLessonEdit,
		onNavigateAdminLessonsCatalog,
		onNavigateAdminExamsView
	} = input
	const standaloneArticleIdAtom = useMemo(
		() => Atom.make<string | undefined>(initialSelectedConceptId),
		[initialSelectedConceptId]
	)
	const [standaloneArticleId, setStandaloneArticleId] = useAtom(standaloneArticleIdAtom)
	const setActiveStudioTool = useCallback(
		(nextTool: StudyStudioTab) => {
			registry.set(activeStudioToolOverrideAtom, nextTool)
		},
		[registry]
	)
	const [activeTabState, setActiveTabState] = useState<AhademyNavTab>(initialTab)
	const [prevInitialTab, setPrevInitialTab] = useState<AhademyNavTab>(initialTab)
	if (initialTab !== prevInitialTab) {
		setPrevInitialTab(initialTab)
		setActiveTabState(initialTab)
	}
	const activeTab = onNavigateTab !== undefined ? initialTab : activeTabState
	const resolvedInitialTheme: AhademyTheme = initialTheme ?? readStoredThemePreference() ?? "light"
	const [theme, setThemeState] = useState<AhademyTheme>(resolvedInitialTheme)
	const setTheme = useCallback((nextTheme: AhademyTheme) => {
		setThemeState(nextTheme)
		persistThemePreference(nextTheme)
	}, [])
	const [resolvedDark, setResolvedDark] = useState<boolean>(resolvedInitialTheme === "dark")
	const localAdminRouteAtom = useMemo(
		() => Atom.make<AdminRouteTarget>(adminRouteTargetFromLegacySection(initialAdminSection)),
		[initialAdminSection]
	)
	const adminRouteAtom = externalAdminRouteAtom ?? localAdminRouteAtom
	const [selectedConceptId, setSelectedConceptId] = useState<string | undefined>(
		initialSelectedConceptId
	)
	const [prevInitialSelectedConceptId, setPrevInitialSelectedConceptId] = useState<
		string | undefined
	>(initialSelectedConceptId)
	if (initialSelectedConceptId !== prevInitialSelectedConceptId) {
		setPrevInitialSelectedConceptId(initialSelectedConceptId)
		setSelectedConceptId(initialSelectedConceptId)
	}

	useEffect(() => {
		if (globalThis.document === undefined || globalThis.window === undefined) {
			return
		}
		const mediaQuery =
			globalThis.window.matchMedia !== undefined
				? globalThis.window.matchMedia("(prefers-color-scheme: dark)")
				: undefined
		const applyTheme = () => {
			const isDark = theme === "dark" || (theme === "system" && Boolean(mediaQuery?.matches))
			setResolvedDark(isDark)
			globalThis.document.documentElement.classList.toggle("dark", isDark)
		}
		applyTheme()
		if (theme === "system" && mediaQuery) {
			mediaQuery.addEventListener("change", applyTheme)
			return () => mediaQuery.removeEventListener("change", applyTheme)
		}
		return undefined
	}, [theme])

	const selectTab = useCallback(
		(tab: AhademyNavTab) => {
			if (tab === "exam") {
				registry.set(selectedSimulatorExamIdAtom, null)
			}
			if (onNavigateTab !== undefined) {
				onNavigateTab(tab)
				return
			}
			if (tab === "learn" || tab === "onboarding") {
				setSelectedConceptId(undefined)
			}
			if (tab === "applications") {
				setStandaloneArticleId(undefined)
			}
			setActiveTabState(tab)
		},
		[onNavigateTab, registry, setStandaloneArticleId]
	)

	const openExamSimulator = useCallback(
		(examId?: string | null) => {
			registry.set(selectedSimulatorExamIdAtom, examId ?? null)
			if (onNavigateTab !== undefined) {
				onNavigateTab("exam")
				return
			}
			setActiveTabState("exam")
		},
		[onNavigateTab, registry]
	)

	const openConceptLesson = useCallback(
		(conceptId: string) => {
			setSelectedConceptId(conceptId)
			if (onNavigateConcept !== undefined) {
				onNavigateConcept(conceptId)
				return
			}
			setActiveTabState("learn")
		},
		[onNavigateConcept]
	)

	const openStudioFlashcards = useCallback(
		(targetConceptId?: string) => {
			if (targetConceptId !== undefined) {
				setSelectedConceptId(targetConceptId)
			}
			setActiveStudioTool("flashcards")
			if (onNavigateStudioTool !== undefined) {
				onNavigateStudioTool("flashcards")
				return
			}
			setActiveTabState("studio")
		},
		[onNavigateStudioTool, setActiveStudioTool]
	)

	const selectAdminSection = useCallback(
		(section: AdminWorkspaceSection) => {
			if (onNavigateAdminSection !== undefined) {
				onNavigateAdminSection(section)
				return
			}
			registry.set(localAdminRouteAtom, adminRouteTargetFromLegacySection(section))
		},
		[localAdminRouteAtom, onNavigateAdminSection, registry]
	)

	const openAdminSection = useCallback(
		(section: AdminWorkspaceSection) => {
			if (onNavigateAdminSection !== undefined) {
				onNavigateAdminSection(section)
				return
			}
			registry.set(localAdminRouteAtom, adminRouteTargetFromLegacySection(section))
			selectTab("admin")
		},
		[localAdminRouteAtom, onNavigateAdminSection, registry, selectTab]
	)

	const openAdminLessonNew = useCallback(
		(defaultSubject?: Subject) => {
			if (onNavigateAdminLessonNew !== undefined) {
				onNavigateAdminLessonNew(defaultSubject)
				return
			}
			registry.set(
				localAdminRouteAtom,
				defaultSubject !== undefined
					? { section: "lessons", mode: "create", defaultSubject }
					: { section: "lessons", mode: "create" }
			)
		},
		[localAdminRouteAtom, onNavigateAdminLessonNew, registry]
	)

	const openAdminLessonEdit = useCallback(
		(conceptId: string) => {
			if (onNavigateAdminLessonEdit !== undefined) {
				onNavigateAdminLessonEdit(conceptId)
				return
			}
			registry.set(localAdminRouteAtom, {
				section: "lessons",
				mode: "edit",
				conceptId
			})
		},
		[localAdminRouteAtom, onNavigateAdminLessonEdit, registry]
	)

	const openAdminLessonsCatalog = useCallback(() => {
		if (onNavigateAdminLessonsCatalog !== undefined) {
			onNavigateAdminLessonsCatalog()
			return
		}
		registry.set(localAdminRouteAtom, { section: "lessons", mode: "catalog" })
	}, [localAdminRouteAtom, onNavigateAdminLessonsCatalog, registry])

	const openAdminExamsView = useCallback(
		(view: "library" | "editor") => {
			if (onNavigateAdminExamsView !== undefined) {
				onNavigateAdminExamsView(view)
				return
			}
			registry.set(localAdminRouteAtom, { section: "exams", view })
		},
		[localAdminRouteAtom, onNavigateAdminExamsView, registry]
	)

	return {
		activeTab,
		setActiveTabState,
		theme,
		setTheme,
		resolvedDark,
		adminRouteAtom,
		selectedConceptId,
		setSelectedConceptId,
		standaloneArticleId,
		setStandaloneArticleId,
		setActiveStudioTool,
		selectTab,
		openExamSimulator,
		openConceptLesson,
		openStudioFlashcards,
		selectAdminSection,
		openAdminSection,
		openAdminLessonNew,
		openAdminLessonEdit,
		openAdminLessonsCatalog,
		openAdminExamsView
	}
}

function useAhademyShellCatalogAndFeed(input: {
	readonly registry: AtomRegistry.AtomRegistry
	readonly locale: AhademyLocale
	readonly activeTab: AhademyNavTab
	readonly selectedConceptId: string | undefined
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly studentProgress: ShellStudentProgressData
	readonly visibleCommunityThreads: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityThreads"]
	readonly isGuestUser: boolean
	readonly isAdminActor: boolean
	readonly enSeedPacks: ReadonlyArray<ConceptPack> | undefined
	readonly onRequestEnSeedPacks?: (() => void) | undefined
	readonly initialSelectedStage: "all" | EducationStage
	readonly initialSelectedSubject: "all" | Subject
	readonly loginRedirectTarget: InternalRedirectPath | undefined
	readonly verifiedOnboardingAuth: boolean
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onFallbackLogin: () => void
}) {
	const conceptCatalogResult = useConceptCatalogResult()
	const hasExplicitInitialFilterProps =
		input.initialSelectedStage !== "all" || input.initialSelectedSubject !== "all"
	const [homeSearchState, setHomeSearchState] = useState<HomeSearchProfileSyncState>(() =>
		createInitialHomeSearchProfileSyncState(
			input.activeProfile,
			input.initialSelectedStage,
			input.initialSelectedSubject
		)
	)
	const reconciledHomeSearchState = reconcileHomeSearchCriteriaWithProfile(
		homeSearchState,
		input.activeProfile,
		hasExplicitInitialFilterProps
	)
	if (reconciledHomeSearchState !== homeSearchState) {
		setHomeSearchState(reconciledHomeSearchState)
	}
	const searchCriteria = reconciledHomeSearchState.criteria
	const isUsingPreferences = reconciledHomeSearchState.isUsingPreferences
	const primarySearchSubject = searchCriteria.subjects[0]
	const searchStage = searchCriteria.stage
	const searchGradeOrTrack = searchCriteria.gradeOrTrack
	const searchQuery = searchCriteria.query

	useEffect(() => {
		if (globalThis.window === undefined) {
			return
		}
		if (input.locale === "en" && input.enSeedPacks === undefined) {
			input.onRequestEnSeedPacks?.()
		}
		void hydrateAuthenticatedSessionOnceFromServer(input.registry)
		const catalogQuery = buildCatalogHydrationQuery({
			searchStage,
			searchGradeOrTrack,
			primarySearchSubject,
			searchQuery,
			isAdminActor: input.isAdminActor
		})
		void hydrateConceptCatalogFromRpc(input.registry, undefined, catalogQuery)
	}, [
		input.registry,
		input.locale,
		input.enSeedPacks,
		input.onRequestEnSeedPacks,
		searchStage,
		searchGradeOrTrack,
		primarySearchSubject,
		searchQuery,
		input.isAdminActor
	])

	useEffect(() => {
		if (globalThis.window === undefined) {
			return
		}
		if (input.activeTab !== "exam" && input.activeTab !== "admin") {
			return
		}
		void hydrateExamCatalogFromRpc(input.registry)
	}, [input.registry, input.activeTab])

	const viCatalogPacks = AsyncResult.getOrElse(conceptCatalogResult, () => HIGH_SCHOOL_SEED_PACKS)
	const seedPacks = resolveSeedPacksForLocale(input.locale, input.enSeedPacks, viCatalogPacks)
	const publishedSeedPacks = seedPacks.filter(
		(pack) => pack.status === undefined || pack.status === "published"
	)
	const studentVisiblePacks = input.isAdminActor ? seedPacks : publishedSeedPacks
	const searchResult = filterAndRankConceptPacks(publishedSeedPacks, searchCriteria)
	const activeConcept = resolveActiveConceptPack({
		selectedConceptId: input.selectedConceptId,
		filteredLearnPacks: searchResult.packs,
		studentVisiblePacks,
		seedPacks
	})

	const guestOnboardingRedirectAtom = useMemo(
		() =>
			Atom.make((get) => {
				if (
					input.activeTab !== "onboarding" ||
					!input.isGuestUser ||
					input.verifiedOnboardingAuth
				) {
					return
				}
				let disposed = false
				get.addFinalizer(() => {
					disposed = true
				})
				void hydrateAuthenticatedSessionOnceFromServer(input.registry).then(() => {
					if (disposed) {
						return
					}
					const latestProgress = AsyncResult.getOrElse(
						input.registry.get(studentProgressAtom),
						() => EMPTY_PROGRESS_VIEW_DATA
					)
					if (
						latestProgress.profile !== undefined &&
						!isGuestAcademicProfile(latestProgress.profile)
					) {
						return
					}
					const onboardingRedirect = buildOnboardingRedirectPath(input.loginRedirectTarget)
					const loginPath = `/login?redirect=${encodeURIComponent(onboardingRedirect)}`
					if (input.onNavigateInternalPath !== undefined) {
						input.onNavigateInternalPath(loginPath)
						return
					}
					input.onFallbackLogin()
				})
			}),
		[
			input.activeTab,
			input.isGuestUser,
			input.loginRedirectTarget,
			input.onFallbackLogin,
			input.onNavigateInternalPath,
			input.registry,
			input.verifiedOnboardingAuth
		]
	)
	useAtomMount(guestOnboardingRedirectAtom)

	const todayLocalIsoDate = getTodayLocalIsoDate()
	const personalizedHomeFeed = useMemo(
		() =>
			buildPersonalizedHomeFeed({
				packs: studentVisiblePacks,
				profile: input.activeProfile,
				progress: {
					summary: input.studentProgress.summary,
					mastery: input.studentProgress.mastery,
					leaderboard: input.studentProgress.leaderboard,
					mistakeQueue: input.studentProgress.mistakeQueue ?? [],
					spacedReviews: input.studentProgress.spacedReviews ?? [],
					profile: input.activeProfile,
					xpCounters: input.studentProgress.xpCounters
				},
				communityThreads: input.visibleCommunityThreads,
				todayIsoDate: todayLocalIsoDate,
				locale: input.locale
			}),
		[
			input.activeProfile,
			input.locale,
			studentVisiblePacks,
			input.studentProgress.leaderboard,
			input.studentProgress.mastery,
			input.studentProgress.mistakeQueue,
			input.studentProgress.spacedReviews,
			input.studentProgress.summary,
			input.studentProgress.xpCounters,
			todayLocalIsoDate,
			input.visibleCommunityThreads
		]
	)

	return {
		conceptCatalogResult,
		homeSearchState,
		setHomeSearchState,
		searchCriteria,
		isUsingPreferences,
		seedPacks,
		studentVisiblePacks,
		searchResult,
		activeConcept,
		personalizedHomeFeed
	}
}

interface ShellFullChromeLayoutProps {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly activeTab: AhademyNavTab
	readonly examView: "simulator" | "contribute"
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly resolvedDark: boolean
	readonly visibleNavTabs: ReadonlyArray<PrimaryNavTab>
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly activeConcept: ConceptPack
	readonly isGuestUser: boolean
	readonly isAdminActor: boolean
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly effectiveAvatarUrl?: string | undefined
	readonly headerGamification: ReturnType<typeof computeStudentGamificationState> | null
	readonly isHomeFeedView: boolean
	readonly adminDeniedReason: "unauthenticated" | "forbidden_role" | "banned" | undefined
	readonly onDismissAdminDenied?: (() => void) | undefined
	readonly searchCriteria: HomeSearchProfileSyncState["criteria"]
	readonly searchResult: ReturnType<typeof filterAndRankConceptPacks>
	readonly isUsingPreferences: boolean
	readonly personalizedHomeFeed: ReturnType<typeof buildPersonalizedHomeFeed>
	readonly initialAdvancedSearchOpen: boolean
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExamList: ReadonlyArray<Parameters<typeof selectActiveExamInAtoms>[1]>
	readonly activeSimulatorExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly isExamCatalogLoading: boolean
	readonly publishedExamResult: ReturnType<typeof usePublishedExamResult>
	readonly studentProgress: ShellStudentProgressData
	readonly studentProgressResult: ReturnType<typeof useStudentProgressResult>
	readonly communityState: typeof EMPTY_COMMUNITY_VIEW_DATA
	readonly communityStateResult: ReturnType<typeof useCommunityStateResult>
	readonly visibleCommunityThreads: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityThreads"]
	readonly visibleCommunityAnalogies: ReturnType<
		typeof filterCommunityStateForDisplay
	>["visibleCommunityAnalogies"]
	readonly initialSelectedConceptId: string | undefined
	readonly standaloneArticleId: string | undefined
	readonly isOnboardingDialogOpen: boolean
	readonly isManualOnboardingOpen: boolean
	readonly loginRedirectTarget: InternalRedirectPath | undefined
	readonly isByokDrawerOpen: boolean
	readonly byokDrawerMode: "closed" | "chat" | "settings"
	readonly activeAiRequest: QuestionAiCoachingRequest | null
	readonly activeStudioToolOverride: StudyStudioTab | null
	readonly initialStudioTool: StudyStudioTab
	readonly onSetHomeSearchState: React.Dispatch<React.SetStateAction<HomeSearchProfileSyncState>>
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onNavigateArticle?: ((articleId: string | undefined) => void) | undefined
	readonly onSetStandaloneArticleId: (articleId: string | undefined) => void
	readonly onSetActiveTabState: (tab: AhademyNavTab) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onSelectSimulatorExamId: (examId: string | null) => void
	readonly onOpenExamSimulator: (examId?: string | null) => void
	readonly onOpenOnboarding: () => void
	readonly onCloseManualOnboarding: () => void
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onOpenStudioFlashcards: (targetConceptId?: string) => void
	readonly onOpenAdminSection: (section: AdminWorkspaceSection) => void
	readonly onSetLocale: (next: AhademyLocale) => void
	readonly onSetTheme: (next: AhademyTheme) => void
	readonly onSetActiveAiRequest: (req: QuestionAiCoachingRequest | null) => void
	readonly onSetByokDrawerMode: (mode: "closed" | "chat" | "settings") => void
	readonly onSetIsByokDrawerOpen: (open: boolean) => void
	readonly onSetActiveStudioTool: (tool: StudyStudioTab) => void
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
}

function ShellFullChromeLayout(props: ShellFullChromeLayoutProps) {
	const {
		views,
		registry,
		activeTab,
		examView,
		locale,
		theme,
		resolvedDark,
		visibleNavTabs,
		studentVisiblePacks,
		activeConcept,
		isGuestUser,
		isAdminActor,
		activeProfile,
		effectiveAvatarUrl,
		headerGamification,
		isHomeFeedView,
		adminDeniedReason,
		onDismissAdminDenied,
		searchCriteria,
		searchResult,
		isUsingPreferences,
		personalizedHomeFeed,
		initialAdvancedSearchOpen,
		publishedExam,
		publishedExamList,
		activeSimulatorExam,
		isExamCatalogLoading,
		publishedExamResult,
		studentProgress,
		studentProgressResult,
		communityState,
		communityStateResult,
		visibleCommunityThreads,
		visibleCommunityAnalogies,
		initialSelectedConceptId,
		standaloneArticleId,
		isOnboardingDialogOpen,
		isManualOnboardingOpen,
		loginRedirectTarget,
		isByokDrawerOpen,
		byokDrawerMode,
		activeAiRequest,
		activeStudioToolOverride,
		initialStudioTool,
		onSetHomeSearchState,
		onSetSelectedConceptId,
		onOpenConceptLesson,
		onNavigateArticle,
		onSetStandaloneArticleId,
		onSetActiveTabState,
		onSelectTab,
		onSelectSimulatorExamId,
		onOpenExamSimulator,
		onOpenOnboarding,
		onCloseManualOnboarding,
		onNavigateInternalPath,
		onOpenStudioFlashcards,
		onOpenAdminSection,
		onSetLocale,
		onSetTheme,
		onSetActiveAiRequest,
		onSetByokDrawerMode,
		onSetIsByokDrawerOpen,
		onSetActiveStudioTool,
		onNavigateStudioTool
	} = props
	const { t } = useI18n()
	const dismissedAdminDeniedAtom = useMemo(() => Atom.make(false), [adminDeniedReason])
	const [isAdminDeniedDismissed, setIsAdminDeniedDismissed] = useAtom(dismissedAdminDeniedAtom)
	const adminDeniedMessage =
		adminDeniedReason !== undefined && !isAdminDeniedDismissed
			? resolveAdminDeniedBannerMessage(adminDeniedReason, locale)
			: null

	return (
		<div
			data-slot="app-shell"
			data-theme={theme}
			className={`flex min-h-dvh flex-col bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
		>
			<a
				href="#ahademy-main-content"
				data-slot="skip-to-content-link"
				className="sr-only px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:border-2 focus:border-primary-border focus:bg-primary focus:text-xs focus:font-semibold focus:text-primary-foreground"
			>
				{t.nav.skipToContent}
			</a>

			<ShellAppHeader
				activeTab={activeTab}
				locale={locale}
				visibleNavTabs={visibleNavTabs}
				studentVisiblePacks={studentVisiblePacks}
				activeConceptId={activeConcept.conceptId}
				isGuestUser={isGuestUser}
				displayName={activeProfile.displayName}
				avatarUrl={effectiveAvatarUrl}
				headerGamification={headerGamification}
				onSelectTab={onSelectTab}
				onOpenConceptLesson={onOpenConceptLesson}
			/>

			<DesktopUpdateBanner />

			<main
				id="ahademy-main-content"
				data-slot={isHomeFeedView ? undefined : "app-container"}
				className={
					isHomeFeedView
						? "w-full flex-1"
						: `${SHELL_CONTAINER_CLASS} flex-1 space-y-8 py-6 sm:py-8`
				}
			>
				<div data-slot="route-transition-stage" data-route-tab={activeTab} className="w-full">
					{isHomeFeedView ? (
						<ShellLearnHomeView
							locale={locale}
							registry={registry}
							studentVisiblePacks={studentVisiblePacks}
							searchCriteria={searchCriteria}
							searchResult={searchResult}
							activeProfile={activeProfile}
							isGuestUser={isGuestUser}
							isUsingPreferences={isUsingPreferences}
							isAdminActor={isAdminActor}
							personalizedHomeFeed={personalizedHomeFeed}
							initialAdvancedSearchOpen={initialAdvancedSearchOpen}
							onSetHomeSearchState={onSetHomeSearchState}
							onSetSelectedConceptId={onSetSelectedConceptId}
							onOpenConceptLesson={onOpenConceptLesson}
							onNavigateArticle={onNavigateArticle}
							onSetStandaloneArticleId={onSetStandaloneArticleId}
							onSetActiveTabState={onSetActiveTabState}
							onSelectTab={onSelectTab}
							onOpenStudioFlashcards={onOpenStudioFlashcards}
							onOpenAdminSection={onOpenAdminSection}
						/>
					) : (
						<ShellMainTabContent
							views={views}
							registry={registry}
							activeTab={activeTab}
							examView={examView}
							locale={locale}
							theme={theme}
							isHomeFeedView={isHomeFeedView}
							activeConcept={activeConcept}
							studentVisiblePacks={studentVisiblePacks}
							activeProfile={activeProfile}
							effectiveAvatarUrl={effectiveAvatarUrl}
							isGuestUser={isGuestUser}
							isAdminActor={isAdminActor}
							publishedExam={publishedExam}
							publishedExamList={publishedExamList}
							activeSimulatorExam={activeSimulatorExam}
							isExamCatalogLoading={isExamCatalogLoading}
							publishedExamResult={publishedExamResult}
							studentProgress={studentProgress}
							studentProgressResult={studentProgressResult}
							communityState={communityState}
							communityStateResult={communityStateResult}
							visibleCommunityThreads={visibleCommunityThreads}
							visibleCommunityAnalogies={visibleCommunityAnalogies}
							initialSelectedConceptId={initialSelectedConceptId}
							standaloneArticleId={standaloneArticleId}
							onNavigateArticle={onNavigateArticle}
							onSetStandaloneArticleId={onSetStandaloneArticleId}
							onOpenConceptLesson={onOpenConceptLesson}
							onOpenStudioFlashcards={onOpenStudioFlashcards}
							onSelectTab={onSelectTab}
							onSelectSimulatorExamId={onSelectSimulatorExamId}
							onOpenExamSimulator={onOpenExamSimulator}
							onOpenOnboarding={onOpenOnboarding}
							onNavigateInternalPath={onNavigateInternalPath}
							onSetSelectedConceptId={onSetSelectedConceptId}
							onOpenAdminSection={onOpenAdminSection}
							onSetLocale={onSetLocale}
							onSetTheme={onSetTheme}
							onSetActiveAiRequest={onSetActiveAiRequest}
							onSetByokDrawerMode={onSetByokDrawerMode}
						/>
					)}
				</div>
			</main>

			<AhademyFooter
				activeTab={activeTab}
				theme={theme}
				showAdminNav={isAdminActor}
				onSelectTab={onSelectTab}
				onSelectTheme={onSetTheme}
			/>

			{isOnboardingDialogOpen ? (
				<ShellOnboardingModal
					OnboardingStepperDialog={views.OnboardingStepperDialog}
					registry={registry}
					locale={locale}
					activeProfile={activeProfile}
					isGuestUser={isGuestUser}
					activeTab={activeTab}
					isManualOnboardingOpen={isManualOnboardingOpen}
					loginRedirectTarget={loginRedirectTarget}
					onCloseManualOnboarding={onCloseManualOnboarding}
					onSelectTab={onSelectTab}
					onNavigateInternalPath={onNavigateInternalPath}
				/>
			) : null}

			{adminDeniedMessage !== null ? (
				<div
					role="alert"
					data-slot="admin-denied-redirect-banner"
					className="fixed right-4 bottom-4 z-50 w-[min(24rem,calc(100vw-2rem))] sm:right-6 sm:bottom-6"
				>
					<div className="flex items-start gap-2.5 rounded border-2 border-destructive-border bg-card p-3.5 text-foreground elevate elevate-destructive">
						<AlertOctagon className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
						<p className="flex-1 text-xs font-semibold leading-relaxed text-foreground">
							{adminDeniedMessage}
						</p>
						<button
							type="button"
							data-slot="admin-denied-toast-close"
							aria-label={t.byok.dialogCloseLabel}
							onClick={() => {
								setIsAdminDeniedDismissed(true)
								onDismissAdminDenied?.()
							}}
							className="inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<X className="size-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>
			) : null}

			<AhademyByokDrawerOverlay
				views={views}
				isOpen={isByokDrawerOpen}
				defaultProviderSettingsOpen={byokDrawerMode === "settings"}
				activeConcept={activeConcept}
				activeAiRequest={activeAiRequest}
				registry={registry}
				onClose={() => {
					onSetIsByokDrawerOpen(false)
					onSetActiveAiRequest(null)
				}}
				activeStudioTool={activeStudioToolOverride ?? initialStudioTool}
				onFocusStudioTool={(tool) => {
					onSetActiveStudioTool(tool)
					onSetIsByokDrawerOpen(false)
					if (onNavigateStudioTool !== undefined) {
						onSetActiveTabState("studio")
						onNavigateStudioTool(tool)
						return
					}
					onSelectTab("studio")
				}}
				onOpenStudioPage={() => {
					onSetIsByokDrawerOpen(false)
					onSelectTab("studio")
				}}
				onOpenFullPageTutor={() => {
					onSetIsByokDrawerOpen(false)
					onSelectTab("tutor")
				}}
			/>
		</div>
	)
}

function computeHeaderGamification(
	isGuestUser: boolean,
	studentProgress: ShellStudentProgressData,
	activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>,
	locale: AhademyLocale
) {
	if (isGuestUser) {
		return null
	}
	const gamificationInput: Parameters<typeof computeStudentGamificationState>[0] = {
		summary: studentProgress.summary,
		mastery: studentProgress.mastery,
		leaderboard: studentProgress.leaderboard,
		mistakeQueue: studentProgress.mistakeQueue ?? [],
		profile: activeProfile
	}
	if (studentProgress.xpCounters !== undefined) {
		return computeStudentGamificationState(
			{
				...gamificationInput,
				xpCounters: studentProgress.xpCounters
			},
			locale
		)
	}
	return computeStudentGamificationState(gamificationInput, locale)
}

interface AhademyAppShellBodyProps {
	readonly views: AhademyShellViews
	readonly enSeedPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onRequestEnSeedPacks?: (() => void) | undefined
	readonly initialTab?: AhademyNavTab | undefined
	readonly examView?: "simulator" | "contribute" | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly adminRouteAtom?: Atom.Atom<AdminRouteTarget> | undefined
	readonly initialStudioTool?: StudyStudioTab | undefined
	readonly initialSelectedStage?: "all" | EducationStage | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialAdvancedSearchOpen?: boolean | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly loginRedirectTarget?: InternalRedirectPath | undefined
	readonly adminDeniedReason?: "unauthenticated" | "forbidden_role" | "banned" | undefined
	readonly onDismissAdminDenied?: (() => void) | undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly verifiedOnboardingAuth?: boolean | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onNavigateConcept?: ((conceptId: string) => void) | undefined
	readonly onNavigateArticle?: ((articleId: string | undefined) => void) | undefined
	readonly onNavigateAdminSection?: ((section: AdminWorkspaceSection) => void) | undefined
	readonly onNavigateAdminLessonNew?: ((defaultSubject?: Subject) => void) | undefined
	readonly onNavigateAdminLessonEdit?: ((conceptId: string) => void) | undefined
	readonly onNavigateAdminLessonsCatalog?: (() => void) | undefined
	readonly onNavigateAdminExamsView?: ((view: "library" | "editor") => void) | undefined
}

function AhademyAppShellBody({
	views,
	enSeedPacks,
	onRequestEnSeedPacks,
	initialTab = "learn",
	examView = "simulator",
	initialAdminSection = "exams",
	adminRouteAtom: externalAdminRouteAtom,
	initialStudioTool = "flashcards",
	initialSelectedStage = "all",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialAdvancedSearchOpen = false,
	initialTheme,
	defaultSidebarOpen = true,
	loginRedirectTarget,
	adminDeniedReason,
	onDismissAdminDenied,
	adminGuardActor,
	verifiedOnboardingAuth = false,
	onNavigateTab,
	onNavigateInternalPath,
	onNavigateStudioTool,
	onNavigateConcept,
	onNavigateArticle,
	onNavigateAdminSection,
	onNavigateAdminLessonNew,
	onNavigateAdminLessonEdit,
	onNavigateAdminLessonsCatalog,
	onNavigateAdminExamsView
}: AhademyAppShellBodyProps) {
	const { locale, setLocale } = useI18n()
	const registry = useAhademyAtomRegistry()
	const activeStudioToolOverride = useAtomValue(activeStudioToolOverrideAtom)
	const nav = useAhademyShellNavigation({
		registry,
		initialTab,
		initialAdminSection,
		externalAdminRouteAtom,
		initialSelectedConceptId,
		initialTheme,
		onNavigateTab,
		onNavigateStudioTool,
		onNavigateConcept,
		onNavigateAdminSection,
		onNavigateAdminLessonNew,
		onNavigateAdminLessonEdit,
		onNavigateAdminLessonsCatalog,
		onNavigateAdminExamsView
	})

	const [byokDrawerMode, setByokDrawerMode] = useState<"closed" | "chat" | "settings">("closed")
	const isByokDrawerOpen = byokDrawerMode !== "closed"
	const setIsByokDrawerOpen = useCallback(
		(open: boolean) => setByokDrawerMode(open ? "chat" : "closed"),
		[]
	)
	const activeAiRequestAtom = useMemo(
		() => Atom.make<QuestionAiCoachingRequest | null>(null),
		[]
	)
	const [activeAiRequest, setActiveAiRequest] = useAtom(activeAiRequestAtom)

	const publishedExamResult = usePublishedExamResult()
	const draftAdminExamResult = useDraftAdminExamResult()
	const examCatalogResult = useExamCatalogResult()
	const selectedSimulatorExamId = useAtomValue(selectedSimulatorExamIdAtom)
	const studentProgressResult = useStudentProgressResult()
	const communityStateResult = useCommunityStateResult()

	const publishedExam = AsyncResult.getOrElse(publishedExamResult, () => null)
	const draftAdminExam = AsyncResult.getOrElse(draftAdminExamResult, () => null)
	const catalogEntries = AsyncResult.getOrElse(examCatalogResult, () => [])
	const publishedExamList = useMemo(
		() => mergePublishedExamsWithSeeds(catalogEntries, SEED_THPT_MOCK_EXAMS),
		[catalogEntries]
	)
	const activeSimulatorExam = useMemo(
		() =>
			selectedSimulatorExamId !== null
				? (publishedExamList.find((item) => item.examId === selectedSimulatorExamId) ?? null)
				: null,
		[publishedExamList, selectedSimulatorExamId]
	)
	const isExamCatalogLoading = isAsyncResultLoading(examCatalogResult)
	const selectSimulatorExamId = useCallback(
		(examId: string | null) => {
			registry.set(selectedSimulatorExamIdAtom, examId)
		},
		[registry]
	)
	const studentProgress = AsyncResult.getOrElse(
		studentProgressResult,
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const communityState = AsyncResult.getOrElse(
		communityStateResult,
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const activeProfile =
		studentProgress.profile ?? createDefaultUserAcademicProfile(studentProgress.summary.userId)
	const pendingAvatarPreview = useAtomValue(pendingAvatarPreviewAtom)
	const effectiveAvatarUrl =
		pendingAvatarPreview !== null &&
		String(pendingAvatarPreview.userId) === String(activeProfile.userId)
			? pendingAvatarPreview.previewUrl
			: activeProfile.avatarUrl

	const hydratedAdminGuardActor = useAtomValue(hydratedAdminGuardActorAtom)
	const resolvedAdminGuardActor = adminGuardActor ?? hydratedAdminGuardActor
	const isGuestUser = isGuestAcademicProfile(activeProfile)
	const isAdminActor =
		resolvedAdminGuardActor !== undefined
			? evaluateAdminRouteGuard(resolvedAdminGuardActor, locale).allowed
			: !isGuestUser && activeProfile.accountRole === "admin"

	const { visibleCommunityThreads, visibleCommunityAnalogies } =
		filterCommunityStateForDisplay(communityState)
	const visibleNavTabs = useMemo(
		() => NAV_TABS.filter((tab) => tab !== "admin" || isAdminActor),
		[isAdminActor]
	)
	const handleFallbackLogin = useCallback(
		() => nav.setActiveTabState("login"),
		[nav.setActiveTabState]
	)

	const {
		conceptCatalogResult,
		setHomeSearchState,
		searchCriteria,
		isUsingPreferences,
		seedPacks,
		studentVisiblePacks,
		searchResult,
		activeConcept,
		personalizedHomeFeed
	} = useAhademyShellCatalogAndFeed({
		registry,
		locale,
		activeTab: nav.activeTab,
		selectedConceptId: nav.selectedConceptId,
		activeProfile,
		studentProgress,
		visibleCommunityThreads,
		isGuestUser,
		isAdminActor,
		enSeedPacks,
		onRequestEnSeedPacks,
		initialSelectedStage,
		initialSelectedSubject,
		loginRedirectTarget,
		verifiedOnboardingAuth,
		onNavigateInternalPath,
		onFallbackLogin: handleFallbackLogin
	})
	const adminPreviewExam = draftAdminExam ?? publishedExam

	const headerGamification = useMemo(
		() => computeHeaderGamification(isGuestUser, studentProgress, activeProfile, locale),
		[activeProfile, isGuestUser, locale, studentProgress]
	)

	const manualOnboardingOpenAtom = useMemo(
		() => Atom.make(false),
		[activeProfile.userId, nav.activeTab]
	)
	const [isManualOnboardingOpen, setIsManualOnboardingOpen] = useAtom(manualOnboardingOpenAtom)

	const isHomeFeedView =
		(nav.activeTab === "learn" || nav.activeTab === "onboarding") &&
		nav.selectedConceptId === undefined
	const isOnboardingDialogOpen =
		!isGuestUser &&
		(isManualOnboardingOpen ||
			nav.activeTab === "onboarding" ||
			(nav.activeTab === "learn" && activeProfile.onboardingCompleted !== true))

	if (isStandaloneShellTab(nav.activeTab)) {
		return (
			<ShellStandaloneRouteView
				views={views}
				registry={registry}
				activeTab={nav.activeTab}
				locale={locale}
				theme={nav.theme}
				resolvedDark={nav.resolvedDark}
				defaultSidebarOpen={defaultSidebarOpen}
				adminRouteAtom={nav.adminRouteAtom}
				resolvedAdminGuardActor={resolvedAdminGuardActor}
				isGuestUser={isGuestUser}
				activeProfile={activeProfile}
				seedPacks={seedPacks}
				studentVisiblePacks={studentVisiblePacks}
				activeConcept={activeConcept}
				adminPreviewExam={adminPreviewExam}
				publishedExam={publishedExam}
				catalogEntries={catalogEntries}
				communityState={communityState}
				conceptCatalogResult={conceptCatalogResult}
				draftAdminExamResult={draftAdminExamResult}
				examCatalogResult={examCatalogResult}
				communityStateResult={communityStateResult}
				loginRedirectTarget={loginRedirectTarget}
				initialStudioTool={initialStudioTool}
				activeStudioToolOverride={activeStudioToolOverride}
				isByokDrawerOpen={isByokDrawerOpen}
				activeAiRequest={activeAiRequest}
				onSetLocale={setLocale}
				onSetTheme={nav.setTheme}
				onSelectAdminSection={nav.selectAdminSection}
				onOpenAdminLessonNew={nav.openAdminLessonNew}
				onOpenAdminLessonEdit={nav.openAdminLessonEdit}
				onOpenAdminLessonsCatalog={nav.openAdminLessonsCatalog}
				onOpenAdminExamsView={nav.openAdminExamsView}
				onOpenConceptLesson={nav.openConceptLesson}
				onOpenExamSimulator={nav.openExamSimulator}
				onSelectTab={nav.selectTab}
				onNavigateInternalPath={onNavigateInternalPath}
				onNavigateStudioTool={onNavigateStudioTool}
				onSetActiveStudioTool={nav.setActiveStudioTool}
				onSetSelectedConceptId={nav.setSelectedConceptId}
				onSetActiveAiRequest={setActiveAiRequest}
				onSetIsByokDrawerOpen={setIsByokDrawerOpen}
			/>
		)
	}

	return (
		<ShellFullChromeLayout
			views={views}
			registry={registry}
			activeTab={nav.activeTab}
			examView={examView}
			locale={locale}
			theme={nav.theme}
			resolvedDark={nav.resolvedDark}
			visibleNavTabs={visibleNavTabs}
			studentVisiblePacks={studentVisiblePacks}
			activeConcept={activeConcept}
			isGuestUser={isGuestUser}
			isAdminActor={isAdminActor}
			activeProfile={activeProfile}
			effectiveAvatarUrl={effectiveAvatarUrl}
			headerGamification={headerGamification}
			isHomeFeedView={isHomeFeedView}
			adminDeniedReason={adminDeniedReason}
			onDismissAdminDenied={onDismissAdminDenied}
			searchCriteria={searchCriteria}
			searchResult={searchResult}
			isUsingPreferences={isUsingPreferences}
			personalizedHomeFeed={personalizedHomeFeed}
			initialAdvancedSearchOpen={initialAdvancedSearchOpen}
			publishedExam={publishedExam}
			publishedExamList={publishedExamList}
			activeSimulatorExam={activeSimulatorExam}
			isExamCatalogLoading={isExamCatalogLoading}
			publishedExamResult={publishedExamResult}
			studentProgress={studentProgress}
			studentProgressResult={studentProgressResult}
			communityState={communityState}
			communityStateResult={communityStateResult}
			visibleCommunityThreads={visibleCommunityThreads}
			visibleCommunityAnalogies={visibleCommunityAnalogies}
			initialSelectedConceptId={initialSelectedConceptId}
			standaloneArticleId={nav.standaloneArticleId}
			isOnboardingDialogOpen={isOnboardingDialogOpen}
			isManualOnboardingOpen={isManualOnboardingOpen}
			loginRedirectTarget={loginRedirectTarget}
			isByokDrawerOpen={isByokDrawerOpen}
			byokDrawerMode={byokDrawerMode}
			activeAiRequest={activeAiRequest}
			activeStudioToolOverride={activeStudioToolOverride}
			initialStudioTool={initialStudioTool}
			onSetHomeSearchState={setHomeSearchState}
			onSetSelectedConceptId={nav.setSelectedConceptId}
			onOpenConceptLesson={nav.openConceptLesson}
			onNavigateArticle={onNavigateArticle}
			onSetStandaloneArticleId={nav.setStandaloneArticleId}
			onSetActiveTabState={nav.setActiveTabState}
			onSelectTab={nav.selectTab}
			onSelectSimulatorExamId={selectSimulatorExamId}
			onOpenExamSimulator={nav.openExamSimulator}
			onOpenOnboarding={() => setIsManualOnboardingOpen(true)}
			onCloseManualOnboarding={() => setIsManualOnboardingOpen(false)}
			onNavigateInternalPath={onNavigateInternalPath}
			onOpenStudioFlashcards={nav.openStudioFlashcards}
			onOpenAdminSection={nav.openAdminSection}
			onSetLocale={setLocale}
			onSetTheme={nav.setTheme}
			onSetActiveAiRequest={setActiveAiRequest}
			onSetByokDrawerMode={setByokDrawerMode}
			onSetIsByokDrawerOpen={setIsByokDrawerOpen}
			onSetActiveStudioTool={nav.setActiveStudioTool}
			onNavigateStudioTool={onNavigateStudioTool}
		/>
	)
}

interface ShellStandaloneRouteViewProps {
	readonly views: AhademyShellViews
	readonly registry: AtomRegistry.AtomRegistry
	readonly activeTab: AhademyNavTab
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly resolvedDark: boolean
	readonly defaultSidebarOpen: boolean
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
	readonly resolvedAdminGuardActor: AdminGuardActor | undefined
	readonly isGuestUser: boolean
	readonly activeProfile: ReturnType<typeof createDefaultUserAcademicProfile>
	readonly seedPacks: ReadonlyArray<ConceptPack>
	readonly studentVisiblePacks: ReadonlyArray<ConceptPack>
	readonly activeConcept: ConceptPack
	readonly adminPreviewExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly publishedExam: Parameters<typeof selectActiveExamInAtoms>[1] | null
	readonly catalogEntries: ComponentProps<typeof AdminExamsWorkspaceViewComponent>["catalogEntries"]
	readonly communityState: typeof EMPTY_COMMUNITY_VIEW_DATA
	readonly conceptCatalogResult: ReturnType<typeof useConceptCatalogResult>
	readonly draftAdminExamResult: ReturnType<typeof useDraftAdminExamResult>
	readonly examCatalogResult: ReturnType<typeof useExamCatalogResult>
	readonly communityStateResult: ReturnType<typeof useCommunityStateResult>
	readonly loginRedirectTarget: InternalRedirectPath | undefined
	readonly initialStudioTool: StudyStudioTab
	readonly activeStudioToolOverride: StudyStudioTab | null
	readonly isByokDrawerOpen: boolean
	readonly activeAiRequest: QuestionAiCoachingRequest | null
	readonly onSetLocale: (next: AhademyLocale) => void
	readonly onSetTheme: (next: AhademyTheme) => void
	readonly onSelectAdminSection: (section: AdminWorkspaceSection) => void
	readonly onOpenAdminLessonNew: (defaultSubject?: Subject) => void
	readonly onOpenAdminLessonEdit: (conceptId: string) => void
	readonly onOpenAdminLessonsCatalog: () => void
	readonly onOpenAdminExamsView: (view: "library" | "editor") => void
	readonly onOpenConceptLesson: (conceptId: string) => void
	readonly onOpenExamSimulator: (examId?: string | null) => void
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onSetActiveStudioTool: (tool: StudyStudioTab) => void
	readonly onSetSelectedConceptId: (conceptId: string | undefined) => void
	readonly onSetActiveAiRequest: (req: QuestionAiCoachingRequest | null) => void
	readonly onSetIsByokDrawerOpen: (open: boolean) => void
}

function ShellStandaloneRouteView(props: ShellStandaloneRouteViewProps) {
	const { t } = useI18n()
	const {
		views,
		registry,
		activeTab,
		locale,
		theme,
		resolvedDark,
		defaultSidebarOpen,
		adminRouteAtom,
		resolvedAdminGuardActor,
		isGuestUser,
		activeProfile,
		seedPacks,
		studentVisiblePacks,
		activeConcept,
		adminPreviewExam,
		publishedExam,
		catalogEntries,
		communityState,
		conceptCatalogResult,
		draftAdminExamResult,
		examCatalogResult,
		communityStateResult,
		loginRedirectTarget,
		initialStudioTool,
		activeStudioToolOverride,
		isByokDrawerOpen,
		activeAiRequest,
		onSetLocale,
		onSetTheme,
		onSelectAdminSection,
		onOpenAdminLessonNew,
		onOpenAdminLessonEdit,
		onOpenAdminLessonsCatalog,
		onOpenAdminExamsView,
		onOpenConceptLesson,
		onOpenExamSimulator,
		onSelectTab,
		onNavigateInternalPath,
		onNavigateStudioTool,
		onSetActiveStudioTool,
		onSetSelectedConceptId,
		onSetActiveAiRequest,
		onSetIsByokDrawerOpen
	} = props

	switch (activeTab) {
		case "admin":
			return (
				<ShellAdminLayoutView
					views={views}
					registry={registry}
					locale={locale}
					theme={theme}
					resolvedDark={resolvedDark}
					defaultSidebarOpen={defaultSidebarOpen}
					adminRouteAtom={adminRouteAtom}
					resolvedAdminGuardActor={resolvedAdminGuardActor}
					isGuestUser={isGuestUser}
					activeProfileRole={activeProfile.accountRole}
					seedPacks={seedPacks}
					adminPreviewExam={adminPreviewExam}
					publishedExam={publishedExam}
					catalogEntries={catalogEntries}
					communityState={communityState}
					conceptCatalogResult={conceptCatalogResult}
					draftAdminExamResult={draftAdminExamResult}
					examCatalogResult={examCatalogResult}
					communityStateResult={communityStateResult}
					onSetLocale={onSetLocale}
					onSetTheme={onSetTheme}
					onSelectAdminSection={onSelectAdminSection}
					onOpenAdminLessonNew={onOpenAdminLessonNew}
					onOpenAdminLessonEdit={onOpenAdminLessonEdit}
					onOpenAdminLessonsCatalog={onOpenAdminLessonsCatalog}
					onOpenAdminExamsView={onOpenAdminExamsView}
					onOpenConceptLesson={onOpenConceptLesson}
					onOpenExamSimulator={onOpenExamSimulator}
					onSelectTab={onSelectTab}
				/>
			)
		case "login":
			return (
				<ShellLoginFullscreenView
					views={views}
					registry={registry}
					locale={locale}
					theme={theme}
					resolvedDark={resolvedDark}
					loginRedirectTarget={loginRedirectTarget}
					onSelectTheme={onSetTheme}
					onSelectTab={onSelectTab}
					onNavigateInternalPath={onNavigateInternalPath}
				/>
			)
		case "schedule":
			return (
				<ShellFullscreenStage
					layout="schedule-fullscreen"
					routeTab="schedule"
					heightClass="h-[100dvh]"
					theme={theme}
					resolvedDark={resolvedDark}
				>
					<views.StudentScheduleWorkspace
						signedInUserId={isGuestUser ? null : activeProfile.userId}
						userBirthDate={activeProfile.birthDate}
						userDisplayName={isGuestUser ? undefined : activeProfile.displayName}
						onUpdateBirthDate={(birthDate) => updateUserBirthDateInAtoms(registry, birthDate)}
						onBackToLearn={() => onSelectTab("learn")}
					/>
				</ShellFullscreenStage>
			)
		case "tutor":
			return (
				<ShellFullscreenStage
					layout="tutor-fullscreen"
					routeTab="tutor"
					heightClass="h-screen"
					theme={theme}
					resolvedDark={resolvedDark}
				>
					<views.ByokHomeworkSolverDrawer
						key={
							activeAiRequest
								? `${activeAiRequest.question.questionId}:${activeAiRequest.coachingStyle}`
								: "tutor-page"
						}
						mode="page"
						conceptId={activeConcept.conceptId}
						conceptPack={activeConcept}
						availableConceptPacks={studentVisiblePacks}
						onSelectConceptId={(nextId) => onSetSelectedConceptId(nextId)}
						onBackToLearn={() => onSelectTab("learn")}
						onShareAnalogy={(analogy) => {
							submitCommunityAnalogyInAtoms(registry, {
								conceptId: activeConcept.conceptId,
								title: analogy.title,
								bodyMarkdown: analogy.bodyMarkdown
							})
						}}
						{...buildByokCoachingProps(activeAiRequest, t.byok)}
					/>
				</ShellFullscreenStage>
			)
		case "studio":
			return (
				<ShellStudioFullscreenView
					views={views}
					registry={registry}
					theme={theme}
					resolvedDark={resolvedDark}
					activeConcept={activeConcept}
					studentVisiblePacks={studentVisiblePacks}
					activeProfileUserId={activeProfile.userId}
					initialStudioTool={initialStudioTool}
					activeStudioToolOverride={activeStudioToolOverride}
					isByokDrawerOpen={isByokDrawerOpen}
					activeAiRequest={activeAiRequest}
					onNavigateStudioTool={onNavigateStudioTool}
					onSetActiveStudioTool={onSetActiveStudioTool}
					onSetSelectedConceptId={onSetSelectedConceptId}
					onSelectTab={onSelectTab}
					onSetActiveAiRequest={onSetActiveAiRequest}
					onSetIsByokDrawerOpen={onSetIsByokDrawerOpen}
				/>
			)
		default:
			return null
	}
}

export function AhademyAppShellCore({
	views,
	enSeedPacks,
	onRequestEnSeedPacks,
	initialTab = "learn",
	examView,
	initialAdminSection = "exams",
	adminRouteAtom,
	initialStudioTool = "flashcards",
	initialSelectedStage = "all",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialAdvancedSearchOpen = false,
	initialLocale,
	initialTheme,
	defaultSidebarOpen = true,
	loginRedirectTarget,
	adminDeniedReason,
	onDismissAdminDenied,
	adminGuardActor,
	verifiedOnboardingAuth,
	atomRegistry,
	onNavigateTab,
	onNavigateInternalPath,
	onNavigateStudioTool,
	onNavigateConcept,
	onNavigateArticle,
	onNavigateAdminSection,
	onNavigateAdminLessonNew,
	onNavigateAdminLessonEdit,
	onNavigateAdminLessonsCatalog,
	onNavigateAdminExamsView,
	onLocaleChange
}: AhademyAppShellProps & {
	readonly views: AhademyShellViews
	readonly enSeedPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onRequestEnSeedPacks?: (() => void) | undefined
}) {
	const hasParentI18nProvider = useHasAhademyI18nProvider()
	const shellBody = (
		<AhademyAppShellBody
			views={views}
			enSeedPacks={enSeedPacks}
			onRequestEnSeedPacks={onRequestEnSeedPacks}
			initialTab={initialTab}
			examView={examView}
			initialAdminSection={initialAdminSection}
			adminRouteAtom={adminRouteAtom}
			initialStudioTool={initialStudioTool}
			initialSelectedStage={initialSelectedStage}
			initialSelectedSubject={initialSelectedSubject}
			initialSelectedConceptId={initialSelectedConceptId}
			initialAdvancedSearchOpen={initialAdvancedSearchOpen}
			initialTheme={initialTheme}
			defaultSidebarOpen={defaultSidebarOpen}
			loginRedirectTarget={loginRedirectTarget}
			adminDeniedReason={adminDeniedReason}
			onDismissAdminDenied={onDismissAdminDenied}
			adminGuardActor={adminGuardActor}
			verifiedOnboardingAuth={verifiedOnboardingAuth}
			onNavigateTab={onNavigateTab}
			onNavigateInternalPath={onNavigateInternalPath}
			onNavigateStudioTool={onNavigateStudioTool}
			onNavigateConcept={onNavigateConcept}
			onNavigateArticle={onNavigateArticle}
			onNavigateAdminSection={onNavigateAdminSection}
			onNavigateAdminLessonNew={onNavigateAdminLessonNew}
			onNavigateAdminLessonEdit={onNavigateAdminLessonEdit}
			onNavigateAdminLessonsCatalog={onNavigateAdminLessonsCatalog}
			onNavigateAdminExamsView={onNavigateAdminExamsView}
		/>
	)
	const shouldReuseParentI18n =
		hasParentI18nProvider && initialLocale === undefined && onLocaleChange === undefined

	return (
		<AhademyAtomRegistryProvider registry={atomRegistry}>
			{shouldReuseParentI18n ? (
				shellBody
			) : (
				<AhademyI18nProvider
					initialLocale={initialLocale ?? DEFAULT_LOCALE}
					onLocaleChange={onLocaleChange}
				>
					{shellBody}
				</AhademyI18nProvider>
			)}
		</AhademyAtomRegistryProvider>
	)
}
