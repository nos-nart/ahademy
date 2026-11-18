import {
	decodeWhiteboardScene,
	type ExamId,
	encodeWhiteboardScene,
	type QuestionId
} from "@ahademy/domain"
import { Card, CardContent } from "@ahademy/ui"
import { useI18n } from "../../../i18n"
import { StemWhiteboard } from "./StemWhiteboard"
import { storageServiceImplementation } from "../../../shared/storage-service-live"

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
						storageServiceImplementation.getItem(storageKey)
					)}
					locale={locale}
					onSceneChange={(nextScene) => {
						storageServiceImplementation.setItem(
							storageKey,
							encodeWhiteboardScene(nextScene)
						)
					}}
				/>
			</CardContent>
		</Card>
	)
}
