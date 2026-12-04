"use client"

import {
	columnFilteringFeature,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	createTableHook,
	filterFn_includesString,
	globalFilteringFeature,
	metaHelper,
	rowPaginationFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_basic,
	sortFn_datetime,
	sortFn_text,
	tableFeatures,
	type ColumnDef,
	type RowData,
	type SortingState,
	type TableOptions
} from "@tanstack/react-table"
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	Check,
	ChevronLeft,
	ChevronRight,
	Search,
	X
} from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Empty } from "./empty"
import { Input } from "./input"
import { Select } from "./select"
import { Skeleton } from "./skeleton"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "./table"

export interface DataTableColumnMeta {
	readonly minWidthClass?: string | undefined
	readonly headerClassName?: string | undefined
	readonly cellClassName?: string | undefined
	readonly align?: "left" | "right" | undefined
}

export const dataTableFeatures = tableFeatures({
	columnMeta: metaHelper<DataTableColumnMeta>(),
	columnFilteringFeature,
	globalFilteringFeature,
	rowSortingFeature,
	rowPaginationFeature,
	filteredRowModel: createFilteredRowModel(),
	sortedRowModel: createSortedRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	filterFns: {
		includesString: filterFn_includesString
	},
	sortFns: {
		alphanumeric: sortFn_alphanumeric,
		text: sortFn_text,
		basic: sortFn_basic,
		datetime: sortFn_datetime
	}
})

export type DataTableFeatures = typeof dataTableFeatures

// Keep the hook factory at module scope so its registry and contexts remain stable across renders.
const {
	createAppColumnHelper: createDataTableColumnHelper,
	useAppTable: useDataTable
} = createTableHook({
	features: dataTableFeatures,
	globalFilterFn: "includesString",
	sortDescFirst: false
})

export { createDataTableColumnHelper }

export type DataTableColumnDef<TData extends RowData, TValue = any> = ColumnDef<
	DataTableFeatures,
	TData,
	TValue
>

export interface DataTableCopy {
	readonly searchPlaceholder?: string | undefined
	readonly clearSearchLabel?: string | undefined
	readonly noResultsTitle?: string | undefined
	readonly noResultsDescription?: string | undefined
	readonly rowsPerPageLabel?: string | undefined
	readonly previousPageLabel?: string | undefined
	readonly nextPageLabel?: string | undefined
	readonly showingRange?:
		| ((start: number, end: number, total: number) => string)
		| undefined
	readonly pageIndicator?:
		| ((page: number, pageCount: number) => string)
		| undefined
}

export interface DataTableProps<TData extends RowData> {
	readonly data: ReadonlyArray<TData>
	readonly columns: ReadonlyArray<DataTableColumnDef<TData, any>>
	readonly title?: React.ReactNode | undefined
	readonly description?: React.ReactNode | undefined
	readonly searchable?: boolean | undefined
	readonly toolbarFilters?: React.ReactNode | undefined
	readonly toolbarActions?: React.ReactNode | undefined
	readonly minTableWidthClass?: string | undefined
	readonly isLoading?: boolean | undefined
	readonly loadingRowCount?: number | undefined
	readonly loadingDataSlot?: string | undefined
	readonly emptyState?: React.ReactNode | undefined
	readonly enablePagination?: boolean | undefined
	readonly defaultPageSize?: number | undefined
	readonly pageSizeOptions?: ReadonlyArray<number> | undefined
	readonly initialSorting?: SortingState | undefined
	readonly getRowId?: ((row: TData, index: number) => string) | undefined
	readonly rowDataSlot?: string | undefined
	readonly getRowClassName?: ((row: TData) => string | undefined) | undefined
	readonly copy?: DataTableCopy | undefined
	readonly dataSlot?: string | undefined
	readonly className?: string | undefined
}

const EMPTY_SORTING: SortingState = []
const DEFAULT_PAGE_SIZE = 10
const DEFAULT_PAGE_SIZE_OPTIONS: ReadonlyArray<number> = [10, 20, 50]
const DEFAULT_LOADING_ROW_COUNT = 5
const SKELETON_WIDTH_CLASSES = ["w-3/4", "w-2/3", "w-1/2", "w-5/6"] as const

