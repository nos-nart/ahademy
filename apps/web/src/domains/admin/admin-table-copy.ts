import type { DataTableCopy } from "@ahademy/ui"
import type { I18nMessages } from "../../i18n"

export function buildAdminDataTableCopy(
	adminCopy: I18nMessages["admin"],
	searchPlaceholder?: string
): DataTableCopy {
	return {
		searchPlaceholder: searchPlaceholder ?? adminCopy.tableSearchPlaceholder,
		clearSearchLabel: adminCopy.tableClearSearch,
		noResultsTitle: adminCopy.tableNoResultsTitle,
		noResultsDescription: adminCopy.tableNoResultsDescription,
		rowsPerPageLabel: adminCopy.tableRowsPerPage,
		previousPageLabel: adminCopy.tablePrevPage,
		nextPageLabel: adminCopy.tableNextPage,
		showingRange: adminCopy.tableShowingRangeFormat,
		pageIndicator: adminCopy.tablePageIndicatorFormat
	}
}
