import {
	BackwardNode,
	ConceptPack,
	type ConceptPublicationStatus,
	type ConceptSummary,
	ExamQuestion,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	InteractiveLabBlock,
	type PracticeDifficulty,
	type PracticeExercise
} from "@ahademy/domain"
import { Badge, type BadgeProps, ComarkMarkdownRenderer, StemMarkdownRenderer } from "@ahademy/ui"
import { Exit, Schema } from "effect"
import { AlertCircle, CheckCircle2, Eye } from "lucide-react"
import { memo, type ReactNode, useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"

export type ConceptPackContentKey = Exclude<keyof ConceptPack, keyof ConceptSummary>

export type JsonPreviewResolution =
	| { readonly _tag: "Live"; readonly pack: ConceptPack }
	| {
			readonly _tag: "StaleFallback"
			readonly pack: ConceptPack
			readonly reason: "syntax" | "schema"
	  }

interface PreviewRenderContext {
	readonly locale: AhademyLocale
	readonly t: I18nMessages
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const
const STATEMENT_LETTERS = ["a", "b", "c", "d"] as const

const decodeJsonSyntaxExit = Schema.decodeUnknownExit(Schema.fromJsonString(Schema.Unknown))
const decodeConceptPackExit = Schema.decodeUnknownExit(ConceptPack)

const STATUS_BADGE_VARIANTS: Readonly<
	Record<ConceptPublicationStatus, NonNullable<BadgeProps["variant"]>>
> = {
	published: "success",
	draft: "warning",
	archived: "subtle"
}

function formatPublicationStatusLabel(status: ConceptPublicationStatus, t: I18nMessages): string {
	switch (status) {
		case "published":
			return t.admin.lessonsStatusPublished
		case "draft":
			return t.admin.lessonsStatusDraft
		case "archived":
			return t.admin.lessonsStatusArchived
	}
}

export function resolveConceptPackJsonPreview(
	jsonInputText: string,
	fallbackPack: ConceptPack
): JsonPreviewResolution {
	const syntaxExit = decodeJsonSyntaxExit(jsonInputText)
	if (Exit.isFailure(syntaxExit)) {
		return {
			_tag: "StaleFallback",
			pack: fallbackPack,
			reason: "syntax"
		}
	}
	const packExit = decodeConceptPackExit(syntaxExit.value)
	if (Exit.isSuccess(packExit)) {
		return {
			_tag: "Live",
			pack: packExit.value
		}
	}
	return {
		_tag: "StaleFallback",
		pack: fallbackPack,
		reason: "schema"
	}
}

function formatDifficultyLabel(difficulty: PracticeDifficulty, t: I18nMessages): string {
	switch (difficulty) {
		case "basic":
			return t.learnHero.difficultyBasic
		case "intermediate":
			return t.learnHero.difficultyIntermediate
		case "advanced":
			return t.learnHero.difficultyAdvanced
	}
}

function renderInteractiveLabSummary(lab: InteractiveLabBlock): ReactNode {
	return InteractiveLabBlock.match(lab, {
		BarModelManipulative: (bar) => (
			<div className="space-y-1 text-xs text-muted-foreground">
				<p className="font-mono">
					{bar.totalLabel}: {String(bar.totalValue)} {bar.unitNoun}
				</p>
				<div className="flex flex-wrap gap-1.5">
					{bar.segments.map((segment, idx) => (
						<Badge key={`${segment.segmentId}-${String(idx)}`} variant="subtle">
							{segment.label} ({String(segment.initialPartsCount)} →{" "}
							{String(segment.targetPartsCount)})
						</Badge>
					))}
				</div>
			</div>
		),
		BalanceScaleManipulative: (scale) => (
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
				<span>{scale.leftPanLabel}</span>
				<span aria-hidden="true">·</span>
				<span>{scale.rightPanLabel}</span>
				<span aria-hidden="true">·</span>
				<span className="font-mono">
					{String(scale.initialRightWeight)} → {String(scale.targetRightWeight)} {scale.unitLabel} (
					±{String(scale.stepWeight)} {scale.unitLabel})
				</span>
			</div>
		),
		ParameterSandboxManipulative: (sandbox) => (
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
				<span className="font-mono">
					{sandbox.parameterLabel} ({sandbox.parameterSymbol}): {String(sandbox.minValue)}..
					{String(sandbox.maxValue)} {sandbox.parameterUnit} → {String(sandbox.targetValue)}{" "}
					{sandbox.parameterUnit}
				</span>
				<span aria-hidden="true">·</span>
				<span>
					{sandbox.outputLabel} ({sandbox.outputUnit})
				</span>
			</div>
		),
		LogicTileSorterManipulative: (sorter) => (
			<div className="space-y-1 text-xs text-muted-foreground">
				<div className="flex flex-wrap gap-1.5">
					{sorter.buckets.map((bucket, idx) => (
						<Badge key={`${bucket.bucketId}-${String(idx)}`} variant="outline">
							{bucket.label}
						</Badge>
					))}
				</div>
				<p>{sorter.tiles.map((tile) => tile.label).join(" · ")}</p>
			</div>
		)
	})
}

function renderExerciseQuestion(question: ExamQuestion, ctx: PreviewRenderContext): ReactNode {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc) => (
			<div className="space-y-2.5">
				<StemMarkdownRenderer markdown={mc.promptMarkdown} locale={ctx.locale} />
				<ul className="grid gap-2 sm:grid-cols-2">
					{mc.options.map((option, idx) => {
						const letter = OPTION_LETTERS[idx] ?? String(idx + 1)
						const isCorrect = idx === mc.correctOptionIndex
						return (
							<li
								key={letter}
								className={
									isCorrect
										? "flex items-start gap-2 rounded border border-success-border/60 bg-success/10 px-3 py-2 text-[13px] leading-relaxed text-foreground"
										: "flex items-start gap-2 rounded border border-border/60 bg-muted/15 px-3 py-2 text-[13px] leading-relaxed text-muted-foreground"
								}
							>
								<span
									className={
										isCorrect
											? "shrink-0 font-mono font-semibold text-success-border"
											: "shrink-0 font-mono font-semibold text-muted-foreground"
									}
								>
									{letter}.
								</span>
								<div className="min-w-0 flex-1">
									<StemMarkdownRenderer markdown={option} locale={ctx.locale} />
								</div>
							</li>
						)
					})}
				</ul>
				{mc.explanationMarkdown.trim().length > 0 ? (
					<div className="rounded bg-muted/25 px-3 py-2 text-[13px] leading-relaxed text-muted-foreground">
						<StemMarkdownRenderer markdown={mc.explanationMarkdown} locale={ctx.locale} />
					</div>
				) : null}
			</div>
		),
		TrueFalseClusterQuestion: (tf) => (
			<div className="space-y-2.5">
				<StemMarkdownRenderer markdown={tf.promptMarkdown} locale={ctx.locale} />
				<ul className="space-y-2">
					{tf.statements.map((stmt, idx) => {
						const letter = STATEMENT_LETTERS[idx] ?? String(idx + 1)
						return (
							<li
								key={letter}
								className="flex items-start gap-2 text-[13px] leading-relaxed text-foreground"
							>
								<span className="mt-0.5 shrink-0 font-mono font-semibold text-muted-foreground">
									{letter})
								</span>
								<Badge
									variant={stmt.isTrue ? "success" : "destructive"}
									className="shrink-0 whitespace-nowrap"
								>
									{stmt.isTrue ? ctx.t.exam.trueButton : ctx.t.exam.falseButton}
								</Badge>
								<div className="min-w-0 flex-1">
									<StemMarkdownRenderer markdown={stmt.textMarkdown} locale={ctx.locale} />
								</div>
							</li>
						)
					})}
				</ul>
				{tf.explanationMarkdown.trim().length > 0 ? (
					<div className="rounded bg-muted/25 px-3 py-2 text-[13px] leading-relaxed text-muted-foreground">
						<StemMarkdownRenderer markdown={tf.explanationMarkdown} locale={ctx.locale} />
					</div>
				) : null}
			</div>
		),
		ShortResponseQuestion: (sr) => (
			<div className="space-y-2.5">
				<StemMarkdownRenderer markdown={sr.promptMarkdown} locale={ctx.locale} />
				<div className="flex flex-wrap items-baseline gap-2 rounded border border-primary-border/35 bg-primary/6 px-3 py-2 text-xs">
					<span className="font-semibold text-foreground">{ctx.t.exam.officialAnswerLabel}</span>
					<span className="font-mono font-semibold text-foreground">
						{String(sr.expectedNumericAnswer)}
						{sr.unitLabel !== undefined && sr.unitLabel.trim().length > 0 ? ` ${sr.unitLabel}` : ""}
					</span>
					{sr.tolerance > 0 ? (
						<span className="font-mono text-muted-foreground">(±{String(sr.tolerance)})</span>
					) : null}
				</div>
				{sr.explanationMarkdown.trim().length > 0 ? (
					<div className="rounded bg-muted/25 px-3 py-2 text-[13px] leading-relaxed text-muted-foreground">
						<StemMarkdownRenderer markdown={sr.explanationMarkdown} locale={ctx.locale} />
					</div>
				) : null}
			</div>
		)
	})
}

