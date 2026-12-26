/**
 * @fileoverview Tests for the preprocessor plugin.
 * @author Brandon Mills
 */

//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import assert from "node:assert";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ESLint } from "eslint";
import { LegacyESLint } from "eslint-v9/use-at-your-own-risk";
import plugin from "../src/index.js";
import pkg from "../package.json" with { type: "json" };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rulesDir = path.resolve(__dirname, "../src/rules");

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

/**
 * Helper function which creates ESLint instance with enabled/disabled autofix feature.
 * @param {string} fixtureConfigName ESLint JSON config fixture filename.
 * @param {Object} [options={}] Whether to enable autofix feature.
 * @returns {LegacyESLint} ESLint instance to execute in tests.
 */
function initLegacyESLint(fixtureConfigName, options = {}) {
	return new LegacyESLint({
		cwd: path.resolve(__dirname, "./fixtures/"),
		ignore: false,
		useEslintrc: false,
		overrideConfigFile: path.resolve(
			__dirname,
			"./fixtures/",
			fixtureConfigName,
		),
		plugins: { markdown: plugin },
		...options,
	});
}

/**
 * Helper function which creates ESLint instance with enabled/disabled autofix feature.
 * @param {string} fixtureConfigName ESLint config  filename.
 * @param {Object} [options={}] Whether to enable autofix feature.
 * @returns {ESLint} ESLint instance to execute in tests.
 */
function initFlatESLint(fixtureConfigName, options = {}) {
	return new ESLint({
		cwd: path.resolve(__dirname, "./fixtures/"),
		ignore: false,
		overrideConfigFile: path.resolve(
			__dirname,
			"./fixtures/",
			fixtureConfigName,
		),
		...options,
	});
}

//-----------------------------------------------------------------------------
// Tests
//-----------------------------------------------------------------------------

describe("meta", () => {
	it("should export meta property", () => {
		assert.deepStrictEqual(plugin.meta, {
			name: "@eslint/markdown",
			namespace: "markdown",
			version: pkg.version,
		});
	});
});

