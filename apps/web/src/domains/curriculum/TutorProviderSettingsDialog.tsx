import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokProviderKind,
	type ByokProviderProbeResult,
	type CustomByokModelEntry,
	isByokLocalProvider,
	maskByokApiKey
} from "@ahademy/domain"
import {
	AiProviderIcon,
	Badge,
	Button,
	Dialog,
	Input,
	InputGroup,
	SensitiveInput,
	StatusDot,
	Switch
} from "@ahademy/ui"
import {
	AlertCircle,
	Check,
	ChevronRight,
	ExternalLink,
	KeyRound,
	Plus,
	RefreshCw,
	Search,
	ShieldCheck,
	X
} from "lucide-react"
import type { I18nMessages } from "../../i18n"
import {
	formatByokProviderFailureMessage,
	formatConnectionProbeBadge
} from "./byok-provider-status"

const PROVIDER_SHORT_LABELS = {
	gemini: "Gemini",
	openai: "OpenAI",
	anthropic: "Anthropic",
	openrouter: "OpenRouter",
	ollama: "Ollama",
	lmstudio: "LM Studio"
} as const satisfies Readonly<Record<ByokProviderKind, string>>

interface DialogModelEntry {
	readonly slug: string
	readonly label: string
	readonly isFree: boolean
	readonly isCustom: boolean
	readonly isDiscovered: boolean
}

interface MasterRowStatus {
	readonly dotStatus: "online" | "offline" | "away" | "busy"
	readonly label: string
}

const resolveMasterRowStatus = (input: {
	readonly provider: ByokProviderKind
	readonly isEnabled: boolean
	readonly hasKey: boolean
	readonly probe: ByokProviderProbeResult | undefined
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
}): MasterRowStatus => {
	if (!input.isEnabled) {
		return {
			dotStatus: "offline",
			label: input.workspaceCopy.providerStatusDisabled
		}
	}
	if (input.probe !== undefined) {
		if (input.probe.status === "ready") {
			return {
				dotStatus: "online",
				label: input.workspaceCopy.providerStatusReady
			}
		}
		return {
			dotStatus: "busy",
			label: input.workspaceCopy.providerStatusError
		}
	}
	if (isByokLocalProvider(input.provider)) {
		return {
			dotStatus: "away",
			label: input.workspaceCopy.providerStatusLocal
		}
	}
	if (input.hasKey) {
		return {
			dotStatus: "away",
			label: input.workspaceCopy.providerStatusKeySaved
		}
	}
	return {
		dotStatus: "offline",
		label: input.workspaceCopy.providerStatusMissingKey
	}
}

function buildFilteredModelRows(input: {
	readonly catalogModels: ReadonlyArray<CustomByokModelEntry>
	readonly discoveredModels: ReadonlyArray<string> | undefined
	readonly customModels: ReadonlyArray<string>
	readonly modelSearchQuery: string
}): ReadonlyArray<DialogModelEntry> {
	const selectedCustomSet = new Set(
		input.customModels.map((slug) => slug.toLowerCase())
	)
	const modelRows: Array<DialogModelEntry> = []
	const seenSlugs = new Set<string>()

	for (const entry of input.catalogModels) {
		const lower = entry.slug.toLowerCase()
		if (seenSlugs.has(lower)) {
			continue
		}
		seenSlugs.add(lower)
		modelRows.push({
			slug: entry.slug,
			label: entry.label,
			isFree: entry.isFree === true || entry.slug.endsWith(":free"),
			isCustom: selectedCustomSet.has(lower),
			isDiscovered: false
		})
	}

	for (const discoveredSlug of input.discoveredModels ?? []) {
		const lower = discoveredSlug.toLowerCase()
		if (seenSlugs.has(lower)) {
			continue
		}
		seenSlugs.add(lower)
		modelRows.push({
			slug: discoveredSlug,
			label: discoveredSlug,
			isFree: discoveredSlug.endsWith(":free"),
			isCustom: false,
			isDiscovered: true
		})
	}

	const normalizedQuery = input.modelSearchQuery.trim().toLowerCase()
	if (normalizedQuery.length === 0) {
		return modelRows
	}
	return modelRows.filter(
		(entry) =>
			entry.slug.toLowerCase().includes(normalizedQuery) ||
			entry.label.toLowerCase().includes(normalizedQuery)
	)
}

