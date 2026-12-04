import type { ReactNode } from "react"

interface AdminSectionHeaderProps {
	readonly title: ReactNode
	readonly description: ReactNode
}

export function AdminSectionHeader({ title, description }: AdminSectionHeaderProps) {
	return (
		<header className="space-y-1">
			<h1 className="text-2xl font-bold tracking-tight">{title}</h1>
			<p className="text-sm text-muted-foreground">{description}</p>
		</header>
	)
}