describe("LegacyESLint", () => {
	describe("recommended config", () => {
		let eslint;
		const shortText = [
			"```js",
			"var unusedVar = console.log(undef);",
			"'unused expression';",
			"```",
		].join("\n");

		before(() => {
			eslint = initLegacyESLint("recommended.json");
		});

		it("should include the plugin", async () => {
			const config = await eslint.calculateConfigForFile("test.md");

			assert.ok(config.plugins.includes("markdown"));
		});

		it("applies convenience configuration", async () => {
			const config = await eslint.calculateConfigForFile(
				"subdir/test.md/0.js",
			);

			assert.deepStrictEqual(config.parserOptions, {
				ecmaFeatures: {
					impliedStrict: true,
				},
			});
			assert.deepStrictEqual(config.rules["eol-last"], ["off"]);
			assert.deepStrictEqual(config.rules["no-undef"], ["off"]);
			assert.deepStrictEqual(config.rules["no-unused-expressions"], [
				"off",
			]);
			assert.deepStrictEqual(config.rules["no-unused-vars"], ["off"]);
			assert.deepStrictEqual(config.rules["padded-blocks"], ["off"]);
			assert.deepStrictEqual(config.rules.strict, ["off"]);
			assert.deepStrictEqual(config.rules["unicode-bom"], ["off"]);
		});

		it("overrides configure processor to parse .md file code blocks", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(results[0].messages[0].ruleId, "no-console");
		});
	});

	describe("plugin", () => {
		let eslint;
		const shortText = ["```js", "console.log(42);", "```"].join("\n");

		before(() => {
			eslint = initLegacyESLint("eslintrc.json");
		});

		it("should run on .md files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should emit correct line numbers", async () => {
			const code = [
				"# Hello, world!",
				"",
				"",
				"```js",
				"var bar = baz",
				"",
				"",
				"var foo = blah",
				"```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(
				results[0].messages[0].message,
				"'baz' is not defined.",
			);
			assert.strictEqual(results[0].messages[0].line, 5);
			assert.strictEqual(results[0].messages[0].endLine, 5);
			assert.strictEqual(
				results[0].messages[1].message,
				"'blah' is not defined.",
			);
			assert.strictEqual(results[0].messages[1].line, 8);
			assert.strictEqual(results[0].messages[1].endLine, 8);
		});

		it("should emit correct columns in a blockquote", async () => {
			const code = [
				"> ```js",
				"> var bar = baz",
				">var foo = blah",
				"> ```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results[0].messages.length, 2);
			assert.strictEqual(
				results[0].messages[0].message,
				"'baz' is not defined.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
			assert.strictEqual(results[0].messages[0].column, 13);
			assert.strictEqual(results[0].messages[0].endLine, 2);
			assert.strictEqual(results[0].messages[0].endColumn, 16);
			assert.strictEqual(
				results[0].messages[1].message,
				"'blah' is not defined.",
			);
			assert.strictEqual(results[0].messages[1].line, 3);
			assert.strictEqual(results[0].messages[1].column, 12);
			assert.strictEqual(results[0].messages[1].endLine, 3);
			assert.strictEqual(results[0].messages[1].endColumn, 16);
		});

		it("should emit correct columns for a message spanning lines with different indentation", async () => {
			const code = [
				"> ```js",
				"> var x = 0 ===",
				">screenX;",
				"> ```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Expected literal to be on the right side of ===.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
			assert.strictEqual(results[0].messages[0].column, 11);
			assert.strictEqual(results[0].messages[0].endLine, 3);
			assert.strictEqual(results[0].messages[0].endColumn, 9);
		});

		// https://github.com/eslint/markdown/issues/77
		it("should emit correct line numbers with leading blank line", async () => {
			const code = [
				"### Heading",
				"",
				"```js",
				"",
				"console.log('a')",
				"```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results[0].messages[0].line, 5);
		});

		it("doesn't add end locations to messages without them", async () => {
			const code = ["```js", "!@#$%^&*()", "```"].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.ok(!("endLine" in results[0].messages[0]));
			assert.ok(!("endColumn" in results[0].messages[0]));
		});

		it("should emit correct line numbers with leading comments", async () => {
			const code = [
				"# Hello, world!",
				"",
				"<!-- eslint-disable yoda -->",
				"<!-- eslint-disable no-console -->",
				"",
				"```js",
				"var bar = baz",
				"",
				"console.log(0 === window.length)",
				"",
				"var foo = blah",
				"```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(
				results[0].messages[0].message,
				"'baz' is not defined.",
			);
			assert.strictEqual(results[0].messages[0].line, 7);
			assert.strictEqual(results[0].messages[0].endLine, 7);
			assert.strictEqual(
				results[0].messages[1].message,
				"'blah' is not defined.",
			);
			assert.strictEqual(results[0].messages[1].line, 11);
			assert.strictEqual(results[0].messages[1].endLine, 11);
		});

		it("should run on .mkdn files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.mkdn",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should run on .mdown files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.mdown",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should run on .markdown files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.markdown",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should run on files with any custom extension", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.custom",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should extract blocks and remap messages", async () => {
			const results = await eslint.lintFiles([
				path.resolve(__dirname, "./fixtures/long.md"),
			]);

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 5);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 10);
			assert.strictEqual(results[0].messages[0].column, 1);
			assert.strictEqual(
				results[0].messages[1].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[1].line, 16);
			assert.strictEqual(results[0].messages[1].column, 5);
			assert.strictEqual(
				results[0].messages[2].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[2].line, 24);
			assert.strictEqual(results[0].messages[2].column, 1);
			assert.strictEqual(
				results[0].messages[3].message,
				"Expected literal to be on the left side of ===.",
			);
			assert.strictEqual(results[0].messages[3].line, 38);
			assert.strictEqual(results[0].messages[3].column, 13);
			assert.strictEqual(
				results[0].messages[4].message,
				"Parsing error: Unexpected character '@'",
			);
			assert.strictEqual(results[0].messages[4].line, 46);
			assert.strictEqual(results[0].messages[4].column, 2);
		});

		// https://github.com/eslint/markdown/issues/181
		it("should work when called on nested code blocks in the same file", async () => {
			/*
			 * As of this writing, the nested code block, though it uses the same
			 * Markdown processor, must use a different extension or ESLint will not
			 * re-apply the processor on the nested code block. To work around that,
			 * a file named `test.md` contains a nested `markdown` code block in
			 * this test.
			 *
			 * https://github.com/eslint/eslint/pull/14227/files#r602802758
			 */
			const code = [
				"<!-- test.md -->",
				"",
				"````markdown",
				"<!-- test.md/0_0.markdown -->",
				"",
				"This test only repros if the MD files have a different number of lines before code blocks.",
				"",
				"```js",
				"// test.md/0_0.markdown/0_0.js",
				"console.log(0 === window.length)",
				"```",
				"````",
			].join("\n");
			const recursiveCli = initLegacyESLint("eslintrc.json", {
				extensions: [".js", ".markdown", ".md"],
			});
			const results = await recursiveCli.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 2);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 10);
			assert.strictEqual(
				results[0].messages[1].message,
				"Expected literal to be on the right side of ===.",
			);
			assert.strictEqual(results[0].messages[1].line, 10);
		});

		describe("configuration comments", () => {
			it("apply only to the code block immediately following", async () => {
				const code = [
					'<!-- eslint "yoda": ["error", "always"] -->',
					"<!-- eslint-disable no-console -->",
					"",
					"```js",
					"var literalFirst = 1 === window.length;",
					"console.log(literalFirst);",
					"var literalLast = window.length === 2;",
					"console.log(literalLast);",
					"```",
					"",
					"```js",
					"var literalFirst = 1 === window.length;",
					"console.log(literalFirst);",
					"var literalLast = window.length === 2;",
					"console.log(literalLast);",
					"```",
				].join("\n");
				const results = await eslint.lintText(code, {
					filePath: "test.md",
				});

				assert.strictEqual(results.length, 1);
				assert.strictEqual(results[0].messages.length, 4);
				assert.strictEqual(
					results[0].messages[0].message,
					"Expected literal to be on the left side of ===.",
				);
				assert.strictEqual(results[0].messages[0].line, 7);
				assert.strictEqual(
					results[0].messages[1].message,
					"Expected literal to be on the right side of ===.",
				);
				assert.strictEqual(results[0].messages[1].line, 12);
				assert.strictEqual(
					results[0].messages[2].message,
					"Unexpected console statement.",
				);
				assert.strictEqual(results[0].messages[2].line, 13);
				assert.strictEqual(
					results[0].messages[3].message,
					"Unexpected console statement.",
				);
				assert.strictEqual(results[0].messages[3].line, 15);
			});

			// https://github.com/eslint/markdown/issues/78
			it("preserves leading empty lines", async () => {
				const code = [
					"<!-- eslint no-restricted-syntax: ['error', 'Program > :first-child[directive][loc.start.line>2]'] -->",
					"",
					"```js",
					"",
					'"use strict";',
					"```",
				].join("\n");
				const results = await eslint.lintText(code, {
					filePath: "test.md",
				});

				assert.strictEqual(results.length, 1);
				assert.strictEqual(results[0].messages.length, 1);
				assert.strictEqual(
					results[0].messages[0].ruleId,
					"no-restricted-syntax",
				);
				assert.strictEqual(results[0].messages[0].line, 5);
			});

			describe("unused disable directives", () => {
				let unusedDisableESLint;

				beforeEach(() => {
					unusedDisableESLint = initLegacyESLint("eslintrc.json", {
						reportUnusedDisableDirectives: "error",
					});
				});

				it("reports unused disable directives", async () => {
					const code = [
						"<!-- eslint-disable no-console -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 35);
					assert.deepStrictEqual(results[0].messages[0].fix, {
						range: [0, 34],
						text: " ",
					});
				});

				it("reports unused disable directives correctly among multiple comments", async () => {
					const code = [
						"# Title",
						"",
						"<!-- eslint-disable yoda -->",
						"<!-- eslint-disable no-console -->",
						"",
						"```js",
						"var literalFirst = 1 === window.length;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 4);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 4);
					assert.strictEqual(results[0].messages[0].endColumn, 35);
				});

				it("reports unused disable-next-line directives", async () => {
					const code = [
						"<!-- eslint-disable-next-line no-console -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 45);
				});

				it("reports unused disable directives when paired with eslint-enable", async () => {
					const code = [
						"<!-- eslint-disable no-console -->",
						"<!-- eslint-enable no-console -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 35);
				});

				it("reports unused disable directives spanning multiple lines", async () => {
					const code = [
						"<!--",
						"eslint-disable",
						"no-console",
						"-->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 4);
					assert.strictEqual(results[0].messages[0].endColumn, 4);
				});

				it("reports code block errors alongside an unused directive in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console, no-alert",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 2);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-alert').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 6);
					assert.strictEqual(
						results[0].messages[1].ruleId,
						"no-undef",
					);
					assert.strictEqual(
						results[0].messages[1].message,
						"'missingVariable' is not defined.",
					);
					assert.strictEqual(results[0].messages[1].line, 6);
					assert.strictEqual(results[0].messages[1].column, 15);
					assert.strictEqual(results[0].messages[1].endLine, 6);
					assert.strictEqual(results[0].messages[1].endColumn, 30);
				});

				it("reports code block errors alongside an unused directive in a list item", async () => {
					const code = [
						"- <!--",
						"  eslint-disable no-console, no-alert",
						"  -->",
						"",
						"  ```js",
						"  console.log(missingVariable);",
						"  ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 2);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-alert').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 6);
					assert.strictEqual(
						results[0].messages[1].ruleId,
						"no-undef",
					);
					assert.strictEqual(
						results[0].messages[1].message,
						"'missingVariable' is not defined.",
					);
					assert.strictEqual(results[0].messages[1].line, 6);
					assert.strictEqual(results[0].messages[1].column, 15);
					assert.strictEqual(results[0].messages[1].endLine, 6);
					assert.strictEqual(results[0].messages[1].endColumn, 30);
				});

				it("reports only the directive comment when other HTML follows it", async () => {
					const code = [
						"<!-- eslint-disable no-console -- justification -->Important<!-- comment -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 52);
				});

				it("reports only a multiline directive comment when other HTML follows it in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->Important<!-- comment -->",
						">",
						"> ```js",
						"> var answer = 42;",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 6);
				});
			});

			describe("autofixing unused disable directives", () => {
				let fixUnusedEslint;

				beforeEach(() => {
					fixUnusedEslint = initLegacyESLint("eslintrc.json", {
						fix: true,
						reportUnusedDisableDirectives: "error",
					});
				});

				it("removes the entire HTML comment when all rules are unused", async () => {
					const code = [
						"<!-- eslint-disable no-console -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const expected = [
						" ",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("partially removes unused rules from the end of an HTML comment", async () => {
					const code = [
						"<!-- eslint-disable no-undef, no-console -->",
						"",
						"```js",
						"var answer = missingVariable;",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable no-undef -->",
						"",
						"```js",
						"var answer = missingVariable;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("partially removes unused rules from the beginning of an HTML comment", async () => {
					const code = [
						"<!-- eslint-disable no-console, no-undef -->",
						"",
						"```js",
						"var answer = missingVariable;",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable no-undef -->",
						"",
						"```js",
						"var answer = missingVariable;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("partially removes unused rules from the middle of an HTML comment", async () => {
					const code = [
						"<!-- eslint-disable no-console, no-alert, no-undef -->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable no-console, no-undef -->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment", async () => {
					const code = [
						"<!--",
						"eslint-disable no-console, no-alert, no-undef",
						"-->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const expected = [
						"<!--",
						"eslint-disable no-console, no-undef",
						"-->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console, no-alert, no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!--",
						"> eslint-disable no-console, no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment in a nested blockquote", async () => {
					const code = [
						"> > <!--",
						"> > eslint-disable no-console, no-alert, no-undef",
						"> > -->",
						"> >",
						"> > ```js",
						"> > console.log(missingVariable);",
						"> > ```",
					].join("\n");

					const expected = [
						"> > <!--",
						"> > eslint-disable no-console, no-undef",
						"> > -->",
						"> >",
						"> > ```js",
						"> > console.log(missingVariable);",
						"> > ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment in a list item", async () => {
					const code = [
						"- <!--",
						"  eslint-disable no-console, no-alert, no-undef",
						"  -->",
						"",
						"  ```js",
						"  console.log(missingVariable);",
						"  ```",
					].join("\n");

					const expected = [
						"- <!--",
						"  eslint-disable no-console, no-undef",
						"  -->",
						"",
						"  ```js",
						"  console.log(missingVariable);",
						"  ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes an unused rule listed on its own line of an HTML comment in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console,",
						"> no-alert,",
						"> no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!--",
						"> eslint-disable no-console,",
						"> no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes an unused rule from the first line of a multiline HTML comment in a blockquote", async () => {
					const code = [
						"> <!-- eslint-disable no-alert,",
						"> no-console, no-undef -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!-- eslint-disable no-console, no-undef -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes the entire multiline HTML comment in a blockquote when all rules are unused", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->",
						">",
						"> ```js",
						"> var answer = 42;",
						"> ```",
					].join("\n");

					const expected = [
						">  ",
						">",
						"> ```js",
						"> var answer = 42;",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("keeps code block error locations correct after removing an unused rule in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console, no-alert",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].ruleId,
						"no-undef",
					);
					assert.strictEqual(results[0].messages[0].line, 6);
					assert.strictEqual(results[0].messages[0].column, 15);
					assert.strictEqual(results[0].messages[0].endLine, 6);
					assert.strictEqual(results[0].messages[0].endColumn, 30);
				});

				it("removes only the directive comment when other HTML follows it", async () => {
					const code = [
						"<!-- eslint-disable no-console -- justification -->Important<!-- comment -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const expected = [
						" Important<!-- comment -->",
						"",
						"```js",
						"var answer = 42;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes only a multiline directive comment when other HTML follows it in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->Important<!-- comment -->",
						">",
						"> ```js",
						"> var answer = 42;",
						"> ```",
					].join("\n");

					const expected = [
						">  Important<!-- comment -->",
						">",
						"> ```js",
						"> var answer = 42;",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});
			});
		});

		describe("should fix code", () => {
			before(() => {
				eslint = initLegacyESLint("eslintrc.json", { fix: true });
			});

			it("in the simplest case", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					'console.log("Hello, world!")',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("across multiple lines", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					'console["log"]("Hello, world!")',
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					'console.log("Hello, world!")',
					'console.log("Hello, world!")',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("across multiple blocks", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					"```",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					'console.log("Hello, world!")',
					"```",
					"",
					"```js",
					'console.log("Hello, world!")',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with lines indented by spaces", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'    console["log"]("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'    console.log("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with lines indented by tabs", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'\tconsole["log"]("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'\tconsole.log("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("at the very start of a block", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"0 === window.length",
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"window.length === 0",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("in blocks with extra backticks", async () => {
				const input = [
					"This is Markdown.",
					"",
					"````js",
					'console["log"]("Hello, world!")',
					"````",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"````js",
					'console.log("Hello, world!")',
					"````",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with configuration comments", async () => {
				const input = [
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					'log: console["log"]("Hello, world!");',
					"```",
				].join("\n");
				const expected = [
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					'console.log("Hello, world!");',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("inside a list single line", async () => {
				const input = [
					"- Inside a list",
					"",
					"  ```js",
					'  console["log"]("Hello, world!")',
					"  ```",
				].join("\n");
				const expected = [
					"- Inside a list",
					"",
					"  ```js",
					'  console.log("Hello, world!")',
					"  ```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("inside a list multi line", async () => {
				const input = [
					"- Inside a list",
					"",
					"   ```js",
					'   console["log"]("Hello, world!")',
					'   console["log"]("Hello, world!")',
					"   ",
					"   var obj = {",
					"     hello: window['name']",
					"   }",
					"   ```",
				].join("\n");
				const expected = [
					"- Inside a list",
					"",
					"   ```js",
					'   console.log("Hello, world!")',
					'   console.log("Hello, world!")',
					"   ",
					"   var obj = {",
					"     hello: window.name",
					"   }",
					"   ```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with multiline autofix and CRLF", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"console.log('Hello, \\",
					"world!' === window.name)",
					"console.log('Hello, \\",
					"world!' === window.name)",
					"```",
				].join("\r\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"console.log(window.name === 'Hello, \\",
					"world!')",
					"console.log(window.name === 'Hello, \\",
					"world!')",
					"```",
				].join("\r\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			// https://spec.commonmark.org/0.28/#fenced-code-blocks
			describe("when indented", () => {
				it("by one space", async () => {
					const input = [
						"This is Markdown.",
						"",
						" ```js",
						' console["log"]("Hello, world!")',
						' console["log"]("Hello, world!")',
						" ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						" ```js",
						' console.log("Hello, world!")',
						' console.log("Hello, world!")',
						" ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("by two spaces", async () => {
					const input = [
						"This is Markdown.",
						"",
						"  ```js",
						'  console["log"]("Hello, world!")',
						'  console["log"]("Hello, world!")',
						"  ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"  ```js",
						'  console.log("Hello, world!")',
						'  console.log("Hello, world!")',
						"  ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("by three spaces", async () => {
					const input = [
						"This is Markdown.",
						"",
						"   ```js",
						'   console["log"]("Hello, world!")',
						'   console["log"]("Hello, world!")',
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"   ```js",
						'   console.log("Hello, world!")',
						'   console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("and the closing fence is differently indented", async () => {
					const input = [
						"This is Markdown.",
						"",
						" ```js",
						' console["log"]("Hello, world!")',
						' console["log"]("Hello, world!")',
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						" ```js",
						' console.log("Hello, world!")',
						' console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("underindented", async () => {
					const input = [
						"This is Markdown.",
						"",
						"   ```js",
						' console["log"]("Hello, world!")',
						'  console["log"]("Hello, world!")',
						'     console["log"]("Hello, world!")',
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"   ```js",
						' console.log("Hello, world!")',
						'  console.log("Hello, world!")',
						'     console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("multiline autofix", async () => {
					const input = [
						"This is Markdown.",
						"",
						"   ```js",
						"   console.log('Hello, \\",
						"   world!' === window.name)",
						"   console.log('Hello, \\",
						"   world!' === window.name)",
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"   ```js",
						"   console.log(window.name === 'Hello, \\",
						"   world!')",
						"   console.log(window.name === 'Hello, \\",
						"   world!')",
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("underindented multiline autofix", async () => {
					const input = [
						"   ```js",
						' console["log"]("Hello, world!")',
						"  console.log('Hello, \\",
						"  world!' === window.name)",
						'     console["log"]("Hello, world!")',
						"   ```",
					].join("\n");

					// The Markdown parser doesn't have any concept of a "negative"
					// indent left of the opening code fence, so autofixes move
					// lines that were previously underindented to the same level
					// as the opening code fence.
					const expected = [
						"   ```js",
						' console.log("Hello, world!")',
						"  console.log(window.name === 'Hello, \\",
						"   world!')",
						'     console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("multiline autofix in blockquote", async () => {
					const input = [
						"This is Markdown.",
						"",
						">   ```js",
						">   console.log('Hello, \\",
						">   world!' === window.name)",
						">   console.log('Hello, \\",
						">   world!' === window.name)",
						">   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						">   ```js",
						">   console.log(window.name === 'Hello, \\",
						">   world!')",
						">   console.log(window.name === 'Hello, \\",
						">   world!')",
						">   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("multiline autofix in nested blockquote", async () => {
					const input = [
						"This is Markdown.",
						"",
						"> This is a nested blockquote.",
						">",
						"> >   ```js",
						"> >  console.log('Hello, \\",
						"> > new\\",
						"> > world!' === window.name)",
						"> >  console.log('Hello, \\",
						"> >    world!' === window.name)",
						"> >   ```",
					].join("\n");

					// The Markdown parser doesn't have any concept of a "negative"
					// indent left of the opening code fence, so autofixes move
					// lines that were previously underindented to the same level
					// as the opening code fence.
					const expected = [
						"This is Markdown.",
						"",
						"> This is a nested blockquote.",
						">",
						"> >   ```js",
						"> >  console.log(window.name === 'Hello, \\",
						"> >   new\\",
						"> >   world!')",
						"> >  console.log(window.name === 'Hello, \\",
						"> >    world!')",
						"> >   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("by one space with comments", async () => {
					const input = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						" ```js",
						' log: console["log"]("Hello, world!");',
						' log: console["log"]("Hello, world!");',
						" ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						" ```js",
						' console.log("Hello, world!");',
						' console.log("Hello, world!");',
						" ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("unevenly by two spaces with comments", async () => {
					const input = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						"  ```js",
						' log: console["log"]("Hello, world!");',
						'  log: console["log"]("Hello, world!");',
						'   log: console["log"]("Hello, world!");',
						"  ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						"  ```js",
						' console.log("Hello, world!");',
						'  console.log("Hello, world!");',
						'   console.log("Hello, world!");',
						"  ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				describe("inside a list", () => {
					it("normally", async () => {
						const input = [
							"- This is a Markdown list.",
							"",
							"  ```js",
							'  console["log"]("Hello, world!")',
							'  console["log"]("Hello, world!")',
							"  ```",
						].join("\n");
						const expected = [
							"- This is a Markdown list.",
							"",
							"  ```js",
							'  console.log("Hello, world!")',
							'  console.log("Hello, world!")',
							"  ```",
						].join("\n");
						const results = await eslint.lintText(input, {
							filePath: "test.md",
						});
						const actual = results[0].output;

						assert.strictEqual(actual, expected);
					});

					it("by one space", async () => {
						const input = [
							"- This is a Markdown list.",
							"",
							"   ```js",
							'   console["log"]("Hello, world!")',
							'   console["log"]("Hello, world!")',
							"   ```",
						].join("\n");
						const expected = [
							"- This is a Markdown list.",
							"",
							"   ```js",
							'   console.log("Hello, world!")',
							'   console.log("Hello, world!")',
							"   ```",
						].join("\n");
						const results = await eslint.lintText(input, {
							filePath: "test.md",
						});
						const actual = results[0].output;

						assert.strictEqual(actual, expected);
					});
				});
			});

			it("with multiple rules", async () => {
				const input = [
					"## Hello!",
					"",
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					"var obj = {",
					"  some: window['name']",
					"}",
					"",
					'console["log"]("opop");',
					"",
					"function hello() {",
					"  done: return false;",
					"};",
					"```",
				].join("\n");
				const expected = [
					"## Hello!",
					"",
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					"var obj = {",
					"  some: window.name",
					"}",
					"",
					'console.log("opop");',
					"",
					"function hello() {",
					"  return false;",
					"};",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});
		});
	});
});

describe("FlatESLint", () => {
	describe("recommended config", () => {
		let eslint;
		const shortText = [
			"```js",
			"var unusedVar = console.log(undef);",
			"'unused expression';",
			"```",
		].join("\n");

		before(() => {
			eslint = initFlatESLint("recommended.js");
		});

		it("should include the plugin", async () => {
			const config = await eslint.calculateConfigForFile("test.md");

			assert.notStrictEqual(config.plugins.markdown, undefined);
		});

		it("applies convenience configuration", async () => {
			const config = await eslint.calculateConfigForFile(
				"subdir/test.md/0.js",
			);

			assert.deepStrictEqual(config.languageOptions.parserOptions, {
				ecmaFeatures: {
					impliedStrict: true,
				},
				sourceType: "module", // set by js language's `normalizeLanguageOptions()`
			});
			assert.strictEqual(config.rules["eol-last"][0], 0);
			assert.strictEqual(config.rules["no-undef"][0], 0);
			assert.strictEqual(config.rules["no-unused-expressions"][0], 0);
			assert.strictEqual(config.rules["no-unused-vars"][0], 0);
			assert.strictEqual(config.rules["padded-blocks"][0], 0);
			assert.strictEqual(config.rules.strict[0], 0);
			assert.strictEqual(config.rules["unicode-bom"][0], 0);
		});

		it("overrides configure processor to parse .md file code blocks", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(results[0].messages[0].ruleId, "no-console");
		});

		it("should configure recommended rules", () => {
			const actualRuleIds = Object.keys(
				plugin.configs.recommended[0].rules,
			);
			const expectedRuleIds = Object.entries(plugin.rules)
				.filter(([, rule]) => rule.meta.docs.recommended)
				.map(([name]) => `markdown/${name}`);
			assert.deepStrictEqual(actualRuleIds, expectedRuleIds);
		});
	});

	describe("plugin", () => {
		let eslint;
		const shortText = ["```js", "console.log(42);", "```"].join("\n");

		before(() => {
			eslint = initFlatESLint("eslint.config.js");
		});

		it("should run on .md files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should emit correct line numbers", async () => {
			const code = [
				"# Hello, world!",
				"",
				"",
				"```js",
				"var bar = baz",
				"",
				"",
				"var foo = blah",
				"```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(
				results[0].messages[0].message,
				"'baz' is not defined.",
			);
			assert.strictEqual(results[0].messages[0].line, 5);
			assert.strictEqual(results[0].messages[0].endLine, 5);
			assert.strictEqual(
				results[0].messages[1].message,
				"'blah' is not defined.",
			);
			assert.strictEqual(results[0].messages[1].line, 8);
			assert.strictEqual(results[0].messages[1].endLine, 8);
		});

		it("should emit correct columns in a blockquote", async () => {
			const code = [
				"> ```js",
				"> var bar = baz",
				">var foo = blah",
				"> ```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results[0].messages.length, 2);
			assert.strictEqual(
				results[0].messages[0].message,
				"'baz' is not defined.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
			assert.strictEqual(results[0].messages[0].column, 13);
			assert.strictEqual(results[0].messages[0].endLine, 2);
			assert.strictEqual(results[0].messages[0].endColumn, 16);
			assert.strictEqual(
				results[0].messages[1].message,
				"'blah' is not defined.",
			);
			assert.strictEqual(results[0].messages[1].line, 3);
			assert.strictEqual(results[0].messages[1].column, 12);
			assert.strictEqual(results[0].messages[1].endLine, 3);
			assert.strictEqual(results[0].messages[1].endColumn, 16);
		});

		it("should emit correct columns for a message spanning lines with different indentation", async () => {
			const code = [
				"> ```js",
				"> var x = 0 ===",
				">screenX;",
				"> ```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Expected literal to be on the right side of ===.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
			assert.strictEqual(results[0].messages[0].column, 11);
			assert.strictEqual(results[0].messages[0].endLine, 3);
			assert.strictEqual(results[0].messages[0].endColumn, 9);
		});

		// https://github.com/eslint/markdown/issues/77
		it("should emit correct line numbers with leading blank line", async () => {
			const code = [
				"### Heading",
				"",
				"```js",
				"",
				"console.log('a')",
				"```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results[0].messages[0].line, 5);
		});

		it("doesn't add end locations to messages without them", async () => {
			const code = ["```js", "!@#$%^&*()", "```"].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.ok(!("endLine" in results[0].messages[0]));
			assert.ok(!("endColumn" in results[0].messages[0]));
		});

		it("should emit correct line numbers with leading comments", async () => {
			const code = [
				"# Hello, world!",
				"",
				"<!-- eslint-disable yoda -->",
				"<!-- eslint-disable no-console -->",
				"",
				"```js",
				"var bar = baz",
				"",
				"console.log(0 === window.length)",
				"",
				"var foo = blah",
				"```",
			].join("\n");
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(
				results[0].messages[0].message,
				"'baz' is not defined.",
			);
			assert.strictEqual(results[0].messages[0].line, 7);
			assert.strictEqual(results[0].messages[0].endLine, 7);
			assert.strictEqual(
				results[0].messages[1].message,
				"'blah' is not defined.",
			);
			assert.strictEqual(results[0].messages[1].line, 11);
			assert.strictEqual(results[0].messages[1].endLine, 11);
		});

		it("should run on .mkdn files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.mkdn",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should run on .mdown files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.mdown",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should run on .markdown files", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.markdown",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should run on files with any custom extension", async () => {
			const results = await eslint.lintText(shortText, {
				filePath: "test.custom",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 2);
		});

		it("should extract blocks and remap messages", async () => {
			const results = await eslint.lintFiles([
				path.resolve(__dirname, "./fixtures/long.md"),
			]);

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 5);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 10);
			assert.strictEqual(results[0].messages[0].column, 1);
			assert.strictEqual(
				results[0].messages[1].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[1].line, 16);
			assert.strictEqual(results[0].messages[1].column, 5);
			assert.strictEqual(
				results[0].messages[2].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[2].line, 24);
			assert.strictEqual(results[0].messages[2].column, 1);
			assert.strictEqual(
				results[0].messages[3].message,
				"Expected literal to be on the left side of ===.",
			);
			assert.strictEqual(results[0].messages[3].line, 38);
			assert.strictEqual(results[0].messages[3].column, 13);
			assert.strictEqual(
				results[0].messages[4].message,
				"Parsing error: Unexpected character '@'",
			);
			assert.strictEqual(results[0].messages[4].line, 46);
			assert.strictEqual(results[0].messages[4].column, 2);
		});

		it("parses when file name includes lowercase, uppercase, slashes, and spaces", async () => {
			const results = await eslint.lintFiles([
				path.resolve(__dirname, "./fixtures/filename.md"),
			]);

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 4);
			assert.strictEqual(results[0].messages[0].column, 1);
		});

		// https://github.com/eslint/markdown/issues/181
		it("should work when called on nested code blocks in the same file", async () => {
			/*
			 * As of this writing, the nested code block, though it uses the same
			 * Markdown processor, must use a different extension or ESLint will not
			 * re-apply the processor on the nested code block. To work around that,
			 * a file named `test.md` contains a nested `markdown` code block in
			 * this test.
			 *
			 * https://github.com/eslint/eslint/pull/14227/files#r602802758
			 */
			const code = [
				"<!-- test.md -->",
				"",
				"````markdown",
				"<!-- test.md/0_0.markdown -->",
				"",
				"This test only repros if the MD files have a different number of lines before code blocks.",
				"",
				"```js",
				"// test.md/0_0.markdown/0_0.js",
				"console.log(0 === window.length)",
				"```",
				"````",
			].join("\n");
			const recursiveCli = initLegacyESLint("eslintrc.json", {
				extensions: [".js", ".markdown", ".md"],
			});
			const results = await recursiveCli.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 2);
			assert.strictEqual(
				results[0].messages[0].message,
				"Unexpected console statement.",
			);
			assert.strictEqual(results[0].messages[0].line, 10);
			assert.strictEqual(
				results[0].messages[1].message,
				"Expected literal to be on the right side of ===.",
			);
			assert.strictEqual(results[0].messages[1].line, 10);
		});

		describe("configuration comments", () => {
			it("apply only to the code block immediately following", async () => {
				const code = [
					'<!-- eslint "yoda": ["error", "always"] -->',
					"<!-- eslint-disable no-console -->",
					"",
					"```js",
					"var literalFirst = 1 === window.length;",
					"console.log(literalFirst);",
					"var literalLast = window.length === 2;",
					"console.log(literalLast);",
					"```",
					"",
					"```js",
					"var literalFirst = 1 === window.length;",
					"console.log(literalFirst);",
					"var literalLast = window.length === 2;",
					"console.log(literalLast);",
					"```",
				].join("\n");
				const results = await eslint.lintText(code, {
					filePath: "test.md",
				});

				assert.strictEqual(results.length, 1);
				assert.strictEqual(results[0].messages.length, 4);
				assert.strictEqual(
					results[0].messages[0].message,
					"Expected literal to be on the left side of ===.",
				);
				assert.strictEqual(results[0].messages[0].line, 7);
				assert.strictEqual(
					results[0].messages[1].message,
					"Expected literal to be on the right side of ===.",
				);
				assert.strictEqual(results[0].messages[1].line, 12);
				assert.strictEqual(
					results[0].messages[2].message,
					"Unexpected console statement.",
				);
				assert.strictEqual(results[0].messages[2].line, 13);
				assert.strictEqual(
					results[0].messages[3].message,
					"Unexpected console statement.",
				);
				assert.strictEqual(results[0].messages[3].line, 15);
			});

			// https://github.com/eslint/markdown/issues/78
			it("preserves leading empty lines", async () => {
				const code = [
					"<!-- eslint no-restricted-syntax: ['error', 'Program > :first-child[directive][loc.start.line>2]'] -->",
					"",
					"```js",
					"",
					'"use strict";',
					"```",
				].join("\n");
				const results = await eslint.lintText(code, {
					filePath: "test.md",
				});

				assert.strictEqual(results.length, 1);
				assert.strictEqual(results[0].messages.length, 1);
				assert.strictEqual(
					results[0].messages[0].ruleId,
					"no-restricted-syntax",
				);
				assert.strictEqual(results[0].messages[0].line, 5);
			});

			describe("unused disable directives", () => {
				let unusedDisableESLint;

				beforeEach(() => {
					unusedDisableESLint = initFlatESLint("eslint.config.js", {
						overrideConfig: {
							linterOptions: {
								reportUnusedDisableDirectives: "error",
							},
						},
					});
				});

				it("reports unused disable directives", async () => {
					const code = [
						"<!-- eslint-disable no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 35);
					assert.deepStrictEqual(results[0].messages[0].fix, {
						range: [0, 34],
						text: " ",
					});
				});

				it("reports unused disable directives correctly among multiple comments", async () => {
					const code = [
						"# Title",
						"",
						"<!-- eslint-disable yoda -->",
						"<!-- eslint-disable no-console -->",
						"",
						"```js",
						"const literalFirst = 1 === window.length;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 4);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 4);
					assert.strictEqual(results[0].messages[0].endColumn, 35);
				});

				it("reports unused disable-next-line directives", async () => {
					const code = [
						"<!-- eslint-disable-next-line no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 45);
				});

				it("reports unused disable directives when paired with eslint-enable", async () => {
					const code = [
						"<!-- eslint-disable no-console -->",
						"<!-- eslint-enable no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 35);
				});

				it("reports unused disable directives spanning multiple lines", async () => {
					const code = [
						"<!--",
						"eslint-disable",
						"no-console",
						"-->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 4);
					assert.strictEqual(results[0].messages[0].endColumn, 4);
				});

				it("reports code block errors alongside an unused directive in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console, no-alert",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 2);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-alert').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 6);
					assert.strictEqual(
						results[0].messages[1].ruleId,
						"no-undef",
					);
					assert.strictEqual(
						results[0].messages[1].message,
						"'missingVariable' is not defined.",
					);
					assert.strictEqual(results[0].messages[1].line, 6);
					assert.strictEqual(results[0].messages[1].column, 15);
					assert.strictEqual(results[0].messages[1].endLine, 6);
					assert.strictEqual(results[0].messages[1].endColumn, 30);
				});

				it("reports code block errors alongside an unused directive in a list item", async () => {
					const code = [
						"- <!--",
						"  eslint-disable no-console, no-alert",
						"  -->",
						"",
						"  ```js",
						"  console.log(missingVariable);",
						"  ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 2);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-alert').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 6);
					assert.strictEqual(
						results[0].messages[1].ruleId,
						"no-undef",
					);
					assert.strictEqual(
						results[0].messages[1].message,
						"'missingVariable' is not defined.",
					);
					assert.strictEqual(results[0].messages[1].line, 6);
					assert.strictEqual(results[0].messages[1].column, 15);
					assert.strictEqual(results[0].messages[1].endLine, 6);
					assert.strictEqual(results[0].messages[1].endColumn, 30);
				});

				it("reports a directive that follows another comment in the same HTML node", async () => {
					const code = [
						"# Heading",
						"",
						"<!-- note --><!-- eslint-disable no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 3);
					assert.strictEqual(results[0].messages[0].column, 14);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 48);
				});

				it("reports a directive that follows a multiline comment in a blockquote", async () => {
					const code = [
						"> <!--",
						"> note",
						"> --><!-- eslint-disable no-console --> text",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 3);
					assert.strictEqual(results[0].messages[0].column, 6);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 40);
				});

				it("reports an indented multiline directive in a blockquote", async () => {
					const code = [
						">   <!-- eslint-disable",
						">   no-console --> text",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 5);
					assert.strictEqual(results[0].messages[0].endLine, 2);
					assert.strictEqual(results[0].messages[0].endColumn, 19);
				});

				it("reports a multiline directive after a tab in a blockquote", async () => {
					const code = [
						">\t<!-- eslint-disable",
						">\tno-console --> text",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 2);
					assert.strictEqual(results[0].messages[0].endColumn, 17);
				});

				["\u2028", "\u2029"].forEach(separator => {
					it(`reports code block errors on the correct line after a directive containing U+${separator.codePointAt(0).toString(16)}`, async () => {
						const code = [
							`<!-- eslint-disable no-alert -- a${separator}b --> note`,
							"",
							"```js",
							"console.log(missingVariable);",
							"```",
						].join("\n");

						const results = await unusedDisableESLint.lintText(
							code,
							{
								filePath: "test.md",
							},
						);
						const message = results[0].messages.find(
							({ ruleId }) => ruleId === "no-undef",
						);

						assert.strictEqual(message.line, 4);
						assert.strictEqual(message.column, 13);
						assert.strictEqual(message.endLine, 4);
						assert.strictEqual(message.endColumn, 28);
					});
				});

				it("reports a directive on the correct line when lines end with carriage returns", async () => {
					const code = [
						"# Heading",
						"",
						"<!-- note --><!-- eslint-disable no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\r");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 3);
					assert.strictEqual(results[0].messages[0].column, 14);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 48);
				});

				it("reports a directive on the correct line when lines end with CRLF", async () => {
					const code = [
						"# Heading",
						"",
						"<!-- note --><!-- eslint-disable no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\r\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 3);
					assert.strictEqual(results[0].messages[0].column, 14);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 48);
				});

				it("reports only the directive comment when other HTML follows it", async () => {
					const code = [
						"<!-- eslint-disable no-console -- justification -->Important<!-- comment -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 1);
					assert.strictEqual(results[0].messages[0].endLine, 1);
					assert.strictEqual(results[0].messages[0].endColumn, 52);
				});

				it("reports only a multiline directive comment when other HTML follows it in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->Important<!-- comment -->",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const results = await unusedDisableESLint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results.length, 1);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].message,
						"Unused eslint-disable directive (no problems were reported from 'no-console').",
					);
					assert.strictEqual(results[0].messages[0].line, 1);
					assert.strictEqual(results[0].messages[0].column, 3);
					assert.strictEqual(results[0].messages[0].endLine, 3);
					assert.strictEqual(results[0].messages[0].endColumn, 6);
				});
			});

			describe("autofixing unused disable directives", () => {
				let fixUnusedEslint;

				beforeEach(() => {
					fixUnusedEslint = initFlatESLint("eslint.config.js", {
						fix: true,
						overrideConfig: {
							linterOptions: {
								reportUnusedDisableDirectives: "error",
							},
						},
					});
				});

				it("removes the entire HTML comment when all rules are unused", async () => {
					const code = [
						"<!-- eslint-disable no-console -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const expected = [
						" ",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("partially removes unused rules from the end of an HTML comment", async () => {
					const code = [
						"<!-- eslint-disable no-undef, no-console -->",
						"",
						"```js",
						"const answer = missingVariable;",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable no-undef -->",
						"",
						"```js",
						"const answer = missingVariable;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("partially removes unused rules from the beginning of an HTML comment", async () => {
					const code = [
						"<!-- eslint-disable no-console, no-undef -->",
						"",
						"```js",
						"const answer = missingVariable;",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable no-undef -->",
						"",
						"```js",
						"const answer = missingVariable;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("partially removes unused rules from the middle of an HTML comment", async () => {
					const code = [
						"<!-- eslint-disable no-console, no-alert, no-undef -->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable no-console, no-undef -->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment", async () => {
					const code = [
						"<!--",
						"eslint-disable no-console, no-alert, no-undef",
						"-->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const expected = [
						"<!--",
						"eslint-disable no-console, no-undef",
						"-->",
						"",
						"```js",
						"console.log(missingVariable);",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console, no-alert, no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!--",
						"> eslint-disable no-console, no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment in a nested blockquote", async () => {
					const code = [
						"> > <!--",
						"> > eslint-disable no-console, no-alert, no-undef",
						"> > -->",
						"> >",
						"> > ```js",
						"> > console.log(missingVariable);",
						"> > ```",
					].join("\n");

					const expected = [
						"> > <!--",
						"> > eslint-disable no-console, no-undef",
						"> > -->",
						"> >",
						"> > ```js",
						"> > console.log(missingVariable);",
						"> > ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules from a multiline HTML comment in a list item", async () => {
					const code = [
						"- <!--",
						"  eslint-disable no-console, no-alert, no-undef",
						"  -->",
						"",
						"  ```js",
						"  console.log(missingVariable);",
						"  ```",
					].join("\n");

					const expected = [
						"- <!--",
						"  eslint-disable no-console, no-undef",
						"  -->",
						"",
						"  ```js",
						"  console.log(missingVariable);",
						"  ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes an unused rule listed on its own line of an HTML comment in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console,",
						"> no-alert,",
						"> no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!--",
						"> eslint-disable no-console,",
						"> no-undef",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes an unused rule from the first line of a multiline HTML comment in a blockquote", async () => {
					const code = [
						"> <!-- eslint-disable no-alert,",
						"> no-console, no-undef -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!-- eslint-disable no-console, no-undef -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes the entire multiline HTML comment in a blockquote when all rules are unused", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const expected = [
						">  ",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("keeps code block error locations correct after removing an unused rule in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console, no-alert",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->",
						">",
						"> ```js",
						"> console.log(missingVariable);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
					assert.strictEqual(results[0].messages.length, 1);
					assert.strictEqual(
						results[0].messages[0].ruleId,
						"no-undef",
					);
					assert.strictEqual(results[0].messages[0].line, 6);
					assert.strictEqual(results[0].messages[0].column, 15);
					assert.strictEqual(results[0].messages[0].endLine, 6);
					assert.strictEqual(results[0].messages[0].endColumn, 30);
				});

				it("removes an unused rule from a multiline HTML comment whose justification contains */", async () => {
					const code = [
						"<!-- eslint-disable",
						"no-console, no-alert -- see src/**/*.js -->",
						"",
						"```js",
						"console.log(42);",
						"```",
					].join("\n");

					const expected = [
						"<!-- eslint-disable",
						"no-console -- see src/**/*.js -->",
						"",
						"```js",
						"console.log(42);",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes an unused rule from a multiline HTML comment in a blockquote whose justification contains */", async () => {
					const code = [
						"> <!-- eslint-disable",
						"> no-console, no-alert -- see src/**/*.js -->",
						">",
						"> ```js",
						"> console.log(42);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!-- eslint-disable",
						"> no-console -- see src/**/*.js -->",
						">",
						"> ```js",
						"> console.log(42);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes unused rules listed after */ in an HTML comment", async () => {
					const code = [
						"> <!-- eslint-disable no-console, foo*/bar, no-alert,",
						"> baz*/qux, no-undef -->",
						">",
						"> ```js",
						"> console.log(42);",
						"> ```",
					].join("\n");

					const expected = [
						"> <!-- eslint-disable no-console, foo*/bar,",
						"> baz*/qux -->",
						">",
						"> ```js",
						"> console.log(42);",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				["\n", "\r\n", "\r"].forEach(eol => {
					it(`removes unused rules from a multiline HTML comment in a blockquote when lines end with ${JSON.stringify(eol)}`, async () => {
						const code = [
							"> <!-- eslint-disable no-console, no-alert,",
							"> no-undef -->",
							">",
							"> ```js",
							"> console.log(42);",
							"> ```",
						].join(eol);

						const expected = [
							"> <!-- eslint-disable no-console -->",
							">",
							"> ```js",
							"> console.log(42);",
							"> ```",
						].join(eol);

						const results = await fixUnusedEslint.lintText(code, {
							filePath: "test.md",
						});

						assert.strictEqual(results[0].output, expected);
					});

					it(`removes an unused rule from an HTML comment that follows a multiline one when lines end with ${JSON.stringify(eol)}`, async () => {
						const code = [
							"> <!-- eslint-disable",
							"> no-console -->",
							"> <!-- eslint-disable no-alert -->",
							">",
							"> ```js",
							"> console.log(42);",
							"> ```",
						].join(eol);

						const expected = [
							"> <!-- eslint-disable",
							"> no-console -->",
							">  ",
							">",
							"> ```js",
							"> console.log(42);",
							"> ```",
						].join(eol);

						const results = await fixUnusedEslint.lintText(code, {
							filePath: "test.md",
						});

						assert.strictEqual(results[0].output, expected);
					});
				});

				it("removes only the directive comment when other HTML follows it", async () => {
					const code = [
						"<!-- eslint-disable no-console -- justification -->Important<!-- comment -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const expected = [
						" Important<!-- comment -->",
						"",
						"```js",
						"const answer = 42;",
						"```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});

				it("removes only a multiline directive comment when other HTML follows it in a blockquote", async () => {
					const code = [
						"> <!--",
						"> eslint-disable no-console",
						"> -->Important<!-- comment -->",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const expected = [
						">  Important<!-- comment -->",
						">",
						"> ```js",
						"> const answer = 42;",
						"> ```",
					].join("\n");

					const results = await fixUnusedEslint.lintText(code, {
						filePath: "test.md",
					});

					assert.strictEqual(results[0].output, expected);
				});
			});
		});

		describe("should fix code", () => {
			before(() => {
				eslint = initFlatESLint("eslint.config.js", { fix: true });
			});

			it("in the simplest case", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					'console.log("Hello, world!")',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("across multiple lines", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					'console["log"]("Hello, world!")',
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					'console.log("Hello, world!")',
					'console.log("Hello, world!")',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("across multiple blocks", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					"```",
					"",
					"```js",
					'console["log"]("Hello, world!")',
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					'console.log("Hello, world!")',
					"```",
					"",
					"```js",
					'console.log("Hello, world!")',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with lines indented by spaces", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'    console["log"]("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'    console.log("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with lines indented by tabs", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'\tconsole["log"]("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"function test() {",
					'\tconsole.log("Hello, world!")',
					"}",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("at the very start of a block", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"0 === window.length",
					"```",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"window.length === 0",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("in blocks with extra backticks", async () => {
				const input = [
					"This is Markdown.",
					"",
					"````js",
					'console["log"]("Hello, world!")',
					"````",
				].join("\n");
				const expected = [
					"This is Markdown.",
					"",
					"````js",
					'console.log("Hello, world!")',
					"````",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with configuration comments", async () => {
				const input = [
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					'log: console["log"]("Hello, world!");',
					"```",
				].join("\n");
				const expected = [
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					'console.log("Hello, world!");',
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("inside a list single line", async () => {
				const input = [
					"- Inside a list",
					"",
					"  ```js",
					'  console["log"]("Hello, world!")',
					"  ```",
				].join("\n");
				const expected = [
					"- Inside a list",
					"",
					"  ```js",
					'  console.log("Hello, world!")',
					"  ```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("inside a list multi line", async () => {
				const input = [
					"- Inside a list",
					"",
					"   ```js",
					'   console["log"]("Hello, world!")',
					'   console["log"]("Hello, world!")',
					"   ",
					"   var obj = {",
					"     hello: window['name']",
					"   }",
					"   ```",
				].join("\n");
				const expected = [
					"- Inside a list",
					"",
					"   ```js",
					'   console.log("Hello, world!")',
					'   console.log("Hello, world!")',
					"   ",
					"   var obj = {",
					"     hello: window.name",
					"   }",
					"   ```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			it("with multiline autofix and CRLF", async () => {
				const input = [
					"This is Markdown.",
					"",
					"```js",
					"console.log('Hello, \\",
					"world!' === window.name)",
					"console.log('Hello, \\",
					"world!' === window.name)",
					"```",
				].join("\r\n");
				const expected = [
					"This is Markdown.",
					"",
					"```js",
					"console.log(window.name === 'Hello, \\",
					"world!')",
					"console.log(window.name === 'Hello, \\",
					"world!')",
					"```",
				].join("\r\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});

			// https://spec.commonmark.org/0.28/#fenced-code-blocks
			describe("when indented", () => {
				it("by one space", async () => {
					const input = [
						"This is Markdown.",
						"",
						" ```js",
						' console["log"]("Hello, world!")',
						' console["log"]("Hello, world!")',
						" ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						" ```js",
						' console.log("Hello, world!")',
						' console.log("Hello, world!")',
						" ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("by two spaces", async () => {
					const input = [
						"This is Markdown.",
						"",
						"  ```js",
						'  console["log"]("Hello, world!")',
						'  console["log"]("Hello, world!")',
						"  ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"  ```js",
						'  console.log("Hello, world!")',
						'  console.log("Hello, world!")',
						"  ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("by three spaces", async () => {
					const input = [
						"This is Markdown.",
						"",
						"   ```js",
						'   console["log"]("Hello, world!")',
						'   console["log"]("Hello, world!")',
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"   ```js",
						'   console.log("Hello, world!")',
						'   console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("and the closing fence is differently indented", async () => {
					const input = [
						"This is Markdown.",
						"",
						" ```js",
						' console["log"]("Hello, world!")',
						' console["log"]("Hello, world!")',
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						" ```js",
						' console.log("Hello, world!")',
						' console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("underindented", async () => {
					const input = [
						"This is Markdown.",
						"",
						"   ```js",
						' console["log"]("Hello, world!")',
						'  console["log"]("Hello, world!")',
						'     console["log"]("Hello, world!")',
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"   ```js",
						' console.log("Hello, world!")',
						'  console.log("Hello, world!")',
						'     console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("multiline autofix", async () => {
					const input = [
						"This is Markdown.",
						"",
						"   ```js",
						"   console.log('Hello, \\",
						"   world!' === window.name)",
						"   console.log('Hello, \\",
						"   world!' === window.name)",
						"   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"   ```js",
						"   console.log(window.name === 'Hello, \\",
						"   world!')",
						"   console.log(window.name === 'Hello, \\",
						"   world!')",
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("underindented multiline autofix", async () => {
					const input = [
						"   ```js",
						' console["log"]("Hello, world!")',
						"  console.log('Hello, \\",
						"  world!' === window.name)",
						'     console["log"]("Hello, world!")',
						"   ```",
					].join("\n");

					// The Markdown parser doesn't have any concept of a "negative"
					// indent left of the opening code fence, so autofixes move
					// lines that were previously underindented to the same level
					// as the opening code fence.
					const expected = [
						"   ```js",
						' console.log("Hello, world!")',
						"  console.log(window.name === 'Hello, \\",
						"   world!')",
						'     console.log("Hello, world!")',
						"   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("multiline autofix in blockquote", async () => {
					const input = [
						"This is Markdown.",
						"",
						">   ```js",
						">   console.log('Hello, \\",
						">   world!' === window.name)",
						">   console.log('Hello, \\",
						">   world!' === window.name)",
						">   ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						">   ```js",
						">   console.log(window.name === 'Hello, \\",
						">   world!')",
						">   console.log(window.name === 'Hello, \\",
						">   world!')",
						">   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("multiline autofix in nested blockquote", async () => {
					const input = [
						"This is Markdown.",
						"",
						"> This is a nested blockquote.",
						">",
						"> >   ```js",
						"> >  console.log('Hello, \\",
						"> > new\\",
						"> > world!' === window.name)",
						"> >  console.log('Hello, \\",
						"> >    world!' === window.name)",
						"> >   ```",
					].join("\n");

					// The Markdown parser doesn't have any concept of a "negative"
					// indent left of the opening code fence, so autofixes move
					// lines that were previously underindented to the same level
					// as the opening code fence.
					const expected = [
						"This is Markdown.",
						"",
						"> This is a nested blockquote.",
						">",
						"> >   ```js",
						"> >  console.log(window.name === 'Hello, \\",
						"> >   new\\",
						"> >   world!')",
						"> >  console.log(window.name === 'Hello, \\",
						"> >    world!')",
						"> >   ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("by one space with comments", async () => {
					const input = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						" ```js",
						' log: console["log"]("Hello, world!");',
						' log: console["log"]("Hello, world!");',
						" ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						" ```js",
						' console.log("Hello, world!");',
						' console.log("Hello, world!");',
						" ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				it("unevenly by two spaces with comments", async () => {
					const input = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						"  ```js",
						' log: console["log"]("Hello, world!");',
						'  log: console["log"]("Hello, world!");',
						'   log: console["log"]("Hello, world!");',
						"  ```",
					].join("\n");
					const expected = [
						"This is Markdown.",
						"",
						"<!-- eslint no-unused-labels: 2 -->",
						"<!-- global foo: true -->",
						"",
						"  ```js",
						' console.log("Hello, world!");',
						'  console.log("Hello, world!");',
						'   console.log("Hello, world!");',
						"  ```",
					].join("\n");
					const results = await eslint.lintText(input, {
						filePath: "test.md",
					});
					const actual = results[0].output;

					assert.strictEqual(actual, expected);
				});

				describe("inside a list", () => {
					it("normally", async () => {
						const input = [
							"- This is a Markdown list.",
							"",
							"  ```js",
							'  console["log"]("Hello, world!")',
							'  console["log"]("Hello, world!")',
							"  ```",
						].join("\n");
						const expected = [
							"- This is a Markdown list.",
							"",
							"  ```js",
							'  console.log("Hello, world!")',
							'  console.log("Hello, world!")',
							"  ```",
						].join("\n");
						const results = await eslint.lintText(input, {
							filePath: "test.md",
						});
						const actual = results[0].output;

						assert.strictEqual(actual, expected);
					});

					it("by one space", async () => {
						const input = [
							"- This is a Markdown list.",
							"",
							"   ```js",
							'   console["log"]("Hello, world!")',
							'   console["log"]("Hello, world!")',
							"   ```",
						].join("\n");
						const expected = [
							"- This is a Markdown list.",
							"",
							"   ```js",
							'   console.log("Hello, world!")',
							'   console.log("Hello, world!")',
							"   ```",
						].join("\n");
						const results = await eslint.lintText(input, {
							filePath: "test.md",
						});
						const actual = results[0].output;

						assert.strictEqual(actual, expected);
					});
				});
			});

			it("with multiple rules", async () => {
				const input = [
					"## Hello!",
					"",
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					"var obj = {",
					"  some: window['name']",
					"}",
					"",
					'console["log"]("opop");',
					"",
					"function hello() {",
					"  done: return false;",
					"};",
					"```",
				].join("\n");
				const expected = [
					"## Hello!",
					"",
					"<!-- eslint no-unused-labels: 2 -->",
					"",
					"```js",
					"var obj = {",
					"  some: window.name",
					"}",
					"",
					'console.log("opop");',
					"",
					"function hello() {",
					"  return false;",
					"};",
					"```",
				].join("\n");
				const results = await eslint.lintText(input, {
					filePath: "test.md",
				});
				const actual = results[0].output;

				assert.strictEqual(actual, expected);
			});
		});

		it("has all available rules exported", async () => {
			const allRules = (await fs.promises.readdir(rulesDir))
				.filter(name => name.endsWith(".js"))
				.map(name => path.basename(name, ".js"))
				.sort();
			const exportedRules = plugin.rules;

			assert.deepStrictEqual(
				Object.keys(exportedRules).sort(),
				allRules,
				"Expected all rules to be exported in the ESLint plugin (`plugin.rules` in `src/index.js`)",
			);

			for (const [ruleName, rule] of Object.entries(exportedRules)) {
				assert.strictEqual(
					rule,
					(
						await import(
							pathToFileURL(
								path.resolve(rulesDir, `${ruleName}.js`),
							)
						)
					).default,
					`Expected ${ruleName}.js to be exported under key "${ruleName}" in the ESLint plugin (\`plugin.rules\` in \`src/index.js\`)`,
				);
			}
		});
	});

	describe("Configuration Comments", () => {
		const config = {
			files: ["*.md"],
			plugins: {
				markdown: plugin,
			},
			language: "markdown/commonmark",
			rules: {
				"markdown/no-html": "error",
			},
		};

		let eslint;

		beforeEach(() => {
			eslint = new ESLint({
				overrideConfigFile: true,
				overrideConfig: config,
			});
		});

		it("should report html without any configuration comments present", async () => {
			const code = "<b>Hello world</b>";
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				'HTML element "b" is not allowed.',
			);
		});

		it("should report html when a disable configuration comment is present and followed by an enable configuration comment", async () => {
			const code =
				"<!-- eslint-disable markdown/no-html --><b>Hello world</b><!-- eslint-enable markdown/no-html --><i>Goodbye</i>";
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 1);
			assert.strictEqual(
				results[0].messages[0].message,
				'HTML element "i" is not allowed.',
			);
		});

		it("should not report html when a disable configuration comment is present", async () => {
			const code =
				"<!-- eslint-disable markdown/no-html -->\n<b>Hello world</b>";
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 0);
		});

		it("should not report html when a disable-line configuration comment is present", async () => {
			const code =
				"<b>Hello world</b><!-- eslint-disable-line markdown/no-html -->";
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 0);
		});

		it("should not report html when a disable-next-line configuration comment is present", async () => {
			const code =
				"<!-- eslint-disable-next-line markdown/no-html -->\n<b>Hello world</b>";
			const results = await eslint.lintText(code, {
				filePath: "test.md",
			});

			assert.strictEqual(results.length, 1);
			assert.strictEqual(results[0].messages.length, 0);
		});
	});

	describe("Languages", () => {
		Object.keys(plugin.configs).forEach(configName => {
			it(`Using "${configName}" config should not throw`, async () => {
				const eslint = new ESLint({
					overrideConfigFile: true,
					overrideConfig: plugin.configs[configName],
				});

				await eslint.lintText("Foo Bar Baz", { filePath: "test.md" });
			});
		});

		it("rules should work when the plugin is registered under a custom namespace", async () => {
			for (const language of ["commonmark", "gfm"]) {
				const eslint = new ESLint({
					overrideConfigFile: true,
					overrideConfig: {
						files: ["**/*.md"],
						plugins: {
							eslintmarkdown: plugin,
						},
						language: `eslintmarkdown/${language}`,
						rules: {
							"eslintmarkdown/no-empty-images": "error",
						},
					},
				});

				const results = await eslint.lintText("![alt]()", {
					filePath: "test.md",
				});

				assert.strictEqual(results.length, 1);
				assert.strictEqual(results[0].messages.length, 1);
				assert.strictEqual(
					results[0].messages[0].ruleId,
					"eslintmarkdown/no-empty-images",
				);
				assert.strictEqual(
					results[0].messages[0].messageId,
					"emptyImage",
				);
			}
		});
	});
});
