"use client";

import * as React from "react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { ChevronRight } from "lucide-react";

import { cn } from "../lib/utils";

export interface TreeKeyCommandInput {
	readonly key: string;
	readonly isBranch: boolean;
	readonly isExpanded: boolean;
	readonly hasChildren: boolean;
	readonly currentIndex: number;
	readonly totalVisible: number;
	readonly parentIndex: number | null;
	readonly firstChildIndex: number | null;
}

export type TreeKeyCommand =
	| { readonly type: "focus"; readonly index: number }
	| { readonly type: "expand" }
	| { readonly type: "collapse" }
	| { readonly type: "none" };

export function resolveTreeKeyCommand(input: TreeKeyCommandInput): TreeKeyCommand {
	if (input.totalVisible <= 0 || input.currentIndex < 0) {
		return { type: "none" };
	}
	switch (input.key) {
		case "ArrowDown": {
			const next = Math.min(input.totalVisible - 1, input.currentIndex + 1);
			return next !== input.currentIndex
				? { type: "focus", index: next }
				: { type: "none" };
		}
		case "ArrowUp": {
			const prev = Math.max(0, input.currentIndex - 1);
			return prev !== input.currentIndex
				? { type: "focus", index: prev }
				: { type: "none" };
		}
		case "Home":
			return input.currentIndex !== 0
				? { type: "focus", index: 0 }
				: { type: "none" };
		case "End": {
			const last = input.totalVisible - 1;
			return input.currentIndex !== last
				? { type: "focus", index: last }
				: { type: "none" };
		}
		case "ArrowRight": {
			if (!input.isBranch) {
				return { type: "none" };
			}
			if (!input.isExpanded) {
				return { type: "expand" };
			}
			if (input.hasChildren && input.firstChildIndex !== null) {
				return { type: "focus", index: input.firstChildIndex };
			}
			return { type: "none" };
		}
		case "ArrowLeft": {
			if (input.isBranch && input.isExpanded) {
				return { type: "collapse" };
			}
			if (input.parentIndex !== null) {
				return { type: "focus", index: input.parentIndex };
			}
			return { type: "none" };
		}
		default:
			return { type: "none" };
	}
}

interface TreeRootContextValue {
	readonly rootRef: React.RefObject<HTMLDivElement | null>;
	readonly expandedIds: ReadonlySet<string>;
	readonly selectedId: string | null;
	readonly focusedId: string | null;
	readonly activeTabStopId: string | null;
	readonly firstRenderedIdRef: React.MutableRefObject<string | null>;
	readonly setExpanded: (itemId: string, open: boolean) => void;
	readonly toggleExpanded: (itemId: string) => void;
	readonly selectItem: (itemId: string) => void;
	readonly setFocusedId: (itemId: string) => void;
}

const TreeRootContext = React.createContext<TreeRootContextValue | null>(null);

interface TreeItemContextValue {
	readonly itemId: string;
	readonly level: number;
	readonly isBranch: boolean;
	readonly isExpanded: boolean;
	readonly isSelected: boolean;
	readonly parentItemId: string | null;
	readonly isVisibleInTree: boolean;
}

const TreeItemContext = React.createContext<TreeItemContextValue | null>(null);

function useTreeRootContext(): TreeRootContextValue {
	const ctx = React.useContext(TreeRootContext);
	if (ctx === null) {
		throw new Error("Tree parts must be rendered inside Tree.Root.");
	}
	return ctx;
}

function useTreeItemContext(): TreeItemContextValue {
	const ctx = React.useContext(TreeItemContext);
	if (ctx === null) {
		throw new Error("Tree item parts must be rendered inside Tree.Item.");
	}
	return ctx;
}

export interface TreeRootProps extends React.HTMLAttributes<HTMLDivElement> {
	readonly expandedIds?: ReadonlySet<string> | undefined;
	readonly defaultExpandedIds?: ReadonlyArray<string> | undefined;
	readonly onExpandedIdsChange?:
		| ((nextExpandedIds: ReadonlySet<string>) => void)
		| undefined;
	readonly selectedId?: string | null | undefined;
	readonly onSelectedIdChange?: ((itemId: string) => void) | undefined;
}

