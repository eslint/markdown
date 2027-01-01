/**
 * @fileoverview Scan HTML fragments in Markdown without building an AST.
 * @author lumir(lumirlumir)
 */

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @typedef {{
 *     onOpenTag?: (name: string, attributes: string, start: number, end: number, selfClosing: boolean) => void,
 *     onCloseTag?: (name: string, start: number, end: number) => void,
 *     onText?: (start: number, end: number) => void,
 *     onComment?: (start: number, end: number) => void
 * }} Handlers
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const whitespace = " \t\n\r\f";
const attributeDelimiters = `${whitespace}"'<>/=`;
const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const tagNameChars = `${letters}0123456789-:`;
/** @see https://spec.commonmark.org/0.31.2/#html-blocks */
const commentStart = "<!--";
/** @see https://spec.commonmark.org/0.31.2/#html-blocks */
const commentEnd = "-->";
/** @see https://spec.commonmark.org/0.31.2/#html-blocks */
const cdataStart = "<![CDATA[";
/** @see https://spec.commonmark.org/0.31.2/#html-blocks */
const cdataEnd = "]]>";
const rawTags = new Set(["script", "style"]);
const voidTags = new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"keygen",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr",
]);

//-----------------------------------------------------------------------------
// Exports
//-----------------------------------------------------------------------------

/**
 * Check whether a tag name identifies a void HTML element.
 * @param {string} name The tag name without angle brackets.
 * @returns {boolean} Whether the element is void, ignoring case.
 */
export function isVoidElement(name) {
	return voidTags.has(name.toLowerCase());
}

/**
 * Parse an opening tag's attributes on demand. Attribute names are lowercase.
 * @param {string} input The raw attributes, excluding the tag name and delimiters.
 * @returns {Record<string, string>} Attribute values without the surrounding quotes.
 */
export function parseAttrs(input) {
	/** @type {Record<string, string>} */
	const attributes = {};
	let i = 0;

	while (i < input.length) {
		const start = i;

		while (i < input.length && !attributeDelimiters.includes(input[i])) {
			i++;
		}
		if (start === i) {
			i++;
			continue;
		}
		const name = input.slice(start, i).toLowerCase();
		let value = "";

		while (i < input.length && whitespace.includes(input[i])) {
			i++;
		}
		if (input[i] === "=") {
			i++;
			while (i < input.length && whitespace.includes(input[i])) {
				i++;
			}

			const quote = input[i];

			if (quote === '"' || quote === "'") {
				const end = input.indexOf(quote, i + 1);

				value = input.slice(i + 1, end === -1 ? input.length : end);
				i = end === -1 ? input.length : end + 1;
			} else {
				const valueStart = i;

				while (i < input.length && !whitespace.includes(input[i])) {
					i++;
				}
				value = input.slice(valueStart, i);
			}
		}
		// Treat "__proto__" as an ordinary attribute, bypassing the inherited setter.
		if (name === "__proto__") {
			Object.defineProperty(attributes, name, {
				value,
				enumerable: true,
				writable: true,
				configurable: true,
			});
		} else {
			attributes[name] = value;
		}
	}

	return attributes;
}

/**
 * A lightweight, event-driven HTML scanner inspired by recursive descent parsing.
 * Ranges include `start` and exclude `end`.
 * @param {string} input The HTML fragment.
 * @param {Handlers} handlers Callbacks for the events of interest.
 * @returns {void}
 */
