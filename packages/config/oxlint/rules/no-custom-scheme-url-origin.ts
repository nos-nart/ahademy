import {
	isOxlintNode as isNode,
	type OxlintCallArgumentNode,
	type OxlintCallExpressionNode,
	type OxlintExpressionNode,
	type OxlintGenericNode,
	type OxlintNewExpressionNode,
	type OxlintRule as Rule
} from "#oxlint-types"

const CUSTOM_SCHEME_PREFIX = /^ahademy(?:-dev)?:\/\//i
const CUSTOM_SCHEME_IDENTIFIERS = new Set([
	"DESKTOP_APP_SCHEME",
	"DESKTOP_DEV_SCHEME"
])
const CUSTOM_SCHEME_URL_HELPERS = new Set(["getDesktopEntryUrl"])

const MESSAGE =
	"Do not read .origin on custom-scheme desktop URLs (ahademy:// / ahademy-dev:// / getDesktopEntryUrl): WHATWG URL.origin returns the opaque string 'null' for non-special schemes. Use isTrustedDesktopAppUrl from @ahademy/domain/desktop instead."

const isCustomSchemeStringExpr = (
	node: OxlintCallArgumentNode | OxlintGenericNode,
	customSchemeStringVars: ReadonlySet<string>
): boolean => {
	if (node.type === "Literal" && typeof node.value === "string") {
		return CUSTOM_SCHEME_PREFIX.test(node.value.trim())
	}
	if (node.type === "Identifier" && typeof node.name === "string") {
		return (
			CUSTOM_SCHEME_IDENTIFIERS.has(node.name) ||
			customSchemeStringVars.has(node.name)
		)
	}
	if (node.type === "CallExpression") {
		const call = node as OxlintCallExpressionNode
		if (
			call.callee.type === "Identifier" &&
			CUSTOM_SCHEME_URL_HELPERS.has(call.callee.name)
		) {
			return true
		}
		if (
			call.callee.type === "MemberExpression" &&
			!call.callee.computed &&
			call.callee.property.type === "Identifier" &&
			CUSTOM_SCHEME_URL_HELPERS.has(call.callee.property.name)
		) {
			return true
		}
	}
	if (node.type === "TemplateLiteral") {
		const quasis = (node as OxlintGenericNode).quasis
		const expressions = (node as OxlintGenericNode).expressions
		if (Array.isArray(quasis) && quasis.length > 0) {
			const first = quasis[0]
			if (isNode(first) && isNode(first.value)) {
				const raw =
					typeof first.value.cooked === "string"
						? first.value.cooked
						: typeof first.value.raw === "string"
							? first.value.raw
							: ""
				if (CUSTOM_SCHEME_PREFIX.test(raw.trim())) {
					return true
				}
			}
		}
		if (Array.isArray(expressions) && expressions.length > 0) {
			const firstExpr = expressions[0]
			if (
				isNode(firstExpr) &&
				isCustomSchemeStringExpr(firstExpr, customSchemeStringVars)
			) {
				return true
			}
		}
	}
	return false
}

const isNewUrlOfCustomScheme = (
	node: OxlintExpressionNode | OxlintGenericNode,
	customSchemeStringVars: ReadonlySet<string>
): boolean => {
	if (node.type !== "NewExpression") {
		return false
	}
	const expr = node as OxlintNewExpressionNode
	if (
		expr.callee.type !== "Identifier" ||
		expr.callee.name !== "URL" ||
		expr.arguments.length === 0
	) {
		return false
	}
	const firstArg = expr.arguments[0]
	return (
		firstArg !== undefined &&
		isCustomSchemeStringExpr(firstArg, customSchemeStringVars)
	)
}

const rule: Rule = {
	meta: {
		type: "problem" as const,
		docs: {
			description:
				"Disallow reading .origin on custom-scheme desktop URLs because WHATWG URL.origin returns 'null' for non-special schemes."
		},
		schema: []
	},
	create(context) {
		const customSchemeStringVars = new Set<string>()
		const customSchemeUrlVars = new Set<string>()

		return {
			VariableDeclarator(node) {
				if (
					!isNode(node.id) ||
					node.id.type !== "Identifier" ||
					typeof node.id.name !== "string" ||
					node.init === null ||
					node.init === undefined ||
					!isNode(node.init)
				) {
					return
				}
				if (isCustomSchemeStringExpr(node.init, customSchemeStringVars)) {
					customSchemeStringVars.add(node.id.name)
					return
				}
				if (isNewUrlOfCustomScheme(node.init, customSchemeStringVars)) {
					customSchemeUrlVars.add(node.id.name)
				}
			},
			MemberExpression(node) {
				const isOriginAccess =
					(!node.computed &&
						node.property.type === "Identifier" &&
						node.property.name === "origin") ||
					(node.computed === true &&
						node.property.type === "Literal" &&
						node.property.value === "origin")
				if (!isOriginAccess) {
					return
				}
				if (
					isNewUrlOfCustomScheme(node.object, customSchemeStringVars) ||
					(node.object.type === "Identifier" &&
						customSchemeUrlVars.has(node.object.name))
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