function collectVisibleTreeItemIds(
	nodes: React.ReactNode,
	expandedIds: ReadonlySet<string>,
	out: Array<string>,
): void {
	React.Children.forEach(nodes, (child) => {
		if (
			!React.isValidElement<{
				readonly itemId?: unknown;
				readonly isBranch?: unknown;
				readonly children?: React.ReactNode;
			}>(child)
		) {
			return;
		}
		const candidateId =
			typeof child.props.itemId === "string" ? child.props.itemId : null;
		if (candidateId !== null) {
			out.push(candidateId);
			if (child.props.isBranch === true && !expandedIds.has(candidateId)) {
				return;
			}
		}
		if (child.props.children !== undefined) {
			collectVisibleTreeItemIds(child.props.children, expandedIds, out);
		}
	});
}

function TreeRoot({
	expandedIds: controlledExpandedIds,
	defaultExpandedIds,
	onExpandedIdsChange,
	selectedId = null,
	onSelectedIdChange,
	className,
	children,
	...props
}: TreeRootProps) {
	const rootRef = React.useRef<HTMLDivElement | null>(null);
	const firstRenderedIdRef = React.useRef<string | null>(null);
	firstRenderedIdRef.current = null;

	const [uncontrolledExpanded, setUncontrolledExpanded] = React.useState<
		ReadonlySet<string>
	>(() => new Set(defaultExpandedIds ?? []));
	const [focusedId, setFocusedId] = React.useState<string | null>(selectedId);

	const expandedIds = controlledExpandedIds ?? uncontrolledExpanded;

	const visibleIds: Array<string> = [];
	collectVisibleTreeItemIds(children, expandedIds, visibleIds);
	const visibleIdSet = new Set(visibleIds);
	const activeTabStopId =
		visibleIds.length > 0
			? focusedId !== null && visibleIdSet.has(focusedId)
				? focusedId
				: selectedId !== null && visibleIdSet.has(selectedId)
					? selectedId
					: (visibleIds[0] ?? null)
			: null;

	React.useEffect(() => {
		const visibleTriggers = getVisibleTreeTriggers(rootRef.current);
		if (visibleTriggers.length === 0) {
			return;
		}
		const hasRovingTabStop = visibleTriggers.some((btn) => btn.tabIndex === 0);
		if (!hasRovingTabStop) {
			const fallbackId = visibleTriggers[0]?.dataset["treeItemId"] ?? null;
			if (fallbackId !== null && fallbackId !== focusedId) {
				setFocusedId(fallbackId);
			}
		}
	});

	const setExpanded = React.useCallback(
		(itemId: string, open: boolean) => {
			const next = new Set(expandedIds);
			if (open) {
				next.add(itemId);
			} else {
				next.delete(itemId);
			}
			if (controlledExpandedIds === undefined) {
				setUncontrolledExpanded(next);
			}
			onExpandedIdsChange?.(next);
		},
		[controlledExpandedIds, expandedIds, onExpandedIdsChange],
	);

	const toggleExpanded = React.useCallback(
		(itemId: string) => {
			setExpanded(itemId, !expandedIds.has(itemId));
		},
		[expandedIds, setExpanded],
	);

	const selectItem = React.useCallback(
		(itemId: string) => {
			setFocusedId(itemId);
			onSelectedIdChange?.(itemId);
		},
		[onSelectedIdChange],
	);

	const contextValue = React.useMemo<TreeRootContextValue>(
		() => ({
			rootRef,
			expandedIds,
			selectedId,
			focusedId,
			activeTabStopId,
			firstRenderedIdRef,
			setExpanded,
			toggleExpanded,
			selectItem,
			setFocusedId,
		}),
		[
			expandedIds,
			selectedId,
			focusedId,
			activeTabStopId,
			setExpanded,
			toggleExpanded,
			selectItem,
		],
	);

	return (
		<TreeRootContext.Provider value={contextValue}>
			<div
				ref={rootRef}
				role="tree"
				data-slot="tree"
				className={cn("flex flex-col gap-0.5 select-none", className)}
				{...props}
			>
				{children}
			</div>
		</TreeRootContext.Provider>
	);
}

