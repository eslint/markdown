/**
 * @fileoverview Rule to prevent bare URLs in Markdown.
 * @author xbinaryx
 */

/*
 * Here's a note on how the approach (algorithm) works:
 *
 * - When entering an `Html` node that is a child of a `Heading`, `Paragraph` or `TableCell`,
 *   we check whether it is an opening, closing, or self-closing tag.
 *   Opening tags are pushed onto `openTags`, each collecting any `Link` nodes seen while open.
 *   Self-closing tags (such as `<br />`) are ignored because they do not wrap subsequent content.
 *   When a closing tag matches an open tag on the stack, that tag (and any nested tags/links inside it)
 *   is popped and discarded.
 *
 * - When entering a `Link` node that is a child of a `Heading`, `Paragraph` or `TableCell`,
 *   we store it in the innermost open tag if `openTags` is non-empty, or directly in `linkNodes` otherwise.
 *
 * - When exiting a `Heading`, `Paragraph` or `TableCell`, any links left in unclosed `openTags`
 *   are flushed into `linkNodes` (ex. `<br> ... <br>`).
 *
 * - When exiting a `root` node, we report all `Link` nodes for bare URLs.
 */

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @import { Link, Html } from "mdast";
 * @import { MarkdownRuleDefinition } from "../types.js";
 * @typedef {"bareUrl"} NoBareUrlsMessageIds
 * @typedef {[]} NoBareUrlsOptions
 * @typedef {MarkdownRuleDefinition<{ RuleOptions: NoBareUrlsOptions, MessageIds: NoBareUrlsMessageIds }>} NoBareUrlsRuleDefinition
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const htmlTagNamePattern =
	/^<(?<closing>\/)?(?<tagName>[A-Za-z][A-Za-z0-9-]*)/u;
const linkTextSpecialCharacterPattern = /[[\]\\*_~`$&|]/gu;
const linkDestinationSpecialCharacterPattern = /[\\()&|]/gu;

/**
 * Parses an HTML tag to extract its name, closing status, and self-closing status.
 * @param {string} tagText The HTML tag text to parse.
 * @returns {{ name: string, isClosing: boolean, isSelfClosing: boolean } | null} Object containing tag metadata, or null if not a valid tag.
 */
function parseHtmlTag(tagText) {
	const match = htmlTagNamePattern.exec(tagText);

	if (!match) {
		return null;
	}

	const isClosing = Boolean(match.groups.closing);

	return {
		name: match.groups.tagName.toLowerCase(),
		isClosing,
		isSelfClosing: !isClosing && tagText.endsWith("/>"),
	};
}

//-----------------------------------------------------------------------------
// Rule Definition
//-----------------------------------------------------------------------------

export default /** @satisfies {NoBareUrlsRuleDefinition} */ ({
	meta: {
		type: "problem",
		languages: ["markdown/gfm"],

		docs: {
			recommended: false,
			description: "Disallow bare URLs",
			dialects: ["GFM"],
			url: "https://github.com/eslint/markdown/blob/main/docs/rules/no-bare-urls.md",
		},

		fixable: "code",

		messages: {
			bareUrl:
				"Unexpected bare URL. Use autolink (<URL>) or link ([text](URL)) instead.",
		},
	},

	create(context) {
		const { sourceCode } = context;

		/**
		 * This array is used to store all `Link` nodes for the final report.
		 * @type {Array<Link>}
		 */
		const linkNodes = [];

		/**
		 * Stack of currently open HTML tags and any `Link` nodes encountered inside each.
		 * @type {Array<{ name: string, linkNodes: Array<Link> }>}
		 */
		const openTags = [];

		/**
		 * Counts of currently open HTML tags by name so unmatched closing tags exit in O(1).
		 * @type {Map<string, number>}
		 */
		const openTagCounts = new Map();

		/**
		 * Flushes any links inside unclosed HTML tags into `linkNodes` and clears the stack.
		 * @returns {void}
		 */
		function flushOpenTags() {
			for (const tag of openTags) {
				linkNodes.push(...tag.linkNodes);
			}
			openTags.length = 0;
			openTagCounts.clear();
		}

		return {
			":matches(heading, paragraph, tableCell) html"(
				/** @type {Html} */ node,
			) {
				const tagInfo = parseHtmlTag(node.value);

				if (!tagInfo || tagInfo.isSelfClosing) {
					return;
				}

				if (!tagInfo.isClosing) {
					openTags.push({ name: tagInfo.name, linkNodes: [] });
					openTagCounts.set(
						tagInfo.name,
						(openTagCounts.get(tagInfo.name) ?? 0) + 1,
					);
					return;
				}

				if (!openTagCounts.get(tagInfo.name)) {
					return;
				}

				while (openTags.length > 0) {
					const { name } = openTags.pop();

					openTagCounts.set(name, openTagCounts.get(name) - 1);

					if (name === tagInfo.name) {
						break;
					}
				}
			},

			":matches(heading, paragraph, tableCell) link"(
				/** @type {Link} */ node,
			) {
				if (openTags.length > 0) {
					openTags.at(-1).linkNodes.push(node);
				} else {
					linkNodes.push(node);
				}
			},

			":matches(heading, paragraph, tableCell):exit"() {
				flushOpenTags();
			},

			"root:exit"() {
				for (const linkNode of linkNodes) {
					const text = sourceCode.getText(linkNode);
					const { url } = linkNode;

					if (
						url === text ||
						url === `http://${text}` ||
						url === `mailto:${text}`
					) {
						context.report({
							node: linkNode,
							messageId: "bareUrl",
							fix(fixer) {
								if (url !== `http://${text}`) {
									return fixer.replaceText(
										linkNode,
										`<${text}>`,
									);
								}

								// GFM parses `www` autolinks with an `http://` URL.
								const escapedLinkText = text.replace(
									linkTextSpecialCharacterPattern,
									"\\$&",
								);
								const escapedLinkDestination = url.replace(
									linkDestinationSpecialCharacterPattern,
									"\\$&",
								);

								return fixer.replaceText(
									linkNode,
									`[${escapedLinkText}](${escapedLinkDestination})`,
								);
							},
						});
					}
				}
			},
		};
	},
});
