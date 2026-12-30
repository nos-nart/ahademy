// @vitest-environment jsdom
import { ahademyOxlintPlugin } from "@ahademy/config/oxlint"
import { ExamId, type MockExam, QuestionId } from "@ahademy/domain"
import { SidebarProvider } from "@ahademy/ui"
import { RouterProvider } from "@tanstack/react-router"
import {
	act,
	cleanup,
	fireEvent,
	render,
	waitFor
} from "@testing-library/react"
import { Atom, AtomRegistry } from "effect/reactivity"
import { type ComponentProps, memo } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
	AhademyAppShellCore,
	type AhademyShellViews,
	ShellAdminInsetHeader
} from "../src/AhademyAppShellCore"
import { ByokHomeworkSolverDrawer } from "../src/ByokHomeworkSolverDrawer"
import { CommunityForum } from "../src/CommunityForum"
import { ConceptReader } from "../src/ConceptReader"
import {
	AdminAccessDeniedView,
	AdminExamsWorkspaceView,
	AdminLessonEditorView,
	AdminLessonsCatalogView,
	AdminModerationView,
	type AdminRouteTarget,
	AdminSidebar,
	type AdminSidebarProps
} from "../src/domains/admin"
import { RealWorldApplicationsView } from "../src/domains/curriculum/RealWorldApplicationsView"
import { StudyStudioWorkspace } from "../src/domains/curriculum/study-studio"
import { publishExamToAtoms } from "../src/domains/exam/atoms"
import { AuthLoginScreen } from "../src/domains/identity/AuthLoginScreen"
import { OnboardingStepperDialog } from "../src/domains/identity/OnboardingWizardScreen"
import { UserSettingsScreen } from "../src/domains/identity/UserSettingsScreen"
import { StudentScheduleWorkspace } from "../src/domains/schedule"
import { ExamContributeWorkspace } from "../src/ExamContributeWorkspace"
import { ExamSimulator } from "../src/ExamSimulator"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"
import { createAhademyMemoryRouter } from "../src/router"
import { AhademyAtomRegistryProvider } from "../src/shared/atom-registry"
import { StudentProgressDashboard } from "../src/StudentProgressDashboard"

class StubResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

beforeEach(() => {
	Object.defineProperty(window, "innerWidth", {
		configurable: true,
		writable: true,
		value: 1280
	})
	window.scrollTo = () => {}
	if (typeof window.ResizeObserver === "undefined") {
		vi.stubGlobal("ResizeObserver", StubResizeObserver)
	}
	if (typeof HTMLElement.prototype.showPopover !== "function") {
		HTMLElement.prototype.showPopover = () => {}
	}
	if (typeof HTMLElement.prototype.hidePopover !== "function") {
		HTMLElement.prototype.hidePopover = () => {}
	}
	if (typeof Element.prototype.scrollIntoView !== "function") {
		Element.prototype.scrollIntoView = () => {}
	}
	if (typeof Element.prototype.getAnimations !== "function") {
		Element.prototype.getAnimations = () => []
	}
})

afterEach(() => {
	cleanup()
	window.localStorage.clear()
	window.sessionStorage.clear()
})

function makeSyncViews(
	sidebarOverride?: AhademyShellViews["AdminSidebar"]
): AhademyShellViews {
	return {
		AdminAccessDeniedView,
		AdminExamsWorkspaceView,
		AdminLessonEditorView,
		AdminLessonsCatalogView,
		AdminModerationView,
		AdminSidebar: sidebarOverride ?? AdminSidebar,
		AuthLoginScreen,
		ByokHomeworkSolverDrawer,
		CommunityForum,
		ConceptReader,
		ExamContributeWorkspace,
		ExamSimulator,
		OnboardingStepperDialog,
		RealWorldApplicationsView,
		StudentProgressDashboard,
		StudentScheduleWorkspace,
		StudyStudioWorkspace,
		UserSettingsScreen
	}
}

