import {
	type AdminGuardActor,
	type AdminRouteGuardDecision,
	evaluateAdminRouteGuard
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from "@ahademy/ui"
import { type AhademyLocale, MESSAGES } from "../../i18n"

export {
	type AdminGuardActor,
	type AdminRouteGuardDecision,
	evaluateAdminRouteGuard
}

export function AdminAccessDeniedView({
	decision,
	locale,
	onBackToStudent
}: {
	readonly decision: Extract<AdminRouteGuardDecision, { readonly allowed: false }>
	readonly locale: AhademyLocale
	readonly onBackToStudent: () => void
}) {
	const t = MESSAGES[locale]
	return (
		<main
			aria-label={
				locale === "en"
					? "Admin Access Restricted"
					: "Hạn chế quyền truy cập Quản trị"
			}
			data-slot="admin-guard-denied"
			className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground"
		>
			<div className="w-full max-w-lg">
				<Card>
					<CardHeader className="space-y-2">
						<div className="flex items-center gap-2">
							<Badge variant="outline" data-slot="admin-guard-reason-badge">
								{decision.reason === "unauthenticated"
									? t.admin.guardUnauthenticatedBadge
									: decision.reason === "banned"
										? locale === "en"
											? "Account Restricted"
											: "Tài khoản bị khóa"
										: locale === "en"
											? "Admin Role Required"
											: "Yêu cầu quyền Quản trị"}
							</Badge>
						</div>
						<CardTitle>
							{locale === "en"
								? "Admin Studio Access Denied"
								: "Từ chối truy cập Khu vực Quản trị (/admin)"}
						</CardTitle>
						<CardDescription>{decision.message}</CardDescription>
					</CardHeader>
					<CardContent className="flex justify-end">
						<Button
							type="button"
							size="sm"
							variant="default"
							data-slot="admin-guard-back-button"
							onClick={onBackToStudent}
						>
							{locale === "en"
								? "Return to Student Learning"
								: "Quay lại Trang Học tập"}
						</Button>
					</CardContent>
				</Card>
			</div>
		</main>
	)
}
