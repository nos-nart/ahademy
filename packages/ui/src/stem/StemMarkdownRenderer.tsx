import {
	decodeStemBlockFence,
	type StemBlockSpec
} from "@ahademy/domain"
import { Effect } from "effect"
import { memo, type ReactNode, useState } from "react"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import {
	type Math3DProjectionResult,
	projectMath3DToSvg
} from "./math-3d-projector"
import {
	defaultStemRenderCache,
	type StemRenderCache
} from "./stem-lru-cache"

const FENCE_SPLIT_REGEX =
	/```(math-2d|math-3d|chem-2d|bio-diagram|cs-graph)\s*\n([\s\S]*?)```/g

const MATH_TOKEN_REGEX = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g

function renderProseWithMath(text: string, prefix: string): Array<ReactNode> {
	const elements: Array<ReactNode> = []
	let lastIndex = 0
	let count = 0

	for (const match of text.matchAll(MATH_TOKEN_REGEX)) {
		const matchIndex = match.index ?? 0
		if (matchIndex > lastIndex) {
			elements.push(text.slice(lastIndex, matchIndex))
		}
		const token = match[0]
		if (token.startsWith("$$") && token.endsWith("$$")) {
			const formula = token.slice(2, -2).trim()
			elements.push(
				<div
					key={`${prefix}-disp-${count++}`}
					className="my-2 font-serif italic text-slate-900"
					data-math-display={formula}
				>
					{formula}
				</div>
			)
		} else if (token.startsWith("$") && token.endsWith("$")) {
			const formula = token.slice(1, -1).trim()
			elements.push(
				<span
					key={`${prefix}-inl-${count++}`}
					className="font-serif italic text-slate-900"
					data-math-inline={formula}
				>
					{formula}
				</span>
			)
		}
		lastIndex = matchIndex + token.length
	}

	if (lastIndex < text.length) {
		elements.push(text.slice(lastIndex))
	}

	return elements
}