describe("Persistent root shell, isolated admin chrome, and Oxlint structural guard", () => {
	it("preserves exact DOM identity and collapsed sidebar state across all admin routes without R2 or Studio jargon", async () => {
		const registry = AtomRegistry.make()
		const router = createAhademyMemoryRouter("/admin/lessons", "vi", {
			auth: { role: "admin" }
		})
		await router.load()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<RouterProvider router={router} />
			</AhademyAtomRegistryProvider>
		)

		try {
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-lessons-catalog-view"]')
				).not.toBeNull()
			})

			const layoutEl = view.container.querySelector('[data-slot="admin-layout"]')
			const sidebarEl = view.container.querySelector(
				'[data-slot="admin-sidebar"]'
			)
			const headerEl = view.container.querySelector(
				'[data-slot="admin-inset-header"]'
			)
			const contentEl = view.container.querySelector(
				'[data-slot="admin-content"]'
			)

			expect(layoutEl).not.toBeNull()
			expect(sidebarEl).not.toBeNull()
			expect(headerEl).not.toBeNull()
			expect(contentEl).not.toBeNull()

			expect(
				view.container.querySelector('[data-slot="admin-nav-storage"]')
			).toBeNull()
			expect(sidebarEl?.textContent).not.toContain("R2")
			expect(sidebarEl?.textContent).not.toContain("Studio")
			expect(headerEl?.textContent).not.toContain("R2")
			expect(headerEl?.textContent).not.toContain("RustFS")

			const sampleExam: MockExam = {
				examId: ExamId.makeUnsafe("exam-persistent-shell-check"),
				version: 1,
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "math",
				title: "Đề kiểm tra độ bền shell",
				durationSeconds: 1800,
				questions: [
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("q-1"),
						promptMarkdown: "Tính $1 + 1$.",
						options: ["1", "2", "3", "4"],
						correctOptionIndex: 1,
						explanationMarkdown: "$1 + 1 = 2$."
					}
				]
			}
			act(() => {
				publishExamToAtoms(registry, sampleExam, 0)
			})
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-nav-exams"]')
						?.textContent
				).toContain("1")
			})

			const trigger = view.container.querySelector<HTMLButtonElement>(
				'[data-sidebar="trigger"]'
			)
			expect(trigger).not.toBeNull()
			fireEvent.click(trigger!)
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-state="collapsed"]')
				).not.toBeNull()
			})

			const assertChromeIdentityAndCollapse = () => {
				expect(
					view.container.querySelector('[data-slot="admin-layout"]')
				).toBe(layoutEl)
				expect(
					view.container.querySelector('[data-slot="admin-sidebar"]')
				).toBe(sidebarEl)
				expect(
					view.container.querySelector('[data-slot="admin-inset-header"]')
				).toBe(headerEl)
				expect(
					view.container.querySelector('[data-slot="admin-content"]')
				).toBe(contentEl)
				expect(
					view.container.querySelector('[data-state="collapsed"]')
				).not.toBeNull()
			}

			await router.navigate({
				to: "/admin/lessons/new",
				search: { subject: "physics" }
			})
			await waitFor(() => {
				expect(router.state.location.pathname).toBe("/admin/lessons/new")
				expect(
					view.container.querySelector('[data-slot="admin-lesson-editor-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.lessonsBreadcrumbCreate)
			})
			assertChromeIdentityAndCollapse()

			await router.navigate({
				to: "/admin/lessons/$conceptId/edit",
				params: { conceptId: "chem-10-mol-mass" }
			})
			await waitFor(() => {
				expect(router.state.location.pathname).toBe(
					"/admin/lessons/chem-10-mol-mass/edit"
				)
				expect(
					view.container.querySelector('[data-slot="admin-lesson-editor-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.lessonsBreadcrumbEdit)
			})
			assertChromeIdentityAndCollapse()

			await router.navigate({ to: "/admin/exams" })
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-storage-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.examsTabLibrary)
			})
			assertChromeIdentityAndCollapse()

			await router.navigate({ to: "/admin/moderation" })
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-moderation-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.sidebarNavModeration)
			})
			assertChromeIdentityAndCollapse()

			await router.navigate({ to: "/admin/storage" })
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-storage-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.examsTabLibrary)
			})
			assertChromeIdentityAndCollapse()

			await router.navigate({ to: "/admin/lessons" })
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-lessons-catalog-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.sidebarNavLessons)
			})
			assertChromeIdentityAndCollapse()
		} finally {
			view.unmount()
			registry.dispose()
		}
	})

	it("triggers 0 extra renders of AdminSidebar and ShellAdminInsetHeader when switching admin routes", async () => {
		const registry = AtomRegistry.make()
		const adminRouteAtom = Atom.make<AdminRouteTarget>({
			section: "lessons",
			mode: "catalog"
		})

		let sidebarRenderCount = 0
		let headerRenderCount = 0

		const CountingAdminSidebar = memo(function CountingAdminSidebar(
			props: AdminSidebarProps
		) {
			sidebarRenderCount += 1
			return <AdminSidebar {...props} />
		})

		const CountingHeader = memo(function CountingHeader(
			props: ComponentProps<typeof ShellAdminInsetHeader>
		) {
			headerRenderCount += 1
			return <ShellAdminInsetHeader {...props} />
		})

		const onSelectSection = vi.fn()
		const onSetLocale = vi.fn()
		const onSetTheme = vi.fn()

		const shellView = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyAppShellCore
					views={makeSyncViews(CountingAdminSidebar)}
					initialTab="admin"
					adminRouteAtom={adminRouteAtom}
					adminGuardActor={{ role: "admin" }}
					onNavigateAdminSection={onSelectSection}
				/>
			</AhademyAtomRegistryProvider>
		)

		const headerView = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<AhademyI18nProvider initialLocale="vi">
					<SidebarProvider defaultOpen>
						<CountingHeader
							adminRouteAtom={adminRouteAtom}
							locale="vi"
							theme="light"
							onSetLocale={onSetLocale}
							onSetTheme={onSetTheme}
						/>
					</SidebarProvider>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		try {
			await waitFor(() => {
				expect(
					shellView.container.querySelector(
						'[data-slot="admin-lessons-catalog-view"]'
					)
				).not.toBeNull()
			})

			const initialSidebarRenders = sidebarRenderCount
			const initialHeaderRenders = headerRenderCount
			expect(initialSidebarRenders).toBeGreaterThanOrEqual(1)
			expect(initialHeaderRenders).toBeGreaterThanOrEqual(1)
			expect(
				headerView.container.querySelector(
					'[data-slot="admin-inset-header-title"]'
				)?.textContent
			).toBe(MESSAGES.vi.admin.sidebarNavLessons)

			act(() => {
				registry.set(adminRouteAtom, { section: "exams", view: "editor" })
			})
			await waitFor(() => {
				expect(
					shellView.container.querySelector('[data-slot="admin-exam-empty"]')
				).not.toBeNull()
			})
			expect(
				headerView.container.querySelector(
					'[data-slot="admin-inset-header-title"]'
				)?.textContent
			).toBe(MESSAGES.vi.admin.examsTabEditor)
			expect(
				shellView.container
					.querySelector('[data-slot="admin-nav-exams"]')
					?.getAttribute("data-active")
			).toBe("true")
			expect(sidebarRenderCount).toBe(initialSidebarRenders)
			expect(headerRenderCount).toBe(initialHeaderRenders)

			act(() => {
				registry.set(adminRouteAtom, { section: "moderation" })
			})
			await waitFor(() => {
				expect(
					shellView.container.querySelector('[data-slot="admin-moderation-view"]')
				).not.toBeNull()
			})
			expect(
				headerView.container.querySelector(
					'[data-slot="admin-inset-header-title"]'
				)?.textContent
			).toBe(MESSAGES.vi.admin.sidebarNavModeration)
			expect(
				shellView.container
					.querySelector('[data-slot="admin-nav-moderation"]')
					?.getAttribute("data-active")
			).toBe("true")
			expect(sidebarRenderCount).toBe(initialSidebarRenders)
			expect(headerRenderCount).toBe(initialHeaderRenders)

			act(() => {
				registry.set(adminRouteAtom, {
					section: "lessons",
					mode: "create",
					defaultSubject: "chemistry"
				})
			})
			act(() => {
				registry.set(adminRouteAtom, {
					section: "lessons",
					mode: "edit",
					conceptId: "chem-10-mol-mass"
				})
			})
			act(() => {
				registry.set(adminRouteAtom, { section: "lessons", mode: "catalog" })
			})
			expect(
				headerView.container.querySelector(
					'[data-slot="admin-inset-header-title"]'
				)?.textContent
			).toBe(MESSAGES.vi.admin.sidebarNavLessons)
			expect(sidebarRenderCount).toBe(initialSidebarRenders)
			expect(headerRenderCount).toBe(initialHeaderRenders)
		} finally {
			shellView.unmount()
			headerView.unmount()
			registry.dispose()
		}
	})

	it("skips document.startViewTransition for all intra-admin navigations including sidebar clicks and Back/Forward", async () => {
		const registry = AtomRegistry.make()
		const router = createAhademyMemoryRouter("/admin/lessons", "vi", {
			auth: { role: "admin" }
		})
		await router.load()

		let viewTransitionCalls = 0
		const originalDescriptor = Object.getOwnPropertyDescriptor(
			document,
			"startViewTransition"
		)
		Object.defineProperty(document, "startViewTransition", {
			configurable: true,
			writable: true,
			value(this: Document, callback: () => Promise<void> | void) {
				viewTransitionCalls += 1
				const done = Promise.resolve().then(() => callback())
				return {
					updateCallbackDone: done,
					ready: done,
					finished: done,
					skipTransition: () => {}
				}
			}
		})

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<RouterProvider router={router} />
			</AhademyAtomRegistryProvider>
		)

		try {
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-nav-exams"]')
				).not.toBeNull()
			})

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-nav-exams"]'
				)!
			)
			await waitFor(() => {
				expect(router.state.location.pathname).toBe("/admin/exams")
			})

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-nav-moderation"]'
				)!
			)
			await waitFor(() => {
				expect(router.state.location.pathname).toBe("/admin/moderation")
			})

			await router.navigate({ to: "/admin/lessons/new" })
			expect(router.state.location.pathname).toBe("/admin/lessons/new")

			await router.navigate({
				to: "/admin/lessons/$conceptId/edit",
				params: { conceptId: "chem-10-mol-mass" }
			})
			expect(router.state.location.pathname).toBe(
				"/admin/lessons/chem-10-mol-mass/edit"
			)

			router.history.back()
			await waitFor(() => {
				expect(router.state.location.pathname).toBe("/admin/lessons/new")
			})

			expect(viewTransitionCalls).toBe(0)

			await router.navigate({ to: "/exam", viewTransition: true })
			expect(viewTransitionCalls).toBe(1)
		} finally {
			view.unmount()
			if (originalDescriptor !== undefined) {
				Object.defineProperty(
					document,
					"startViewTransition",
					originalDescriptor
				)
			} else {
				Reflect.deleteProperty(document, "startViewTransition")
			}
			registry.dispose()
		}
	})

	it("preserves student app-header and route-transition-stage DOM identity across student tab navigations", async () => {
		const registry = AtomRegistry.make()
		const router = createAhademyMemoryRouter("/", "vi")
		await router.load()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<RouterProvider router={router} />
			</AhademyAtomRegistryProvider>
		)

		try {
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="app-header"]')
				).not.toBeNull()
			})

			const headerEl = view.container.querySelector('[data-slot="app-header"]')
			const stageEl = view.container.querySelector(
				'[data-slot="route-transition-stage"]'
			)
			expect(headerEl).not.toBeNull()
			expect(stageEl).not.toBeNull()

			for (const path of ["/exam", "/progress", "/community", "/"] as const) {
				await router.navigate({ to: path, viewTransition: false })
				await waitFor(() => {
					expect(router.state.location.pathname).toBe(path)
				})
				expect(view.container.querySelector('[data-slot="app-header"]')).toBe(
					headerEl
				)
				expect(
					view.container.querySelector('[data-slot="route-transition-stage"]')
				).toBe(stageEl)
			}
		} finally {
			view.unmount()
			registry.dispose()
		}
	})

	it("guards /admin/lessons/new and /admin/lessons/$conceptId/edit fail-closed for unauthenticated, student, and banned actors", async () => {
		const guestNewRouter = createAhademyMemoryRouter(
			"/admin/lessons/new?subject=physics",
			"vi"
		)
		await guestNewRouter.load()
		expect(guestNewRouter.state.location.pathname).toBe("/")
		expect(guestNewRouter.state.location.search).toEqual({
			adminDenied: "unauthenticated",
			redirect: "/admin/lessons/new?subject=physics"
		})

		const studentEditRouter = createAhademyMemoryRouter(
			"/admin/lessons/chem-10-mol-mass/edit",
			"vi",
			{ auth: { role: "student" } }
		)
		await studentEditRouter.load()
		expect(studentEditRouter.state.location.pathname).toBe("/")
		expect(studentEditRouter.state.location.search).toEqual({
			adminDenied: "forbidden_role",
			redirect: "/admin/lessons/chem-10-mol-mass/edit"
		})

		const bannedNewRouter = createAhademyMemoryRouter(
			"/admin/lessons/new",
			"vi",
			{ auth: { role: "admin", banned: true } }
		)
		await bannedNewRouter.load()
		expect(bannedNewRouter.state.location.pathname).toBe("/")
		expect(bannedNewRouter.state.location.search).toEqual({
			adminDenied: "banned",
			redirect: "/admin/lessons/new"
		})

		const adminNewRouter = createAhademyMemoryRouter(
			"/admin/lessons/new?subject=physics",
			"vi",
			{ auth: { role: "admin" } }
		)
		await adminNewRouter.load()
		expect(adminNewRouter.state.location.pathname).toBe("/admin/lessons/new")
		expect(adminNewRouter.state.location.search).toEqual({
			subject: "physics"
		})

		const adminEditRouter = createAhademyMemoryRouter(
			"/admin/lessons/chem-10-mol-mass/edit",
			"vi",
			{ auth: { role: "admin" } }
		)
		await adminEditRouter.load()
		expect(adminEditRouter.state.location.pathname).toBe(
			"/admin/lessons/chem-10-mol-mass/edit"
		)
	})

	it("enforces automation/no-route-level-app-shell against leaf-mounted shells and keyed persistent shell slots", () => {
		const rule = ahademyOxlintPlugin.rules["no-route-level-app-shell"]
		expect(rule).toBeDefined()

		const leafReports: Array<string> = []
		const leafVisitor = rule.create({
			filename: "/repo/apps/web/src/router.tsx",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				leafReports.push(message)
			}
		})
		const createRouteCallNode = {
			type: "CallExpression" as const,
			callee: { type: "Identifier" as const, name: "createRoute" },
			arguments: []
		}
		leafVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "RoutedAhademyShell" },
			attributes: [],
			parent: createRouteCallNode
		})
		leafVisitor["Program:exit"]?.({ type: "Program" })
		expect(leafReports).toHaveLength(1)
		expect(leafReports[0]).toContain("createRoute")

		const duplicateReports: Array<string> = []
		const duplicateVisitor = rule.create({
			filename: "/repo/apps/web/src/router.tsx",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				duplicateReports.push(message)
			}
		})
		const rootFnNode = {
			type: "VariableDeclarator" as const,
			id: { type: "Identifier" as const, name: "RootRouteComponent" }
		}
		const secondFnNode = {
			type: "VariableDeclarator" as const,
			id: { type: "Identifier" as const, name: "OtherRouteComponent" }
		}
		duplicateVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "RoutedAhademyShell" },
			attributes: [],
			parent: rootFnNode
		})
		duplicateVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "RoutedAhademyShell" },
			attributes: [],
			parent: secondFnNode
		})
		duplicateVisitor["Program:exit"]?.({ type: "Program" })
		expect(duplicateReports).toHaveLength(1)
		expect(duplicateReports[0]).toContain("at most once")

		const validRouterReports: Array<string> = []
		const validRouterVisitor = rule.create({
			filename: "/repo/apps/web/src/router.tsx",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				validRouterReports.push(message)
			}
		})
		const wrapperFnNode = {
			type: "VariableDeclarator" as const,
			id: { type: "Identifier" as const, name: "RoutedAhademyShell" }
		}
		validRouterVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "RoutedAhademyShell" },
			attributes: [],
			parent: rootFnNode
		})
		validRouterVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "LazyAhademyAppShell" },
			attributes: [],
			parent: wrapperFnNode
		})
		validRouterVisitor["Program:exit"]?.({ type: "Program" })
		expect(validRouterReports).toHaveLength(0)

		const keyedSlotReports: Array<string> = []
		const keyedSlotVisitor = rule.create({
			filename: "/repo/apps/web/src/AhademyAppShellCore.tsx",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				keyedSlotReports.push(message)
			}
		})
		keyedSlotVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "key" },
					value: {
						type: "JSXExpressionContainer",
						expression: { type: "Identifier", name: "adminSection" }
					}
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "data-slot" },
					value: { type: "Literal", value: "admin-content" }
				}
			]
		})
		keyedSlotVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "key" },
					value: {
						type: "JSXExpressionContainer",
						expression: { type: "Identifier", name: "routeStageKey" }
					}
				},
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "data-slot" },
					value: { type: "Literal", value: "route-transition-stage" }
				}
			]
		})
		expect(keyedSlotReports).toHaveLength(2)
		expect(keyedSlotReports[0]).toContain("admin-content")
		expect(keyedSlotReports[1]).toContain("route-transition-stage")

		const unkeyedSlotReports: Array<string> = []
		const unkeyedSlotVisitor = rule.create({
			filename: "/repo/apps/web/src/AhademyAppShellCore.tsx",
			options: [],
			sourceCode: { getScope: () => ({ set: new Map(), upper: null }) },
			report: ({ message }) => {
				unkeyedSlotReports.push(message)
			}
		})
		unkeyedSlotVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "data-slot" },
					value: { type: "Literal", value: "admin-content" }
				}
			]
		})
		unkeyedSlotVisitor.JSXOpeningElement?.({
			type: "JSXOpeningElement",
			name: { type: "JSXIdentifier", name: "div" },
			attributes: [
				{
					type: "JSXAttribute",
					name: { type: "JSXIdentifier", name: "data-slot" },
					value: { type: "Literal", value: "route-transition-stage" }
				}
			]
		})
		expect(unkeyedSlotReports).toHaveLength(0)
	})

	it("navigates via lesson catalog create, back, and edit buttons with exact chrome DOM identity and 0 extra renders", async () => {
		const registry = AtomRegistry.make()
		const router = createAhademyMemoryRouter("/admin/lessons", "vi", {
			auth: { role: "admin" }
		})
		await router.load()

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<RouterProvider router={router} />
			</AhademyAtomRegistryProvider>
		)

		const countingRegistry = AtomRegistry.make()
		const countingRouteAtom = Atom.make<AdminRouteTarget>({
			section: "lessons",
			mode: "catalog"
		})
		let sidebarRenderCount = 0
		let headerRenderCount = 0

		const CountingAdminSidebar = memo(function CountingAdminSidebar(
			props: AdminSidebarProps
		) {
			sidebarRenderCount += 1
			return <AdminSidebar {...props} />
		})
		const CountingHeader = memo(function CountingHeader(
			props: ComponentProps<typeof ShellAdminInsetHeader>
		) {
			headerRenderCount += 1
			return <ShellAdminInsetHeader {...props} />
		})

		const onNavigateAdminLessonNew = (defaultSubject?: Parameters<NonNullable<ComponentProps<typeof AhademyAppShellCore>["onNavigateAdminLessonNew"]>>[0]) => {
			countingRegistry.set(
				countingRouteAtom,
				defaultSubject !== undefined
					? { section: "lessons", mode: "create", defaultSubject }
					: { section: "lessons", mode: "create" }
			)
		}
		const onNavigateAdminLessonEdit = (conceptId: string) => {
			countingRegistry.set(countingRouteAtom, {
				section: "lessons",
				mode: "edit",
				conceptId
			})
		}
		const onNavigateAdminLessonsCatalog = () => {
			countingRegistry.set(countingRouteAtom, {
				section: "lessons",
				mode: "catalog"
			})
		}
		const noopSetLocale = vi.fn()
		const noopSetTheme = vi.fn()

		const countingShellView = render(
			<AhademyAtomRegistryProvider registry={countingRegistry}>
				<AhademyAppShellCore
					views={makeSyncViews(CountingAdminSidebar)}
					initialTab="admin"
					adminRouteAtom={countingRouteAtom}
					adminGuardActor={{ role: "admin" }}
					onNavigateAdminLessonNew={onNavigateAdminLessonNew}
					onNavigateAdminLessonEdit={onNavigateAdminLessonEdit}
					onNavigateAdminLessonsCatalog={onNavigateAdminLessonsCatalog}
				/>
			</AhademyAtomRegistryProvider>
		)
		const countingHeaderView = render(
			<AhademyAtomRegistryProvider registry={countingRegistry}>
				<AhademyI18nProvider initialLocale="vi">
					<SidebarProvider defaultOpen>
						<CountingHeader
							adminRouteAtom={countingRouteAtom}
							locale="vi"
							theme="light"
							onSetLocale={noopSetLocale}
							onSetTheme={noopSetTheme}
						/>
					</SidebarProvider>
				</AhademyI18nProvider>
			</AhademyAtomRegistryProvider>
		)

		try {
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-lessons-catalog-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-create-lesson-btn"]')
				).not.toBeNull()
			})

			const routerSidebarEl = view.container.querySelector(
				'[data-slot="admin-sidebar"]'
			)
			const routerHeaderEl = view.container.querySelector(
				'[data-slot="admin-inset-header"]'
			)
			expect(routerSidebarEl).not.toBeNull()
			expect(routerHeaderEl).not.toBeNull()

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-create-lesson-btn"]'
				)!
			)
			await waitFor(() => {
				expect(router.state.location.pathname).toBe("/admin/lessons/new")
				expect(
					view.container.querySelector('[data-slot="admin-lesson-editor-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.lessonsBreadcrumbCreate)
			})
			expect(
				view.container.querySelector('[data-slot="admin-sidebar"]')
			).toBe(routerSidebarEl)
			expect(
				view.container.querySelector('[data-slot="admin-inset-header"]')
			).toBe(routerHeaderEl)

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-lesson-back-btn"]'
				)!
			)
			await waitFor(() => {
				expect(router.state.location.pathname).toBe("/admin/lessons")
				expect(
					view.container.querySelector('[data-slot="admin-lessons-catalog-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-edit-lesson-btn"]')
				).not.toBeNull()
			})
			expect(
				view.container.querySelector('[data-slot="admin-sidebar"]')
			).toBe(routerSidebarEl)
			expect(
				view.container.querySelector('[data-slot="admin-inset-header"]')
			).toBe(routerHeaderEl)

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-edit-lesson-btn"]'
				)!
			)
			await waitFor(() => {
				expect(router.state.location.pathname).toMatch(
					/^\/admin\/lessons\/[^/]+\/edit$/
				)
				expect(
					view.container.querySelector('[data-slot="admin-lesson-editor-view"]')
				).not.toBeNull()
				expect(
					view.container.querySelector('[data-slot="admin-inset-header-title"]')
						?.textContent
				).toBe(MESSAGES.vi.admin.lessonsBreadcrumbEdit)
			})
			expect(
				view.container.querySelector('[data-slot="admin-sidebar"]')
			).toBe(routerSidebarEl)
			expect(
				view.container.querySelector('[data-slot="admin-inset-header"]')
			).toBe(routerHeaderEl)

			await waitFor(() => {
				expect(
					countingShellView.container.querySelector(
						'[data-slot="admin-create-lesson-btn"]'
					)
				).not.toBeNull()
			})
			const initialSidebarRenders = sidebarRenderCount
			const initialHeaderRenders = headerRenderCount
			const countingSidebarEl = countingShellView.container.querySelector(
				'[data-slot="admin-sidebar"]'
			)
			const countingHeaderEl = countingShellView.container.querySelector(
				'[data-slot="admin-inset-header"]'
			)

			fireEvent.click(
				countingShellView.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-create-lesson-btn"]'
				)!
			)
			await waitFor(() => {
				expect(
					countingShellView.container.querySelector(
						'[data-slot="admin-lesson-editor-view"]'
					)
				).not.toBeNull()
			})
			expect(
				countingHeaderView.container.querySelector(
					'[data-slot="admin-inset-header-title"]'
				)?.textContent
			).toBe(MESSAGES.vi.admin.lessonsBreadcrumbCreate)
			expect(
				countingShellView.container.querySelector('[data-slot="admin-sidebar"]')
			).toBe(countingSidebarEl)
			expect(
				countingShellView.container.querySelector(
					'[data-slot="admin-inset-header"]'
				)
			).toBe(countingHeaderEl)
			expect(sidebarRenderCount).toBe(initialSidebarRenders)
			expect(headerRenderCount).toBe(initialHeaderRenders)

			fireEvent.click(
				countingShellView.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-lesson-back-btn"]'
				)!
			)
			await waitFor(() => {
				expect(
					countingShellView.container.querySelector(
						'[data-slot="admin-edit-lesson-btn"]'
					)
				).not.toBeNull()
			})
			expect(sidebarRenderCount).toBe(initialSidebarRenders)
			expect(headerRenderCount).toBe(initialHeaderRenders)

			fireEvent.click(
				countingShellView.container.querySelector<HTMLButtonElement>(
					'[data-slot="admin-edit-lesson-btn"]'
				)!
			)
			await waitFor(() => {
				expect(
					countingShellView.container.querySelector(
						'[data-slot="admin-lesson-editor-view"]'
					)
				).not.toBeNull()
			})
			expect(
				countingHeaderView.container.querySelector(
					'[data-slot="admin-inset-header-title"]'
				)?.textContent
			).toBe(MESSAGES.vi.admin.lessonsBreadcrumbEdit)
			expect(
				countingShellView.container.querySelector('[data-slot="admin-sidebar"]')
			).toBe(countingSidebarEl)
			expect(
				countingShellView.container.querySelector(
					'[data-slot="admin-inset-header"]'
				)
			).toBe(countingHeaderEl)
			expect(sidebarRenderCount).toBe(initialSidebarRenders)
			expect(headerRenderCount).toBe(initialHeaderRenders)
		} finally {
			view.unmount()
			countingShellView.unmount()
			countingHeaderView.unmount()
			registry.dispose()
			countingRegistry.dispose()
		}
	})

	it("keeps router adminRouteAtom synchronously aligned with router state across admin navigations without a torn frame", async () => {
		const registry = AtomRegistry.make()
		const router = createAhademyMemoryRouter("/admin/lessons", "vi", {
			auth: { role: "admin" }
		})
		await router.load()

		const observedFrames: Array<{
			readonly pathname: string
			readonly activeSection: string | null
		}> = []

		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<RouterProvider router={router} />
			</AhademyAtomRegistryProvider>
		)

		const recordFrame = () => {
			const activeBtn = view.container.querySelector<HTMLElement>(
				'[data-slot="admin-sidebar"] [data-active="true"]'
			)
			observedFrames.push({
				pathname: router.state.location.pathname,
				activeSection: activeBtn?.getAttribute("data-slot") ?? null
			})
		}

		try {
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="admin-lessons-catalog-view"]')
				).not.toBeNull()
			})
			recordFrame()

			await router.navigate({ to: "/admin/exams", search: {} })
			recordFrame()

			await router.navigate({ to: "/admin/moderation" })
			recordFrame()

			expect(observedFrames).toEqual([
				{ pathname: "/admin/lessons", activeSection: "admin-nav-lessons" },
				{ pathname: "/admin/exams", activeSection: "admin-nav-exams" },
				{ pathname: "/admin/moderation", activeSection: "admin-nav-moderation" }
			])
		} finally {
			view.unmount()
			registry.dispose()
		}
	})
})