interface ResolvedDataTableCopy {
	readonly searchPlaceholder: string
	readonly clearSearchLabel: string
	readonly noResultsTitle: string
	readonly noResultsDescription: string
	readonly rowsPerPageLabel: string
	readonly previousPageLabel: string
	readonly nextPageLabel: string
	readonly showingRange: (start: number, end: number, total: number) => string
	readonly pageIndicator: (page: number, pageCount: number) => string
}

const DEFAULT_DATA_TABLE_COPY: ResolvedDataTableCopy = {
	searchPlaceholder: "Search...",
	clearSearchLabel: "Clear search",
	noResultsTitle: "No results found",
	noResultsDescription: "Try adjusting your search or filter criteria.",
	rowsPerPageLabel: "Rows per page",
	previousPageLabel: "Previous",
	nextPageLabel: "Next",
	showingRange: (start, end, total) => `Showing ${start}–${end} of ${total}`,
	pageIndicator: (page, pageCount) => `Page ${page} of ${pageCount}`
}

function resolveDataTableCopy(copy?: DataTableCopy): ResolvedDataTableCopy {
	if (copy === undefined) {
		return DEFAULT_DATA_TABLE_COPY
	}
	return {
		searchPlaceholder:
			copy.searchPlaceholder ?? DEFAULT_DATA_TABLE_COPY.searchPlaceholder,
		clearSearchLabel:
			copy.clearSearchLabel ?? DEFAULT_DATA_TABLE_COPY.clearSearchLabel,
		noResultsTitle:
			copy.noResultsTitle ?? DEFAULT_DATA_TABLE_COPY.noResultsTitle,
		noResultsDescription:
			copy.noResultsDescription ?? DEFAULT_DATA_TABLE_COPY.noResultsDescription,
		rowsPerPageLabel:
			copy.rowsPerPageLabel ?? DEFAULT_DATA_TABLE_COPY.rowsPerPageLabel,
		previousPageLabel:
			copy.previousPageLabel ?? DEFAULT_DATA_TABLE_COPY.previousPageLabel,
		nextPageLabel: copy.nextPageLabel ?? DEFAULT_DATA_TABLE_COPY.nextPageLabel,
		showingRange: copy.showingRange ?? DEFAULT_DATA_TABLE_COPY.showingRange,
		pageIndicator: copy.pageIndicator ?? DEFAULT_DATA_TABLE_COPY.pageIndicator
	}
}

