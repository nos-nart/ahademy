import type {
	MindMapCrossLink,
	MindMapInspectorViewMode,
	MindMapNode,
	MindMapNodeCategory,
	StudyStudioSurface
} from "@ahademy/domain"
import { ArrowRight, Eye, FilePenLine, Link2, Sparkles, Trash2 } from "lucide-react"
import {
	lazy,
	type ReactNode,
	type RefObject,
	Suspense,
	useMemo,
	useSyncExternalStore
} from "react"
import { Button } from "../components/button"
import { ButtonGroup } from "../components/button-group"
import { Input } from "../components/input"
import {
	type ConnectMessage,
	connectMessage
} from "../components/node-flow-canvas"
import { cn } from "../lib/utils"
import { StemMarkdownRenderer } from "../stem/StemMarkdownRenderer"

const AsyncStemMarkdownEditor = lazy(() =>
	import("../stem/StemMarkdownEditor").then((mod) => ({
		default: mod.StemMarkdownEditor
	}))
)

const EMPTY_SUBSCRIBE = () => () => {}

function useIsHydratedClient(): boolean {
	return useSyncExternalStore(
		EMPTY_SUBSCRIBE,
		() => true,
		() => false
	)
}

function MindMapEditorFallback({
	docId,
	value,
	placeholder,
	onChange,
	onBlur,
	className
}: {
	readonly docId: string
	readonly value: string
	readonly placeholder: string
	readonly onChange: (nextMarkdown: string) => void
	readonly onBlur: () => void
	readonly className?: string | undefined
}) {
	return (
		<div
			data-slot="stem-markdown-editor"
			data-doc-id={docId}
			data-variant="document"
			className={cn(
				"flex min-h-0 flex-1 flex-col overflow-hidden bg-background",
				className
			)}
		>
			<div
				data-slot="stem-markdown-editor-toolbar"
				className="flex h-[42px] shrink-0 items-center border-y border-border/70 bg-muted/25 px-2.5 py-1.5"
			/>
			<textarea
				value={value}
				placeholder={placeholder}
				onChange={(event) => onChange(event.currentTarget.value)}
				onBlur={onBlur}
				className="min-h-0 flex-1 resize-none bg-transparent px-5 py-4 font-sans text-sm leading-relaxed text-foreground focus:outline-none"
			/>
		</div>
	)
}

const EDITABLE_NODE_CATEGORIES: ReadonlyArray<
	Exclude<MindMapNodeCategory, "root">
> = ["eli5", "formula", "problem_type", "method", "step"]

