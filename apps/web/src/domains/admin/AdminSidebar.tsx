import {
	AhademyBrandMark,
	Button,
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuBadge,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar
} from "@ahademy/ui"
import { useAtomValue } from "@effect/atom-react"
import { AsyncResult, Atom } from "effect/reactivity"
import { ArrowLeft, Book, FileText, ShieldAlert } from "lucide-react"
import { memo, type ReactNode, useCallback, useMemo } from "react"
import { useI18n } from "../../i18n"
import {
	communityStateAtom,
	conceptCatalogAtom,
	EMPTY_COMMUNITY_VIEW_DATA,
	examCatalogAtom
} from "../../state/ahademy-atoms"
import {
	type AdminNavSection,
	type AdminRouteTarget,
	adminSectionFromTarget
} from "./admin-route-state"

export type AdminWorkspaceSection =
	| "lessons"
	| "exams"
	| "storage"
	| "moderation"

export interface AdminSidebarProps {
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
	readonly onSelectSection: (section: AdminWorkspaceSection) => void
	readonly onBackToStudent: () => void
}

const lessonsCountAtom = Atom.map(
	conceptCatalogAtom,
	(result) => AsyncResult.getOrElse(result, () => []).length
)

const examsCountAtom = Atom.map(
	examCatalogAtom,
	(result) => AsyncResult.getOrElse(result, () => []).length
)

const pendingModerationCountAtom = Atom.map(communityStateAtom, (result) => {
	const data = AsyncResult.getOrElse(result, () => EMPTY_COMMUNITY_VIEW_DATA)
	const hiddenThreadCount = data.threads.filter(
		(item) => item.thread.isHidden
	).length
	const pendingVerificationCount = (
		data.teacherVerificationRequests ?? []
	).filter((req) => req.status === "pending").length
	return hiddenThreadCount + pendingVerificationCount
})

const LESSONS_ICON = <Book className="size-4 shrink-0" aria-hidden="true" />
const EXAMS_ICON = <FileText className="size-4 shrink-0" aria-hidden="true" />
const MODERATION_ICON = (
	<ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
)

const AdminSidebarCountBadge = memo(function AdminSidebarCountBadge({
	countAtom,
	hideWhenZero = false
}: {
	readonly countAtom: Atom.Atom<number>
	readonly hideWhenZero?: boolean | undefined
}) {
	const count = useAtomValue(countAtom)
	if (hideWhenZero && count === 0) {
		return null
	}
	return <SidebarMenuBadge>{count}</SidebarMenuBadge>
})

const AdminSidebarNavItem = memo(function AdminSidebarNavItem({
	section,
	dataSlot,
	label,
	icon,
	isCollapsed,
	adminRouteAtom,
	countAtom,
	hideCountWhenZero = false,
	onSelectSection
}: {
	readonly section: AdminNavSection
	readonly dataSlot: string
	readonly label: string
	readonly icon: ReactNode
	readonly isCollapsed: boolean
	readonly adminRouteAtom: Atom.Atom<AdminRouteTarget>
	readonly countAtom: Atom.Atom<number>
	readonly hideCountWhenZero?: boolean | undefined
	readonly onSelectSection: (section: AdminWorkspaceSection) => void
}) {
	const isActiveAtom = useMemo(
		() =>
			Atom.map(
				adminRouteAtom,
				(target) => adminSectionFromTarget(target) === section
			),
		[adminRouteAtom, section]
	)
	const isActive = useAtomValue(isActiveAtom)
	const handleClick = useCallback(() => {
		onSelectSection(section)
	}, [onSelectSection, section])

	return (
		<SidebarMenuItem>
			<SidebarMenuButton
				data-slot={dataSlot}
				isActive={isActive}
				tooltip={label}
				onClick={handleClick}
			>
				{icon}
				{!isCollapsed ? (
					<>
						<span className="truncate">{label}</span>
						<AdminSidebarCountBadge
							countAtom={countAtom}
							hideWhenZero={hideCountWhenZero}
						/>
					</>
				) : null}
			</SidebarMenuButton>
		</SidebarMenuItem>
	)
})

export const AdminSidebar = memo(function AdminSidebar({
	adminRouteAtom,
	onSelectSection,
	onBackToStudent
}: AdminSidebarProps) {
	const { t } = useI18n()
	const { state } = useSidebar()
	const isCollapsed = state === "collapsed"

	return (
		<Sidebar collapsible="icon" data-slot="admin-sidebar">
			<SidebarHeader data-slot="admin-sidebar-header" className="h-14">
				{isCollapsed ? (
					<div className="flex w-full items-center justify-center">
						<span title={`${t.brand.name} Admin`} className="inline-flex">
							<AhademyBrandMark size="lg" />
						</span>
					</div>
				) : (
					<div className="flex w-full items-center gap-2 overflow-hidden">
						<AhademyBrandMark size="md" />
						<span className="truncate font-serif text-sm font-bold tracking-tight text-foreground">
							{t.brand.name} Admin
						</span>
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
							<AdminSidebarNavItem
								section="lessons"
								dataSlot="admin-nav-lessons"
								label={t.admin.sidebarNavLessons}
								icon={LESSONS_ICON}
								isCollapsed={isCollapsed}
								adminRouteAtom={adminRouteAtom}
								countAtom={lessonsCountAtom}
								onSelectSection={onSelectSection}
							/>
							<AdminSidebarNavItem
								section="exams"
								dataSlot="admin-nav-exams"
								label={t.admin.sidebarNavExams}
								icon={EXAMS_ICON}
								isCollapsed={isCollapsed}
								adminRouteAtom={adminRouteAtom}
								countAtom={examsCountAtom}
								onSelectSection={onSelectSection}
							/>
							<AdminSidebarNavItem
								section="moderation"
								dataSlot="admin-nav-moderation"
								label={t.admin.sidebarNavModeration}
								icon={MODERATION_ICON}
								isCollapsed={isCollapsed}
								adminRouteAtom={adminRouteAtom}
								countAtom={pendingModerationCountAtom}
								hideCountWhenZero
								onSelectSection={onSelectSection}
							/>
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
						<ArrowLeft className="size-4" aria-hidden="true" />
					</Button>
				) : (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						className="w-full justify-start gap-2"
						onClick={onBackToStudent}
					>
						<ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
						<span className="truncate">{t.admin.sidebarBackToStudent}</span>
					</Button>
				)}
			</SidebarFooter>
		</Sidebar>
	)
})