export interface TreeItemProps extends React.HTMLAttributes<HTMLDivElement> {
	readonly itemId: string;
	readonly isBranch?: boolean | undefined;
	readonly selected?: boolean | undefined;
}

function TreeItem({
	itemId,
	isBranch = false,
	selected,
	className,
	children,
	...props
}: TreeItemProps) {
	const root = useTreeRootContext();
	const parentItem = React.useContext(TreeItemContext);
	const level = (parentItem?.level ?? 0) + 1;
	const parentItemId = parentItem?.itemId ?? null;
	const isExpanded = isBranch && root.expandedIds.has(itemId);
	const isSelected = selected ?? root.selectedId === itemId;
	const isVisibleInTree =
		parentItem === null
			? true
			: parentItem.isVisibleInTree && parentItem.isExpanded;

	if (isVisibleInTree && root.firstRenderedIdRef.current === null) {
		root.firstRenderedIdRef.current = itemId;
	}

	const itemContext = React.useMemo<TreeItemContextValue>(
		() => ({
			itemId,
			level,
			isBranch,
			isExpanded,
			isSelected,
			parentItemId,
			isVisibleInTree,
		}),
		[
			itemId,
			level,
			isBranch,
			isExpanded,
			isSelected,
			parentItemId,
			isVisibleInTree,
		],
	);

	const sharedAttrs = {
		role: "treeitem" as const,
		"aria-level": level,
		"aria-expanded": isBranch ? isExpanded : undefined,
		"aria-selected": isSelected,
		"data-slot": "tree-item",
		"data-item-id": itemId,
		"data-parent-id": parentItemId ?? undefined,
		"data-branch": isBranch ? "true" : "false",
		"data-open": isExpanded ? "" : undefined,
		"data-selected": isSelected ? "" : undefined,
		className: cn("flex flex-col", className),
	};

	return (
		<TreeItemContext.Provider value={itemContext}>
			{isBranch ? (
				<CollapsiblePrimitive.Root
					open={isExpanded}
					onOpenChange={(nextOpen) => root.setExpanded(itemId, nextOpen)}
					{...sharedAttrs}
					{...props}
				>
					{children}
				</CollapsiblePrimitive.Root>
			) : (
				<div {...sharedAttrs} {...props}>
					{children}
				</div>
			)}
		</TreeItemContext.Provider>
	);
}

