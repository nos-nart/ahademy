import { HIGH_SCHOOL_SEED_PACKS_EN } from "@ahademy/content-cli/en"
import type { AdminGuardActor } from "@ahademy/domain"
import { evaluateAdminRouteGuard } from "@ahademy/domain"
import {
	AhademyAppShellCore,
	type AhademyAppShellProps,
	AhademyFooter,
	type AhademyNavTab,
	type AhademyShellViews,
	SHELL_CONTAINER_CLASS
} from "./AhademyAppShellCore"
import { ByokHomeworkSolverDrawer } from "./ByokHomeworkSolverDrawer"
import { CommunityForum } from "./CommunityForum"
import { ConceptReader } from "./ConceptReader"
import {
	AdminAccessDeniedView,
	AdminExamsWorkspaceView,
	AdminLessonEditorView,
	AdminLessonsCatalogView,
	AdminModerationView,
	AdminSidebar,
	type AdminWorkspaceSection
} from "./domains/admin"
import { LearnHeroAndSearch } from "./domains/curriculum/LearnHeroAndSearch"
import { RealWorldApplicationsView } from "./domains/curriculum/RealWorldApplicationsView"
import { StudyStudioWorkspace } from "./domains/curriculum/study-studio"
import { AuthLoginScreen } from "./domains/identity/AuthLoginScreen"
import { OnboardingStepperDialog } from "./domains/identity/OnboardingWizardScreen"
import { type AhademyTheme, UserSettingsScreen } from "./domains/identity/UserSettingsScreen"
import { StudentScheduleWorkspace } from "./domains/schedule"
import { ExamContributeWorkspace } from "./ExamContributeWorkspace"
import { ExamSimulator } from "./ExamSimulator"
import { StudentProgressDashboard } from "./StudentProgressDashboard"

export {
	AdminAccessDeniedView,
	type AdminGuardActor,
	AdminModerationView,
	AdminSidebar,
	type AdminWorkspaceSection,
	type AhademyAppShellProps,
	AhademyFooter,
	type AhademyNavTab,
	type AhademyTheme,
	AuthLoginScreen,
	evaluateAdminRouteGuard,
	LearnHeroAndSearch,
	OnboardingStepperDialog,
	RealWorldApplicationsView,
	SHELL_CONTAINER_CLASS,
	UserSettingsScreen
}

const SYNC_SHELL_VIEWS: AhademyShellViews = {
	AdminAccessDeniedView,
	AdminExamsWorkspaceView,
	AdminLessonEditorView,
	AdminLessonsCatalogView,
	AdminModerationView,
	AdminSidebar,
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

export function AhademyAppShell(props: AhademyAppShellProps) {
	return (
		<AhademyAppShellCore
			{...props}
			views={SYNC_SHELL_VIEWS}
			enSeedPacks={HIGH_SCHOOL_SEED_PACKS_EN}
		/>
	)
}
