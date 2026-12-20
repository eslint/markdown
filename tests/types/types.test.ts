import markdown, { MarkdownLanguage } from "@eslint/markdown";
import type {
	MarkdownLanguageOptions,
	MarkdownParser,
	MarkdownRuleDefinition,
	MarkdownRuleVisitor,
	MarkdownSourceCode,
	MarkdownSyntaxElement,
	Toml,
	Json,
	RangeMap,
	Block,
} from "@eslint/markdown";
import type { File, Plugin, SourceLocation, SourceRange } from "@eslint/core";
import type { ESLint, Linter } from "eslint";
import type { Position } from "unist";
import type {
	// Nodes (abstract)
	Node,
	Parent,
	CodeData,
	// Nodes
	Blockquote,
	Break,
	Code,
	Definition,
	Emphasis,
	Heading,
	Html,
	Image,
	ImageReference,
	InlineCode,
	Link,
	LinkReference,
	List,
	ListItem,
	Paragraph,
	Root,
	Strong,
	Text,
	ThematicBreak,
	// Extensions (GFM)
	Delete,
	FootnoteDefinition,
	FootnoteReference,
	Table,
	TableCell,
	TableRow,
	// Extensions (front matter)
	Yaml,
	// Contents
	BlockContent,
	BlockContentMap,
	FrontmatterContent,
	FrontmatterContentMap,
	PhrasingContent,
	PhrasingContentMap,
	RootContent,
	RootContentMap,
} from "mdast";
import type { InlineMath, Math } from "mdast-util-math";

// Test that `Block` extends `Code` and `BlockBase` correctly
// `meta` property is optional and not required in `Block`
const validBlock: Block = {
	// `Code` properties
	type: "code",
	value: "const foo = 'bar';",

	// `BlockBase` properties
	baseIndentText: "  ",
	comments: [
		{
			text: "eslint-disable",
			position: {
				start: { line: 1, column: 1, offset: 0 },
				end: { line: 1, column: 15, offset: 14 },
			},
		},
	],
	rangeMap: [{ indent: 2, js: 0, md: 4 }],
};

// Verify `Block` has `Code` properties
validBlock.type satisfies "code";
validBlock.position satisfies Position | undefined;
validBlock.value satisfies string;
validBlock.lang satisfies string | null | undefined;
validBlock.meta satisfies string | null | undefined;
validBlock.data satisfies CodeData | undefined;

// Verify `Block` has `BlockBase` properties
validBlock.baseIndentText satisfies string;
validBlock.comments satisfies { text: string; position: Position }[];
validBlock.comments[0].text satisfies string;
validBlock.comments[0].position satisfies Position;
validBlock.rangeMap satisfies RangeMap[];

// Verify `RangeMap` structure
validBlock.rangeMap[0].indent satisfies number;
validBlock.rangeMap[0].js satisfies number;
validBlock.rangeMap[0].md satisfies number;

// Test that `Block` can be used where `Code` is expected
const codeNode: Code = validBlock;
codeNode.type satisfies "code";

// Test that `BlockBase` properties are required
// @ts-expect-error Missing BlockBase properties
const invalidBlock: Block = {
	type: "code",
	value: "code",
};

markdown satisfies Plugin;
// This type check verifies that the plugin is compatible with ESLint v9.39.0, v9.x, and v10.x.
// See: https://github.com/eslint/markdown/pull/648
markdown satisfies ESLint.Plugin;
markdown.meta.name satisfies string;
markdown.meta.namespace satisfies string;
markdown.meta.version satisfies string;

// Check that the processor is defined:
markdown.processors.markdown satisfies object;

// Check that these languages are defined:
markdown.languages.commonmark satisfies object;
markdown.languages.gfm satisfies object;

declare const ruleName: keyof typeof markdown.rules;
markdown.rules[ruleName] satisfies MarkdownRuleDefinition;

markdown.configs["recommended-legacy"] satisfies Linter.LegacyConfig;
markdown.configs.recommended satisfies Linter.Config[];
markdown.configs.processor satisfies Linter.Config[];

// Check that `plugins` in the recommended config is empty:
const [{ plugins: recommendedPlugins }] = markdown.configs.recommended;
typeof recommendedPlugins satisfies {};
({}) satisfies typeof recommendedPlugins;

