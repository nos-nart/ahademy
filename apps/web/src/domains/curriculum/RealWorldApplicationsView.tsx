import {
	type ConceptPack,
	type Subject,
	SUBJECT_METHODOLOGY_LABELS,
	SUBJECT_METHODOLOGY_LABELS_EN,
	SUBJECT_VI_LABELS
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useState } from "react"
import type { AhademyLocale } from "../../i18n"

const APPLICATION_FILTER_SUBJECTS: ReadonlyArray<Subject> = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"informatics"
]

export function RealWorldApplicationsView({
	packs,
	locale,
	onOpenConceptLesson
}: {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly locale: AhademyLocale
	readonly onOpenConceptLesson: (conceptIndex: number) => void
}) {
	const [selectedSubject, setSelectedSubject] = useState<Subject | "all">("all")

	const filteredPacks = packs
		.map((pack, index) => ({ pack, index }))
		.filter(
			(item) =>
				selectedSubject === "all" || item.pack.subject === selectedSubject
		)

	return (
		<section
			aria-label={
				locale === "en"
					? "Real-World STEM Applications"
					: "Ứng dụng thực tế & Ẩn dụ STEM"
			}
			data-slot="real-world-applications-screen"
			className="w-full space-y-6"
		>
			<header className="space-y-3">
				<div className="space-y-1">
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						{locale === "en"
							? "Real-World STEM Applications & Everyday Analogies"
							: "Ứng dụng Thực tế & Hình ảnh Ẩn dụ Đời thường"}
					</h1>
					<p className="text-sm text-muted-foreground">
						{locale === "en"
							? "Explore how formulas and algorithms from Math, Physics, Chemistry, Biology, and Informatics solve real engineering, medical, and daily problems."
							: "Khám phá cách các định luật Toán học, Vật lí, Hóa học, Sinh học và Tin học vận hành trong kỹ thuật, y sinh và đời sống trước khi bước vào rèn tư duy giải bài tập."}
					</p>
				</div>

				<div
					data-slot="applications-subject-filter"
					className="flex flex-wrap gap-2"
				>
					<Button
						type="button"
						size="xs"
						variant={selectedSubject === "all" ? "default" : "secondary"}
						onClick={() => setSelectedSubject("all")}
					>
						{locale === "en" ? "All Subjects" : "Tất cả môn học"}
					</Button>
					{APPLICATION_FILTER_SUBJECTS.map((subj) => (
						<Button
							key={subj}
							type="button"
							size="xs"
							variant={selectedSubject === subj ? "default" : "secondary"}
							onClick={() => setSelectedSubject(subj)}
						>
							{locale === "en" ? subj : SUBJECT_VI_LABELS[subj]}
						</Button>
					))}
				</div>
			</header>

			<div className="grid gap-5 md:grid-cols-2">
				{filteredPacks.map(({ pack, index }) => (
					<Card
						key={pack.conceptId}
						data-slot="real-world-application-card"
						className="border-2 border-border"
					>
						<CardHeader className="space-y-2">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="secondary">
									{locale === "en"
										? pack.subject
										: SUBJECT_VI_LABELS[pack.subject]}
								</Badge>
								<Badge variant="outline">{pack.gradeOrTrack}</Badge>
							</div>
							<CardTitle>{pack.title}</CardTitle>
							<CardDescription>
								{locale === "en"
									? SUBJECT_METHODOLOGY_LABELS_EN[pack.subject]
									: SUBJECT_METHODOLOGY_LABELS[pack.subject]}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-1.5 rounded border border-border bg-muted/20 p-3">
								<p className="text-xs font-bold uppercase tracking-wide text-primary">
									{locale === "en"
										? "1. Real-World Engineering & Life Hook"
										: "1. Ứng dụng thực tế trong đời sống & kỹ thuật"}
								</p>
								<p className="text-sm font-semibold text-foreground">
									{pack.realWorldHook.phenomenonQuestion}
								</p>
								<div className="text-xs text-muted-foreground">
									<StemMarkdownRenderer
										markdown={pack.realWorldHook.explanationMarkdown}
									/>
								</div>
							</div>

							<div className="space-y-1.5 rounded border border-border bg-muted/15 p-3">
								<p className="text-xs font-bold uppercase tracking-wide text-foreground">
									{locale === "en"
										? "2. Everyday Analogy"
										: "2. Hiểu đơn giản qua hình ảnh quen thuộc"}
								</p>
								<p className="text-sm font-semibold text-foreground">
									{pack.analogyBlock.title}
								</p>
								<div className="text-xs text-muted-foreground">
									<StemMarkdownRenderer
										markdown={pack.analogyBlock.bodyMarkdown}
									/>
								</div>
							</div>

							<div className="flex justify-end pt-1">
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="application-to-lesson-btn"
									onClick={() => onOpenConceptLesson(index)}
								>
									{locale === "en"
										? "Practice Problem-Solving Lesson →"
										: "Rèn tư duy giải bài tập chủ đề này →"}
								</Button>
							</div>
						</CardContent>
					</Card>
				))}
			</div>
		</section>
	)
}