export function DataTable<TData extends RowData>({
	data,
	columns,
	title,
	description,
	searchable = false,
	toolbarFilters,
	toolbarActions,
	minTableWidthClass,
	isLoading = false,
	loadingRowCount = DEFAULT_LOADING_ROW_COUNT,
	loadingDataSlot,
	emptyState,
	enablePagination = true,
	defaultPageSize = DEFAULT_PAGE_SIZE,
	pageSizeOptions,
	initialSorting,
	getRowId,
	rowDataSlot,
	getRowClassName,
	copy,
	dataSlot,
	className
}: DataTableProps<TData>) {
	const resolvedCopy = React.useMemo(() => resolveDataTableCopy(copy), [copy])
	const paginationEnabled = enablePagination !== false
	const resolvedDefaultPageSize =
		Number.isFinite(defaultPageSize) && defaultPageSize > 0
			? defaultPageSize
			: DEFAULT_PAGE_SIZE

	const tableOptions = React.useMemo(() => {
		const options: Omit<TableOptions<DataTableFeatures, TData>, "features"> = {
			data,
			columns,
			manualPagination: !paginationEnabled,
			initialState: {
				sorting: initialSorting ?? EMPTY_SORTING,
				pagination: {
					pageIndex: 0,
					pageSize: resolvedDefaultPageSize
				}
			}
		}
		if (getRowId !== undefined) {
			options.getRowId = getRowId
		}
		return options
	}, [
		data,
		columns,
		paginationEnabled,
		initialSorting,
		resolvedDefaultPageSize,
		getRowId
	])

	const table = useDataTable(tableOptions)

	const searchValue =
		typeof table.state.globalFilter === "string" ? table.state.globalFilter : ""
	const rows = table.getRowModel().rows
	const filteredRowCount = table.getPrePaginatedRowModel().rows.length
	const { pageIndex, pageSize } = table.state.pagination
	const pageCount = Math.max(1, table.getPageCount())
	const clampedPageIndex = Math.min(pageIndex, pageCount - 1)
	const rangeStart =
		filteredRowCount === 0 ? 0 : clampedPageIndex * pageSize + 1
	const rangeEnd =
		filteredRowCount === 0
			? 0
			: Math.min(filteredRowCount, (clampedPageIndex + 1) * pageSize)

	const rawPageSizeOptions = pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS
	const hasMultiplePageSizeOptions = rawPageSizeOptions.length > 1
	const normalizedPageSizeOptions = React.useMemo(() => {
		const sizes = new Set<number>(
			rawPageSizeOptions.filter((size) => Number.isFinite(size) && size > 0)
		)
		if (Number.isFinite(pageSize) && pageSize > 0) {
			sizes.add(pageSize)
		}
		return Array.from(sizes).sort((a, b) => a - b)
	}, [rawPageSizeOptions, pageSize])

	const showToolbar = Boolean(
		searchable || toolbarFilters || toolbarActions || title || description
	)
	const showPaginationFooter =
		!isLoading &&
		paginationEnabled &&
		filteredRowCount > 0 &&
		(filteredRowCount > pageSize || hasMultiplePageSizeOptions)

	const handleSearchChange = React.useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			table.setGlobalFilter(event.target.value)
		},
		[table]
	)

	const handleClearSearch = React.useCallback(() => {
		table.setGlobalFilter("")
	}, [table])

	const handlePageSizeChange = React.useCallback(
		(nextValue: string | null) => {
			if (nextValue === null) {
				return
			}
			const parsed = Number(nextValue)
			if (Number.isFinite(parsed) && parsed > 0) {
				table.setPageSize(parsed)
			}
		},
		[table]
	)

	const headerGroups = table.getHeaderGroups()
	const leafColumns = table.getAllLeafColumns()
	const skeletonRows = React.useMemo(
		() =>
			Array.from(
				{ length: Math.max(1, loadingRowCount) },
				(_, index) => index
			),
		[loadingRowCount]
	)

	return (
		<div
			data-slot={dataSlot ?? "data-table"}
			className={cn(
				"min-w-0 w-full overflow-hidden rounded border border-border/80 bg-card",
				className
			)}
		>
			{showToolbar ? (
				<div
					data-slot="data-table-toolbar"
					className="flex flex-wrap items-center justify-between gap-3 border-b border-border/75 px-4 py-3"
				>
					<div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
						{title || description ? (
							<div className="min-w-0">
								{title ? (
									<div className="text-sm font-semibold text-foreground">
										{title}
									</div>
								) : null}
								{description ? (
									<p className="text-xs text-muted-foreground">{description}</p>
								) : null}
							</div>
						) : null}
						{searchable ? (
							<div className="relative min-w-[220px] flex-1 sm:max-w-sm">
								<Search
									aria-hidden="true"
									className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
								/>
								<Input
									type="search"
									variant="outline"
									data-slot="data-table-search"
									value={searchValue}
									onChange={handleSearchChange}
									placeholder={resolvedCopy.searchPlaceholder}
									aria-label={resolvedCopy.searchPlaceholder}
									className="h-9 pl-9 pr-8 text-sm [&::-webkit-search-cancel-button]:hidden"
								/>
								{searchValue.length > 0 ? (
									<button
										type="button"
										data-slot="data-table-search-clear"
										onClick={handleClearSearch}
										aria-label={resolvedCopy.clearSearchLabel}
										className="absolute top-1/2 right-2 inline-flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
									>
										<X aria-hidden="true" className="size-3.5" />
									</button>
								) : null}
							</div>
						) : null}
						{toolbarFilters ? (
							<div className="flex flex-wrap items-center gap-2">
								{toolbarFilters}
							</div>
						) : null}
					</div>
					{toolbarActions ? (
						<div className="flex flex-wrap items-center gap-2">
							{toolbarActions}
						</div>
					) : null}
				</div>
			) : null}

			{isLoading ? (
				<Table
					variant="flush"
					className={cn("min-w-[760px]", minTableWidthClass)}
				>
					<TableHeader>
						{headerGroups.map((headerGroup) => (
							<TableRow
								key={headerGroup.id}
								className="hover:bg-transparent dark:hover:bg-transparent"
							>
								{headerGroup.headers.map((header) => {
									const meta = header.column.columnDef.meta
									const alignRight = meta?.align === "right"
									return (
										<TableHead
											key={header.id}
											colSpan={header.colSpan > 1 ? header.colSpan : undefined}
											className={cn(
												alignRight && "text-right",
												meta?.minWidthClass,
												meta?.headerClassName
											)}
										>
											{header.isPlaceholder ? null : (
												<table.FlexRender header={header} />
											)}
										</TableHead>
									)
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody
						data-slot={loadingDataSlot ?? "data-table-loading"}
						aria-busy="true"
					>
						{skeletonRows.map((rowIndex) => (
							<TableRow
								key={`skeleton-row-${rowIndex}`}
								className="hover:bg-transparent dark:hover:bg-transparent"
							>
								{leafColumns.map((column, colIndex) => {
									const meta = column.columnDef.meta
									const alignRight = meta?.align === "right"
									const widthClass =
										SKELETON_WIDTH_CLASSES[
											(rowIndex + colIndex) % SKELETON_WIDTH_CLASSES.length
										]
									return (
										<TableCell
											key={`skeleton-cell-${rowIndex}-${column.id}`}
											className={cn(
												alignRight && "text-right",
												meta?.minWidthClass,
												meta?.cellClassName
											)}
										>
											<Skeleton
												className={cn(
													"h-4",
													widthClass,
													alignRight && "ml-auto"
												)}
											/>
										</TableCell>
									)
								})}
							</TableRow>
						))}
					</TableBody>
				</Table>
			) : rows.length === 0 ? (
				<div data-slot="data-table-empty" className="w-full">
					{data.length > 0 && searchValue.trim().length > 0 ? (
						<Empty
							variant="plain"
							title={resolvedCopy.noResultsTitle}
							description={resolvedCopy.noResultsDescription}
						/>
					) : (
						(emptyState ?? (
							<Empty
								variant="plain"
								title={resolvedCopy.noResultsTitle}
								description={resolvedCopy.noResultsDescription}
							/>
						))
					)}
				</div>
			) : (
				<Table
					variant="flush"
					className={cn("min-w-[760px]", minTableWidthClass)}
				>
					<TableHeader>
						{headerGroups.map((headerGroup) => (
							<TableRow
								key={headerGroup.id}
								className="hover:bg-transparent dark:hover:bg-transparent"
							>
								{headerGroup.headers.map((header) => {
									const meta = header.column.columnDef.meta
									const canSort =
										!header.isPlaceholder && header.column.getCanSort()
									const sortDirection = canSort
										? header.column.getIsSorted()
										: false
									const ariaSort = canSort
										? sortDirection === "asc"
											? "ascending"
											: sortDirection === "desc"
												? "descending"
												: "none"
										: undefined
									const alignRight = meta?.align === "right"
									return (
										<TableHead
											key={header.id}
											colSpan={header.colSpan > 1 ? header.colSpan : undefined}
											aria-sort={ariaSort}
											className={cn(
												alignRight && "text-right",
												meta?.minWidthClass,
												meta?.headerClassName
											)}
										>
											{header.isPlaceholder ? null : canSort ? (
												<button
													type="button"
													data-slot="data-table-sort-button"
													onClick={header.column.getToggleSortingHandler()}
													className={cn(
														"inline-flex items-center gap-1.5 rounded-sm font-semibold text-foreground transition-colors duration-150 ease-out hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
														alignRight && "ml-auto flex-row-reverse"
													)}
												>
													<span>
														<table.FlexRender header={header} />
													</span>
													{sortDirection === "asc" ? (
														<ArrowUp
															aria-hidden="true"
															className="size-3.5 shrink-0 text-accent-ink"
														/>
													) : sortDirection === "desc" ? (
														<ArrowDown
															aria-hidden="true"
															className="size-3.5 shrink-0 text-accent-ink"
														/>
													) : (
														<ArrowUpDown
															aria-hidden="true"
															className="size-3.5 shrink-0 text-muted-foreground/70"
														/>
													)}
												</button>
											) : (
												<table.FlexRender header={header} />
											)}
										</TableHead>
									)
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{rows.map((row) => (
							<TableRow
								key={row.id}
								data-slot={rowDataSlot ?? "table-row"}
								className={getRowClassName?.(row.original)}
							>
								{row.getAllCells().map((cell) => {
									const meta = cell.column.columnDef.meta
									const alignRight = meta?.align === "right"
									return (
										<TableCell
											key={cell.id}
											className={cn(
												alignRight && "text-right tabular-nums",
												meta?.minWidthClass,
												meta?.cellClassName
											)}
										>
											<table.FlexRender cell={cell} />
										</TableCell>
									)
								})}
							</TableRow>
						))}
					</TableBody>
				</Table>
			)}

			{showPaginationFooter ? (
				<div
					data-slot="data-table-footer"
					className="flex flex-wrap items-center justify-between gap-3 border-t border-border/75 px-4 py-2.5"
				>
					<div
						data-slot="data-table-summary"
						className="text-xs text-muted-foreground tabular-nums"
					>
						{resolvedCopy.showingRange(
							rangeStart,
							rangeEnd,
							filteredRowCount
						)}
					</div>
					<div className="flex flex-wrap items-center gap-4">
						{hasMultiplePageSizeOptions ? (
							<div className="flex items-center gap-2">
								<span className="text-xs text-muted-foreground">
									{resolvedCopy.rowsPerPageLabel}
								</span>
								<Select.Root
									value={String(pageSize)}
									onValueChange={handlePageSizeChange}
								>
									<Select.Trigger
										variant="outline"
										data-slot="data-table-page-size"
										aria-label={resolvedCopy.rowsPerPageLabel}
										className="h-7 min-w-[4.5rem] px-2.5 py-1 text-xs tabular-nums"
									>
										<Select.Value>{pageSize}</Select.Value>
										<Select.Icon className="size-3.5" />
									</Select.Trigger>
									<Select.Portal>
										<Select.Positioner>
											<Select.Popup className="elevate">
												<Select.List>
													{normalizedPageSizeOptions.map((sizeOption) => (
														<Select.Item
															key={sizeOption}
															value={String(sizeOption)}
														>
															<Select.ItemText className="tabular-nums">
																{sizeOption}
															</Select.ItemText>
															<Select.ItemIndicator>
																<Check
																	aria-hidden="true"
																	className="size-3.5"
																/>
															</Select.ItemIndicator>
														</Select.Item>
													))}
												</Select.List>
											</Select.Popup>
										</Select.Positioner>
									</Select.Portal>
								</Select.Root>
							</div>
						) : null}
						<div className="flex items-center gap-2">
							<span
								data-slot="data-table-page-indicator"
								className="text-xs text-muted-foreground tabular-nums"
							>
								{resolvedCopy.pageIndicator(clampedPageIndex + 1, pageCount)}
							</span>
							<div className="flex items-center gap-1.5">
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="data-table-prev-page"
									disabled={!table.getCanPreviousPage()}
									onClick={() => table.previousPage()}
								>
									<ChevronLeft aria-hidden="true" className="size-3.5" />
									<span>{resolvedCopy.previousPageLabel}</span>
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="data-table-next-page"
									disabled={!table.getCanNextPage()}
									onClick={() => table.nextPage()}
								>
									<span>{resolvedCopy.nextPageLabel}</span>
									<ChevronRight aria-hidden="true" className="size-3.5" />
								</Button>
							</div>
						</div>
					</div>
				</div>
			) : null}
		</div>
	)
}
