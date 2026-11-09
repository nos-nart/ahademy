import {
	HIGH_SCHOOL_SEED_PACKS,
	HIGH_SCHOOL_SEED_PACKS_EN
} from "@ahademy/content-cli"
import {
	type AdminGuardActor,
	computeStudentGamificationState,
	createDefaultUserAcademicProfile,
	type EducationStage,
	formatGradeOrTrackLabel,
	isGuestAcademicProfile,
	type QuestionAiCoachingRequest,
	STAGE_EN_LABELS,
	STAGE_VI_LABELS,
	type Subject,
	SUBJECT_VI_LABELS
} from "@ahademy/domain"
import {
	Avatar,
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	navigationMenuTriggerStyle,
	Select,
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
	VStack
} from "@ahademy/ui"
import { AsyncResult, type AtomRegistry } from "effect/reactivity"
import { useEffect, useState } from "react"
import {
	AdminExamBuilder,
	savePublishedExamToStorage
} from "./AdminExamBuilder"
import { AdminLessonBuilder } from "./AdminLessonBuilder"
import { ByokHomeworkSolverDrawer } from "./ByokHomeworkSolverDrawer"
import { CommunityForum } from "./CommunityForum"
import { ConceptReader } from "./ConceptReader"
import {
	AdminAccessDeniedView,
	AdminModerationView,
	AdminSidebar,
	AdminStorageCatalogView,
	type AdminWorkspaceSection,
	evaluateAdminRouteGuard
} from "./domains/admin"
import { RealWorldApplicationsView } from "./domains/curriculum/RealWorldApplicationsView"
import { AuthLoginScreen } from "./domains/identity/AuthLoginScreen"
import { OnboardingWizardScreen } from "./domains/identity/OnboardingWizardScreen"
import {
	type AhademyTheme,
	UserSettingsScreen
} from "./domains/identity/UserSettingsScreen"
import { DressedAvatar } from "./domains/progress/AvatarDressingAndBadges"
import { ExamSimulator } from "./ExamSimulator"
import {
	type AhademyLocale,
	AhademyI18nProvider,
	DEFAULT_LOCALE,
	useI18n
} from "./i18n"
import { StudentProgressDashboard } from "./StudentProgressDashboard"
import {
	AhademyAtomRegistryProvider,
	banUserAccountInAtoms,
	castCommunityHelpfulVoteInAtoms,
	completeUserOnboardingInAtoms,
	createCommunityThreadInAtoms,
	deleteConceptPackFromAtoms,
	draftAdminExamAtom,
	EMPTY_COMMUNITY_VIEW_DATA,
	EMPTY_PROGRESS_VIEW_DATA,
	endorseCommunityReplyAsTeacherInAtoms,
	hydrateConceptCatalogFromRpc,
	isAsyncResultLoading,
	loadStoredCustomConceptPacks,
	markMistakeRepairedInAtoms,
	mergeConceptCatalogWithSeeds,
	publishExamToAtoms,
	removeExamFromAtoms,
	replyToCommunityThreadInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	signInUserInAtoms,
	signOutUserInAtoms,
	toggleCommunityThreadHiddenInAtoms,
	unbanUserAccountInAtoms,
	updateAvatarDressingInAtoms,
	updateUserAcademicProfileInAtoms,
	upsertConceptPackInAtoms,
	useAhademyAtomRegistry,
	useCommunityStateResult,
	useConceptCatalogResult,
	useDraftAdminExamResult,
	useExamCatalogResult,
	usePublishedExamResult,
	useStudentProgressResult
} from "./state/ahademy-atoms"

export {
	AdminAccessDeniedView,
	type AdminGuardActor,
	AdminModerationView,
	AdminSidebar,
	AdminStorageCatalogView,
	type AdminWorkspaceSection,
	type AhademyTheme,
	AuthLoginScreen,
	evaluateAdminRouteGuard,
	OnboardingWizardScreen,
	RealWorldApplicationsView,
	UserSettingsScreen
}

export type AhademyNavTab =
	| "learn"
	| "applications"
	| "exam"
	| "progress"
	| "community"
	| "tutor"
	| "admin"
	| "settings"
	| "login"
	| "onboarding"