// Check that `plugins` in the processor config is empty:
const [{ plugins: processorPlugins }] = markdown.configs.processor;
typeof processorPlugins satisfies {};
({}) satisfies typeof processorPlugins;

{
	type RecommendedRuleName =
		keyof (typeof markdown.configs.recommended)[0]["rules"];
	type RuleName = `markdown/${keyof typeof markdown.rules}`;
	type AssertAllNamesIn<T1 extends T2, T2> = never;

	// Check that all recommended rule names match the names of existing rules in this plugin.
	null as AssertAllNamesIn<RecommendedRuleName, RuleName>;
}

{
	type ApplyInlineConfigLoc = ReturnType<
		MarkdownSourceCode["applyInlineConfig"]
	>["configs"][0]["loc"];

	// Check that `applyInlineConfig`'s return type includes correct `loc` structure.
	const loc: ApplyInlineConfigLoc = {
		start: { line: 1, column: 1, offset: 0 },
		end: { line: 1, column: 1, offset: 0 },
	};
}

// Check that `Toml` is registered as mdast front matter and root content.
({}) as Toml satisfies FrontmatterContent;
({}) as Toml satisfies FrontmatterContentMap["toml"];
({}) as Toml satisfies RootContent;
({}) as Toml satisfies RootContentMap["toml"];

// Check that `Json` is registered as mdast front matter and root content.
({}) as Json satisfies FrontmatterContent;
({}) as Json satisfies FrontmatterContentMap["json"];
({}) as Json satisfies RootContent;
({}) as Json satisfies RootContentMap["json"];

// Check that `InlineMath` is registered as mdast phrasing and root content.
({}) as InlineMath satisfies PhrasingContent;
({}) as InlineMath satisfies PhrasingContentMap["inlineMath"];
({}) as InlineMath satisfies RootContent;
({}) as InlineMath satisfies RootContentMap["inlineMath"];

// Check that `Math` is registered as mdast block and root content.
({}) as Math satisfies BlockContent;
({}) as Math satisfies BlockContentMap["math"];
({}) as Math satisfies RootContent;
({}) as Math satisfies RootContentMap["math"];

// Check that constructor options and mode are optional.
new MarkdownLanguage();
new MarkdownLanguage(undefined);
new MarkdownLanguage({});

// Check that language options can be omitted or explicitly undefined.
markdown.languages.commonmark.validateLanguageOptions();
markdown.languages.commonmark.validateLanguageOptions(undefined);

// Check that parse context can be omitted or explicitly undefined.
declare const file: File;
markdown.languages.commonmark.parse(file);
markdown.languages.commonmark.parse(file, undefined);

const validLanguageOptions1: MarkdownLanguageOptions = {
	frontmatter: false,
};
const validLanguageOptions2: MarkdownLanguageOptions = {
	frontmatter: "yaml",
};
const validLanguageOptions3: MarkdownLanguageOptions = {
	frontmatter: "toml",
};
const validLanguageOptions4: MarkdownLanguageOptions = {
	frontmatter: "json",
};
const validLanguageOptions5: MarkdownLanguageOptions = {
	math: true,
};
const validLanguageOptions6: MarkdownLanguageOptions = {
	math: false,
};
const validLanguageOptions7: MarkdownLanguageOptions = {
	frontmatter: "yaml",
	math: true,
};
const validLanguageOptions8: MarkdownLanguageOptions = {
	frontmatter: "toml",
	math: false,
	unknownOption: "unknown", // Unknown options should be allowed
};

const invalidLanguageOptions1: MarkdownLanguageOptions = {
	// @ts-expect-error Invalid value for `frontmatter`
	frontmatter: "invalid",
};
const invalidLanguageOptions2: MarkdownLanguageOptions = {
	// @ts-expect-error Invalid value for `math`
	math: "invalid",
};

// Check that parser options preserve named language option types.
declare const parserOptions: Parameters<MarkdownParser["parse"]>[1];
parserOptions.frontmatter satisfies MarkdownLanguageOptions["frontmatter"];
parserOptions.math satisfies MarkdownLanguageOptions["math"];

