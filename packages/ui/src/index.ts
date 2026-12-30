export { toSvgSafeId } from "./lib/utils"
export { useMediaQuery } from "./lib/use-media-query"
export { AhademyBrandMark } from "./components/ahademy-brand-mark"
export type {
	AhademyBrandMarkFrame,
	AhademyBrandMarkProps,
	AhademyBrandMarkSize,
	AhademyBrandMarkTone
} from "./components/ahademy-brand-mark"
export { AiProviderIcon } from "./components/ai-provider-icon"
export type { AiProviderIconKind, AiProviderIconProps } from "./components/ai-provider-icon"
export { SubjectIcon } from "./components/subject-icon"
export type { SubjectIconKind, SubjectIconProps, SubjectIconSize } from "./components/subject-icon"

export { Button, buttonVariants } from "./components/button"
export type { ButtonProps } from "./components/button"

export { ButtonGroup, ButtonGroupSeparator, buttonGroupVariants } from "./components/button-group"
export type { ButtonGroupProps } from "./components/button-group"

export {
	Card,
	CardHeader,
	CardFooter,
	CardTitle,
	CardAction,
	CardDescription,
	CardContent
} from "./components/card"

export { Calendar, CalendarDayButton } from "./components/calendar"

export {
	Popover,
	PopoverRoot,
	PopoverTrigger,
	PopoverPortal,
	PopoverPositioner,
	PopoverPopup,
	PopoverContent,
	PopoverArrow,
	PopoverTitle,
	PopoverDescription,
	PopoverClose
} from "./components/popover"

export { Select } from "./components/select"

export {
	Dialog,
	DialogRoot,
	DialogTrigger,
	DialogPortal,
	DialogOverlay,
	DialogContent,
	DialogHeader,
	DialogFooter,
	DialogTitle,
	DialogDescription,
	DialogClose,
	DialogViewport
} from "./components/dialog"

export { Badge, badgeVariants } from "./components/badge"
export type { BadgeProps } from "./components/badge"

export { Separator } from "./components/separator"
export type { SeparatorProps } from "./components/separator"

export { Label } from "./components/label"
export type { LabelProps } from "./components/label"

export { Skeleton } from "./components/skeleton"
export type { SkeletonProps } from "./components/skeleton"

export { Avatar } from "./components/avatar"

export { ToggleButton, toggleButtonVariants } from "./components/toggle-button"
export type { ToggleButtonProps } from "./components/toggle-button"

export { ToggleGroup, ToggleGroupItem } from "./components/toggle-group"

export { Progress } from "./components/progress"

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./components/tooltip"

export { Alert, alertVariants } from "./components/alert"
export type { AlertProps } from "./components/alert"

export {
	ErrorBoundary,
	type ErrorBoundaryFallbackProps,
	type ErrorBoundaryProps
} from "./components/error-boundary"

export { Input } from "./components/input"
export type { InputProps } from "./components/input"

export { Textarea } from "./components/textarea"
export type { TextareaProps } from "./components/textarea"

export { Checkbox } from "./components/checkbox"

export { Switch } from "./components/switch"

export { Slider } from "./components/slider"
export { UiChatScrollArea, type UiChatScrollAreaProps } from "./components/ui-chat-scroll-area"
export { UiProgress, type UiProgressProps } from "./components/ui-progress"
export { UiRadioGroup } from "./components/ui-radio-group"
export {
	UiSegmentedControl,
	UiSegmentedControlItem,
	UiSegmentedControlRoot,
	type UiSegmentedControlItemProps,
	type UiSegmentedControlRootProps
} from "./components/ui-segmented-control"
export { UiSlider, type UiSliderProps } from "./components/ui-slider"
export { UiSwipeDeckCard, type UiSwipeDeckCardProps } from "./components/ui-swipe-card"
export { UiToolbar } from "./components/ui-toolbar"
export {
	UiEditorCommandMenu,
	UiEditorTriggerListbox,
	UiMathPalette,
	type EditorOverlayPosition,
	type UiEditorCommandItem,
	type UiEditorCommandMenuProps,
	type UiEditorTriggerListboxProps,
	type UiMathPaletteCategory,
	type UiMathPaletteItem,
	type UiMathPaletteProps
} from "./components/ui-editor-overlays"
export {
	fuzzyMatchEditorText,
	scoreEditorSearchCandidate,
	type EditorSearchCandidate
} from "./lib/editor-search"
export {
	getRecentFormulaIds,
	recordRecentFormulaId,
	resetRecentFormulaIds
} from "./lib/recent-formulas"

