import type { Subject } from "@ahademy/domain"
import type { AdminWorkspaceSection } from "./AdminSidebar"

export type AdminNavSection = "lessons" | "exams" | "moderation"

export type AdminRouteTarget =
	| { readonly section: "lessons"; readonly mode: "catalog" }
	| {
			readonly section: "lessons"
			readonly mode: "create"
			readonly defaultSubject?: Subject | undefined
	  }
	| {
			readonly section: "lessons"
			readonly mode: "edit"
			readonly conceptId: string
	  }
	| { readonly section: "exams"; readonly view: "library" | "editor" }
	| { readonly section: "moderation" }

export function adminSectionFromTarget(
	target: AdminRouteTarget
): AdminNavSection {
	return target.section
}

export function adminRouteTargetFromLegacySection(
	section: AdminWorkspaceSection
): AdminRouteTarget {
	switch (section) {
		case "lessons":
			return { section: "lessons", mode: "catalog" }
		case "exams":
			return { section: "exams", view: "editor" }
		case "storage":
			return { section: "exams", view: "library" }
		case "moderation":
			return { section: "moderation" }
	}
}

export function areAdminRouteTargetsEqual(
	a: AdminRouteTarget,
	b: AdminRouteTarget
): boolean {
	if (a.section !== b.section) {
		return false
	}
	if (a.section === "lessons" && b.section === "lessons") {
		if (a.mode !== b.mode) {
			return false
		}
		if (a.mode === "create" && b.mode === "create") {
			return a.defaultSubject === b.defaultSubject
		}
		if (a.mode === "edit" && b.mode === "edit") {
			return a.conceptId === b.conceptId
		}
		return true
	}
	if (a.section === "exams" && b.section === "exams") {
		return a.view === b.view
	}
	return true
}