export const MemoizedStemFenceBlock = memo(
	function StemFenceBlock({
		language,
		code,
		cache
	}: {
		readonly language: string
		readonly code: string
		readonly cache: StemRenderCache
	}) {
		const [interactive3D, setInteractive3D] = useState(false)
		const cacheKey = `${language}:${code}`

		const decodedOrError = cache.getOrCompute(cacheKey, () =>
			Effect.runSync(
				decodeStemBlockFence(language, code).pipe(
					Effect.match({
						onFailure: (error) => ({ _tag: "Left" as const, left: error }),
						onSuccess: (right) => ({ _tag: "Right" as const, right })
					})
				)
			)
		)

		if (decodedOrError._tag === "Left") {
			return (
				<div
					role="alert"
					data-stem-block="invalid"
					className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
				>
					Loi cu phap khoi hinh {language}: {String(decodedOrError.left.reason)}
				</div>
			)
		}

		const spec: StemBlockSpec = decodedOrError.right

		if (spec._tag === "math-3d") {
			const projection: Math3DProjectionResult = cache.getOrCompute(
				`proj-3d:${code}`,
				() => projectMath3DToSvg(spec)
			)

			return (
				<figure
					data-stem-block="math-3d"
					data-mode={interactive3D ? "interactive-3d" : "axonometric-svg"}
					className="my-3 rounded-xl border bg-card p-3"
				>
					<div className="mb-2 flex items-center justify-between">
						<Badge variant="outline">Hinh khong gian 3D ({spec.preset})</Badge>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							onClick={() => setInteractive3D((prev) => !prev)}
						>
							{interactive3D ? "Hinh bieu dien 2D" : "Xoay 3D"}
						</Button>
					</div>
					<svg
						viewBox={projection.viewBox}
						className="h-56 w-full"
						aria-label={`Hinh khong gian ${spec.preset}`}
					>
						{projection.edges2D.map((edge) => (
							<line
								key={edge.id}
								x1={edge.x1}
								y1={edge.y1}
								x2={edge.x2}
								y2={edge.y2}
								stroke="currentColor"
								strokeWidth={1.75}
								strokeDasharray={edge.strokeDasharray}
							/>
						))}
						{projection.vertices2D.map((vertex) => (
							<g key={vertex.id}>
								<circle cx={vertex.x} cy={vertex.y} r={3} fill="currentColor" />
								<text
									x={vertex.x + 6}
									y={vertex.y - 6}
									fontSize={12}
									fill="currentColor"
								>
									{vertex.labelLatex}
								</text>
							</g>
						))}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "math-2d") {
			return (
				<figure
					data-stem-block="math-2d"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Do thi va vec-to 2D</Badge>
					<svg viewBox="0 0 280 180" className="mt-2 h-44 w-full">
						<line x1={20} y1={90} x2={260} y2={90} stroke="currentColor" />
						<line x1={140} y1={15} x2={140} y2={165} stroke="currentColor" />
						{spec.functions.map((fn) => (
							<text key={fn.id} x={150} y={35} fontSize={12} fill="currentColor">
								{fn.expression}
							</text>
						))}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "chem-2d") {
			return (
				<figure
					data-stem-block="chem-2d"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Cau truc phan tu Hoa hoc</Badge>
					<p className="mt-2 font-mono text-xs">{spec.smiles}</p>
					{spec.caption ? (
						<figcaption className="mt-1 text-xs text-muted-foreground">
							{spec.caption}
						</figcaption>
					) : null}
				</figure>
			)
		}

		if (spec._tag === "bio-diagram") {
			return (
				<figure
					data-stem-block="bio-diagram"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Sinh hoc ({spec.diagramKind})</Badge>
					<svg viewBox="0 0 320 120" className="mt-2 h-28 w-full">
						{spec.nodes.map((node, index) => {
							const cx = 50 + index * 70
							const cy = 30 + (node.generation - 1) * 45
							const fill =
								node.phenotype === "affected" ? "currentColor" : "none"
							return (
								<g key={node.id}>
									{node.sex === "male" ? (
										<rect
											x={cx - 12}
											y={cy - 12}
											width={24}
											height={24}
											stroke="currentColor"
											fill={fill}
										/>
									) : (
										<circle
											cx={cx}
											cy={cy}
											r={12}
											stroke="currentColor"
											fill={fill}
										/>
									)}
									<text x={cx - 10} y={cy + 26} fontSize={11} fill="currentColor">
										{node.label}
									</text>
								</g>
							)
						})}
					</svg>
				</figure>
			)
		}

		return (
			<figure
				data-stem-block="cs-graph"
				className="my-3 rounded-xl border bg-card p-3"
			>
				<Badge variant="outline">Tin hoc (Do thi va Cay)</Badge>
				<svg viewBox="0 0 320 160" className="mt-2 h-36 w-full">
					{spec.nodes.map((node) => (
						<g key={node.id}>
							<circle
								cx={node.x}
								cy={node.y}
								r={14}
								stroke="currentColor"
								fill="none"
							/>
							<text
								x={node.x - 5}
								y={node.y + 4}
								fontSize={11}
								fill="currentColor"
							>
								{node.label}
							</text>
						</g>
					))}
				</svg>
			</figure>
		)
	},
	(prev, next) =>
		prev.language === next.language &&
		prev.code === next.code &&
		prev.cache === next.cache
)

export const StemMarkdownRenderer = memo(function StemMarkdownRenderer({
	markdown,
	cache = defaultStemRenderCache
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
}) {
	const segments: Array<
		| { readonly kind: "prose"; readonly text: string }
		| { readonly kind: "fence"; readonly language: string; readonly code: string }
	> = []

	let lastIndex = 0
	for (const match of markdown.matchAll(FENCE_SPLIT_REGEX)) {
		const matchIndex = match.index ?? 0
		if (matchIndex > lastIndex) {
			segments.push({
				kind: "prose",
				text: markdown.slice(lastIndex, matchIndex).trim()
			})
		}
		const language = match[1]
		const code = match[2]
		if (language !== undefined && code !== undefined) {
			segments.push({
				kind: "fence",
				language,
				code: code.trim()
			})
		}
		lastIndex = matchIndex + match[0].length
	}
	if (lastIndex < markdown.length) {
		const trailing = markdown.slice(lastIndex).trim()
		if (trailing.length > 0) {
			segments.push({ kind: "prose", text: trailing })
		}
	}

	return (
		<div className="space-y-2" data-slot="stem-markdown">
			{segments.map((segment, idx) =>
				segment.kind === "prose" ? (
					<div key={`prose-${idx}`} className="leading-relaxed">
						{renderProseWithMath(segment.text, `prose-${idx}`)}
					</div>
				) : (
					<MemoizedStemFenceBlock
						key={`fence-${idx}-${segment.language}`}
						language={segment.language}
						code={segment.code}
						cache={cache}
					/>
				)
			)}
		</div>
	)
})
