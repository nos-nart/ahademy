import {
	decodeWhiteboardScene,
	type ExamId,
	encodeWhiteboardScene,
	type QuestionId
} from "@ahademy/domain"
import { Card, CardContent } from "@ahademy/ui"
import { useI18n } from "../../../i18n"
import { StemWhiteboard } from "./StemWhiteboard"

export interface ExamWhiteboardScratchpadProps {
	readonly examId: ExamId
	readonly questionId: QuestionId
}

export function ExamWhiteboardScratchpad({
	examId,
	questionId
}: ExamWhiteboardScratchpadProps) {
	const { locale } = useI18n()
	const storageKey = `ahademy:whiteboard:exam:${examId}:${questionId}`

	return (
		<Card size="sm" data-slot="exam-whiteboard-panel">
			<CardContent className="pt-3">
				<StemWhiteboard
					resetKey={`${examId}:${questionId}`}
					initialScene={decodeWhiteboardScene(
						typeof window !== "undefined"
							? window.localStorage.getItem(storageKey)
							: null
					)}
					locale={locale}
					onSceneChange={(nextScene) => {
						if (typeof window !== "undefined") {
							window.localStorage.setItem(
								storageKey,
								encodeWhiteboardScene(nextScene)
							)
						}
					}}
				/>
			</CardContent>
		</Card>
	)
}