// Parser-specific options can use the same names as language options.
const customParserOptions: typeof parserOptions = {
	mode: "commonmark",
	parser: "nested-parser",
	parserOptions: ["custom-option"],
};

(): MarkdownRuleDefinition => ({
	create({ sourceCode }): MarkdownRuleVisitor {
		sourceCode satisfies MarkdownSourceCode;
		sourceCode.ast satisfies Root;
		sourceCode.lines satisfies string[];
		sourceCode.text satisfies string;

		function testVisitor<NodeType extends Node>(
			node: NodeType,
			parent?: Parent | undefined,
		) {
			sourceCode.getLoc(node) satisfies SourceLocation;
			sourceCode.getLocFromIndex(0) satisfies {
				line: number;
				column: number;
			};
			sourceCode.getIndexFromLoc({ line: 1, column: 1 }) satisfies number;
			sourceCode.getRange(node) satisfies SourceRange;
			sourceCode.getParent(node) satisfies Node | undefined;
			sourceCode.getParent(node) satisfies Parent | undefined;
			sourceCode.getAncestors(node) satisfies Node[];
			sourceCode.getText(node) satisfies string;
			sourceCode.applyInlineConfig().configs[0].loc.start
				.offset satisfies Position["start"]["offset"];
			sourceCode.applyInlineConfig().configs[0].loc.end
				.offset satisfies Position["end"]["offset"];
		}

		return {
			// Nodes
			blockquote: (...args) => testVisitor<Blockquote>(...args),
			"blockquote:exit": (...args) => testVisitor<Blockquote>(...args),
			break: (...args) => testVisitor<Break>(...args),
			"break:exit": (...args) => testVisitor<Break>(...args),
			code: (...args) => testVisitor<Code>(...args),
			"code:exit": (...args) => testVisitor<Code>(...args),
			definition: (...args) => testVisitor<Definition>(...args),
			"definition:exit": (...args) => testVisitor<Definition>(...args),
			emphasis: (...args) => testVisitor<Emphasis>(...args),
			"emphasis:exit": (...args) => testVisitor<Emphasis>(...args),
			heading: (...args) => testVisitor<Heading>(...args),
			"heading:exit": (...args) => testVisitor<Heading>(...args),
			html: (...args) => testVisitor<Html>(...args),
			"html:exit": (...args) => testVisitor<Html>(...args),
			image: (...args) => testVisitor<Image>(...args),
			"image:exit": (...args) => testVisitor<Image>(...args),
			imageReference: (...args) => testVisitor<ImageReference>(...args),
			"imageReference:exit": (...args) =>
				testVisitor<ImageReference>(...args),
			inlineCode: (...args) => testVisitor<InlineCode>(...args),
			"inlineCode:exit": (...args) => testVisitor<InlineCode>(...args),
			link: (...args) => testVisitor<Link>(...args),
			"link:exit": (...args) => testVisitor<Link>(...args),
			linkReference: (...args) => testVisitor<LinkReference>(...args),
			"linkReference:exit": (...args) =>
				testVisitor<LinkReference>(...args),
			list: (...args) => testVisitor<List>(...args),
			"list:exit": (...args) => testVisitor<List>(...args),
			listItem: (...args) => testVisitor<ListItem>(...args),
			"listItem:exit": (...args) => testVisitor<ListItem>(...args),
			paragraph: (...args) => testVisitor<Paragraph>(...args),
			"paragraph:exit": (...args) => testVisitor<Paragraph>(...args),
			root: (...args) => testVisitor<Root>(...args),
			"root:exit": (...arg) => testVisitor<Root>(...arg),
			strong: (...args) => testVisitor<Strong>(...args),
			"strong:exit": (...args) => testVisitor<Strong>(...args),
			text: (...args) => testVisitor<Text>(...args),
			"text:exit": (...args) => testVisitor<Text>(...args),
			thematicBreak: (...args) => testVisitor<ThematicBreak>(...args),
			"thematicBreak:exit": (...args) =>
				testVisitor<ThematicBreak>(...args),

			// Extensions (GFM)
			delete: (...args) => testVisitor<Delete>(...args),
			"delete:exit": (...args) => testVisitor<Delete>(...args),
			footnoteDefinition: (...args) =>
				testVisitor<FootnoteDefinition>(...args),
			"footnoteDefinition:exit": (...args) =>
				testVisitor<FootnoteDefinition>(...args),
			footnoteReference: (...args) =>
				testVisitor<FootnoteReference>(...args),
			"footnoteReference:exit": (...args) =>
				testVisitor<FootnoteReference>(...args),
			table: (...args) => testVisitor<Table>(...args),
			"table:exit": (...args) => testVisitor<Table>(...args),
			tableCell: (...args) => testVisitor<TableCell>(...args),
			"tableCell:exit": (...args) => testVisitor<TableCell>(...args),
			tableRow: (...args) => testVisitor<TableRow>(...args),
			"tableRow:exit": (...args) => testVisitor<TableRow>(...args),

			// Extensions (front matter)
			yaml: (...args) => testVisitor<Yaml>(...args),
			"yaml:exit": (...args) => testVisitor<Yaml>(...args),
			toml: (...args) => testVisitor<Toml>(...args),
			"toml:exit": (...args) => testVisitor<Toml>(...args),
			json: (...args) => testVisitor<Json>(...args),
			"json:exit": (...args) => testVisitor<Json>(...args),

			// Extensions (math)
			inlineMath: (...args) => testVisitor<InlineMath>(...args),
			"inlineMath:exit": (...args) => testVisitor<InlineMath>(...args),
			math: (...args) => testVisitor<Math>(...args),
			"math:exit": (...args) => testVisitor<Math>(...args),

			// Unknown selectors allowed
			"heading[depth=1]"(node: Node, parent?: ParentNode) {},
			"randomSelector:exit"(node: Node, parent?: ParentNode) {},
		};
	},
});

