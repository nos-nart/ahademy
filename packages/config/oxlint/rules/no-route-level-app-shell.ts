import {
	isOxlintNode as isNode,
	type OxlintGenericNode,
	type OxlintJSXOpeningElementNode,
	type OxlintRule as Rule
} from "#oxlint-types"

const SHELL_COMPONENT_NAMES = new Set([
	"RoutedAhademyShell",
	"LazyAhademyAppShell",
	"AhademyAppShellCore",
	"AhademyAppShell"
])

const PERSISTENT_SHELL_SLOTS = new Set(["admin-content", "admin-layout", "route-transition-stage"])

const collectStringValues = (node: unknown, out: Array<string>): void => {
	if (!isNode(node)) {
		return
	}
	if (node.type === "Literal" && typeof node["value"] === "string") {
		out.push(node["value"])
		return
	}
	if (node.type === "JSXExpressionContainer") {
		collectStringValues(node["expression"], out)
		return
	}
	if (node.type === "TemplateLiteral" && Array.isArray(node["quasis"])) {
		const expressions = node["expressions"]
		if (!Array.isArray(expressions) || expressions.length === 0) {
			const firstQuasi = node["quasis"][0]
			if (isNode(firstQuasi) && firstQuasi.type === "TemplateElement") {
				const value = firstQuasi["value"]
				if (typeof value === "object" && value !== null) {
					const record = value as Record<string, unknown>
					const cooked =
						typeof record["cooked"] === "string"
							? record["cooked"]
							: typeof record["raw"] === "string"
								? record["raw"]
								: undefined
					if (cooked !== undefined) {
						out.push(cooked)
					}
				}
			}
		}
		return
	}
	if (node.type === "ConditionalExpression") {
		collectStringValues(node["consequent"], out)
		collectStringValues(node["alternate"], out)
		return
	}
	if (node.type === "LogicalExpression") {
		collectStringValues(node["left"], out)
		collectStringValues(node["right"], out)
	}
}

const getParentNode = (node: unknown): OxlintGenericNode | undefined => {
	if (!isNode(node)) {
		return undefined
	}
	const parent = node["parent"]
	return isNode(parent) ? parent : undefined
}

const isCreateRouteCall = (node: OxlintGenericNode): boolean => {
	if (node.type !== "CallExpression") {
		return false
	}
	const callee = node["callee"]
	return isNode(callee) && callee.type === "Identifier" && callee["name"] === "createRoute"
}

const getPropertyKeyName = (prop: OxlintGenericNode): string | undefined => {
	const key = prop["key"]
	if (!isNode(key)) {
		return undefined
	}
	if (key.type === "Identifier" && typeof key["name"] === "string") {
		return key["name"]
	}
	if (key.type === "Literal" && typeof key["value"] === "string") {
		return key["value"]
	}
	return undefined
}

const findEnclosingFunctionName = (node: OxlintJSXOpeningElementNode): string | undefined => {
	let current: OxlintGenericNode | undefined = getParentNode(node)
	while (current !== undefined) {
		if (current.type === "FunctionDeclaration") {
			const id = current["id"]
			if (isNode(id) && id.type === "Identifier" && typeof id["name"] === "string") {
				return id["name"]
			}
		}
		if (current.type === "VariableDeclarator") {
			const id = current["id"]
			if (isNode(id) && id.type === "Identifier" && typeof id["name"] === "string") {
				return id["name"]
			}
		}
		current = getParentNode(current)
	}
	return undefined
}

const isInsideCreateRouteCall = (node: OxlintJSXOpeningElementNode): boolean => {
	let current: OxlintGenericNode | undefined = getParentNode(node)
	while (current !== undefined) {
		if (isCreateRouteCall(current)) {
			return true
		}
		current = getParentNode(current)
	}
	return false
}

interface RouterShellMountRecord {
	readonly node: OxlintJSXOpeningElementNode
	readonly componentName: string
	readonly enclosingFunctionName: string | undefined
	alreadyReported: boolean
}