function resolveDisplayedDialogError(input: {
	readonly selectedProbe: ByokProviderProbeResult | undefined
	readonly selectedProvider: ByokProviderKind
	readonly activeProvider: ByokProviderKind
	readonly modelForProbeDisplay: string
	readonly bannerErrorMessage?: string | null | undefined
	readonly bannerErrorProvider?: ByokProviderKind | null | undefined
	readonly byokMessages: I18nMessages["byok"]
}): string {
	if (
		input.selectedProbe !== undefined &&
		input.selectedProbe.failure !== null
	) {
		return formatByokProviderFailureMessage(
			input.selectedProbe.failure,
			input.selectedProvider,
			input.modelForProbeDisplay,
			input.byokMessages
		)
	}
	const isErrorForSelected =
		(input.bannerErrorProvider ?? input.activeProvider) ===
		input.selectedProvider
	if (
		isErrorForSelected &&
		input.bannerErrorMessage !== undefined &&
		input.bannerErrorMessage !== null &&
		input.bannerErrorMessage.trim().length > 0
	) {
		return input.bannerErrorMessage
	}
	return ""
}

function resolveRefreshButtonLabel(
	isRefreshingAll: boolean,
	hasCheckedAny: boolean,
	workspaceCopy: I18nMessages["tutorWorkspace"]
): string {
	if (isRefreshingAll) {
		return workspaceCopy.refreshingProvidersLabel
	}
	return hasCheckedAny
		? workspaceCopy.checkedJustNowLabel
		: workspaceCopy.refreshAllProvidersAction
}

function ProviderSettingsDialogHeader({
	isRefreshingAll,
	hasCheckedAny,
	workspaceCopy,
	byokMessages,
	onRefreshAll
}: {
	readonly isRefreshingAll: boolean
	readonly hasCheckedAny: boolean
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly byokMessages: I18nMessages["byok"]
	readonly onRefreshAll: () => void
}) {
	return (
		<div className="flex shrink-0 items-start justify-between gap-4 border-b border-border bg-card px-5 py-4 sm:items-center">
			<div className="min-w-0 space-y-0.5">
				<Dialog.Title className="font-serif text-lg font-bold leading-tight text-foreground">
					{workspaceCopy.providerDialogTitle}
				</Dialog.Title>
				<Dialog.Description className="text-xs leading-relaxed text-muted-foreground">
					{workspaceCopy.providerDialogDescription}
				</Dialog.Description>
			</div>
			<div className="flex shrink-0 items-center gap-2">
				<Button
					type="button"
					size="sm"
					variant="secondary"
					data-slot="provider-dialog-refresh-all"
					disabled={isRefreshingAll}
					onClick={onRefreshAll}
				>
					<RefreshCw
						className={isRefreshingAll ? "size-3.5 animate-spin" : "size-3.5"}
						aria-hidden="true"
					/>
					<span className="hidden sm:inline">
						{resolveRefreshButtonLabel(
							isRefreshingAll,
							hasCheckedAny,
							workspaceCopy
						)}
					</span>
				</Button>
				<Dialog.Close className="inline-flex size-8 shrink-0 items-center justify-center rounded border-2 border-border bg-background text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 ease-out hover:border-primary-border hover:bg-accent hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
					<X className="size-4" aria-hidden="true" />
					<span className="sr-only">{byokMessages.dialogCloseLabel}</span>
				</Dialog.Close>
			</div>
		</div>
	)
}

function ProviderMasterRow({
	provId,
	isSelected,
	isEnabled,
	disableSwitch,
	hasKey,
	probe,
	workspaceCopy,
	onSelectProviderTab,
	onToggleProviderEnabled
}: {
	readonly provId: ByokProviderKind
	readonly isSelected: boolean
	readonly isEnabled: boolean
	readonly disableSwitch: boolean
	readonly hasKey: boolean
	readonly probe: ByokProviderProbeResult | undefined
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onSelectProviderTab: (provider: ByokProviderKind) => void
	readonly onToggleProviderEnabled: (
		provider: ByokProviderKind,
		enabled: boolean
	) => void
}) {
	const shortName = PROVIDER_SHORT_LABELS[provId]
	const rowStatus = resolveMasterRowStatus({
		provider: provId,
		isEnabled,
		hasKey,
		probe,
		workspaceCopy
	})
	const showFreeBadge = provId === "gemini" || provId === "openrouter"
	const showLocalBadge = provId === "ollama" || provId === "lmstudio"

	return (
		<div
			data-slot="provider-dialog-row"
			data-provider={provId}
			className={`relative flex items-center justify-between gap-2 rounded border-2 px-2.5 py-2 transition-[color,background-color,border-color] duration-150 ${
				isSelected
					? "border-primary-border bg-card text-foreground"
					: "border-transparent hover:bg-accent/65"
			} ${!isEnabled ? "opacity-60" : ""}`}
		>
			<button
				type="button"
				aria-pressed={isSelected}
				onClick={() => onSelectProviderTab(provId)}
				className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus:outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-primary-border"
			>
				<span className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-border/80 bg-background">
					<AiProviderIcon provider={provId} className="size-4" />
				</span>
				<span className="min-w-0 flex-1 space-y-0.5">
					<span className="flex items-center gap-1.5">
						<span className="truncate text-xs font-bold text-foreground">
							{shortName}
						</span>
						{showFreeBadge && (
							<Badge
								variant="success"
								className="shrink-0 px-1.5 py-0 text-[10px] leading-4"
							>
								{workspaceCopy.providerFreeBadge}
							</Badge>
						)}
						{showLocalBadge && (
							<Badge
								variant="info"
								className="shrink-0 px-1.5 py-0 text-[10px] leading-4"
							>
								{workspaceCopy.providerLocalBadge}
							</Badge>
						)}
					</span>
					<span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
						<StatusDot size="sm" status={rowStatus.dotStatus} />
						<span className="truncate">{rowStatus.label}</span>
					</span>
				</span>
			</button>
			<Switch
				data-slot="provider-dialog-enable-switch"
				checked={isEnabled}
				disabled={disableSwitch}
				onCheckedChange={(checked) => onToggleProviderEnabled(provId, checked)}
				aria-label={`${workspaceCopy.providerEnabledToggleAria}: ${shortName}`}
				className="relative z-10 shrink-0 scale-90"
			/>
		</div>
	)
}

