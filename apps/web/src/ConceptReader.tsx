import type { ConceptPack } from "@ahademy/domain"
import {
	Badge,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { BackwardStepperDrill } from "./BackwardStepperDrill"

export function ConceptReader({
	pack
}: {
	readonly pack: ConceptPack
}) {
	return (
		<article className="space-y-6">
			<header className="space-y-2">
				<div className="flex items-center gap-2">
					<Badge variant="secondary">{pack.gradeOrTrack}</Badge>
					<Badge variant="outline">{pack.subject}</Badge>
				</div>
				<h1>{pack.title}</h1>
			</header>

			<section aria-label="Ung dung thuc te">
				<Card>
					<CardHeader>
						<CardTitle>1. Hoc cai nay de lam gi?</CardTitle>
						<CardDescription>
							{pack.realWorldHook.phenomenonQuestion}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer
							markdown={pack.realWorldHook.explanationMarkdown}
						/>
					</CardContent>
				</Card>
			</section>

			<section aria-label="Vi du doi thuong">
				<Card>
					<CardHeader>
						<CardTitle>2. Hieu don gian qua hinh anh quen thuoc</CardTitle>
						<CardDescription>{pack.analogyBlock.title}</CardDescription>
					</CardHeader>
					<CardContent>
						<StemMarkdownRenderer markdown={pack.analogyBlock.bodyMarkdown} />
					</CardContent>
				</Card>
			</section>

			<BackwardStepperDrill
				resetKey={`${pack.conceptId}:${pack.version}`}
				tree={pack.backwardTree}
				forwardExecution={pack.forwardExecution}
			/>
		</article>
	)
}