function renderExerciseSolutionMethods(
	exercise: PracticeExercise,
	ctx: PreviewRenderContext
): ReactNode {
	if (exercise.solutionMethods.length === 0) {
		return null
	}
	return (
		<div
			data-slot="json-preview-exercise-methods"
			className="space-y-3 border-t border-border/50 pt-3 text-[13px] leading-relaxed"
		>
			<p className="text-xs font-semibold text-muted-foreground">
				{ctx.t.admin.jsonPreviewMethodsLabelFormat(exercise.solutionMethods.length)}
			</p>
			<div className="divide-y divide-border/50">
				{exercise.solutionMethods.map((method, methodIdx) => (
					<div
						key={`${exercise.exerciseId}-${method.methodId}-${String(methodIdx)}`}
						className="space-y-2 py-3 first:pt-0 last:pb-0"
					>
						<div className="flex flex-wrap items-baseline justify-between gap-2">
							<span className="font-semibold text-foreground">{method.label}</span>
							<span className="text-xs text-muted-foreground">
								{ctx.t.admin.jsonPreviewSectionForwardFormat(method.steps.length)}
							</span>
						</div>
						{method.whenToUse.trim().length > 0 ? (
							<p className="text-muted-foreground">{method.whenToUse}</p>
						) : null}
						{method.comparisonNote.trim().length > 0 ? (
							<p className="text-muted-foreground">{method.comparisonNote}</p>
						) : null}
						{method.steps.length > 0 ? (
							<ol className="space-y-2.5 pt-1">
								{method.steps.map((step, stepIdx) => (
									<li
										key={`${method.methodId}-step-${String(step.stepNumber)}-${String(stepIdx)}`}
										className="space-y-1.5 text-foreground"
									>
										<div className="flex flex-wrap items-baseline gap-2">
											<span className="shrink-0 font-semibold text-foreground">
												{ctx.t.admin.jsonPreviewStepPrefixFormat(step.stepNumber)}:
											</span>
											<span>{step.description}</span>
										</div>
										{step.latexExpression.trim().length > 0 ? (
											<div className="rounded bg-muted/25 px-3 py-1.5">
												<StemMarkdownRenderer
													markdown={`$${step.latexExpression}$`}
													locale={ctx.locale}
												/>
											</div>
										) : null}
									</li>
								))}
							</ol>
						) : null}
					</div>
				))}
			</div>
		</div>
	)
}

