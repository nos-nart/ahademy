import { TableHead, TableHeader, TableRow } from "@ahademy/ui"

interface AdminTableHeaderProps {
	readonly columns: ReadonlyArray<string>
}

/** Shared table header row for admin management tables. */
export function AdminTableHeader({ columns }: AdminTableHeaderProps) {
	return (
		<TableHeader>
			<TableRow>
				{columns.map((column) => (
					<TableHead key={column}>{column}</TableHead>
				))}
			</TableRow>
		</TableHeader>
	)
}
