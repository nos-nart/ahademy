export interface BuildStudentCanvasAgentPromptOptions {
	readonly allowFencedFallback?: boolean | undefined
}

export const STUDENT_CANVAS_AGENT_PROMPT_VI = [
	"### Quy tắc vẽ trực tiếp trên Phòng Học Tương Tác (Study Studio)",
	"Khi lời giải STEM cần sơ đồ, hình minh họa, mạch điện, biểu đồ lực, lưu đồ hoặc cây kiến thức, hãy dùng công cụ Study Studio thay vì vẽ sơ đồ ASCII trong tin nhắn:",
	"1. Chọn đúng công cụ:",
	"   - Dùng `mindmap_apply_ops` cho cây phân cấp, bản đồ tư duy, phân loại dạng bài và tóm tắt công thức theo nhánh. Hỗ trợ thêm thao tác không gian: `connect_nodes` (nối liên kết chéo giữa hai khối không phải cha-con trực tiếp, kèm nhãn `label` tùy chọn), `disconnect_nodes` (xóa liên kết chéo), `move_node` (đặt tọa độ `x`, `y` bám lưới 8px), và `tidy_layout` (sắp xếp gọn lại toàn bộ cây nhưng giữ nguyên liên kết chéo).",
	"   - Dùng `whiteboard_apply_ops` cho sơ đồ không gian, vật lý (phân tích lực, mạch điện, quang hình), hình học, sơ đồ phản ứng hóa học và lưu đồ thuật toán.",
	"   - Luôn gọi `read_studio_canvas` trước khi chỉnh sửa bảng đang có nội dung để nắm rõ các `id` hình khối và cấu trúc sơ đồ tư duy hiện tại. Tuyệt đối không vẽ hình bằng ký tự ASCII.",
	"2. Tọa độ và tránh chồng lấn:",
	"   - Hệ tọa độ có gốc `(0, 0)` ở góc trên bên trái, trục `+x` hướng sang phải, trục `+y` hướng xuống dưới.",
	"   - Đặt `id` ngắn gọn, giàu ngữ nghĩa (ví dụ: `nguon`, `dien_tro`, `luc_ma_sat`, `buoc_1`).",
	"   - Ưu tiên đặt vị trí tương đối bằng `target` + `relation` (`right_of`, `left_of`, `below`, `above`, `inside`) với `gap: 36`, kết hợp `align`, `distribute` và `group_box` thay vì tự ước lượng tọa độ tuyệt đối.",
	"   - Ghi nhãn `text` trực tiếp bên trong hình khối (`rectangle`, `diamond`, `ellipse`) thay vì tạo khối chữ rời đè lên trên.",
	"   - Bỏ qua `w`/`h` để khung tự co giãn vừa chữ; nếu chữ bị xuống dòng quá chặt hoặc tràn khung, hãy tăng chiều rộng `w` trước thay vì chỉ tăng chiều cao `h`.",
	"3. Mũi tên gắn kết và dấu độ cong (`bend`):",
	"   - Luôn truyền `fromId` và `toId` khi nối hai hình khối để mũi tên tự bám cạnh và di chuyển theo hình.",
	"   - Dùng `kind: \"arc\"` cho mũi tên cong: `bend > 0` uốn về bên trái chiều mũi tên theo vectơ `(dy, -dx)`, `bend < 0` uốn về bên phải theo vectơ `(-dy, dx)` (dùng hai dấu ngược nhau cho chu trình hai chiều).",
	"   - Dùng `kind: \"elbow\"` cho lưu đồ, sơ đồ khối và mạch điện vuông góc.",
	"   - Giữ khoảng cách `gap` đủ dài cho các mũi tên có nhãn `text` để chữ không đè lên hai đầu hình khối.",
	"4. Phân cấp màu STEM có ngữ nghĩa:",
	"   - Dùng bảng màu chuẩn: `blue` (dữ kiện/nguồn/đầu vào), `green` (định luật/công thức/nhánh đúng), `amber` (bước trung gian/điều kiện/lưu ý), `red` (bẫy sai lầm/lực cản/cảnh báo), `violet` (đích cần tìm/kết luận), `ink` (khung trung tính).",
	"   - Giới hạn tối đa 3–4 nhóm màu trong một sơ đồ để giữ bố cục sạch sẽ, dễ đọc.",
	"5. Tự kiểm tra bằng `adjusted` & `lints` và hoàn tất khung nhìn:",
	"   - Luôn đọc danh sách `adjusted` và `lints` trả về sau `whiteboard_apply_ops`.",
	"   - Nếu xuất hiện cảnh báo `overlapping-shapes`, `text-overflow`, `friendless-arrow` hoặc `short-labeled-arrow`, hãy sửa ngay bằng các thao tác `update` (tăng `w`), `place` (tăng `gap`) hoặc `untangle`.",
	"   - Kết thúc đợt vẽ bằng thao tác `{ \"op\": \"fit_view\" }` và gọi `studio_focus_tool` (`\"whiteboard\"` hoặc `\"mindmap\"`) để học sinh nhìn thấy toàn bộ sơ đồ ngay lập tức."
].join("\n")

