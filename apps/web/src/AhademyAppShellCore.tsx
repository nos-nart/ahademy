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
	Badge,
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
import { Menu, User } from "lucide-react"
import {
	type ComponentProps,
	type ComponentType,
	Suspense,
	useEffect,
	useMemo,
	useState
} from "react"
import type { AdminExamBuilder as AdminExamBuilderComponent } from "./AdminExamBuilder"
import type { AdminLessonBuilder as AdminLessonBuilderComponent } from "./AdminLessonBuilder"
import type { ByokHomeworkSolverDrawer as ByokHomeworkSolverDrawerComponent } from "./ByokHomeworkSolverDrawer"
import type { CommunityForum as CommunityForumComponent } from "./CommunityForum"
import type { ConceptReader as ConceptReaderComponent } from "./ConceptReader"
import type {
	AdminAccessDeniedView as AdminAccessDeniedViewComponent,
	AdminModerationView as AdminModerationViewComponent,
	AdminSidebar as AdminSidebarComponent,
	AdminStorageCatalogView as AdminStorageCatalogViewComponent,
	AdminWorkspaceSection
} from "./domains/admin"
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
import type { ExamSimulator as ExamSimulatorComponent } from "./ExamSimulator"
import {
	type AhademyLocale,
	AhademyI18nProvider,
	DEFAULT_LOCALE,
	useHasAhademyI18nProvider,
	useI18n
} from "./i18n"
import { getTodayLocalIsoDate } from "./shared/calendar-locale"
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
	hydratedAdminGuardActorAtom,
	isAsyncResultLoading,
	loadStoredCustomConceptPacks,
	markMistakeRepairedInAtoms,
	mergeConceptCatalogWithSeeds,
	publishExamToAtoms,
	removeExamFromAtoms,
	reopenMistakeInAtoms,
	replyToCommunityThreadInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	saveLearningPreferencesInAtoms,
	selectActiveExamInAtoms,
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
	readonly AdminExamBuilder: ComponentType<
		ComponentProps<typeof AdminExamBuilderComponent>
	>
	readonly AdminLessonBuilder: ComponentType<
		ComponentProps<typeof AdminLessonBuilderComponent>
	>
	readonly AdminModerationView: ComponentType<
		ComponentProps<typeof AdminModerationViewComponent>
	>
	readonly AdminSidebar: ComponentType<
		ComponentProps<typeof AdminSidebarComponent>
	>
	readonly AdminStorageCatalogView: ComponentType<
		ComponentProps<typeof AdminStorageCatalogViewComponent>
	>
	readonly AuthLoginScreen: ComponentType<
		ComponentProps<typeof AuthLoginScreenComponent>
	>
	readonly ByokHomeworkSolverDrawer: ComponentType<
		ComponentProps<typeof ByokHomeworkSolverDrawerComponent>
	>
	readonly CommunityForum: ComponentType<
		ComponentProps<typeof CommunityForumComponent>
	>
	readonly ConceptReader: ComponentType<
		ComponentProps<typeof ConceptReaderComponent>
	>
	readonly ExamSimulator: ComponentType<
		ComponentProps<typeof ExamSimulatorComponent>
	>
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
	readonly StudyStudioWorkspace: ComponentType<
		ComponentProps<typeof StudyStudioWorkspaceComponent>
	>
	readonly UserSettingsScreen: ComponentType<
		ComponentProps<typeof UserSettingsScreenComponent>
	>
}

const ROUTE_SUSPENSE_FALLBACK = (
	<div
		data-slot="route-loading-fallback"
		className="min-h-[240px] w-full animate-pulse rounded border border-border/50 bg-muted/20"
	/>
)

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
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialStudioTool?: StudyStudioTab | undefined
	readonly initialSelectedStage?: "all" | EducationStage | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialAdvancedSearchOpen?: boolean | undefined
	readonly initialLocale?: AhademyLocale | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly loginRedirectTarget?: InternalRedirectPath | undefined
	readonly adminDeniedReason?:
		| "unauthenticated"
		| "forbidden_role"
		| "banned"
		| undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly verifiedOnboardingAuth?: boolean | undefined
	readonly atomRegistry?: AtomRegistry.AtomRegistry | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onNavigateConcept?: ((conceptId: string) => void) | undefined
	readonly onNavigateArticle?:
		| ((articleId: string | undefined) => void)
		| undefined
	readonly onNavigateAdminSection?:
		| ((section: AdminWorkspaceSection) => void)
		| undefined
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

interface MutableAuthProfileSyncPayload {
	name: string
	gradeOrTrack: StudentGradeTrack
	schoolName: string
	targetSchoolName?: string
	onboardingCompleted: boolean
}

type MutableGamificationStateInput = {
	-readonly [K in keyof Parameters<
		typeof computeStudentGamificationState
	>[0]]: Parameters<typeof computeStudentGamificationState>[0][K]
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
				? byokMessages.coachingPromptEli5Format(
						activeAiRequest.question.questionId
					)
				: activeAiRequest.coachingStyle === "step_by_step_hint"
					? byokMessages.coachingPromptStepHintFormat(
							activeAiRequest.question.questionId
						)
					: byokMessages.coachingPromptDeepFormulaFormat(
							activeAiRequest.question.questionId
						)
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
	if (
		loginRedirectTarget !== undefined &&
		onNavigateInternalPath !== undefined
	) {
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
	readonly onFocusStudioTool?:
		| ((tool: "whiteboard" | "mindmap") => void)
		| undefined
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
						<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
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
						</Suspense>
					) : null}
				</div>
			</UiDrawer.Content>
		</UiDrawer.Root>
	)
}