function renderExerciseCheckpointSteps(
	exercise: PracticeExercise,
	ctx: PreviewRenderContext
): ReactNode {
	const checkpoints = exercise.checkpointSteps
	if (checkpoints === undefined || checkpoints.length === 0) {
		return null
	}
	return (
		<div
			data-slot="json-preview-exercise-checkpoints"
			className="space-y-3 border-t border-border/50 pt-3 text-[13px] leading-relaxed"
		>
			<p className="text-xs font-semibold text-muted-foreground">
				{ctx.t.stepper.hintHeading} ({String(checkpoints.length)})
			</p>
			<ol className="divide-y divide-border/50">
				{checkpoints.map((chk, chkIdx) => {
					const correctLetter = OPTION_LETTERS[chk.correctOptionIndex] ?? "A"
					const correctOption = chk.options[chk.correctOptionIndex] ?? ""
					return (
						<li
							key={`${exercise.exerciseId}-${chk.stepId}-${String(chkIdx)}`}
							className="space-y-2 py-3 first:pt-0 last:pb-0"
						>
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="subtle">
									{ctx.t.admin.jsonPreviewStepPrefixFormat(chkIdx + 1)}
								</Badge>
								<span className="font-mono text-[11px] text-muted-foreground">{chk.stepId}</span>
							</div>
							<StemMarkdownRenderer markdown={chk.promptMarkdown} locale={ctx.locale} />
							<div className="flex flex-wrap items-baseline gap-1.5 text-foreground">
								<span className="font-semibold text-muted-foreground">
									{ctx.t.exam.officialAnswerLabel}:
								</span>
								<span className="font-mono font-semibold text-success-border">
									{correctLetter}.
								</span>
								<div className="min-w-0 flex-1">
									<StemMarkdownRenderer markdown={correctOption} locale={ctx.locale} />
								</div>
							</div>
							{chk.explanationMarkdown.trim().length > 0 ? (
								<div className="text-muted-foreground">
									<StemMarkdownRenderer markdown={chk.explanationMarkdown} locale={ctx.locale} />
								</div>
							) : null}
						</li>
					)
				})}
			</ol>
		</div>
	)
}

