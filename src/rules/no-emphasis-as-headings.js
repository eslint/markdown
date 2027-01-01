/**
 * @fileoverview Rule to disallow using emphasis or strong as headings.
 * @author lumir(lumirlumir)
 */

//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import { stripHtmlComments } from "../util.js";

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @import { Emphasis, Strong, Text } from "mdast";
 * @import { MarkdownRuleDefinition } from "../types.js";
 * @typedef {"noEmphasisAsHeadings"} NoEmphasisAsHeadingsMessageIds
 * @typedef {[{ punctuation?: string[] }]} NoEmphasisAsHeadingsOptions
 * @typedef {MarkdownRuleDefinition<{ RuleOptions: NoEmphasisAsHeadingsOptions, MessageIds: NoEmphasisAsHeadingsMessageIds }>} NoEmphasisAsHeadingsRuleDefinition
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const leadingOrTrailingWhitespacePattern = /^[ \t\r\n]+|[ \t\r\n]+$/gu;
const nonWhitespacePattern = /[^ \t\r\n]/u;
const emphasisSelector = "root > paragraph > :matches(emphasis, strong)";

//-----------------------------------------------------------------------------
// Rule Definition
//-----------------------------------------------------------------------------

export default /** @satisfies {NoEmphasisAsHeadingsRuleDefinition} */ ({
	meta: {
		type: "problem",
		languages: ["markdown/commonmark", "markdown/gfm"],

		docs: {
			recommended: false,
			description: "Disallow using emphasis or strong as headings",
			dialects: ["CommonMark", "GFM"],
			url: "https://github.com/eslint/markdown/blob/main/docs/rules/no-emphasis-as-headings.md",
		},

		messages: {
			noEmphasisAsHeadings:
				"Unexpected emphasis or strong used as a heading.",
		},

		schema: [
			{
				type: "object",
				properties: {
					punctuation: {
						type: "array",
						items: {
							type: "string",
							minLength: 1,
							maxLength: 1,
						},
						uniqueItems: true,
					},
				},
				additionalProperties: false,
			},
		],

		defaultOptions: [
			{
				punctuation: [
					".",
					",",
					";",
					":",
					"!",
					"?",
					"。",
					"\uFF0C", // `，`
					"\uFF1B", // `；`
					"\uFF1A", // `：`
					"\uFF01", // `！`
					"\uFF1F", // `？`
				],
			},
		],
	},

	create(context) {
		const { sourceCode } = context;
		const [{ punctuation }] = context.options;
		const checkedParagraphs = new WeakSet();

		/** @type {string | null} */
		let lastText = null;

		return {
			[emphasisSelector]() {
				lastText = null;
			},

			[`${emphasisSelector} text`](/** @type {Text} */ { value }) {
				if (lastText !== null || nonWhitespacePattern.test(value)) {
					lastText = value;
				}
			},

			// Do not intentionally reset `lastText` for
			// `html`, `image`, `imageReference`, or `linkReference` nodes.
			[`${emphasisSelector} :matches(footnoteReference, inlineCode, inlineMath)`]() {
				// These nodes are content, but their punctuation is ignored.
				lastText = "";
			},

			[`${emphasisSelector}:exit`](
				/** @type {Emphasis | Strong} */ node,
			) {
				const paragraph = sourceCode.getParent(node);

				if (
					checkedParagraphs.has(paragraph) ||
					lastText === null ||
					paragraph.position.start.line !==
						paragraph.position.end.line ||
					punctuation.some(character => lastText.endsWith(character))
				) {
					return;
				}

				checkedParagraphs.add(paragraph);

				const nodeText = stripHtmlComments(sourceCode.getText(node));
				const paragraphText = paragraph.children
					.map(child =>
						child.type === "text"
							? child.value
							: stripHtmlComments(sourceCode.getText(child)),
					)
					.join("")
					.replace(leadingOrTrailingWhitespacePattern, "");

				// Report only when the whole paragraph is in emphasis or strong.
				// Ignore surrounding HTML comments, spaces, tabs, and line breaks.
				if (nodeText === paragraphText) {
					context.report({
						node,
						messageId: "noEmphasisAsHeadings",
					});
				}
			},
		};
	},
});
