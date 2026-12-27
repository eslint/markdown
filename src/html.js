/**
 * @fileoverview Scan HTML fragments in Markdown without building an AST.
 * @author lumir(lumirlumir)
 */

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @typedef {(start: number, end: number) => void} RangeHandler
 * @typedef {{
 *     onOpenTag?: (name: string, attributes: string, start: number, end: number, selfClosing: boolean) => void,
 *     onCloseTag?: (name: string, start: number, end: number) => void,
 *     onText?: RangeHandler,
 *     onComment?: RangeHandler,
 *     onDoctype?: RangeHandler
 * }} HtmlHandlers
 */

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const whitespace = " \t\n\r\f";
const attributeDelimiters = `${whitespace}"'<>/=`;
const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const tagNameChars = `${letters}0123456789-:`;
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

/**
 * Find the next unquoted angle bracket, allowing recovery at a new tag.
 * @param {string} input The HTML fragment.
 * @param {number} start The offset after the tag name.
 * @returns {number} The bracket's index or the input length at EOF.
 */
function findTagEnd(input, start) {
	for (let i = start; i < input.length; i++) {
		const char = input[i];

		if (char === ">" || char === "<") {
			return i;
		}
		if (char === '"' || char === "'") {
			i = input.indexOf(char, i + 1);
			if (i === -1) {
				return input.length;
			}
		}
	}

	return input.length;
}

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
 * @param {string} input The HTML fragment.
 * @param {HtmlHandlers} handlers Callbacks for the events of interest.
 * @returns {void}
 */
export function scanHtml(input, handlers) {
	let rawTag = "";
	let textStart = 0;
	let cursor = 0;

	while ((cursor = input.indexOf("<", cursor)) !== -1) {
		const start = cursor++;
		const closing = input[cursor] === "/";

		if (rawTag && !closing) {
			continue;
		}

		if (input.startsWith("!--", cursor)) {
			const close = input.indexOf("-->", cursor + 3);

			if (textStart < start) {
				handlers.onText?.(textStart, start);
			}
			cursor = close === -1 ? input.length : close + 3;
			handlers.onComment?.(start, cursor);
			textStart = cursor;
			continue;
		}

		const declaration = input[cursor] === "!";

		if (closing || declaration) {
			cursor++;
		}
		if (cursor >= input.length || !letters.includes(input[cursor])) {
			continue;
		}
		const nameStart = cursor;

		while (cursor < input.length && tagNameChars.includes(input[cursor])) {
			cursor++;
		}
		if (
			input[cursor] !== ">" &&
			!whitespace.includes(input[cursor]) &&
			!input.startsWith("/>", cursor)
		) {
			continue;
		}
		const name = input.slice(nameStart, cursor);
		const lowerName = name.toLowerCase();

		if (
			(rawTag && lowerName !== rawTag) ||
			(declaration && lowerName !== "doctype")
		) {
			continue;
		}
		const attributesStart = cursor;

		cursor = findTagEnd(input, cursor);
		if (input[cursor] !== ">") {
			continue;
		}
		const end = cursor + 1;

		if (textStart < start) {
			handlers.onText?.(textStart, start);
		}
		if (declaration) {
			handlers.onDoctype?.(start, end);
		} else if (closing) {
			rawTag = "";
			handlers.onCloseTag?.(name, start, end);
		} else {
			const selfClosing = input[cursor - 1] === "/";

			if (!selfClosing && rawTags.has(lowerName)) {
				rawTag = lowerName;
			}
			handlers.onOpenTag?.(
				name,
				input.slice(attributesStart, selfClosing ? cursor - 1 : cursor),
				start,
				end,
				selfClosing,
			);
		}
		cursor = end;
		textStart = end;
	}

	if (textStart < input.length) {
		handlers.onText?.(textStart, input.length);
	}
}
