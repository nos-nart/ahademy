import { Badge, type BadgeProps } from "@ahademy/ui"
import type { ReactNode } from "react"

interface AdminSectionHeaderBadge {
	readonly label: string
	readonly variant?: BadgeProps["variant"] | undefined
}

interface AdminSectionHeaderProps {
	readonly badges: ReadonlyArray<AdminSectionHeaderBadge>
	readonly title: ReactNode
	readonly description: ReactNode
}

/** Shared page header with status badges, title, and description for admin views. */
export function AdminSectionHeader({
	badges,
	title,
	description
}: AdminSectionHeaderProps) {
	return (
		<header className="space-y-1">
			<div className="flex flex-wrap items-center gap-2">
				{badges.map((badge) => (
					<Badge key={badge.label} variant={badge.variant ?? "outline"}>
						{badge.label}
					</Badge>
				))}
			</div>
			<h1 className="text-2xl font-bold tracking-tight">{title}</h1>
			<p className="text-sm text-muted-foreground">{description}</p>
		</header>
	)
}
