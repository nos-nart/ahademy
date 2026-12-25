import type { OxlintRule as Rule } from "#oxlint-types"

const MESSAGE =
	"Avoid Stream.timeout because Effect v4 terminates stalled streams silently as empty EOF. Use Stream.timeoutOrElse({ duration, orElse: () => Stream.fail(...) }) so stalls surface as explicit errors."

const rule: Rule = {
	meta: {
		type: "problem" as const,
		docs: {
			description:
				"Disallow Stream.timeout in favor of Stream.timeoutOrElse with an explicit failure stream."
		},
		schema: []
	},
	create(context) {
		return {
			CallExpression(node) {
				if (
					node.callee.type === "MemberExpression" &&
					!node.callee.computed &&
					node.callee.object.type === "Identifier" &&
					node.callee.object.name === "Stream" &&
					node.callee.property.type === "Identifier" &&
					node.callee.property.name === "timeout"
				) {
					context.report({
						node,
						message: MESSAGE
					})
				}
			}
		}
	}
}

export default rule
