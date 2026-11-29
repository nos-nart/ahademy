import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

const TRACKED_UNION_TAGS = new Set([
  "MultipleChoiceQuestion",
  "TrueFalseClusterQuestion",
  "ShortResponseQuestion",
  "MultipleChoiceAnswer",
  "TrueFalseClusterAnswer",
  "ShortResponseAnswer",
  "BarModelManipulative",
  "BalanceScaleManipulative",
  "ParameterSandboxManipulative",
  "LogicTileSorterManipulative",
  "math-2d",
  "math-3d",
  "chem-2d",
  "bio-diagram",
  "cs-graph",
  "variation-table",
  "logic-tree",
  "data-chart",
  "physics-diagram",
  "chem-diagram",
]);

const EQUALITY_OPERATORS = new Set(["===", "!==", "==", "!="]);

const isTagMemberAccess = (node: unknown): boolean => {
  if (!isNode(node)) {
    return false;
  }
  if (node.type === "ChainExpression") {
    return isTagMemberAccess(node["expression"]);
  }
  if (node.type !== "MemberExpression" || node["computed"] === true) {
    return false;
  }
  const property = node["property"];
  return isNode(property) && property.type === "Identifier" && property["name"] === "_tag";
};

const getTrackedTagLiteral = (node: unknown): string | undefined => {
  if (!isNode(node) || node.type !== "Literal" || typeof node["value"] !== "string") {
    return undefined;
  }
  return TRACKED_UNION_TAGS.has(node["value"]) ? node["value"] : undefined;
};

const isTestFilename = (filename: string): boolean =>
  filename.includes("/test/") ||
  filename.endsWith(".test.ts") ||
  filename.endsWith(".test.tsx");

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Require exhaustive Schema.toTaggedUnion('_tag') .match(...) branching over ExamQuestion, ExamQuestionAnswer, and InteractiveLabBlock.",
    },
  },
  create(context) {
    const filename = (context.filename ?? "").replaceAll("\\", "/");
    if (isTestFilename(filename)) {
      return {};
    }

    return {
      BinaryExpression(node) {
        if (!EQUALITY_OPERATORS.has(node.operator)) {
          return;
        }
        const leftTag = getTrackedTagLiteral(node.left);
        const rightTag = getTrackedTagLiteral(node.right);
        const matchedTag =
          leftTag !== undefined && isTagMemberAccess(node.right)
            ? leftTag
            : rightTag !== undefined && isTagMemberAccess(node.left)
              ? rightTag
              : undefined;

        if (matchedTag !== undefined) {
          context.report({
            node,
            message: `Branch over "${matchedTag}" using Schema.toTaggedUnion("_tag") .match(...) instead of raw ._tag comparison.`,
          });
        }
      },
      SwitchCase(node) {
        const matchedTag = getTrackedTagLiteral(node.test);
        if (matchedTag === undefined) {
          return;
        }
        const parent = isNode(node.parent) ? node.parent : undefined;
        if (parent?.type === "SwitchStatement" && isTagMemberAccess(parent["discriminant"])) {
          context.report({
            node,
            message: `Branch over "${matchedTag}" using Schema.toTaggedUnion("_tag") .match(...) instead of switch on ._tag.`,
          });
        }
      },
    };
  },
};

export default rule;
