import {
	isOxlintNode as isNode,
	type OxlintCallArgumentNode,
	type OxlintCallExpressionNode,
	type OxlintGenericNode,
	type OxlintRule as Rule
} from "#oxlint-types"

const TIMEOUT_METHODS = new Set(["timeout", "timeoutOption", "timeoutFail", "timeoutOrElse"])
const BODY_CONTINUATION_METHODS = new Set(["flatMap", "andThen"])
const HTTP_BODY_PROPERTIES = new Set(["text", "json", "arrayBuffer"])
const RESULT_UNWRAP_PROPERTIES = new Set(["success", "value"])

const MESSAGE =
	"Place Effect.timeout after reading response.text / response.json / response.arrayBuffer (or use executeHttpTextWithTotalTimeout from @ahademy/domain/http-client) so a stalled HTTP body cannot hang past the timeout."

const isEffectMethodCall = (
	node: OxlintCallArgumentNode | OxlintGenericNode,
	methods: ReadonlySet<string>
): node is OxlintCallExpressionNode => {
	if (node.type !== "CallExpression") {
		return false
	}
	const call = node as OxlintCallExpressionNode
	return (
		call.callee.type === "MemberExpression" &&
		!call.callee.computed &&
		call.callee.object.type === "Identifier" &&
		call.callee.object.name === "Effect" &&
		call.callee.property.type === "Identifier" &&
		methods.has(call.callee.property.name)
	)
}

const getCallbackFirstParamName = (
	fnNode: OxlintCallArgumentNode | undefined
): string | undefined => {
	if (fnNode === undefined) {
		return undefined
	}
	if (
		fnNode.type !== "ArrowFunctionExpression" &&
		fnNode.type !== "FunctionExpression"
	) {
		return undefined
	}
	const params = (fnNode as OxlintGenericNode).params
	if (!Array.isArray(params) || params.length === 0) {
		return undefined
	}
	const first = params[0]
	if (isNode(first) && first.type === "Identifier" && typeof first.name === "string") {
		return first.name
	}
	return undefined
}

const subtreeContains = (
	root: unknown,
	predicate: (node: OxlintGenericNode) => boolean,
	depth = 0
): boolean => {
	if (depth > 28 || root === null || root === undefined) {
		return false
	}
	if (Array.isArray(root)) {
		return root.some((item) => subtreeContains(item, predicate, depth + 1))
	}
	if (!isNode(root)) {
		return false
	}
	if (predicate(root)) {
		return true
	}
	for (const [key, value] of Object.entries(root)) {
		if (key === "parent" || key === "loc" || key === "range") {
			continue
		}
		if (subtreeContains(value, predicate, depth + 1)) {
			return true
		}
	}
	return false
}

const subtreeReadsHttpBodyOnParam = (
	root: unknown,
	paramName: string
): boolean =>
	subtreeContains(root, (node) => {
		if (node.type !== "MemberExpression") {
			return false
		}
		const obj = node.object
		const prop = node.property
		if (
			!isNode(prop) ||
			prop.type !== "Identifier" ||
			typeof prop.name !== "string" ||
			!HTTP_BODY_PROPERTIES.has(prop.name)
		) {
			return false
		}
		if (isNode(obj) && obj.type === "Identifier" && obj.name === paramName) {
			return true
		}
		if (
			isNode(obj) &&
			obj.type === "MemberExpression" &&
			isNode(obj.object) &&
			obj.object.type === "Identifier" &&
			obj.object.name === paramName &&
			isNode(obj.property) &&
			obj.property.type === "Identifier" &&
			typeof obj.property.name === "string" &&
			RESULT_UNWRAP_PROPERTIES.has(obj.property.name)
		) {
			return true
		}
		return false
	})

const isHttpBodyContinuationStep = (
	arg: OxlintCallArgumentNode
): boolean => {
	if (!isEffectMethodCall(arg, BODY_CONTINUATION_METHODS)) {
		return false
	}
	const callback = arg.arguments[0]
	const paramName = getCallbackFirstParamName(callback)
	if (paramName === undefined) {
		return false
	}
	const body = (callback as OxlintGenericNode).body
	return subtreeReadsHttpBodyOnParam(body, paramName)
}

const pipeCallContainsTimeout = (node: OxlintGenericNode): boolean => {
	if (node.type !== "CallExpression") {
		return false
	}
	const call = node as OxlintCallExpressionNode
	if (
		call.callee.type === "MemberExpression" &&
		!call.callee.computed &&
		call.callee.property.type === "Identifier" &&
		call.callee.property.name === "pipe"
	) {
		if (
			call.arguments.some((arg) => isEffectMethodCall(arg, TIMEOUT_METHODS))
		) {
			return true
		}
		return pipeCallContainsTimeout(call.callee.object)
	}
	return false
}

