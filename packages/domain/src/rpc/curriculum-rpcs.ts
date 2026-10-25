import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	ConceptPack,
	ConceptSummary,
	EducationStage,
	Subject
} from "../curriculum.js"
import { ConceptNotFoundError } from "../errors.js"
import { ConceptId } from "../ids.js"

export const ListConceptsRpc = Rpc.make("ListConcepts", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(ConceptSummary)
})

export const GetConceptPackRpc = Rpc.make("GetConceptPack", {
	payload: {
		conceptId: ConceptId
	},
	success: ConceptPack,
	error: ConceptNotFoundError
})

export const SearchConceptsRpc = Rpc.make("SearchConcepts", {
	payload: {
		query: Schema.String
	},
	success: Schema.Array(ConceptSummary)
})

export const CurriculumRpcs = RpcGroup.make(
	ListConceptsRpc,
	GetConceptPackRpc,
	SearchConceptsRpc
)
export type CurriculumRpcs = typeof CurriculumRpcs
