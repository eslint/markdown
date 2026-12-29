//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import globals from "globals";
import eslintConfigESLint from "eslint-config-eslint";
import eslintPlugin from "eslint-plugin-eslint-plugin";
import markdown from "./src/index.js";
import { defineConfig, globalIgnores } from "eslint/config";
import json from "@eslint/json";
import tsParser from "@typescript-eslint/parser";

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const eslintPluginRulesRecommendedConfig =
	eslintPlugin.configs["rules-recommended"];
const eslintPluginTestsRecommendedConfig =
	eslintPlugin.configs["tests-recommended"];

//-----------------------------------------------------------------------------
// Configuration
//-----------------------------------------------------------------------------

export default defineConfig([
	globalIgnores(
		["**/examples/", "coverage/", "dist/", "src/build/", "tests/fixtures/"],
		"markdown/ignores",
	),

	...eslintConfigESLint.map(config => ({
		files: ["**/*.{js,mjs,ts,cts}"],
		...config,
	})),
	{
		name: "markdown/js",
		files: ["**/*.{js,mjs}"],
		rules: {
			"no-undefined": "off",
		},
	},
	{
		name: "markdown/ts",
		files: ["**/*.{ts,cts}"],
		languageOptions: { parser: tsParser },
		rules: {
			"no-undefined": "off",
			"no-unused-vars": "off",
		},
	},
	{
		name: "markdown/plugins",
		plugins: {
			markdown,
		},
	},
	{
		name: "markdown/tools",
		files: ["tools/**/*.js"],
		rules: {
			"no-console": "off",
		},
	},
	{
		name: "markdown/tests",
		files: ["tests/**/*.{js,ts,cts}"],
		languageOptions: {
			globals: {
				...globals.mocha,
			},
		},
		rules: {
			"no-underscore-dangle": "off",
		},
	},
	{
		name: "markdown/type-tests",
		files: ["tests/types/**/*.{ts,cts}"],
		rules: {
			"jsdoc/require-jsdoc": "off",
			"no-lone-blocks": "off",
			"no-new": "off",
			"no-unused-expressions": "off",
		},
	},
	{
		name: "markdown/code-blocks",
		files: ["**/*.md"],
		processor: "markdown/markdown",
	},
	{
		name: "markdown/code-blocks/js",
		files: ["**/*.md/*.js"],
		languageOptions: {
			sourceType: "module",
			parserOptions: {
				ecmaFeatures: {
					impliedStrict: true,
				},
			},
		},
		rules: {
			"n/no-missing-import": "off",
			"no-var": "off",
			"no-console": "off",
			"no-alert": "off",
			"@eslint-community/eslint-comments/require-description": "off",
			"jsdoc/require-jsdoc": "off",
		},
	},
	{
		files: ["src/rules/*.js"],
		extends: [eslintPluginRulesRecommendedConfig],
		rules: {
			"eslint-plugin/require-meta-schema": "off", // `schema` defaults to []
			"eslint-plugin/require-meta-schema-description": "off",
			"eslint-plugin/require-meta-docs-recommended": "error",
			"eslint-plugin/prefer-placeholders": "error",
			"eslint-plugin/prefer-replace-text": "error",
			"eslint-plugin/report-message-format": ["error", "^[^a-z].*\\.$"],
			"eslint-plugin/require-meta-docs-description": [
				"error",
				{ pattern: "^(Enforce|Require|Disallow) .+[^. ]$" },
			],
			"eslint-plugin/require-meta-docs-url": [
				"error",
				{
					pattern:
						"https://github.com/eslint/markdown/blob/main/docs/rules/{{name}}.md",
				},
			],
		},
	},
	{
		files: ["tests/rules/*.test.js"],
		extends: [eslintPluginTestsRecommendedConfig],
		rules: {
			"eslint-plugin/test-case-property-ordering": [
				"error",
				[
					"name",
					"filename",
					"code",
					"output",
					"language",
					"options",
					"languageOptions",
					"errors",
				],
			],
			"eslint-plugin/test-case-shorthand-strings": "error",
		},
	},
	{
		name: "json/json",
		plugins: { json },
		files: ["**/*.json", ".c8rc"],
		language: "json/json",
		extends: ["json/recommended"],
	},
	{
		name: "json/jsonc",
		plugins: { json },
		files: ["**/*.jsonc", "**/tsconfig*.json"],
		language: "json/jsonc",
		languageOptions: { allowTrailingCommas: true },
		extends: ["json/recommended"],
	},
]);
