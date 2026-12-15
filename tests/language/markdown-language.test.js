/**
 * @fileoverview Tests for MarkdownLanguage
 * @author 루밀LuMir(lumirlumir)
 */

//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import { MarkdownLanguage } from "../../src/language/markdown-language.js";
import assert from "node:assert";

//-----------------------------------------------------------------------------
// Tests
//-----------------------------------------------------------------------------

describe("MarkdownLanguage", () => {
	describe("constructor()", () => {
		it("should not throw an error when options or mode are not provided", () => {
			assert.doesNotThrow(() => new MarkdownLanguage());
			assert.doesNotThrow(() => new MarkdownLanguage(undefined));
			assert.doesNotThrow(() => new MarkdownLanguage({}));
		});
	});

	describe("validateLanguageOptions()", () => {
		it("should not throw an error when `frontmatter` or `math` is not provided", () => {
			const language = new MarkdownLanguage();

			assert.doesNotThrow(() => {
				language.validateLanguageOptions();
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({});
			});
		});

		it("should not throw an error when language options are explicitly undefined", () => {
			const language = new MarkdownLanguage();

			assert.doesNotThrow(() => {
				language.validateLanguageOptions(undefined);
			});
		});

		it("should not throw an error when `frontmatter` or `math` is not provided and other keys are present", () => {
			const language = new MarkdownLanguage();
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ foo: "bar" });
			});
		});

		// Validation tests for the `frontmatter` option
		it("should throw an error if `frontmatter` is not `false`, `'yaml'`, `'toml'`, or `'json'`", () => {
			const language = new MarkdownLanguage();

			assert.throws(
				() => {
					language.validateLanguageOptions({
						frontmatter: "invalid",
					});
				},
				{
					message:
						'Invalid language option value `invalid` for frontmatter. Expected one of `false`, `"yaml"`, `"toml"`, or `"json"`.',
				},
			);
			assert.throws(
				() => {
					language.validateLanguageOptions({ frontmatter: 123 });
				},
				{
					message:
						'Invalid language option value `123` for frontmatter. Expected one of `false`, `"yaml"`, `"toml"`, or `"json"`.',
				},
			);
			assert.throws(
				() => {
					language.validateLanguageOptions({
						frontmatter: Symbol("frontmatter"),
					});
				},
				{
					message:
						'Invalid language option value `Symbol(frontmatter)` for frontmatter. Expected one of `false`, `"yaml"`, `"toml"`, or `"json"`.',
				},
			);
		});

		it("should not throw an error when `frontmatter` has a correct value in commonmark mode", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });

			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: false });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: "yaml" });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: "toml" });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: "json" });
			});
		});

		it("should not throw an error when `frontmatter` has a correct value in gfm mode", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });

			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: false });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: "yaml" });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: "toml" });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ frontmatter: "json" });
			});
		});

		// Validation tests for the `math` option
		it("should throw an error if `math` is not `true` or `false`", () => {
			const language = new MarkdownLanguage();

			assert.throws(
				() => {
					language.validateLanguageOptions({ math: "invalid" });
				},
				{
					message:
						"Invalid language option value `invalid` for math. Expected a boolean.",
				},
			);
			assert.throws(
				() => {
					language.validateLanguageOptions({ math: 123 });
				},
				{
					message:
						"Invalid language option value `123` for math. Expected a boolean.",
				},
			);
			assert.throws(
				() => {
					language.validateLanguageOptions({
						math: Symbol("math"),
					});
				},
				{
					message:
						"Invalid language option value `Symbol(math)` for math. Expected a boolean.",
				},
			);
		});

		it("should not throw an error when `math` has a correct value in commonmark mode", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });

			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ math: true });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ math: false });
			});
		});

		it("should not throw an error when `math` has a correct value in gfm mode", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });

			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ math: true });
			});
			assert.doesNotThrow(() => {
				language.validateLanguageOptions({ math: false });
			});
		});

		it("should throw the expected error when `parser` is a symbol", () => {
			const language = new MarkdownLanguage();

			assert.throws(
				() => {
					language.validateLanguageOptions({
						parser: Symbol("parser"),
					});
				},
				{
					message:
						"Invalid language option `parser`. Expected a non-null object with a `parse` method.",
				},
			);
		});
	});

	describe("parse()", () => {
		it("should parse markdown", () => {
			const language = new MarkdownLanguage();
			const result = language.parse({
				body: "# Hello, World!\n\nHello, World!",
				path: "test.md",
			});

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "heading");
			assert.strictEqual(result.ast.children[1].type, "paragraph");
		});

		it("should parse markdown when context is explicitly undefined", () => {
			const language = new MarkdownLanguage();
			const result = language.parse(
				{
					body: "# Hello, World!\n\nHello, World!",
					path: "test.md",
				},
				undefined,
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "heading");
			assert.strictEqual(result.ast.children[1].type, "paragraph");
		});

		it("should not parse gfm features in commonmark mode", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });
			const result = language.parse({
				body: "| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
				path: "test.md",
			});

			assert.strictEqual(result.ok, true);
			// The table should not be parsed and should be recognized as plain text.
			assert.strictEqual(result.ast.children[0].type, "paragraph");
		});

		it("should parse gfm features in gfm mode", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });
			const result = language.parse({
				body: "| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
				path: "test.md",
			});

			assert.strictEqual(result.ok, true);
			// The table should be parsed correctly.
			assert.strictEqual(result.ast.children[0].type, "table");
		});

		it("should not parse frontmatter by default", () => {
			const language = new MarkdownLanguage();
			const result = language.parse({
				body: "---\ntitle: Hello\n---\n\n# Hello, World!\n\nHello, World!",
				path: "test.md",
			});

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "thematicBreak");
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "heading");
			assert.strictEqual(result.ast.children[3].type, "paragraph");
		});

		it("should parse YAML frontmatter in commonmark mode when `frontmatter: 'yaml'` is set", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });
			const result = language.parse(
				{
					body: "---\ntitle: Hello\n---\n\n# Hello, World!\n\nHello, World!",
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: "yaml",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "yaml");
			assert.strictEqual(result.ast.children[0].value, "title: Hello");
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
		});

		it("should parse YAML frontmatter in gfm mode when `frontmatter: 'yaml'` is set", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });
			const result = language.parse(
				{
					body: "---\ntitle: Hello\n---\n\n# Hello, World!\n\nHello, World!",
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: "yaml",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "yaml");
			assert.strictEqual(result.ast.children[0].value, "title: Hello");
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
		});

		it("should parse TOML frontmatter in commonmark mode when `frontmatter: 'toml'` is set", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });
			const result = language.parse(
				{
					body: "+++\ntitle = 'Hello'\n+++\n\n# Hello, World!\n\nHello, World!",
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: "toml",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "toml");
			assert.strictEqual(result.ast.children[0].value, "title = 'Hello'");
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
		});

		it("should parse TOML frontmatter in gfm mode when `frontmatter: 'toml'` is set", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });
			const result = language.parse(
				{
					body: "+++\ntitle = 'Hello'\n+++\n\n# Hello, World!\n\nHello, World!",
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: "toml",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "toml");
			assert.strictEqual(result.ast.children[0].value, "title = 'Hello'");
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
		});

		it("should parse JSON frontmatter in commonmark mode when `frontmatter: 'json'` is set", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });
			const result = language.parse(
				{
					body: '---\n{\n"title": "Hello"\n}\n---\n\n# Hello, World!\n\nHello, World!',
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: "json",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "json");
			assert.strictEqual(
				result.ast.children[0].value,
				'{\n"title": "Hello"\n}',
			);
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
		});

		it("should parse JSON frontmatter in gfm mode when `frontmatter: 'json'` is set", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });
			const result = language.parse(
				{
					body: '---\n{\n"title": "Hello"\n}\n---\n\n# Hello, World!\n\nHello, World!',
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: "json",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "json");
			assert.strictEqual(
				result.ast.children[0].value,
				'{\n"title": "Hello"\n}',
			);
			assert.strictEqual(result.ast.children[1].type, "heading");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
		});

		it("should not parse math by default", () => {
			const language = new MarkdownLanguage();
			const result = language.parse({
				body: "Inline math: $E=mc^2$\n\nBlock math:\n\n$$\nE=mc^2\n$$",
				path: "test.md",
			});

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "paragraph");
			assert.strictEqual(result.ast.children[0].children[0].type, "text");
			assert.strictEqual(result.ast.children[1].type, "paragraph");
			assert.strictEqual(result.ast.children[1].children[0].type, "text");
			assert.strictEqual(result.ast.children[2].type, "paragraph");
			assert.strictEqual(result.ast.children[2].children[0].type, "text");
		});

		it("should parse math in commonmark mode when `math: true` is set", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });
			const result = language.parse(
				{
					body: "Inline math: $E=mc^2$\n\nBlock math:\n\n$$\nE=mc^2\n$$",
					path: "test.md",
				},
				{
					languageOptions: {
						math: true,
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "paragraph");
			assert.strictEqual(result.ast.children[0].children[0].type, "text");
			assert.strictEqual(
				result.ast.children[0].children[1].type,
				"inlineMath",
			);
			assert.strictEqual(result.ast.children[1].type, "paragraph");
			assert.strictEqual(result.ast.children[1].children[0].type, "text");
			assert.strictEqual(result.ast.children[2].type, "math");
		});

		it("should parse math in gfm mode when `math: true` is set", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });
			const result = language.parse(
				{
					body: "Inline math: $E=mc^2$\n\nBlock math:\n\n$$\nE=mc^2\n$$",
					path: "test.md",
				},
				{
					languageOptions: {
						math: true,
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.type, "root");
			assert.strictEqual(result.ast.children[0].type, "paragraph");
			assert.strictEqual(result.ast.children[0].children[0].type, "text");
			assert.strictEqual(
				result.ast.children[0].children[1].type,
				"inlineMath",
			);
			assert.strictEqual(result.ast.children[1].type, "paragraph");
			assert.strictEqual(result.ast.children[1].children[0].type, "text");
			assert.strictEqual(result.ast.children[2].type, "math");
		});

		it("should not allow `languageOptions` to override commonmark mode", () => {
			const language = new MarkdownLanguage({
				mode: "commonmark",
			});
			const result = language.parse(
				{
					body: "| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
					path: "test.md",
				},
				{
					languageOptions: {
						mode: "gfm",
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.children[0].type, "paragraph");
		});

		it("should not forward unknown language options to the parser", () => {
			const language = new MarkdownLanguage();
			let receivedOptions;

			language.parse(
				{ body: "", path: "test.md" },
				{
					languageOptions: {
						parser: {
							parse(text, options) {
								receivedOptions = options;
								return { type: "root", children: [] };
							},
						},
						customOption: true,
					},
				},
			);

			assert.ok(!Object.hasOwn(receivedOptions, "customOption"));
		});

		it("should forward nested `parser` and `parserOptions` to the custom parser", () => {
			const language = new MarkdownLanguage();
			let receivedOptions;

			language.parse(
				{ body: "", path: "test.md" },
				{
					languageOptions: {
						parser: {
							parse(text, options) {
								receivedOptions = options;
								return { type: "root", children: [] };
							},
						},
						parserOptions: {
							parser: "nested-parser",
							parserOptions: { math: true },
							customOption: true,
						},
					},
				},
			);

			assert.deepStrictEqual(receivedOptions, {
				frontmatter: undefined,
				math: undefined,
				parser: "nested-parser",
				parserOptions: { math: true },
				customOption: true,
				mode: "commonmark",
			});
		});

		it("should not allow `parserOptions` to override commonmark mode", () => {
			const language = new MarkdownLanguage({
				mode: "commonmark",
			});
			const result = language.parse(
				{
					body: "| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
					path: "test.md",
				},
				{
					languageOptions: {
						parserOptions: { mode: "gfm" },
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.children[0].type, "paragraph");
		});

		it("should give `parserOptions` precedence over `languageOptions`", () => {
			const language = new MarkdownLanguage({
				mode: "gfm",
			});
			const result = language.parse(
				{
					body: "---\ntitle: Hello\n---\n\n| Math |\n| --- |\n| $x$ |",
					path: "test.md",
				},
				{
					languageOptions: {
						frontmatter: false,
						math: false,
						parserOptions: {
							frontmatter: "yaml",
							math: true,
						},
					},
				},
			);

			assert.strictEqual(result.ok, true);
			assert.strictEqual(result.ast.children[0].type, "yaml");
			assert.strictEqual(result.ast.children[1].type, "table");
			assert.strictEqual(
				result.ast.children[1].children[1].children[0].children[0].type,
				"inlineMath",
			);
		});
	});

	describe("createSourceCode()", () => {
		it("should create a MarkdownSourceCode instance for commonmark", () => {
			const language = new MarkdownLanguage({ mode: "commonmark" });
			const file = {
				body: "| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
				path: "test.md",
			};
			const parseResult = language.parse(file);
			const sourceCode = language.createSourceCode(file, parseResult);

			assert.strictEqual(
				sourceCode.constructor.name,
				"MarkdownSourceCode",
			);
			assert.strictEqual(sourceCode.ast.type, "root");
			assert.strictEqual(sourceCode.ast.children[0].type, "paragraph");
			assert.strictEqual(
				sourceCode.text,
				"| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
			);
		});

		it("should create a MarkdownSourceCode instance for gfm", () => {
			const language = new MarkdownLanguage({ mode: "gfm" });
			const file = {
				body: "| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
				path: "test.md",
			};
			const parseResult = language.parse(file);
			const sourceCode = language.createSourceCode(file, parseResult);

			assert.strictEqual(
				sourceCode.constructor.name,
				"MarkdownSourceCode",
			);
			assert.strictEqual(sourceCode.ast.type, "root");
			assert.strictEqual(sourceCode.ast.children[0].type, "table");
			assert.strictEqual(
				sourceCode.text,
				"| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |",
			);
		});
	});
});
