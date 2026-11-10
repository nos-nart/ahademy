import type {
	AnatomyAssembly,
	AnatomyMove,
	AnatomyPart,
	AnatomyPartRole,
	AnatomyPoint
} from "@ahademy/domain"

export const ANATOMY_COPY = {
	vi: {
		figureLabel: "MÔ HÌNH GIẢI PHẪU CƠ CHẾ 2.5D",
		explode: "Tách lớp (Explode)",
		assemble: "Lắp ghép (Assemble)",
		howItWorks: "Nguyên lý hoạt động",
		partsTab: "Cấu tạo chi tiết",
		stepProgress: (current: number, total: number) =>
			`Bước ${current} / ${total}`,
		play: "Tự động chạy",
		pause: "Tạm dừng",
		reset: "Đặt lại",
		roles: {
			base: "Đế chuẩn",
			structure: "Kết cấu",
			mechanism: "Cơ cấu truyền động",
			control: "Điều khiển / Đo",
			subject: "Vật khảo sát"
		} satisfies Readonly<Record<AnatomyPartRole, string>>
	},
	en: {
		figureLabel: "ISOMETRIC 2.5D MECHANISM ANATOMY",
		explode: "Explode view",
		assemble: "Assemble view",
		howItWorks: "How it works",
		partsTab: "Parts & Assemblies",
		stepProgress: (current: number, total: number) =>
			`Step ${current} / ${total}`,
		play: "Auto tour",
		pause: "Pause tour",
		reset: "Reset",
		roles: {
			base: "Base",
			structure: "Structure",
			mechanism: "Mechanism",
			control: "Control / Gauge",
			subject: "Subject"
		} satisfies Readonly<Record<AnatomyPartRole, string>>
	}
} as const

export type AnatomyCopy = (typeof ANATOMY_COPY)[keyof typeof ANATOMY_COPY]

export interface ProjectedPoint2D {
	readonly u: number
	readonly v: number
	readonly depth: number
}

export interface AnatomyPartTransform {
	readonly offset: AnatomyPoint
	readonly turn: number
	readonly stretch: number
}

export function projectIsoPoint(
	pt: AnatomyPoint,
	azimuthDeg: number,
	elevationDeg: number
): ProjectedPoint2D {
	const az = (azimuthDeg * Math.PI) / 180
	const el = (elevationDeg * Math.PI) / 180
	const cosA = Math.cos(az)
	const sinA = Math.sin(az)
	const sinE = Math.sin(el)
	const cosE = Math.cos(el)

	const rx = pt.x * cosA - pt.y * sinA
	const ry = pt.x * sinA + pt.y * cosA
	const u = rx
	const v = -pt.z * cosE + ry * sinE
	const depth = ry * cosE + pt.z * sinE
	return {
		u: Number(u.toFixed(2)),
		v: Number(v.toFixed(2)),
		depth: Number(depth.toFixed(2))
	}
}

export function resolvePartTransform(
	part: AnatomyPart,
	assemblyMap: ReadonlyMap<string, AnatomyAssembly>,
	moves: ReadonlyArray<AnatomyMove>,
	exploded: boolean
): AnatomyPartTransform {
	const assembly = assemblyMap.get(part.assembly)
	const explodeOffset =
		exploded && assembly !== undefined
			? assembly.explode
			: { x: 0, y: 0, z: 0 }

	let dx = explodeOffset.x
	let dy = explodeOffset.y
	let dz = explodeOffset.z
	let turn = 0
	let stretch = 0

	for (const move of moves) {
		if (move.target === part.id || move.target === part.assembly) {
			dx += move.offset.x
			dy += move.offset.y
			dz += move.offset.z
			turn += move.turn
			stretch += move.stretch
		}
	}

	return {
		offset: { x: dx, y: dy, z: dz },
		turn,
		stretch
	}
}
