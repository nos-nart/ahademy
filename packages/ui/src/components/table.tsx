import * as React from "react";
import { cn } from "../lib/utils";

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
	variant?: "framed" | "flush" | undefined;
}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
	({ className, variant = "framed", ...props }, ref) => (
		<div
			data-slot="table-container"
			data-variant={variant}
			className={cn(
				"relative w-full overflow-x-auto overscroll-x-contain",
				variant === "framed" && "rounded border border-border/80 bg-card",
			)}
		>
			<table
				data-slot="table"
				ref={ref}
				className={cn("w-full caption-bottom text-sm", className)}
				{...props}
			/>
		</div>
	),
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<
	HTMLTableSectionElement,
	React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
	<thead
		data-slot="table-header"
		ref={ref}
		className={cn("[&_tr]:border-b [&_tr]:border-border/80 bg-muted/45 dark:bg-muted/35", className)}
		{...props}
	/>
));
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
	HTMLTableSectionElement,
	React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
	<tbody
		data-slot="table-body"
		ref={ref}
		className={cn("[&_tr:last-child]:border-0", className)}
		{...props}
	/>
));
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
	HTMLTableSectionElement,
	React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
	<tfoot
		data-slot="table-footer"
		ref={ref}
		className={cn(
			"border-t border-border bg-muted/50 font-medium [&>tr]:last:border-b-0",
			className,
		)}
		{...props}
	/>
));
TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
	({ className, ...props }, ref) => (
		<tr
			data-slot="table-row"
			ref={ref}
			className={cn(
				"border-b border-border/75 transition-colors duration-150 ease-out hover:bg-muted/40 dark:hover:bg-muted/30 data-[state=selected]:bg-muted",
				className,
			)}
			{...props}
		/>
	),
);
TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<
	HTMLTableCellElement,
	React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
	<th
		data-slot="table-head"
		ref={ref}
		className={cn(
			"h-10 px-4 text-left align-middle font-semibold whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0",
			className,
		)}
		{...props}
	/>
));
TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
	HTMLTableCellElement,
	React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
	<td
		data-slot="table-cell"
		ref={ref}
		className={cn("p-4 align-middle [&:has([role=checkbox])]:pr-0", className)}
		{...props}
	/>
));
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
	HTMLTableCaptionElement,
	React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
	<caption
		data-slot="table-caption"
		ref={ref}
		className={cn("mt-4 pb-4 text-sm text-muted-foreground", className)}
		{...props}
	/>
));
TableCaption.displayName = "TableCaption";

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