const isHttpExecuteCallNode = (node: OxlintGenericNode): boolean => {
	if (node.type !== "CallExpression") {
		return false
	}
	const call = node as OxlintCallExpressionNode
	return (
		call.callee.type === "MemberExpression" &&
		!call.callee.computed &&
		call.callee.property.type === "Identifier" &&
		call.callee.property.name === "execute"
	)
}

const subtreeHasTimeoutEffect = (root: unknown): boolean =>
	subtreeContains(root, (node) => isEffectMethodCall(node, TIMEOUT_METHODS))

const subtreeReadsAnyHttpBodyProp = (root: unknown): boolean =>
	subtreeContains(root, (node) => {
		if (node.type !== "MemberExpression") {
			return false
		}
		const prop = node.property
		return (
			isNode(prop) &&
			prop.type === "Identifier" &&
			typeof prop.name === "string" &&
			HTTP_BODY_PROPERTIES.has(prop.name)
		)
	})

const rule: Rule = {
	meta: {
		type: "problem" as const,
		docs: {
			description:
				"Require Effect.timeout to wrap HTTP response body reads instead of only wrapping HttpClient.execute."
		},
		schema: []
	},
	create(context) {
		const timedOutResponseStack: Array<Set<string>> = []

		const enterGenerator = (node: OxlintGenericNode) => {
			if (node.generator === true) {
				timedOutResponseStack.push(new Set<string>())
			}
		}

		const exitGenerator = (node: OxlintGenericNode) => {
			if (node.generator === true) {
				timedOutResponseStack.pop()
			}
		}

		return {
			FunctionExpression: enterGenerator,
			"FunctionExpression:exit": exitGenerator,
			FunctionDeclaration: enterGenerator,
			"FunctionDeclaration:exit": exitGenerator,
			VariableDeclarator(node: OxlintGenericNode) {
				const currentScope = timedOutResponseStack[timedOutResponseStack.length - 1]
				if (currentScope === undefined) {
					return
				}
				const id = node.id
				const init = node.init
				if (
					!isNode(id) ||
					id.type !== "Identifier" ||
					typeof id.name !== "string" ||
					!isNode(init) ||
					init.type !== "YieldExpression"
				) {
					return
				}
				const yielded = init.argument
				if (
					yielded !== undefined &&
					subtreeContains(yielded, isHttpExecuteCallNode) &&
					subtreeHasTimeoutEffect(yielded) &&
					!subtreeReadsAnyHttpBodyProp(yielded)
				) {
					currentScope.add(id.name)
				}
			},
			YieldExpression(node: OxlintGenericNode) {
				const currentScope = timedOutResponseStack[timedOutResponseStack.length - 1]
				if (currentScope === undefined || currentScope.size === 0) {
					return
				}
				const arg = node.argument
				if (arg === undefined || subtreeHasTimeoutEffect(arg)) {
					return
				}
				for (const varName of currentScope) {
					if (subtreeReadsHttpBodyOnParam(arg, varName)) {
						context.report({
							node,
							message: MESSAGE
						})
						return
					}
				}
			},
			CallExpression(node) {
				let steps: ReadonlyArray<OxlintCallArgumentNode> | undefined
				let receiverAlreadyTimedOut = false

				if (
					node.callee.type === "MemberExpression" &&
					!node.callee.computed &&
					node.callee.property.type === "Identifier" &&
					node.callee.property.name === "pipe"
				) {
					steps = node.arguments
					receiverAlreadyTimedOut = pipeCallContainsTimeout(node.callee.object)
				} else if (
					node.callee.type === "Identifier" &&
					node.callee.name === "pipe" &&
					node.arguments.length >= 3
				) {
					steps = node.arguments.slice(1)
					const firstArg = node.arguments[0]
					if (firstArg !== undefined && isNode(firstArg)) {
						receiverAlreadyTimedOut = pipeCallContainsTimeout(firstArg)
					}
				}

				if (steps === undefined || steps.length === 0) {
					return
				}

				let seenTimeout = receiverAlreadyTimedOut
				for (const step of steps) {
					if (isEffectMethodCall(step, TIMEOUT_METHODS)) {
						seenTimeout = true
						continue
					}
					if (seenTimeout && isHttpBodyContinuationStep(step)) {
						context.report({
							node: step,
							message: MESSAGE
						})
						return
					}
				}
			}
		}
	}
}

export default rule