function AhademyAppShellBody({
	views,
	enSeedPacks,
	onRequestEnSeedPacks,
	initialTab = "learn",
	initialAdminSection = "exams",
	initialStudioTool = "flashcards",
	initialSelectedStage = "all",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialAdvancedSearchOpen = false,
	initialTheme,
	defaultSidebarOpen = true,
	loginRedirectTarget,
	adminDeniedReason,
	adminGuardActor,
	verifiedOnboardingAuth = false,
	onNavigateTab,
	onNavigateInternalPath,
	onNavigateStudioTool,
	onNavigateConcept,
	onNavigateArticle,
	onNavigateAdminSection
}: {
	readonly views: AhademyShellViews
	readonly enSeedPacks?: ReadonlyArray<ConceptPack> | undefined
	readonly onRequestEnSeedPacks?: (() => void) | undefined
	readonly initialTab?: AhademyNavTab | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialStudioTool?: StudyStudioTab | undefined
	readonly initialSelectedStage?: "all" | EducationStage | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialAdvancedSearchOpen?: boolean | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly loginRedirectTarget?: InternalRedirectPath | undefined
	readonly adminDeniedReason?:
		| "unauthenticated"
		| "forbidden_role"
		| "banned"
		| undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly verifiedOnboardingAuth?: boolean | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onNavigateInternalPath?: ((path: string) => void) | undefined
	readonly onNavigateStudioTool?: ((tool: StudyStudioTab) => void) | undefined
	readonly onNavigateConcept?: ((conceptId: string) => void) | undefined
	readonly onNavigateArticle?:
		| ((articleId: string | undefined) => void)
		| undefined
	readonly onNavigateAdminSection?:
		| ((section: AdminWorkspaceSection) => void)
		| undefined
}) {
	const { locale, setLocale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const activeStudioToolOverride = useAtomValue(activeStudioToolOverrideAtom)
	const standaloneArticleIdAtom = useMemo(
		() => Atom.make<string | undefined>(initialSelectedConceptId),
		[initialSelectedConceptId]
	)
	const [standaloneArticleId, setStandaloneArticleId] = useAtom(
		standaloneArticleIdAtom
	)
	const setActiveStudioTool = (nextTool: StudyStudioTab) => {
		registry.set(activeStudioToolOverrideAtom, nextTool)
	}
	const [activeTabState, setActiveTabState] =
		useState<AhademyNavTab>(initialTab)
	const [prevInitialTab, setPrevInitialTab] =
		useState<AhademyNavTab>(initialTab)
	if (initialTab !== prevInitialTab) {
		setPrevInitialTab(initialTab)
		setActiveTabState(initialTab)
	}
	const activeTab = onNavigateTab !== undefined ? initialTab : activeTabState
	const resolvedInitialTheme: AhademyTheme =
		initialTheme ?? readStoredThemePreference() ?? "light"
	const [theme, setThemeState] = useState<AhademyTheme>(resolvedInitialTheme)
	const setTheme = (nextTheme: AhademyTheme) => {
		setThemeState(nextTheme)
		persistThemePreference(nextTheme)
	}
	const [resolvedDark, setResolvedDark] = useState<boolean>(
		resolvedInitialTheme === "dark"
	)
	const [adminSection, setAdminSection] =
		useState<AdminWorkspaceSection>(initialAdminSection)
	const [prevInitialAdminSection, setPrevInitialAdminSection] =
		useState<AdminWorkspaceSection>(initialAdminSection)
	if (initialAdminSection !== prevInitialAdminSection) {
		setPrevInitialAdminSection(initialAdminSection)
		setAdminSection(initialAdminSection)
	}
	const [selectedConceptId, setSelectedConceptId] = useState<
		string | undefined
	>(initialSelectedConceptId)
	const [prevInitialSelectedConceptId, setPrevInitialSelectedConceptId] =
		useState<string | undefined>(initialSelectedConceptId)
	if (initialSelectedConceptId !== prevInitialSelectedConceptId) {
		setPrevInitialSelectedConceptId(initialSelectedConceptId)
		setSelectedConceptId(initialSelectedConceptId)
	}
	const openConceptLesson = (conceptId: string) => {
		setSelectedConceptId(conceptId)
		if (onNavigateConcept !== undefined) {
			onNavigateConcept(conceptId)
			return
		}
		setActiveTabState("learn")
	}
	const openStudioFlashcards = (targetConceptId?: string) => {
		if (targetConceptId !== undefined) {
			setSelectedConceptId(targetConceptId)
		}
		setActiveStudioTool("flashcards")
		if (onNavigateStudioTool !== undefined) {
			onNavigateStudioTool("flashcards")
			return
		}
		setActiveTabState("studio")
	}
	const [byokDrawerMode, setByokDrawerMode] = useState<
		"closed" | "chat" | "settings"
	>("closed")
	const isByokDrawerOpen = byokDrawerMode !== "closed"
	const setIsByokDrawerOpen = (open: boolean) =>
		setByokDrawerMode(open ? "chat" : "closed")
	const [activeAiRequest, setActiveAiRequest] =
		useState<QuestionAiCoachingRequest | null>(null)

	const conceptCatalogResult = useConceptCatalogResult()
	const publishedExamResult = usePublishedExamResult()
	const draftAdminExamResult = useDraftAdminExamResult()
	const examCatalogResult = useExamCatalogResult()
	const studentProgressResult = useStudentProgressResult()
	const communityStateResult = useCommunityStateResult()

	const publishedExam = AsyncResult.getOrElse(publishedExamResult, () => null)
	const draftAdminExam = AsyncResult.getOrElse(
		draftAdminExamResult,
		() => null
	)
	const catalogEntries = AsyncResult.getOrElse(examCatalogResult, () => [])
	const studentProgress = AsyncResult.getOrElse(
		studentProgressResult,
		() => EMPTY_PROGRESS_VIEW_DATA
	)
	const communityState = AsyncResult.getOrElse(
		communityStateResult,
		() => EMPTY_COMMUNITY_VIEW_DATA
	)
	const activeProfile =
		studentProgress.profile ??
		createDefaultUserAcademicProfile(studentProgress.summary.userId)
	const hasExplicitInitialFilterProps =
		initialSelectedStage !== "all" || initialSelectedSubject !== "all"

	const [homeSearchState, setHomeSearchState] =
		useState<HomeSearchProfileSyncState>(() =>
			createInitialHomeSearchProfileSyncState(
				activeProfile,
				initialSelectedStage,
				initialSelectedSubject
			)
		)
	const reconciledHomeSearchState = reconcileHomeSearchCriteriaWithProfile(
		homeSearchState,
		activeProfile,
		hasExplicitInitialFilterProps
	)
	if (reconciledHomeSearchState !== homeSearchState) {
		setHomeSearchState(reconciledHomeSearchState)
	}
	const searchCriteria = reconciledHomeSearchState.criteria
	const isUsingPreferences = reconciledHomeSearchState.isUsingPreferences

	useEffect(() => {
		if (
			globalThis.document === undefined ||
			globalThis.window === undefined
		) {
			return
		}
		const mediaQuery =
			globalThis.window.matchMedia !== undefined
				? globalThis.window.matchMedia("(prefers-color-scheme: dark)")
				: undefined
		const applyTheme = () => {
			const isDark =
				theme === "dark" ||
				(theme === "system" && Boolean(mediaQuery?.matches))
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

	const hydratedAdminGuardActor = useAtomValue(hydratedAdminGuardActorAtom)
	const resolvedAdminGuardActor = adminGuardActor ?? hydratedAdminGuardActor
	const isGuestUser = isGuestAcademicProfile(activeProfile)
	const isAdminActor =
		resolvedAdminGuardActor !== undefined
			? evaluateAdminRouteGuard(resolvedAdminGuardActor, locale).allowed
			: !isGuestUser && activeProfile.accountRole === "admin"
	const primarySearchSubject = searchCriteria.subjects[0]
	const searchStage = searchCriteria.stage
	const searchGradeOrTrack = searchCriteria.gradeOrTrack
	const searchQuery = searchCriteria.query
	useEffect(() => {
		if (globalThis.window === undefined) {
			return
		}
		if (locale === "en" && enSeedPacks === undefined) {
			onRequestEnSeedPacks?.()
		}
		void hydrateAuthenticatedSessionOnceFromServer(registry)
		const trimmedQuery = searchQuery.trim()
		const catalogQuery: ConceptCatalogHydrationQuery = {}
		if (searchStage !== "all") {
			catalogQuery.stage = searchStage
		}
		if (searchGradeOrTrack !== "all") {
			catalogQuery.gradeOrTrack = searchGradeOrTrack
		}
		if (primarySearchSubject !== undefined) {
			catalogQuery.subject = primarySearchSubject
		}
		if (trimmedQuery.length > 0) {
			catalogQuery.query = trimmedQuery
		}
		if (isAdminActor) {
			catalogQuery.includeUnpublished = true
		}
		void hydrateConceptCatalogFromRpc(registry, undefined, catalogQuery)
	}, [
		registry,
		locale,
		enSeedPacks,
		onRequestEnSeedPacks,
		searchStage,
		searchGradeOrTrack,
		primarySearchSubject,
		searchQuery,
		isAdminActor
	])

	const viCatalogPacks = AsyncResult.getOrElse(
		conceptCatalogResult,
		() => HIGH_SCHOOL_SEED_PACKS
	)
	const seedPacks =
		locale === "en" && enSeedPacks !== undefined
			? mergeConceptCatalogWithSeeds(
					[
						...loadStoredCustomConceptPacks(),
						...viCatalogPacks.filter(
							(pack) =>
								!HIGH_SCHOOL_SEED_PACKS.some(
									(seed) => seed.conceptId === pack.conceptId
								)
						)
					],
					enSeedPacks
				)
			: viCatalogPacks
	const publishedSeedPacks = seedPacks.filter(
		(pack) => pack.status === undefined || pack.status === "published"
	)
	const studentVisiblePacks = isAdminActor ? seedPacks : publishedSeedPacks
	const searchResult = filterAndRankConceptPacks(
		publishedSeedPacks,
		searchCriteria
	)
	const filteredLearnPacks = searchResult.packs
	const activeConcept =
		(selectedConceptId !== undefined
			? (filteredLearnPacks.find(
					(pack) => pack.conceptId === selectedConceptId
				) ??
				studentVisiblePacks.find(
					(pack) => pack.conceptId === selectedConceptId
				))
			: undefined) ??
		filteredLearnPacks[0] ??
		studentVisiblePacks[0] ??
		seedPacks[0]!
	const adminPreviewExam = draftAdminExam ?? publishedExam

	const selectTab = (tab: AhademyNavTab) => {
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
	}

	const selectAdminSection = (section: AdminWorkspaceSection) => {
		setAdminSection(section)
		onNavigateAdminSection?.(section)
	}

	const openAdminSection = (section: AdminWorkspaceSection) => {
		setAdminSection(section)
		if (onNavigateAdminSection !== undefined) {
			onNavigateAdminSection(section)
			return
		}
		selectTab("admin")
	}

	const bannedUserIds = new Set(
		communityState.moderationUsers
			.filter((u) => u.isBanned)
			.map((u) => u.userId)
	)
	const visibleCommunityThreads = communityState.threads
		.filter(
			(item) =>
				!item.thread.isHidden && !bannedUserIds.has(item.thread.authorId)
		)
		.map((item) => {
			const visibleReplies = item.replies.filter(
				(reply) => !bannedUserIds.has(reply.authorId)
			)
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
		(analogy) =>
			analogy.status === "approved" && !bannedUserIds.has(analogy.authorId)
	)
	const visibleNavTabs = NAV_TABS.filter(
		(tab) => tab !== "admin" || isAdminActor
	)

	const adminSectionTitle =
		adminSection === "lessons"
			? t.admin.sidebarNavLessons
			: adminSection === "exams"
				? t.admin.sidebarNavExams
				: adminSection === "storage"
					? t.admin.sidebarNavStorage
					: t.admin.sidebarNavModeration

	const headerGamification = useMemo(() => {
		if (isGuestUser) {
			return null
		}
		const gamificationInput: Parameters<
			typeof computeStudentGamificationState
		>[0] = {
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
	}, [
		activeProfile,
		isGuestUser,
		locale,
		studentProgress.leaderboard,
		studentProgress.mastery,
		studentProgress.mistakeQueue,
		studentProgress.summary,
		studentProgress.xpCounters
	])

	const isHomeFeedView =
		(activeTab === "learn" || activeTab === "onboarding") &&
		selectedConceptId === undefined

	const isOnboardingDialogOpen =
		!isGuestUser &&
		(activeTab === "onboarding" ||
			(activeTab === "learn" && activeProfile.onboardingCompleted !== true))

	const guestOnboardingRedirectAtom = useMemo(
		() =>
			Atom.make((get) => {
				if (activeTab !== "onboarding" || !isGuestUser || verifiedOnboardingAuth) {
					return
				}
				let disposed = false
				get.addFinalizer(() => {
					disposed = true
				})
				void hydrateAuthenticatedSessionOnceFromServer(registry).then(() => {
					if (disposed) {
						return
					}
					const latestProgress = AsyncResult.getOrElse(
						registry.get(studentProgressAtom),
						() => EMPTY_PROGRESS_VIEW_DATA
					)
					if (
						latestProgress.profile !== undefined &&
						!isGuestAcademicProfile(latestProgress.profile)
					) {
						return
					}
					const onboardingRedirect = buildOnboardingRedirectPath(loginRedirectTarget)
					const loginPath = `/login?redirect=${encodeURIComponent(onboardingRedirect)}`
					if (onNavigateInternalPath !== undefined) {
						onNavigateInternalPath(loginPath)
						return
					}
					setActiveTabState("login")
				})
			}),
		[
			activeTab,
			isGuestUser,
			loginRedirectTarget,
			onNavigateInternalPath,
			registry,
			verifiedOnboardingAuth
		]
	)
	useAtomMount(guestOnboardingRedirectAtom)

	const todayLocalIsoDate = getTodayLocalIsoDate()

	const personalizedHomeFeed = useMemo(
		() =>
			buildPersonalizedHomeFeed({
				packs: studentVisiblePacks,
				profile: activeProfile,
				progress: {
					summary: studentProgress.summary,
					mastery: studentProgress.mastery,
					leaderboard: studentProgress.leaderboard,
					mistakeQueue: studentProgress.mistakeQueue ?? [],
					spacedReviews: studentProgress.spacedReviews ?? [],
					profile: activeProfile,
					xpCounters: studentProgress.xpCounters
				},
				communityThreads: visibleCommunityThreads,
				todayIsoDate: todayLocalIsoDate,
				locale
			}),
		[
			activeProfile,
			locale,
			studentVisiblePacks,
			studentProgress.leaderboard,
			studentProgress.mastery,
			studentProgress.mistakeQueue,
			studentProgress.spacedReviews,
			studentProgress.summary,
			studentProgress.xpCounters,
			todayLocalIsoDate,
			visibleCommunityThreads
		]
	)

	const {
		AdminAccessDeniedView,
		AdminExamBuilder,
		AdminLessonBuilder,
		AdminModerationView,
		AdminSidebar,
		AdminStorageCatalogView,
		AuthLoginScreen,
		ByokHomeworkSolverDrawer,
		CommunityForum,
		ConceptReader,
		ExamSimulator,
		OnboardingStepperDialog,
		RealWorldApplicationsView,
		StudentProgressDashboard,
		StudentScheduleWorkspace,
		StudyStudioWorkspace,
		UserSettingsScreen
	} = views

	if (activeTab === "admin") {
		const effectiveAdminActor: AdminGuardActor | undefined =
			resolvedAdminGuardActor ??
			(!isGuestUser ? { role: activeProfile.accountRole } : undefined)
		const guardDecision = evaluateAdminRouteGuard(effectiveAdminActor, locale)
		if (!guardDecision.allowed) {
			return (
				<div
					data-theme={theme}
					className={resolvedDark ? "dark" : undefined}
				>
					<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
						<AdminAccessDeniedView
							decision={guardDecision}
							locale={locale}
							onBackToStudent={() => selectTab("learn")}
						/>
					</Suspense>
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
					<Suspense fallback={null}>
						<AdminSidebar
							adminSection={adminSection}
							lessonCount={seedPacks.length}
							questionCount={adminPreviewExam?.questions.length ?? 0}
							onSelectSection={selectAdminSection}
							onBackToStudent={() => selectTab("learn")}
						/>
					</Suspense>

					<SidebarInset className="bg-background">
						<header
							data-slot="admin-inset-header"
							className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/90 px-6 backdrop-blur-xs"
						>
							<div className="flex items-center gap-3">
								<SidebarTrigger />
								<span className="h-4 w-px bg-border" aria-hidden="true" />
								<span className="text-sm font-semibold text-foreground">
									{adminSectionTitle}
								</span>
								<Badge variant="outline" className="hidden sm:inline-flex">
									{t.admin.routeBadge}
								</Badge>
							</div>

							<div className="flex items-center gap-2">
								<ButtonGroup aria-label={t.nav.languageLabel}>
									<Button
										type="button"
										size="xs"
										variant={locale === "vi" ? "default" : "secondary"}
										onClick={() => setLocale("vi")}
									>
										VI
									</Button>
									<Button
										type="button"
										size="xs"
										variant={locale === "en" ? "default" : "secondary"}
										onClick={() => setLocale("en")}
									>
										EN
									</Button>
								</ButtonGroup>

								<ButtonGroup aria-label={t.nav.themeLabel}>
									<Button
										type="button"
										size="xs"
										variant={theme === "light" ? "default" : "secondary"}
										onClick={() => setTheme("light")}
									>
										{t.nav.lightLabel}
									</Button>
									<Button
										type="button"
										size="xs"
										variant={theme === "dark" ? "default" : "secondary"}
										onClick={() => setTheme("dark")}
									>
										{t.nav.darkLabel}
									</Button>
									<Button
										type="button"
										size="xs"
										variant={theme === "system" ? "default" : "secondary"}
										onClick={() => setTheme("system")}
									>
										{t.nav.systemLabel}
									</Button>
								</ButtonGroup>
							</div>
						</header>

						<div
							key={adminSection}
							data-slot="admin-content"
							className="w-full flex-1 p-6"
						>
							<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
								{adminSection === "lessons" ? (
									<AdminLessonBuilder
										packs={seedPacks}
										isLoading={isAsyncResultLoading(conceptCatalogResult)}
										onSaveConceptPack={(nextPack) =>
											upsertConceptPackInAtoms(registry, nextPack)
										}
										onDeleteConceptPack={(conceptIdToRemove) =>
											deleteConceptPackFromAtoms(registry, conceptIdToRemove)
										}
										onOpenStudentLesson={(conceptIdToOpen) => {
											openConceptLesson(conceptIdToOpen)
										}}
									/>
								) : adminSection === "exams" ? (
									<AdminExamBuilder
										exam={adminPreviewExam}
										catalogEntries={catalogEntries}
										isLoading={isAsyncResultLoading(draftAdminExamResult)}
										isPublished={publishedExam !== null}
										onImportDocxExam={(nextExam) =>
											registry.set(
												draftAdminExamAtom,
												AsyncResult.success(nextExam)
											)
										}
										onPublishExam={(nextExam, imageBytes) =>
											publishExamToAtoms(registry, nextExam, imageBytes)
										}
										onOpenPublicExam={() => selectTab("exam")}
									/>
								) : adminSection === "storage" ? (
									<AdminStorageCatalogView
										catalogEntries={catalogEntries}
										activeExamId={publishedExam?.examId ?? null}
										isLoading={isAsyncResultLoading(examCatalogResult)}
										onGoToExamBuilder={() => selectAdminSection("exams")}
										onActivateExam={(chosenExam) => {
											selectActiveExamInAtoms(registry, chosenExam)
											selectTab("exam")
										}}
										onEditExamInBuilder={(chosenExam) => {
											registry.set(
												draftAdminExamAtom,
												AsyncResult.success(chosenExam)
											)
											selectAdminSection("exams")
										}}
										onDeleteExam={(examIdToDelete) =>
											removeExamFromAtoms(registry, examIdToDelete)
										}
									/>
								) : (
									<AdminModerationView
										threads={communityState.threads}
										users={communityState.moderationUsers}
										teacherVerificationRequests={
											communityState.teacherVerificationRequests
										}
										isLoading={isAsyncResultLoading(communityStateResult)}
										onToggleThreadHidden={(threadId, nextHidden) =>
											toggleCommunityThreadHiddenInAtoms(
												registry,
												threadId,
												nextHidden
											)
										}
										onBanUser={(input) => banUserAccountInAtoms(registry, input)}
										onUnbanUser={(userId) =>
											unbanUserAccountInAtoms(registry, userId)
										}
										onReviewTeacherVerification={(input) =>
											reviewTeacherVerificationInAtoms(registry, input)
										}
									/>
								)}
							</Suspense>
						</div>
					</SidebarInset>
				</SidebarProvider>
			</div>
		)
	}

	if (activeTab === "login") {
		return (
			<div
				data-slot="app-shell"
				data-layout="auth-fullscreen"
				data-theme={theme}
				className={`flex min-h-screen w-full flex-col bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
			>
				<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
					<AuthLoginScreen
						locale={locale}
						redirectTarget={loginRedirectTarget}
						theme={theme}
						isDark={resolvedDark}
						onSelectTheme={setTheme}
						onSignInSuccess={(input) => {
							const nextLoop =
								input.sessionUser !== undefined
									? hydrateAuthenticatedSessionInAtoms(
											registry,
											input.sessionUser
										)
									: signInUserInAtoms(registry, input)
							if (nextLoop.profile?.onboardingCompleted === true) {
								navigateAfterPostAuthRedirect(
									loginRedirectTarget,
									selectTab,
									onNavigateInternalPath
								)
								return
							}
							if (onNavigateInternalPath !== undefined) {
								onNavigateInternalPath(
									buildOnboardingRedirectPath(loginRedirectTarget)
								)
								return
							}
							selectTab("onboarding")
						}}
						onCancelToGuest={() => selectTab("learn")}
					/>
				</Suspense>
			</div>
		)
	}

	if (activeTab === "schedule") {
		return (
			<div
				data-slot="app-shell"
				data-layout="schedule-fullscreen"
				data-theme={theme}
				className={`flex h-[100dvh] w-screen flex-col overflow-hidden bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
			>
				<div
					data-slot="route-transition-stage"
					data-route-tab="schedule"
					className="flex h-full w-full flex-1 overflow-hidden"
				>
					<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
						<StudentScheduleWorkspace
							signedInUserId={isGuestUser ? null : activeProfile.userId}
							userBirthDate={activeProfile.birthDate}
							userDisplayName={
								isGuestUser ? undefined : activeProfile.displayName
							}
							onUpdateBirthDate={(birthDate) =>
								updateUserBirthDateInAtoms(registry, birthDate)
							}
							onBackToLearn={() => selectTab("learn")}
						/>
					</Suspense>
				</div>
			</div>
		)
	}

	if (activeTab === "tutor") {
		return (
			<div
				data-slot="app-shell"
				data-layout="tutor-fullscreen"
				data-theme={theme}
				className={`flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
			>
				<div
					data-slot="route-transition-stage"
					data-route-tab="tutor"
					className="flex h-full w-full flex-1 overflow-hidden"
				>
					<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
						<ByokHomeworkSolverDrawer
							key={
								activeAiRequest
									? `${activeAiRequest.question.questionId}:${activeAiRequest.coachingStyle}`
									: "tutor-page"
							}
							mode="page"
							conceptId={activeConcept.conceptId}
							conceptPack={activeConcept}
							availableConceptPacks={studentVisiblePacks}
							onSelectConceptId={(nextId) => setSelectedConceptId(nextId)}
							onBackToLearn={() => selectTab("learn")}
							onShareAnalogy={(analogy) => {
								submitCommunityAnalogyInAtoms(registry, {
									conceptId: activeConcept.conceptId,
									title: analogy.title,
									bodyMarkdown: analogy.bodyMarkdown
								})
							}}
							{...buildByokCoachingProps(activeAiRequest, t.byok)}
						/>
					</Suspense>
				</div>
			</div>
		)
	}

	if (activeTab === "studio") {
		return (
			<div
				data-slot="app-shell"
				data-layout="studio-fullscreen"
				data-theme={theme}
				className={`flex h-[100dvh] w-screen flex-col overflow-hidden bg-background text-foreground ${resolvedDark ? "dark" : ""}`}
			>
				<div
					data-slot="route-transition-stage"
					data-route-tab="studio"
					className="flex h-full w-full flex-1 overflow-hidden"
				>
					<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
						<StudyStudioWorkspace
							pack={activeConcept}
							availableConceptPacks={studentVisiblePacks}
							userId={activeProfile.userId}
							{...(onNavigateStudioTool !== undefined
								? { activeTool: initialStudioTool }
								: activeStudioToolOverride !== null
									? { activeTool: activeStudioToolOverride }
									: { initialTool: initialStudioTool })}
							onSelectTool={(nextTool) => {
								setActiveStudioTool(nextTool)
								onNavigateStudioTool?.(nextTool)
							}}
							onSelectConceptId={(nextId) => setSelectedConceptId(nextId)}
							onBackToLearn={() => selectTab("learn")}
							onOpenTutorDrawer={() => {
								setActiveAiRequest(null)
								setIsByokDrawerOpen(true)
							}}
							onOpenTutorPage={() => selectTab("tutor")}
							onAskAiAboutExercise={(request) => {
								setActiveAiRequest(request)
								setIsByokDrawerOpen(true)
							}}
						/>
					</Suspense>
				</div>
				<AhademyByokDrawerOverlay
					views={views}
					isOpen={isByokDrawerOpen}
					activeConcept={activeConcept}
					activeAiRequest={activeAiRequest}
					registry={registry}
					onClose={() => {
						setIsByokDrawerOpen(false)
						setActiveAiRequest(null)
					}}
					activeStudioTool={activeStudioToolOverride ?? initialStudioTool}
					onFocusStudioTool={(tool) => {
						setActiveStudioTool(tool)
						onNavigateStudioTool?.(tool)
					}}
					onOpenFullPageTutor={() => {
						setIsByokDrawerOpen(false)
						selectTab("tutor")
					}}
				/>
			</div>
		)
	}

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
			<header
				data-slot="app-header"
				className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md"
			>
				<div
					data-slot="app-container"
					className={`${SHELL_CONTAINER_CLASS} flex h-14 min-w-0 items-center justify-between gap-2 sm:gap-3`}
				>
					<div className="flex shrink-0 items-center gap-2">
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
										<UiDrawer.Description>
											{t.nav.menuDescription}
										</UiDrawer.Description>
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
												onClick={() => selectTab(tab)}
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

						<button
							type="button"
							onClick={() => selectTab("learn")}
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
											<NavigationMenuItem key={tab}>
												<NavigationMenuTrigger
													data-active={isCurrent ? "" : undefined}
													onClick={() => selectTab("learn")}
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
																					active={
																						isCurrent &&
																						pack.conceptId === activeConcept.conceptId
																					}
																					onClick={(event) => {
																						event.preventDefault()
																						openConceptLesson(pack.conceptId)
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
																			onClick={() => selectTab("learn")}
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
									return (
										<NavigationMenuItem key={tab}>
											<NavigationMenuLink
												href={TAB_HREFS[tab]}
												active={isCurrent}
												className={navigationMenuTriggerStyle()}
												onClick={(event) => {
													event.preventDefault()
													selectTab(tab)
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
								onClick={() => selectTab("login")}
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
									: activeProfile.displayName
							}
							title={
								isGuestUser
									? locale === "en"
										? "Account & Settings (Guest)"
										: "Tài khoản & Cài đặt (Khách)"
									: activeProfile.displayName
							}
							onClick={() => selectTab("settings")}
							className={`flex shrink-0 items-center rounded-full p-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeTab === "settings" ? "ring-2 ring-ring" : ""}`}
						>
							{isGuestUser || headerGamification === null ? (
								<Avatar className="size-8">
									<Avatar.Fallback
										data-slot="guest-avatar-fallback"
										className="text-xs font-bold text-foreground"
									>
										<User
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</Avatar.Fallback>
								</Avatar>
							) : (
								<DressedAvatar
									displayName={activeProfile.displayName}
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

			<main
				id="ahademy-main-content"
				data-slot={isHomeFeedView ? undefined : "app-container"}
				className={
					isHomeFeedView
						? "w-full flex-1"
						: `${SHELL_CONTAINER_CLASS} flex-1 space-y-8 py-6 sm:py-8`
				}
			>
				<div
					key={
						activeTab === "learn" && selectedConceptId !== undefined
							? `learn-${selectedConceptId}`
							: activeTab
					}
					data-slot="route-transition-stage"
					data-route-tab={activeTab}
					className="w-full"
				>
					{adminDeniedReason !== undefined ? (
						<div
							role="alert"
							data-slot="admin-denied-redirect-banner"
							className={`${SHELL_CONTAINER_CLASS} pt-4`}
						>
							<div className="rounded border border-destructive-border/60 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
								{(() => {
									const guardDecision = evaluateAdminRouteGuard(
										adminDeniedReason === "unauthenticated"
											? undefined
											: adminDeniedReason === "banned"
												? { role: "admin", banned: true }
												: { role: "student" },
										locale
									)
									return guardDecision.allowed ? null : guardDecision.message
								})()}
							</div>
						</div>
					) : null}
					{(activeTab === "learn" || activeTab === "onboarding") &&
						isHomeFeedView && (
						<div>
							<LearnHeroAndSearch
								locale={locale}
								containerClassName={SHELL_CONTAINER_CLASS}
								allPacks={studentVisiblePacks}
								criteria={searchCriteria}
								activeFilterCount={countActiveConceptSearchFilters(
									searchCriteria
								)}
								profile={activeProfile}
								isUsingPreferences={isUsingPreferences}
								countdown={personalizedHomeFeed.countdown}
								initialAdvancedSearchOpen={initialAdvancedSearchOpen}
								onUpdateCriteria={(nextCriteria, fromPreferences = false) => {
									setHomeSearchState((prev) => ({
										...prev,
										criteria: nextCriteria,
										isUsingPreferences: fromPreferences
									}))
									setSelectedConceptId(undefined)
								}}
								onSaveDefaultPreferences={(patch) => {
									const nextLoop = saveLearningPreferencesInAtoms(
										registry,
										patch
									)
									if (!isGuestUser && patch.gradeOrTrack !== undefined) {
										void syncOnboardingProfileToAuthServer({
											gradeOrTrack: patch.gradeOrTrack
										})
									}
									setHomeSearchState((prev) => ({
										...prev,
										isUsingPreferences: true,
										syncedProfile: nextLoop.profile ?? prev.syncedProfile
									}))
								}}
								onSaveCustomExam={(customExam) => {
									updateUserCustomExamCountdownInAtoms(registry, customExam)
								}}
							/>

							<div
								data-slot="app-container"
								className={`${SHELL_CONTAINER_CLASS} py-10 sm:py-12`}
							>
								<HomePersonalizedFeed
									locale={locale}
									feed={personalizedHomeFeed}
									profile={activeProfile}
									criteria={searchCriteria}
									filteredPacks={filteredLearnPacks}
									matchTier={searchResult.matchTier}
									hasExplicitSearch={
										searchCriteria.query.trim().length > 0 ||
										(!isUsingPreferences &&
											countActiveConceptSearchFilters(searchCriteria) > 0)
									}
									hasActiveFilters={
										countActiveConceptSearchFilters(searchCriteria) > 0
									}
									isUsingPreferences={isUsingPreferences}
									isAdminActor={isAdminActor}
									onResetSearch={() => {
										setHomeSearchState((prev) => ({
											...prev,
											criteria: DEFAULT_CONCEPT_SEARCH_CRITERIA,
											isUsingPreferences: false
										}))
									}}
									onApplyProfilePreferences={() => {
										const profileCriteria =
											deriveConceptSearchCriteriaFromProfile(activeProfile)
										setHomeSearchState((prev) => ({
											...prev,
											criteria: profileCriteria,
											isUsingPreferences: true
										}))
									}}
									onOpenConcept={(conceptId) => {
										openConceptLesson(conceptId)
									}}
									onOpenApplicationArticle={(conceptId) => {
										if (onNavigateArticle !== undefined) {
											onNavigateArticle(conceptId)
										} else {
											setStandaloneArticleId(conceptId)
											setActiveTabState("applications")
										}
									}}
									onOpenApplications={() => selectTab("applications")}
									onOpenProgress={() => selectTab("progress")}
									onOpenFlashcards={(targetConceptId) => {
										openStudioFlashcards(targetConceptId)
									}}
									onOpenSchedule={() => selectTab("schedule")}
									onOpenCommunity={() => selectTab("community")}
									onOpenSettingsPreferences={() => selectTab("settings")}
									onOpenAdminLessonBuilder={() => openAdminSection("lessons")}
								/>
							</div>
						</div>
					)}

					{activeTab === "learn" && !isHomeFeedView && (
						<div id="ahademy-lesson-reader" className="space-y-4">
							<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
								<button
									type="button"
									data-slot="lesson-back-to-home-btn"
									onClick={() => {
										setSelectedConceptId(undefined)
										selectTab("learn")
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
										onClick={() => openAdminSection("lessons")}
									>
										{t.learnHero.adminTopicsButton}
									</Button>
								) : null}
							</div>

							<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
								<ConceptReader
									resetKey={`${activeConcept.conceptId}:${locale}:v${activeConcept.version}`}
									pack={activeConcept}
									relatedExams={[
										...(publishedExam !== null ? [publishedExam] : []),
										...SEED_THPT_MOCK_EXAMS
									].filter(
										(exam, idx, list) =>
											list.findIndex((item) => item.examId === exam.examId) ===
											idx
									)}
									onOpenApplications={() => selectTab("applications")}
									onOpenExamForQuestion={(chosenExam) => {
										selectActiveExamInAtoms(registry, chosenExam)
										selectTab("exam")
									}}
									onOpenCommunityForConcept={() => {
										selectTab("community")
									}}
									onAskAiAboutExercise={(request) => {
										setActiveAiRequest(request)
										setIsByokDrawerOpen(true)
									}}
									onContributeLessonMethod={(contribution) =>
										createCommunityThreadInAtoms(registry, {
											category: "concept_question",
											conceptId: ConceptId.makeUnsafe(contribution.conceptId),
											title: `[Đóng góp Bài học • ${contribution.conceptId}] ${contribution.problemTypeTitle} — ${contribution.methodLabel}`,
											bodyMarkdown: `**Khi nào nên dùng:** ${contribution.whenToUse}\n\n${contribution.solutionStepsMarkdown}`
										})
									}
								/>
							</Suspense>
						</div>
					)}

					{activeTab === "applications" && (
						<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
							<RealWorldApplicationsView
								packs={studentVisiblePacks}
								locale={locale}
								isAdmin={isAdminActor}
								initialSelectedConceptId={
									onNavigateArticle !== undefined
										? initialSelectedConceptId
										: standaloneArticleId
								}
								onNavigateArticle={
									onNavigateArticle ??
									((nextArticleId) => setStandaloneArticleId(nextArticleId))
								}
								onSaveConceptPack={(nextPack) => {
									upsertConceptPackInAtoms(registry, nextPack)
								}}
								onOpenConceptLesson={(conceptIndex, conceptId) => {
									if (conceptId !== undefined) {
										openConceptLesson(conceptId)
										return
									}
									const chosen = studentVisiblePacks[conceptIndex]
									if (chosen !== undefined) {
										openConceptLesson(chosen.conceptId)
									} else {
										selectTab("learn")
									}
								}}
							/>
						</Suspense>
					)}

					{activeTab === "exam" && (
						<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
							<ExamSimulator
								exam={publishedExam}
								starterExams={SEED_THPT_MOCK_EXAMS}
								isLoading={isAsyncResultLoading(publishedExamResult)}
								isGuest={isGuestUser}
								onSelectStarterExam={(chosenExam) => {
									selectActiveExamInAtoms(registry, chosenExam)
								}}
								onOpenAdmin={
									isAdminActor ? () => selectTab("admin") : undefined
								}
								onRequireLogin={() => {
									if (onNavigateInternalPath !== undefined) {
										onNavigateInternalPath("/login?redirect=%2Fexam")
										return
									}
									selectTab("login")
								}}
								onAskAiAboutQuestion={(request) => {
									setActiveAiRequest(request)
									setIsByokDrawerOpen(true)
								}}
							/>
						</Suspense>
					)}

					{activeTab === "progress" && (
						<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
							<StudentProgressDashboard
								key={studentProgress.summary.userId}
								summary={studentProgress.summary}
								mastery={studentProgress.mastery}
								leaderboard={studentProgress.leaderboard}
								mistakeQueue={studentProgress.mistakeQueue}
								spacedReviews={studentProgress.spacedReviews}
								conceptCatalog={studentVisiblePacks}
								profile={studentProgress.profile}
								xpCounters={studentProgress.xpCounters}
								isLoading={isAsyncResultLoading(studentProgressResult)}
								onOpenConceptRepair={(conceptId) => {
									openConceptLesson(conceptId)
								}}
								onOpenSpacedReviewStudio={(conceptId) => {
									openStudioFlashcards(conceptId)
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
									setSelectedConceptId(undefined)
									selectTab("learn")
								}}
								onOpenExam={() => selectTab("exam")}
							/>
						</Suspense>
					)}

					{activeTab === "community" && (
						<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
							<CommunityForum
								threads={visibleCommunityThreads}
								communityAnalogies={visibleCommunityAnalogies}
								topExplainers={communityState.topExplainers}
								currentUserProfile={studentProgress.profile}
								currentUserLevel={(() => {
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
									return computeStudentGamificationState(baseInput, locale)
										.level
								})()}
								endorsedReplyIds={communityState.endorsedReplyIds}
								isLoading={isAsyncResultLoading(communityStateResult)}
								isGuest={isGuestUser}
								onRequireLogin={() => {
									if (onNavigateInternalPath !== undefined) {
										onNavigateInternalPath("/login?redirect=%2Fcommunity")
										return
									}
									selectTab("login")
								}}
								onCreateThread={(input) =>
									createCommunityThreadInAtoms(registry, input)
								}
								onReplyToThread={(input) =>
									replyToCommunityThreadInAtoms(registry, input)
								}
								onCastHelpfulVote={(targetType, targetId) =>
									castCommunityHelpfulVoteInAtoms(
										registry,
										targetType,
										targetId
									)
								}
								onEndorseReplyAsTeacher={(replyId) =>
									endorseCommunityReplyAsTeacherInAtoms(registry, replyId)
								}
							/>
						</Suspense>
					)}

					{activeTab === "settings" && (
						<Suspense fallback={ROUTE_SUSPENSE_FALLBACK}>
							<UserSettingsScreen
								key={activeProfile.userId}
								locale={locale}
								theme={theme}
								profile={activeProfile}
								xpCounters={studentProgress.xpCounters}
								availableCatalogPacks={studentVisiblePacks}
								onSaveAcademicProfile={(patch) => {
									updateUserAcademicProfileInAtoms(registry, patch)
									if (!isGuestUser) {
										const syncPayload: MutableAuthProfileSyncPayload = {
											name: patch.displayName,
											gradeOrTrack: patch.gradeOrTrack,
											schoolName: patch.schoolName,
											onboardingCompleted: true
										}
										if (patch.targetSchoolName !== undefined) {
											syncPayload.targetSchoolName =
												patch.targetSchoolName ?? ""
										}
										void syncOnboardingProfileToAuthServer(syncPayload)
									}
								}}
								onSaveLearningPreferences={(patch) => {
									saveLearningPreferencesInAtoms(registry, patch)
									if (!isGuestUser && patch.gradeOrTrack !== undefined) {
										void syncOnboardingProfileToAuthServer({
											gradeOrTrack: patch.gradeOrTrack
										})
									}
								}}
								onSaveBirthDate={(birthDate) =>
									updateUserBirthDateInAtoms(registry, birthDate)
								}
								onSubmitTeacherVerification={(input) =>
									requestTeacherVerificationInAtoms(registry, input)
								}
								onOpenLogin={() => selectTab("login")}
								onOpenOnboarding={() => selectTab("onboarding")}
								onSignOut={() => {
									void signOutSessionWithServer(registry)
								}}
								onSelectLocale={setLocale}
								onSelectTheme={setTheme}
								onOpenByokDrawer={() => {
									setActiveAiRequest(null)
									setByokDrawerMode("settings")
								}}
							/>
						</Suspense>
					)}
				</div>
			</main>

			<AhademyFooter
				activeTab={activeTab}
				theme={theme}
				showAdminNav={isAdminActor}
				onSelectTab={selectTab}
				onSelectTheme={setTheme}
			/>

			{isOnboardingDialogOpen ? (
				<Suspense fallback={null}>
					<OnboardingStepperDialog
						open={isOnboardingDialogOpen}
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
								onboardingCompleted: true
							})
							navigateAfterPostAuthRedirect(
								loginRedirectTarget,
								selectTab,
								onNavigateInternalPath
							)
						}}
						onCompleteTeacherOnboarding={(input) => {
							completeUserOnboardingInAtoms(registry, {
								role: "teacher",
								...input
							})
							void syncOnboardingProfileToAuthServer({
								name: input.displayName,
								schoolName: input.schoolName,
								onboardingCompleted: true
							})
							navigateAfterPostAuthRedirect(
								loginRedirectTarget,
								selectTab,
								onNavigateInternalPath
							)
						}}
						onSkipOnboarding={() => {
							dismissUserOnboardingInAtoms(registry)
							if (!isGuestUser) {
								void syncOnboardingProfileToAuthServer({
									onboardingCompleted: true
								})
							}
							if (activeTab === "onboarding") {
								navigateAfterPostAuthRedirect(
									loginRedirectTarget,
									selectTab,
									onNavigateInternalPath
								)
							}
						}}
					/>
				</Suspense>
			) : null}

			<AhademyByokDrawerOverlay
				views={views}
				isOpen={isByokDrawerOpen}
				defaultProviderSettingsOpen={byokDrawerMode === "settings"}
				activeConcept={activeConcept}
				activeAiRequest={activeAiRequest}
				registry={registry}
				onClose={() => {
					setIsByokDrawerOpen(false)
					setActiveAiRequest(null)
				}}
				activeStudioTool={activeStudioToolOverride ?? initialStudioTool}
				onFocusStudioTool={(tool) => {
					setActiveStudioTool(tool)
					setIsByokDrawerOpen(false)
					if (onNavigateStudioTool !== undefined) {
						setActiveTabState("studio")
						onNavigateStudioTool(tool)
						return
					}
					selectTab("studio")
				}}
				onOpenStudioPage={() => {
					setIsByokDrawerOpen(false)
					selectTab("studio")
				}}
				onOpenFullPageTutor={() => {
					setIsByokDrawerOpen(false)
					selectTab("tutor")
				}}
			/>
		</div>
	)
}

export function AhademyAppShellCore({
	views,
	enSeedPacks,
	onRequestEnSeedPacks,
	initialTab = "learn",
	initialAdminSection = "exams",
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
	adminGuardActor,
	verifiedOnboardingAuth,
	atomRegistry,
	onNavigateTab,
	onNavigateInternalPath,
	onNavigateStudioTool,
	onNavigateConcept,
	onNavigateArticle,
	onNavigateAdminSection,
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
			initialAdminSection={initialAdminSection}
			initialStudioTool={initialStudioTool}
			initialSelectedStage={initialSelectedStage}
			initialSelectedSubject={initialSelectedSubject}
			initialSelectedConceptId={initialSelectedConceptId}
			initialAdvancedSearchOpen={initialAdvancedSearchOpen}
			initialTheme={initialTheme}
			defaultSidebarOpen={defaultSidebarOpen}
			loginRedirectTarget={loginRedirectTarget}
			adminDeniedReason={adminDeniedReason}
			adminGuardActor={adminGuardActor}
			verifiedOnboardingAuth={verifiedOnboardingAuth}
			onNavigateTab={onNavigateTab}
			onNavigateInternalPath={onNavigateInternalPath}
			onNavigateStudioTool={onNavigateStudioTool}
			onNavigateConcept={onNavigateConcept}
			onNavigateArticle={onNavigateArticle}
			onNavigateAdminSection={onNavigateAdminSection}
		/>
	)
	const shouldReuseParentI18n =
		hasParentI18nProvider &&
		initialLocale === undefined &&
		onLocaleChange === undefined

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
