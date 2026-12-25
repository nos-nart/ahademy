import {
	isOxlintNode as isNode,
	type OxlintCallExpressionNode,
	type OxlintGenericNode,
	type OxlintRule as Rule
} from "#oxlint-types"

const MESSAGE =
	"Do not call Headers.set() with a dynamic header name without validating it against RFC 7230 via isValidHttpHeaderName(key) first; untrusted header names throw a synchronous TypeError defect."

const GUARD_FN_NAMES = new Set(["isValidHttpHeaderName"])

const containsHeaderNameGuard = (node: unknown): boolean => {
	if (!isNode(node)) {
		return false
	}
	if (node.type === "CallExpression") {
		const call = node as OxlintCallExpressionNode
		if (call.callee.type === "Identifier" && GUARD_FN_NAMES.has(call.callee.name)) {
			return true
		}
		if (
			call.callee.type === "MemberExpression" &&
			!call.callee.computed &&
			call.callee.property.type === "Identifier" &&
			GUARD_FN_NAMES.has(call.callee.property.name)
		) {
			return true
		}
	}
	for (const [k, v] of Object.entries(node)) {
		if (k === "parent" || k === "loc" || k === "range") {
			continue
		}
		if (Array.isArray(v)) {
			for (const item of v) {
				if (containsHeaderNameGuard(item)) {
					return true
				}
			}
		} else if (containsHeaderNameGuard(v)) {
			return true
		}
	}
	return false
}

const isDynamicKeyArg = (arg: unknown): boolean => {
	if (!isNode(arg)) {
		return false
	}
	if (arg.type === "Literal" && typeof arg.value === "string") {
		return false
	}
	if (
		arg.type === "TemplateLiteral" &&
		Array.isArray(arg.expressions) &&
		arg.expressions.length === 0
	) {
		return false
	}
	return true
}

const isHeadersReceiver = (
	obj: unknown,
	headersVarNames: ReadonlySet<string>
): boolean => {
	if (!isNode(obj)) {
		return false
	}
	if (obj.type === "Identifier" && typeof obj.name === "string") {
		return headersVarNames.has(obj.name) || /(?:^|_)headers$/i.test(obj.name)
	}
	if (
		obj.type === "MemberExpression" &&
		!obj.computed &&
		isNode(obj.property) &&
		obj.property.type === "Identifier" &&
		obj.property.name === "headers"
	) {
		return true
	}
	return false
}

const rule: Rule = {
	meta: {
		type: "problem",
		docs: {
			description:
				"Require RFC 7230 header-name validation before calling Headers.set() with a dynamic header key"
		},
		schema: []
	},
	create(context) {
		const filename = context.filename ?? ""
		if (
			filename.includes(".test.") ||
			filename.includes("/test/") ||
			filename.includes("\\test\\")
		) {
			return {}
		}

		const headersVarNames = new Set<string>()
		let guardDepth = 0

		return {
			VariableDeclarator(rawNode: OxlintGenericNode) {
				if (
					isNode(rawNode.id) &&
					rawNode.id.type === "Identifier" &&
					typeof rawNode.id.name === "string" &&
					isNode(rawNode.init) &&
					rawNode.init.type === "NewExpression" &&
					isNode(rawNode.init.callee) &&
					rawNode.init.callee.type === "Identifier" &&
					rawNode.init.callee.name === "Headers"
				) {
					headersVarNames.add(rawNode.id.name)
				}
			},
			IfStatement(rawNode: OxlintGenericNode) {
				if (containsHeaderNameGuard(rawNode.test)) {
					guardDepth += 1
				}
			},
			"IfStatement:exit"(rawNode: OxlintGenericNode) {
				if (containsHeaderNameGuard(rawNode.test)) {
					guardDepth = Math.max(0, guardDepth - 1)
				}
			},
			CallExpression(rawNode: OxlintGenericNode) {
				if (guardDepth > 0) {
					return
				}
				const call = rawNode as OxlintCallExpressionNode
				if (
					call.callee.type !== "MemberExpression" ||
					call.callee.computed ||
					call.callee.property.type !== "Identifier" ||
					(call.callee.property.name !== "set" &&
						call.callee.property.name !== "append")
				) {
					return
				}
				if (call.arguments.length < 2) {
					return
				}
				if (
					!isHeadersReceiver(call.callee.object, headersVarNames) ||
					!isDynamicKeyArg(call.arguments[0])
				) {
					return
				}
				context.report({
					node: rawNode,
					message: MESSAGE
				})
			}
		}
	}
}

export default rule
