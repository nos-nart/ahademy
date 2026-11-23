import {
	type FlashcardCategory,
	type FlashcardDeck,
	FlashcardDeckEvents,
	FlashcardDeckMachine,
	type StudyFlashcard,
	type StudyStudioSurface
} from "@ahademy/domain"
import { useAtomSet } from "@effect/atom-react"
import {
	createMachineContext,
	useMachineResult
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { AsyncResult } from "effect/reactivity"
import {
	ArrowLeft,
	ArrowRight,
	CheckCircle2,
	RotateCcw,
	Shuffle,
	XCircle
} from "lucide-react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { ButtonGroup } from "../components/button-group"
import { UiProgress } from "../components/ui-progress"
import { UiSwipeDeckCard } from "../components/ui-swipe-card"
import { cn } from "../lib/utils"
import { StemMarkdownRenderer } from "../stem/StemMarkdownRenderer"

export interface FlashcardDeckViewerProps {
	readonly resetKey: string
	readonly deck: FlashcardDeck
	readonly locale?: "vi" | "en" | undefined
	readonly surface?: StudyStudioSurface | undefined
	readonly onReviewCard?:
		| ((payload: {
				readonly card: StudyFlashcard
				readonly knewIt: boolean
		  }) => void)
		| undefined
}

const FlashcardMachineContext = createMachineContext(
	({ input }: { readonly input: FlashcardDeck }) =>
		AtomMachine.make(FlashcardDeckMachine, input)
)

const COPY = {
	vi: {
		progress: (current: number, total: number) => `Thẻ ${current} / ${total}`,
		shuffle: "Trộn thẻ",
		restart: "Học lại từ đầu",
		flip: "Nhấn hoặc phím Space để lật xem mặt sau",
		flipBack: "Nhấn hoặc phím Space để lật về mặt trước",
		previous: "Thẻ trước",
		next: "Thẻ tiếp theo",
		missed: "Chưa thuộc",
		knew: "Đã thuộc",
		finishedTitle: (known: number, total: number) =>
			`Hoàn thành bộ thẻ: Thuộc ${known} / ${total} thẻ`,
		practiceMissed: (count: number) => `Ôn lại ${count} thẻ chưa thuộc`,
		hintPrefix: "Gợi ý:",
		frontLabel: "MẶT TRƯỚC (CÂU HỎI / DẤU HIỆU)",
		backLabel: "MẶT SAU (ĐÁP ÁN / BẢN CHẤT)",
		categories: {
			concept: "Trực giác & Khái niệm",
			formula: "Công thức cốt lõi",
			method: "Nhận diện Phương pháp",
			trap: "Cảnh báo Bẫy sai lầm"
		} satisfies Readonly<Record<FlashcardCategory, string>>
	},
	en: {
		progress: (current: number, total: number) => `Card ${current} / ${total}`,
		shuffle: "Shuffle",
		restart: "Restart",
		flip: "Click or press Space to flip to answer",
		flipBack: "Click or press Space to flip to prompt",
		previous: "Previous card",
		next: "Next card",
		missed: "Still learning",
		knew: "Knew it",
		finishedTitle: (known: number, total: number) =>
			`Deck complete: Knew ${known} / ${total} cards`,
		practiceMissed: (count: number) => `Practice ${count} missed cards`,
		hintPrefix: "Hint:",
		frontLabel: "FRONT (PROMPT / SIGNAL)",
		backLabel: "BACK (ANSWER / MECHANISM)",
		categories: {
			concept: "Core Intuition",
			formula: "Core Formula",
			method: "Method Recognition",
			trap: "Common Trap"
		} satisfies Readonly<Record<FlashcardCategory, string>>
	}
} as const

type FlashcardCopy = (typeof COPY)[keyof typeof COPY]

const makeRange = (n: number): ReadonlyArray<number> =>
	globalThis.Array.from({ length: n }, (_, idx) => idx)

function FlashcardFlipSurface({
	card,
	flipped,
	copy,
	surface,
	onToggleFlip
}: {
	readonly card: StudyFlashcard
	readonly flipped: boolean
	readonly copy: FlashcardCopy
	readonly surface: StudyStudioSurface
	readonly onToggleFlip: () => void
}) {
	const isCanvas = surface === "canvas"

	return (
		<button
			type="button"
			data-slot="flashcard-flip-surface"
			onClick={onToggleFlip}
			aria-label={flipped ? copy.flipBack : copy.flip}
			className="group w-full cursor-pointer text-left outline-none [perspective:1600px]"
		>
			<div
				className={cn(
					"relative grid w-full transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.1,1)] [transform-style:preserve-3d] motion-reduce:transition-none",
					isCanvas ? "min-h-[19rem] sm:min-h-[21rem]" : "min-h-[15rem]",
					flipped && "[transform:rotateY(180deg)]"
				)}
			>
				<div
					data-slot="flashcard-front"
					className={cn(
						"col-start-1 row-start-1 flex flex-col justify-between [backface-visibility:hidden] group-focus-visible:ring-2 group-focus-visible:ring-ring",
						isCanvas
							? "rounded border-2 border-border bg-background p-7 elevate elevate-muted sm:p-8"
							: "rounded border-2 border-border bg-card p-6 elevate elevate-muted",
						flipped && "pointer-events-none opacity-0"
					)}
				>
					<span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
						{copy.frontLabel}
					</span>
					<div className="my-auto py-4 text-base font-semibold text-foreground sm:text-lg">
						<StemMarkdownRenderer markdown={card.frontMarkdown} />
					</div>
					{card.hintText !== undefined ? (
						<p className="text-xs text-muted-foreground">
							<span className="font-semibold">{copy.hintPrefix}</span>{" "}
							{card.hintText}
						</p>
					) : null}
					<span className="mt-2 text-xs text-muted-foreground">
						{copy.flip}
					</span>
				</div>

				<div
					data-slot="flashcard-back"
					className={cn(
						"col-start-1 row-start-1 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] group-focus-visible:ring-2 group-focus-visible:ring-ring",
						isCanvas
							? "rounded border-2 border-primary-border bg-background p-7 elevate elevate-primary sm:p-8"
							: "rounded border-2 border-primary-border bg-primary/5 p-6 elevate elevate-primary",
						!flipped && "pointer-events-none opacity-0"
					)}
				>
					<span className="text-[11px] font-bold tracking-wider text-primary-border uppercase">
						{copy.backLabel}
					</span>
					<div className="my-auto py-4 text-sm leading-relaxed text-foreground sm:text-base">
						<StemMarkdownRenderer markdown={card.backMarkdown} />
					</div>
					<span className="mt-2 text-xs text-muted-foreground">
						{copy.flipBack}
					</span>
				</div>
			</div>
		</button>
	)
}

function FlashcardDeckViewerBody({
	deck,
	locale,
	surface,
	onReviewCard
}: {
	readonly deck: FlashcardDeck
	readonly locale: "vi" | "en"
	readonly surface: StudyStudioSurface
	readonly onReviewCard?:
		| ((payload: {
				readonly card: StudyFlashcard
				readonly knewIt: boolean
		  }) => void)
		| undefined
}) {
	const copy = COPY[locale]
	const isCanvas = surface === "canvas"
	const machine = FlashcardMachineContext.useMachine()
	const send = useAtomSet(machine.send)
	const machineResult = useMachineResult(machine.result)
	const rootSnapshot = AsyncResult.isSuccess(machineResult)
		? machineResult.value.value
		: undefined

	const order = rootSnapshot?.order ?? makeRange(deck.cards.length)
	const position = rootSnapshot?.position ?? 0
	const flipped = rootSnapshot?.flipped ?? false
	const knownIndices = rootSnapshot?.knownIndices ?? []
	const missedIndices = rootSnapshot?.missedIndices ?? []

	const finished = position >= order.length || order.length === 0
	const currentIndex = order[position] ?? 0
	const card = deck.cards[currentIndex]

	if (finished || card === undefined) {
		return (
			<div
				data-slot="flashcard-deck-viewer"
				data-state="finished"
				data-surface={surface}
				className={
					isCanvas
						? "mx-auto flex w-full max-w-lg flex-col items-center gap-5 rounded border-2 border-border bg-background p-8 text-center elevate elevate-muted"
						: "mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded border-2 border-border bg-card p-8 text-center"
				}
			>
				<p
					data-slot="flashcard-finished-summary"
					className="text-lg font-bold text-foreground"
				>
					{copy.finishedTitle(knownIndices.length, order.length)}
				</p>
				<div className="flex flex-wrap justify-center gap-2">
					{missedIndices.length > 0 ? (
						<Button
							type="button"
							variant="default"
							size="sm"
							data-slot="flashcard-practice-missed"
							onClick={() => send(FlashcardDeckEvents.PracticeMissed())}
						>
							{copy.practiceMissed(missedIndices.length)}
						</Button>
					) : null}
					<Button
						type="button"
						variant="secondary"
						size="sm"
						data-slot="flashcard-restart-button"
						onClick={() => send(FlashcardDeckEvents.RestartAll())}
					>
						<RotateCcw className="mr-1.5 size-4" />
						{copy.restart}
					</Button>
				</div>
			</div>
		)
	}

	return (
		<div
			data-slot="flashcard-deck-viewer"
			data-state={flipped ? "flipped" : "front"}
			data-surface={surface}
			onKeyDown={(event) => {
				if (event.key === "ArrowRight") {
					event.preventDefault()
					send(FlashcardDeckEvents.GoToPosition({ position: position + 1 }))
				} else if (event.key === "ArrowLeft") {
					event.preventDefault()
					send(FlashcardDeckEvents.GoToPosition({ position: position - 1 }))
				}
			}}
			className={
				isCanvas
					? "mx-auto flex w-full max-w-2xl flex-col items-center gap-5"
					: "mx-auto flex w-full max-w-2xl flex-col items-center gap-4"
			}
		>
			<div
				className={cn(
					"flex w-full flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground",
					isCanvas &&
						"rounded border-2 border-border bg-background px-3.5 py-2 elevate"
				)}
			>
				<div className="flex items-center gap-2">
					<span className="tabular-nums font-semibold text-foreground">
						{copy.progress(position + 1, order.length)}
					</span>
					<Badge variant="outline">{copy.categories[card.category]}</Badge>
				</div>
				{isCanvas ? (
					<ButtonGroup>
						<Button
							type="button"
							variant="secondary"
							size="xs"
							className="h-7"
							data-slot="flashcard-shuffle-button"
							onClick={() => send(FlashcardDeckEvents.ShuffleDeck())}
						>
							<Shuffle className="mr-1 size-3.5" />
							{copy.shuffle}
						</Button>
						<Button
							type="button"
							variant="secondary"
							size="xs"
							className="h-7"
							data-slot="flashcard-restart-button"
							onClick={() => send(FlashcardDeckEvents.RestartAll())}
						>
							<RotateCcw className="mr-1 size-3.5" />
							{copy.restart}
						</Button>
					</ButtonGroup>
				) : (
					<div className="flex items-center gap-1.5">
						<Button
							type="button"
							variant="ghost"
							size="xs"
							data-slot="flashcard-shuffle-button"
							onClick={() => send(FlashcardDeckEvents.ShuffleDeck())}
						>
							<Shuffle className="mr-1 size-3.5" />
							{copy.shuffle}
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							data-slot="flashcard-restart-button"
							onClick={() => send(FlashcardDeckEvents.RestartAll())}
						>
							<RotateCcw className="mr-1 size-3.5" />
							{copy.restart}
						</Button>
					</div>
				)}
			</div>

			<UiProgress
				value={Math.round(((position + 1) / Math.max(1, order.length)) * 100)}
				aria-label={copy.progress(position + 1, order.length)}
				trackClassName="h-1.5 border-0"
			/>

			<UiSwipeDeckCard
				onFlip={() => send(FlashcardDeckEvents.ToggleFlip())}
				onSwipeLeft={() => {
					onReviewCard?.({ card, knewIt: false })
					send(FlashcardDeckEvents.MarkCard({ knewIt: false }))
				}}
				onSwipeRight={() => {
					onReviewCard?.({ card, knewIt: true })
					send(FlashcardDeckEvents.MarkCard({ knewIt: true }))
				}}
				onPrev={() => {
					if (position > 0) {
						send(FlashcardDeckEvents.GoToPosition({ position: position - 1 }))
					}
				}}
				onNext={() =>
					send(FlashcardDeckEvents.GoToPosition({ position: position + 1 }))
				}
			>
				<FlashcardFlipSurface
					card={card}
					flipped={flipped}
					copy={copy}
					surface={surface}
					onToggleFlip={() => send(FlashcardDeckEvents.ToggleFlip())}
				/>
			</UiSwipeDeckCard>

			{isCanvas ? (
				<div
					data-slot="flashcard-canvas-controls"
					className="flex w-full justify-center"
				>
					<ButtonGroup className="hidden sm:inline-flex">
						<Button
							type="button"
							variant="secondary"
							size="md"
							data-slot="flashcard-prev-button"
							disabled={position === 0}
							onClick={() =>
								send(
									FlashcardDeckEvents.GoToPosition({ position: position - 1 })
								)
							}
						>
							<ArrowLeft className="mr-1 size-4" />
							{copy.previous}
						</Button>
						<Button
							type="button"
							variant="secondary"
							size="md"
							data-slot="flashcard-missed-button"
							onClick={() => {
								onReviewCard?.({ card, knewIt: false })
								send(FlashcardDeckEvents.MarkCard({ knewIt: false }))
							}}
						>
							<XCircle className="mr-1.5 size-4 text-destructive" />
							{copy.missed}
						</Button>
						<Button
							type="button"
							variant="default"
							size="md"
							data-slot="flashcard-knew-button"
							onClick={() => {
								onReviewCard?.({ card, knewIt: true })
								send(FlashcardDeckEvents.MarkCard({ knewIt: true }))
							}}
						>
							<CheckCircle2 className="mr-1.5 size-4" />
							{copy.knew}
						</Button>
						<Button
							type="button"
							variant="secondary"
							size="md"
							data-slot="flashcard-next-button"
							onClick={() =>
								send(
									FlashcardDeckEvents.GoToPosition({ position: position + 1 })
								)
							}
						>
							{copy.next}
							<ArrowRight className="ml-1 size-4" />
						</Button>
					</ButtonGroup>
					<div className="grid w-full grid-cols-2 gap-2 sm:hidden">
						<Button
							type="button"
							variant="secondary"
							size="md"
							data-slot="flashcard-missed-button-mobile"
							onClick={() => {
								onReviewCard?.({ card, knewIt: false })
								send(FlashcardDeckEvents.MarkCard({ knewIt: false }))
							}}
						>
							<XCircle className="mr-1.5 size-4 text-destructive" />
							{copy.missed}
						</Button>
						<Button
							type="button"
							variant="default"
							size="md"
							data-slot="flashcard-knew-button-mobile"
							onClick={() => {
								onReviewCard?.({ card, knewIt: true })
								send(FlashcardDeckEvents.MarkCard({ knewIt: true }))
							}}
						>
							<CheckCircle2 className="mr-1.5 size-4" />
							{copy.knew}
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={position === 0}
							onClick={() =>
								send(
									FlashcardDeckEvents.GoToPosition({ position: position - 1 })
								)
							}
						>
							<ArrowLeft className="mr-1 size-4" />
							{copy.previous}
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() =>
								send(
									FlashcardDeckEvents.GoToPosition({ position: position + 1 })
								)
							}
						>
							{copy.next}
							<ArrowRight className="ml-1 size-4" />
						</Button>
					</div>
				</div>
			) : (
				<div className="flex w-full flex-wrap items-center justify-between gap-2">
					<Button
						type="button"
						variant="outline"
						size="md"
						data-slot="flashcard-prev-button"
						disabled={position === 0}
						onClick={() =>
							send(FlashcardDeckEvents.GoToPosition({ position: position - 1 }))
						}
					>
						<ArrowLeft className="mr-1 size-4" />
						{copy.previous}
					</Button>

					<div className="flex items-center gap-2">
						<Button
							type="button"
							variant="outline"
							size="md"
							data-slot="flashcard-missed-button"
							onClick={() => {
								onReviewCard?.({ card, knewIt: false })
								send(FlashcardDeckEvents.MarkCard({ knewIt: false }))
							}}
						>
							<XCircle className="mr-1.5 size-4 text-destructive" />
							{copy.missed}
						</Button>
						<Button
							type="button"
							variant="default"
							size="md"
							data-slot="flashcard-knew-button"
							onClick={() => {
								onReviewCard?.({ card, knewIt: true })
								send(FlashcardDeckEvents.MarkCard({ knewIt: true }))
							}}
						>
							<CheckCircle2 className="mr-1.5 size-4" />
							{copy.knew}
						</Button>
					</div>

					<Button
						type="button"
						variant="outline"
						size="md"
						data-slot="flashcard-next-button"
						onClick={() =>
							send(FlashcardDeckEvents.GoToPosition({ position: position + 1 }))
						}
					>
						{copy.next}
						<ArrowRight className="ml-1 size-4" />
					</Button>
				</div>
			)}
		</div>
	)
}

export function FlashcardDeckViewer({
	resetKey,
	deck,
	locale = "vi",
	surface = "embedded",
	onReviewCard
}: FlashcardDeckViewerProps) {
	return (
		<FlashcardMachineContext.Provider key={resetKey} input={deck}>
			<FlashcardDeckViewerBody
				deck={deck}
				locale={locale}
				surface={surface}
				onReviewCard={onReviewCard}
			/>
		</FlashcardMachineContext.Provider>
	)
}