function renderExerciseWhatIfTwist(
	exercise: PracticeExercise,
	ctx: PreviewRenderContext
): ReactNode {
	const twist = exercise.whatIfTwist
	if (twist === undefined) {
		return null
	}
	return (
		<div
			data-slot="json-preview-exercise-twist"
			className="space-y-2.5 border-t border-border/50 pt-3 text-[13px] leading-relaxed"
		>
			<div className="flex items-center gap-2">
				<Badge variant="subtle" className="font-mono text-[11px]">
					whatIfTwist
				</Badge>
			</div>
			<StemMarkdownRenderer markdown={twist.promptMarkdown} locale={ctx.locale} />
			<ul className="space-y-1.5">
				{twist.options.map((option, idx) => {
					const letter = OPTION_LETTERS[idx] ?? String(idx + 1)
					const isCorrect = idx === twist.correctOptionIndex
					return (
						<li
							key={`${exercise.exerciseId}-twist-opt-${letter}`}
							className={
								isCorrect
									? "flex items-start gap-2 rounded border border-success-border/60 bg-success/10 px-2.5 py-1.5 text-foreground"
									: "flex items-start gap-2 rounded border border-border/60 bg-muted/15 px-2.5 py-1.5 text-muted-foreground"
							}
						>
							<span
								className={
									isCorrect
										? "shrink-0 font-mono font-semibold text-success-border"
										: "shrink-0 font-mono font-semibold text-muted-foreground"
								}
							>
								{letter}.
							</span>
							<div className="min-w-0 flex-1">
								<StemMarkdownRenderer markdown={option} locale={ctx.locale} />
							</div>
						</li>
					)
				})}
			</ul>
			{twist.explanationMarkdown.trim().length > 0 ? (
				<div className="rounded bg-muted/25 px-3 py-2 text-muted-foreground">
					<StemMarkdownRenderer markdown={twist.explanationMarkdown} locale={ctx.locale} />
				</div>
			) : null}
		</div>
	)
}

function definePreviewSectionOrder<const T extends ReadonlyArray<ConceptPackContentKey>>(
	order: Exclude<ConceptPackContentKey, T[number]> extends never ? T : never
): ReadonlyArray<ConceptPackContentKey> {
	return order
}

export const CONCEPT_PACK_PREVIEW_SECTION_ORDER: ReadonlyArray<ConceptPackContentKey> =
	definePreviewSectionOrder([
		"eli5Block",
		"realWorldHook",
		"analogyBlock",
		"interactiveLab",
		"backwardTree",
		"forwardExecution",
		"problemTypes"
	])

const CONCEPT_PACK_PREVIEW_RENDERERS: Readonly<
	Record<ConceptPackContentKey, (pack: ConceptPack, ctx: PreviewRenderContext) => ReactNode>
