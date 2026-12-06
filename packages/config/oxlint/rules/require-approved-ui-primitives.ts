import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly applicationPathMarkers?: ReadonlyArray<string>;
  readonly bannedElements?: ReadonlyArray<string>;
  readonly bannedRoles?: Readonly<Record<string, string>>;
  readonly legacyMaxRoleViolations?: Readonly<Record<string, number>>;
  readonly bannedClassTokens?: ReadonlyArray<string>;
  readonly legacyMaxClassTokenViolations?: Readonly<Record<string, number>>;
  readonly svgIconPathMarkers?: ReadonlyArray<string>;
  readonly excludedSvgIconFiles?: ReadonlyArray<string>;
  readonly legacyMaxSvgIconViolations?: Readonly<Record<string, number>>;
  readonly legacyMaxGroupedRawButtonViolations?: Readonly<Record<string, number>>;
  readonly linkModule?: string;
}

const _identifierName = (node: { readonly name?: string; readonly type: string }) =>
  node.type === "Identifier" ? node.name : undefined;

const findBannedClassTokens = (
  rawClassList: string,
  bannedClassTokens: ReadonlySet<string>,
): ReadonlyArray<string> => {
  const hits: Array<string> = [];
  for (const token of rawClassList.split(/\s+/)) {
    if (token.length === 0) {
      continue;
    }
    const baseToken = (token.split(":").pop() ?? "").replace(/^!|!$/g, "");
    if (bannedClassTokens.has(baseToken)) {
      hits.push(token);
    }
  }
  return hits;
};

