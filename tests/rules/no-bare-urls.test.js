/**
 * @fileoverview Tests for no-bare-urls rule.
 * @author xbinaryx
 */

//------------------------------------------------------------------------------
// Imports
//------------------------------------------------------------------------------

import rule from "../../src/rules/no-bare-urls.js";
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
	language: "markdown/gfm",
});

ruleTester.run("no-bare-urls", rule, {
	valid: [
		"<https://www.google.com/>",
		"<user@example.com>",
		"[text [undefined] text](https://example.com).",
		"[is-a-valid]: https://example.com",
		'<a href="https://example.com">link</a>.',
		'<a href="https://example.com">https://example.com</a>',
		'<a href="https://example.com">Text https://example.com</a>',
		"This is not a bare [link]( https://example.com )",
		"Nor is [link](https://example.com/path-with(parens)).",
		"Or <https://example.com/path-with(parens)>.",
		dedent`
        <element-name first-attribute=" https://example.com/first " second-attribute=" https://example.com/second ">
            Text
        </element-name>`,
		dedent`
        <element-name
            first-attribute=" https://example.com/first "
            second-attribute=" https://example.com/second "></element-name>`,
		"Not <code>https://example.com</code> bare.",
		"Not <pre>https://example.com</pre> bare.",
		dedent`
        <p>
        Not bare due to being in an HTML block:
        https://example.com
        <code>https://example.com</code>
        <pre>https://example.com</pre>
        </p>`,
		dedent`
        <div>
        https://example.com
        </div>`,
		dedent`
        <div>
        https://example.com

        </div>`,
		"Text [link to https://example.com site](https://example.com) text.",
		"Image ![for https://example.com site](https://example.com) text.",
		"Links with spaces inside angle brackets are okay: [blue jay](<https://en.wikipedia.org/wiki/Blue jay>)",
		"[link \\[is-not-a-valid\\] link](https://example.com)",
		"text <https://example.com/dir/dir>",
		dedent`
        \`\`\`text
        Code https://example.com/code?type=fence code
        \`\`\``,
		"       Code https://example.com/code?type=indent code",
		"<span><span>hi</span> https://example.com</span>",
		"<a href=/docs/>https://example.com</a>",
		"<span/>https://example.com</span>",
		"<span /> https://example.com</span>",
		"<span><br> https://example.com</span>",
		"<span>hi <span>https://example.com</span>",
		"<span></other> https://example.com</span>",
		"text <div><code>https://example.com</code>",
	],
	invalid: [
		{
			code: "https://www.example.com/",
			output: "<https://www.example.com/>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 25,
				},
			],
		},
		{
			code: "user@example.com",
			output: "<user@example.com>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 17,
				},
			],
		},
		{
			code: "text https://www.google.com/",
			output: "text <https://www.google.com/>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 6,
					endLine: 1,
					endColumn: 29,
				},
			],
		},
		{
			code: "hTtPs://gOoGlE.cOm/",
			output: "<hTtPs://gOoGlE.cOm/>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 20,
				},
			],
		},
		{
			code: "(https://example.com)",
			output: "(<https://example.com>)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 2,
					endLine: 1,
					endColumn: 21,
				},
			],
		},
		{
			code: "# https://www.example.com/",
			output: "# <https://www.example.com/>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 3,
					endLine: 1,
					endColumn: 27,
				},
			],
		},
		{
			code: dedent`
            | Link                 |
            |----------------------|
            | https://example.com/ |`,
			output: dedent`
            | Link                 |
            |----------------------|
            | <https://example.com/> |`,
			errors: [
				{
					messageId: "bareUrl",
					line: 3,
					column: 3,
					endLine: 3,
					endColumn: 23,
				},
			],
		},
		{
			code: dedent`
            [link that [is-a-valid] link](https://example.com)

            [is-a-valid]: https://example.com
            `,
			output: dedent`
            [link that [is-a-valid] link](<https://example.com>)

            [is-a-valid]: https://example.com
            `,
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 31,
					endLine: 1,
					endColumn: 50,
				},
			],
		},
		{
			code: "Text <https://example.com/brackets> text https://example.com/bare text",
			output: "Text <https://example.com/brackets> text <https://example.com/bare> text",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 42,
					endLine: 1,
					endColumn: 66,
				},
			],
		},
		{
			code: "> https://example.com/",
			output: "> <https://example.com/>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 3,
					endLine: 1,
					endColumn: 23,
				},
			],
		},
		{
			code: "Text https://example.com/first more text https://example.com/second",
			output: "Text <https://example.com/first> more text <https://example.com/second>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 6,
					endLine: 1,
					endColumn: 31,
				},
				{
					messageId: "bareUrl",
					line: 1,
					column: 42,
					endLine: 1,
					endColumn: 68,
				},
			],
		},
		{
			code: dedent`
            Text https://example.com/first
            more text https://example.com/second`,
			output: dedent`
            Text <https://example.com/first>
            more text <https://example.com/second>`,
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 6,
					endLine: 1,
					endColumn: 31,
				},
				{
					messageId: "bareUrl",
					line: 2,
					column: 11,
					endLine: 2,
					endColumn: 37,
				},
			],
		},
		{
			code: "Text <a>https://example.com</a> https://example.com",
			output: "Text <a>https://example.com</a> <https://example.com>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 33,
					endLine: 1,
					endColumn: 52,
				},
			],
		},
		{
			code: "<br> Another violation: https://example.com. <br>",
			output: "<br> Another violation: <https://example.com>. <br>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 25,
					endLine: 1,
					endColumn: 44,
				},
			],
		},
		{
			code: "<br> Another violation: https://example.com. <br />",
			output: "<br> Another violation: <https://example.com>. <br />",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 25,
					endLine: 1,
					endColumn: 44,
				},
			],
		},
		{
			code: "<br /> Another violation: https://example.com. <br />",
			output: "<br /> Another violation: <https://example.com>. <br />",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 27,
					endLine: 1,
					endColumn: 46,
				},
			],
		},
		{
			code: dedent`
            <div>

            https://example.com
            </div>`,
			output: dedent`
            <div>

            <https://example.com>
            </div>`,
			errors: [
				{
					messageId: "bareUrl",
					line: 3,
					column: 1,
					endLine: 3,
					endColumn: 20,
				},
			],
		},
		{
			code: dedent`
            <div>

            https://example.com

            </div>`,
			output: dedent`
            <div>

            <https://example.com>

            </div>`,
			errors: [
				{
					messageId: "bareUrl",
					line: 3,
					column: 1,
					endLine: 3,
					endColumn: 20,
				},
			],
		},
		{
			code: "text **<a>https://example.com</a>** *https://example.com*",
			output: "text **<a>https://example.com</a>** *<https://example.com>*",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 38,
					endLine: 1,
					endColumn: 57,
				},
			],
		},
		{
			code: "text <>https://example.com</> https://example.com", // Empty tag is not recognized as an HTML node.
			output: "text <><https://example.com></> <https://example.com>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 8,
					endLine: 1,
					endColumn: 27,
				},
				{
					messageId: "bareUrl",
					line: 1,
					column: 31,
					endLine: 1,
					endColumn: 50,
				},
			],
		},
		{
			code: "<!DOCTYPE html>\nhttps://example.com",
			output: "<!DOCTYPE html>\n<https://example.com>",
			errors: [
				{
					messageId: "bareUrl",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 20,
				},
			],
		},
		{
			code: "hi <!-- comment --> https://example.com <!-- comment -->",
			output: "hi <!-- comment --> <https://example.com> <!-- comment -->",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 21,
					endLine: 1,
					endColumn: 40,
				},
			],
		},
		{
			code: "hi <!-- comment --> https://example.com <!-- comment --> <a>https://example.com</a>",
			output: "hi <!-- comment --> <https://example.com> <!-- comment --> <a>https://example.com</a>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 21,
					endLine: 1,
					endColumn: 40,
				},
			],
		},
		{
			code: "Visit www.example.com for details.",
			output: "Visit [www.example.com](http://www.example.com) for details.",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 7,
					endLine: 1,
					endColumn: 22,
				},
			],
		},
		{
			code: "www.google.com/search?q=(business))+ok",
			output: "[www.google.com/search?q=(business))+ok](http://www.google.com/search?q=\\(business\\)\\)+ok)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 39,
				},
			],
		},
		{
			code: "www.example.com/a\\*b",
			output: "[www.example.com/a\\\\\\*b](http://www.example.com/a\\\\*b)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 21,
				},
			],
		},
		{
			code: "www.example.com/a]b",
			output: "[www.example.com/a\\]b](http://www.example.com/a]b)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 20,
				},
			],
		},
		{
			code: "www.example.com/a[b",
			output: "[www.example.com/a\\[b](http://www.example.com/a[b)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 20,
				},
			],
		},
		{
			code: "www.example.com/a*b*c",
			output: "[www.example.com/a\\*b\\*c](http://www.example.com/a*b*c)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 22,
				},
			],
		},
		{
			code: "www.example.com/a~b~c",
			output: "[www.example.com/a\\~b\\~c](http://www.example.com/a~b~c)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 22,
				},
			],
		},
		{
			code: "www.example.com/a`b`c",
			output: "[www.example.com/a\\`b\\`c](http://www.example.com/a`b`c)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 22,
				},
			],
		},
		{
			code: "www.example.com/$a$b$c",
			output: "[www.example.com/\\$a\\$b\\$c](http://www.example.com/$a$b$c)",
			languageOptions: {
				math: true,
			},
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 23,
				},
			],
		},
		{
			code: dedent`
            | URL |
            | --- |
            | www.example.com/a\|b |`,
			output: dedent`
            | URL |
            | --- |
            | [www.example.com/a\\\|b](http://www.example.com/a\\\|b) |`,
			errors: [
				{
					messageId: "bareUrl",
					line: 3,
					column: 3,
					endLine: 3,
					endColumn: 23,
				},
			],
		},
		{
			code: "www.example.com/a&amp;b",
			output: "[www.example.com/a\\&amp;b](http://www.example.com/a\\&amp;b)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
				},
			],
		},
		{
			code: "www.example.com/a&#38;b",
			output: "[www.example.com/a\\&#38;b](http://www.example.com/a\\&#38;b)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
				},
			],
		},
		{
			code: "www.example.com/my_page_name",
			output: "[www.example.com/my\\_page\\_name](http://www.example.com/my_page_name)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 29,
				},
			],
		},
		{
			code: "www.example.com/__tests__/index",
			output: "[www.example.com/\\_\\_tests\\_\\_/index](http://www.example.com/__tests__/index)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 32,
				},
			],
		},
		{
			code: "See www.example.com/a_b and www.example.com/c_d",
			output: "See [www.example.com/a\\_b](http://www.example.com/a_b) and [www.example.com/c\\_d](http://www.example.com/c_d)",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 5,
					endLine: 1,
					endColumn: 24,
				},
				{
					messageId: "bareUrl",
					line: 1,
					column: 29,
					endLine: 1,
					endColumn: 48,
				},
			],
		},
		{
			code: "<span><span>hi</span> https://example.com",
			output: "<span><span>hi</span> <https://example.com>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 23,
					endLine: 1,
					endColumn: 42,
				},
			],
		},
		{
			code: "<span>https://example.com <span>hi</span>",
			output: "<span><https://example.com> <span>hi</span>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 7,
					endLine: 1,
					endColumn: 26,
				},
			],
		},
		{
			code: "<span>https://example.com </other>",
			output: "<span><https://example.com> </other>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 7,
					endLine: 1,
					endColumn: 26,
				},
			],
		},
		{
			code: "<br> https://example.com <code>https://other.com</code>",
			output: "<br> <https://example.com> <code>https://other.com</code>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 6,
					endLine: 1,
					endColumn: 25,
				},
			],
		},
		{
			code: "<span/> https://example.com",
			output: "<span/> <https://example.com>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 9,
					endLine: 1,
					endColumn: 28,
				},
			],
		},
		{
			code: "text <div> https://first.example <span> https://second.example </span>",
			output: "text <div> <https://first.example> <span> https://second.example </span>",
			errors: [
				{
					messageId: "bareUrl",
					line: 1,
					column: 12,
					endLine: 1,
					endColumn: 33,
				},
			],
		},
	],
});
