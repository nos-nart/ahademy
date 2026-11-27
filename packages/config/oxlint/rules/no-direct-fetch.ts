import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly allowedFiles?: ReadonlyArray<string>;
}

const message =
  "Do not call or alias fetch directly. Yield HttpClient.HttpClient from effect/http (provided by BrowserHttpClientLive in packages/domain/src/http-client.ts).";

const isGlobalFetchMember = (node: {
  readonly object: { readonly type: string; readonly name?: string };
  readonly property: { readonly type: string; readonly name?: string };
}): boolean =>
  node.property.type === "Identifier" &&
  node.property.name === "fetch" &&
  node.object.type === "Identifier" &&
  (node.object.name === "window" || node.object.name === "globalThis");

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Avoid direct fetch calls; use the existing API client or runtime client service.",
    },
    schema: [
      {
        type: "object",
        properties: {
          allowedFiles: {
            type: "array",
            items: { type: "string" },
          },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const filename = (context.filename ?? "").replaceAll("\\", "/");
    const rawOptions = context.options[0];
    const options: Options =
      typeof rawOptions === "object" && rawOptions !== null ? (rawOptions as Options) : {};
    const allowedFiles = options.allowedFiles ?? [];

    if (allowedFiles.some((allowed) => filename.endsWith(allowed))) {
      return {};
    }

    return {
      CallExpression(node) {
        const callee = node.callee;

        if (callee.type === "Identifier" && callee.name === "fetch") {
          context.report({
            node,
            message,
          });
          return;
        }

        if (callee.type === "MemberExpression" && isGlobalFetchMember(callee)) {
          context.report({
            node,
            message,
          });
        }
      },
      MemberExpression(node) {
        if (!isGlobalFetchMember(node)) {
          return;
        }
        const parent = node.parent;
        if (
          isNode(parent) &&
          parent.type === "CallExpression" &&
          parent.callee === node
        ) {
          return;
        }
        context.report({
          node,
          message,
        });
      },
    };
  },
};

export default rule;