function ProviderSettingsMasterList({
	selectedProvider,
	enabledProviders,
	enabledCount,
	apiKeyByProvider,
	connectionProbeByProvider,
	workspaceCopy,
	onSelectProviderTab,
	onToggleProviderEnabled
}: {
	readonly selectedProvider: ByokProviderKind
	readonly enabledProviders: Readonly<Record<ByokProviderKind, boolean>>
	readonly enabledCount: number
	readonly apiKeyByProvider: Readonly<Record<ByokProviderKind, string>>
	readonly connectionProbeByProvider: Partial<
		Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>
	>
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onSelectProviderTab: (provider: ByokProviderKind) => void
	readonly onToggleProviderEnabled: (
		provider: ByokProviderKind,
		enabled: boolean
	) => void
}) {
	return (
		<div className="flex shrink-0 flex-col border-b border-border bg-muted/25 sm:w-72 sm:border-r sm:border-b-0">
			<div
				data-slot="provider-dialog-master-list"
				className="max-h-40 min-h-0 space-y-1 overflow-y-auto p-2 sm:max-h-none sm:flex-1"
			>
				{BYOK_PROVIDER_IDS.map((provId) => (
					<ProviderMasterRow
						key={provId}
						provId={provId}
						isSelected={provId === selectedProvider}
						isEnabled={enabledProviders[provId]}
						disableSwitch={enabledProviders[provId] && enabledCount <= 1}
						hasKey={apiKeyByProvider[provId].trim().length > 0}
						probe={connectionProbeByProvider[provId]}
						workspaceCopy={workspaceCopy}
						onSelectProviderTab={onSelectProviderTab}
						onToggleProviderEnabled={onToggleProviderEnabled}
					/>
				))}
			</div>
			<div className="hidden shrink-0 items-center justify-between gap-2 border-t border-border/80 bg-muted/35 px-3.5 py-2.5 text-[11px] text-muted-foreground sm:flex">
				<span className="inline-flex min-w-0 items-center gap-1.5 truncate">
					<ShieldCheck
						className="size-3.5 shrink-0 text-accent-ink"
						aria-hidden="true"
					/>
					<span className="truncate">{workspaceCopy.providerDialogTitle}</span>
				</span>
				<span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-foreground">
					{enabledCount}/{BYOK_PROVIDER_IDS.length}
				</span>
			</div>
		</div>
	)
}

function ProviderDetailHeader({
	selectedProvider,
	selectedLabel,
	selectedProbe,
	probeBadge,
	isProbingSelected,
	displayedDialogError,
	byokMessages,
	onTestConnection
}: {
	readonly selectedProvider: ByokProviderKind
	readonly selectedLabel: string
	readonly selectedProbe: ByokProviderProbeResult | undefined
	readonly probeBadge: ReturnType<typeof formatConnectionProbeBadge> | null
	readonly isProbingSelected: boolean
	readonly displayedDialogError: string
	readonly byokMessages: I18nMessages["byok"]
	readonly onTestConnection: (provider: ByokProviderKind) => void
}) {
	return (
		<div className="shrink-0 border-b border-border/80 bg-card/70 px-5 py-3.5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex min-w-0 items-center gap-3">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-sm border-2 border-border bg-muted/40">
						<AiProviderIcon provider={selectedProvider} className="size-5" />
					</div>
					<div className="min-w-0">
						<div className="flex flex-wrap items-center gap-2">
							<h3 className="truncate text-sm font-bold text-foreground">
								{selectedLabel}
							</h3>
							{probeBadge !== null && selectedProbe !== undefined && (
								<Badge
									variant={probeBadge.variant}
									data-slot="byok-connection-status-badge"
									data-probe-status={selectedProbe.status}
								>
									{probeBadge.label}
								</Badge>
							)}
						</div>
					</div>
				</div>

				<Button
					type="button"
					size="sm"
					variant="secondary"
					data-slot="byok-test-connection-button"
					disabled={isProbingSelected}
					onClick={() => onTestConnection(selectedProvider)}
				>
					{isProbingSelected
						? byokMessages.testingConnectionButton
						: byokMessages.testConnectionButton}
				</Button>
			</div>

			{displayedDialogError.length > 0 && (
				<div
					role="alert"
					data-slot="provider-dialog-error-alert"
					className="mt-3 flex items-start gap-2 rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
				>
					<AlertCircle
						className="mt-0.5 size-3.5 shrink-0"
						aria-hidden="true"
					/>
					<span>{displayedDialogError}</span>
				</div>
			)}
		</div>
	)
}

