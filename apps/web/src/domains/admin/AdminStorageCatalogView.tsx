import { type MockExam, SUBJECT_VI_LABELS } from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Empty,
	Skeleton,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "@ahademy/ui"
import type { StoredExamCatalogEntry } from "../exam/atoms"

export function AdminStorageCatalogView({
	catalogEntries,
	activeExamId,
	isLoading = false,
	onGoToExamBuilder,
	onActivateExam,
	onEditExamInBuilder,
	onDeleteExam
}: {
	readonly catalogEntries: ReadonlyArray<StoredExamCatalogEntry>
	readonly activeExamId: string | null
	readonly isLoading?: boolean | undefined
	readonly onGoToExamBuilder: () => void
	readonly onActivateExam: (exam: MockExam) => void
	readonly onEditExamInBuilder: (exam: MockExam) => void
	readonly onDeleteExam: (examId: string) => void
}) {
	return (
		<section
			aria-label="Kho đề thi R2 / RustFS"
			data-slot="admin-storage-view"
			className="space-y-6"
		>
			<header className="space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">Cloudflare R2 / RustFS</Badge>
					<Badge variant="outline">PostgreSQL exams_index</Badge>
				</div>
				<h1 className="text-2xl font-bold tracking-tight">
					Kho lưu trữ đề thi & Gói hình ảnh WebP (R2 / RustFS)
				</h1>
				<p className="text-sm text-muted-foreground">
					Mỗi đề thi sau khi nhập từ tệp .docx và nén ảnh sang WebP được lưu
					dưới dạng gói JSON bất biến trên R2 / RustFS, đồng thời đối chiếu mã
					định danh duy nhất (<code className="font-mono">ExamId</code>) trong
					cơ sở dữ liệu để chống trùng lặp.
				</p>
			</header>

			{isLoading ? (
				<div
					data-slot="admin-storage-loading-skeleton"
					className="space-y-3 rounded-lg border-2 border-border bg-card p-6"
				>
					<Skeleton className="h-6 w-56" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			) : catalogEntries.length === 0 ? (
				<Empty
					data-slot="admin-storage-empty"
					title="Kho lưu trữ R2 / RustFS đang trống"
					description="Chưa có gói đề thi JSON/WebP nào được xuất bản lên hệ thống. Hãy nhập tệp .docx và nhấn Xuất bản đề thi để lưu vào kho R2."
					actions={
						<Button type="button" size="sm" onClick={onGoToExamBuilder}>
							Đi tới Nhập & Xuất bản đề thi
						</Button>
					}
				/>
			) : (
				<Card size="sm" className="border-2 border-border">
					<CardHeader>
						<CardTitle>
							Danh mục đề thi đã lưu ({catalogEntries.length} đề thi)
						</CardTitle>
						<CardDescription>
							Kiểm tra trạng thái xuất bản, đường dẫn đối tượng R2 và chuyển đổi
							nhanh đề thi đang mở trên màn hình học sinh (/exam).
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Mã định danh (ExamId)</TableHead>
									<TableHead>Tiêu đề đề thi</TableHead>
									<TableHead>Môn</TableHead>
									<TableHead>Số câu</TableHead>
									<TableHead>Đường dẫn R2 / RustFS</TableHead>
									<TableHead>Trạng thái</TableHead>
									<TableHead>Thao tác</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{catalogEntries.map((entry) => {
									const isCurrentPublic = entry.exam.examId === activeExamId
									return (
										<TableRow
											key={entry.exam.examId}
											data-slot="storage-catalog-row"
										>
											<TableCell className="font-mono text-xs font-semibold">
												{entry.exam.examId}
											</TableCell>
											<TableCell className="font-medium">
												{entry.exam.title}
											</TableCell>
											<TableCell>
												<Badge variant="secondary">
													{SUBJECT_VI_LABELS[entry.exam.subject]}
												</Badge>
											</TableCell>
											<TableCell>
												{entry.exam.questions.length} câu (v{entry.exam.version}
												)
											</TableCell>
											<TableCell className="font-mono text-xs text-muted-foreground">
												{entry.r2Key}
											</TableCell>
											<TableCell>
												{isCurrentPublic ? (
													<Badge variant="default">Đang mở công khai</Badge>
												) : (
													<Badge variant="outline">Đã lưu kho R2</Badge>
												)}
											</TableCell>
											<TableCell>
												<div className="flex flex-wrap items-center gap-1.5">
													<Button
														type="button"
														size="xs"
														variant={isCurrentPublic ? "secondary" : "default"}
														data-slot="storage-activate-exam"
														onClick={() => onActivateExam(entry.exam)}
													>
														{isCurrentPublic
															? "Mở phòng thi (/exam)"
															: "Chọn hiển thị công khai"}
													</Button>
													<Button
														type="button"
														size="xs"
														variant="outline"
														onClick={() => onEditExamInBuilder(entry.exam)}
													>
														Sửa đáp án
													</Button>
													<Button
														type="button"
														size="xs"
														variant="outline"
														data-slot="storage-delete-exam"
														onClick={() => onDeleteExam(entry.exam.examId)}
													>
														Xóa
													</Button>
												</div>
											</TableCell>
										</TableRow>
									)
								})}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}
		</section>
	)
}
