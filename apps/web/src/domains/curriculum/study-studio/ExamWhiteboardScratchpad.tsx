import {
	decodeWhiteboardScene,
	type ExamId,
	encodeWhiteboardScene,
	type QuestionId
} from "@ahademy/domain"
import { Card, CardContent } from "@ahademy/ui"
import { useAtomValue } from "@effect/atom-react"
import { useI18n } from "../../../i18n"
import { useAhademyAtomRegistry } from "../../../shared/atom-registry"
import { studioSessionGenerationAtom } from "./studio-machines"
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
	const registry = useAhademyAtomRegistry()
	const studioSessionGeneration = useAtomValue(studioSessionGenerationAtom)
	const storageKey = `ahademy:whiteboard:exam:${examId}:${questionId}`

	return (
		<Card size="sm" data-slot="exam-whiteboard-panel">
			<CardContent className="pt-3">
				<StemWhiteboard
					resetKey={`${examId}:${questionId}:${studioSessionGeneration}`}
					initialScene={decodeWhiteboardScene(
						storageServiceImplementation.getItem(storageKey)
					)}
					locale={locale}
					onSceneChange={(nextScene) => {
						if (
							registry.get(studioSessionGenerationAtom) !==
							studioSessionGeneration
						) {
							return
						}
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
