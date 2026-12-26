/**
 * @fileoverview Tests for no-unused-definitions rule.
 * @author 루밀LuMir(lumirlumir)
 */

//------------------------------------------------------------------------------
// Imports
//------------------------------------------------------------------------------

import rule from "../../src/rules/no-unused-definitions.js";
import markdown from "../../src/index.js";
import { RuleTester } from "eslint";

//------------------------------------------------------------------------------
// Tests
//------------------------------------------------------------------------------

const ruleTester = new RuleTester({
	plugins: {
		markdown,
	},
	language: "markdown/gfm",
});

ruleTester.run("no-unused-definitions", rule, {
	valid: [
		"",
		"   ",
		`
[Mercury][mercury]

[mercury]: https://example.com/mercury/
`, // Link - full
		`
[mercury][]

[mercury]: https://example.com/mercury/
`, // Link - collapsed
		`
[mercury]

[mercury]: https://example.com/mercury/
`, // Link - shortcut
		`
[Mercury][mercury]

[mercury]: https://example.com/mercury/
[Mercury]: https://example.com/venus/
`, // case insensitive
		`
[Mercury][mercury]

[mercury]: https://example.com/mercury/
[   mercury       ]: https://example.com/venus/
`, // with extra spaces
		`
![Venus Image][venus]

[venus]: https://example.com/venus.jpg
`, // Image - full
		`
![venus][]

[venus]: https://example.com/venus.jpg
`, // Image - collapsed
		`
![venus]

[venus]: https://example.com/venus.jpg
`, // Image - shortcut
		`
Mercury[^mercury]

[^mercury]: Hello, Mercury!
`,
		`
Mercury[^mercury]

[^mercury]: Hello, Mercury!
[^Mercury]: Hello, Venus!
`, // case insensitive
		`
Mercury[^mercury]

[^mercury]: https://example.com/mercury/
[    ^mercury       ]: https://example.com/venus/
`, // with extra spaces
		`
[//]: # (This is a comment 1)
[//]: <> (This is a comment 2)
`,
		`
[Alpha][alpha] and [Alpha][^alpha]

[alpha]: bravo

[^alpha]: bravo
`,
		{
			code: `
[mercury]: https://example.com/mercury/
[mercury]: https://example.com/venus/
`,
			options: [
				{
					allowDefinitions: ["mercury"],
				},
			],
		},

		{
			code: `
[^mercury]: Hello, Mercury!
[^mercury]: Hello, Venus!
`,
			options: [
				{
					allowFootnoteDefinitions: ["mercury"],
				},
			],
		},
		{
			code: "[MERCURY]: https://example.com/mercury/",
			options: [
				{
					allowDefinitions: ["MERCURY"],
				},
			],
		},
		{
			code: "[mercury]: https://example.com/mercury/",
			options: [
				{
					allowDefinitions: ["MERCURY"],
				},
			],
		},
		{
			code: "[MERCURY]: https://example.com/mercury/",
			options: [
				{
					allowDefinitions: ["mercury"],
				},
			],
		},
		{
			code: "[   mercury   ]: https://example.com/mercury/",
			options: [
				{
					allowDefinitions: ["mercury"],
				},
			],
		},
		{
			code: "[mercury]: https://example.com/mercury/",
			options: [
				{
					allowDefinitions: ["   mercury   "],
				},
			],
		},
		{
			code: "[foo bar]: https://example.com/foo-bar/",
			options: [
				{
					allowDefinitions: ["foo\t\r\nbar"],
				},
			],
		},
		{
			code: "[^MERCURY]: Hello, Mercury!",
			options: [
				{
					allowFootnoteDefinitions: ["MERCURY"],
				},
			],
		},
		{
			code: "[^mercury]: Hello, Mercury!",
			options: [
				{
					allowFootnoteDefinitions: ["MERCURY"],
				},
			],
		},
		{
			code: "[^MERCURY]: Hello, Mercury!",
			options: [
				{
					allowFootnoteDefinitions: ["mercury"],
				},
			],
		},
		{
			code: "[^mercury]: Hello, Mercury!",
			options: [
				{
					allowFootnoteDefinitions: ["   mercury   "],
				},
			],
		},
		{
			code: "[^mercury]: Hello, Mercury!",
			options: [
				{
					checkFootnoteDefinitions: false,
				},
			],
		},
		{
			code: "[^mercury]: Hello, Mercury!",
			options: [
				{
					checkFootnoteDefinitions: true,
					allowFootnoteDefinitions: ["mercury"],
				},
			],
		},
		// This test case is skipped when running on Bun
		...(!process.versions.bun
			? [
					{
						code: "[Grüsse]: https://example.com/",
						options: [
							{
								allowDefinitions: ["GRÜẞE"],
							},
						],
					},
					{
						code: "[^Grüsse]: Grüsse",
						options: [
							{
								allowFootnoteDefinitions: ["GRÜẞE"],
							},
						],
					},
				]
			: []),
	],

	invalid: [
		{
			code: `
[mercury]: https://example.com/mercury/
`,
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 40,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: `
[Mercury]: https://example.com/mercury/
`,
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "Mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 40,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: `
[  Mercury  ]: https://example.com/mercury/
`,
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "Mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 44,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: `
[mercury]: https://example.com/mercury/
[mercury]: https://example.com/venus/
[mercury]: https://example.com/earth/
`,
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 40,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `

[mercury]: https://example.com/venus/
[mercury]: https://example.com/earth/
`,
						},
					],
				},
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 3,
					column: 1,
					endLine: 3,
					endColumn: 38,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `
[mercury]: https://example.com/mercury/

[mercury]: https://example.com/earth/
`,
						},
					],
				},
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 4,
					column: 1,
					endLine: 4,
					endColumn: 38,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `
[mercury]: https://example.com/mercury/
[mercury]: https://example.com/venus/

`,
						},
					],
				},
			],
		},

		{
			code: `
[mercury]: https://example.com/mercury/
`,
			output: null,
			options: [
				{
					allowDefinitions: ["venus"],
					allowFootnoteDefinitions: ["mercury"],
				},
			],

			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 40,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: "- [mercury]: https://example.com/mercury/",
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 1,
					column: 3,
					endLine: 1,
					endColumn: 42,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: "- ",
						},
					],
				},
			],
		},

		{
			code: "> [mercury]: https://example.com/mercury/",
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 1,
					column: 3,
					endLine: 1,
					endColumn: 42,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: "> ",
						},
					],
				},
			],
		},

		{
			code: `
[^mercury]: Hello, Mercury!
`,
			output: null,
			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 28,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: `
[^Mercury]: Hello, Mercury!
`,
			output: null,
			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "Mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 28,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: `
[^mercury]: Hello, Mercury!
[^mercury]: Hello, Venus!
[^mercury]: Hello, Earth!
`,
			output: null,
			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 28,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `

[^mercury]: Hello, Venus!
[^mercury]: Hello, Earth!
`,
						},
					],
				},
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 3,
					column: 1,
					endLine: 3,
					endColumn: 26,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `
[^mercury]: Hello, Mercury!

[^mercury]: Hello, Earth!
`,
						},
					],
				},
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 4,
					column: 1,
					endLine: 4,
					endColumn: 26,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `
[^mercury]: Hello, Mercury!
[^mercury]: Hello, Venus!

`,
						},
					],
				},
			],
		},

		{
			code: `
[^mercury]: Hello, Mercury!
`,
			output: null,
			options: [
				{
					allowDefinitions: ["mercury"],
					allowFootnoteDefinitions: ["venus"],
				},
			],

			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 28,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: `
[^mercury]: Hello, Mercury!
`,
			output: null,
			options: [
				{
					checkFootnoteDefinitions: true,
				},
			],

			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 2,
					column: 1,
					endLine: 2,
					endColumn: 28,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: `

`,
						},
					],
				},
			],
		},

		{
			code: "- [^mercury]: Hello, Mercury!",
			output: null,
			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 1,
					column: 3,
					endLine: 1,
					endColumn: 30,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: "- ",
						},
					],
				},
			],
		},

		{
			code: "> [^mercury]: Hello, Mercury!",
			output: null,
			errors: [
				{
					messageId: "unusedFootnoteDefinition",
					data: { identifier: "mercury", label: "mercury" },
					line: 1,
					column: 3,
					endLine: 1,
					endColumn: 30,
					suggestions: [
						{
							messageId: "removeUnusedFootnoteDefinition",
							output: "> ",
						},
					],
				},
			],
		},

		{
			code: `
Hello, [Mercury][mercury]!
I am living on [Earth][earth] and I am going to [Mars][mars].

[mercury]: https://example.com/mercury/
[earth]: https://example.com/earth/
[mars]: https://example.com/mars/

[//]: # (comment about mars)

[jupiter]: https://example.com/jupiter/

[//]: # (comment about jupiter)

[mercury]: https://example.com/venus/
`,
			output: null,
			errors: [
				{
					messageId: "unusedDefinition",
					data: { identifier: "jupiter", label: "jupiter" },
					line: 11,
					column: 1,
					endLine: 11,
					endColumn: 40,
					suggestions: [
						{
							messageId: "removeUnusedDefinition",
							output: `
Hello, [Mercury][mercury]!
I am living on [Earth][earth] and I am going to [Mars][mars].

[mercury]: https://example.com/mercury/
[earth]: https://example.com/earth/
[mars]: https://example.com/mars/

[//]: # (comment about mars)



[//]: # (comment about jupiter)

[mercury]: https://example.com/venus/
`,
						},
					],
				},
			],
		},
	],
});