export const MIND_MAP_COPY = {
	vi: {
		expandAll: "Mở toàn bộ nhánh",
		collapseAll: "Thu gọn nhánh",
		zoomIn: "Phóng to",
		zoomOut: "Thu nhỏ",
		resetView: "Căn giữa sơ đồ",
		fitToScreen: "Vừa khung nhìn",
		tidyLayout: "Sắp xếp gọn",
		exportJson: "Xuất (.json)",
		importJson: "Nhập",
		askAi: "Hỏi AI về nhánh này",
		addChild: "Thêm khối con",
		addChildShort: "Khối con",
		addChildShortcut: "Thêm khối con (Tab)",
		addSibling: "Thêm khối ngang (Enter)",
		editNode: "Sửa khối (F2)",
		deleteNode: "Xóa khối (Delete)",
		undo: "Hoàn tác (Ctrl/Cmd+Z)",
		redo: "Làm lại (Ctrl/Cmd+Shift+Z)",
		newBlockDefault: "Khối mới",
		labelPlaceholder: "Tên khối / ý chính...",
		categoryGroupAriaLabel: "Phân loại khối",
		detailPlaceholder:
			"Viết ghi chú Markdown, công thức $n = \\frac{m}{M}$ hoặc bấm nút chèn nhanh bên trên...",
		inspectorAriaLabel: "Ghi chú và thuộc tính khối sơ đồ tư duy",
		notesHeading: "Ghi chú & công thức",
		writeMode: "Soạn thảo",
		previewMode: "Xem trước",
		autosaveHint: "Tự động lưu",
		emptyDetailHint:
			"Chưa có ghi chú. Chuyển sang Soạn thảo để thêm Markdown và công thức toán học.",
		shortcutHint:
			"Kéo khối · Shift+kéo nhánh · Kéo cổng hoặc C để nối",
		nodeRoleDescription: "khối sơ đồ tư duy",
		nodeAriaLabel: (title: string, connectionCount: number) =>
			`${title}, ${connectionCount} kết nối`,
		portInAria: (title: string) => `Cổng vào của ${title}`,
		portOutAria: (title: string) => `Kéo từ cổng ra của ${title} để nối chéo`,
		crossLinkAria: (
			fromTitle: string,
			toTitle: string,
			label?: string | undefined
		) =>
			label !== undefined && label.trim().length > 0
				? `Liên kết chéo từ ${fromTitle} tới ${toTitle}: ${label}`
				: `Liên kết chéo từ ${fromTitle} tới ${toTitle}`,
		connectMessage: (
			message: ConnectMessage,
			label: (portKey: string) => string
		) => {
			if (message.type === "start") {
				return `Đang nối từ ${label(message.from)}. Dùng phím mũi tên chọn đích, Enter để nối, Escape để hủy.`
			}
			if (message.type === "target") {
				return `Đích nối: ${label(message.to)}.`
			}
			if (message.type === "connect") {
				return `Đã nối ${label(message.from)} tới ${label(message.to)}.`
			}
			return "Đã hủy chế độ nối."
		},
		crossLinkInspectorHeading: "Liên kết chéo",
		crossLinkLabelHeading: "Nhãn liên kết (tùy chọn)",
		crossLinkLabelPlaceholder:
			"Ví dụ: Tỉ lệ nghịch, Bẫy thường gặp, Hệ quả...",
		crossLinkDeleteButton: "Xóa liên kết",
		crossLinkBackToNode: "Quay lại ghi chú khối",
		categories: {
			eli5: "Trực giác",
			formula: "Công thức",
			problem_type: "Dạng bài",
			method: "Phương pháp",
			step: "Bước giải"
		} satisfies Readonly<Record<Exclude<MindMapNodeCategory, "root">, string>>,
		hint: "Kéo khối tự do, giữ Shift để kéo cả nhánh, kéo cổng tròn hoặc nhấn C để tạo liên kết chéo."
	},
	en: {
		expandAll: "Expand all",
		collapseAll: "Collapse all",
		zoomIn: "Zoom in",
		zoomOut: "Zoom out",
		resetView: "Reset view",
		fitToScreen: "Fit to screen",
		tidyLayout: "Tidy Layout",
		exportJson: "Export (.json)",
		importJson: "Import",
		askAi: "Ask AI about this branch",
		addChild: "Add child block",
		addChildShort: "Add block",
		addChildShortcut: "Add child block (Tab)",
		addSibling: "Add sibling block (Enter)",
		editNode: "Edit block (F2)",
		deleteNode: "Remove block (Delete)",
		undo: "Undo (Ctrl/Cmd+Z)",
		redo: "Redo (Ctrl/Cmd+Shift+Z)",
		newBlockDefault: "New block",
		labelPlaceholder: "Block title...",
		categoryGroupAriaLabel: "Block category",
		detailPlaceholder:
			"Write Markdown notes, formulas like $n = \\frac{m}{M}$, or use quick-insert above...",
		inspectorAriaLabel: "Mind map block notes and properties",
		notesHeading: "Notes & formulas",
		writeMode: "Write",
		previewMode: "Preview",
		autosaveHint: "Autosaved",
		emptyDetailHint:
			"No notes yet. Switch to Write to add Markdown and STEM formulas.",
		shortcutHint:
			"Drag blocks · Shift+drag subtree · Drag ports or C to connect",
		nodeRoleDescription: "mind map block",
		nodeAriaLabel: (title: string, connectionCount: number) =>
			`${title}, ${connectionCount} ${connectionCount === 1 ? "connection" : "connections"}`,
		portInAria: (title: string) => `Incoming port on ${title}`,
		portOutAria: (title: string) =>
			`Drag outgoing port from ${title} to create a cross-link`,
		crossLinkAria: (
			fromTitle: string,
			toTitle: string,
			label?: string | undefined
		) =>
			label !== undefined && label.trim().length > 0
				? `Cross-link from ${fromTitle} to ${toTitle}: ${label}`
				: `Cross-link from ${fromTitle} to ${toTitle}`,
		connectMessage: (
			message: ConnectMessage,
			label: (portKey: string) => string
		) => connectMessage(message, label),
		crossLinkInspectorHeading: "Cross-link",
		crossLinkLabelHeading: "Link label (optional)",
		crossLinkLabelPlaceholder:
			"e.g. Inverse relation, Common trap, Prerequisite...",
		crossLinkDeleteButton: "Delete Link",
		crossLinkBackToNode: "Back to block notes",
		categories: {
			eli5: "Intuition",
			formula: "Formula",
			problem_type: "Problem type",
			method: "Method",
			step: "Step"
		} satisfies Readonly<Record<Exclude<MindMapNodeCategory, "root">, string>>,
		hint: "Drag blocks freely, hold Shift for a subtree, drag circular ports or press C to wire cross-links."
	}
} as const