// All options optional - MarkdownRuleDefinition and MarkdownRuleDefinition<{}>
// should be the same type.
(rule1: MarkdownRuleDefinition, rule2: MarkdownRuleDefinition<{}>) => {
	rule1 satisfies typeof rule2;
	rule2 satisfies typeof rule1;
};

// Type restrictions should be enforced
(): MarkdownRuleDefinition<{
	RuleOptions: [string, number];
	MessageIds: "foo" | "bar";
	ExtRuleDocs: { foo: string; bar: number };
}> => ({
	meta: {
		messages: {
			foo: "FOO",

			// @ts-expect-error Wrong type for message ID
			bar: 42,
		},
		docs: {
			foo: "FOO",

			// @ts-expect-error Wrong type for declared property
			bar: "BAR",

			// @ts-expect-error Wrong type for predefined property
			description: 42,
		},
	},
	create({ options }) {
		// Types for rule options
		options[0] satisfies string;
		options[1] satisfies number;

		return {};
	},
});

// Undeclared properties should produce an error
(): MarkdownRuleDefinition<{
	MessageIds: "foo" | "bar";
	ExtRuleDocs: { foo: number; bar: string };
}> => ({
	meta: {
		messages: {
			foo: "FOO",

			// Declared message ID is not required
			// bar: "BAR",

			// @ts-expect-error Undeclared message ID is not allowed
			baz: "BAZ",
		},
		docs: {
			foo: 42,

			// Declared property is not required
			// bar: "BAR",

			// @ts-expect-error Undeclared property key is not allowed
			baz: "BAZ",

			// Predefined property is allowed
			description: "Lorem ipsum",
		},
	},
	create() {
		return {};
	},
});

// `meta.docs.recommended` can be any type
(): MarkdownRuleDefinition => ({
	create() {
		return {};
	},
	meta: {
		docs: {
			recommended: {
				severity: "warn",
				options: ["never"],
			},
		},
	},
});

// `context.report` should accept nodes returned by `getInlineConfigNodes`
(): MarkdownRuleDefinition => ({
	create(context) {
		const inlineConfigNodes = context.sourceCode.getInlineConfigNodes();

		return {
			"root:exit"() {
				for (const node of inlineConfigNodes) {
					context.report({
						node,
						messageId: "message",
					});
				}
			},
		};
	},
});

({}) as MarkdownSyntaxElement satisfies
	Node | { value: string; position: Position };

// @ts-expect-error Invalid type for `MarkdownSyntaxElement`
({}) as MarkdownSyntaxElement satisfies { unknown: string };