function ProviderApiKeyField({
	selectedProvider,
	selectedIsLocal,
	selectedApiKey,
	selectedApiKeyLabel,
	keyPlaceholder,
	byokMessages,
	onApiKeyChange,
	onClearApiKey
}: {
	readonly selectedProvider: ByokProviderKind
	readonly selectedIsLocal: boolean
	readonly selectedApiKey: string
	readonly selectedApiKeyLabel: string
	readonly keyPlaceholder: string
	readonly byokMessages: I18nMessages["byok"]
	readonly onApiKeyChange: (provider: ByokProviderKind, nextKey: string) => void
	readonly onClearApiKey: (provider: ByokProviderKind) => void
}) {
	return (
		<div
			className={
				selectedIsLocal
					? "space-y-2 border-t border-border/75 pt-4"
					: "space-y-2"
			}
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<label
					className={
						selectedIsLocal
							? "text-xs font-medium text-muted-foreground"
							: "text-xs font-semibold text-foreground"
					}
				>
					{selectedApiKeyLabel}
				</label>
				<div className="flex flex-wrap items-center gap-1.5">
					{selectedApiKey.trim().length >= 6 && (
						<Badge variant="outline" data-slot="byok-masked-key-badge">
							{byokMessages.maskedKeyPrefix} {maskByokApiKey(selectedApiKey)}
						</Badge>
					)}
					{selectedApiKey.trim().length > 0 && (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							data-slot="byok-clear-key-button"
							onClick={() => onClearApiKey(selectedProvider)}
						>
							{byokMessages.clearKeyButton}
						</Button>
					)}
				</div>
			</div>
			<SensitiveInput
				aria-label={selectedApiKeyLabel}
				placeholder={keyPlaceholder}
				value={selectedApiKey}
				showCopyButton={false}
				className="h-9"
				onChange={(e) => onApiKeyChange(selectedProvider, e.target.value)}
			/>
		</div>
	)
}

function GeminiFreeKeyGuide({
	byokMessages
}: {
	readonly byokMessages: I18nMessages["byok"]
}) {
	return (
		<details className="group overflow-hidden rounded-sm border border-border bg-muted/25 text-xs">
			<summary
				data-slot="byok-free-key-guide-toggle"
				className="flex cursor-pointer list-none items-center justify-between gap-2 select-none px-3 py-2.5 font-semibold text-foreground transition-colors hover:bg-muted/50"
			>
				<span className="flex min-w-0 items-center gap-2">
					<KeyRound
						className="size-3.5 shrink-0 text-accent-ink"
						aria-hidden="true"
					/>
					<span className="truncate group-open:hidden">
						{byokMessages.freeKeyGuideToggle}
					</span>
					<span className="hidden truncate group-open:inline">
						{byokMessages.freeKeyGuideHide}
					</span>
				</span>
				<ChevronRight
					className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-90"
					aria-hidden="true"
				/>
			</summary>
			<div
				data-slot="byok-free-key-guide"
				className="space-y-2 border-t border-border bg-card px-3.5 py-3"
			>
				<ol className="list-inside list-decimal space-y-1 text-xs leading-relaxed text-muted-foreground">
					<li>{byokMessages.freeKeyGuideStep1}</li>
					<li>{byokMessages.freeKeyGuideStep2}</li>
					<li>{byokMessages.freeKeyGuideStep3}</li>
				</ol>
				<a
					href="https://aistudio.google.com/apikey"
					target="_blank"
					rel="noopener noreferrer"
					data-slot="byok-free-key-guide-link"
					className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent-ink underline-offset-4 hover:underline"
				>
					{byokMessages.freeKeyGuideLinkLabel}
				</a>
			</div>
		</details>
	)
}