> = {
	eli5Block: (pack, ctx) => {
		if (pack.eli5Block === undefined) {
			return null
		}
		return (
			<>
				<h5 className="text-sm font-semibold text-foreground">
					{ctx.t.admin.jsonPreviewSectionEli5}
				</h5>
				<p className="text-[13.5px] font-medium leading-relaxed text-foreground">
					{pack.eli5Block.summaryQuestion}
				</p>
				<div className="leading-relaxed">
					<StemMarkdownRenderer markdown={pack.eli5Block.bodyMarkdown} locale={ctx.locale} />
				</div>
			</>
		)
	},
	realWorldHook: (pack, ctx) => {
		const articleMarkdown = pack.realWorldHook.articleMarkdown
		return (
			<>
				<h5 className="text-sm font-semibold text-foreground">
					{ctx.t.admin.jsonPreviewSectionRealWorld}
				</h5>
				<p className="text-[13.5px] font-medium leading-relaxed text-foreground">
					{pack.realWorldHook.phenomenonQuestion}
				</p>
				<div className="leading-relaxed">
					<StemMarkdownRenderer
						markdown={pack.realWorldHook.explanationMarkdown}
						locale={ctx.locale}
					/>
				</div>
				{articleMarkdown !== undefined && articleMarkdown.trim().length > 0 ? (
					<div className="space-y-3 border-t border-border/60 pt-4">
						<h6 className="text-sm font-semibold text-foreground">
							{ctx.t.admin.jsonPreviewSectionArticle}
						</h6>
						<ComarkMarkdownRenderer
							markdown={articleMarkdown}
							locale={ctx.locale}
							showReadingTime
							showToc
						/>
					</div>
				) : null}
			</>
		)
	},
	analogyBlock: (pack, ctx) => (
		<>
			<h5 className="text-sm font-semibold text-foreground">
				{ctx.t.admin.jsonPreviewSectionAnalogy}
			</h5>
			<p className="text-[13.5px] font-medium leading-relaxed text-foreground">
				{pack.analogyBlock.title}
			</p>
			<div className="leading-relaxed">
				<StemMarkdownRenderer markdown={pack.analogyBlock.bodyMarkdown} locale={ctx.locale} />
			</div>
		</>
	),
	interactiveLab: (pack, ctx) => {
		const lab = pack.interactiveLab
		if (lab === undefined) {
			return null
		}
		return (
			<>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h5 className="text-sm font-semibold text-foreground">
						{ctx.t.admin.jsonPreviewSectionLab}
					</h5>
					<Badge variant="subtle" className="font-mono text-[11px]">
						{lab._tag}
					</Badge>
				</div>
				<p className="text-[13.5px] font-medium leading-relaxed text-foreground">{lab.title}</p>
				{renderInteractiveLabSummary(lab)}
				<div className="leading-relaxed">
					<StemMarkdownRenderer markdown={lab.instructionMarkdown} locale={ctx.locale} />
				</div>
				<div className="rounded border border-primary-border/35 bg-primary/6 px-3.5 py-2.5 text-[13px] leading-relaxed">
					<StemMarkdownRenderer markdown={lab.deductionTakeawayMarkdown} locale={ctx.locale} />
				</div>
			</>
		)
	},
	backwardTree: (pack, ctx) => (
		<>
			<h5 className="text-sm font-semibold text-foreground">
				{ctx.t.admin.jsonPreviewSectionBackwardTreeFormat(pack.backwardTree.nodes.length)}
			</h5>
			<ul className="divide-y divide-border/50">
				{pack.backwardTree.nodes.map((node, idx) => (
					<li
						key={`${node.nodeId}-${String(idx)}`}
						className="space-y-2 py-3.5 first:pt-0 last:pb-0"
					>
						{BackwardNode.match(node, {
							GoalNode: (goal) => {
								const trimmedSymbol = goal.targetSymbol.trim()
								const symbolMarkdown = trimmedSymbol.includes("$")
									? trimmedSymbol
									: `$${trimmedSymbol}$`
								return (
									<>
										<div className="flex flex-wrap items-center gap-2.5">
											<Badge variant="info">{ctx.t.admin.jsonPreviewGoalNode}</Badge>
											{trimmedSymbol.length > 0 ? (
												<span className="text-[13.5px] font-semibold text-foreground">
													<StemMarkdownRenderer markdown={symbolMarkdown} locale={ctx.locale} />
												</span>
											) : null}
										</div>
										<p className="text-[13.5px] leading-relaxed text-foreground">
											{goal.promptQuestion}
										</p>
									</>
								)
							},
							FormulaOrRuleNode: (rule) => (
								<>
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="secondary">{ctx.t.admin.jsonPreviewRuleNode}</Badge>
									</div>
									{rule.formulaLatex.trim().length > 0 ? (
										<div className="rounded bg-muted/25 px-3.5 py-0.5">
											<StemMarkdownRenderer
												markdown={`$$${rule.formulaLatex}$$`}
												locale={ctx.locale}
											/>
										</div>
									) : null}
									<p className="text-[13.5px] leading-relaxed text-muted-foreground">
										{rule.explanation}
									</p>
								</>
							),
							GivenFactNode: (fact) => {
								const rawFactValue = (fact.valueOrExpression ?? fact.valueText)?.trim()
								const shouldShowFactValue =
									rawFactValue !== undefined &&
									rawFactValue.length > 0 &&
									!fact.factLabel.toLowerCase().includes(rawFactValue.toLowerCase())
								return (
									<div className="flex flex-wrap items-baseline gap-2.5">
										<Badge variant="subtle">{ctx.t.admin.jsonPreviewFactNode}</Badge>
										<span className="text-[13.5px] leading-relaxed text-foreground">
											{fact.factLabel}
										</span>
										{shouldShowFactValue ? (
											<span className="font-mono text-xs text-muted-foreground">
												{rawFactValue}
											</span>
										) : null}
									</div>
								)
							}
						})}
					</li>
				))}
			</ul>
		</>
	),
	forwardExecution: (pack, ctx) => (
		<>
			<h5 className="text-sm font-semibold text-foreground">
				{ctx.t.admin.jsonPreviewSectionForwardFormat(pack.forwardExecution.steps.length)}
			</h5>
			<ol className="divide-y divide-border/50">
				{pack.forwardExecution.steps.map((step, idx) => (
					<li
						key={`${String(step.stepNumber)}-${String(idx)}`}
						className="space-y-2 py-3.5 first:pt-0 last:pb-0"
					>
						<div className="flex flex-wrap items-baseline gap-2.5 text-[13.5px] leading-relaxed">
							<Badge variant="subtle" className="shrink-0">
								{ctx.t.admin.jsonPreviewStepPrefixFormat(step.stepNumber)}
							</Badge>
							<span className="min-w-0 flex-1 text-foreground">{step.description}</span>
						</div>
						{step.latexExpression.trim().length > 0 ? (
							<div className="rounded bg-muted/25 px-3.5 py-2">
								<StemMarkdownRenderer markdown={`$${step.latexExpression}$`} locale={ctx.locale} />
							</div>
						) : null}
					</li>
				))}
			</ol>
			<div className="flex flex-wrap items-baseline gap-2 rounded border border-primary-border/35 bg-primary/6 px-3.5 py-2.5 text-[13.5px]">
				<span className="font-semibold text-muted-foreground">
					{ctx.t.admin.jsonPreviewFinalAnswer}
				</span>
				<span className="font-semibold text-foreground">
					{pack.forwardExecution.finalAnswerText}
				</span>
			</div>
		</>
	),
	problemTypes: (pack, ctx) => {
		const problemTypes = pack.problemTypes
		if (problemTypes === undefined || problemTypes.length === 0) {
			return null
		}
		return (
			<>
				<h5 className="text-sm font-semibold text-foreground">
					{ctx.t.admin.jsonPreviewSectionProblemTypesFormat(problemTypes.length)}
				</h5>
				<div className="space-y-6">
					{problemTypes.map((pt, ptIdx) => {
						const commonTraps = pt.commonTraps ?? []
						const exercises = pt.practiceExercises ?? []
						return (
							<div
								key={`${pt.typeId}-${String(ptIdx)}`}
								className="space-y-4 border-t border-border/60 pt-5 first:border-t-0 first:pt-0"
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<p className="text-[14px] font-semibold leading-snug text-foreground">
										{pt.title}
									</p>
									{pt.examFrequency !== undefined && pt.examFrequency.trim().length > 0 ? (
										<Badge variant="subtle">{pt.examFrequency}</Badge>
									) : null}
								</div>

								<div className="space-y-1.5 text-[13px] leading-relaxed text-muted-foreground">
									<p className="text-xs font-semibold text-muted-foreground">
										{ctx.t.admin.jsonPreviewSignalsLabel}
									</p>
									<StemMarkdownRenderer markdown={pt.recognitionSignals} locale={ctx.locale} />
								</div>

								<div className="rounded border border-border/70 bg-muted/20 px-4 py-3 text-[13.5px] leading-relaxed">
									<StemMarkdownRenderer
										markdown={pt.problemStatementMarkdown}
										locale={ctx.locale}
									/>
								</div>

								{commonTraps.length > 0 ? (
									<div className="space-y-1.5 rounded border border-warning-border/45 bg-warning/8 px-3.5 py-2.5 text-[13px] leading-relaxed">
										<p className="text-xs font-semibold text-warning-border">
											{ctx.t.admin.jsonPreviewTrapsLabel}
										</p>
										<ul className="space-y-1.5 text-foreground">
											{commonTraps.map((trap, trapIdx) => (
												<li key={`${pt.typeId}-trap-${String(trapIdx)}`}>
													<StemMarkdownRenderer markdown={trap} locale={ctx.locale} />
												</li>
											))}
										</ul>
									</div>
								) : null}

								{pt.casioGuideMarkdown !== undefined && pt.casioGuideMarkdown.trim().length > 0 ? (
									<div className="space-y-1.5 rounded border border-border/70 bg-muted/20 px-3.5 py-2.5 text-[13px] leading-relaxed">
										<p className="text-xs font-semibold text-foreground">
											{ctx.t.admin.jsonPreviewCasioLabel}
										</p>
										<StemMarkdownRenderer markdown={pt.casioGuideMarkdown} locale={ctx.locale} />
									</div>
								) : null}

								{pt.methods.length > 0 ? (
									<div className="space-y-2.5 pt-1">
										<p className="text-xs font-semibold text-muted-foreground">
											{ctx.t.admin.jsonPreviewMethodsLabelFormat(pt.methods.length)}
										</p>
										<div className="divide-y divide-border/50">
											{pt.methods.map((method, methodIdx) => (
												<div
													key={`${method.methodId}-${String(methodIdx)}`}
													className="space-y-2.5 py-3.5 text-[13px] leading-relaxed first:pt-0 last:pb-0"
												>
													<div className="flex flex-wrap items-baseline justify-between gap-2">
														<span className="font-semibold text-foreground">{method.label}</span>
														<span className="text-xs text-muted-foreground">
															{ctx.t.admin.jsonPreviewSectionForwardFormat(
																method.forwardExecution.steps.length
															)}
														</span>
													</div>
													<p className="text-muted-foreground">{method.whenToUse}</p>
													{method.comparisonNote.trim().length > 0 ? (
														<p className="text-muted-foreground">{method.comparisonNote}</p>
													) : null}
													{method.forwardExecution.steps.length > 0 ? (
														<ol className="space-y-2.5 pt-1">
															{method.forwardExecution.steps.map((step, stepIdx) => (
																<li
																	key={`${method.methodId}-step-${String(step.stepNumber)}-${String(stepIdx)}`}
																	className="space-y-1.5 text-foreground"
																>
																	<div className="flex flex-wrap items-baseline gap-2">
																		<span className="shrink-0 font-semibold text-foreground">
																			{ctx.t.admin.jsonPreviewStepPrefixFormat(step.stepNumber)}:
																		</span>
																		<span>{step.description}</span>
																	</div>
																	{step.latexExpression.trim().length > 0 ? (
																		<div className="rounded bg-muted/25 px-3 py-1.5">
																			<StemMarkdownRenderer
																				markdown={`$${step.latexExpression}$`}
																				locale={ctx.locale}
																			/>
																		</div>
																	) : null}
																</li>
															))}
														</ol>
													) : null}
													{method.forwardExecution.finalAnswerText.trim().length > 0 ? (
														<div
															data-slot="json-preview-method-final-answer"
															className="flex flex-wrap items-baseline gap-2 rounded border border-primary-border/35 bg-primary/6 px-3 py-2 text-[13px]"
														>
															<span className="font-semibold text-muted-foreground">
																{ctx.t.admin.jsonPreviewFinalAnswer}
															</span>
															<span className="font-semibold text-foreground">
																{method.forwardExecution.finalAnswerText}
															</span>
														</div>
													) : null}
												</div>
											))}
										</div>
									</div>
								) : null}

								{exercises.length > 0 ? (
									<div className="space-y-2.5 pt-1">
										<p className="text-xs font-semibold text-muted-foreground">
											{ctx.t.admin.jsonPreviewExercisesLabelFormat(exercises.length)}
										</p>
										<div className="divide-y divide-border/50">
											{exercises.map((exercise, exIdx) => (
												<div
													key={`${exercise.exerciseId}-${String(exIdx)}`}
													className="space-y-3 py-4 first:pt-0 last:pb-0"
												>
													<div className="flex flex-wrap items-center justify-between gap-2">
														<span className="text-[13.5px] font-semibold text-foreground">
															{exercise.title}
														</span>
														<Badge variant="subtle">
															{formatDifficultyLabel(exercise.difficulty, ctx.t)}
														</Badge>
													</div>
													{renderExerciseQuestion(exercise.question, ctx)}
													{renderExerciseSolutionMethods(exercise, ctx)}
													{renderExerciseCheckpointSteps(exercise, ctx)}
													{renderExerciseWhatIfTwist(exercise, ctx)}
												</div>
											))}
										</div>
									</div>
								) : null}
							</div>
						)
					})}
				</div>
			</>
		)
	}
}

