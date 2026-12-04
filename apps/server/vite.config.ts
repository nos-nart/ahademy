import type { IncomingMessage, ServerResponse } from "node:http"
import { paraglideVitePlugin } from "@inlang/paraglide-js"
import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig, type Plugin, lazyPlugins } from "vite-plus"

const readRequestBody = (req: IncomingMessage): Promise<Buffer> =>
	new Promise((resolve, reject) => {
		const chunks: Array<Buffer> = []
		req.on("data", (chunk: Buffer) => chunks.push(chunk))
		req.on("end", () => resolve(Buffer.concat(chunks)))
		req.on("error", reject)
	})

const toWebRequest = async (req: IncomingMessage): Promise<Request> => {
	const host = req.headers.host ?? "localhost:3000"
	const url = new URL(req.url ?? "/", `http://${host}`)
	const headers = new Headers()
	for (const [key, value] of Object.entries(req.headers)) {
		if (Array.isArray(value)) {
			for (const item of value) {
				headers.append(key, item)
			}
		} else if (typeof value === "string") {
			headers.set(key, value)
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
		host: "0.0.0.0",
		port: 3000,
		cors: false
	}
})
