import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	InvalidLinkPreviewUrlError,
	LinkPreviewFetchError,
	UnauthorizedError,
	UserBannedError
} from "../errors"
import { LinkPreviewMetadata } from "../link-preview"

export const UnfurlLinkPreviewRpc = Rpc.make("UnfurlLinkPreview", {
	payload: {
		url: Schema.String
	},
	success: LinkPreviewMetadata,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		InvalidLinkPreviewUrlError,
		LinkPreviewFetchError
	])
})

export const LinkPreviewRpcs = RpcGroup.make(UnfurlLinkPreviewRpc)
export type LinkPreviewRpcs = typeof LinkPreviewRpcs
