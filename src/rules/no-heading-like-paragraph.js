/**
 * @fileoverview Rule to disallow paragraphs that look like ATX headings in Markdown.
 * @author Gaic4o
 */

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @import { FootnoteDefinition, Html, Image, ImageReference, InlineCode, Link, LinkReference, Paragraph, Parents } from "mdast";
 * @import { MarkdownSourceCode } from "../language/markdown-source-code.js";
 * @import { InlineMath } from "mdast-util-math";
 * @import { MarkdownRuleDefinition } from "../types.js";
 * @typedef {"headingLikeParagraph" | "useMaxDepthHashes" | "escapeLeadingHash"} NoHeadingLikeParagraphMessageIds
 * @typedef {[]} NoHeadingLikeParagraphOptions
 * @typedef {MarkdownRuleDefinition<{ RuleOptions: NoHeadingLikeParagraphOptions, MessageIds: NoHeadingLikeParagraphMessageIds }>} NoHeadingLikeParagraphRuleDefinition
 * @typedef {string} ContainerPrefix Either ">" for a block quote or the required spaces for an indented container.
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

/** Matches a line of text. U+2028 and U+2029 aren't line endings in Markdown, so the `m` flag can't be used instead. */
const linePattern = /(?<=^|\r\n|[\r\n])[^\r\n]*/gu;

/** Matches seven or more hash characters followed by a space, a tab, or the end of the line, like the opening sequence of an ATX heading. */
const headingLikeParagraphPattern = /^(?<hashes>#{7,})(?=[ \t]|$)/u;

/** A block quote marker includes at most one space after the angle bracket. */
const quotePattern = / {0,3}> ?/uy;

/** List marker and padding, measured after expanding tabs. */
const listItemMarkerPattern = / {0,3}(?:[*+-]|\d{1,9}[.)])( {1,4}(?=[^ ]))?/uy;

/** The width of a tab stop. */
const tabSize = 4;

/** The columns of indentation a continuation line needs to stay inside a footnote definition. */
const footnoteDefinitionIndent = 4;

/** The longest opening sequence an ATX heading allows. */
const maxDepthHashes = "######";

/** The character that replaces masked source text. It isn't whitespace, `>`, or `#`, so a masked range can't be taken for a container prefix or an opening sequence. */
const maskCharacter = "\uFFFD";

/**
 * Expands tabs for column calculations only. Report ranges use the original text.
 * @param {string} text The text to measure.
 * @returns {string} The text with tabs expanded to the next tab stop.
 */
function expandTabs(text) {
	let extra = 0;

	return text.replaceAll("\t", (_, index) => {
		const width = tabSize - ((index + extra) % tabSize);

		extra += width - 1;
		return " ".repeat(width);
	});
}

/**
 * Stops at the first missing container. On a lazy continuation line, any
 * remaining indentation counts toward the heading's three-column limit.
 * @param {string} text A line or its leading whitespace and markers, with tabs expanded.
 * @param {ContainerPrefix[]} prefixes The prefixes in nesting order.
 * @returns {number} The first column after the matched prefixes.
 */
function skipPrefixes(text, prefixes) {
	let column = 0;

	for (const prefix of prefixes) {
		if (prefix === ">") {
			quotePattern.lastIndex = column;
			if (!quotePattern.test(text)) {
				break;
			}
			column = quotePattern.lastIndex;
		} else if (text.startsWith(prefix, column)) {
			column += prefix.length;
		} else {
			break;
		}
	}

	return column;
}

/**
 * Collects continuation prefixes from the outermost container inward. Measure
 * each list marker relative to its enclosing containers on the marker's line.
 * @param {Paragraph} node The paragraph to check.
 * @param {MarkdownSourceCode} sourceCode The source code.
 * @returns {ContainerPrefix[]} The prefixes in nesting order.
 */
function getContainerPrefixes(node, sourceCode) {
	const ancestors = sourceCode.getAncestors(node);
	/** @type {ContainerPrefix[]} */
	const prefixes = [];
	let line = 0;
	let column = 0;
	let text = "";

	for (const ancestor of ancestors) {
		if (
			ancestor.type !== "blockquote" &&
			ancestor.type !== "listItem" &&
			ancestor.type !== "footnoteDefinition"
		) {
			continue;
		}

		const start = ancestor.position.start;

		if (start.line !== line) {
			line = start.line;
			text = expandTabs(sourceCode.lines[line - 1]);
			column = skipPrefixes(text, prefixes);
		}

		if (ancestor.type === "blockquote") {
			quotePattern.lastIndex = column;
			if (!quotePattern.test(text)) {
				break;
			}
			column = quotePattern.lastIndex;
			prefixes.push(">");
		} else if (ancestor.type === "footnoteDefinition") {
			const definition = /** @type {FootnoteDefinition} */ (ancestor);
			const child = definition.children[0].position.start;

			if (child.line === line) {
				column = expandTabs(
					sourceCode.lines[line - 1].slice(0, child.column - 1),
				).length;
			}
			prefixes.push(" ".repeat(footnoteDefinitionIndent));
		} else {
			listItemMarkerPattern.lastIndex = column;
			const match = listItemMarkerPattern.exec(text);

			if (!match) {
				break;
			}

			const [marker, padding] = match;

			// Empty items and items starting with indented code use one space.
			const width = marker.length + (padding ? 0 : 1);

			prefixes.push(" ".repeat(width));
			column += width;
		}
	}

	return prefixes;
}