export type MindMapCopy = (typeof MIND_MAP_COPY)[keyof typeof MIND_MAP_COPY]

export interface MindMapInspectorProps {
	readonly copy: MindMapCopy
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly docScopeKey: string
	readonly activeNode: MindMapNode
	readonly rootNodeId?: string | undefined
	readonly selectedCrossLink: MindMapCrossLink | null
	readonly formattedLabels: ReadonlyMap<string, string>
	readonly breadcrumb: string
	readonly inspectorViewMode: MindMapInspectorViewMode
	readonly titleInputRef: RefObject<HTMLInputElement | null>
	readonly crossLinkLabelInputRef: RefObject<HTMLInputElement | null>
	readonly inspectorFooter?: ReactNode | undefined
	readonly onPatchTitle: (nodeId: string, label: string) => void
	readonly onPatchDetail: (nodeId: string, detailMarkdown: string) => void
	readonly onSelectCategory: (
		nodeId: string,
		category: MindMapNodeCategory
	) => void
	readonly onFlushEdits: () => void
	readonly onSetViewMode: (mode: MindMapInspectorViewMode) => void
	readonly onUpdateCrossLinkLabel: (linkId: string, label: string) => void
	readonly onDeleteCrossLink: (linkId: string) => void
	readonly onClearSelectedCrossLink: () => void
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
}

function useSyncedInputRef(
	targetRef: RefObject<HTMLInputElement | null>,
	expectedValue: string
): (input: HTMLInputElement | null) => void {
	return useMemo(
		() => (input: HTMLInputElement | null) => {
			targetRef.current = input
			if (input === null) {
				return
			}
			if (globalThis.document !== undefined && globalThis.document.activeElement === input) {
				return
			}
			if (input.value !== expectedValue) {
				input.value = expectedValue
			}
		},
		[targetRef, expectedValue]
	)
}

function MindMapInspectorShell({
	surface,
	ariaLabel,
	children
}: {
	readonly surface: StudyStudioSurface
	readonly ariaLabel: string
	readonly children: ReactNode
}) {
	if (surface === "canvas") {
		return (
			<aside
				data-slot="mind-map-selected-inspector"
				aria-label={ariaLabel}
				className="flex h-full w-full flex-col overflow-hidden bg-background"
			>
				{children}
			</aside>
		)
	}

	return (
		<div
			data-slot="mind-map-selected-inspector"
			className="flex flex-col overflow-hidden rounded border border-border bg-card"
		>
			{children}
		</div>
	)
}