const rule: Rule = {
	meta: {
		type: "problem" as const,
		docs: {
			description:
				"Keep the app shell mounted once in RootRouteComponent and forbid keyed remounts on persistent shell slots."
		},
		schema: []
	},
	create(context) {
		const filename = (context.filename ?? "").replaceAll("\\", "/")
		const isRouterFile = filename.endsWith("apps/web/src/router.tsx")
		const isShellCoreFile = filename.endsWith("apps/web/src/AhademyAppShellCore.tsx")

		if (!isRouterFile && !isShellCoreFile) {
			return {}
		}

		if (isRouterFile) {
			const leafRouteComponentNames = new Set<string>()
			const routerShellMounts: Array<RouterShellMountRecord> = []

			return {
				CallExpression(node) {
					if (!isCreateRouteCall(node)) {
						return
					}
					const firstArg = node.arguments[0]
					if (!isNode(firstArg) || firstArg.type !== "ObjectExpression") {
						return
					}
					const props = firstArg["properties"]
					if (!Array.isArray(props)) {
						return
					}
					for (const prop of props) {
						if (!isNode(prop) || prop.type !== "Property") {
							continue
						}
						if (getPropertyKeyName(prop) !== "component") {
							continue
						}
						const value = prop["value"]
						if (isNode(value) && value.type === "Identifier" && typeof value["name"] === "string") {
							leafRouteComponentNames.add(value["name"])
						}
					}
				},
				JSXOpeningElement(node) {
					if (node.name.type !== "JSXIdentifier") {
						return
					}
					const componentName = node.name.name
					if (!SHELL_COMPONENT_NAMES.has(componentName)) {
						return
					}
					const enclosingFunctionName = findEnclosingFunctionName(node)
					const inCreateRoute = isInsideCreateRouteCall(node)
					let alreadyReported = false
					if (inCreateRoute) {
						alreadyReported = true
						context.report({
							node,
							message: `Do not mount <${componentName}> inside createRoute(); mount the app shell once in RootRouteComponent so child route changes never remount app chrome.`
						})
					}
					routerShellMounts.push({
						node,
						componentName,
						enclosingFunctionName,
						alreadyReported
					})
				},
				"Program:exit"() {
					let routeLayoutMountCount = 0
					let wrapperInternalMountCount = 0

					for (const mount of routerShellMounts) {
						if (
							!mount.alreadyReported &&
							mount.enclosingFunctionName !== undefined &&
							leafRouteComponentNames.has(mount.enclosingFunctionName)
						) {
							mount.alreadyReported = true
							context.report({
								node: mount.node,
								message: `Do not mount <${mount.componentName}> inside leaf route component ${mount.enclosingFunctionName}; mount the app shell once in RootRouteComponent.`
							})
						}

						if (mount.enclosingFunctionName === "RoutedAhademyShell") {
							wrapperInternalMountCount += 1
							if (wrapperInternalMountCount > 1 && !mount.alreadyReported) {
								mount.alreadyReported = true
								context.report({
									node: mount.node,
									message: `Mount at most one app shell inside RoutedAhademyShell; found duplicate <${mount.componentName}>.`
								})
							}
						} else {
							routeLayoutMountCount += 1
							if (routeLayoutMountCount > 1 && !mount.alreadyReported) {
								mount.alreadyReported = true
								context.report({
									node: mount.node,
									message: `Mount the app shell at most once in apps/web/src/router.tsx (inside RootRouteComponent); found duplicate <${mount.componentName}>.`
								})
							}
						}
					}
				}
			}
		}

		return {
			JSXOpeningElement(node) {
				const attributes = node.attributes
				if (!Array.isArray(attributes)) {
					return
				}
				let keyAttr: OxlintGenericNode | undefined
				let dataSlotAttr: OxlintGenericNode | undefined
				for (const attr of attributes) {
					if (!isNode(attr) || attr.type !== "JSXAttribute") {
						continue
					}
					const attrName = attr["name"]
					if (!isNode(attrName) || attrName.type !== "JSXIdentifier") {
						continue
					}
					if (attrName["name"] === "key") {
						keyAttr = attr
					} else if (attrName["name"] === "data-slot") {
						dataSlotAttr = attr
					}
				}
				if (keyAttr === undefined || dataSlotAttr === undefined) {
					return
				}
				const slotValues: Array<string> = []
				collectStringValues(dataSlotAttr["value"], slotValues)
				const matchedSlot = slotValues.find((slot) => PERSISTENT_SHELL_SLOTS.has(slot))
				if (matchedSlot !== undefined) {
					context.report({
						node: keyAttr,
						message: `Do not pass a key prop to persistent shell slot "${matchedSlot}"; keyed remounts destroy DOM identity and reset sidebar/chrome state on route changes.`
					})
				}
			}
		}
	}
}

export default rule
