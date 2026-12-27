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
 *     onComment?: (start: number, end: number) => void,
 *     onDoctype?: (start: number, end: number) => void
 * }} Handlers
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const whitespace = " \t\n\r\f";
const attributeDelimiters = `${whitespace}"'<>/=`;
const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const tagNameChars = `${letters}0123456789-:`;
const commentStart = "<!--";
const commentEnd = "-->";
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
 * Scan an HTML fragment synchronously in source order. Each [start, end) range
 * includes the markup delimiters. Tag names retain their case and attributes
 * are passed as a raw string for optional parsing with `parseAttrs`.
 * The `selfClosing` flag indicates whether the tag ends in `/>`, regardless
 * of whether the element is void.
 * A lightweight, event-driven HTML scanner inspired by recursive descent parsing.
 * @param {string} input The HTML fragment.
 * @param {Handlers} handlers Callbacks for the events of interest.
 * @returns {void}
 */
export function scanHtml(input, handlers) {
	let rawTag = "";
	let textStart = 0;
	let cursor = 0;

	/**
	 * Emit any pending text before the given offset.
	 * @param {number} end The exclusive end offset.
	 * @returns {void}
	 */
	function emitText(end) {
		if (textStart < end) {
			handlers.onText?.(textStart, end);
		}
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
	 * Skip attributes, including quoted values, after a tag name.
	 * @param {number} start The offset after the name.
	 * @returns {number} The index of `>` or the offset to resume at for invalid markup.
	 */
	function scanTagEnd(start) {
		if (input.startsWith("/>", start)) {
			return start + 1;
		}
		if (!whitespace.includes(input[start])) {
			return start;
		}

		let i = start;

		while (i < input.length && input[i] !== ">" && input[i] !== "<") {
			const char = input[i++];

			if (char === '"' || char === "'") {
				const close = input.indexOf(char, i);

				if (close === -1) {
					return input.length;
				}
				i = close + 1;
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
		const close = input.indexOf(commentEnd, start + commentStart.length);
		const end = close === -1 ? input.length : close + commentEnd.length;

		emitText(start);
		handlers.onComment?.(start, end);
		textStart = end;

		return end;
	}

	/**
	 * Scan a doctype declaration.
	 * @param {number} start The offset of the opening angle bracket.
	 * @returns {number} The offset at which to resume scanning.
	 */
	function scanDoctype(start) {
		const nameStart = start + 2;
		const nameEnd = scanTagName(nameStart);

		if (input.slice(nameStart, nameEnd).toLowerCase() !== "doctype") {
			return nameEnd;
		}

		const close = scanTagEnd(nameEnd);

		if (input[close] !== ">") {
			return close;
		}

		const end = close + 1;

		emitText(start);
		handlers.onDoctype?.(start, end);
		textStart = end;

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

		emitText(start);
		rawTag = "";
		handlers.onCloseTag?.(name, start, end);
		textStart = end;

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

		emitText(start);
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
		textStart = end;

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
				return input.startsWith(commentStart, start)
					? scanComment(start)
					: scanDoctype(start);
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

	emitText(input.length);
}