function OpenRouterFreeKeyGuide({
	workspaceCopy
}: {
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
}) {
	return (
		<div
			data-slot="byok-openrouter-free-guide"
			className="flex items-start gap-2.5 rounded-sm border border-border bg-muted/30 px-3.5 py-3 text-xs"
		>
			<KeyRound
				className="mt-0.5 size-3.5 shrink-0 text-accent-ink"
				aria-hidden="true"
			/>
			<div className="min-w-0 flex-1 space-y-1">
				<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
					<p className="font-semibold text-foreground">
						{workspaceCopy.providerOpenRouterFreeGuideTitle}
					</p>
					<a
						href="https://openrouter.ai/keys"
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-accent-ink underline-offset-4 hover:underline"
					>
						<span>openrouter.ai/keys</span>
						<ExternalLink className="size-3 shrink-0" aria-hidden="true" />
					</a>
				</div>
				<p className="text-xs leading-relaxed text-muted-foreground">
					{workspaceCopy.providerOpenRouterFreeGuideBody}
				</p>
			</div>
		</div>
	)
}

function ProviderConnectionSection({
	selectedProvider,
	selectedIsLocal,
	selectedLocalBaseUrl,
	defaultBaseUrl,
	keyPlaceholder,
	selectedApiKey,
	selectedApiKeyLabel,
	rememberKeyOnDevice,
	byokMessages,
	workspaceCopy,
	onLocalBaseUrlChange,
	onApiKeyChange,
	onClearApiKey,
	onToggleRememberKeyOnDevice
}: {
	readonly selectedProvider: ByokProviderKind
	readonly selectedIsLocal: boolean
	readonly selectedLocalBaseUrl: string
	readonly defaultBaseUrl: string
	readonly keyPlaceholder: string
	readonly selectedApiKey: string
	readonly selectedApiKeyLabel: string
	readonly rememberKeyOnDevice: boolean
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onLocalBaseUrlChange: (
		provider: ByokProviderKind,
		nextBaseUrl: string
	) => void
	readonly onApiKeyChange: (provider: ByokProviderKind, nextKey: string) => void
	readonly onClearApiKey: (provider: ByokProviderKind) => void
	readonly onToggleRememberKeyOnDevice: (next: boolean) => void
}) {
	const apiKeyFieldBlock = (
		<ProviderApiKeyField
			selectedProvider={selectedProvider}
			selectedIsLocal={selectedIsLocal}
			selectedApiKey={selectedApiKey}
			selectedApiKeyLabel={selectedApiKeyLabel}
			keyPlaceholder={keyPlaceholder}
			byokMessages={byokMessages}
			onApiKeyChange={onApiKeyChange}
			onClearApiKey={onClearApiKey}
		/>
	)

	return (
		<section className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h4 className="text-xs font-bold text-foreground">
					{workspaceCopy.providerConnectionSectionHeading}
				</h4>
				{selectedIsLocal ? (
					<Badge variant="info" data-slot="byok-local-keyless-badge">
						{byokMessages.localKeylessBadge}
					</Badge>
				) : !rememberKeyOnDevice ? (
					<Badge variant="subtle" data-slot="byok-session-only-badge">
						{byokMessages.sessionOnlyBadge}
					</Badge>
				) : null}
			</div>

			{selectedIsLocal ? (
				<div data-slot="byok-local-server-panel" className="space-y-4">
					<div className="space-y-2">
						<label
							htmlFor="dialog-byok-local-base-url"
							className="block text-xs font-semibold text-foreground"
						>
							{byokMessages.localBaseUrlLabel}
						</label>
						<Input
							id="dialog-byok-local-base-url"
							data-slot="byok-local-base-url-input"
							value={selectedLocalBaseUrl}
							onChange={(e) =>
								onLocalBaseUrlChange(selectedProvider, e.target.value)
							}
							placeholder={defaultBaseUrl}
							className="h-9 font-mono text-xs"
						/>
						<p className="text-xs leading-relaxed text-muted-foreground">
							{byokMessages.localBaseUrlHint}
						</p>
						{selectedProvider === "ollama" && (
							<p
								data-slot="byok-ollama-cors-hint"
								className="rounded-sm border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-[11px] text-foreground"
							>
								{byokMessages.ollamaCorsCommandHint}
							</p>
						)}
					</div>

					{apiKeyFieldBlock}
				</div>
			) : (
				<div className="space-y-4">
					{apiKeyFieldBlock}

					<label className="flex cursor-pointer items-center gap-2.5 rounded-sm bg-muted/35 px-3 py-2 text-xs">
						<Switch
							data-slot="byok-remember-key-checkbox"
							checked={rememberKeyOnDevice}
							onCheckedChange={onToggleRememberKeyOnDevice}
							aria-label={byokMessages.rememberKeyLabel}
							className="shrink-0 scale-90"
						/>
						<span className="text-xs font-medium text-muted-foreground">
							{byokMessages.rememberKeyLabel}
						</span>
					</label>

					{selectedProvider === "gemini" && (
						<GeminiFreeKeyGuide byokMessages={byokMessages} />
					)}

					{selectedProvider === "openrouter" && (
						<OpenRouterFreeKeyGuide workspaceCopy={workspaceCopy} />
					)}
				</div>
			)}
		</section>
	)
}