export function scanHtml(input, handlers) {
	let rawTag = "";
	let textStart = 0;
	let cursor = 0;

	/**
	 * Emit pending text and advance past any intervening markup.
	 * @param {number} end The exclusive end offset of the pending text.
	 * @param {number} [nextStart=end] The start of the next text range.
	 * @returns {number} The offset at which to resume scanning.
	 */
	function flushText(end, nextStart = end) {
		if (textStart < end) {
			handlers.onText?.(textStart, end);
		}
		textStart = nextStart;

		return nextStart;
	}

	/**
	 * Skip through a delimiter or the end of the input.
	 * @param {number} start The offset at which to start searching.
	 * @param {string} delimiter The closing delimiter.
	 * @returns {number} The offset after the delimiter or the input length.
	 */
	function skipUntil(start, delimiter) {
		const close = input.indexOf(delimiter, start);

		return close === -1 ? input.length : close + delimiter.length;
	}

	/**
	 * Scan a tag name starting with an ASCII letter.
	 * @param {number} start The first possible name character.
	 * @returns {number} The offset after the name, or start if no name was found.
	 */
	function scanTagName(start) {
		if (start >= input.length || !letters.includes(input[start])) {
			return start;
		}

		let i = start + 1;

		while (i < input.length && tagNameChars.includes(input[i])) {
			i++;
		}

		return i;
	}

	/**
	 * Find an unquoted closing angle bracket.
	 * @param {number} start The offset after the tag name or declaration opener.
	 * @param {boolean} [declaration] Whether to allow a literal `<` inside a declaration.
	 * @returns {number} The index of `>` or the offset to resume at for invalid markup.
	 */
	function scanTagEnd(start, declaration = false) {
		if (input.startsWith("/>", start)) {
			return start + 1;
		}
		if (!declaration && !whitespace.includes(input[start])) {
			return start;
		}

		let i = start;

		while (i < input.length && input[i] !== ">") {
			if (!declaration && input[i] === "<") {
				break;
			}
			const char = input[i++];

			if (char === '"' || char === "'") {
				i = skipUntil(i, char);
			}
		}

		return i;
	}

	/**
	 * Scan a comment through its closing delimiter or the end of the input.
	 * @param {number} start The offset of the opening angle bracket.
	 * @returns {number} The offset after the comment.
	 */
	function scanComment(start) {
		const end = skipUntil(start + commentStart.length, commentEnd);

		flushText(start, end);
		handlers.onComment?.(start, end);

		return end;
	}

	/**
	 * Scan a closing tag, ignoring unrelated end tags inside raw text.
	 * @param {number} start The offset of the opening angle bracket.
	 * @returns {number} The offset at which to resume scanning.
	 */
	function scanCloseTag(start) {
		const nameStart = start + 2;
		const nameEnd = scanTagName(nameStart);
		const name = input.slice(nameStart, nameEnd);

		if (!name || (rawTag && name.toLowerCase() !== rawTag)) {
			return nameEnd;
		}

		const close = scanTagEnd(nameEnd);

		if (input[close] !== ">") {
			return close;
		}

		const end = close + 1;

		flushText(start, end);
		rawTag = "";
		handlers.onCloseTag?.(name, start, end);

		return end;
	}

	/**
	 * Scan an opening or self-closing tag.
	 * @param {number} start The offset of the opening angle bracket.
	 * @returns {number} The offset at which to resume scanning.
	 */
	function scanOpenTag(start) {
		const nameStart = start + 1;
		const attributesStart = scanTagName(nameStart);

		if (attributesStart === nameStart) {
			return nameStart;
		}

		const close = scanTagEnd(attributesStart);

		if (input[close] !== ">") {
			return close;
		}

		const name = input.slice(nameStart, attributesStart);
		const lowerName = name.toLowerCase();
		const end = close + 1;
		const selfClosing = input[close - 1] === "/";
		const attributesEnd = selfClosing ? close - 1 : close;

		flushText(start, end);
		if (!selfClosing && rawTags.has(lowerName)) {
			rawTag = lowerName;
		}
		handlers.onOpenTag?.(
			name,
			input.slice(attributesStart, attributesEnd),
			start,
			end,
			selfClosing,
		);

		return end;
	}

	/**
	 * Select the scanner for the markup at the given offset.
	 * @param {number} start The offset of the opening angle bracket.
	 * @returns {number} The offset at which to resume scanning.
	 */
	function scanMarkup(start) {
		// Lookahead to determine the type of markup based on the character following '<'.
		switch (input[start + 1]) {
			case "!":
				if (input.startsWith(commentStart, start)) {
					return scanComment(start);
				}
				if (input.startsWith(cdataStart, start)) {
					return flushText(
						start,
						skipUntil(start + cdataStart.length, cdataEnd),
					);
				}
				if (letters.includes(input[start + 2])) {
					return flushText(
						start,
						Math.min(scanTagEnd(start + 2, true) + 1, input.length),
					);
				}
				return start + 2;
			case "?":
				return flushText(start, skipUntil(start + 2, "?>"));
			case "/":
				return scanCloseTag(start);
			default:
				return scanOpenTag(start);
		}
	}

	while (cursor < input.length) {
		const start = input.indexOf(rawTag ? "</" : "<", cursor);

		if (start === -1) {
			break;
		}

		cursor = scanMarkup(start);
	}

	flushText(input.length);
}
