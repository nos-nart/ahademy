import * as NodeFSP from "node:fs/promises"
import * as NodePath from "node:path"
import * as NodeURL from "node:url"
import {
	DESKTOP_SCHEMES,
	isTrustedDesktopAppUrl,
	resolveSameOriginProxyUrl
} from "@ahademy/domain/desktop"
import { Effect } from "effect"
import { net, protocol } from "electron"

const CONTENT_TYPES = new Map<string, string>([
	[".html", "text/html; charset=utf-8"],
	[".js", "text/javascript; charset=utf-8"],
	[".mjs", "text/javascript; charset=utf-8"],
	[".css", "text/css; charset=utf-8"],
	[".json", "application/json; charset=utf-8"],
	[".svg", "image/svg+xml"],
	[".png", "image/png"],
	[".jpg", "image/jpeg"],
	[".jpeg", "image/jpeg"],
	[".webp", "image/webp"],
	[".woff2", "font/woff2"],
	[".woff", "font/woff"],
	[".ttf", "font/ttf"]
])

const getContentType = (filePath: string): string =>
	CONTENT_TYPES.get(NodePath.extname(filePath).toLowerCase()) ??
	"application/octet-stream"

const buildDesktopCsp = (extraConnectSources: ReadonlyArray<string>): string => {
	const connectSources = [
		"'self'",
		"http://127.0.0.1:*",
		"http://localhost:*",
		"ws://127.0.0.1:*",
		"ws://localhost:*",
		"https:",
		"wss:",
		...extraConnectSources
	].join(" ")
	return [
		"default-src 'self'",
		"script-src 'self' 'unsafe-inline'",
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data: blob: https: http:",
		"font-src 'self' data:",
		`connect-src ${connectSources}`,
		"worker-src 'self' blob:"
	].join("; ")
}

export const registerDesktopSchemes = (): void => {
	protocol.registerSchemesAsPrivileged([
		{
			scheme: DESKTOP_SCHEMES.prod,
			privileges: {
				standard: true,
				secure: true,
				supportFetchAPI: true,
				corsEnabled: true,
				stream: true,
				codeCache: true
			}
		},
		{
			scheme: DESKTOP_SCHEMES.dev,
			privileges: {
				standard: true,
				secure: true,
				supportFetchAPI: true,
				corsEnabled: true,
				stream: true
			}
		}
	])
}

const decodePathnameSafe = (pathname: string): string | null => {
	const decoded = Effect.runSync(
		Effect.result(Effect.try(() => decodeURIComponent(pathname)))
	)
	return decoded._tag === "Success" ? decoded.success : null
}

const isExistingFile = async (filePath: string): Promise<boolean> => {
	const statResult = await Effect.runPromise(
		Effect.result(Effect.tryPromise(() => NodeFSP.stat(filePath)))
	)
	return statResult._tag === "Success" && statResult.success.isFile()
}

const resolveSafeAssetPath = async (
	webDistDir: string,
	requestPathname: string
): Promise<string | null> => {
	const root = NodePath.resolve(webDistDir)
	const fallback = NodePath.join(root, "index.html")
	const decodedPath = decodePathnameSafe(requestPathname)
	if (decodedPath !== null) {
		const trimmed = decodedPath.replace(/^\/+/, "")
		const candidate = NodePath.resolve(
			root,
			trimmed.length === 0 ? "index.html" : trimmed
		)
		if (
			(candidate.startsWith(`${root}${NodePath.sep}`) || candidate === root) &&
			(await isExistingFile(candidate))
		) {
			return candidate
		}
	}
	return (await isExistingFile(fallback)) ? fallback : null
}

export const installDesktopProtocolHandler = (input: {
	readonly isDev: boolean
	readonly webDistDir: string
	readonly devServerUrl?: string | undefined
	readonly apiOrigin?: string | undefined
}): void => {
	const scheme = input.isDev ? DESKTOP_SCHEMES.dev : DESKTOP_SCHEMES.prod
	const cspHeader = buildDesktopCsp(
		input.apiOrigin !== undefined && input.apiOrigin.length > 0
			? [input.apiOrigin]
			: []
	)

	protocol.handle(scheme, async (request) => {
		if (!isTrustedDesktopAppUrl(request.url, input.isDev)) {
			return new Response("Forbidden", {
				status: 403,
				headers: { "content-security-policy": cspHeader }
			})
		}
		const reqUrl = new URL(request.url)
		if (input.isDev && input.devServerUrl !== undefined) {
			const target = resolveSameOriginProxyUrl(
				request.url,
				input.devServerUrl
			)
			if (target === null) {
				return new Response("Forbidden", {
					status: 403,
					headers: { "content-security-policy": cspHeader }
				})
			}
			const forwardedHeaders = new Headers(request.headers)
			forwardedHeaders.delete("host")
			const hasBody =
				request.method !== "GET" &&
				request.method !== "HEAD" &&
				request.body !== null
			const body = hasBody ? await request.arrayBuffer() : undefined
			const upstream = await net.fetch(target.href, {
				method: request.method,
				headers: forwardedHeaders,
				...(body !== undefined ? { body } : {})
			})
			const headers = new Headers(upstream.headers)
			headers.set("content-security-policy", cspHeader)
			return new Response(upstream.body, {
				status: upstream.status,
				statusText: upstream.statusText,
				headers
			})
		}

		const assetPath = await resolveSafeAssetPath(
			input.webDistDir,
			reqUrl.pathname
		)
		if (assetPath === null) {
			return new Response("Not Found", {
				status: 404,
				headers: { "content-security-policy": cspHeader }
			})
		}
		const fileResponse = await net.fetch(NodeURL.pathToFileURL(assetPath).href)
		return new Response(fileResponse.body, {
			status: fileResponse.status,
			headers: {
				"content-type": getContentType(assetPath),
				"content-security-policy": cspHeader
			}
		})
	})
}

export const getDesktopEntryUrl = (isDev: boolean): string =>
	isDev ? `${DESKTOP_SCHEMES.dev}://app/` : `${DESKTOP_SCHEMES.prod}://app/`