//-----------------------------------------------------------------------------
// Rule Definition
//-----------------------------------------------------------------------------

export default /** @satisfies {NoHeadingLikeParagraphRuleDefinition} */ ({
	meta: {
		type: "problem",
		languages: ["markdown/commonmark", "markdown/gfm"],

		docs: {
			description: "Disallow paragraphs that look like ATX headings",
			dialects: ["CommonMark", "GFM"],
			url: "https://github.com/eslint/markdown/blob/main/docs/rules/no-heading-like-paragraph.md",
		},

		hasSuggestions: true,

		messages: {
			headingLikeParagraph:
				"Unexpected paragraph starting with {{count}} hash characters. ATX headings support at most 6.",
			useMaxDepthHashes:
				'Replace "{{hashes}}" with "{{maxDepthHashes}}".',
			escapeLeadingHash: "Escape the leading hash character.",
		},
	},

	create(context) {
		const { sourceCode } = context;

		/** @type {string[]} */
		let buffer;
		/** @type {number} */
		let nodeStartOffset;

		return {
			paragraph(node) {
				/*
				 * Read the raw source text instead of the `value` of the first `text`
				 * child, because `value` already resolves character escapes and character
				 * references. Both `\####### Foo` and `&#35;###### Foo` render as a
				 * paragraph whose text starts with seven hash characters, but in each case
				 * the author escaped the leading hash on purpose.
				 *
				 * Use UTF-16 code units so the buffer stays aligned with source offsets.
				 */
				buffer = sourceCode.getText(node).split("");
				nodeStartOffset = node.position.start.offset;
			},

			"paragraph :matches(html, image, imageReference, inlineCode, link, linkReference, inlineMath)"(
				/** @type {Html | Image | ImageReference | InlineCode | Link | LinkReference | InlineMath} */ node,
			) {
				const [startOffset, endOffset] = sourceCode.getRange(node);

				/*
				 * Mask the content of `html`, `image`, `imageReference`, `inlineCode`,
				 * `link`, `linkReference`, and `inlineMath` nodes, which may span lines.
				 * Hash characters inside them belong to the node rather than to the
				 * paragraph's own text.
				 */
				for (let i = startOffset; i < endOffset; i++) {
					buffer[i - nodeStartOffset] = maskCharacter;
				}
			},

			"paragraph:exit"(node) {
				const maskedText = buffer.join("");
				const { start, end } = node.position;
				const prefixes =
					start.line === end.line
						? []
						: getContainerPrefixes(node, sourceCode);

				const parent = /** @type {Parents} */ (
					sourceCode.getParent(node)
				);
				const followsCheckbox =
					parent.type === "listItem" &&
					typeof parent.checked === "boolean" &&
					parent.children[0] === node;

				// GFM can consume the newline after a checkbox without advancing
				// the paragraph's start line. Its offset then points to the next line.
				const startsOnContinuationLine =
					followsCheckbox &&
					sourceCode.getLocFromIndex(nodeStartOffset).line >
						start.line;

				for (const lineMatch of maskedText.matchAll(linePattern)) {
					let content = lineMatch[0];

					if (lineMatch.index === 0 && !startsOnContinuationLine) {
						if (followsCheckbox) {
							continue;
						}
					} else {
						const [rawPrefix] = /^[ \t>]*/u.exec(content);
						const prefix = expandTabs(rawPrefix);
						const column = skipPrefixes(prefix, prefixes);

						if (!/^ {0,3}$/u.test(prefix.slice(column))) {
							continue;
						}
						content = content.slice(rawPrefix.length);
					}

					const match = headingLikeParagraphPattern.exec(content);

					if (match === null) {
						continue;
					}

					const { hashes } = match.groups;
					const startOffset =
						nodeStartOffset +
						lineMatch.index +
						(lineMatch[0].length - content.length);
					const endOffset = startOffset + hashes.length;

					context.report({
						loc: {
							start: sourceCode.getLocFromIndex(startOffset),
							end: sourceCode.getLocFromIndex(endOffset),
						},
						messageId: "headingLikeParagraph",
						data: { count: hashes.length },
						suggest: [
							{
								messageId: "useMaxDepthHashes",
								data: { hashes, maxDepthHashes },
								fix(fixer) {
									return fixer.replaceTextRange(
										[startOffset, endOffset],
										maxDepthHashes,
									);
								},
							},
							{
								messageId: "escapeLeadingHash",
								fix(fixer) {
									return fixer.insertTextBeforeRange(
										[startOffset, startOffset + 1],
										"\\",
									);
								},
							},
						],
					});
				}
			},
		};
	},
});
