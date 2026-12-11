/**
 * @fileoverview Tests for require-alt-text rule.
 * @author Pixel998
 */

//------------------------------------------------------------------------------
// Imports
//------------------------------------------------------------------------------

import rule from "../../src/rules/require-alt-text.js";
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

ruleTester.run("require-alt-text", rule, {
	valid: [
		"",
		"  ",
		"![Alternative text](image.jpg)",
		'![Alternative text](image.jpg "Title")',
		dedent`
		![Alternative text][notitle]

		[notitle]: image.jpg`,
		dedent`
		![Alternative text][title]

		[title]: image.jpg "Title"`,
		"[![Alternative text](image.jpg)](image.jpg)",
		'<img src="image.png" alt="Descriptive text">',
		'<img src="image.png" alt="Descriptive text" >',
		'<img src="image.png" alt="Descriptive text"/>',
		'<img src="image.png" alt="Descriptive text" />',
		'<img src="image.png" alt>',
		'<img src="image.png" alt >',
		'<img src="image.png" alt/>',
		'<img src="image.png" alt />',
		'<img src="image.png" alt="" />',
		'<img src="image.png>" alt="alt text">',
		'<img src="image.png" alt="alt text" data-custom="custom>">',
		'<img src="image.png" data-custom="custom>" alt="alt text">',
		'<img src="image.png>" data-custom="custom" alt="alt text">',
		"<img src=\"image.png>\" alt='alt text'>",
		'<img\r\nsrc="image.png>" alt="alt text">',
		"<img\r\nsrc=\"image.png>\" alt='alt text'>",
		'<img\rsrc="image.png>" alt="alt text">',
		"<img\rsrc=\"image.png>\" alt='alt text'>",
		'<img\nsrc="image.png>" alt="alt text">',
		"<img\nsrc=\"image.png>\" alt='alt text'>",
		"<img src=\"image.png\" alt='' />",
		'<IMG SRC="image.png" ALT="Descriptive text"/>',
		'<img src="image.png" aria-hidden alt="alt">',
		'<img src="image.png" aria-hidden="true"/>',
		'<img src="image.png" ARIA-HIDDEN="TRUE" />',

		// Unquoted aria-hidden values
		'<img src="image.png" aria-hidden=true/>',
		'<img src="image.png" aria-hidden = true/>',
		'<img src="image.png" ARIA-HIDDEN=TRUE />',
		'<img before="true"aria-hidden="true"after="true">',
		"<img before='true'aria-hidden='true'after='true'>",

		// "alt" inside another attribute's name or value
		'<img src="image.png" title="an alt" alt="Descriptive text">',
		'<img src="image.png" alt="Descriptive text" title="an alt">',
		'<img src="image.png" data-alt="text" alt="Descriptive text">',
		'<img title="text"   alt="text">',

		'<p><img src="image.png" alt="Descriptive text" /></p>',
		'<!-- <img src="image.png" /> -->',
		'Some text <!-- <img src="image.png" /> --> more text.',
		'<div>\n    <img src="https://example.com/image.jpg" alt="alt text">"\n</div>',
		dedent`
			<!--
			<img src="image.png" />
			<p>Some text</p>
			-->
		`,
		dedent`
			<!--<img src="image.png" />-->
			<!--    <img src="image.png" />    -->
		`,
		dedent`
			\`\`\`html
			<img src="image.png" />
			\`\`\`
		`,
	],
	invalid: [
		{
			code: "![ ](image.jpg)",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 16,
				},
			],
		},
		{
			code: "![](image.jpg)",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 15,
				},
			],
		},
		{
			code: '![](image.jpg "Title")',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 23,
				},
			],
		},
		{
			code: "Image without an alternative text ![](image.jpg) in a sentence.",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 35,
					endLine: 1,
					endColumn: 49,
				},
			],
		},
		{
			code: dedent`
			![][notitle]

			[notitle]: image.jpg`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 13,
				},
			],
		},
		{
			code: dedent`
			![][title]

			[title]: image.jpg "Title"`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 11,
				},
			],
		},
		{
			code: "[![](image.jpg)](image.jpg)",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 2,
					endLine: 1,
					endColumn: 16,
				},
			],
		},
		{
			code: "<img>",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 6,
				},
			],
		},
		{
			code: "<img >",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
				},
			],
		},
		{
			code: "<img/>",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 7,
				},
			],
		},
		{
			code: "<img />",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 8,
				},
			],
		},
		{
			code: '<img src="image.png">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 22,
				},
			],
		},
		{
			code: '<img src="image.png" >',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 23,
				},
			],
		},
		{
			code: '<img src="image.png"/>',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 23,
				},
			],
		},
		{
			code: '<img src="image.png" />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
				},
			],
		},
		{
			code: '<IMG SRC="image.png" />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
				},
			],
		},
		{
			code: '<img src="image.png" alt=" " />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 32,
				},
			],
		},
		{
			code: '<img src="image.png" data-custom1="custom>" data-custom2="custom">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 67,
				},
			],
		},

		// "alt" inside another attribute's name or value
		{
			code: '<img src="image.png" title="an alt">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 37,
				},
			],
		},
		{
			code: "<img src='image.png' title='an alt'>",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 37,
				},
			],
		},
		{
			code: '<img src="image.png" class="no alt">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 37,
				},
			],
		},
		{
			code: '<img src="image.png" data-caption="Photo alt">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 47,
				},
			],
		},
		{
			code: '<img src="b.png" title="an alt">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 33,
				},
			],
		},
		{
			code: '<img src="c.png" class="no alt">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 33,
				},
			],
		},
		{
			code: '<img src="d.png" data-caption="Photo alt">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 43,
				},
			],
		},
		{
			code: '<img src="image.png" title=" alt=\'text\' ">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 43,
				},
			],
		},
		{
			code: '<img src="image.png" title="an alt" alt=" ">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 45,
				},
			],
		},
		{
			code: '<img src="image.png" alternate="text">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 39,
				},
			],
		},
		{
			code: '<img src="image.png" alt-text="text">',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 38,
				},
			],
		},
		{
			code: "<img data = alt>",
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 17,
				},
			],
		},
		{
			code: dedent`
			<p>
			<img src="image.png" />
			</p>
			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 24,
				},
			],
		},
		{
			code: dedent`
			<p>
			<img src="image.png" />
			<img src="image2.png" />
			</p>
			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 24,
				},
				{
					messageId: "altTextRequired",
					line: 3,
					column: 1,
					endLine: 3,
					endColumn: 25,
				},
			],
		},
		{
			code: dedent`
			<div>
			<img src="image.png" />
			<a href="#">Link</a><br>
			<img src="image2.png" />
			</div>
			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 24,
				},
				{
					messageId: "altTextRequired",
					line: 4,
					column: 1,
					endLine: 4,
					endColumn: 25,
				},
			],
		},
		{
			code: '<img src="image.png" aria-hidden="false"/>',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 43,
				},
			],
		},
		{
			code: '<img src="image.png" aria-hidden=false/>',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 41,
				},
			],
		},
		{
			code: '<img src="image.png" aria-hidden=truefoo/>',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 43,
				},
			],
		},
		{
			code: dedent`
			<img
			src="image.png" />
  			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 2,
					endColumn: 19,
				},
			],
		},
		{
			code: '<img\n src="image.png" />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 2,
					endColumn: 20,
				},
			],
		},
		{
			code: '<img\n  src="image.png" />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 2,
					endColumn: 21,
				},
			],
		},
		{
			code: '<img\n   src="image.png" />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 2,
					endColumn: 22,
				},
			],
		},
		{
			code: dedent`
				<!-- <img src="image.png" /> -->
				<img src="image.png" />
			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 24,
				},
			],
		},
		{
			code: dedent`
				<!- Not a valid comment ->
				<img src="image.png" />
			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 24,
				},
			],
		},
		{
			code: dedent`
				<img src="image.png" />
				<!-- comment --> <img src="image.png" />
			`,
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 1,
					endLine: 1,
					endColumn: 24,
				},
				{
					messageId: "altTextRequired",
					line: 2,
					column: 18,
					endLine: 2,
					endColumn: 41,
				},
			],
		},
		{
			code: '<!--><img src="a.png"><!-- <img src="b.png"> -->',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 6,
					endLine: 1,
					endColumn: 23,
				},
			],
		},
		{
			code: '<!---><img src="a.png"><!-- <img src="b.png"> -->',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 7,
					endLine: 1,
					endColumn: 24,
				},
			],
		},
		{
			// NOTE: dedent`` converts 👍🚀 to \u{1f44d}\u{1f680} in Bun, causing unexpected report locations
			code: '<!-- comment with surrogate pairs: 👍🚀 --> <img src="image.png" />',
			errors: [
				{
					messageId: "altTextRequired",
					line: 1,
					column: 45,
					endLine: 1,
					endColumn: 68,
				},
			],
		},
	],
});