function ProviderModelRow({
	entry,
	isActiveModel,
	selectedProvider,
	byokMessages,
	workspaceCopy,
	onSelectActiveModel,
	onRemoveCustomModel
}: {
	readonly entry: DialogModelEntry
	readonly isActiveModel: boolean
	readonly selectedProvider: ByokProviderKind
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onSelectActiveModel: (
		provider: ByokProviderKind,
		slug: string
	) => void
	readonly onRemoveCustomModel: (
		provider: ByokProviderKind,
		slug: string
	) => void
}) {
	return (
		<div
			data-slot="provider-dialog-model-row"
			data-model={entry.slug}
			className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs transition-colors duration-150 ${
				isActiveModel ? "bg-primary/10 text-foreground" : "hover:bg-accent/55"
			}`}
		>
			<button
				type="button"
				onClick={() => onSelectActiveModel(selectedProvider, entry.slug)}
				className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus:outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-primary-border"
			>
				<div className="min-w-0 flex-1 space-y-0.5">
					<div className="flex flex-wrap items-center gap-1.5">
						<span className="truncate font-semibold text-foreground">
							{entry.label}
						</span>
						{entry.isFree && (
							<Badge
								variant="success"
								className="shrink-0 px-1.5 py-0 text-[10px] leading-4"
							>
								{workspaceCopy.providerFreeBadge}
							</Badge>
						)}
					</div>
					<p className="truncate font-mono text-[11px] text-muted-foreground">
						{entry.slug}
					</p>
				</div>
				{isActiveModel && (
					<span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-accent-ink">
						<Check className="size-3.5" aria-hidden="true" />
					</span>
				)}
			</button>
			{entry.isCustom && (
				<div className="flex shrink-0 items-center gap-1.5">
					<Badge
						variant="outline"
						data-slot="byok-custom-model-chip"
						className="px-1.5 py-0 text-[10px]"
					>
						{entry.slug}
					</Badge>
					<button
						type="button"
						data-slot="byok-remove-custom-model-btn"
						aria-label={byokMessages.removeCustomModelAriaFormat(entry.slug)}
						onClick={() => onRemoveCustomModel(selectedProvider, entry.slug)}
						className="inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<X className="size-3.5" aria-hidden="true" />
					</button>
				</div>
			)}
		</div>
	)
}

function ProviderModelsSection({
	selectedProvider,
	activeProvider,
	activeModel,
	filteredModelRows,
	modelSearchQuery,
	customModelDraft,
	byokMessages,
	workspaceCopy,
	onModelSearchChange,
	onCustomModelDraftChange,
	onAddCustomModel,
	onRemoveCustomModel,
	onSelectActiveModel
}: {
	readonly selectedProvider: ByokProviderKind
	readonly activeProvider: ByokProviderKind
	readonly activeModel: string
	readonly filteredModelRows: ReadonlyArray<DialogModelEntry>
	readonly modelSearchQuery: string
	readonly customModelDraft: string
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onModelSearchChange: (next: string) => void
	readonly onCustomModelDraftChange: (next: string) => void
	readonly onAddCustomModel: (provider: ByokProviderKind) => void
	readonly onRemoveCustomModel: (
		provider: ByokProviderKind,
		slug: string
	) => void
	readonly onSelectActiveModel: (
		provider: ByokProviderKind,
		slug: string
	) => void
}) {
	return (
		<section
			data-slot="provider-dialog-models-section"
			className="mt-6 space-y-3 border-t border-border pt-5"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<h4 className="text-xs font-bold text-foreground">
						{workspaceCopy.providerModelsHeading}
					</h4>
					<Badge
						variant="subtle"
						className="px-1.5 py-0 text-[10px] tabular-nums"
					>
						{filteredModelRows.length}
					</Badge>
				</div>
				<InputGroup className="h-8 w-full sm:w-52">
					<InputGroup.Addon className="border-r-0 bg-transparent pr-1 pl-2.5">
						<Search
							className="size-3.5 text-muted-foreground"
							aria-hidden="true"
						/>
					</InputGroup.Addon>
					<InputGroup.Input
						data-slot="provider-dialog-model-search"
						value={modelSearchQuery}
						onChange={(e) => onModelSearchChange(e.target.value)}
						placeholder={workspaceCopy.providerSearchModelsPlaceholder}
						className="h-full px-1.5 py-0 text-xs"
					/>
				</InputGroup>
			</div>

			<InputGroup className="h-8">
				<InputGroup.Input
					data-slot="byok-custom-model-input"
					value={customModelDraft}
					onChange={(e) => onCustomModelDraftChange(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter") {
							e.preventDefault()
							onAddCustomModel(selectedProvider)
						} else if (e.key === "Escape") {
							e.preventDefault()
							onCustomModelDraftChange("")
						}
					}}
					placeholder={byokMessages.customModelPlaceholder}
					className="h-full py-0 text-xs"
				/>
				<InputGroup.Button
					type="button"
					data-slot="byok-add-custom-model-btn"
					aria-label={byokMessages.customModelLabel}
					disabled={customModelDraft.trim().length === 0}
					onClick={() => onAddCustomModel(selectedProvider)}
					className="h-full px-3"
				>
					<Plus className="size-3.5" aria-hidden="true" />
				</InputGroup.Button>
			</InputGroup>

			<div className="divide-y divide-border/60 overflow-hidden rounded border border-border/80 bg-card">
				{filteredModelRows.length === 0 ? (
					<p className="px-4 py-8 text-center text-xs text-muted-foreground">
						{workspaceCopy.modelSearchEmpty}
					</p>
				) : (
					filteredModelRows.map((entry) => (
						<ProviderModelRow
							key={entry.slug}
							entry={entry}
							isActiveModel={
								selectedProvider === activeProvider && entry.slug === activeModel
							}
							selectedProvider={selectedProvider}
							byokMessages={byokMessages}
							workspaceCopy={workspaceCopy}
							onSelectActiveModel={onSelectActiveModel}
							onRemoveCustomModel={onRemoveCustomModel}
						/>
					))
				)}
			</div>
		</section>
	)
}

export interface TutorProviderSettingsDialogProps {
	readonly open: boolean
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly activeProvider: ByokProviderKind
	readonly activeModel: string
	readonly selectedProvider: ByokProviderKind
	readonly selectedProviderModel?: string | undefined
	readonly bannerErrorMessage?: string | null | undefined
	readonly bannerErrorProvider?: ByokProviderKind | null | undefined
	readonly onSelectProviderTab: (provider: ByokProviderKind) => void
	readonly enabledProviders: Readonly<Record<ByokProviderKind, boolean>>
	readonly onToggleProviderEnabled: (
		provider: ByokProviderKind,
		enabled: boolean
	) => void
	readonly apiKeyByProvider: Readonly<Record<ByokProviderKind, string>>
	readonly apiKeyLabelByProvider: Readonly<Record<ByokProviderKind, string>>
	readonly localBaseUrlByProvider: Readonly<Record<ByokProviderKind, string>>
	readonly customModelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<string>>
	>
	readonly modelsByProvider: Readonly<
		Record<ByokProviderKind, ReadonlyArray<CustomByokModelEntry>>
	>
	readonly rememberKeyOnDevice: boolean
	readonly connectionProbeByProvider: Partial<
		Readonly<Record<ByokProviderKind, ByokProviderProbeResult>>
	>
	readonly probingProvider: ByokProviderKind | null
	readonly isRefreshingAll: boolean
	readonly hasCheckedAny: boolean
	readonly modelSearchQuery: string
	readonly customModelDraft: string
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
	readonly onModelSearchChange: (next: string) => void
	readonly onCustomModelDraftChange: (next: string) => void
	readonly onAddCustomModel: (provider: ByokProviderKind) => void
	readonly onRemoveCustomModel: (
		provider: ByokProviderKind,
		slug: string
	) => void
	readonly onApiKeyChange: (provider: ByokProviderKind, nextKey: string) => void
	readonly onClearApiKey: (provider: ByokProviderKind) => void
	readonly onLocalBaseUrlChange: (
		provider: ByokProviderKind,
		nextBaseUrl: string
	) => void
	readonly onToggleRememberKeyOnDevice: (next: boolean) => void
	readonly onSelectActiveModel: (
		provider: ByokProviderKind,
		slug: string
	) => void
	readonly onTestConnection: (provider: ByokProviderKind) => void
	readonly onRefreshAll: () => void
}

export function TutorProviderSettingsDialog({
	open,
	onOpenChange,
	activeProvider,
	activeModel,
	selectedProvider,
	selectedProviderModel,
	bannerErrorMessage,
	bannerErrorProvider,
	onSelectProviderTab,
	enabledProviders,
	onToggleProviderEnabled,
	apiKeyByProvider,
	apiKeyLabelByProvider,
	localBaseUrlByProvider,
	customModelsByProvider,
	modelsByProvider,
	rememberKeyOnDevice,
	connectionProbeByProvider,
	probingProvider,
	isRefreshingAll,
	hasCheckedAny,
	modelSearchQuery,
	customModelDraft,
	byokMessages,
	workspaceCopy,
	onModelSearchChange,
	onCustomModelDraftChange,
	onAddCustomModel,
	onRemoveCustomModel,
	onApiKeyChange,
	onClearApiKey,
	onLocalBaseUrlChange,
	onToggleRememberKeyOnDevice,
	onSelectActiveModel,
	onTestConnection,
	onRefreshAll
}: TutorProviderSettingsDialogProps) {
	const enabledCount = BYOK_PROVIDER_IDS.filter(
		(provId) => enabledProviders[provId]
	).length
	const selectedCatalog = BYOK_PROVIDER_CATALOG[selectedProvider]
	const selectedIsLocal = isByokLocalProvider(selectedProvider)
	const selectedProbe = connectionProbeByProvider[selectedProvider]
	const isProbingSelected =
		isRefreshingAll || probingProvider === selectedProvider
	const filteredModelRows = buildFilteredModelRows({
		catalogModels: modelsByProvider[selectedProvider],
		discoveredModels: selectedProbe?.discoveredModels,
		customModels: customModelsByProvider[selectedProvider],
		modelSearchQuery
	})
	const modelForProbeDisplay =
		selectedProvider === activeProvider
			? activeModel
			: (selectedProviderModel ?? selectedCatalog.defaultModel)
	const probeBadge =
		selectedProbe !== undefined
			? formatConnectionProbeBadge(
					selectedProbe,
					modelForProbeDisplay,
					byokMessages
				)
			: null
	const displayedDialogError = resolveDisplayedDialogError({
		selectedProbe,
		selectedProvider,
		activeProvider,
		modelForProbeDisplay,
		bannerErrorMessage,
		bannerErrorProvider,
		byokMessages
	})

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Content
				showCloseButton={false}
				data-slot="tutor-provider-settings-dialog"
				onKeyDown={(event) => {
					if (event.key === "Escape") {
						event.stopPropagation()
					}
				}}
				className="flex h-[min(42rem,calc(100dvh-2rem))] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-4xl flex-col overflow-hidden p-0"
			>
				<ProviderSettingsDialogHeader
					isRefreshingAll={isRefreshingAll}
					hasCheckedAny={hasCheckedAny}
					workspaceCopy={workspaceCopy}
					byokMessages={byokMessages}
					onRefreshAll={onRefreshAll}
				/>

				<div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
					<ProviderSettingsMasterList
						selectedProvider={selectedProvider}
						enabledProviders={enabledProviders}
						enabledCount={enabledCount}
						apiKeyByProvider={apiKeyByProvider}
						connectionProbeByProvider={connectionProbeByProvider}
						workspaceCopy={workspaceCopy}
						onSelectProviderTab={onSelectProviderTab}
						onToggleProviderEnabled={onToggleProviderEnabled}
					/>

					<div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
						<ProviderDetailHeader
							selectedProvider={selectedProvider}
							selectedLabel={selectedCatalog.label}
							selectedProbe={selectedProbe}
							probeBadge={probeBadge}
							isProbingSelected={isProbingSelected}
							displayedDialogError={displayedDialogError}
							byokMessages={byokMessages}
							onTestConnection={onTestConnection}
						/>

						<div
							key={selectedProvider}
							data-slot="provider-dialog-detail"
							className="min-h-0 flex-1 overflow-y-auto p-5"
						>
							<ProviderConnectionSection
								selectedProvider={selectedProvider}
								selectedIsLocal={selectedIsLocal}
								selectedLocalBaseUrl={localBaseUrlByProvider[selectedProvider]}
								defaultBaseUrl={selectedCatalog.defaultBaseUrl}
								keyPlaceholder={selectedCatalog.keyPlaceholder}
								selectedApiKey={apiKeyByProvider[selectedProvider]}
								selectedApiKeyLabel={apiKeyLabelByProvider[selectedProvider]}
								rememberKeyOnDevice={rememberKeyOnDevice}
								byokMessages={byokMessages}
								workspaceCopy={workspaceCopy}
								onLocalBaseUrlChange={onLocalBaseUrlChange}
								onApiKeyChange={onApiKeyChange}
								onClearApiKey={onClearApiKey}
								onToggleRememberKeyOnDevice={onToggleRememberKeyOnDevice}
							/>

							<ProviderModelsSection
								selectedProvider={selectedProvider}
								activeProvider={activeProvider}
								activeModel={activeModel}
								filteredModelRows={filteredModelRows}
								modelSearchQuery={modelSearchQuery}
								customModelDraft={customModelDraft}
								byokMessages={byokMessages}
								workspaceCopy={workspaceCopy}
								onModelSearchChange={onModelSearchChange}
								onCustomModelDraftChange={onCustomModelDraftChange}
								onAddCustomModel={onAddCustomModel}
								onRemoveCustomModel={onRemoveCustomModel}
								onSelectActiveModel={onSelectActiveModel}
							/>
						</div>
					</div>
				</div>
			</Dialog.Content>
		</Dialog.Root>
	)
}