export interface ConceptPackJsonPreviewProps {
	readonly jsonInputText: string
	readonly fallbackPack: ConceptPack
	readonly precomputedResolution?: JsonPreviewResolution | undefined
}

export const ConceptPackJsonPreview = memo(function ConceptPackJsonPreview({
	jsonInputText,
	fallbackPack,
	precomputedResolution
}: ConceptPackJsonPreviewProps) {
	const { locale, t } = useI18n()
	const resolution = useMemo(
		() => precomputedResolution ?? resolveConceptPackJsonPreview(jsonInputText, fallbackPack),
		[precomputedResolution, jsonInputText, fallbackPack]
	)
	const pack = resolution.pack
	const effectiveStatus: ConceptPublicationStatus = pack.status ?? "published"
	const ctx: PreviewRenderContext = { locale, t }

	return (
		<div
			data-slot="concept-pack-json-preview"
			data-preview-state={resolution._tag === "Live" ? "live" : "stale"}
			className="flex flex-col overflow-hidden rounded border border-border bg-card"
		>
			<div className="flex items-center justify-between gap-2 border-b border-border/75 bg-muted/25 px-3.5 py-2">
				<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
					<Eye className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
					<span>{t.admin.jsonPreviewHeading}</span>
				</span>
				{resolution._tag === "Live" ? (
					<span
						data-slot="json-preview-live-badge"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
					>
						<CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
						<span>{t.admin.jsonPreviewStatusLive}</span>
					</span>
				) : (
					<span
						data-slot="json-preview-stale-notice"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400"
					>
						<AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
						<span>
							{resolution.reason === "syntax"
								? t.admin.jsonPreviewStatusStaleSyntax
								: t.admin.jsonPreviewStatusStaleSchema}
						</span>
					</span>
				)}
			</div>

			<div className="min-h-[24rem] max-h-[36rem] flex-1 space-y-7 overflow-y-auto px-6 py-6 text-sm leading-relaxed">
				<header className="space-y-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h4 className="font-serif text-lg font-bold tracking-tight text-foreground">
							{pack.title}
						</h4>
						<Badge
							variant={STATUS_BADGE_VARIANTS[effectiveStatus]}
							data-slot="json-preview-pack-status"
						>
							{formatPublicationStatusLabel(effectiveStatus, t)}
						</Badge>
					</div>
					<p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
						<span>{formatSubjectLabel(pack.subject, locale)}</span>
						<span aria-hidden="true">·</span>
						<span>{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}</span>
						<span aria-hidden="true">·</span>
						<span className="font-mono">{pack.conceptId}</span>
						<span aria-hidden="true">·</span>
						<span className="font-mono tabular-nums">v{String(pack.version)}</span>
						{pack.topicSlug.trim().length > 0 ? (
							<>
								<span aria-hidden="true">·</span>
								<span className="font-mono">{pack.topicSlug}</span>
							</>
						) : null}
						{pack.chapterSlug !== undefined && pack.chapterSlug.trim().length > 0 ? (
							<>
								<span aria-hidden="true">·</span>
								<span className="font-mono">{pack.chapterSlug}</span>
							</>
						) : null}
					</p>
				</header>

				{CONCEPT_PACK_PREVIEW_SECTION_ORDER.map((key) => {
					const rendered = CONCEPT_PACK_PREVIEW_RENDERERS[key](pack, ctx)
					if (rendered === null) {
						return null
					}
					return (
						<section
							key={key}
							data-slot={`json-preview-section-${key}`}
							className="space-y-3.5 border-t border-border/70 pt-6"
						>
							{rendered}
						</section>
					)
				})}
			</div>
		</div>
	)
})
