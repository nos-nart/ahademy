import type { ConceptPack } from "@ahademy/domain"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { lazy, useCallback } from "react"
import {
	AhademyAppShellCore,
	type AhademyAppShellProps,
	type AhademyShellViews
} from "./AhademyAppShellCore"
import { AdminSidebar } from "./domains/admin/AdminSidebar"

const LAZY_SHELL_VIEWS: AhademyShellViews = {
	AdminAccessDeniedView: lazy(() =>
		import("./domains/admin/AdminRouteGuard").then((m) => ({
			default: m.AdminAccessDeniedView
		}))
	),
	AdminExamsWorkspaceView: lazy(() =>
		import("./domains/admin/AdminExamsWorkspaceView").then((m) => ({
			default: m.AdminExamsWorkspaceView
		}))
	),
	AdminLessonEditorView: lazy(() =>
		import("./domains/admin/AdminLessonEditorView").then((m) => ({
			default: m.AdminLessonEditorView
		}))
	),
	AdminLessonsCatalogView: lazy(() =>
		import("./domains/admin/AdminLessonsCatalogView").then((m) => ({
			default: m.AdminLessonsCatalogView
		}))
	),
	AdminModerationView: lazy(() =>
		import("./domains/admin/AdminModerationView").then((m) => ({
			default: m.AdminModerationView
		}))
	),
	AdminSidebar,
	AuthLoginScreen: lazy(() =>
		import("./domains/identity/AuthLoginScreen").then((m) => ({
			default: m.AuthLoginScreen
		}))
	),
	ByokHomeworkSolverDrawer: lazy(() =>
		import("./ByokHomeworkSolverDrawer").then((m) => ({
			default: m.ByokHomeworkSolverDrawer
		}))
	),
	CommunityForum: lazy(() =>
		import("./CommunityForum").then((m) => ({
			default: m.CommunityForum
		}))
	),
	ConceptReader: lazy(() =>
		import("./ConceptReader").then((m) => ({
			default: m.ConceptReader
		}))
	),
	ExamContributeWorkspace: lazy(() =>
		import("./ExamContributeWorkspace").then((m) => ({
			default: m.ExamContributeWorkspace
		}))
	),
	ExamSimulator: lazy(() =>
		import("./ExamSimulator").then((m) => ({
			default: m.ExamSimulator
		}))
	),
	OnboardingStepperDialog: lazy(() =>
		import("./domains/identity/OnboardingWizardScreen").then((m) => ({
			default: m.OnboardingStepperDialog
		}))
	),
	RealWorldApplicationsView: lazy(() =>
		import("./domains/curriculum/RealWorldApplicationsView").then((m) => ({
			default: m.RealWorldApplicationsView
		}))
	),
	StudentProgressDashboard: lazy(() =>
		import("./StudentProgressDashboard").then((m) => ({
			default: m.StudentProgressDashboard
		}))
	),
	StudentScheduleWorkspace: lazy(() =>
		import("./domains/schedule").then((m) => ({
			default: m.StudentScheduleWorkspace
		}))
	),
	StudyStudioWorkspace: lazy(() =>
		import("./domains/curriculum/study-studio/StudyStudioWorkspace").then((m) => ({
			default: m.StudyStudioWorkspace
		}))
	),
	UserSettingsScreen: lazy(() =>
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