function MindMapCrossLinkInspector({
	copy,
	selectedCrossLink,
	formattedLabels,
	crossLinkLabelInputRef,
	onUpdateCrossLinkLabel,
	onFlushEdits,
	onDeleteCrossLink,
	onClearSelectedCrossLink
}: {
	readonly copy: MindMapCopy
	readonly selectedCrossLink: MindMapCrossLink
	readonly formattedLabels: ReadonlyMap<string, string>
	readonly crossLinkLabelInputRef: RefObject<HTMLInputElement | null>
	readonly onUpdateCrossLinkLabel: (linkId: string, label: string) => void
	readonly onFlushEdits: () => void
	readonly onDeleteCrossLink: (linkId: string) => void
	readonly onClearSelectedCrossLink: () => void
}) {
	const crossLinkInputRefCallback = useSyncedInputRef(
		crossLinkLabelInputRef,
		selectedCrossLink.label ?? ""
	)
	const fromTitle =
		formattedLabels.get(selectedCrossLink.fromNodeId) ??
		selectedCrossLink.fromNodeId
	const toTitle =
		formattedLabels.get(selectedCrossLink.toNodeId) ??
		selectedCrossLink.toNodeId

	return (
		<div
			data-slot="mind-map-cross-link-inspector"
			className="flex h-full flex-col justify-between gap-4 bg-background px-5 py-4"
		>
			<div className="space-y-4">
				<div className="flex items-center justify-between gap-2">
					<span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-border">
						<Link2 className="size-3.5" aria-hidden="true" />
						{copy.crossLinkInspectorHeading}
					</span>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						onClick={onClearSelectedCrossLink}
					>
						{copy.crossLinkBackToNode}
					</Button>
				</div>

				<div
					data-slot="mind-map-cross-link-endpoints"
					className="flex flex-wrap items-center gap-2 rounded-sm border border-border bg-muted/25 px-3 py-2.5 text-xs font-semibold text-foreground"
				>
					<span className="truncate">{fromTitle}</span>
					<ArrowRight
						className="size-3.5 shrink-0 text-primary-border"
						aria-hidden="true"
					/>
					<span className="truncate">{toTitle}</span>
				</div>

				<div className="space-y-1.5">
					<label
						htmlFor={`cross-link-label-${selectedCrossLink.id}`}
						className="block text-xs font-semibold text-muted-foreground"
					>
						{copy.crossLinkLabelHeading}
					</label>
					<Input
						ref={crossLinkInputRefCallback}
						id={`cross-link-label-${selectedCrossLink.id}`}
						key={selectedCrossLink.id}
						data-slot="mind-map-cross-link-label-input"
						defaultValue={selectedCrossLink.label ?? ""}
						placeholder={copy.crossLinkLabelPlaceholder}
						onChange={(event) =>
							onUpdateCrossLinkLabel(selectedCrossLink.id, event.target.value)
						}
						onBlur={onFlushEdits}
					/>
				</div>
			</div>

			<div className="border-t-2 border-border pt-3">
				<Button
					type="button"
					variant="destructive"
					size="sm"
					data-slot="mind-map-delete-cross-link-btn"
					className="w-full justify-center"
					onClick={() => onDeleteCrossLink(selectedCrossLink.id)}
				>
					<Trash2 className="size-3.5" aria-hidden="true" />
					<span>{copy.crossLinkDeleteButton}</span>
				</Button>
			</div>
		</div>
	)
}

