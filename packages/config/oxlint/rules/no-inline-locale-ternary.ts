import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly allowedJsxAttributes?: ReadonlyArray<string>;
  readonly applicationPathMarkers?: ReadonlyArray<string>;
  readonly legacyMaxViolations?: Readonly<Record<string, number>>;
  readonly legacyMaxVietnameseLiteralViolations?: Readonly<Record<string, number>>;
  readonly forbidVietnameseLiteralsInFiles?: ReadonlyArray<string>;
}

const LOCALE_LITERALS = new Set(["en", "vi"]);
const EQUALITY_OPERATORS = new Set(["===", "!==", "==", "!="]);
const DOMAIN_LABEL_MAP_NAMES = new Set([
  "SUBJECT_VI_LABELS",
  "SUBJECT_EN_LABELS",
  "STAGE_VI_LABELS",
  "STAGE_EN_LABELS",
  "GRADE_TRACK_VI_LABELS",
  "GRADE_TRACK_EN_LABELS",
]);
const VIETNAMESE_DIACRITIC_REGEX =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/iu;

const TERNARY_MESSAGE =
  "Move localized UI copy to messages/vi.json and messages/en.json via useI18n() or use @ahademy/domain formatSubjectLabel, formatStageLabel, or formatGradeOrTrackLabel instead of inline locale ternaries.";

const VIETNAMESE_LITERAL_MESSAGE =
  "Route all Vietnamese copy through messages/vi.json and messages/en.json via useI18n() instead of hardcoded Vietnamese literals in migrated modules.";

const isLocaleIdentifier = (node: unknown): boolean =>
  isNode(node) && node.type === "Identifier" && node.name === "locale";

const isDomainLabelMapLookup = (node: unknown): boolean =>
  isNode(node) &&
  node.type === "MemberExpression" &&
  isNode(node.object) &&
  node.object.type === "Identifier" &&
  typeof node.object.name === "string" &&
  DOMAIN_LABEL_MAP_NAMES.has(node.object.name);

const isLocaleCodeLiteral = (node: unknown): boolean =>
  isNode(node) &&
  node.type === "Literal" &&
  typeof node.value === "string" &&
  LOCALE_LITERALS.has(node.value);

const isLocaleComparison = (node: unknown): boolean => {
  if (!isNode(node) || node.type !== "BinaryExpression") {
    return false;
  }
  if (typeof node.operator !== "string" || !EQUALITY_OPERATORS.has(node.operator)) {
    return false;
  }
  return (
    (isLocaleIdentifier(node.left) && isLocaleCodeLiteral(node.right)) ||
    (isLocaleCodeLiteral(node.left) && isLocaleIdentifier(node.right))
  );
};