const collectStringNodes = (
  node: unknown,
  visit: (text: string, targetNode: unknown) => void,
): void => {
  if (!isNode(node)) {
    return;
  }
  if (node.type === "Literal" && typeof node["value"] === "string") {
    visit(node["value"], node);
    return;
  }
  if (node.type === "TemplateElement") {
    const value = node["value"];
    if (typeof value === "object" && value !== null) {
      const record = value as Record<string, unknown>;
      const text =
        typeof record["cooked"] === "string"
          ? record["cooked"]
          : typeof record["raw"] === "string"
            ? record["raw"]
            : "";
      if (text.length > 0) {
        visit(text, node);
      }
    }
    return;
  }
  if (node.type === "JSXExpressionContainer") {
    collectStringNodes(node["expression"], visit);
    return;
  }
  if (node.type === "TemplateLiteral") {
    const quasis = node["quasis"];
    const expressions = node["expressions"];
    if (Array.isArray(quasis)) {
      for (const q of quasis) {
        collectStringNodes(q, visit);
      }
    }
    if (Array.isArray(expressions)) {
      for (const expr of expressions) {
        collectStringNodes(expr, visit);
      }
    }
    return;
  }
  if (node.type === "ConditionalExpression") {
    collectStringNodes(node["consequent"], visit);
    collectStringNodes(node["alternate"], visit);
    return;
  }
  if (node.type === "LogicalExpression" || node.type === "BinaryExpression") {
    collectStringNodes(node["left"], visit);
    collectStringNodes(node["right"], visit);
    return;
  }
  if (node.type === "CallExpression") {
    const args = node["arguments"];
    if (Array.isArray(args)) {
      for (const arg of args) {
        collectStringNodes(arg, visit);
      }
    }
    return;
  }
  if (node.type === "ArrayExpression") {
    const elements = node["elements"];
    if (Array.isArray(elements)) {
      for (const el of elements) {
        collectStringNodes(el, visit);
      }
    }
  }
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Require app UI to use approved interactive components, @ahademy/ui radius tokens, and import Link from @tanstack/react-router.",
    },
    schema: [
      {
        type: "object",
        properties: {
          applicationPathMarkers: {
            type: "array",
            items: { type: "string" },
          },
          bannedElements: {
            type: "array",
            items: { type: "string" },
          },
          bannedRoles: {
            type: "object",
            additionalProperties: { type: "string" },
          },
          legacyMaxRoleViolations: {
            type: "object",
            additionalProperties: { type: "number" },
          },
          bannedClassTokens: {
            type: "array",
            items: { type: "string" },
          },
          legacyMaxClassTokenViolations: {
            type: "object",
            additionalProperties: { type: "number" },
          },
          svgIconPathMarkers: {
            type: "array",
            items: { type: "string" },
          },
          excludedSvgIconFiles: {
            type: "array",
            items: { type: "string" },
          },
          legacyMaxSvgIconViolations: {
            type: "object",
            additionalProperties: { type: "number" },
          },
          legacyMaxGroupedRawButtonViolations: {
            type: "object",
            additionalProperties: { type: "number" },
          },
          linkModule: { type: "string" },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const filename = (context.filename ?? "").replaceAll("\\", "/");
    const options = (context.options[0] ?? {}) as Options;
    const applicationPathMarkers = options.applicationPathMarkers ?? ["/applications/"];
    const bannedIntrinsicElements = new Set(options.bannedElements ?? ["button", "form"]);
    const bannedRoles = options.bannedRoles ?? {};
    const matchedRoleEntry = Object.entries(options.legacyMaxRoleViolations ?? {}).find(
      ([suffix]) => filename.endsWith(suffix),
    );
    const maxRoleViolations = matchedRoleEntry?.[1] ?? 0;
    let roleViolationCount = 0;
    const bannedClassTokens = new Set(options.bannedClassTokens ?? []);
    const matchedClassTokenEntry = Object.entries(
      options.legacyMaxClassTokenViolations ?? {},
    ).find(([suffix]) => filename.endsWith(suffix));
    const maxClassTokenViolations = matchedClassTokenEntry?.[1] ?? 0;
    let classTokenViolationCount = 0;
    const svgIconPathMarkers = options.svgIconPathMarkers ?? [
      "/apps/web/src/",
      "/packages/ui/src/stem/",
      "/packages/ui/src/components/",
    ];
    const excludedSvgIconFiles = options.excludedSvgIconFiles ?? [
      "packages/ui/src/components/ai-provider-icon.tsx",
      "packages/ui/src/components/ahademy-brand-mark.tsx",
    ];
    const matchedSvgIconEntry = Object.entries(options.legacyMaxSvgIconViolations ?? {}).find(
      ([suffix]) => filename.endsWith(suffix),
    );
    const maxSvgIconViolations = matchedSvgIconEntry?.[1] ?? 0;
    let svgIconViolationCount = 0;
    const matchedGroupedRawButtonEntry = Object.entries(
      options.legacyMaxGroupedRawButtonViolations ?? {},
    ).find(([suffix]) => filename.endsWith(suffix));
    const maxGroupedRawButtonViolations = matchedGroupedRawButtonEntry?.[1] ?? 0;
    let groupedRawButtonViolationCount = 0;
    const checksGroupedRawButtons = !filename.includes("/packages/ui/src/components/");
    let roleGroupDepth = 0;
    const roleGroupStack: Array<boolean> = [];
    const checksSvgIcons =
      svgIconPathMarkers.some((marker) => filename.includes(marker)) &&
      !excludedSvgIconFiles.some((suffix) => filename.endsWith(suffix));
    const linkModule = options.linkModule ?? "next/link";

    if (
      !applicationPathMarkers.some((marker) => filename.includes(marker)) ||
      !filename.endsWith(".tsx")
    ) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value === linkModule) {
          return;
        }

        const importsLink = node.specifiers.some((specifier) => {
          if (specifier.type === "ImportSpecifier") {
            return (
              _identifierName(specifier.imported) === "Link" || specifier.local.name === "Link"
            );
          }

          return specifier.local.name === "Link";
        });

        if (!importsLink) {
          return;
        }

        context.report({
          node,
          message: `Import Link from ${linkModule}.`,
        });
      },
      JSXElement(node: unknown) {
        if (!checksGroupedRawButtons || !isNode(node)) {
          roleGroupStack.push(false);
          return;
        }
        const opening = node["openingElement"];
        const attrs = isNode(opening) ? opening["attributes"] : undefined;
        let opensRoleGroup = false;
        if (Array.isArray(attrs)) {
          for (const attr of attrs) {
            if (
              isNode(attr) &&
              attr.type === "JSXAttribute" &&
              isNode(attr["name"]) &&
              attr["name"].type === "JSXIdentifier" &&
              attr["name"]["name"] === "role" &&
              isNode(attr["value"]) &&
              attr["value"].type === "Literal" &&
              attr["value"]["value"] === "group"
            ) {
              opensRoleGroup = true;
              break;
            }
          }
        }
        roleGroupStack.push(opensRoleGroup);
        if (opensRoleGroup) {
          roleGroupDepth += 1;
        }
      },
      "JSXElement:exit"() {
        const closedGroup = roleGroupStack.pop();
        if (closedGroup) {
          roleGroupDepth -= 1;
        }
      },
      JSXOpeningElement(node) {
        if (bannedClassTokens.size > 0 && Array.isArray(node.attributes)) {
          for (const attr of node.attributes) {
            if (
              attr.type === "JSXAttribute" &&
              "name" in attr &&
              typeof attr.name === "object" &&
              attr.name !== null &&
              "type" in attr.name &&
              attr.name.type === "JSXIdentifier" &&
              "name" in attr.name &&
              attr.name.name === "className"
            ) {
              collectStringNodes(attr["value"], (text, targetNode) => {
                for (const hit of findBannedClassTokens(text, bannedClassTokens)) {
                  classTokenViolationCount += 1;
                  if (classTokenViolationCount > maxClassTokenViolations) {
                    context.report({
                      node: targetNode,
                      message: `Avoid "${hit}" in app UI; use @ahademy/ui tokens (rounded, rounded-sm, rounded-full for dots/avatars, and elevate / elevate-muted / elevate-primary for shadows) to match packages/ui.`,
                    });
                  }
                }
              });
            }
          }
        }

        if (node.name.type !== "JSXIdentifier") {
          return;
        }

        const isIntrinsicElement =
          node.name.name.length > 0 && node.name.name[0] === node.name.name[0]?.toLowerCase();
        if (node.name.name === "svg" && checksSvgIcons && Array.isArray(node.attributes)) {
          let has24x24ViewBox = false;
          let hasCurrentColorStroke = false;
          for (const attr of node.attributes) {
            if (
              attr.type === "JSXAttribute" &&
              "name" in attr &&
              typeof attr.name === "object" &&
              attr.name !== null &&
              "type" in attr.name &&
              attr.name.type === "JSXIdentifier" &&
              "name" in attr.name &&
              "value" in attr &&
              isNode(attr["value"]) &&
              attr["value"].type === "Literal" &&
              typeof attr["value"]["value"] === "string"
            ) {
              if (attr.name.name === "viewBox" && attr["value"]["value"].trim() === "0 0 24 24") {
                has24x24ViewBox = true;
              }
              if (
                attr.name.name === "stroke" &&
                attr["value"]["value"].trim() === "currentColor"
              ) {
                hasCurrentColorStroke = true;
              }
            }
          }
          if (has24x24ViewBox && hasCurrentColorStroke) {
            svgIconViolationCount += 1;
            if (svgIconViolationCount > maxSvgIconViolations) {
              context.report({
                node: node.name,
                message:
                  "Use an icon from lucide-react instead of pasting raw 24x24 currentColor <svg> markup in app or UI components.",
              });
            }
          }
        }
        if (isIntrinsicElement && Array.isArray(node.attributes)) {
          for (const attr of node.attributes) {
            if (
              attr.type === "JSXAttribute" &&
              "name" in attr &&
              typeof attr.name === "object" &&
              attr.name !== null &&
              "type" in attr.name &&
              attr.name.type === "JSXIdentifier" &&
              "name" in attr.name &&
              attr.name.name === "role" &&
              "value" in attr &&
              isNode(attr["value"]) &&
              attr["value"].type === "Literal" &&
              typeof attr["value"]["value"] === "string"
            ) {
              const roleName = attr["value"]["value"];
              const replacement = bannedRoles[roleName];
              if (replacement !== undefined) {
                roleViolationCount += 1;
                if (roleViolationCount > maxRoleViolations) {
                  context.report({
                    node: attr,
                    message: `Avoid hand-rolling role="${roleName}" on <${node.name.name}>; use ${replacement} instead.`,
                  });
                }
              }
            }
          }
        }

        if (node.name.name === "input" && Array.isArray(node.attributes)) {
          for (const attr of node.attributes) {
            if (
              attr.type === "JSXAttribute" &&
              "name" in attr &&
              typeof attr.name === "object" &&
              attr.name !== null &&
              "type" in attr.name &&
              attr.name.type === "JSXIdentifier" &&
              "name" in attr.name &&
              attr.name.name === "type" &&
              "value" in attr
            ) {
              let hasCheckboxType = false;
              collectStringNodes(attr["value"], (text) => {
                if (text.trim().toLowerCase() === "checkbox") {
                  hasCheckboxType = true;
                }
              });
              if (hasCheckboxType) {
                context.report({
                  node: attr,
                  message:
                    'Use Checkbox from @ahademy/ui instead of native <input type="checkbox"> in app UI.',
                });
              }
            }
          }
        }

        if (node.name.name === "Card" && Array.isArray(node.attributes)) {
          for (const attr of node.attributes) {
            if (
              attr.type === "JSXAttribute" &&
              "name" in attr &&
              typeof attr.name === "object" &&
              attr.name !== null &&
              "type" in attr.name &&
              attr.name.type === "JSXIdentifier" &&
              "name" in attr.name &&
              (attr.name.name === "className" || attr.name.name === "style")
            ) {
              context.report({
                node: attr,
                message:
                  "Do not override <Card> styling via className or style; use the canonical Card component styling.",
              });
            }
          }
          return;
        }

        if (node.name.name === "button" && checksGroupedRawButtons && roleGroupDepth > 0) {
          groupedRawButtonViolationCount += 1;
          if (groupedRawButtonViolationCount > maxGroupedRawButtonViolations) {
            context.report({
              node: node.name,
              message:
                'Use Button / ButtonGroup / ToggleButton from @ahademy/ui instead of raw <button> inside role="group".',
            });
          }
        }

        if (!bannedIntrinsicElements.has(node.name.name)) {
          return;
        }

        context.report({
          node: node.name,
          message: `Use an approved design-system component instead of <${node.name.name}>.`,
        });
      },
      "Program:exit"(node) {
        if (matchedRoleEntry !== undefined && roleViolationCount < matchedRoleEntry[1]) {
          context.report({
            node,
            message: `${matchedRoleEntry[0]} has ${roleViolationCount} role violations, below legacy ceiling ${matchedRoleEntry[1]}; tighten legacyMaxRoleViolations.`,
          });
        }
        if (
          matchedClassTokenEntry !== undefined &&
          classTokenViolationCount < matchedClassTokenEntry[1]
        ) {
          context.report({
            node,
            message: `${matchedClassTokenEntry[0]} has ${classTokenViolationCount} banned class token violations, below legacy ceiling ${matchedClassTokenEntry[1]}; tighten legacyMaxClassTokenViolations.`,
          });
        }
        if (matchedSvgIconEntry !== undefined && svgIconViolationCount < matchedSvgIconEntry[1]) {
          context.report({
            node,
            message: `${matchedSvgIconEntry[0]} has ${svgIconViolationCount} raw 24x24 currentColor <svg> violations, below legacy ceiling ${matchedSvgIconEntry[1]}; tighten legacyMaxSvgIconViolations.`,
          });
        }
        if (
          matchedGroupedRawButtonEntry !== undefined &&
          groupedRawButtonViolationCount < matchedGroupedRawButtonEntry[1]
        ) {
          context.report({
            node,
            message: `${matchedGroupedRawButtonEntry[0]} has ${groupedRawButtonViolationCount} grouped raw <button> violations, below legacy ceiling ${matchedGroupedRawButtonEntry[1]}; tighten legacyMaxGroupedRawButtonViolations.`,
          });
        }
      },
    };
  },
};

export default rule;