function TreeItemRow({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	const item = useTreeItemContext();
	return (
		<div
			data-slot="tree-item-row"
			data-open={item.isExpanded ? "" : undefined}
			data-selected={item.isSelected ? "" : undefined}
			className={cn(
				"group/tree-row flex min-w-0 items-center gap-1 rounded-sm border-2 border-transparent px-1 py-0.5 transition-colors duration-150",
				item.isSelected
					? "border-primary-border bg-primary/12 text-foreground"
					: "text-foreground hover:bg-accent/70",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

export interface TreeItemTriggerProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	readonly showChevron?: boolean | undefined;
}

function getVisibleTreeTriggers(rootEl: HTMLDivElement | null): Array<HTMLButtonElement> {
	if (rootEl === null) {
		return [];
	}
	const allTriggers = Array.from(
		rootEl.querySelectorAll<HTMLButtonElement>("[data-tree-trigger]"),
	);
	return allTriggers.filter(
		(btn) =>
			btn.closest("[data-tree-group][hidden], [data-tree-group][data-closed]") ===
			null,
	);
}

function TreeItemTrigger({
	showChevron,
	className,
	children,
	onClick,
	onFocus,
	onKeyDown,
	...props
}: TreeItemTriggerProps) {
	const root = useTreeRootContext();
	const item = useTreeItemContext();
	const shouldShowChevron = showChevron ?? item.isBranch;

	const isRovingTabStop =
		item.isVisibleInTree &&
		(root.activeTabStopId !== null
			? root.activeTabStopId === item.itemId
			: root.focusedId !== null
				? root.focusedId === item.itemId
				: root.selectedId !== null
					? root.selectedId === item.itemId
					: root.firstRenderedIdRef.current === item.itemId);

	const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
		onKeyDown?.(event);
		if (event.defaultPrevented) {
			return;
		}
		const visible = getVisibleTreeTriggers(root.rootRef.current);
		const currentIndex = visible.findIndex(
			(el) => el.dataset["treeItemId"] === item.itemId,
		);
		if (currentIndex < 0) {
			return;
		}
		const parentIndex =
			item.parentItemId !== null
				? visible.findIndex((el) => el.dataset["treeItemId"] === item.parentItemId)
				: -1;
		const firstChildIndex = visible.findIndex(
			(el) => el.dataset["parentItemId"] === item.itemId,
		);

		const command = resolveTreeKeyCommand({
			key: event.key,
			isBranch: item.isBranch,
			isExpanded: item.isExpanded,
			hasChildren: firstChildIndex >= 0,
			currentIndex,
			totalVisible: visible.length,
			parentIndex: parentIndex >= 0 ? parentIndex : null,
			firstChildIndex: firstChildIndex >= 0 ? firstChildIndex : null,
		});

		if (command.type === "none") {
			return;
		}
		event.preventDefault();
		if (command.type === "expand") {
			root.setExpanded(item.itemId, true);
			return;
		}
		if (command.type === "collapse") {
			root.setExpanded(item.itemId, false);
			return;
		}
		const nextEl = visible[command.index];
		const nextId = nextEl?.dataset["treeItemId"];
		if (nextEl !== undefined && nextId !== undefined) {
			root.setFocusedId(nextId);
			nextEl.focus();
		}
	};

	const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		root.setFocusedId(item.itemId);
		if (item.isBranch) {
			root.toggleExpanded(item.itemId);
		} else {
			root.selectItem(item.itemId);
		}
		onClick?.(event);
	};

	return (
		<button
			type="button"
			tabIndex={isRovingTabStop ? 0 : -1}
			data-slot="tree-item-trigger"
			onFocus={(event) => {
				root.setFocusedId(item.itemId);
				onFocus?.(event);
			}}
			onKeyDown={handleKeyDown}
			onClick={handleClick}
			className={cn(
				"flex min-w-0 flex-1 items-center gap-1.5 rounded-sm px-1.5 py-1 text-left text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border",
				item.isBranch ? "font-semibold text-foreground" : "text-foreground",
				className,
			)}
			{...props}
			data-tree-trigger=""
			data-tree-item-id={item.itemId}
			data-parent-item-id={item.parentItemId ?? undefined}
			data-open={item.isExpanded ? "" : undefined}
			data-selected={item.isSelected ? "" : undefined}
		>
			{shouldShowChevron ? (
				<ChevronRight
					data-slot="tree-chevron"
					aria-hidden="true"
					className={cn(
						"size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 ease-out",
						item.isExpanded && "rotate-90 text-foreground",
					)}
				/>
			) : null}
			{children}
		</button>
	);
}

function TreeItemAction({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="tree-item-action"
			className={cn("flex shrink-0 items-center gap-0.5", className)}
			{...props}
		>
			{children}
		</div>
	);
}

function TreeGroup({
	className,
	children,
	...props
}: React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Panel>) {
	return (
		<CollapsiblePrimitive.Panel
			role="group"
			data-slot="tree-group"
			className={cn(
				"ml-3 flex flex-col gap-0.5 border-l-2 border-border pl-2 py-0.5 overflow-hidden transition-[height,opacity] duration-150 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0",
				className,
			)}
			{...props}
			data-tree-group=""
		>
			{children}
		</CollapsiblePrimitive.Panel>
	);
}

const Tree = {
	Root: TreeRoot,
	Item: TreeItem,
	ItemRow: TreeItemRow,
	ItemTrigger: TreeItemTrigger,
	ItemAction: TreeItemAction,
	Group: TreeGroup,
};

export {
	Tree,
	TreeGroup,
	TreeItem,
	TreeItemAction,
	TreeItemRow,
	TreeItemTrigger,
	TreeRoot,
};
