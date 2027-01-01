/**
 * @fileoverview Tests for html.js
 * @author lumir(lumirlumir)
 */

//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import assert from "node:assert";
import { isVoidElement, parseAttrs, scanHtml } from "../src/html.js";

//-----------------------------------------------------------------------------
// Tests
//-----------------------------------------------------------------------------

describe("html", () => {
	describe("isVoidElement()", () => {
		it("should return `true` for void elements like `<br>`", () => {
			assert.strictEqual(isVoidElement("br"), true);
		});

		it("should return `false` for non-void elements like `<div>`", () => {
			assert.strictEqual(isVoidElement("div"), false);
		});
	});

	describe("parseAttrs()", () => {
		it("should keep the last value for duplicate attribute names", () => {
			const attrs = parseAttrs('ID="first" disabled id=last');

			assert.deepStrictEqual(attrs, { id: "last", disabled: "" });
		});

		it("should preserve `__proto__` as an own property", () => {
			const attrs = parseAttrs('__proto__="value"');

			assert.deepStrictEqual(attrs, { ["__proto__"]: "value" });
		});
	});

	describe("scanHtml()", () => {
		describe("onOpenTag()", () => {
			it("should use zero-based offsets with an exclusive end", () => {
				let range;

				scanHtml("<br>", {
					onOpenTag(_name, _attributes, start, end) {
						range = [start, end];
					},
				});

				assert.deepStrictEqual(range, [0, 4]);
			});

			it("should report `selfClosing` as `false` for `<br>`", () => {
				let selfClosing;

				scanHtml("<br>", {
					onOpenTag(_name, _attributes, _start, _end, isSelfClosing) {
						selfClosing = isSelfClosing;
					},
				});

				assert.strictEqual(selfClosing, false);
			});

			it("should report `selfClosing` as `true` for `<br />`", () => {
				let selfClosing;

				scanHtml("<br />", {
					onOpenTag(_name, _attributes, _start, _end, isSelfClosing) {
						selfClosing = isSelfClosing;
					},
				});

				assert.strictEqual(selfClosing, true);
			});

			it("should report `selfClosing` as `true` for `<custom-element/>`", () => {
				let selfClosing;

				scanHtml("<custom-element/>", {
					onOpenTag(_name, _attributes, _start, _end, isSelfClosing) {
						selfClosing = isSelfClosing;
					},
				});

				assert.strictEqual(selfClosing, true);
			});
		});

		describe("onText()", () => {
			it("should emit trailing text after the last tag in an HTML block", () => {
				const input = "<div>Hello</div> World";
				const texts = [];

				scanHtml(input, {
					onText(start, end) {
						texts.push(input.slice(start, end));
					},
				});

				assert.deepStrictEqual(texts, ["Hello", " World"]);
			});

			it("should treat HTML tags inside `<script>` as text", () => {
				const script = '\n    const message = "<div>Hello</div>";\n';
				const input = `<script>${script}</script>`;
				const events = [];

				scanHtml(input, {
					onOpenTag(name) {
						events.push(["open", name]);
					},
					onText(start, end) {
						events.push(["text", input.slice(start, end)]);
					},
					onCloseTag(name) {
						events.push(["close", name]);
					},
				});

				assert.deepStrictEqual(events, [
					["open", "script"],
					["text", script],
					["close", "script"],
				]);
			});

			it("should skip processing instructions, declarations and CDATA", () => {
				const instruction = '<?php echo "<img>"; ?>';
				const declaration = '<!ENTITY sample "a > <img>">';
				const cdata = "<![CDATA[<b><!-- note --></b>]]>";
				const input = `<!DOCTYPE html>A${instruction}B${declaration}C${cdata}D`;
				const texts = [];

				scanHtml(input, {
					onOpenTag: assert.fail,
					onCloseTag: assert.fail,
					onComment: assert.fail,
					onText(start, end) {
						texts.push(input.slice(start, end));
					},
				});

				assert.deepStrictEqual(texts, ["A", "B", "C", "D"]);
			});
		});

		describe("reconstruct HTML", () => {
			it("should reconstruct the original HTML from event ranges", () => {
				const input = '<p title="a > b">Hello\r\n<!-- note --></p>!';
				let output = "";

				/**
				 * Append the next contiguous range of the input.
				 * @param {number} start The start offset.
				 * @param {number} end The exclusive end offset.
				 * @returns {void}
				 */
				function append(start, end) {
					assert.strictEqual(start, output.length);
					output += input.slice(start, end);
				}

				scanHtml(input, {
					onOpenTag(_name, _attributes, start, end) {
						append(start, end);
					},
					onCloseTag(_name, start, end) {
						append(start, end);
					},
					onText: append,
					onComment: append,
				});

				assert.strictEqual(input, output);
			});
		});
	});

	/*
	it("sanity", () => {
		assert.strictEqual(typeof parseAttrs, "function");
		assert.strictEqual(typeof parse, "function");
		assert.strictEqual(typeof walk, "function");
		assert.strictEqual(typeof render, "function");
		assert.strictEqual(typeof querySelectorAll, "function");
	});

	describe("parseAttrs()", () => {
		// Basic
		it("works for empty string", () => {
			const attrs = parseAttrs("");

			assert.deepStrictEqual(attrs, {});
		});
		it('works for `key=""`', () => {
			const attrs = parseAttrs('key=""');
			assert.deepStrictEqual(attrs, { key: "" });
		});
		it('works for `key="value"`', () => {
			const attrs = parseAttrs('key="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it("works for `key=''`", () => {
			const attrs = parseAttrs("key=''");
			assert.deepStrictEqual(attrs, { key: "" });
		});
		it("works for `key='value'`", () => {
			const attrs = parseAttrs("key='value'");

			assert.deepStrictEqual(attrs, { key: "value" });
		});

		// Empty value
		it("works for `key`", () => {
			const attrs = parseAttrs("key");

			assert.deepStrictEqual(attrs, { key: "" });
		});
		it("works for `key1 key2`", () => {
			const attrs = parseAttrs("key1 key2");

			assert.deepStrictEqual(attrs, { key1: "", key2: "" });
		});

		// Leading whitespaces
		it('works for `   key="value"`', () => {
			const attrs = parseAttrs('   key="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `\tkey="value"`', () => {
			const attrs = parseAttrs('\tkey="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `\nkey="value"`', () => {
			const attrs = parseAttrs('\nkey="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `\r\nkey="value"`', () => {
			const attrs = parseAttrs('\r\nkey="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});

		// Trailing whitespaces
		it('works for `key="value"   `', () => {
			const attrs = parseAttrs('key="value"   ');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key="value"\t`', () => {
			const attrs = parseAttrs('key="value"\t');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key="value"\n`', () => {
			const attrs = parseAttrs('key="value"\n');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key="value"\r\n`', () => {
			const attrs = parseAttrs('key="value"\r\n');

			assert.deepStrictEqual(attrs, { key: "value" });
		});

		// Leading whitespaces around the equal sign
		it('works for `key ="value"`', () => {
			const attrs = parseAttrs('key ="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key   ="value"`', () => {
			const attrs = parseAttrs('key   ="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key\t="value"`', () => {
			const attrs = parseAttrs('key\t="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key\n="value"`', () => {
			const attrs = parseAttrs('key\n="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key\r\n="value"`', () => {
			const attrs = parseAttrs('key\r\n="value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});

		// Trailing whitespaces around the equal sign
		it('works for `key= "value"`', () => {
			const attrs = parseAttrs('key= "value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key=   "value"`', () => {
			const attrs = parseAttrs('key=   "value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key=\t"value"`', () => {
			const attrs = parseAttrs('key=\t"value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key=\n"value"`', () => {
			const attrs = parseAttrs('key=\n"value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
		it('works for `key=\r\n"value"`', () => {
			const attrs = parseAttrs('key=\r\n"value"');

			assert.deepStrictEqual(attrs, { key: "value" });
		});
	});

	describe("parse(), renderSync()", () => {
		describe("input === output", () => {
			it("works for elements", async () => {
				const input = `<h1>Hello world!</h1>`;
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
			it("works for custom elements", async () => {
				const input = `<custom-element>Hello world!</custom-element>`;
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
			it("works for comments", async () => {
				const input = `<!--foobar-->`;
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
			it("works for text", async () => {
				const input = `Hmm...`;
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
			it("works for doctype", async () => {
				const input = `<!DOCTYPE html>`;
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
			it("works for html:5", async () => {
				const input = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta http-equiv="X-UA-Compatible" content="IE=edge"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Document</title></head><body></body></html>`;
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
			it("works for long inputs", async () => {
				const input =
					'<p>Token CSS is a new tool that seamlessly integrates <a href="https://design-tokens.github.io/community-group/format/#design-token">Design Tokens</a> into your development workflow. Conceptually, it is similar to tools <a href="https://tailwindcss.com">Tailwind</a>, <a href="https://styled-system.com/">Styled System</a>, and many CSS-in-JS libraries that provide tokenized <em>constraints</em> for your styles—but there\'s one big difference.</p>\t<h1>Hello world!</h1><p><strong>Token CSS embraces <code>.css</code> files and <code>&lt;style&gt;</code> blocks.</strong></p>';
				const ast = parse(input);
				const output = render(ast);

				assert.strictEqual(ast.type, "document");
				assert.strictEqual(output, input);
			});
		});

		describe("attributes", () => {
			it("simple", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div a="b" c="1"></div>`);

				assert.deepStrictEqual(attributes, { a: "b", c: "1" });
			});
			it("empty", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div test></div>`);

				assert.deepStrictEqual(attributes, { test: "" });
			});
			it("@", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div @on.click="doThing"></div>`);

				assert.deepStrictEqual(attributes, { "@on.click": "doThing" });
			});
			it("namespace", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div on:click="alert()"></div>`);

				assert.deepStrictEqual(attributes, { "on:click": "alert()" });
			});
			it("simple and empty", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div test a="b" c="1"></div>`);

				assert.deepStrictEqual(attributes, {
					test: "",
					a: "b",
					c: "1",
				});
			});
			it("with linebreaks", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div a="1
2
3"></div>`);

				assert.deepStrictEqual(attributes, { a: "1\n2\n3" });
			});
			it("with single quote", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div a="nate'
s"></div>`);
				assert.deepStrictEqual(attributes, { a: "nate'\ns" });
			});
			it("with escaped double quote", async () => {
				const {
					children: [{ attributes }],
				} = parse(`<div a="&quot;never
more&quot;"></div>`);

				assert.deepStrictEqual(attributes, {
					a: "&quot;never\nmore&quot;",
				});
			});
		});

		describe("script", () => {
			it("works for elements", async () => {
				const input = `<script>console.log("Hello <name>!")</script>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
			it("works without quotes", async () => {
				const input = `<script>0<1>0</name></script>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
			it("works with <script> in string", async () => {
				const input = `<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><link rel="icon" href="/favicon-48x48.cbbd161b.png"/><link rel="apple-touch-icon" href="/apple-touch-icon.6803c6f0.png"/><meta name="theme-color" content="#ffffff"/><link rel="manifest" href="/manifest.56b1cedc.json"/><link rel="search" type="application/opensearchdescription+xml" href="/opensearch.xml" title="MDN Web Docs"/><script>Array.prototype.flat&&Array.prototype.includes||document.write('<script src="https://polyfill.io/v3/polyfill.min.js?features=Array.prototype.flat%2Ces6"></script>')</script><title>HTML Sanitizer API - Web APIs | MDN</title><link rel="alternate" title="HTML Sanitizer API" href="https://developer.mozilla.org/ja/docs/Web/API/HTML_Sanitizer_API" hreflang="ja"/><link rel="alternate" title="HTML Sanitizer API" href="https://developer.mozilla.org/en-US/docs/Web/API/HTML_Sanitizer_API" hreflang="en"/><meta name="robots" content="index, follow"><meta name="description" content="The HTML Sanitizer API allow developers to take untrusted strings of HTML and Document or DocumentFragment objects, and sanitize them for safe insertion into a document&apos;s DOM."/><meta property="og:url" content="https://developer.mozilla.org/en-US/docs/Web/API/HTML_Sanitizer_API"/><meta property="og:title" content="HTML Sanitizer API - Web APIs | MDN"/><meta property="og:locale" content="en-US"/><meta property="og:description" content="The HTML Sanitizer API allow developers to take untrusted strings of HTML and Document or DocumentFragment objects, and sanitize them for safe insertion into a document&apos;s DOM."/><meta property="og:image" content="https://developer.mozilla.org/mdn-social-share.cd6c4a5a.png"/><meta property="twitter:card" content="summary_large_image"/><link rel="canonical" href="https://developer.mozilla.org/en-US/docs/Web/API/HTML_Sanitizer_API"/><style media="print">.breadcrumbs-container,.document-toc-container,.language-menu,.on-github,.page-footer,.top-navigation-main,nav.sidebar,ul.prev-next{display:none!important}.main-page-content,.main-page-content pre{padding:2px}.main-page-content pre{border-left-width:2px}</style><script src="/static/js/ga.js" defer=""></script><script defer="defer" src="/static/js/main.bfba1cdc.js"></script><link href="/static/css/main.7fcd0907.css" rel="stylesheet">`;
				let meta = 0;
				walk(parse(input), async (node, parent) => {
					if (
						node.type === "element" &&
						node.name === "meta" &&
						parent?.name === "head"
					) {
						meta++;
					}
				});

				assert.strictEqual(meta, 11);
			});
			it("works with <script> inside script", async () => {
				const input = `<script>const a = "<script>"</script>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
			it("works with <any> inside script", async () => {
				const input = `<script>const a = "<any>"</script>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
			it("works with <\\/script> inside script", async () => {
				const input = `<script>const a = "<\\/script>"</script>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
		});

		describe("style", () => {
			it("works for elements", async () => {
				const input = `<style><name></name><foo></style>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
			it("works without quotes", async () => {
				const input = `<style>0>1</name></style>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
		});

		describe("svg", () => {
			it("renderSync as self-closing", async () => {
				const input = `<svg><path d="0 0 0" /></svg>`;
				const output = render(parse(input));

				assert.strictEqual(output, input);
			});
		});
	});

	describe("querySelector()", () => {
		describe("type selector", () => {
			it("type", async () => {
				const input = `<h1>Hello world!</h1>`;
				const output = render(querySelectorAll(parse(input), "h1")[0]);

				assert.strictEqual(output, input);
			});
		});


		describe("id selector", () => {
			it("id", async () => {
				const input = `<h1 id="foo">Hello world!</h1>`;
				const output = renderSync(querySelectorAll(parse(input), "#foo")[0]);
				expect(output).toEqual(input);
			});
		});
	});

    */
});
