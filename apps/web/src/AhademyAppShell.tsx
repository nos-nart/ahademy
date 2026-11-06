import {
	HIGH_SCHOOL_SEED_PACKS,
	HIGH_SCHOOL_SEED_PACKS_EN
} from "@ahademy/content-cli"
import {
	computeStudentGamificationState,
	type ConceptPack,
	createDefaultUserAcademicProfile,
	formatAcademicIdentityBadge,
	GRADE_TRACK_EN_LABELS,
	GRADE_TRACK_VI_LABELS,
	type MockExam,
	type QuestionAiCoachingRequest,
	type StudentGradeTrack,
	type Subject,
	SUBJECT_METHODOLOGY_LABELS,
	SUBJECT_METHODOLOGY_LABELS_EN,
	SUBJECT_VI_LABELS,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	type ThreadWithReplies,
	type UserAcademicProfile,
	UserId,
	type XpActivityCounterState
} from "@ahademy/domain"
import {
	Avatar,
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Empty,
	Input,
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	navigationMenuTriggerStyle,
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarInset,
	SidebarMenu,
	SidebarMenuBadge,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarTrigger,
	Skeleton,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	useSidebar,
	VStack
} from "@ahademy/ui"
import { AsyncResult, type AtomRegistry } from "effect/reactivity"
import { useEffect, useState } from "react"
import {
	AdminExamBuilder,
	savePublishedExamToStorage,
	type StoredExamCatalogEntry
} from "./AdminExamBuilder"
import { AdminLessonBuilder } from "./AdminLessonBuilder"
import { ByokHomeworkSolverDrawer } from "./ByokHomeworkSolverDrawer"
import { CommunityForum } from "./CommunityForum"
import { ConceptReader } from "./ConceptReader"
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
	type ModerationUserAccountEntry,
	publishExamToAtoms,
	removeExamFromAtoms,
	replyToCommunityThreadInAtoms,
	requestTeacherVerificationInAtoms,
	reviewTeacherVerificationInAtoms,
	toggleCommunityThreadHiddenInAtoms,
	unbanUserAccountInAtoms,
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

export type AhademyNavTab =
	| "learn"
	| "applications"
	| "exam"
	| "progress"
	| "community"
	| "admin"
	| "settings"

export type AhademyTheme = "light" | "dark" | "system"
export type AdminWorkspaceSection =
	| "lessons"
	| "exams"
	| "storage"
	| "moderation"

export interface AhademyAppShellProps {
	readonly initialTab?: AhademyNavTab | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialLocale?: AhademyLocale | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly atomRegistry?: AtomRegistry.AtomRegistry | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
	readonly onLocaleChange?: ((locale: AhademyLocale) => void) | undefined
}

type PrimaryNavTab =
	| "learn"
	| "applications"
	| "exam"
	| "progress"
	| "community"
	| "admin"

const NAV_TABS: ReadonlyArray<PrimaryNavTab> = [
	"learn",
	"applications",
	"exam",
	"progress",
	"community",
	"admin"
]

export const SHELL_CONTAINER_CLASS = "mx-auto w-full max-w-6xl px-6"

