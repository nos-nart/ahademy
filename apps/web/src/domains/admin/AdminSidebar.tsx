import {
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
									data-slot="admin-nav-exams"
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
									data-slot="admin-nav-storage"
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
									data-slot="admin-nav-moderation"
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