const isAllowedJsxAttributeExpression = (
  node: { readonly parent?: unknown },
  allowedAttributes: ReadonlySet<string>,
): boolean => {
  const container = node.parent;
  if (!isNode(container) || container.type !== "JSXExpressionContainer") {
    return false;
  }
  const attribute = container.parent;
  if (!isNode(attribute) || attribute.type !== "JSXAttribute") {
    return false;
  }
  const attrName = attribute.name;
  return (
    isNode(attrName) &&
    attrName.type === "JSXIdentifier" &&
    typeof attrName.name === "string" &&
    allowedAttributes.has(attrName.name)
  );
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Disallow inline locale === 'en' / 'vi' UI copy ternaries in favor of Paraglide messages and @ahademy/domain label formatters.",
    },
    schema: [
      {
        type: "object",
        properties: {
          applicationPathMarkers: {
            type: "array",
            items: { type: "string" },
          },
          legacyMaxViolations: {
            type: "object",
            additionalProperties: { type: "number" },
          },
          legacyMaxVietnameseLiteralViolations: {
            type: "object",
            additionalProperties: { type: "number" },
          },
          forbidVietnameseLiteralsInFiles: {
            type: "array",
            items: { type: "string" },
          },
          allowedJsxAttributes: {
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
    const applicationPathMarkers = options.applicationPathMarkers ?? ["/apps/web/src/"];
    const legacyMaxViolations = options.legacyMaxViolations ?? {};
    const legacyMaxViLiteralViolations =
      options.legacyMaxVietnameseLiteralViolations ?? {};
    const forbidVietnameseLiteralsInFiles = options.forbidVietnameseLiteralsInFiles ?? [];
    const allowedAttributes = new Set(options.allowedJsxAttributes ?? ["variant"]);

    if (
      filename.includes("/paraglide/") ||
      (!filename.endsWith(".ts") && !filename.endsWith(".tsx")) ||
      !applicationPathMarkers.some((marker) => filename.includes(marker))
    ) {
      return {};
    }

    const matchedCeilingEntry = Object.entries(legacyMaxViolations).find(([suffix]) =>
      filename.endsWith(suffix),
    );
    const legacyCeiling = matchedCeilingEntry?.[1];
    const matchedViLiteralCeilingEntry = Object.entries(legacyMaxViLiteralViolations).find(
      ([suffix]) => filename.endsWith(suffix),
    );
    const legacyViLiteralCeiling = matchedViLiteralCeilingEntry?.[1];
    const forbidsVietnameseLiterals = forbidVietnameseLiteralsInFiles.some((entry) =>
      entry.endsWith("/")
        ? filename.includes(`/${entry}`) || filename.startsWith(entry)
        : filename.endsWith(entry),
    );

    let ternaryViolationCount = 0;
    let viLiteralViolationCount = 0;

    const reportViLiteralIfOverCeiling = (node: unknown) => {
      viLiteralViolationCount += 1;
      if (
        legacyViLiteralCeiling !== undefined &&
        viLiteralViolationCount <= legacyViLiteralCeiling
      ) {
        return;
      }
      context.report({
        node,
        message:
          legacyViLiteralCeiling !== undefined
            ? `${VIETNAMESE_LITERAL_MESSAGE} (Exceeded legacy ceiling of ${legacyViLiteralCeiling}.)`
            : VIETNAMESE_LITERAL_MESSAGE,
      });
    };

    return {
      ConditionalExpression(node) {
        if (!isLocaleComparison(node.test)) {
          return;
        }
        if (isAllowedJsxAttributeExpression(node, allowedAttributes)) {
          return;
        }
        const usesDomainLabelMap =
          isDomainLabelMapLookup(node.consequent) || isDomainLabelMapLookup(node.alternate);
        if (usesDomainLabelMap) {
          context.report({
            node,
            message: TERNARY_MESSAGE,
          });
          return;
        }
        ternaryViolationCount += 1;
        if (legacyCeiling !== undefined && ternaryViolationCount <= legacyCeiling) {
          return;
        }
        context.report({
          node,
          message:
            legacyCeiling !== undefined
              ? `${TERNARY_MESSAGE} (Exceeded legacy ceiling of ${legacyCeiling}.)`
              : TERNARY_MESSAGE,
        });
      },
      ...(forbidsVietnameseLiterals
        ? {
            Literal(node) {
              if (typeof node.value === "string" && VIETNAMESE_DIACRITIC_REGEX.test(node.value)) {
                reportViLiteralIfOverCeiling(node);
              }
            },
            TemplateElement(node) {
              const text = node.value.cooked ?? node.value.raw;
              if (VIETNAMESE_DIACRITIC_REGEX.test(text)) {
                reportViLiteralIfOverCeiling(node);
              }
            },
            JSXText(node) {
              if (VIETNAMESE_DIACRITIC_REGEX.test(node.value)) {
                reportViLiteralIfOverCeiling(node);
              }
            },
          }
        : {}),
      "Program:exit"(node) {
        if (legacyCeiling !== undefined && ternaryViolationCount < legacyCeiling) {
          context.report({
            node,
            message: `${matchedCeilingEntry?.[0] ?? filename} has ${ternaryViolationCount} locale ternary violations, below legacy ceiling ${legacyCeiling}; tighten legacyMaxViolations.`,
          });
        }
        if (
          forbidsVietnameseLiterals &&
          legacyViLiteralCeiling !== undefined &&
          viLiteralViolationCount < legacyViLiteralCeiling
        ) {
          context.report({
            node,
            message: `${matchedViLiteralCeilingEntry?.[0] ?? filename} has ${viLiteralViolationCount} Vietnamese literal violations, below legacy ceiling ${legacyViLiteralCeiling}; tighten legacyMaxVietnameseLiteralViolations.`,
          });
        }
      },
    };
  },
};

export default rule;