export interface AhademyAppShellProps {
	readonly initialTab?: AhademyNavTab | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialSelectedStage?: "all" | EducationStage | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialLocale?: AhademyLocale | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly atomRegistry?: AtomRegistry.AtomRegistry | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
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
	| "tutor"
	| "admin"

const NAV_TABS: ReadonlyArray<PrimaryNavTab> = [
	"learn",
	"applications",
	"exam",
	"progress",
	"community",
	"tutor",
	"admin"
]

const buildByokCoachingProps = (
	activeAiRequest: QuestionAiCoachingRequest | null,
	byokMessages: {
		readonly coachingPromptEli5Format: (questionId: string) => string
		readonly coachingPromptStepHintFormat: (questionId: string) => string
		readonly coachingPromptDeepFormulaFormat: (questionId: string) => string
	}
) =>
	activeAiRequest !== null
		? {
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
		: {}

export const SHELL_CONTAINER_CLASS = "mx-auto w-full max-w-6xl px-6"

const TAB_HREFS: Record<AhademyNavTab, string> = {
	learn: "/",
	applications: "/applications",
	exam: "/exam",
	progress: "/progress",
	community: "/community",
	tutor: "/tutor",
	admin: "/admin",
	settings: "/settings",
	login: "/login",
	onboarding: "/onboarding"
}

const LEARN_FILTER_STAGES: ReadonlyArray<EducationStage> = [
	"primary",
	"middle",
	"high_school"
]

const LEARN_FILTER_SUBJECTS: ReadonlyArray<Subject> = [
	"chemistry",
	"math",
	"physics",
	"biology",
	"informatics",
	"natural_science",
	"technology"
]

export function AhademyFooter({
	activeTab,
	theme,
	showAdminNav = false,
	onSelectTab,
	onSelectTheme
}: {
	readonly activeTab: AhademyNavTab
	readonly theme: AhademyTheme
	readonly showAdminNav?: boolean | undefined
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onSelectTheme: (theme: AhademyTheme) => void
}) {
	const { locale, setLocale, t } = useI18n()
	const footerTabs = NAV_TABS.filter((tab) => tab !== "admin" || showAdminNav)

	return (
		<footer
			aria-label={t.footer.ariaLabel}
			data-slot="app-footer"
			className="mt-auto border-t border-border/80 bg-card/90 backdrop-blur-xs"
		>
			<div
				data-slot="app-container"
				className={`${SHELL_CONTAINER_CLASS} py-10`}
			>
				<div className="grid gap-8 md:grid-cols-4">
					<div className="space-y-3 md:col-span-1">
						<div className="flex items-center gap-2.5">
							<span className="font-serif text-xl font-bold tracking-tight text-foreground">
								{t.brand.name}
							</span>
							<Badge variant="secondary">{t.brand.badge}</Badge>
						</div>
						<p className="text-xs leading-relaxed text-muted-foreground">
							{t.brand.tagline}
						</p>
					</div>

					<div className="space-y-2.5">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
							{t.footer.methodologyTitle}
						</h3>
						<ul className="space-y-1.5 text-xs text-muted-foreground">
							<li>{t.footer.step1}</li>
							<li>{t.footer.step2}</li>
							<li>{t.footer.step3}</li>
							<li>{t.footer.step4}</li>
						</ul>
					</div>

					<div className="space-y-2.5">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
							{t.footer.navigationTitle}
						</h3>
						<ul className="space-y-1.5 text-xs">
							{footerTabs.map((tab) => (
								<li key={tab}>
									<button
										type="button"
										onClick={() => onSelectTab(tab)}
										className={
											activeTab === tab
												? "font-semibold text-primary underline underline-offset-4"
												: "text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
										}
									>
										{t.nav[tab]}
										{tab === "admin" ? " (/admin)" : ""}
									</button>
								</li>
							))}
						</ul>
					</div>

					<div className="space-y-2.5">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
							{t.footer.stackTitle}
						</h3>
						<ul className="space-y-1.5 text-xs text-muted-foreground">
							<li>{t.footer.stackR2}</li>
							<li>{t.footer.stackDb}</li>
							<li>{t.footer.stackByok}</li>
						</ul>
					</div>
				</div>

				<div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground">
					<p>{t.footer.copyright}</p>
					<VStack gap="sm" align="end">
						<div className="flex items-center gap-2">
							<span>{t.nav.languageLabel}:</span>
							<ButtonGroup aria-label={t.nav.languageLabel}>
								<Button
									type="button"
									size="xs"
									variant={locale === "vi" ? "default" : "secondary"}
									onClick={() => setLocale("vi")}
								>
									VI • {t.nav.viLabel}
								</Button>
								<Button
									type="button"
									size="xs"
									variant={locale === "en" ? "default" : "secondary"}
									onClick={() => setLocale("en")}
								>
									EN • {t.nav.enLabel}
								</Button>
							</ButtonGroup>
						</div>

						<div className="flex items-center gap-2">
							<span>{t.nav.themeLabel}:</span>
							<ButtonGroup aria-label={t.nav.themeLabel}>
								<Button
									type="button"
									size="xs"
									variant={theme === "light" ? "default" : "secondary"}
									onClick={() => onSelectTheme("light")}
								>
									{t.nav.lightLabel}
								</Button>
								<Button
									type="button"
									size="xs"
									variant={theme === "dark" ? "default" : "secondary"}
									onClick={() => onSelectTheme("dark")}
								>
									{t.nav.darkLabel}
								</Button>
								<Button
									type="button"
									size="xs"
									variant={theme === "system" ? "default" : "secondary"}
									onClick={() => onSelectTheme("system")}
								>
									{t.nav.systemLabel}
								</Button>
							</ButtonGroup>
						</div>
					</VStack>
				</div>
			</div>
		</footer>
	)
}

function AhademyAppShellBody({
	initialTab = "learn",
	initialAdminSection = "exams",
	initialSelectedStage = "all",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialTheme = "light",
	defaultSidebarOpen = true,
	adminGuardActor,
	onNavigateTab,
	onNavigateAdminSection
}: {
	readonly initialTab?: AhademyNavTab | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialSelectedStage?: "all" | EducationStage | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onNavigateAdminSection?:
		| ((section: AdminWorkspaceSection) => void)
		| undefined
}) {
	const { locale, setLocale, t } = useI18n()
	const registry = useAhademyAtomRegistry()
	const [activeTabState, setActiveTabState] =
		useState<AhademyNavTab>(initialTab)
	const [prevInitialTab, setPrevInitialTab] =
		useState<AhademyNavTab>(initialTab)
	if (initialTab !== prevInitialTab) {
		setPrevInitialTab(initialTab)
		setActiveTabState(initialTab)
	}
	const activeTab = onNavigateTab !== undefined ? initialTab : activeTabState
	const [theme, setTheme] = useState<AhademyTheme>(initialTheme)
	const [resolvedDark, setResolvedDark] = useState<boolean>(
		initialTheme === "dark"
	)
	const [adminSection, setAdminSection] =
		useState<AdminWorkspaceSection>(initialAdminSection)
	const [prevInitialAdminSection, setPrevInitialAdminSection] =
		useState<AdminWorkspaceSection>(initialAdminSection)
	if (initialAdminSection !== prevInitialAdminSection) {
		setPrevInitialAdminSection(initialAdminSection)
		setAdminSection(initialAdminSection)
	}
	const [selectedStage, setSelectedStage] = useState<"all" | EducationStage>(
		initialSelectedStage
	)
	const [selectedSubject, setSelectedSubject] = useState<"all" | Subject>(
		initialSelectedSubject
	)
	const [selectedConceptId, setSelectedConceptId] = useState<
		string | undefined
	>(initialSelectedConceptId)
	const [isByokDrawerOpen, setIsByokDrawerOpen] = useState(false)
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

	useEffect(() => {
		if (typeof document === "undefined" || typeof window === "undefined") {
			return
		}
		const mediaQuery =
			typeof window.matchMedia === "function"
				? window.matchMedia("(prefers-color-scheme: dark)")
				: undefined
		const applyTheme = () => {
			const isDark =
				theme === "dark" ||
				(theme === "system" && Boolean(mediaQuery?.matches))
			setResolvedDark(isDark)
			document.documentElement.classList.toggle("dark", isDark)
		}
		applyTheme()
		if (theme === "system" && mediaQuery) {
			mediaQuery.addEventListener("change", applyTheme)
			return () => mediaQuery.removeEventListener("change", applyTheme)
		}
		return undefined
	}, [theme])

	useEffect(() => {
		if (typeof window === "undefined") {
			return
		}
		void hydrateConceptCatalogFromRpc(registry)
	}, [registry])

	const viCatalogPacks = AsyncResult.getOrElse(
		conceptCatalogResult,
		() => HIGH_SCHOOL_SEED_PACKS
	)
	const seedPacks =
		locale === "en"
			? mergeConceptCatalogWithSeeds(
					loadStoredCustomConceptPacks(),
					HIGH_SCHOOL_SEED_PACKS_EN
				)
			: viCatalogPacks
	const stageFilteredPacks =
		selectedStage === "all"
			? seedPacks
			: seedPacks.filter((pack) => pack.stage === selectedStage)
	const filteredLearnPacks =
		selectedSubject === "all"
			? stageFilteredPacks
			: stageFilteredPacks.filter((pack) => pack.subject === selectedSubject)
	const activeConcept =
		(selectedConceptId !== undefined
			? (filteredLearnPacks.find(
					(pack) => pack.conceptId === selectedConceptId
				) ?? seedPacks.find((pack) => pack.conceptId === selectedConceptId))
			: undefined) ??
		filteredLearnPacks[0] ??
		seedPacks[0]!
	const adminPreviewExam = draftAdminExam ?? publishedExam

	const selectTab = (tab: AhademyNavTab) => {
		if (onNavigateTab !== undefined) {
			onNavigateTab(tab)
			return
		}
		setActiveTabState(tab)
	}

	const selectAdminSection = (section: AdminWorkspaceSection) => {
		setAdminSection(section)
		onNavigateAdminSection?.(section)
	}

	const visibleCommunityThreads = communityState.threads.filter(
		(item) => !item.thread.isHidden
	)
	const activeProfile =
		studentProgress.profile ??
		createDefaultUserAcademicProfile(studentProgress.summary.userId)
	const isGuestUser = isGuestAcademicProfile(activeProfile)
	const isAdminActor =
		(adminGuardActor?.role === "admin" && adminGuardActor.banned !== true) ||
		(!isGuestUser && activeProfile.accountRole === "admin")
	const visibleNavTabs = NAV_TABS.filter(
		(tab) => tab !== "admin" || isAdminActor
	)

	const adminSectionTitle =
		adminSection === "lessons"
			? "Soạn & Quản lý Bài học"
			: adminSection === "exams"
				? t.admin.sidebarNavExams
				: adminSection === "storage"
					? t.admin.sidebarNavStorage
					: t.admin.sidebarNavModeration

	if (activeTab === "admin") {
		const guardDecision = evaluateAdminRouteGuard(adminGuardActor, locale)
		if (!guardDecision.allowed) {
			return (
				<div
					data-theme={theme}
					className={resolvedDark ? "dark" : undefined}
				>
					<AdminAccessDeniedView
						decision={guardDecision}
						locale={locale}
						onBackToStudent={() => selectTab("learn")}
					/>
				</div>
			)
		}

		return (
			<div
				data-slot="admin-layout"
				data-theme={theme}
				className={`min-h-screen bg-grid-pattern text-foreground ${resolvedDark ? "dark" : ""}`}
			>
				<SidebarProvider defaultOpen={defaultSidebarOpen}>
					<AdminSidebar
						adminSection={adminSection}
						lessonCount={seedPacks.length}
						questionCount={adminPreviewExam?.questions.length ?? 0}
						onSelectSection={selectAdminSection}
						onBackToStudent={() => selectTab("learn")}
					/>

					<SidebarInset className="bg-grid-pattern">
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
							className="w-full flex-1 px-6 py-6"
						>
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
										setSelectedConceptId(conceptIdToOpen)
										selectTab("learn")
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
										savePublishedExamToStorage(chosenExam)
										publishExamToAtoms(registry, chosenExam)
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
				<AuthLoginScreen
					locale={locale}
					onSignInSuccess={(input) => {
						signInUserInAtoms(registry, input)
						selectTab("onboarding")
					}}
					onCancelToGuest={() => selectTab("learn")}
				/>
			</div>
		)
	}

	return (
		<div
			data-slot="app-shell"
			data-theme={theme}
			className={`flex min-h-screen flex-col bg-grid-pattern text-foreground ${resolvedDark ? "dark" : ""}`}
		>
			<header
				data-slot="app-header"
				className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md"
			>
				<div
					data-slot="app-container"
					className={`${SHELL_CONTAINER_CLASS} flex h-14 items-center justify-between gap-3`}
				>
					<div className="flex shrink-0 items-center gap-2.5">
						<button
							type="button"
							onClick={() => selectTab("learn")}
							className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-foreground transition-opacity duration-150 ease-out hover:opacity-80"
						>
							<span className="flex size-7 shrink-0 items-center justify-center rounded border-2 border-primary-border bg-primary font-serif text-xs font-bold text-primary-foreground elevate elevate-primary">
								A
							</span>
							<span>{t.brand.name}</span>
						</button>
					</div>

					<div className="flex shrink-0 items-center gap-2">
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
													<ul className="grid w-72 gap-1 p-1">
														{seedPacks.map((pack) => (
															<li key={pack.conceptId}>
																<NavigationMenuLink
																	href="/"
																	active={
																		isCurrent &&
																		pack.conceptId === activeConcept.conceptId
																	}
																	onClick={(event) => {
																		event.preventDefault()
																		setSelectedConceptId(pack.conceptId)
																		selectTab("learn")
																	}}
																>
																	<div className="space-y-0.5">
																		<div className="text-xs font-semibold text-foreground">
																			{pack.title}
																		</div>
																		<div className="text-[11px] text-muted-foreground">
																			{locale === "en"
																				? pack.subject
																				: SUBJECT_VI_LABELS[pack.subject]}{" "}
																			•{" "}
																			{formatGradeOrTrackLabel(
																				pack.gradeOrTrack,
																				locale
																			)}
																		</div>
																	</div>
																</NavigationMenuLink>
															</li>
														))}
													</ul>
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

						<Button
							type="button"
							size="xs"
							variant={isByokDrawerOpen ? "default" : "secondary"}
							onClick={() => setIsByokDrawerOpen((open) => !open)}
						>
							{t.nav.byok}
						</Button>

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
							className={`flex shrink-0 items-center rounded-full p-0.5 transition-opacity hover:opacity-90 ${activeTab === "settings" ? "ring-2 ring-primary" : ""}`}
						>
							{isGuestUser ? (
								<Avatar className="size-8">
									<Avatar.Fallback
										data-slot="guest-avatar-fallback"
										className="text-xs font-bold text-foreground"
									>
										<svg
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										>
											<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
											<circle cx="12" cy="7" r="4" />
										</svg>
									</Avatar.Fallback>
								</Avatar>
							) : (
								<DressedAvatar
									displayName={activeProfile.displayName}
									frameId={
										computeStudentGamificationState(
											{
												summary: studentProgress.summary,
												mastery: studentProgress.mastery,
												leaderboard: studentProgress.leaderboard,
												mistakeQueue: studentProgress.mistakeQueue ?? [],
												profile: activeProfile,
												...(studentProgress.xpCounters !== undefined
													? { xpCounters: studentProgress.xpCounters }
													: {})
											},
											locale
										).activeFrameId
									}
									accessoryId={
										computeStudentGamificationState(
											{
												summary: studentProgress.summary,
												mastery: studentProgress.mastery,
												leaderboard: studentProgress.leaderboard,
												mistakeQueue: studentProgress.mistakeQueue ?? [],
												profile: activeProfile,
												...(studentProgress.xpCounters !== undefined
													? { xpCounters: studentProgress.xpCounters }
													: {})
											},
											locale
										).activeAccessoryId
									}
									pinnedBadgeId={
										computeStudentGamificationState(
											{
												summary: studentProgress.summary,
												mastery: studentProgress.mastery,
												leaderboard: studentProgress.leaderboard,
												mistakeQueue: studentProgress.mistakeQueue ?? [],
												profile: activeProfile,
												...(studentProgress.xpCounters !== undefined
													? { xpCounters: studentProgress.xpCounters }
													: {})
											},
											locale
										).activePinnedBadgeId
									}
									size="sm"
								/>
							)}
						</button>
					</div>
				</div>
			</header>

			<main
				data-slot="app-container"
				className={`${SHELL_CONTAINER_CLASS} flex-1 space-y-8 py-8`}
			>
				{isByokDrawerOpen && activeTab !== "tutor" && (
					<ByokHomeworkSolverDrawer
						mode="drawer"
						conceptId={activeConcept.conceptId}
						conceptPack={activeConcept}
						onOpenFullPageTutor={() => {
							setIsByokDrawerOpen(false)
							selectTab("tutor")
						}}
						{...buildByokCoachingProps(activeAiRequest, t.byok)}
					/>
				)}

				<div
					key={activeTab}
					data-slot="route-transition-stage"
					data-route-tab={activeTab}
					className="w-full"
				>
					{activeTab === "learn" && (
						<div className="space-y-6">
							<Card
								size="sm"
								data-slot="learn-explorer-bar"
								className="border-2 border-border bg-card/85"
							>
								<CardContent className="space-y-3 py-3">
									<div
										data-slot="learn-stage-filter"
										className="flex flex-wrap items-center gap-1.5 border-b border-border pb-2.5"
									>
										<span className="mr-1 text-xs font-bold uppercase tracking-wide text-foreground">
											{locale === "en" ? "Stage:" : "Cấp học:"}
										</span>
										<Button
											type="button"
											size="xs"
											data-slot="learn-stage-pill"
											variant={
												selectedStage === "all" ? "default" : "secondary"
											}
											onClick={() => {
												setSelectedStage("all")
												setSelectedConceptId(undefined)
											}}
										>
											{locale === "en" ? "All K-12 Stages" : "Tất cả Cấp học"}
										</Button>
										{LEARN_FILTER_STAGES.map((stage) => (
											<Button
												key={stage}
												type="button"
												size="xs"
												data-slot="learn-stage-pill"
												variant={
													selectedStage === stage ? "default" : "secondary"
												}
												onClick={() => {
													setSelectedStage(stage)
													setSelectedConceptId(undefined)
												}}
											>
												{locale === "en"
													? STAGE_EN_LABELS[stage]
													: STAGE_VI_LABELS[stage]}
											</Button>
										))}
									</div>

									<div className="flex flex-wrap items-center justify-between gap-3">
										<div className="flex flex-wrap items-center gap-2">
											<label
												htmlFor="learn-subject-select"
												className="text-xs font-bold uppercase tracking-wide text-foreground"
											>
												{locale === "en" ? "Subject:" : "Chọn môn học:"}
											</label>
											<Select.Root
												value={selectedSubject}
												onValueChange={(nextSubj) => {
													if (nextSubj !== null) {
														setSelectedSubject(nextSubj)
														setSelectedConceptId(undefined)
													}
												}}
											>
												<Select.Trigger
													id="learn-subject-select"
													data-slot="learn-subject-select"
													aria-label={
														locale === "en" ? "Subject" : "Chọn môn học"
													}
													className="h-8 text-xs font-semibold"
												>
													<Select.Value>
														{selectedSubject === "all"
															? locale === "en"
																? "All Subjects (7 STEM)"
																: "Tất cả môn học (7 môn STEM)"
															: locale === "en"
																? selectedSubject
																: SUBJECT_VI_LABELS[selectedSubject]}
													</Select.Value>
													<Select.Icon />
												</Select.Trigger>
												<Select.Portal>
													<Select.Positioner>
														<Select.Popup>
															<Select.List>
																<Select.Item value="all">
																	<Select.ItemText>
																		{locale === "en"
																			? "All Subjects (7 STEM)"
																			: "Tất cả môn học (7 môn STEM)"}
																	</Select.ItemText>
																	<Select.ItemIndicator>✓</Select.ItemIndicator>
																</Select.Item>
																{LEARN_FILTER_SUBJECTS.map((subj) => (
																	<Select.Item key={subj} value={subj}>
																		<Select.ItemText>
																			{locale === "en"
																				? subj
																				: SUBJECT_VI_LABELS[subj]}
																		</Select.ItemText>
																		<Select.ItemIndicator>
																			✓
																		</Select.ItemIndicator>
																	</Select.Item>
																))}
															</Select.List>
														</Select.Popup>
													</Select.Positioner>
												</Select.Portal>
											</Select.Root>
											<Badge variant="secondary">
												{filteredLearnPacks.length}{" "}
												{locale === "en" ? "topics" : "chủ đề"}
											</Badge>
										</div>

										{isAdminActor ? (
											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="open-admin-lesson-builder-btn"
												onClick={() => {
													setAdminSection("lessons")
													selectTab("admin")
												}}
											>
												{locale === "en"
													? "+ Add / Edit Topics (Admin)"
													: "+ Soạn / Sửa Chủ đề (Admin)"}
											</Button>
										) : null}
									</div>

									<div
										data-slot="learn-topic-selector"
										className="flex flex-wrap gap-2"
									>
										{filteredLearnPacks.map((pack) => (
											<Button
												key={pack.conceptId}
												type="button"
												size="xs"
												data-slot="learn-topic-pill"
												variant={
													pack.conceptId === activeConcept.conceptId
														? "default"
														: "secondary"
												}
												onClick={() => {
													setSelectedConceptId(pack.conceptId)
												}}
											>
												{pack.title}
											</Button>
										))}
									</div>
								</CardContent>
							</Card>

							<ConceptReader
								resetKey={activeConcept.conceptId}
								pack={activeConcept}
								onOpenApplications={() => selectTab("applications")}
								onAskAiAboutExercise={(request) => {
									setActiveAiRequest(request)
									setIsByokDrawerOpen(true)
								}}
								onContributeLessonMethod={(contribution) =>
									createCommunityThreadInAtoms(registry, {
										category: "concept_question",
										title: `[Đóng góp Bài học • ${contribution.conceptId}] ${contribution.problemTypeTitle} — ${contribution.methodLabel}`,
										bodyMarkdown: `**Khi nào nên dùng:** ${contribution.whenToUse}\n\n${contribution.solutionStepsMarkdown}`
									})
								}
							/>
						</div>
					)}

					{activeTab === "applications" && (
						<RealWorldApplicationsView
							packs={seedPacks}
							locale={locale}
							isAdmin={isAdminActor}
							initialSelectedConceptId={initialSelectedConceptId}
							onSaveConceptPack={(nextPack) => {
								upsertConceptPackInAtoms(registry, nextPack)
							}}
							onOpenConceptLesson={(conceptIndex) => {
								const chosen = seedPacks[conceptIndex]
								if (chosen !== undefined) {
									setSelectedConceptId(chosen.conceptId)
								}
								selectTab("learn")
							}}
						/>
					)}

					{activeTab === "exam" && (
						<ExamSimulator
							exam={publishedExam}
							isLoading={isAsyncResultLoading(publishedExamResult)}
							isGuest={isGuestUser}
							onOpenAdmin={isAdminActor ? () => selectTab("admin") : undefined}
							onRequireLogin={() => selectTab("login")}
							onAskAiAboutQuestion={(request) => {
								setActiveAiRequest(request)
								setIsByokDrawerOpen(true)
							}}
						/>
					)}

					{activeTab === "progress" && (
						<StudentProgressDashboard
							summary={studentProgress.summary}
							mastery={studentProgress.mastery}
							leaderboard={studentProgress.leaderboard}
							mistakeQueue={studentProgress.mistakeQueue}
							profile={studentProgress.profile}
							xpCounters={studentProgress.xpCounters}
							isLoading={isAsyncResultLoading(studentProgressResult)}
							onOpenConceptRepair={(conceptId) => {
								setSelectedConceptId(conceptId)
								selectTab("learn")
							}}
							onMarkMistakeRepaired={(mistakeId) => {
								markMistakeRepairedInAtoms(registry, mistakeId)
							}}
							onUpdateAvatarDressing={(patch) => {
								updateAvatarDressingInAtoms(registry, patch)
							}}
						/>
					)}

					{activeTab === "community" && (
						<CommunityForum
							threads={visibleCommunityThreads}
							communityAnalogies={communityState.communityAnalogies}
							topExplainers={communityState.topExplainers}
							currentUserProfile={studentProgress.profile}
							currentUserLevel={
								computeStudentGamificationState(
									{
										summary: studentProgress.summary,
										mastery: studentProgress.mastery,
										leaderboard: studentProgress.leaderboard,
										mistakeQueue: studentProgress.mistakeQueue ?? [],
										...(studentProgress.profile !== undefined
											? { profile: studentProgress.profile }
											: {}),
										...(studentProgress.xpCounters !== undefined
											? { xpCounters: studentProgress.xpCounters }
											: {})
									},
									locale
								).level
							}
							endorsedReplyIds={communityState.endorsedReplyIds}
							isLoading={isAsyncResultLoading(communityStateResult)}
							isGuest={isGuestUser}
							onRequireLogin={() => selectTab("login")}
							onCreateThread={(input) =>
								createCommunityThreadInAtoms(registry, input)
							}
							onReplyToThread={(input) =>
								replyToCommunityThreadInAtoms(registry, input)
							}
							onCastHelpfulVote={(targetType, targetId) =>
								castCommunityHelpfulVoteInAtoms(registry, targetType, targetId)
							}
							onEndorseReplyAsTeacher={(replyId) =>
								endorseCommunityReplyAsTeacherInAtoms(registry, replyId)
							}
						/>
					)}

					{activeTab === "tutor" && (
						<ByokHomeworkSolverDrawer
							mode="page"
							conceptId={activeConcept.conceptId}
							conceptPack={activeConcept}
							{...buildByokCoachingProps(activeAiRequest, t.byok)}
						/>
					)}

					{activeTab === "settings" && (
						<UserSettingsScreen
							locale={locale}
							theme={theme}
							profile={activeProfile}
							xpCounters={studentProgress.xpCounters}
							onSaveAcademicProfile={(patch) =>
								updateUserAcademicProfileInAtoms(registry, patch)
							}
							onSubmitTeacherVerification={(input) =>
								requestTeacherVerificationInAtoms(registry, input)
							}
							onOpenLogin={() => selectTab("login")}
							onOpenOnboarding={() => selectTab("onboarding")}
							onSignOut={() => signOutUserInAtoms(registry)}
							onSelectLocale={setLocale}
							onSelectTheme={setTheme}
							onOpenByokDrawer={() => setIsByokDrawerOpen(true)}
						/>
					)}

					{activeTab === "onboarding" && (
						<OnboardingWizardScreen
							locale={locale}
							profile={activeProfile}
							onCompleteStudentOnboarding={(input) => {
								completeUserOnboardingInAtoms(registry, {
									role: "student",
									...input
								})
								selectTab("learn")
							}}
							onCompleteTeacherOnboarding={(input) => {
								completeUserOnboardingInAtoms(registry, {
									role: "teacher",
									...input
								})
								selectTab("learn")
							}}
						/>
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
		</div>
	)
}

export function AhademyAppShell({
	initialTab = "learn",
	initialAdminSection = "exams",
	initialSelectedStage = "all",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialLocale = DEFAULT_LOCALE,
	initialTheme = "light",
	defaultSidebarOpen = true,
	adminGuardActor,
	atomRegistry,
	onNavigateTab,
	onNavigateAdminSection,
	onLocaleChange
}: AhademyAppShellProps) {
	return (
		<AhademyAtomRegistryProvider registry={atomRegistry}>
			<AhademyI18nProvider
				initialLocale={initialLocale}
				onLocaleChange={onLocaleChange}
			>
				<AhademyAppShellBody
					initialTab={initialTab}
					initialAdminSection={initialAdminSection}
					initialSelectedStage={initialSelectedStage}
					initialSelectedSubject={initialSelectedSubject}
					initialSelectedConceptId={initialSelectedConceptId}
					initialTheme={initialTheme}
					defaultSidebarOpen={defaultSidebarOpen}
					adminGuardActor={adminGuardActor}
					onNavigateTab={onNavigateTab}
					onNavigateAdminSection={onNavigateAdminSection}
				/>
			</AhademyI18nProvider>
		</AhademyAtomRegistryProvider>
	)
}
