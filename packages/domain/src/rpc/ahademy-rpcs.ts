import type { Rpc, RpcGroup } from "effect/rpc"
import { AdminRpcs } from "./admin-rpcs"
import { CommunityRpcs } from "./community-rpcs"
import { CurriculumRpcs } from "./curriculum-rpcs"
import { ExamRpcs } from "./exam-rpcs"
import { LinkPreviewRpcs } from "./link-preview-rpcs"
import { ProgressRpcs } from "./progress-rpcs"
import { ScheduleRpcs } from "./schedule-rpcs"

export const AhademyRpcs = CurriculumRpcs.merge(
	ExamRpcs,
	ProgressRpcs,
	CommunityRpcs,
	AdminRpcs,
	ScheduleRpcs,
	LinkPreviewRpcs
)
export type AhademyRpcs = typeof AhademyRpcs
export type AhademyRpcTag = Rpc.Tag<RpcGroup.Rpcs<AhademyRpcs>>