export { RadioGroup, RadioGroupItem } from "./components/radio-group"

export { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/tabs"

export {
	Accordion,
	AccordionItem,
	AccordionTrigger,
	AccordionContent
} from "./components/accordion"

export { Collapsible, CollapsibleTrigger, CollapsibleContent } from "./components/collapsible"
export {
	Tree,
	TreeGroup,
	TreeItem,
	TreeItemAction,
	TreeItemRow,
	TreeItemTrigger,
	TreeRoot,
	resolveTreeKeyCommand,
	type TreeItemProps,
	type TreeItemTriggerProps,
	type TreeKeyCommand,
	type TreeKeyCommandInput,
	type TreeRootProps
} from "./components/tree"

export { ScrollArea, ScrollBar } from "./components/scroll-area"
export {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	type ResizablePanelProps,
	type ResizablePanelSize
} from "./components/resizable"

export {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuCheckboxItem,
	DropdownMenuRadioItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuGroup,
	DropdownMenuPortal,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuRadioGroup
} from "./components/dropdown-menu"

export {
	ContextMenu,
	ContextMenuTrigger,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuCheckboxItem,
	ContextMenuRadioItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuShortcut,
	ContextMenuGroup,
	ContextMenuPortal,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuRadioGroup
} from "./components/context-menu"

export {
	Menubar,
	MenubarMenu,
	MenubarTrigger,
	MenubarContent,
	MenubarItem,
	MenubarSeparator,
	MenubarLabel,
	MenubarCheckboxItem,
	MenubarRadioGroup,
	MenubarRadioItem,
	MenubarPortal,
	MenubarSubContent,
	MenubarSubTrigger,
	MenubarGroup,
	MenubarSub,
	MenubarShortcut
} from "./components/menubar"

export {
	NavigationMenu,
	NavigationMenuList,
	NavigationMenuItem,
	NavigationMenuContent,
	NavigationMenuTrigger,
	NavigationMenuLink,
	NavigationMenuIndicator,
	NavigationMenuPositioner,
	NavigationMenuViewport,
	navigationMenuTriggerStyle
} from "./components/navigation-menu"

export { HoverCard, HoverCardTrigger, HoverCardContent } from "./components/hover-card"

export {
	Drawer,
	DrawerTrigger,
	DrawerPortal,
	DrawerOverlay,
	DrawerContent,
	DrawerHeader,
	DrawerFooter,
	DrawerTitle,
	DrawerDescription,
	DrawerClose
} from "./components/drawer"
export {
	UiDrawer,
	UiDrawerRoot,
	UiDrawerTrigger,
	UiDrawerContent,
	UiDrawerHeader,
	UiDrawerFooter,
	UiDrawerTitle,
	UiDrawerDescription,
	UiDrawerClose,
	UiDrawerHandle,
	createDrawerController,
	type UiDrawerRootProps,
	type UiDrawerTriggerProps,
	type UiDrawerContentProps,
	type UiDrawerCloseProps,
	type DrawerController,
	type DrawerOpenChangeReason,
	type DrawerSide
} from "./components/ui-drawer"
export {
	UiAlertDialog,
	UiAlertDialogRoot,
	UiAlertDialogTrigger,
	UiAlertDialogContent,
	UiAlertDialogHeader,
	UiAlertDialogFooter,
	UiAlertDialogTitle,
	UiAlertDialogDescription,
	UiAlertDialogClose,
	ConfirmAlertDialog,
	createAlertDialogController,
	type UiAlertDialogRootProps,
	type UiAlertDialogTriggerProps,
	type UiAlertDialogContentProps,
	type UiAlertDialogCloseProps,
	type ConfirmAlertDialogProps,
	type AlertDialogController,
	type AlertDialogOpenChangeReason
} from "./components/ui-alert-dialog"
export { announceStatus } from "./components/ui-sdk-primitive"
export {
	Table,
	TableHeader,
	TableBody,
	TableFooter,
	TableHead,
	TableRow,
	TableCell,
	TableCaption,
	type TableProps
} from "./components/table"
export {
	DataTable,
	createDataTableColumnHelper,
	dataTableFeatures,
	type DataTableColumnDef,
	type DataTableColumnMeta,
	type DataTableCopy,
	type DataTableFeatures,
	type DataTableProps
} from "./components/data-table"
export {
	NumberField,
	NumberFieldGroup,
	NumberFieldInput,
	NumberFieldIncrement,
	NumberFieldDecrement,
	NumberFieldScrubArea,
	NumberFieldScrubAreaCursor
} from "./components/number-field"
export { OTPField, OTPFieldGroup, OTPFieldInput, OTPFieldSeparator } from "./components/otp-field"
export {
	Sheet,
	SheetRoot,
	SheetTrigger,
	SheetPortal,
	SheetOverlay,
	SheetContent,
	SheetHeader,
	SheetFooter,
	SheetTitle,
	SheetDescription,
	SheetClose,
	sheetVariants
} from "./components/sheet"
export {
	Breadcrumb,
	BreadcrumbList,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbPage,
	BreadcrumbSeparator,
	BreadcrumbEllipsis
} from "./components/breadcrumb"
export {
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
	PaginationEllipsis
} from "./components/pagination"
export {
	Command,
	CommandDialog,
	CommandInput,
	CommandList,
	CommandEmpty,
	CommandGroup,
	CommandItem,
	CommandShortcut,
	CommandSeparator
} from "./components/command"
export {
	type CarouselApi,
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselPrevious,
	CarouselNext
} from "./components/carousel"

export {
	LinkProvider,
	useLinkComponent,
	type LinkComponentProps,
	type ForwardLinkComponent
} from "./lib/link-provider"
export { PortalProvider, usePortalContainer, type PortalContainer } from "./lib/portal-provider"

export {
	Meter,
	MeterRoot,
	MeterTrack,
	MeterIndicator,
	MeterLabel,
	MeterValue,
	meterIndicatorVariants,
	type MeterVariant,
	type MeterRootProps,
	type MeterTrackProps,
	type MeterIndicatorProps,
	type MeterLabelProps,
	type MeterValueProps,
	type SimpleMeterProps
} from "./components/meter"

export {
	Field,
	FieldRoot,
	FieldLabel,
	FieldControl,
	FieldDescription,
	FieldError,
	FieldValidity,
	type FieldRootProps,
	type FieldLabelProps,
	type FieldControlProps,
	type FieldDescriptionProps,
	type FieldErrorProps,
	type FieldValidityProps,
	type SimpleFieldProps
} from "./components/field"

export {
	Fieldset,
	FieldsetRoot,
	FieldsetLegend,
	type FieldsetRootProps,
	type FieldsetLegendProps
} from "./components/fieldset"

export {
	InputGroup,
	InputGroupRoot,
	InputGroupInput,
	InputGroupAddon,
	InputGroupButton,
	InputGroupSuffix,
	type InputGroupProps,
	type InputGroupInputProps,
	type InputGroupAddonProps,
	type InputGroupButtonProps,
	type InputGroupSuffixProps
} from "./components/input-group"

export {
	PasswordInput,
	SensitiveInput,
	type PasswordInputProps,
	type SensitiveInputProps
} from "./components/sensitive-input"

export {
	Toast,
	ToastRoot,
	ToastContent,
	ToastTitle,
	ToastDescription,
	ToastAction,
	ToastClose,
	ToastViewport,
	ToastPortal,
	Toaster,
	useToastManager,
	createToastManager,
	toastVariants,
	type ToastVariant,
	type ToastOptions,
	type ToastManagerOptions,
	type ToasterProps
} from "./components/toast"

export {
	Toolbar,
	ToolbarRoot,
	ToolbarButton,
	ToolbarSeparator,
	ToolbarGroup,
	type ToolbarRootProps,
	type ToolbarButtonProps,
	type ToolbarSeparatorProps,
	type ToolbarGroupProps
} from "./components/toolbar"

export {
	Banner,
	BannerRoot,
	BannerAction,
	bannerVariants,
	type BannerVariant,
	type BannerProps,
	type BannerActionProps
} from "./components/banner"

export { Empty, type EmptyProps } from "./components/empty"

export {
	CopyButton,
	ClipboardText,
	type CopyButtonProps,
	type ClipboardTextProps
} from "./components/clipboard-text"

export { Kbd, kbdVariants, type KbdProps } from "./components/kbd"

export {
	Loader,
	Spinner,
	loaderVariants,
	type LoaderProps,
	type LoaderTextProps,
	type LoaderDotsProps
} from "./components/loader"

export { Link, linkVariants, type LinkProps } from "./components/link"

export { Combobox } from "./components/combobox"
export {
	VirtualizedSchoolCombobox,
	type VirtualizedSchoolComboboxProps
} from "./components/school-combobox"

export {
	DatePicker,
	DateRangePicker,
	DatePickerComponent,
	type DatePickerProps,
	type DateRangePickerProps
} from "./components/date-picker"

export {
	TimePicker,
	UiTimePicker,
	createTimeInputController,
	generateTimePickerOptions,
	parseTimeStringToMinutes,
	formatMinutesToTimeString,
	snapTimeStringToStep,
	stepTimeByMinutes,
	type TimeBoundsInput,
	type TimePickerProps,
	type GenerateTimePickerOptionsInput,
	type TimeInputController
} from "./components/ui-time-picker"

export {
	Sidebar,
	SidebarProvider,
	SidebarHeader,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarGroupContent,
	SidebarMenu,
	SidebarMenuItem,
	SidebarMenuButton,
	SidebarMenuBadge,
	SidebarSeparator,
	SidebarTrigger,
	SidebarInset,
	useSidebar,
	type SidebarProps,
	type SidebarProviderProps,
	type SidebarMenuButtonProps
} from "./components/sidebar"

export {
	TagsInput,
	Tag,
	tagsInputVariants,
	tagVariants,
	type TagsInputProps,
	type TagProps
} from "./components/tags-input"

export {
	Timeline,
	TimelineItem,
	TimelineConnector,
	TimelineIcon,
	TimelineHeader,
	TimelineTitle,
	TimelineTime,
	TimelineDescription,
	TimelineContent,
	timelineVariants,
	timelineIconVariants,
	type TimelineProps,
	type TimelineIconProps
} from "./components/timeline"

export {
	ColorPicker,
	ColorSwatch,
	DEFAULT_COLOR_PRESETS,
	type ColorPickerProps,
	type ColorSwatchProps
} from "./components/color-picker"

export {
	StatusDot,
	statusDotVariants,
	statusColorVariants,
	type StatusDotProps
} from "./components/status-dot"

export {
	Grid,
	GridItem,
	gridVariants,
	gridItemVariants,
	type GridProps,
	type GridItemProps
} from "./components/grid"

export { Flex, flexVariants, type FlexProps } from "./components/flex"

export { Stack, HStack, VStack, stackVariants, type StackProps } from "./components/stack"

export { Text, textVariants, type TextProps, type TextElement } from "./components/text"

export {
	Stepper,
	StepperNav,
	StepperItem,
	StepperTrigger,
	StepperIndicator,
	StepperSeparator,
	StepperTitle,
	StepperDescription,
	StepperPanel,
	StepperContent,
	useStepper,
	useStepItem,
	type StepperProps,
	type StepperNavProps,
	type StepperItemProps,
	type StepperTriggerProps,
	type StepperIndicatorProps,
	type StepperSeparatorProps,
	type StepperTitleProps,
	type StepperDescriptionProps,
	type StepperPanelProps,
	type StepperContentProps,
	type StepperOrientation,
	type StepState,
	type StepIndicators
} from "./components/stepper"

export {
	FileUpload,
	FileUploadCompound,
	FileUploadDropzone,
	FileUploadTrigger,
	FileUploadList,
	FileUploadItem,
	FileUploadErrors,
	useFileUpload,
	useFileUploadContext,
	formatBytes,
	getFileIcon,
	type FileMetadata,
	type FileWithPreview,
	type FileUploadOptions,
	type FileUploadState,
	type FileUploadActions,
	type FileUploadProps,
	type FileUploadDropzoneProps,
	type FileUploadTriggerProps,
	type FileUploadItemProps
} from "./components/file-upload"

export {
	ScheduleGrid,
	computeScheduleGridWindow,
	SCHEDULE_DEFAULT_START_MINUTE,
	SCHEDULE_DEFAULT_END_MINUTE,
	SCHEDULE_HOUR_HEIGHT_PX,
	SCHEDULE_SHORT_SPAN_THRESHOLD_MINUTES,
	type ScheduleGridProps,
	type ScheduleGridDayColumn,
	type ScheduleGridCopy
} from "./components/schedule-grid"

export {
	ScheduleMonthGrid,
	type ScheduleMonthGridProps,
	type ScheduleMonthGridCopy
} from "./components/schedule-month-grid"

export {
	NodeFlowCanvas,
	type NodeFlowCanvasProps,
	type NodeFlowCanvasCopy
} from "./components/node-flow-canvas"

export {
	popupTransitionClasses,
	overlayTransitionClasses,
	drawerTransitionClasses
} from "./lib/styles"

export * from "./stem/stem-lru-cache"
export * from "./stem/math-3d-projector"
export * from "./stem/chem-2d-layout"
export * from "./stem/StemMarkdownRenderer"
export * from "./stem/ComarkMarkdownRenderer"
export { isCursorInsideMultilineStemBlock } from "./stem/stem-block-cursor"
export type {
	StemEditorMentionItem,
	StemEditorVariant,
	StemMarkdownEditorProps
} from "./stem/StemMarkdownEditor"
export {
	STEM_MATH_COMMANDS,
	STEM_EDITOR_CONTEXT_ACTIONS,
	STEM_MATH_CATEGORY_LABELS,
	STEM_MATH_CATEGORY_ORDER,
	STEM_MATH_CATEGORY_ACCENT,
	BARE_PROSE_EXCLUDED_WORDS,
	parseStemMathTemplate,
	filterStemMathCommands,
	getStemMathCommandById,
	type StemEditorContextAction,
	type StemEditorContextActionId,
	type StemLocale,
	type StemMathCategory,
	type StemMathCommand,
	type StemMathCommandKind,
	type StemMathOperatorTrigger,
	type StemMathPreviewKind,
	type StemMathTemplateSlot,
	type ParsedStemMathTemplate,
	type MathCompletionTriggerKind,
	type MathCompletionMatch
} from "./stem/stem-math-catalog"
export { StemMathPreviewGlyph } from "./stem/stem-math-preview-glyph"
export {
	STEM_LATEX_SYMBOL_MAP,
	STEM_BIG_OP_GLYPHS,
	STEM_UPRIGHT_FUNCTIONS,
	isStemMatrixEnv,
	getMatrixBracketPath,
	readBracedGroup,
	readScriptOperand,
	readBigOpLimits,
	parseMatrixEnvAt,
	normalizeStemLatexCommands,
	tokenizeLatexSource,
	tokenizePlainMathRun,
	formatChemEquationBodyToLatex,
	isLikelyCurrencyDollar,
	hasRenderableMath,
	type StemMatrixEnv,
	type ParsedBigOpLimits,
	type ParsedStemMatrix,
	type LatexSourceTokenKind,
	type LatexSourceToken,
	type RenderedMathRunKind,
	type RenderedMathRunToken
} from "./stem/stem-math-tokens"
export {
	highlightCodeTokens,
	type CodeHighlightToken,
	type CodeHighlightTokenKind
} from "./stem/code-highlight"
export {
	VariationTableCard,
	LogicTreeCard,
	DataChartCard,
	PhysicsDiagramCard,
	ChemDiagramCard
} from "./stem/StemExtendedBlockRenderers"
export * from "./study-studio"
export {
	DEFAULT_GEOMETRY_BUILDER_COPY,
	type GeometryBuilderCopy
} from "./lib/geometry-builder-copy"
export {
	GeometryBuilderDialog,
	type GeometryBuilderDialogProps
} from "./components/ui-geometry-builder"
