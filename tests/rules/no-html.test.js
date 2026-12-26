/**
 * @fileoverview Tests for no-html rule.
 * @author Nicholas C. Zakas
 */

//------------------------------------------------------------------------------
// Imports
//------------------------------------------------------------------------------

import rule from "../../src/rules/no-html.js";
import markdown from "../../src/index.js";
import { RuleTester } from "eslint";
import dedent from "dedent";

//------------------------------------------------------------------------------
// Tests
//------------------------------------------------------------------------------

const ruleTester = new RuleTester({
	plugins: {
		markdown,
	},
	language: "markdown/commonmark",
});

ruleTester.run("no-html", rule, {
	valid: [
		"Hello world!",
		" 1 < 5",
		"<!-- comment -->",
		"<!-- <h1> -->",
		'<!-- <div id="foo"> -->',
		"<!-- abcdefg <abcdefg> -->",
		dedent`\`\`\`html
        <b>Hello world!</b>
        \`\`\``,
		{
			code: "<b>Hello world!</b>",
			options: [{ allowed: ["b"] }],
		},
		{
			code: "<custom-element>Hello world!</custom-element>",
			options: [{ allowed: ["custom-element"] }],
		},
		{
			code: "<div>Hello world!</div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<div><2foo></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<div><-foo></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<div><---></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			// U+212A (Kelvin sign) folds to ASCII "k" under `iu` regex flag.
			code: "<div><\u212A></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<div><a\u212A></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<DIV>Hello world!</DIV>",
			options: [{ allowed: ["DIV"] }],
		},
		{
			code: "<div>Hello world!</div>",
			options: [{ allowed: ["DIV"], allowedIgnoreCase: true }],
		},
		{
			code: "<DIV>Hello world!</DIV>",
			options: [{ allowed: ["div"], allowedIgnoreCase: true }],
		},
		{
			code: "<DiV>Hello world!</DiV>",
			options: [{ allowed: ["div"], allowedIgnoreCase: true }],
		},
		{
			code: "<custom-element>Hello world!</custom-element>",
			options: [{ allowed: ["CUSTOM-ELEMENT"], allowedIgnoreCase: true }],
		},
		{
			code: "<CUSTOM-ELEMENT>Hello world!</CUSTOM-ELEMENT>",
			options: [{ allowed: ["custom-element"], allowedIgnoreCase: true }],
		},

		// JSX fragment delimiters are not HTML tags.
		"<>",
		"</>",
		"<></>",
		{
			code: "<div><></></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<div><></><></></div>",
			options: [{ allowed: ["div"] }],
		},
		{
			code: "<div><><></></></div>",
			options: [{ allowed: ["div"] }],
		},
	],
	invalid: [
		{
			code: "<img>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "img",
					},
				},
			],
		},
		{
			code: "<img >",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
					data: {
						name: "img",
					},
				},
			],
		},
		{
			code: "<img/>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
					data: {
						name: "img",
					},
				},
			],
		},
		{
			code: "<img />",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 8,
					data: {
						name: "img",
					},
				},
			],
		},
		{
			code: "<hr>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 5,
					data: {
						name: "hr",
					},
				},
			],
		},
		{
			code: "<hr >",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "hr",
					},
				},
			],
		},
		{
			code: "<hr/>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "hr",
					},
				},
			],
		},
		{
			code: "<hr />",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
					data: {
						name: "hr",
					},
				},
			],
		},
		{
			code: "<br>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 5,
					data: {
						name: "br",
					},
				},
			],
		},
		{
			code: "<br >",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "br",
					},
				},
			],
		},
		{
			code: "<br/>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "br",
					},
				},
			],
		},
		{
			code: "<br />",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
					data: {
						name: "br",
					},
				},
			],
		},
		{
			code: "<b>Hello world!</b>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 4,
					data: {
						name: "b",
					},
				},
			],
		},
		{
			code: "<b>Hello world!</b>",
			options: [{ allowed: ["em"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 4,
					data: {
						name: "b",
					},
				},
			],
		},
		{
			code: "<b>Hello world!</b><i>Goodbye world!</i>",
			options: [{ allowed: ["em"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 4,
					data: {
						name: "b",
					},
				},
				{
					messageId: "disallowedElement",
					line: 1,
					column: 20,
					endLine: 1,
					endColumn: 23,
					data: {
						name: "i",
					},
				},
			],
		},
		{
			code: "<!-- hi --><b>Hello world!</b>",
			options: [{ allowed: ["em"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 12,
					endLine: 1,
					endColumn: 15,
					data: {
						name: "b",
					},
				},
			],
		},
		{
			code: "<!--><b>text</b><!-- <i>hidden</i> -->",
			errors: [
				{
					messageId: "disallowedElement",
					data: { name: "b" },
					line: 1,
					column: 6,
					endLine: 1,
					endColumn: 9,
				},
			],
		},
		{
			code: "<!---><b>text</b><!-- <i>hidden</i> -->",
			errors: [
				{
					messageId: "disallowedElement",
					data: { name: "b" },
					line: 1,
					column: 7,
					endLine: 1,
					endColumn: 10,
				},
			],
		},
		{
			code: "<custom-element>Hello world!</custom-element>",
			options: [{ allowed: ["em"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 17,
					data: {
						name: "custom-element",
					},
				},
			],
		},
		{
			code: "<my--element>Hello world!</my--element>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 14,
					data: {
						name: "my--element",
					},
				},
			],
		},
		{
			code: "<my->",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: { name: "my-" },
				},
			],
		},
		{
			code: "<a-->",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: { name: "a--" },
				},
			],
		},
		{
			code: "<K>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 4,
					data: { name: "K" },
				},
			],
		},
		{
			code: "<x---part--2 />",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 16,
					data: { name: "x---part--2" },
				},
			],
		},
		{
			code: "<my--element></my--element>\n<my---element></my---element>",
			options: [{ allowed: ["my--element"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 15,
					data: { name: "my---element" },
				},
			],
		},
		{
			code: "<div>Hello world!</div>",
			options: [{ allowed: ["DIV"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "div",
					},
				},
			],
		},
		{
			code: "<DIV>Hello world!</DIV>",
			options: [{ allowed: ["div"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "DIV",
					},
				},
			],
		},
		{
			code: "<div>Hello world!</div>",
			options: [{ allowed: ["span"], allowedIgnoreCase: true }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "div",
					},
				},
			],
		},
		{
			code: "<DIV>Hello world!</DIV>",
			options: [{ allowed: ["span"], allowedIgnoreCase: true }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "DIV",
					},
				},
			],
		},
		{
			code: "<span >Content</span>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 8,
					data: { name: "span" },
				},
			],
		},
		{
			code: '<div id="foo">Some content</div>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 15,
					data: {
						name: "div",
					},
				},
			],
		},
		{
			code: '<p class="text-center" data-attr="value">Content</p>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 42,
					data: {
						name: "p",
					},
				},
			],
		},
		{
			code: '<span\nclass="highlight"\ndata-id="123">Text</span>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "span",
					},
				},
			],
		},
		{
			code: '<span\rclass="highlight"\rdata-id="123">Text</span>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "span",
					},
				},
			],
		},
		{
			code: '<span\r\nclass="highlight"\r\ndata-id="123">Text</span>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
					data: {
						name: "span",
					},
				},
			],
		},
		{
			code: '<div   class="test"   >Content</div>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
					data: { name: "div" },
				},
			],
		},
		{
			code: '<input type="text" placeholder="Enter text" />',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 47,
					data: {
						name: "input",
					},
				},
			],
		},
		{
			code: '<a href="#"><span class="highlight">Link</span></a>',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 13,
					data: { name: "a" },
				},
				{
					messageId: "disallowedElement",
					line: 1,
					column: 13,
					endLine: 1,
					endColumn: 37,
					data: { name: "span" },
				},
			],
		},
		{
			code: '<input placeholder=">" />',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 26,
					data: {
						name: "input",
					},
				},
			],
		},
		{
			code: "<input placeholder='>'></input>",
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
					data: {
						name: "input",
					},
				},
			],
		},
		{
			code: '<input\nplaceholder=">" />',
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
					data: {
						name: "input",
					},
				},
			],
		},
		{
			code: dedent`
			<!-- comment -->
			<input
				placeholder="Enter name"
         		name="First Name"
		 	/>`,
			errors: [
				{
					messageId: "disallowedElement",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 7,
					data: {
						name: "input",
					},
				},
			],
		},

		// JSX fragment delimiters are not HTML tags.
		{
			code: "<div><><br /></></div>",
			options: [{ allowed: ["div"] }],
			errors: [
				{
					messageId: "disallowedElement",
					line: 1,
					column: 8,
					endLine: 1,
					endColumn: 14,
					data: {
						name: "br",
					},
				},
			],
		},
	],
});
