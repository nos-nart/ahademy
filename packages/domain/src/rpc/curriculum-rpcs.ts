import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	ConceptPack,
	ConceptSummary,
	EducationStage,
	Subject
} from "../curriculum"
import { ConceptNotFoundError } from "../errors"
import { ConceptId } from "../ids"

export const ListConceptsRpc = Rpc.make("ListConcepts", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(ConceptSummary)
})

export const ListConceptPacksRpc = Rpc.make("ListConceptPacks", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(ConceptPack)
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
	ListConceptPacksRpc,
	GetConceptPackRpc,
	SearchConceptsRpc
)
export type CurriculumRpcs = typeof CurriculumRpcs
