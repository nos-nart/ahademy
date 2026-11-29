import {
	AhademyBrandMark,
	Badge,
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
import { Book, FileText, HardDrive, ShieldAlert } from "lucide-react"
import { useI18n } from "../../i18n"

export type AdminWorkspaceSection =
	| "lessons"
	| "exams"
	| "storage"
	| "moderation"

export function AdminSidebar({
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
							className="inline-flex"
						>
							<AhademyBrandMark size="lg" />
						</span>
					</div>
				) : (
					<div className="flex w-full items-center justify-between gap-2">
						<div className="flex items-center gap-2 overflow-hidden">
							<AhademyBrandMark size="md" />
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
									tooltip={t.admin.sidebarNavLessons}
									onClick={() => onSelectSection("lessons")}
								>
									<Book className="size-4 shrink-0" aria-hidden="true" />
									{!isCollapsed ? (
										<>
											<span className="truncate">
												{t.admin.sidebarNavLessons}
											</span>
											<SidebarMenuBadge>{lessonCount}</SidebarMenuBadge>
										</>
									) : null}
								</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton
									data-slot="admin-nav-exams"
									isActive={adminSection === "exams"}
									tooltip={t.admin.sidebarNavExams}
									onClick={() => onSelectSection("exams")}
								>
									<FileText className="size-4 shrink-0" aria-hidden="true" />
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
									data-slot="admin-nav-storage"
									isActive={adminSection === "storage"}
									tooltip={t.admin.sidebarNavStorage}
									onClick={() => onSelectSection("storage")}
								>
									<HardDrive className="size-4 shrink-0" aria-hidden="true" />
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
									data-slot="admin-nav-moderation"
									isActive={adminSection === "moderation"}
									tooltip={t.admin.sidebarNavModeration}
									onClick={() => onSelectSection("moderation")}
								>
									<ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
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
