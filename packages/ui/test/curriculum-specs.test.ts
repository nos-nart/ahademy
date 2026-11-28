// @vitest-environment node
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vite-plus/test"
import { parseComarkMarkdownSync } from "../src/stem/ComarkMarkdownRenderer"

const CURRICULUM_ROOT = path.resolve(
	import.meta.dirname,
	"../../../docs/superpowers/specs/high-school-curriculum"
)

const SUBJECT_FOLDERS = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"informatics",
	"extended"
] as const

const FORBIDDEN_PHRASES = [
	"bản chất kiến thức và mục tiêu",
	"mục tiêu học sinh cần đạt",
	"mục tiêu năng lực cần đạt",
	"mục tiêu đầu ra cần đạt",
	"mục tiêu cần đạt",
	"yêu cầu cần đạt",
	"dấu hiệu nhận biết",
	"khi nào dùng",
	"cây phân dạng bài tập đầy đủ",
	"chiến lược đa hướng tiếp cận",
	"các bẫy đề thi kinh điển"
] as const

const EMOJI_RE =
	/[\u{1F300}-\u{1FAFF}\u26A0\u2705\u274C\u2728\u{1F525}\u{1F4A1}\u{1F3AF}\u{1F4CC}\u{1F680}]/u

function walkMarkdownFiles(dir: string, acc: Array<string> = []): Array<string> {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const fullPath = path.join(dir, entry.name)
		if (entry.isDirectory()) {
			walkMarkdownFiles(fullPath, acc)
		} else if (entry.isFile() && entry.name.endsWith(".md")) {
			acc.push(fullPath)
		}
	}
	return acc
}

function getAstChildren(node: ReadonlyArray<unknown>): ReadonlyArray<unknown> {
	const maybeProps = node.length >= 2 ? node[1] : null
	const hasProps =
		typeof maybeProps === "object" &&
		maybeProps !== null &&
		!Array.isArray(maybeProps)
	return hasProps ? node.slice(2) : node.slice(1)
}

function getAstProps(
	node: ReadonlyArray<unknown>
): Readonly<Record<string, unknown>> {
	const maybeProps = node.length >= 2 ? node[1] : null
	if (
		typeof maybeProps === "object" &&
		maybeProps !== null &&
		!Array.isArray(maybeProps)
	) {
		return maybeProps as Readonly<Record<string, unknown>>
	}
	return {}
}

function extractNodeText(
	node: unknown,
	skipCode = false
): string {
	if (typeof node === "string") {
		return node
	}
	if (!Array.isArray(node) || node.length === 0) {
		return ""
	}
	const tag = node[0]
	if (skipCode && (tag === "code" || tag === "pre")) {
		return ""
	}
	return getAstChildren(node)
		.map((child) => extractNodeText(child, skipCode))
		.join("\n")
}

function walkAst(
	node: unknown,
	visitor: (elementNode: ReadonlyArray<unknown>) => void
): void {
	if (!Array.isArray(node) || node.length === 0) {
		return
	}
	visitor(node)
	for (const child of getAstChildren(node)) {
		walkAst(child, visitor)
	}
}