function MindMapNodeHeader({
	copy,
	activeNode,
	isRootNode,
	breadcrumb,
	titleInputRef,
	onPatchTitle,
	onFlushEdits,
	onSelectCategory
}: {
	readonly copy: MindMapCopy
	readonly activeNode: MindMapNode
	readonly isRootNode: boolean
	readonly breadcrumb: string
	readonly titleInputRef: RefObject<HTMLInputElement | null>
	readonly onPatchTitle: (nodeId: string, label: string) => void
	readonly onFlushEdits: () => void
	readonly onSelectCategory: (
		nodeId: string,
		category: MindMapNodeCategory
	) => void
}) {
	const titleInputRefCallback = useSyncedInputRef(
		titleInputRef,
		activeNode.label
	)

	return (
		<div className="shrink-0 space-y-3 bg-background px-5 pt-4 pb-3.5">
			<div className="flex items-center justify-between gap-3">
				<p
					data-slot="mind-map-inspector-breadcrumb"
					title={breadcrumb}
					className="min-w-0 truncate text-xs font-medium text-muted-foreground"
				>
					{breadcrumb}
				</p>
				<span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
					<span
						aria-hidden="true"
						className="size-1.5 shrink-0 rounded-full bg-emerald-500/80"
					/>
					{copy.autosaveHint}
				</span>
			</div>

			<input
				key={activeNode.id}
				ref={titleInputRefCallback}
				type="text"
				data-slot="mind-map-edit-label-input"
				defaultValue={activeNode.label}
				placeholder={copy.labelPlaceholder}
				aria-label={copy.labelPlaceholder}
				className="-mx-1.5 w-[calc(100%+0.75rem)] rounded border border-transparent bg-transparent px-1.5 py-0.5 font-serif text-lg leading-snug font-bold tracking-tight text-foreground transition-[background-color,border-color] duration-150 ease-out placeholder:text-muted-foreground/60 hover:bg-muted/45 focus:border-primary-border/70 focus:bg-background focus:outline-none"
				onChange={(event) => onPatchTitle(activeNode.id, event.target.value)}
				onBlur={(event) => {
					onFlushEdits()
					if (event.currentTarget.value.trim().length === 0) {
						event.currentTarget.value = activeNode.label
					}
				}}
				onKeyDown={(event) => {
					if (event.key === "Enter") {
						event.preventDefault()
						onFlushEdits()
						if (event.currentTarget.value.trim().length === 0) {
							event.currentTarget.value = activeNode.label
						}
						event.currentTarget.blur()
					}
				}}
			/>

			{!isRootNode ? (
				<div className="overflow-x-auto pb-0.5">
					<ButtonGroup
						role="group"
						aria-label={copy.categoryGroupAriaLabel}
						data-slot="mind-map-category-group"
						className="shrink-0"
					>
						{EDITABLE_NODE_CATEGORIES.map((category) => {
							const isSelectedCategory = activeNode.category === category
							return (
								<Button
									key={category}
									type="button"
									size="xs"
									variant="outline"
									aria-pressed={isSelectedCategory}
									className={cn(
										"h-6 shrink-0 px-2 text-[11px] active:not-disabled:translate-y-0",
										isSelectedCategory
											? "z-10 border-primary-border/80 bg-primary/12 font-semibold text-foreground hover:not-disabled:bg-primary/15 hover:not-disabled:text-foreground"
											: "font-medium text-muted-foreground hover:not-disabled:text-foreground"
									)}
									data-slot={`mind-map-edit-category-${category}`}
									onClick={() => onSelectCategory(activeNode.id, category)}
								>
									{copy.categories[category]}
								</Button>
							)
						})}
					</ButtonGroup>
				</div>
			) : null}
		</div>
	)
}

function MindMapNodeEditorField({
	docScopeKey,
	activeNode,
	locale,
	surface,
	copy,
	isHydratedClient,
	onPatchDetail,
	onFlushEdits
}: {
	readonly docScopeKey: string
	readonly activeNode: MindMapNode
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly copy: MindMapCopy
	readonly isHydratedClient: boolean
	readonly onPatchDetail: (nodeId: string, detailMarkdown: string) => void
	readonly onFlushEdits: () => void
}) {
	const editorDocId = `${docScopeKey}:${activeNode.id}`
	const editorValue = activeNode.detailMarkdown ?? ""
	const editorClassName =
		surface === "canvas" ? "min-h-0 flex-1" : "h-56"
	const handleDetailChange = (nextMarkdown: string) =>
		onPatchDetail(activeNode.id, nextMarkdown)

	const fallbackEditor = (
		<MindMapEditorFallback
			docId={editorDocId}
			value={editorValue}
			placeholder={copy.detailPlaceholder}
			onChange={handleDetailChange}
			onBlur={onFlushEdits}
			className={editorClassName}
		/>
	)

	if (!isHydratedClient) {
		return fallbackEditor
	}

	return (
		<Suspense fallback={fallbackEditor}>
			<AsyncStemMarkdownEditor
				docId={editorDocId}
				value={editorValue}
				locale={locale}
				placeholder={copy.detailPlaceholder}
				onChange={handleDetailChange}
				onBlur={onFlushEdits}
				className={editorClassName}
			/>
		</Suspense>
	)
}

