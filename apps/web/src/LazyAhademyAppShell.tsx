import type { ConceptPack } from "@ahademy/domain"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { useCallback } from "react"
import {
	AhademyAppShellCore,
	type AhademyAppShellProps,
	type AhademyShellViews
} from "./AhademyAppShellCore"
import { AdminSidebar } from "./domains/admin/AdminSidebar"
import { lazyWithRetry } from "./shared/lazy-with-retry"

const LAZY_SHELL_VIEWS: AhademyShellViews = {
	AdminAccessDeniedView: lazyWithRetry("AdminAccessDeniedView", () =>
		import("./domains/admin/AdminRouteGuard").then((m) => ({
			default: m.AdminAccessDeniedView
		}))
	),
	AdminExamsWorkspaceView: lazyWithRetry("AdminExamsWorkspaceView", () =>
		import("./domains/admin/AdminExamsWorkspaceView").then((m) => ({
			default: m.AdminExamsWorkspaceView
		}))
	),
	AdminLessonEditorView: lazyWithRetry("AdminLessonEditorView", () =>
		import("./domains/admin/AdminLessonEditorView").then((m) => ({
			default: m.AdminLessonEditorView
		}))
	),
	AdminLessonsCatalogView: lazyWithRetry("AdminLessonsCatalogView", () =>
		import("./domains/admin/AdminLessonsCatalogView").then((m) => ({
			default: m.AdminLessonsCatalogView
		}))
	),
	AdminModerationView: lazyWithRetry("AdminModerationView", () =>
		import("./domains/admin/AdminModerationView").then((m) => ({
			default: m.AdminModerationView
		}))
	),
	AdminSidebar,
	AuthLoginScreen: lazyWithRetry("AuthLoginScreen", () =>
		import("./domains/identity/AuthLoginScreen").then((m) => ({
			default: m.AuthLoginScreen
		}))
	),
	ByokHomeworkSolverDrawer: lazyWithRetry("ByokHomeworkSolverDrawer", () =>
		import("./ByokHomeworkSolverDrawer").then((m) => ({
			default: m.ByokHomeworkSolverDrawer
		}))
	),
	CommunityForum: lazyWithRetry("CommunityForum", () =>
		import("./CommunityForum").then((m) => ({
			default: m.CommunityForum
		}))
	),
	ConceptReader: lazyWithRetry("ConceptReader", () =>
		import("./ConceptReader").then((m) => ({
			default: m.ConceptReader
		}))
	),
	ExamContributeWorkspace: lazyWithRetry("ExamContributeWorkspace", () =>
		import("./ExamContributeWorkspace").then((m) => ({
			default: m.ExamContributeWorkspace
		}))
	),
	ExamSimulator: lazyWithRetry("ExamSimulator", () =>
		import("./ExamSimulator").then((m) => ({
			default: m.ExamSimulator
		}))
	),
	OnboardingStepperDialog: lazyWithRetry("OnboardingStepperDialog", () =>
		import("./domains/identity/OnboardingWizardScreen").then((m) => ({
			default: m.OnboardingStepperDialog
		}))
	),
	RealWorldApplicationsView: lazyWithRetry("RealWorldApplicationsView", () =>
		import("./domains/curriculum/RealWorldApplicationsView").then((m) => ({
			default: m.RealWorldApplicationsView
		}))
	),
	StudentProgressDashboard: lazyWithRetry("StudentProgressDashboard", () =>
		import("./StudentProgressDashboard").then((m) => ({
			default: m.StudentProgressDashboard
		}))
	),
	StudentScheduleWorkspace: lazyWithRetry("StudentScheduleWorkspace", () =>
		import("./domains/schedule").then((m) => ({
			default: m.StudentScheduleWorkspace
		}))
	),
	StudyStudioWorkspace: lazyWithRetry("StudyStudioWorkspace", () =>
		import("./domains/curriculum/study-studio/StudyStudioWorkspace").then((m) => ({
			default: m.StudyStudioWorkspace
		}))
	),
	UserSettingsScreen: lazyWithRetry("UserSettingsScreen", () =>
		import("./domains/identity/UserSettingsScreen").then((m) => ({
			default: m.UserSettingsScreen
		}))
	)
}

const lazyEnSeedPacksAtom = Atom.make<ReadonlyArray<ConceptPack> | undefined>(undefined)
let enSeedPacksPromise: Promise<ReadonlyArray<ConceptPack>> | null = null

export function LazyAhademyAppShell(props: AhademyAppShellProps) {
	const [enSeedPacks, setEnSeedPacks] = useAtom(lazyEnSeedPacksAtom)

	const handleRequestEnSeedPacks = useCallback(() => {
		if (enSeedPacks !== undefined) {
			return
		}
		if (enSeedPacksPromise === null) {
			enSeedPacksPromise = import("@ahademy/content-cli/en").then(
				(mod) => mod.HIGH_SCHOOL_SEED_PACKS_EN
			)
		}
		void enSeedPacksPromise.then(
			(packs) => {
				setEnSeedPacks(packs)
			},
			() => {
				enSeedPacksPromise = null
			}
		)
	}, [enSeedPacks, setEnSeedPacks])

	return (
		<AhademyAppShellCore
			{...props}
			views={LAZY_SHELL_VIEWS}
			enSeedPacks={enSeedPacks}
			onRequestEnSeedPacks={handleRequestEnSeedPacks}
		/>
	)
}