function findUnbalancedFenceOrMath(
	lines: ReadonlyArray<string>,
	relPath: string
): Array<string> {
	const errors: Array<string> = []
	const fenceStack: Array<{ readonly len: number; readonly lineNum: number }> =
		[]
	let displayMathOpen = false

	for (let i = 0; i < lines.length; i += 1) {
		const line = lines[i] ?? ""
		const fenceMatch = line.match(/^(\s*)(`{3,})(.*)$/)
		if (fenceMatch !== null) {
			const ticks = fenceMatch[2] ?? ""
			const trailing = (fenceMatch[3] ?? "").trim()
			const top = fenceStack[fenceStack.length - 1]
			if (top !== undefined && trailing === "" && ticks.length >= top.len) {
				fenceStack.pop()
			} else if (top === undefined) {
				fenceStack.push({ len: ticks.length, lineNum: i + 1 })
			}
			continue
		}

		if (fenceStack.length === 0) {
			const ddMatches = line.match(/\$\$/g)
			if (ddMatches !== null && ddMatches.length % 2 === 1) {
				displayMathOpen = !displayMathOpen
			}
		}
	}

	const unclosedFence = fenceStack[0]
	if (unclosedFence !== undefined) {
		errors.push(
			`${relPath}: unclosed code fence opened at line ${unclosedFence.lineNum}`
		)
	}
	if (displayMathOpen) {
		errors.push(`${relPath}: unbalanced $$ display math delimiter`)
	}
	return errors
}

function validateCurriculumSpec(absPath: string): Array<string> {
	const relPath = path.relative(CURRICULUM_ROOT, absPath)
	const raw = fs.readFileSync(absPath, "utf8").normalize("NFC")
	const lines = raw.split(/\r?\n/)
	const errors: Array<string> = []

	const lower = raw.toLowerCase()
	for (const phrase of FORBIDDEN_PHRASES) {
		if (lower.includes(phrase)) {
			errors.push(`${relPath}: forbidden phrase "${phrase}"`)
		}
	}

	for (let i = 0; i < lines.length; i += 1) {
		const line = lines[i] ?? ""
		if (line.includes("\u2014")) {
			errors.push(`${relPath}:${i + 1}: em-dash found`)
		}
		if (line.includes(" \u2013 ")) {
			errors.push(`${relPath}:${i + 1}: prose en-dash found`)
		}
		if (EMOJI_RE.test(line)) {
			errors.push(`${relPath}:${i + 1}: decorative emoji found`)
		}
		if (/^\s*:{2,}/.test(line)) {
			const braceMatch = line.match(/\{([^}]*)\}/)
			if (
				braceMatch !== null &&
				/(?:^|\s)(?::[a-zA-Z_]|v-bind:)/.test(braceMatch[1] ?? "")
			) {
				errors.push(`${relPath}:${i + 1}: forbidden :prop or v-bind: attribute`)
			}
		}
	}

	errors.push(...findUnbalancedFenceOrMath(lines, relPath))

	try {
		const doc = parseComarkMarkdownSync(raw)
		const topicId = doc.frontmatter["topicId"]
		const title = doc.frontmatter["title"]
		if (typeof topicId !== "string" || topicId.trim().length === 0) {
			errors.push(`${relPath}: frontmatter missing topicId`)
		}
		if (typeof title !== "string" || title.trim().length === 0) {
			errors.push(`${relPath}: frontmatter missing title`)
		}

		const tabsContainers: Array<ReadonlyArray<unknown>> = []
		const trapAlerts: Array<ReadonlyArray<unknown>> = []
		let hasSection4 = false

		for (const topNode of doc.nodes) {
			walkAst(topNode, (node) => {
				const tag = node[0]
				if (tag === "problem-type-tabs") {
					tabsContainers.push(node)
					for (const child of getAstChildren(node)) {
						if (Array.isArray(child) && child[0] !== "problem-type-tab") {
							errors.push(
								`${relPath}: non-tab child <${String(child[0])}> directly inside problem-type-tabs`
							)
						}
					}
				} else if (tag === "method-compare") {
					for (const child of getAstChildren(node)) {
						if (Array.isArray(child) && child[0] !== "method-tab") {
							errors.push(
								`${relPath}: non-method-tab child <${String(child[0])}> inside method-compare`
							)
						}
					}
				} else if (tag === "step-walkthrough") {
					for (const child of getAstChildren(node)) {
						if (Array.isArray(child) && child[0] !== "step") {
							errors.push(
								`${relPath}: non-step child <${String(child[0])}> inside step-walkthrough`
							)
						}
					}
				} else if (tag === "trap-alert") {
					trapAlerts.push(node)
				} else if (tag === "h2") {
					const headingText = extractNodeText(node).trim()
					if (/^4\.\s+/.test(headingText)) {
						hasSection4 = true
					}
				}
			})

			const nonCodeText = extractNodeText(topNode, true)
			const leakMatch = nonCodeText.match(/^\s*:{2,}.*$/m)
			if (leakMatch !== null) {
				errors.push(
					`${relPath}: unparsed MDC colon directive "${leakMatch[0].trim()}"`
				)
			}
		}

		if (tabsContainers.length < 1) {
			errors.push(`${relPath}: missing problem-type-tabs container`)
		} else {
			let tabCount = 0
			for (const container of tabsContainers) {
				for (const child of getAstChildren(container)) {
					if (!Array.isArray(child) || child[0] !== "problem-type-tab") {
						continue
					}
					tabCount += 1
					const tabProps = getAstProps(child)
					const tabTitle = String(
						tabProps["title"] ?? tabProps["label"] ?? `Tab #${tabCount}`
					)
					const tabText = extractNodeText(child)
					for (const exNum of [1, 2, 3]) {
						if (!new RegExp(`ví\\s+dụ\\s+${exNum}\\b`, "i").test(tabText)) {
							errors.push(
								`${relPath}: tab "${tabTitle}" missing progressive example Ví dụ ${exNum}`
							)
						}
					}
				}
			}
			if (tabCount < 3 || tabCount > 8) {
				errors.push(
					`${relPath}: expected 3 to 8 problem-type-tab entries, found ${tabCount}`
				)
			}
		}

		if (trapAlerts.length < 2) {
			errors.push(
				`${relPath}: expected at least 2 ::trap-alert blocks, found ${trapAlerts.length}`
			)
		}
		if (!hasSection4) {
			errors.push(`${relPath}: missing Section 4 heading (## 4. ...)`)
		}
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		errors.push(`${relPath}: Comark/YAML parse threw error: ${message}`)
	}

	return errors
}

describe("High-School Curriculum Specs Integrity Guard", () => {
	const specFiles = SUBJECT_FOLDERS.flatMap((folder) =>
		walkMarkdownFiles(path.join(CURRICULUM_ROOT, folder))
	).sort()

	it(
		"covers all 93 curriculum specs and validates structure via production parseComarkMarkdownSync",
		() => {
			expect(specFiles.length).toBe(93)
			const allErrors = specFiles.flatMap(validateCurriculumSpec)
			expect(allErrors).toEqual([])
		},
		15_000
	)
})