function MindMapNodeNotesBody({
	copy,
	locale,
	surface,
	docScopeKey,
	activeNode,
	inspectorViewMode,
	isHydratedClient,
	onPatchDetail,
	onFlushEdits,
	onSetViewMode
}: {
	readonly copy: MindMapCopy
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly docScopeKey: string
	readonly activeNode: MindMapNode
	readonly inspectorViewMode: MindMapInspectorViewMode
	readonly isHydratedClient: boolean
	readonly onPatchDetail: (nodeId: string, detailMarkdown: string) => void
	readonly onFlushEdits: () => void
	readonly onSetViewMode: (mode: MindMapInspectorViewMode) => void
}) {
	const hasDetailMarkdown =
		activeNode.detailMarkdown !== undefined &&
		activeNode.detailMarkdown.trim().length > 0

	return (
		<div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
			<div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-background px-4 pt-3 pb-2">
				<span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
					{copy.notesHeading}
				</span>
				<ButtonGroup
					role="group"
					aria-label={copy.notesHeading}
					data-slot="mind-map-inspector-mode-toggle"
					className="shrink-0"
				>
					<Button
						type="button"
						size="xs"
						aria-pressed={inspectorViewMode === "write"}
						variant="outline"
						className={cn(
							"h-7 gap-1 px-2 text-[11px] whitespace-nowrap active:not-disabled:translate-y-0",
							inspectorViewMode === "write"
								? "z-10 border-primary-border/80 bg-primary/12 font-semibold text-foreground hover:not-disabled:bg-primary/15 hover:not-disabled:text-foreground"
								: "font-medium text-muted-foreground hover:not-disabled:text-foreground"
						)}
						data-slot="mind-map-mode-write"
						onClick={() => onSetViewMode("write")}
					>
						<FilePenLine
							className={cn(
								"size-3",
								inspectorViewMode === "write"
									? "text-primary-border"
									: "text-muted-foreground"
							)}
						/>
						{copy.writeMode}
					</Button>
					<Button
						type="button"
						size="xs"
						aria-pressed={inspectorViewMode === "preview"}
						variant="outline"
						className={cn(
							"h-7 gap-1 px-2 text-[11px] whitespace-nowrap active:not-disabled:translate-y-0",
							inspectorViewMode === "preview"
								? "z-10 border-primary-border/80 bg-primary/12 font-semibold text-foreground hover:not-disabled:bg-primary/15 hover:not-disabled:text-foreground"
								: "font-medium text-muted-foreground hover:not-disabled:text-foreground"
						)}
						data-slot="mind-map-mode-preview"
						onClick={() => onSetViewMode("preview")}
					>
						<Eye
							className={cn(
								"size-3",
								inspectorViewMode === "preview"
									? "text-primary-border"
									: "text-muted-foreground"
							)}
						/>
						{copy.previewMode}
					</Button>
				</ButtonGroup>
			</div>

			{inspectorViewMode === "write" ? (
				<MindMapNodeEditorField
					docScopeKey={docScopeKey}
					activeNode={activeNode}
					locale={locale}
					surface={surface}
					copy={copy}
					isHydratedClient={isHydratedClient}
					onPatchDetail={onPatchDetail}
					onFlushEdits={onFlushEdits}
				/>
			) : (
				<div
					data-slot="mind-map-inspector-preview"
					className={
						surface === "canvas"
							? "min-h-0 flex-1 overflow-y-auto border-t border-border/80 bg-background px-5 py-4 text-sm leading-relaxed text-foreground"
							: "max-h-64 overflow-y-auto border-t border-border/80 bg-background px-5 py-4 text-sm leading-relaxed text-foreground"
					}
				>
					{hasDetailMarkdown && activeNode.detailMarkdown !== undefined ? (
						<StemMarkdownRenderer
							markdown={activeNode.detailMarkdown}
							locale={locale}
						/>
					) : (
						<p className="text-xs leading-relaxed text-muted-foreground">
							{copy.emptyDetailHint}
						</p>
					)}
				</div>
			)}
		</div>
	)
}

