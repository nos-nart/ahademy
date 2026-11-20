import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokProviderFailure,
	type ByokProviderKind,
	type ByokProviderProbeResult,
	type CustomByokModelEntry,
	isByokLocalProvider,
	maskByokApiKey,
	type TutorWorkspaceCopy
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
import { Check, RefreshCw } from "lucide-react"
import type { I18nMessages } from "../../i18n"

const PROVIDER_SHORT_LABELS: Readonly<Record<ByokProviderKind, string>> = {
	gemini: "Gemini",
	openai: "OpenAI",
	anthropic: "Anthropic",
	openrouter: "OpenRouter",
	ollama: "Ollama",
	lmstudio: "LM Studio"
}

interface DialogModelEntry {
	readonly slug: string
	readonly label: string
	readonly isFree: boolean
	readonly isCustom: boolean
	readonly isDiscovered: boolean
}

const formatDialogFailureMessage = (
	failure: ByokProviderFailure,
	model: string,
	byokMessages: I18nMessages["byok"]
): string => {
	switch (failure.class) {
		case "missing_api_key":
			return byokMessages.missingKeyError
		case "invalid_api_key":
			return byokMessages.errorInvalidApiKey
		case "rate_limited":
			return byokMessages.errorRateLimited
		case "model_not_found":
			return byokMessages.errorModelNotFoundFormat(model)
		case "endpoint_blocked":
			return byokMessages.errorEndpointBlocked
		case "local_unreachable_or_cors":
			return byokMessages.errorLocalUnreachable
		case "context_overflow":
			return byokMessages.errorContextOverflow
		case "aborted":
			return ""
		case "provider_error":
			return failure.message
	}
}

const formatDialogProbeBadge = (
	probe: ByokProviderProbeResult,
	selectedModel: string,
	byokMessages: I18nMessages["byok"]
): {
	readonly label: string
	readonly variant: "default" | "secondary" | "outline" | "destructive"
} => {
	switch (probe.status) {
		case "ready":
			return {
				label: byokMessages.connectionReadyBadgeFormat(probe.latencyMs),
				variant: "secondary"
			}
		case "unauthenticated":
			return {
				label: byokMessages.connectionUnauthenticatedBadge,
				variant: "destructive"
			}
		case "rate_limited":
			return {
				label: byokMessages.connectionRateLimitedBadge,
				variant: "outline"
			}
		case "model_missing":
			return {
				label: byokMessages.connectionModelMissingBadgeFormat(selectedModel),
				variant: "outline"
			}
		case "unreachable":
			return {
				label: byokMessages.connectionUnreachableBadge,
				variant: "destructive"
			}
		case "invalid_endpoint":
			return {
				label: byokMessages.connectionInvalidEndpointBadge,
				variant: "destructive"
			}
		case "error":
			return {
				label: byokMessages.connectionErrorBadge,
				variant: "destructive"
			}
	}
}

