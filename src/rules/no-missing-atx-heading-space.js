/**
 * @fileoverview Rule to ensure there is a space after hash on ATX style headings in Markdown.
 * @author Sweta Tanwar (@SwetaTanwar)
 */

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @import { Heading, Paragraph } from "mdast";
 * @import { MarkdownSourceCode } from "../language/markdown-source-code.js";
 * @import { MarkdownRuleDefinition } from "../types.js";
 * @typedef {"missingSpace"} NoMissingAtxHeadingSpaceMessageIds
 * @typedef {[{ checkClosedHeadings?: boolean }]} NoMissingAtxHeadingSpaceOptions
 * @typedef {MarkdownRuleDefinition<{ RuleOptions: NoMissingAtxHeadingSpaceOptions, MessageIds: NoMissingAtxHeadingSpaceMessageIds }>} NoMissingAtxHeadingSpaceRuleDefinition
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const leadingAtxHeadingHashPattern =
	/(?:^|(?<=[\r\n]))(?<hashes>#{1,6})(?:[^# \t]|$)/gu;
const trailingAtxHeadingHashPattern =
	/(?<![ \t])(?<spaces>[ \t]*)(?<=(?<!\\)(?:\\{2})*)(?<hashes>#+)[ \t]*$/u;

/**
 * Returns the text of a node with non-text inline children masked out.
 * @param {Heading | Paragraph} node The node to get masked text for.
 * @param {MarkdownSourceCode} sourceCode The source code object.
 * @returns {string} The masked text.
 */
function getMaskedText(node, sourceCode) {
	const text = sourceCode.getText(node);

	if (!text.includes("#")) {
		return text;
	}

	const nodeStartOffset = node.position.start.offset;
	let maskedText = "";
	let lastOffset = 0;

	for (const child of node.children) {
		if (
			child.type === "text" ||
			child.type === "break" ||
			!child.position
		) {
			continue;
		}

		const [startOffset, endOffset] = sourceCode.getRange(child);
		const start = startOffset - nodeStartOffset;
		const end = endOffset - nodeStartOffset;

		maskedText += text.slice(lastOffset, start) + "x".repeat(end - start);
		lastOffset = end;
	}

	return lastOffset === 0 ? text : maskedText + text.slice(lastOffset);
}

//-----------------------------------------------------------------------------
// Rule Definition
//-----------------------------------------------------------------------------

export default /** @satisfies {NoMissingAtxHeadingSpaceRuleDefinition} */ ({
	meta: {
		type: "problem",
		languages: ["markdown/commonmark", "markdown/gfm"],

		docs: {
			recommended: true,
			description:
				"Disallow headings without a space after the hash characters",
			dialects: ["CommonMark", "GFM"],
			url: "https://github.com/eslint/markdown/blob/main/docs/rules/no-missing-atx-heading-space.md",
		},

		fixable: "whitespace",

		messages: {
			missingSpace:
				"Missing space {{position}} hash(es) on ATX style heading.",
		},

		schema: [
			{
				type: "object",
				properties: {
					checkClosedHeadings: {
						type: "boolean",
					},
				},
				additionalProperties: false,
			},
		],

		defaultOptions: [{ checkClosedHeadings: false }],
	},

	create(context) {
		const { sourceCode } = context;
		const [{ checkClosedHeadings }] = context.options;

		return {
			heading(node) {
				if (!checkClosedHeadings) {
					return;
				}

				const text = getMaskedText(node, sourceCode);
				const match = trailingAtxHeadingHashPattern.exec(text);

				if (match === null || match.index === 0) {
					return;
				}

				const { spaces, hashes } = match.groups;

				if (spaces.length > 0) {
					return;
				}

				const startOffset = node.position.start.offset + match.index;
				const endOffset = startOffset + hashes.length;

				context.report({
					loc: {
						start: sourceCode.getLocFromIndex(startOffset - 1),
						end: sourceCode.getLocFromIndex(endOffset),
					},
					messageId: "missingSpace",
					data: { position: "before" },
					fix(fixer) {
						return fixer.insertTextBeforeRange(
							[startOffset, startOffset + 1],
							" ",
						);
					},
				});
			},

			paragraph(node) {
				const text = getMaskedText(node, sourceCode);

				/** @type {RegExpExecArray | null} */
				let match;

				while (
					(match = leadingAtxHeadingHashPattern.exec(text)) !== null
				) {
					const { hashes } = match.groups;
					const startOffset =
						node.position.start.offset + match.index;
					const endOffset = startOffset + hashes.length;

					context.report({
						loc: {
							start: sourceCode.getLocFromIndex(startOffset),
							end: sourceCode.getLocFromIndex(endOffset + 1),
						},
						messageId: "missingSpace",
						data: { position: "after" },
						fix(fixer) {
							return fixer.insertTextAfterRange(
								[endOffset - 1, endOffset],
								" ",
							);
						},
					});
				}
			},
		};
	},
});