function MindMapInspectorFooterSection({
	copy,
	activeNode,
	breadcrumb,
	inspectorFooter,
	onFlushEdits,
	onSelectNodeForAi
}: {
	readonly copy: MindMapCopy
	readonly activeNode: MindMapNode
	readonly breadcrumb: string
	readonly inspectorFooter?: ReactNode | undefined
	readonly onFlushEdits: () => void
	readonly onSelectNodeForAi?:
		| ((payload: {
				readonly node: MindMapNode
				readonly breadcrumb: string
		  }) => void)
		| undefined
}) {
	if (onSelectNodeForAi === undefined && inspectorFooter === undefined) {
		return null
	}

	return (
		<div className="shrink-0 space-y-3 border-t-2 border-border bg-muted/15 px-5 py-3.5">
			{onSelectNodeForAi !== undefined ? (
				<Button
					type="button"
					variant="default"
					size="sm"
					className="h-9 w-full justify-center font-semibold"
					data-slot="mind-map-ask-ai"
					onClick={() => {
						onFlushEdits()
						onSelectNodeForAi({
							node: activeNode,
							breadcrumb
						})
					}}
				>
					<Sparkles className="size-3.5" aria-hidden="true" />
					{copy.askAi}
				</Button>
			) : null}

			{inspectorFooter !== undefined ? (
				<div
					data-slot="mind-map-inspector-footer"
					className={
						onSelectNodeForAi !== undefined
							? "border-t border-border/80 pt-3"
							: undefined
					}
				>
					{inspectorFooter}
				</div>
			) : null}
		</div>
	)
}

export function MindMapInspector({
	copy,
	locale,
	surface,
	docScopeKey,
	activeNode,
	rootNodeId,
	selectedCrossLink,
	formattedLabels,
	breadcrumb,
	inspectorViewMode,
	titleInputRef,
	crossLinkLabelInputRef,
	inspectorFooter,
	onPatchTitle,
	onPatchDetail,
	onSelectCategory,
	onFlushEdits,
	onSetViewMode,
	onUpdateCrossLinkLabel,
	onDeleteCrossLink,
	onClearSelectedCrossLink,
	onSelectNodeForAi
}: MindMapInspectorProps) {
	const isHydratedClient = useIsHydratedClient()
	const isRootNode =
		(rootNodeId !== undefined && activeNode.id === rootNodeId) ||
		activeNode.category === "root"

	if (selectedCrossLink !== null) {
		return (
			<MindMapInspectorShell
				surface={surface}
				ariaLabel={copy.inspectorAriaLabel}
			>
				<MindMapCrossLinkInspector
					copy={copy}
					selectedCrossLink={selectedCrossLink}
					formattedLabels={formattedLabels}
					crossLinkLabelInputRef={crossLinkLabelInputRef}
					onUpdateCrossLinkLabel={onUpdateCrossLinkLabel}
					onFlushEdits={onFlushEdits}
					onDeleteCrossLink={onDeleteCrossLink}
					onClearSelectedCrossLink={onClearSelectedCrossLink}
				/>
			</MindMapInspectorShell>
		)
	}

	return (
		<MindMapInspectorShell
			surface={surface}
			ariaLabel={copy.inspectorAriaLabel}
		>
			<MindMapNodeHeader
				copy={copy}
				activeNode={activeNode}
				isRootNode={isRootNode}
				breadcrumb={breadcrumb}
				titleInputRef={titleInputRef}
				onPatchTitle={onPatchTitle}
				onFlushEdits={onFlushEdits}
				onSelectCategory={onSelectCategory}
			/>
			<MindMapNodeNotesBody
				copy={copy}
				locale={locale}
				surface={surface}
				docScopeKey={docScopeKey}
				activeNode={activeNode}
				inspectorViewMode={inspectorViewMode}
				isHydratedClient={isHydratedClient}
				onPatchDetail={onPatchDetail}
				onFlushEdits={onFlushEdits}
				onSetViewMode={onSetViewMode}
			/>
			<MindMapInspectorFooterSection
				copy={copy}
				activeNode={activeNode}
				breadcrumb={breadcrumb}
				inspectorFooter={inspectorFooter}
				onFlushEdits={onFlushEdits}
				onSelectNodeForAi={onSelectNodeForAi}
			/>
		</MindMapInspectorShell>
	)
}