const resolveMasterRowStatus = (input: {
	readonly provider: ByokProviderKind
	readonly isEnabled: boolean
	readonly hasKey: boolean
	readonly probe: ByokProviderProbeResult | undefined
	readonly workspaceCopy: TutorWorkspaceCopy
}): {
	readonly dotStatus: "online" | "offline" | "away" | "busy"
	readonly label: string
} => {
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

export interface TutorProviderSettingsDialogProps {
	readonly open: boolean
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly activeProvider: ByokProviderKind
	readonly activeModel: string
	readonly selectedProvider: ByokProviderKind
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
	readonly workspaceCopy: TutorWorkspaceCopy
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
	const selectedApiKey = apiKeyByProvider[selectedProvider]
	const selectedApiKeyLabel = apiKeyLabelByProvider[selectedProvider]
	const selectedLocalBaseUrl = localBaseUrlByProvider[selectedProvider]
	const selectedProbe = connectionProbeByProvider[selectedProvider]
	const isProbingSelected =
		isRefreshingAll || probingProvider === selectedProvider
	const selectedCustomModels = customModelsByProvider[selectedProvider]
	const selectedCustomSet = new Set(
		selectedCustomModels.map((slug) => slug.toLowerCase())
	)

	const modelRows: Array<DialogModelEntry> = []
	const seenSlugs = new Set<string>()

	for (const entry of modelsByProvider[selectedProvider]) {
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

	for (const discoveredSlug of selectedProbe?.discoveredModels ?? []) {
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

	const normalizedQuery = modelSearchQuery.trim().toLowerCase()
	const filteredModelRows =
		normalizedQuery.length === 0
			? modelRows
			: modelRows.filter(
					(entry) =>
						entry.slug.toLowerCase().includes(normalizedQuery) ||
						entry.label.toLowerCase().includes(normalizedQuery)
				)

	const modelForProbeDisplay =
		selectedProvider === activeProvider
			? activeModel
			: selectedCatalog.defaultModel
	const probeBadge =
		selectedProbe !== undefined
			? formatDialogProbeBadge(
					selectedProbe,
					modelForProbeDisplay,
					byokMessages
				)
			: null
	const probeFailureMessage =
		selectedProbe !== undefined && selectedProbe.failure !== null
			? formatDialogFailureMessage(
					selectedProbe.failure,
					modelForProbeDisplay,
					byokMessages
				)
			: ""

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Content
				data-slot="tutor-provider-settings-dialog"
				className="flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-4xl flex-col overflow-hidden p-0 elevate"
			>
				<div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-border bg-background px-5 py-3.5 pr-14">
					<div className="min-w-0 space-y-0.5">
						<Dialog.Title className="text-base font-bold text-foreground">
							{workspaceCopy.providerDialogTitle}
						</Dialog.Title>
						<Dialog.Description className="text-xs text-muted-foreground">
							{workspaceCopy.providerDialogDescription}
						</Dialog.Description>
					</div>
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="provider-dialog-refresh-all"
						disabled={isRefreshingAll}
						onClick={onRefreshAll}
					>
						<RefreshCw
							className={
								isRefreshingAll ? "size-3.5 animate-spin" : "size-3.5"
							}
							aria-hidden="true"
						/>
						<span>
							{isRefreshingAll
								? workspaceCopy.refreshingProvidersLabel
								: hasCheckedAny
									? workspaceCopy.checkedJustNowLabel
									: workspaceCopy.refreshAllProvidersAction}
						</span>
					</Button>
				</div>

				<div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden sm:h-[min(36rem,calc(100dvh-9rem))] sm:grid-cols-[15.5rem_minmax(0,1fr)]">
					<div
						data-slot="provider-dialog-master-list"
						className="max-h-48 min-h-0 divide-y divide-border/70 overflow-y-auto border-b-2 border-border bg-muted/20 sm:max-h-none sm:border-r-2 sm:border-b-0"
					>
						{BYOK_PROVIDER_IDS.map((provId) => {
							const isSelected = provId === selectedProvider
							const isEnabled = enabledProviders[provId]
							const hasKey = apiKeyByProvider[provId].trim().length > 0
							const shortName = PROVIDER_SHORT_LABELS[provId]
							const rowStatus = resolveMasterRowStatus({
								provider: provId,
								isEnabled,
								hasKey,
								probe: connectionProbeByProvider[provId],
								workspaceCopy
							})
							const showFreeBadge =
								provId === "gemini" || provId === "openrouter"
							const showLocalBadge =
								provId === "ollama" || provId === "lmstudio"

							return (
								<div
									key={provId}
									data-slot="provider-dialog-row"
									data-provider={provId}
									className={`relative flex items-center justify-between gap-2 px-3 py-2.5 transition-colors duration-150 ${
										isSelected
											? "bg-background text-foreground ring-2 ring-inset ring-primary-border"
											: "hover:bg-accent/70"
									} ${!isEnabled ? "opacity-60" : ""}`}
								>
									<button
										type="button"
										aria-pressed={isSelected}
										onClick={() => onSelectProviderTab(provId)}
										className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
									>
										<div className="flex w-full items-center gap-1.5">
											<AiProviderIcon
												provider={provId}
												className="size-4 shrink-0"
											/>
											<span className="truncate text-xs font-bold text-foreground">
												{shortName}
											</span>
											{showFreeBadge && (
												<Badge
													variant="secondary"
													className="shrink-0 px-1.5 py-0 text-[10px]"
												>
													{workspaceCopy.providerFreeBadge}
												</Badge>
											)}
											{showLocalBadge && (
												<Badge
													variant="secondary"
													className="shrink-0 px-1.5 py-0 text-[10px]"
												>
													{workspaceCopy.providerLocalBadge}
												</Badge>
											)}
										</div>
										<div className="flex items-center gap-1.5 pl-0.5 text-[11px] text-muted-foreground">
											<StatusDot size="sm" status={rowStatus.dotStatus} />
											<span className="truncate">{rowStatus.label}</span>
										</div>
									</button>
									<Switch
										data-slot="provider-dialog-enable-switch"
										checked={isEnabled}
										disabled={isEnabled && enabledCount <= 1}
										onCheckedChange={(checked) =>
											onToggleProviderEnabled(provId, checked)
										}
										aria-label={`${workspaceCopy.providerEnabledToggleAria}: ${shortName}`}
										className="relative z-10 shrink-0 scale-90"
									/>
								</div>
							)
						})}
					</div>

					<div
						data-slot="provider-dialog-detail"
						className="min-h-0 space-y-5 overflow-y-auto bg-background p-5"
					>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div className="flex min-w-0 items-center gap-2.5">
								<div className="flex size-9 shrink-0 items-center justify-center rounded border-2 border-border bg-muted/25">
									<AiProviderIcon
										provider={selectedProvider}
										className="size-5"
									/>
								</div>
								<div className="min-w-0 space-y-0.5">
									<div className="flex flex-wrap items-center gap-2">
										<h3 className="truncate text-sm font-bold text-foreground">
											{selectedCatalog.label}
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
									{probeFailureMessage.length > 0 && (
										<p
											role="alert"
											className="text-xs font-medium text-destructive"
										>
											{probeFailureMessage}
										</p>
									)}
								</div>
							</div>

							<Button
								type="button"
								size="xs"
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

						<div className="divide-y divide-border rounded border-2 border-border bg-muted/15">
							<div className="px-3.5 py-2">
								<span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
									{workspaceCopy.providerConnectionSectionHeading}
								</span>
							</div>

							{selectedIsLocal ? (
								<div
									data-slot="byok-local-server-panel"
									className="space-y-3 p-3.5"
								>
									<div className="space-y-1.5">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<label
												htmlFor="dialog-byok-local-base-url"
												className="text-xs font-semibold text-foreground"
											>
												{byokMessages.localBaseUrlLabel}
											</label>
											<Badge
												variant="secondary"
												data-slot="byok-local-keyless-badge"
											>
												{byokMessages.localKeylessBadge}
											</Badge>
										</div>
										<Input
											id="dialog-byok-local-base-url"
											data-slot="byok-local-base-url-input"
											value={selectedLocalBaseUrl}
											onChange={(e) =>
												onLocalBaseUrlChange(selectedProvider, e.target.value)
											}
											placeholder={selectedCatalog.defaultBaseUrl}
											className="h-9 font-mono text-xs"
										/>
										<p className="text-[11px] text-muted-foreground">
											{byokMessages.localBaseUrlHint}
										</p>
										{selectedProvider === "ollama" && (
											<p
												data-slot="byok-ollama-cors-hint"
												className="font-mono text-[11px] text-muted-foreground"
											>
												{byokMessages.ollamaCorsCommandHint}
											</p>
										)}
									</div>

									<div className="space-y-1.5 border-t border-border pt-3">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<label className="text-xs font-medium text-muted-foreground">
												{selectedApiKeyLabel}
											</label>
											<div className="flex items-center gap-1.5">
												{selectedApiKey.trim().length >= 6 && (
													<Badge
														variant="outline"
														data-slot="byok-masked-key-badge"
													>
														Key {maskByokApiKey(selectedApiKey)}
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
											placeholder={selectedCatalog.keyPlaceholder}
											value={selectedApiKey}
											showCopyButton={false}
											onChange={(e) =>
												onApiKeyChange(selectedProvider, e.target.value)
											}
										/>
									</div>
								</div>
							) : (
								<div className="space-y-3 p-3.5">
									<div className="space-y-1.5">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<label className="text-xs font-semibold text-foreground">
												{selectedApiKeyLabel}
											</label>
											<div className="flex flex-wrap items-center gap-1.5">
												{selectedApiKey.trim().length >= 6 && (
													<Badge
														variant="outline"
														data-slot="byok-masked-key-badge"
													>
														Key {maskByokApiKey(selectedApiKey)}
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
											placeholder={selectedCatalog.keyPlaceholder}
											value={selectedApiKey}
											showCopyButton={false}
											onChange={(e) =>
												onApiKeyChange(selectedProvider, e.target.value)
											}
										/>
									</div>

									<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
										<div className="flex items-center gap-2">
											<Switch
												data-slot="byok-remember-key-checkbox"
												checked={rememberKeyOnDevice}
												onCheckedChange={onToggleRememberKeyOnDevice}
												aria-label={byokMessages.rememberKeyLabel}
												className="scale-90"
											/>
											<span className="text-[11px] font-medium text-muted-foreground">
												{byokMessages.rememberKeyLabel}
											</span>
										</div>
										{!rememberKeyOnDevice && (
											<Badge
												variant="outline"
												data-slot="byok-session-only-badge"
											>
												{byokMessages.sessionOnlyBadge}
											</Badge>
										)}
									</div>

									{selectedProvider === "gemini" && (
										<details className="group rounded-sm border border-border bg-background text-xs">
											<summary
												data-slot="byok-free-key-guide-toggle"
												className="cursor-pointer select-none px-3 py-2 font-semibold text-foreground"
											>
												<span className="group-open:hidden">
													{byokMessages.freeKeyGuideToggle}
												</span>
												<span className="hidden group-open:inline">
													{byokMessages.freeKeyGuideHide}
												</span>
											</summary>
											<div
												data-slot="byok-free-key-guide"
												className="space-y-1.5 border-t border-border p-3"
											>
												<ol className="list-inside list-decimal space-y-1 text-muted-foreground">
													<li>{byokMessages.freeKeyGuideStep1}</li>
													<li>{byokMessages.freeKeyGuideStep2}</li>
													<li>{byokMessages.freeKeyGuideStep3}</li>
												</ol>
												<a
													href="https://aistudio.google.com/apikey"
													target="_blank"
													rel="noopener noreferrer"
													data-slot="byok-free-key-guide-link"
													className="inline-block font-semibold text-primary underline"
												>
													{byokMessages.freeKeyGuideLinkLabel}
												</a>
											</div>
										</details>
									)}

									{selectedProvider === "openrouter" && (
										<div
											data-slot="byok-openrouter-free-guide"
											className="space-y-1 rounded-sm border border-border bg-background p-3 text-xs"
										>
											<p className="font-semibold text-foreground">
												{workspaceCopy.providerOpenRouterFreeGuideTitle}
											</p>
											<p className="text-[11px] leading-relaxed text-muted-foreground">
												{workspaceCopy.providerOpenRouterFreeGuideBody}
											</p>
											<a
												href="https://openrouter.ai/keys"
												target="_blank"
												rel="noopener noreferrer"
												className="inline-block font-mono text-[11px] font-semibold text-primary underline"
											>
												openrouter.ai/keys
											</a>
										</div>
									)}
								</div>
							)}
						</div>

						<div
							data-slot="provider-dialog-models-section"
							className="overflow-hidden rounded border-2 border-border bg-background"
						>
							<div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-muted/20 px-3.5 py-2.5">
								<div className="flex items-center gap-2">
									<span className="text-xs font-bold text-foreground">
										{workspaceCopy.providerModelsHeading}
									</span>
									<Badge variant="outline" className="px-1.5 py-0 text-[10px]">
										{filteredModelRows.length}
									</Badge>
								</div>
								<Input
									data-slot="provider-dialog-model-search"
									value={modelSearchQuery}
									onChange={(e) => onModelSearchChange(e.target.value)}
									placeholder={workspaceCopy.providerSearchModelsPlaceholder}
									className="h-8 w-44 text-xs"
								/>
							</div>

							<div className="border-b border-border px-3.5 py-2">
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
										className="h-full px-3 text-sm font-bold"
									>
										+
									</InputGroup.Button>
								</InputGroup>
							</div>

							<div className="max-h-60 divide-y divide-border/60 overflow-y-auto">
								{filteredModelRows.length === 0 ? (
									<p className="px-3.5 py-6 text-center text-xs text-muted-foreground">
										{workspaceCopy.modelSearchEmpty}
									</p>
								) : (
									filteredModelRows.map((entry) => {
										const isActiveModel =
											selectedProvider === activeProvider &&
											entry.slug === activeModel
										return (
											<div
												key={entry.slug}
												data-slot="provider-dialog-model-row"
												data-model={entry.slug}
												className={`flex items-center justify-between gap-2 px-3.5 py-2 text-xs transition-colors duration-150 ${
													isActiveModel
														? "bg-primary/10 text-foreground"
														: "hover:bg-accent/60"
												}`}
											>
												<button
													type="button"
													onClick={() =>
														onSelectActiveModel(selectedProvider, entry.slug)
													}
													className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
												>
													<div className="min-w-0 flex-1">
														<div className="flex flex-wrap items-center gap-1.5">
															<span className="truncate font-semibold text-foreground">
																{entry.label}
															</span>
															{entry.isFree && (
																<Badge
																	variant="secondary"
																	className="shrink-0 px-1.5 py-0 text-[10px]"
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
														<Check
															className="size-3.5 shrink-0 text-primary"
															aria-hidden="true"
														/>
													)}
												</button>
												{entry.isCustom && (
													<div className="flex shrink-0 items-center gap-1">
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
															aria-label={byokMessages.removeCustomModelAriaFormat(
																entry.slug
															)}
															onClick={() =>
																onRemoveCustomModel(
																	selectedProvider,
																	entry.slug
																)
															}
															className="inline-flex size-5 items-center justify-center rounded-sm text-xs font-bold text-muted-foreground hover:bg-muted hover:text-destructive"
														>
															×
														</button>
													</div>
												)}
											</div>
										)
									})
								)}
							</div>
						</div>
					</div>
				</div>
			</Dialog.Content>
		</Dialog.Root>
	)
}