export function AhademyFooter({
	activeTab,
	theme,
	onSelectTab,
	onSelectTheme
}: {
	readonly activeTab: AhademyNavTab
	readonly theme: AhademyTheme
	readonly onSelectTab: (tab: AhademyNavTab) => void
	readonly onSelectTheme: (theme: AhademyTheme) => void
}) {
	const { locale, setLocale, t } = useI18n()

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
							{NAV_TABS.map((tab) => (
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

function AdminSidebar({
	adminSection,
	lessonCount,
	questionCount,
	onSelectSection,
	onBackToStudent
}: {
	readonly adminSection: AdminWorkspaceSection
	readonly lessonCount: number
	readonly questionCount: number
	readonly onSelectSection: (section: AdminWorkspaceSection) => void
	readonly onBackToStudent: () => void
}) {
	const { t } = useI18n()
	const { state } = useSidebar()
	const isCollapsed = state === "collapsed"

	return (
		<Sidebar collapsible="icon" data-slot="admin-sidebar">
			<SidebarHeader data-slot="admin-sidebar-header" className="h-14">
				{isCollapsed ? (
					<div className="flex w-full items-center justify-center">
						<span
							title={`${t.brand.name} Admin • Studio`}
							className="flex size-8 shrink-0 items-center justify-center rounded border-2 border-primary-border bg-primary font-serif text-xs font-bold text-primary-foreground elevate elevate-primary"
						>
							A
						</span>
					</div>
				) : (
					<div className="flex w-full items-center justify-between gap-2">
						<div className="flex items-center gap-2 overflow-hidden">
							<span className="flex size-7 shrink-0 items-center justify-center rounded border-2 border-primary-border bg-primary font-serif text-xs font-bold text-primary-foreground elevate elevate-primary">
								A
							</span>
							<span className="truncate font-serif text-sm font-bold tracking-tight text-foreground">
								{t.brand.name} Admin
							</span>
						</div>
						<Badge variant="secondary" className="shrink-0">
							Studio
						</Badge>
					</div>
				)}
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup>
					{!isCollapsed ? (
						<SidebarGroupLabel>
							{t.admin.sidebarGroupWorkspace}
						</SidebarGroupLabel>
					) : null}
					<SidebarGroupContent>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton
									data-slot="admin-nav-lessons"
									isActive={adminSection === "lessons"}
									tooltip="Soạn & Quản lý Bài học"
									onClick={() => onSelectSection("lessons")}
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="size-4 shrink-0"
										aria-hidden="true"
									>
										<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
									</svg>
									{!isCollapsed ? (
										<>
											<span className="truncate">
												Soạn & Quản lý Bài học
											</span>
											<SidebarMenuBadge>{lessonCount}</SidebarMenuBadge>
										</>
									) : null}
								</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton
									isActive={adminSection === "exams"}
									tooltip={t.admin.sidebarNavExams}
									onClick={() => onSelectSection("exams")}
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="size-4 shrink-0"
										aria-hidden="true"
									>
										<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
										<path d="M14 2v4a2 2 0 0 0 2 2h4" />
										<path d="M10 9H8" />
										<path d="M16 13H8" />
										<path d="M16 17H8" />
									</svg>
									{!isCollapsed ? (
										<>
											<span className="truncate">
												{t.admin.sidebarNavExams}
											</span>
											<SidebarMenuBadge>{questionCount}</SidebarMenuBadge>
										</>
									) : null}
								</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton
									isActive={adminSection === "storage"}
									tooltip={t.admin.sidebarNavStorage}
									onClick={() => onSelectSection("storage")}
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="size-4 shrink-0"
										aria-hidden="true"
									>
										<line x1="22" x2="2" y1="12" y2="12" />
										<path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
										<line x1="6" x2="6.01" y1="16" y2="16" />
										<line x1="10" x2="10.01" y1="16" y2="16" />
									</svg>
									{!isCollapsed ? (
										<>
											<span className="truncate">
												{t.admin.sidebarNavStorage}
											</span>
											<SidebarMenuBadge>R2</SidebarMenuBadge>
										</>
									) : null}
								</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton
									isActive={adminSection === "moderation"}
									tooltip={t.admin.sidebarNavModeration}
									onClick={() => onSelectSection("moderation")}
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="size-4 shrink-0"
										aria-hidden="true"
									>
										<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
										<path d="M12 8v4" />
										<path d="M12 16h.01" />
									</svg>
									{!isCollapsed ? (
										<span className="truncate">
											{t.admin.sidebarNavModeration}
										</span>
									) : null}
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>

			<SidebarFooter>
				{isCollapsed ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						aria-label={t.admin.sidebarBackToStudent}
						title={t.admin.sidebarBackToStudent}
						className="size-8 p-0"
						onClick={onBackToStudent}
					>
						←
					</Button>
				) : (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						className="w-full justify-start"
						onClick={onBackToStudent}
					>
						<span className="truncate">{t.admin.sidebarBackToStudent}</span>
					</Button>
				)}
			</SidebarFooter>
		</Sidebar>
	)
}

const TAB_HREFS: Record<AhademyNavTab, string> = {
	learn: "/",
	applications: "/applications",
	exam: "/exam",
	progress: "/progress",
	community: "/community",
	admin: "/admin",
	settings: "/settings"
}

const APPLICATION_FILTER_SUBJECTS: ReadonlyArray<Subject> = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"informatics"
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

function RealWorldApplicationsView({
	packs,
	locale,
	onOpenConceptLesson
}: {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly locale: AhademyLocale
	readonly onOpenConceptLesson: (conceptIndex: number) => void
}) {
	const [selectedSubject, setSelectedSubject] = useState<Subject | "all">("all")

	const filteredPacks = packs
		.map((pack, index) => ({ pack, index }))
		.filter(
			(item) =>
				selectedSubject === "all" || item.pack.subject === selectedSubject
		)

	return (
		<section
			aria-label={
				locale === "en"
					? "Real-World STEM Applications"
					: "Ứng dụng thực tế & Ẩn dụ STEM"
			}
			data-slot="real-world-applications-screen"
			className="w-full space-y-6"
		>
			<header className="space-y-3">
				<div className="space-y-1">
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						{locale === "en"
							? "Real-World STEM Applications & Everyday Analogies"
							: "Ứng dụng Thực tế & Hình ảnh Ẩn dụ Đời thường"}
					</h1>
					<p className="text-sm text-muted-foreground">
						{locale === "en"
							? "Explore how formulas and algorithms from Math, Physics, Chemistry, Biology, and Informatics solve real engineering, medical, and daily problems."
							: "Khám phá cách các định luật Toán học, Vật lí, Hóa học, Sinh học và Tin học vận hành trong kỹ thuật, y sinh và đời sống trước khi bước vào rèn tư duy giải bài tập."}
					</p>
				</div>

				<div
					data-slot="applications-subject-filter"
					className="flex flex-wrap gap-2"
				>
					<Button
						type="button"
						size="xs"
						variant={selectedSubject === "all" ? "default" : "secondary"}
						onClick={() => setSelectedSubject("all")}
					>
						{locale === "en" ? "All Subjects" : "Tất cả môn học"}
					</Button>
					{APPLICATION_FILTER_SUBJECTS.map((subj) => (
						<Button
							key={subj}
							type="button"
							size="xs"
							variant={selectedSubject === subj ? "default" : "secondary"}
							onClick={() => setSelectedSubject(subj)}
						>
							{locale === "en" ? subj : SUBJECT_VI_LABELS[subj]}
						</Button>
					))}
				</div>
			</header>

			<div className="grid gap-5 md:grid-cols-2">
				{filteredPacks.map(({ pack, index }) => (
					<Card
						key={pack.conceptId}
						data-slot="real-world-application-card"
						className="border-2 border-border"
					>
						<CardHeader className="space-y-2">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="secondary">
									{locale === "en"
										? pack.subject
										: SUBJECT_VI_LABELS[pack.subject]}
								</Badge>
								<Badge variant="outline">{pack.gradeOrTrack}</Badge>
							</div>
							<CardTitle>{pack.title}</CardTitle>
							<CardDescription>
								{locale === "en"
									? SUBJECT_METHODOLOGY_LABELS_EN[pack.subject]
									: SUBJECT_METHODOLOGY_LABELS[pack.subject]}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-1.5 rounded border border-border bg-muted/20 p-3">
								<p className="text-xs font-bold uppercase tracking-wide text-primary">
									{locale === "en"
										? "1. Real-World Engineering & Life Hook"
										: "1. Ứng dụng thực tế trong đời sống & kỹ thuật"}
								</p>
								<p className="text-sm font-semibold text-foreground">
									{pack.realWorldHook.phenomenonQuestion}
								</p>
								<div className="text-xs text-muted-foreground">
									<StemMarkdownRenderer
										markdown={pack.realWorldHook.explanationMarkdown}
									/>
								</div>
							</div>

							<div className="space-y-1.5 rounded border border-border bg-muted/15 p-3">
								<p className="text-xs font-bold uppercase tracking-wide text-foreground">
									{locale === "en"
										? "2. Everyday Analogy"
										: "2. Hiểu đơn giản qua hình ảnh quen thuộc"}
								</p>
								<p className="text-sm font-semibold text-foreground">
									{pack.analogyBlock.title}
								</p>
								<div className="text-xs text-muted-foreground">
									<StemMarkdownRenderer
										markdown={pack.analogyBlock.bodyMarkdown}
									/>
								</div>
							</div>

							<div className="flex justify-end pt-1">
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="application-to-lesson-btn"
									onClick={() => onOpenConceptLesson(index)}
								>
									{locale === "en"
										? "Practice Problem-Solving Lesson →"
										: "Rèn tư duy giải bài tập chủ đề này →"}
								</Button>
							</div>
						</CardContent>
					</Card>
				))}
			</div>
		</section>
	)
}

function AdminStorageCatalogView({
	catalogEntries,
	activeExamId,
	isLoading = false,
	onGoToExamBuilder,
	onActivateExam,
	onEditExamInBuilder,
	onDeleteExam
}: {
	readonly catalogEntries: ReadonlyArray<StoredExamCatalogEntry>
	readonly activeExamId: string | null
	readonly isLoading?: boolean | undefined
	readonly onGoToExamBuilder: () => void
	readonly onActivateExam: (exam: MockExam) => void
	readonly onEditExamInBuilder: (exam: MockExam) => void
	readonly onDeleteExam: (examId: string) => void
}) {
	return (
		<section
			aria-label="Kho đề thi R2 / RustFS"
			data-slot="admin-storage-view"
			className="space-y-6"
		>
			<header className="space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">Cloudflare R2 / RustFS</Badge>
					<Badge variant="outline">PostgreSQL exams_index</Badge>
				</div>
				<h1 className="text-2xl font-bold tracking-tight">
					Kho lưu trữ đề thi & Gói hình ảnh WebP (R2 / RustFS)
				</h1>
				<p className="text-sm text-muted-foreground">
					Mỗi đề thi sau khi nhập từ tệp .docx và nén ảnh sang WebP được lưu
					dưới dạng gói JSON bất biến trên R2 / RustFS, đồng thời đối chiếu mã
					định danh duy nhất (<code className="font-mono">ExamId</code>) trong
					cơ sở dữ liệu để chống trùng lặp.
				</p>
			</header>

			{isLoading ? (
				<div
					data-slot="admin-storage-loading-skeleton"
					className="space-y-3 rounded-lg border-2 border-border bg-card p-6"
				>
					<Skeleton className="h-6 w-56" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			) : catalogEntries.length === 0 ? (
				<Empty
					data-slot="admin-storage-empty"
					title="Kho lưu trữ R2 / RustFS đang trống"
					description="Chưa có gói đề thi JSON/WebP nào được xuất bản lên hệ thống. Hãy nhập tệp .docx và nhấn Xuất bản đề thi để lưu vào kho R2."
					actions={
						<Button type="button" size="sm" onClick={onGoToExamBuilder}>
							Đi tới Nhập & Xuất bản đề thi
						</Button>
					}
				/>
			) : (
				<Card size="sm" className="border-2 border-border">
					<CardHeader>
						<CardTitle>
							Danh mục đề thi đã lưu ({catalogEntries.length} đề thi)
						</CardTitle>
						<CardDescription>
							Kiểm tra trạng thái xuất bản, đường dẫn đối tượng R2 và chuyển đổi
							nhanh đề thi đang mở trên màn hình học sinh (/exam).
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Mã định danh (ExamId)</TableHead>
									<TableHead>Tiêu đề đề thi</TableHead>
									<TableHead>Môn</TableHead>
									<TableHead>Số câu</TableHead>
									<TableHead>Đường dẫn R2 / RustFS</TableHead>
									<TableHead>Trạng thái</TableHead>
									<TableHead>Thao tác</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{catalogEntries.map((entry) => {
									const isCurrentPublic = entry.exam.examId === activeExamId
									return (
										<TableRow
											key={entry.exam.examId}
											data-slot="storage-catalog-row"
										>
											<TableCell className="font-mono text-xs font-semibold">
												{entry.exam.examId}
											</TableCell>
											<TableCell className="font-medium">
												{entry.exam.title}
											</TableCell>
											<TableCell>
												<Badge variant="secondary">
													{SUBJECT_VI_LABELS[entry.exam.subject]}
												</Badge>
											</TableCell>
											<TableCell>
												{entry.exam.questions.length} câu (v{entry.exam.version}
												)
											</TableCell>
											<TableCell className="font-mono text-xs text-muted-foreground">
												{entry.r2Key}
											</TableCell>
											<TableCell>
												{isCurrentPublic ? (
													<Badge variant="default">Đang mở công khai</Badge>
												) : (
													<Badge variant="outline">Đã lưu kho R2</Badge>
												)}
											</TableCell>
											<TableCell>
												<div className="flex flex-wrap items-center gap-1.5">
													<Button
														type="button"
														size="xs"
														variant={isCurrentPublic ? "secondary" : "default"}
														data-slot="storage-activate-exam"
														onClick={() => onActivateExam(entry.exam)}
													>
														{isCurrentPublic
															? "Mở phòng thi (/exam)"
															: "Chọn hiển thị công khai"}
													</Button>
													<Button
														type="button"
														size="xs"
														variant="outline"
														onClick={() => onEditExamInBuilder(entry.exam)}
													>
														Sửa đáp án
													</Button>
													<Button
														type="button"
														size="xs"
														variant="outline"
														data-slot="storage-delete-exam"
														onClick={() => onDeleteExam(entry.exam.examId)}
													>
														Xóa
													</Button>
												</div>
											</TableCell>
										</TableRow>
									)
								})}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}
		</section>
	)
}

function AdminModerationView({
	threads,
	users,
	teacherVerificationRequests = [],
	isLoading = false,
	onToggleThreadHidden,
	onBanUser,
	onUnbanUser,
	onReviewTeacherVerification
}: {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly users: ReadonlyArray<ModerationUserAccountEntry>
	readonly teacherVerificationRequests?:
		| ReadonlyArray<TeacherVerificationRequestRecord>
		| undefined
	readonly isLoading?: boolean | undefined
	readonly onToggleThreadHidden: (
		threadId: ThreadId,
		nextHidden: boolean
	) => void
	readonly onBanUser: (input: {
		readonly userId: string
		readonly banReason: string
		readonly hideUserContributions: boolean
	}) => void
	readonly onUnbanUser: (userId: string) => void
	readonly onReviewTeacherVerification?:
		| ((input: {
				readonly targetUserId: UserId
				readonly decision: TeacherVerificationDecision
				readonly reviewNote?: string | undefined
		  }) => void)
		| undefined
}) {
	const [targetUserId, setTargetUserId] = useState("")
	const [banReason, setBanReason] = useState("")
	const [hideContributions, setHideContributions] = useState(true)
	const [rpcStatusBanner, setRpcStatusBanner] = useState<string | null>(null)

	const handleBanSubmit = () => {
		const trimmedUser = targetUserId.trim()
		const trimmedReason =
			banReason.trim() || "Vi phạm quy tắc thảo luận cộng đồng"
		if (trimmedUser.length === 0) {
			return
		}
		onBanUser({
			userId: trimmedUser,
			banReason: trimmedReason,
			hideUserContributions: hideContributions
		})
		setRpcStatusBanner(
			`Đã thực thi RPC BanUserAccount cho tài khoản "${trimmedUser}".`
		)
		setTargetUserId("")
		setBanReason("")
	}

	if (isLoading) {
		return (
			<section
				aria-label="Kiểm duyệt & Cấm tài khoản"
				data-slot="admin-moderation-loading-skeleton"
				className="space-y-6"
			>
				<Skeleton className="h-8 w-80" />
				<Skeleton className="h-44 w-full" />
				<Skeleton className="h-52 w-full" />
			</section>
		)
	}

	return (
		<section
			aria-label="Kiểm duyệt & Cấm tài khoản"
			data-slot="admin-moderation-view"
			className="space-y-6"
		>
			<header className="space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">RPC: UpdateCommunityPost</Badge>
					<Badge variant="outline">
						RPC: BanUserAccount / UnbanUserAccount
					</Badge>
				</div>
				<h1 className="text-2xl font-bold tracking-tight">
					Kiểm duyệt nội dung & Quản lý khóa tài khoản
				</h1>
				<p className="text-sm text-muted-foreground">
					Ẩn bài viết vi phạm hoặc khóa tài khoản spam. Mọi thao tác được đồng
					bộ trực tiếp qua tuyến <code className="font-mono">/rpc</code> và cập
					nhật tức thì trên trang Cộng đồng (/community).
				</p>
			</header>

			{rpcStatusBanner !== null ? (
				<div
					role="status"
					data-slot="moderation-rpc-status"
					className="rounded-md border-2 border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground"
				>
					{rpcStatusBanner}
				</div>
			) : null}

			<Card size="sm" className="border-2 border-border">
				<CardHeader>
					<CardTitle>
						Kiểm duyệt chủ đề thảo luận cộng đồng ({threads.length} chủ đề)
					</CardTitle>
					<CardDescription>
						Ẩn hoặc khôi phục hiển thị các câu hỏi trên diễn đàn học sinh thông
						qua <code className="font-mono">UpdateCommunityPostRpc</code>.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{threads.length === 0 ? (
						<Empty
							data-slot="admin-moderation-threads-empty"
							title="Chưa có chủ đề thảo luận nào cần kiểm duyệt"
							description="Các câu hỏi và bình luận mới từ học sinh trên trang Cộng đồng sẽ xuất hiện tại đây."
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Mã bài viết</TableHead>
									<TableHead>Tác giả</TableHead>
									<TableHead>Tiêu đề & Nội dung</TableHead>
									<TableHead>Trạng thái hiển thị</TableHead>
									<TableHead>Hành động kiểm duyệt</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{threads.map(({ thread }) => (
									<TableRow
										key={thread.threadId}
										data-slot="moderation-thread-row"
									>
										<TableCell className="font-mono text-xs">
											{thread.threadId}
										</TableCell>
										<TableCell className="font-mono text-xs font-semibold">
											{thread.authorId}
										</TableCell>
										<TableCell>
											<div className="space-y-0.5">
												<p className="font-semibold text-foreground">
													{thread.title}
												</p>
												<p className="line-clamp-1 text-xs text-muted-foreground">
													{thread.bodyMarkdown}
												</p>
											</div>
										</TableCell>
										<TableCell>
											{thread.isHidden ? (
												<Badge
													variant="outline"
													data-slot="thread-hidden-badge"
												>
													Chờ duyệt / Đã ẩn (Kiểm duyệt)
												</Badge>
											) : (
												<Badge variant="default">Hiển thị công khai</Badge>
											)}
										</TableCell>
										<TableCell>
											<Button
												type="button"
												size="xs"
												variant={thread.isHidden ? "default" : "secondary"}
												data-slot="moderate-toggle-post"
												onClick={() => {
													const nextHidden = !thread.isHidden
													onToggleThreadHidden(thread.threadId, nextHidden)
													setRpcStatusBanner(
														nextHidden
															? `Đã ẩn bài viết "${thread.title}" khỏi trang Cộng đồng.`
															: `Đã duyệt hiển thị công khai bài viết "${thread.title}".`
													)
												}}
											>
												{thread.isHidden
													? "Duyệt hiển thị công khai"
													: "Ẩn bài viết (Kiểm duyệt)"}
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			<Card size="sm" className="border-2 border-border">
				<CardHeader>
					<CardTitle>Cấm hoặc mở khóa tài khoản người dùng</CardTitle>
					<CardDescription>
						Thực thi <code className="font-mono">BanUserAccountRpc</code> kèm lý
						do khóa và tùy chọn ẩn toàn bộ bài đăng của tài khoản vi phạm.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 rounded-md border border-border bg-muted/20 p-3 sm:grid-cols-3">
						<div className="space-y-1">
							<label
								htmlFor="moderation-ban-user-id"
								className="text-xs font-semibold text-foreground"
							>
								Mã tài khoản (UserId)
							</label>
							<Input
								id="moderation-ban-user-id"
								data-slot="ban-user-id-input"
								placeholder="Ví dụ: student-minh"
								value={targetUserId}
								onChange={(e) => setTargetUserId(e.target.value)}
							/>
						</div>
						<div className="space-y-1 sm:col-span-2">
							<label
								htmlFor="moderation-ban-reason"
								className="text-xs font-semibold text-foreground"
							>
								Lý do cấm tài khoản
							</label>
							<div className="flex flex-wrap items-center gap-2">
								<Input
									id="moderation-ban-reason"
									data-slot="ban-reason-input"
									className="flex-1"
									placeholder="Nhập lý do vi phạm (spam, quảng cáo, ngôn từ không phù hợp...)"
									value={banReason}
									onChange={(e) => setBanReason(e.target.value)}
								/>
								<Button
									type="button"
									size="sm"
									variant="default"
									data-slot="ban-user-submit-button"
									onClick={handleBanSubmit}
								>
									Cấm tài khoản
								</Button>
							</div>
							<label className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">
								<input
									type="checkbox"
									checked={hideContributions}
									onChange={(e) => setHideContributions(e.target.checked)}
								/>
								<span>
									Đồng thời ẩn toàn bộ câu hỏi và bình luận của tài khoản này
								</span>
							</label>
						</div>
					</div>

					{users.length === 0 ? (
						<Empty
							data-slot="admin-moderation-users-empty"
							title="Chưa có tài khoản nào trong danh sách khóa"
							description="Nhập mã tài khoản ở biểu mẫu phía trên để thực thi lệnh cấm khi phát hiện vi phạm."
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Tài khoản</TableHead>
									<TableHead>Email</TableHead>
									<TableHead>Trạng thái</TableHead>
									<TableHead>Lý do / Ghi chú</TableHead>
									<TableHead>Thao tác</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{users.map((user) => (
									<TableRow key={user.userId} data-slot="moderation-user-row">
										<TableCell>
											<div className="font-semibold text-foreground">
												{user.displayName}
											</div>
											<div className="font-mono text-xs text-muted-foreground">
												{user.userId}
											</div>
										</TableCell>
										<TableCell className="text-xs text-muted-foreground">
											{user.email}
										</TableCell>
										<TableCell>
											{user.isBanned ? (
												<Badge variant="outline" data-slot="user-banned-badge">
													Đã khóa tài khoản
												</Badge>
											) : (
												<Badge variant="default">Đang hoạt động</Badge>
											)}
										</TableCell>
										<TableCell className="text-xs text-muted-foreground">
											{user.banReason ?? "Không có vi phạm"}
										</TableCell>
										<TableCell>
											{user.isBanned ? (
												<Button
													type="button"
													size="xs"
													variant="secondary"
													data-slot="unban-user-button"
													onClick={() => {
														onUnbanUser(user.userId)
														setRpcStatusBanner(
															`Đã thực thi RPC UnbanUserAccount để mở khóa "${user.userId}".`
														)
													}}
												>
													Mở khóa tài khoản
												</Button>
											) : (
												<Button
													type="button"
													size="xs"
													variant="outline"
													data-slot="quick-ban-user-button"
													onClick={() => {
														onBanUser({
															userId: user.userId,
															banReason: "Vi phạm nội quy thảo luận cộng đồng",
															hideUserContributions: true
														})
														setRpcStatusBanner(
															`Đã thực thi RPC BanUserAccount cho tài khoản "${user.userId}".`
														)
													}}
												>
													Cấm tài khoản
												</Button>
											)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			<Card
				size="sm"
				data-slot="admin-teacher-verification-card"
				className="border-2 border-border"
			>
				<CardHeader>
					<CardTitle>
						Duyệt Xác thực Tài khoản Giáo viên (
						{teacherVerificationRequests.length} hồ sơ)
					</CardTitle>
					<CardDescription>
						Xác minh hồ sơ trường THPT, môn giảng dạy và email công vụ qua{" "}
						<code className="font-mono">ReviewTeacherVerificationRpc</code>{" "}
						trước khi cấp huy hiệu <strong>Giáo viên Xác thực ✓</strong> và
						quyền vinh danh lời giải trên Cộng đồng.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{teacherVerificationRequests.length === 0 ? (
						<Empty
							data-slot="admin-teacher-verification-empty"
							title="Chưa có yêu cầu xác thực Giáo viên nào đang chờ duyệt"
							description="Khi giáo viên gửi hồ sơ xác thực tại trang Cài đặt (/settings), yêu cầu sẽ xuất hiện tại đây để Quản trị viên kiểm tra."
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Giáo viên & Email</TableHead>
									<TableHead>Trường THPT & Bộ môn</TableHead>
									<TableHead>Minh chứng công tác</TableHead>
									<TableHead>Trạng thái xác thực</TableHead>
									<TableHead>Thao tác của Admin</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{teacherVerificationRequests.map((req) => (
									<TableRow
										key={req.userId}
										data-slot="teacher-verification-row"
									>
										<TableCell>
											<div className="font-semibold text-foreground">
												{req.displayName}
											</div>
											<div className="text-xs text-muted-foreground">
												{req.email}
											</div>
										</TableCell>
										<TableCell className="text-xs">
											<div className="font-semibold text-foreground">
												{req.schoolName}
											</div>
											<div className="text-muted-foreground">
												{req.focusSubjects
													.map((s) => SUBJECT_VI_LABELS[s])
													.join(", ")}
											</div>
										</TableCell>
										<TableCell className="text-xs text-muted-foreground">
											{req.credentialNote}
										</TableCell>
										<TableCell>
											{req.status === "verified" ? (
												<Badge
													variant="default"
													data-slot="admin-teacher-status-badge"
												>
													Đã cấp tích xanh Giáo viên ✓
												</Badge>
											) : req.status === "rejected" ? (
												<Badge
													variant="outline"
													data-slot="admin-teacher-status-badge"
												>
													Đã từ chối
												</Badge>
											) : (
												<Badge
													variant="secondary"
													data-slot="admin-teacher-status-badge"
												>
													Chờ Admin duyệt
												</Badge>
											)}
										</TableCell>
										<TableCell>
											<div className="flex flex-wrap items-center gap-1.5">
												<Button
													type="button"
													size="xs"
													variant="default"
													data-slot="approve-teacher-verification-btn"
													onClick={() => {
														onReviewTeacherVerification?.({
															targetUserId: req.userId,
															decision: "verified",
															reviewNote:
																"Đã đối chiếu hồ sơ trường THPT và email công vụ."
														})
														setRpcStatusBanner(
															`Đã duyệt cấp huy hiệu Giáo viên Xác thực ✓ cho "${req.displayName}".`
														)
													}}
												>
													Duyệt cấp tích xanh ✓
												</Button>
												<Button
													type="button"
													size="xs"
													variant="outline"
													data-slot="reject-teacher-verification-btn"
													onClick={() => {
														onReviewTeacherVerification?.({
															targetUserId: req.userId,
															decision: "rejected",
															reviewNote:
																"Chưa đủ thông tin xác minh đơn vị công tác."
														})
														setRpcStatusBanner(
															`Đã từ chối yêu cầu xác thực Giáo viên của "${req.displayName}".`
														)
													}}
												>
													Từ chối
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</section>
	)
}

const PROFILE_FOCUS_SUBJECTS: ReadonlyArray<Subject> = [
	"math",
	"physics",
	"chemistry"
]

function UserSettingsScreen({
	locale,
	theme,
	profile,
	xpCounters,
	onSaveAcademicProfile,
	onSubmitTeacherVerification,
	onSelectLocale,
	onSelectTheme,
	onOpenByokDrawer
}: {
	readonly locale: AhademyLocale
	readonly theme: AhademyTheme
	readonly profile: UserAcademicProfile
	readonly xpCounters?: XpActivityCounterState | undefined
	readonly onSaveAcademicProfile: (patch: {
		readonly displayName: string
		readonly gradeOrTrack: StudentGradeTrack
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
	}) => void
	readonly onSubmitTeacherVerification: (input: {
		readonly displayName: string
		readonly email: string
		readonly schoolName: string
		readonly focusSubjects: ReadonlyArray<Subject>
		readonly credentialNote: string
	}) => void
	readonly onSelectLocale: (locale: AhademyLocale) => void
	readonly onSelectTheme: (theme: AhademyTheme) => void
	readonly onOpenByokDrawer: () => void
}) {
	const { t } = useI18n()
	const [draftName, setDraftName] = useState(profile.displayName)
	const [draftGrade, setDraftGrade] = useState<StudentGradeTrack>(
		profile.gradeOrTrack
	)
	const [draftSchool, setDraftSchool] = useState(profile.schoolName)
	const [draftSubjects, setDraftSubjects] = useState<ReadonlyArray<Subject>>(
		profile.focusSubjects.length > 0 ? profile.focusSubjects : ["math"]
	)
	const [draftTeacherEmail, setDraftTeacherEmail] = useState(profile.email)
	const [draftCredentialNote, setDraftCredentialNote] = useState(
		profile.verificationCredentialNote ?? ""
	)
	const [profileStatusMessage, setProfileStatusMessage] = useState<
		string | null
	>(null)

	const gamification = computeStudentGamificationState(
		{
			summary: EMPTY_PROGRESS_VIEW_DATA.summary,
			mastery: [],
			leaderboard: [],
			mistakeQueue: [],
			profile,
			...(xpCounters !== undefined ? { xpCounters } : {})
		},
		locale
	)
	const identityBadge = formatAcademicIdentityBadge(
		profile,
		gamification.level,
		locale
	)

	const toggleDraftSubject = (subj: Subject) => {
		setDraftSubjects((prev) => {
			if (prev.includes(subj)) {
				return prev.length > 1 ? prev.filter((item) => item !== subj) : prev
			}
			return [...prev, subj]
		})
	}

	return (
		<section
			aria-label={
				locale === "en" ? "User Settings" : "Cài đặt tài khoản & Giao diện"
			}
			data-slot="user-settings-screen"
			className="w-full space-y-6"
		>
			<header className="space-y-1">
				<h1 className="text-2xl font-bold tracking-tight">
					{locale === "en"
						? "Account & Display Settings"
						: "Cài đặt Tài khoản & Giao diện"}
				</h1>
				<p className="text-sm text-muted-foreground">
					{locale === "en"
						? "Manage your guest profile, color theme, interface language, and browser-local BYOK Gemini AI key."
						: "Quản lý hồ sơ người dùng, chế độ giao diện Sáng / Tối, ngôn ngữ hiển thị và khóa API Gia sư AI (BYOK)."}
				</p>
			</header>

			{profileStatusMessage !== null ? (
				<div
					role="status"
					data-slot="academic-profile-saved-banner"
					className="rounded-md border-2 border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground"
				>
					{profileStatusMessage}
				</div>
			) : null}

			<Card size="sm" className="border-2 border-border">
				<CardHeader className="flex flex-row items-center gap-4">
					<Avatar className="size-12">
						<Avatar.Fallback className="text-sm font-bold">
							{profile.displayName.slice(0, 2).toUpperCase() || "KH"}
						</Avatar.Fallback>
					</Avatar>
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<CardTitle>{profile.displayName}</CardTitle>
							<Badge
								variant={
									profile.accountRole === "teacher" &&
									profile.teacherVerificationStatus === "verified"
										? "default"
										: "secondary"
								}
								data-slot="settings-identity-badge"
							>
								{identityBadge}
							</Badge>
							<Badge variant="outline">
								{gamification.totalXp} XP • {gamification.unlockedBadgeCount}/
								{gamification.badges.length}{" "}
								{locale === "en" ? "Badges" : "Huy hiệu"}
							</Badge>
						</div>
						<CardDescription>
							{locale === "en"
								? "Your exam progress and Gemini API key are saved locally on this browser."
								: "Tiến độ làm đề thi và khóa Gemini API đang được lưu trữ an toàn ngay trên trình duyệt của bạn."}
						</CardDescription>
					</div>
				</CardHeader>
			</Card>

			<Card
				size="sm"
				data-slot="academic-profile-settings-card"
				className="border-2 border-border"
			>
				<CardHeader>
					<CardTitle>
						{locale === "en"
							? "Student & Educator Academic Profile"
							: "Hồ sơ Học tập (Khối lớp, Trường THPT & Tổ hợp môn)"}
					</CardTitle>
					<CardDescription>
						{locale === "en"
							? "Customize your grade track, school name, and target STEM subjects shown on your Progress & Community badges."
							: "Cập nhật họ tên, khối lớp (Lớp 10/11/12/Ôn thi ĐH), trường THPT và môn trọng tâm để cá nhân hóa lộ trình học và huy hiệu Cộng đồng."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 sm:grid-cols-3">
						<div className="space-y-1">
							<label
								htmlFor="settings-profile-name"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "Display Name" : "Họ và tên hiển thị"}
							</label>
							<Input
								id="settings-profile-name"
								data-slot="profile-display-name-input"
								value={draftName}
								onChange={(e) => setDraftName(e.currentTarget.value)}
								placeholder="Ví dụ: Nguyễn Minh Anh"
							/>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="settings-profile-grade"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "Grade / Track" : "Khối lớp / Lộ trình"}
							</label>
							<select
								id="settings-profile-grade"
								data-slot="profile-grade-select"
								value={draftGrade}
								onChange={(e) =>
									setDraftGrade(e.target.value as StudentGradeTrack)
								}
								className="h-9 w-full rounded border-2 border-border bg-background px-2.5 text-xs font-semibold text-foreground"
							>
								{(
									[
										"grade_10",
										"grade_11",
										"grade_12",
										"university_prep"
									] as const
								).map((grade) => (
									<option key={grade} value={grade}>
										{locale === "en"
											? GRADE_TRACK_EN_LABELS[grade]
											: GRADE_TRACK_VI_LABELS[grade]}
									</option>
								))}
							</select>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="settings-profile-school"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en" ? "High School" : "Trường THPT"}
							</label>
							<Input
								id="settings-profile-school"
								data-slot="profile-school-input"
								value={draftSchool}
								onChange={(e) => setDraftSchool(e.currentTarget.value)}
								placeholder="Ví dụ: THPT Chuyên Hà Nội - Amsterdam"
							/>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex flex-wrap items-center gap-2">
							<span className="text-xs font-semibold text-foreground">
								{locale === "en" ? "Focus STEM Subjects:" : "Môn học trọng tâm:"}
							</span>
							{PROFILE_FOCUS_SUBJECTS.map((subj) => {
								const isSelected = draftSubjects.includes(subj)
								return (
									<Button
										key={subj}
										type="button"
										size="xs"
										data-slot="profile-subject-toggle"
										variant={isSelected ? "default" : "secondary"}
										onClick={() => toggleDraftSubject(subj)}
									>
										{locale === "en" ? subj : SUBJECT_VI_LABELS[subj]}
									</Button>
								)
							})}
						</div>

						<Button
							type="button"
							size="sm"
							variant="default"
							data-slot="save-academic-profile-button"
							onClick={() => {
								const cleanName = draftName.trim() || profile.displayName
								const cleanSchool = draftSchool.trim() || profile.schoolName
								onSaveAcademicProfile({
									displayName: cleanName,
									gradeOrTrack: draftGrade,
									schoolName: cleanSchool,
									focusSubjects: draftSubjects
								})
								setProfileStatusMessage(
									locale === "en"
										? `Saved academic profile for "${cleanName}" (${GRADE_TRACK_EN_LABELS[draftGrade]} • ${cleanSchool}).`
										: `Đã lưu hồ sơ học tập cho "${cleanName}" (${GRADE_TRACK_VI_LABELS[draftGrade]} • ${cleanSchool}).`
								)
							}}
						>
							{locale === "en"
								? "Save Academic Profile"
								: "Lưu Hồ sơ Học tập"}
						</Button>
					</div>
				</CardContent>
			</Card>

			<Card
				size="sm"
				data-slot="teacher-verification-settings-card"
				className="border-2 border-border"
			>
				<CardHeader>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<CardTitle>
							{locale === "en"
								? "Teacher Account Verification (Admin Approval Required)"
								: "Đăng ký Xác thực Tài khoản Giáo viên (Cần Admin duyệt)"}
						</CardTitle>
						<Badge
							variant={
								profile.teacherVerificationStatus === "verified"
									? "default"
									: "outline"
							}
							data-slot="teacher-verification-status-badge"
						>
							{profile.teacherVerificationStatus === "verified"
								? locale === "en"
									? "✓ Official Verified Teacher"
									: "✓ Giáo viên Xác thực Chính thức"
								: profile.teacherVerificationStatus === "pending"
									? locale === "en"
										? "Pending Admin Verification"
										: "Đang chờ Quản trị viên duyệt"
									: profile.teacherVerificationStatus === "rejected"
										? locale === "en"
											? "Verification Rejected"
											: "Yêu cầu bị từ chối"
										: locale === "en"
											? "Student Account"
											: "Tài khoản Học sinh"}
						</Badge>
					</div>
					<CardDescription>
						{locale === "en"
							? "To protect students from unverified answer keys, Educator badges (✓) require Admin review of your school affiliation and work credentials."
							: "Để đảm bảo độ tin cậy của lời giải và đáp án đối với học sinh, huy hiệu Giáo viên Xác thực ✓ bắt buộc phải qua bước Quản trị viên kiểm duyệt thông tin trường THPT và email công vụ."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					<div className="grid gap-3 sm:grid-cols-2">
						<div className="space-y-1">
							<label
								htmlFor="settings-teacher-email"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "School / Work Email (.edu.vn)"
									: "Email công vụ / trường học (.edu.vn)"}
							</label>
							<Input
								id="settings-teacher-email"
								data-slot="teacher-email-input"
								value={draftTeacherEmail}
								onChange={(e) => setDraftTeacherEmail(e.currentTarget.value)}
								placeholder="Ví dụ: giao.vien@thpt-chuyen.edu.vn"
							/>
						</div>

						<div className="space-y-1">
							<label
								htmlFor="settings-teacher-credential"
								className="text-xs font-semibold text-foreground"
							>
								{locale === "en"
									? "Teaching Credential / Staff Note"
									: "Minh chứng công tác / Tổ bộ môn"}
							</label>
							<Input
								id="settings-teacher-credential"
								data-slot="teacher-credential-input"
								value={draftCredentialNote}
								onChange={(e) => setDraftCredentialNote(e.currentTarget.value)}
								placeholder="Ví dụ: Giáo viên Tổ Vật lí • Mã GV: VL-208"
							/>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="text-xs text-muted-foreground">
							{locale === "en"
								? "Once approved in /admin, your replies gain the Verified Teacher ✓ badge and can endorse student solutions (+50 XP)."
								: "Sau khi được Admin duyệt tại /admin, tài khoản sẽ nhận tích xanh Giáo viên Xác thực ✓ và quyền vinh danh lời giải (+50 XP)."}
						</span>
						<Button
							type="button"
							size="sm"
							variant="secondary"
							data-slot="submit-teacher-verification-button"
							onClick={() => {
								const cleanName = draftName.trim() || profile.displayName
								const cleanEmail = draftTeacherEmail.trim() || profile.email
								const cleanSchool = draftSchool.trim() || profile.schoolName
								const cleanCredential =
									draftCredentialNote.trim() ||
									"Giáo viên bộ môn đăng ký xác thực"
								onSubmitTeacherVerification({
									displayName: cleanName,
									email: cleanEmail,
									schoolName: cleanSchool,
									focusSubjects: draftSubjects,
									credentialNote: cleanCredential
								})
								setProfileStatusMessage(
									locale === "en"
										? `Submitted teacher verification request for "${cleanName}" — awaiting Admin approval in /admin.`
										: `Đã gửi hồ sơ xác thực Giáo viên của "${cleanName}" — đang chờ Quản trị viên duyệt tại trang Quản trị (/admin).`
								)
							}}
						>
							{locale === "en"
								? "Submit for Admin Verification"
								: "Gửi hồ sơ Xác thực Giáo viên"}
						</Button>
					</div>
				</CardContent>
			</Card>

			<Card size="sm" className="border-2 border-border">
				<CardHeader>
					<CardTitle>
						{locale === "en"
							? "Appearance & Language"
							: "Giao diện & Ngôn ngữ"}
					</CardTitle>
					<CardDescription>
						{locale === "en"
							? "Choose how Ahademy renders across lessons and mock exams."
							: "Tùy chỉnh chế độ màu sắc và ngôn ngữ cho toàn bộ bài học và phòng thi."}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div>
							<p className="text-sm font-semibold text-foreground">
								{t.nav.themeLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{locale === "en"
									? "Switch between light paper, dark mode, or system preference."
									: "Chuyển đổi giữa nền giấy sáng, chế độ tối hoặc theo thiết bị."}
							</p>
						</div>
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

					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
						<div>
							<p className="text-sm font-semibold text-foreground">
								{t.nav.languageLabel}
							</p>
							<p className="text-xs text-muted-foreground">
								{locale === "en"
									? "Select Vietnamese or English curriculum interface."
									: "Chọn ngôn ngữ hiển thị cho giao diện và bài học mẫu."}
							</p>
						</div>
						<ButtonGroup aria-label={t.nav.languageLabel}>
							<Button
								type="button"
								size="xs"
								variant={locale === "vi" ? "default" : "secondary"}
								onClick={() => onSelectLocale("vi")}
							>
								VI • {t.nav.viLabel}
							</Button>
							<Button
								type="button"
								size="xs"
								variant={locale === "en" ? "default" : "secondary"}
								onClick={() => onSelectLocale("en")}
							>
								EN • {t.nav.enLabel}
							</Button>
						</ButtonGroup>
					</div>
				</CardContent>
			</Card>

			<Card size="sm" className="border-2 border-border">
				<CardHeader className="flex flex-wrap items-center justify-between gap-3">
					<div className="space-y-1">
						<CardTitle>{t.byok.title}</CardTitle>
						<CardDescription>{t.byok.description}</CardDescription>
					</div>
					<Button
						type="button"
						size="sm"
						variant="secondary"
						onClick={onOpenByokDrawer}
					>
						{t.nav.byok}
					</Button>
				</CardHeader>
			</Card>
		</section>
	)
}

function AhademyAppShellBody({
	initialTab = "learn",
	initialAdminSection = "exams",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialTheme = "light",
	defaultSidebarOpen = true,
	onNavigateTab
}: {
	readonly initialTab?: AhademyNavTab | undefined
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialSelectedSubject?: "all" | Subject | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly initialTheme?: AhademyTheme | undefined
	readonly defaultSidebarOpen?: boolean | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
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
	const filteredLearnPacks =
		selectedSubject === "all"
			? seedPacks
			: seedPacks.filter((pack) => pack.subject === selectedSubject)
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

	const visibleCommunityThreads = communityState.threads.filter(
		(item) => !item.thread.isHidden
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
						onSelectSection={setAdminSection}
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
									onGoToExamBuilder={() => setAdminSection("exams")}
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
										setAdminSection("exams")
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
								{NAV_TABS.map((tab) => {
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
																			{pack.subject} • {pack.gradeOrTrack}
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

						<button
							type="button"
							data-slot="user-avatar-trigger"
							aria-label={
								locale === "en"
									? "Account & Settings (Guest)"
									: "Tài khoản & Cài đặt (Khách)"
							}
							title={
								locale === "en"
									? "Account & Settings (Guest)"
									: "Tài khoản & Cài đặt (Khách)"
							}
							onClick={() => selectTab("settings")}
							className={`flex shrink-0 items-center rounded-full p-0.5 transition-opacity hover:opacity-90 ${activeTab === "settings" ? "ring-2 ring-primary" : ""}`}
						>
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
						</button>
					</div>
				</div>
			</header>

			<main
				data-slot="app-container"
				className={`${SHELL_CONTAINER_CLASS} flex-1 space-y-8 py-8`}
			>
				{isByokDrawerOpen && (
					<ByokHomeworkSolverDrawer
						conceptId={activeConcept.conceptId}
						conceptPack={activeConcept}
						{...(activeAiRequest !== null
							? {
									examQuestion: activeAiRequest.question,
									referenceSolutionMarkdown:
										activeAiRequest.referenceSolutionMarkdown,
									coachingStyle: activeAiRequest.coachingStyle,
									initialQuestion:
										activeAiRequest.coachingStyle === "eli5"
											? `Giải thích thật dễ hiểu (ELI5) cho em câu ${activeAiRequest.question.questionId} này với ạ!`
											: activeAiRequest.coachingStyle === "step_by_step_hint"
												? `Gợi ý từng bước tư duy ngược cho câu ${activeAiRequest.question.questionId} mà không lộ đáp án ngay nhé!`
												: `Giải thích chi tiết ý nghĩa và đơn vị các đại lượng trong công thức của câu ${activeAiRequest.question.questionId}.`
								}
							: {})}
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
									<div className="flex flex-wrap items-center justify-between gap-3">
										<div className="flex flex-wrap items-center gap-2">
											<label
												htmlFor="learn-subject-select"
												className="text-xs font-bold uppercase tracking-wide text-foreground"
											>
												{locale === "en" ? "Subject:" : "Chọn môn học:"}
											</label>
											<select
												id="learn-subject-select"
												data-slot="learn-subject-select"
												value={selectedSubject}
												onChange={(e) => {
													const nextSubj = e.target.value as "all" | Subject
													setSelectedSubject(nextSubj)
													setSelectedConceptId(undefined)
												}}
												className="h-8 rounded border-2 border-border bg-background px-2.5 text-xs font-semibold text-foreground"
											>
												<option value="all">
													{locale === "en"
														? "All Subjects (7 STEM)"
														: "Tất cả môn học (7 môn STEM)"}
												</option>
												{LEARN_FILTER_SUBJECTS.map((subj) => (
													<option key={subj} value={subj}>
														{locale === "en" ? subj : SUBJECT_VI_LABELS[subj]}
													</option>
												))}
											</select>
											<Badge variant="secondary">
												{filteredLearnPacks.length}{" "}
												{locale === "en" ? "topics" : "chủ đề"}
											</Badge>
										</div>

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
							onOpenAdmin={() => selectTab("admin")}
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

					{activeTab === "settings" && (
						<UserSettingsScreen
							locale={locale}
							theme={theme}
							profile={
								studentProgress.profile ??
								createDefaultUserAcademicProfile(studentProgress.summary.userId)
							}
							xpCounters={studentProgress.xpCounters}
							onSaveAcademicProfile={(patch) =>
								updateUserAcademicProfileInAtoms(registry, patch)
							}
							onSubmitTeacherVerification={(input) =>
								requestTeacherVerificationInAtoms(registry, input)
							}
							onSelectLocale={setLocale}
							onSelectTheme={setTheme}
							onOpenByokDrawer={() => setIsByokDrawerOpen(true)}
						/>
					)}
				</div>
			</main>

			<AhademyFooter
				activeTab={activeTab}
				theme={theme}
				onSelectTab={selectTab}
				onSelectTheme={setTheme}
			/>
		</div>
	)
}

export function AhademyAppShell({
	initialTab = "learn",
	initialAdminSection = "exams",
	initialSelectedSubject = "all",
	initialSelectedConceptId,
	initialLocale = DEFAULT_LOCALE,
	initialTheme = "light",
	defaultSidebarOpen = true,
	atomRegistry,
	onNavigateTab,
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
					initialSelectedSubject={initialSelectedSubject}
					initialSelectedConceptId={initialSelectedConceptId}
					initialTheme={initialTheme}
					defaultSidebarOpen={defaultSidebarOpen}
					onNavigateTab={onNavigateTab}
				/>
			</AhademyI18nProvider>
		</AhademyAtomRegistryProvider>
	)
}
