import type { IncomingMessage, ServerResponse } from "node:http"
import { paraglideVitePlugin } from "@inlang/paraglide-js"
import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig, type Plugin, lazyPlugins } from "vite-plus"

const MAX_DEV_REQUEST_BODY_BYTES = 10 * 1024 * 1024

class DevPayloadTooLargeError extends Error {
	constructor() {
		super("Payload too large")
	}
}

const hasHostSpoofPrefix = (rawUrl: string): boolean => {
	const authoritySep = rawUrl.search(/[?#]/)
	const pathPart = authoritySep >= 0 ? rawUrl.slice(0, authoritySep) : rawUrl
	return rawUrl.startsWith("//") || rawUrl.startsWith("/\\") || pathPart.includes("\\")
}

const readRequestBody = (req: IncomingMessage): Promise<Buffer> =>
	new Promise((resolve, reject) => {
		const chunks: Array<Buffer> = []
		let totalBytes = 0
		let rejected = false
		req.on("data", (chunk: Buffer) => {
			if (rejected) return
			totalBytes += chunk.byteLength
			if (totalBytes > MAX_DEV_REQUEST_BODY_BYTES) {
				rejected = true
				req.destroy()
				reject(new DevPayloadTooLargeError())
				return
			}
			chunks.push(chunk)
		})
		req.on("end", () => {
			if (!rejected) resolve(Buffer.concat(chunks))
		})
		req.on("error", (err) => {
			if (!rejected) reject(err)
		})
	})

const isValidHttpHeaderName = (name: string): boolean =>
	/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(name)

const toWebRequest = async (req: IncomingMessage): Promise<Request> => {
	const host = req.headers.host ?? "localhost:3000"
	const url = new URL(req.url ?? "/", `http://${host}`)
	const headers = new Headers()
	for (const [key, value] of Object.entries(req.headers)) {
		if (isValidHttpHeaderName(key)) {
			if (Array.isArray(value)) {
				for (const item of value) {
					headers.append(key, item)
				}
			} else if (typeof value === "string") {
				headers.set(key, value)
			}
		}
	}

	const method = req.method ?? "GET"
	const hasBody = method !== "GET" && method !== "HEAD"
	const bodyBuffer = hasBody ? await readRequestBody(req) : undefined

	return new Request(url, {
		method,
		headers,
		...(bodyBuffer !== undefined && bodyBuffer.byteLength > 0
			? { body: new Uint8Array(bodyBuffer) }
			: {})
	})
}

const sendWebResponse = async (
	res: ServerResponse,
	webResponse: Response
): Promise<void> => {
	res.statusCode = webResponse.status
	const setCookies = webResponse.headers.getSetCookie()
	webResponse.headers.forEach((value, key) => {
		if (key.toLowerCase() !== "set-cookie") {
			res.setHeader(key, value)
		}
	})
	if (setCookies.length > 0) {
		res.setHeader("set-cookie", setCookies)
	}
	const arrayBuffer = await webResponse.arrayBuffer()
	res.end(Buffer.from(arrayBuffer))
}

const ahademyWorkerDevPlugin = (): Plugin => ({
	name: "ahademy-worker-dev",
	configureServer(server) {
		server.middlewares.use(async (req, res, next) => {
			if (hasHostSpoofPrefix(req.url ?? "/")) {
				res.statusCode = 400
				res.setHeader("content-type", "application/json; charset=utf-8")
				res.end('{"error":"Invalid request URL"}')
				return
			}
			try {
				const mod = (await server.ssrLoadModule("/src/worker.ts")) as {
					readonly default: {
						readonly fetch: (request: Request) => Promise<Response>
					}
				}
				const webRequest = await toWebRequest(req)
				const webResponse = await mod.default.fetch(webRequest)
				await sendWebResponse(res, webResponse)
			} catch (error) {
				if (error instanceof DevPayloadTooLargeError) {
					res.statusCode = 413
					res.setHeader("content-type", "application/json; charset=utf-8")
					res.end('{"error":"Payload too large"}')
					return
				}
				next(error)
			}
		})
	}
})

export default defineConfig({
	appType: "custom",
	plugins: lazyPlugins(() => [
		paraglideVitePlugin({
			project: "../../project.inlang",
			outdir: "./src/paraglide",
			strategy: ["url", "cookie", "baseLocale"],
			trailingSlash: "never",
			outputStructure: "locale-modules",
			emitTsDeclarations: true
		}),
		varlockVitePlugin(),
		ahademyWorkerDevPlugin()
	]) ?? [],
	server: {
		host: process.env.AHADEMY_DEV_HOST ?? "127.0.0.1",
		port: 3000,
		cors: false
	}
})