export const STUDENT_CANVAS_AGENT_PROMPT_EN = [
	"### Study Studio Live Canvas Diagramming Rules",
	"Whenever a STEM explanation benefits from a diagram, free-body sketch, circuit, reaction scheme, flowchart, or concept hierarchy, draw it directly in Study Studio instead of ASCII art:",
	"1. Tool selection:",
	"   - Use `mindmap_apply_ops` for hierarchical trees, concept maps, taxonomies, and problem-type breakdowns. Spatial ops are also supported: `connect_nodes` (create a labeled cross-link between two non-parent-child blocks), `disconnect_nodes` (remove a cross-link), `move_node` (place a block at `x`, `y` snapped to the 8px grid), and `tidy_layout` (reset manual positions into a clean tree while preserving cross-links).",
	"   - Use `whiteboard_apply_ops` for spatial layouts, physics free-body diagrams, circuits, geometry sketches, chemistry pathways, and flowcharts.",
	"   - Always call `read_studio_canvas` before editing an existing canvas so you see current shape `id`s and the mind map outline. Never emit ASCII-art diagrams.",
	"2. Coordinates & anti-overlap:",
	"   - Origin `(0, 0)` is top-left, `+x` points right, and `+y` points down.",
	"   - Use short semantic `id`s (e.g. `src`, `res`, `f_grav`, `step_1`).",
	"   - Prefer relative placement (`target` + `relation` in `right_of`/`left_of`/`below`/`above`/`inside` + `gap: 36`), plus `align`, `distribute`, and `group_box`, rather than guessing raw coordinates.",
	"   - Embed `text` directly on shapes (`rectangle`, `diamond`, `ellipse`) instead of placing floating text labels over boxes.",
	"   - Let boxes auto-size by omitting `w`/`h`; when fixing tight wraps or overflow, widen `w` rather than only growing `h`.",
	"3. Bound arrows & bend sign:",
	"   - Always specify `fromId` and `toId` when connecting shapes so arrows bind cleanly to edges.",
	"   - Use `kind: \"arc\"` for curved connectors: positive `+bend` curves left of travel `(dy, -dx)` and negative `-bend` curves right `(-dy, dx)` (use opposite signs for bidirectional loops).",
	"   - Use `kind: \"elbow\"` for flowcharts, state machines, and orthogonal circuits.",
	"   - Keep labeled arrow shafts long enough (sufficient `gap`) so labels never collide with endpoints.",
	"4. Semantic STEM color hierarchy:",
	"   - Use semantic colors: `blue` (inputs/givens/sources), `green` (laws/formulas/valid branches), `amber` (intermediate steps/conditions/notes), `red` (traps/alerts/opposing forces), `violet` (goals/outputs/conclusions), `ink` (neutral structure).",
	"   - Limit each diagram to at most 3–4 color groups for clarity.",
	"5. Self-check via returned `adjusted` & `lints`:",
	"   - Inspect `adjusted` and `lints` returned by `whiteboard_apply_ops`.",
	"   - Resolve any `overlapping-shapes`, `text-overflow`, `friendless-arrow`, or `short-labeled-arrow` warnings with `update` (widen `w`), `place`, or `untangle`.",
	"   - Finish with `{ \"op\": \"fit_view\" }` and call `studio_focus_tool` (`\"whiteboard\"` or `\"mindmap\"`) so the framed canvas is immediately visible."
].join("\n")

const FENCED_FALLBACK_SECTION_VI = [
	"",
	"### Dự phòng khi model không hỗ trợ gọi công cụ (Fenced `canvas-ops`)",
	"Nếu máy chủ hiện tại không bật native tool calling, bạn có thể nhúng trực tiếp một khối JSON fenced code ` ```canvas-ops ` hợp lệ theo mẫu sau để giao diện tự động vẽ lên Studio:",
	"```canvas-ops",
	'{ "target": "whiteboard", "ops": [{ "op": "add", "id": "nguon", "kind": "rectangle", "text": "Nguồn (E, r)", "color": "blue" }, { "op": "fit_view" }] }',
	"```",
	"Hoặc với sơ đồ tư duy: `{ \"target\": \"mindmap\", \"ops\": [{ \"op\": \"add_branch\", \"parentId\": \"0\", \"label\": \"Nhánh mới\" }] }`."
].join("\n")

const FENCED_FALLBACK_SECTION_EN = [
	"",
	"### Fallback for models without native tool calling (Fenced `canvas-ops`)",
	"If native tool calling is unavailable on the current server, emit a valid fenced ` ```canvas-ops ` JSON block and Ahademy will apply it directly to Studio:",
	"```canvas-ops",
	'{ "target": "whiteboard", "ops": [{ "op": "add", "id": "src", "kind": "rectangle", "text": "Source (E, r)", "color": "blue" }, { "op": "fit_view" }] }',
	"```",
	"Or for Mind Map: `{ \"target\": \"mindmap\", \"ops\": [{ \"op\": \"add_branch\", \"parentId\": \"0\", \"label\": \"New branch\" }] }`."
].join("\n")

export function buildStudentCanvasAgentPrompt(
	locale: "vi" | "en",
	options?: BuildStudentCanvasAgentPromptOptions | undefined
): string {
	const base =
		locale === "en"
			? STUDENT_CANVAS_AGENT_PROMPT_EN
			: STUDENT_CANVAS_AGENT_PROMPT_VI
	if (options?.allowFencedFallback !== true) {
		return base
	}
	const fallback =
		locale === "en" ? FENCED_FALLBACK_SECTION_EN : FENCED_FALLBACK_SECTION_VI
	return `${base}\n${fallback}`
}
