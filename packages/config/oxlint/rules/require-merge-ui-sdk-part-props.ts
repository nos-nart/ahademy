import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

const DIRECT_SPREAD_MESSAGE =
  "Wrap useUiSdkPart props with mergeUiSdkPartProps(part.props, { ... }) instead of spreading part props directly onto JSX elements so className, style, and event handlers compose user-first.";

const SIBLING_ATTR_MESSAGE =
  "Pass className, style, and event handlers inside the second argument to mergeUiSdkPartProps(...) rather than as sibling JSX attributes that overwrite merged props.";

const SYNTHETIC_EVENT_ATTR = /^on[A-Z]/;

const isTestFilename = (filename: string): boolean =>
  filename.includes("/test/") ||
  filename.endsWith(".test.ts") ||
  filename.endsWith(".test.tsx");

const getIdentifierName = (node: unknown): string | undefined =>
  isNode(node) && node.type === "Identifier" && typeof node["name"] === "string"
    ? node["name"]
    : undefined;

const getMemberPropsObjectName = (node: unknown): string | undefined => {
  if (!isNode(node) || node.type !== "MemberExpression" || node["computed"] === true) {
    return undefined;
  }
  const propName = getIdentifierName(node["property"]);
  if (propName !== "props") {
    return undefined;
  }
  return getIdentifierName(node["object"]);
};

const isPartObjectName = (name: string, trackedPartVars: ReadonlySet<string>): boolean =>
  trackedPartVars.has(name) || name === "part" || name.endsWith("Part");

const isTrackedPartPropsExpression = (
  node: unknown,
  trackedPartVars: ReadonlySet<string>,
  trackedPartRestVars: ReadonlySet<string>,
): boolean => {
  if (!isNode(node)) {
    return false;
  }
  if (node.type === "ConditionalExpression") {
    return (
      isTrackedPartPropsExpression(node["consequent"], trackedPartVars, trackedPartRestVars) ||
      isTrackedPartPropsExpression(node["alternate"], trackedPartVars, trackedPartRestVars)
    );
  }
  const identName = getIdentifierName(node);
  if (identName !== undefined && trackedPartRestVars.has(identName)) {
    return true;
  }
  const propsObjName = getMemberPropsObjectName(node);
  return propsObjName !== undefined && isPartObjectName(propsObjName, trackedPartVars);
};

const isMergeUiSdkPartPropsCall = (
  node: unknown,
  mergeFnNames: ReadonlySet<string>,
): boolean => {
  if (!isNode(node)) {
    return false;
  }
  if (node.type === "ConditionalExpression") {
    return (
      isMergeUiSdkPartPropsCall(node["consequent"], mergeFnNames) ||
      isMergeUiSdkPartPropsCall(node["alternate"], mergeFnNames)
    );
  }
  if (node.type !== "CallExpression") {
    return false;
  }
  const calleeName = getIdentifierName(node["callee"]);
  return calleeName !== undefined && mergeFnNames.has(calleeName);
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Require JSX elements binding useUiSdkPart props in packages/ui/src/components/ to compose them via mergeUiSdkPartProps.",
    },
    schema: [],
  },
  create(context) {
    const filename = (context.filename ?? "").replaceAll("\\", "/");
    if (
      !filename.includes("/packages/ui/src/components/") ||
      filename.endsWith("/ui-sdk-primitive.tsx") ||
      isTestFilename(filename) ||
      !filename.endsWith(".tsx")
    ) {
      return {};
    }

    const usePartFnNames = new Set<string>(["useUiSdkPart"]);
    const mergeFnNames = new Set<string>(["mergeUiSdkPartProps"]);
    const trackedPartVars = new Set<string>();
    const trackedPartRestVars = new Set<string>();

    return {
      ImportDeclaration(node) {
        if (typeof node.source.value !== "string" || !node.source.value.includes("ui-sdk-primitive")) {
          return;
        }
        for (const specifier of node.specifiers) {
          if (specifier.type !== "ImportSpecifier" || specifier.imported.type !== "Identifier") {
            continue;
          }
          if (specifier.imported.name === "useUiSdkPart") {
            usePartFnNames.add(specifier.local.name);
          } else if (specifier.imported.name === "mergeUiSdkPartProps") {
            mergeFnNames.add(specifier.local.name);
          }
        }
      },
      CallExpression(node) {
        const calleeName = getIdentifierName(node.callee);
        if (calleeName === undefined || !usePartFnNames.has(calleeName)) {
          return;
        }
        const parent = node.parent;
        if (isNode(parent) && parent.type === "VariableDeclarator") {
          const varName = getIdentifierName(parent["id"]);
          if (varName !== undefined) {
            trackedPartVars.add(varName);
          }
        }
      },
      MemberExpression(node) {
        const propsObjName = getMemberPropsObjectName(node);
        if (propsObjName === undefined || !isPartObjectName(propsObjName, trackedPartVars)) {
          return;
        }
        const parent = node.parent;
        if (!isNode(parent) || parent.type !== "VariableDeclarator") {
          return;
        }
        const id = parent["id"];
        if (!isNode(id) || id.type !== "ObjectPattern" || !Array.isArray(id["properties"])) {
          return;
        }
        for (const prop of id["properties"]) {
          if (isNode(prop) && prop.type === "RestElement") {
            const restName = getIdentifierName(prop["argument"]);
            if (restName !== undefined) {
              trackedPartRestVars.add(restName);
            }
          }
        }
      },
      JSXOpeningElement(node) {
        if (!Array.isArray(node.attributes)) {
          return;
        }
        let hasMergeCall = false;
        for (const attr of node.attributes) {
          if (!isNode(attr) || attr.type !== "JSXSpreadAttribute") {
            continue;
          }
          const argument = attr["argument"];
          if (isMergeUiSdkPartPropsCall(argument, mergeFnNames)) {
            hasMergeCall = true;
            continue;
          }
          if (isTrackedPartPropsExpression(argument, trackedPartVars, trackedPartRestVars)) {
            context.report({
              node: attr,
              message: DIRECT_SPREAD_MESSAGE,
            });
          }
        }
        if (!hasMergeCall) {
          return;
        }
        for (const attr of node.attributes) {
          if (
            !isNode(attr) ||
            attr.type !== "JSXAttribute" ||
            !isNode(attr["name"]) ||
            attr["name"].type !== "JSXIdentifier" ||
            typeof attr["name"]["name"] !== "string"
          ) {
            continue;
          }
          const attrName = attr["name"]["name"];
          if (
            attrName === "className" ||
            attrName === "style" ||
            SYNTHETIC_EVENT_ATTR.test(attrName)
          ) {
            context.report({
              node: attr,
              message: SIBLING_ATTR_MESSAGE,
            });
          }
        }
      },
    };
  },
};

export default rule;
