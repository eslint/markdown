# Using the Markdown processor

With this processor, ESLint will lint [fenced code blocks](https://www.markdownguide.org/extended-syntax/#fenced-code-blocks) in your Markdown documents. This processor uses [CommonMark](https://commonmark.org) format to evaluate the Markdown code, but this shouldn't matter because all Markdown dialects use the same format for code blocks. Here are some examples:

````markdown
```js
// This gets linted
var answer = 6 * 7;
console.log(answer);
```

Here is some regular Markdown text that will be ignored.

```js
// This also gets linted

/* eslint no-alert: "error" */

function hello() {
    console.log("Hello, world!");
}
hello();
```

```jsx
// This can be linted too if you add `.jsx` files to file patterns in the `eslint.config.js`.
var div = <div className="jsx"></div>;
```
````

Blocks that don't specify a syntax are ignored:

````markdown
```
This is plain text and doesn't get linted.
```
````

Unless a fenced code block's syntax appears as a file extension in file patterns in your config file, it will be ignored.

**Important:** You cannot combine this processor with Markdown-specific linting rules in a single ESLint run. When the processor is applied, ESLint only lints the code blocks it extracts. This is a current limitation of ESLint processors. See [Linting Markdown Content and Code Blocks](#linting-markdown-content-and-code-blocks) for a way to lint both.

## Basic Configuration

To enable the Markdown processor, use the `processor` configuration, which contains all of the configuration for setting up the plugin and processor to work on `.md` files:

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import markdown from "@eslint/markdown";

export default defineConfig([
    markdown.configs.processor

    // your other configs here
]);
```

## Advanced Configuration

You can manually include the Markdown processor by setting the `processor` option in your configuration file for all `.md` files.

Each fenced code block inside a Markdown document has a virtual filename appended to the Markdown file's path.

The virtual filename's extension will match the fenced code block's syntax tag, except for the following: 

* `javascript` and `ecmascript` are mapped to `js`
* `typescript` is mapped to `ts`
* `markdown` is mapped to `md`

For example, ```` ```js ```` code blocks in `README.md` would match `README.md/*.js` and ```` ```typescript ```` in `CONTRIBUTING.md` would match `CONTRIBUTING.md/*.ts`.

You can use glob patterns for these virtual filenames to customize configuration for code blocks without affecting regular code.
For more information on configuring processors, refer to the [ESLint documentation](https://eslint.org/docs/latest/use/configure/plugins#specify-a-processor).

Here's an example:

```js
// eslint.config.js
import { defineConfig } from "eslint/config";
import markdown from "@eslint/markdown";

export default defineConfig([
    {
        // 1. Add the plugin
        plugins: {
            markdown
        }
    },
    {
        // 2. Enable the Markdown processor for all .md files.
        files: ["**/*.md"],
        processor: "markdown/markdown"
    },
    {
        // 3. Optionally, customize the configuration ESLint uses for ```js
        // fenced code blocks inside .md files.
        files: ["**/*.md/*.js"],
        // ...
        rules: {
            // ...
        }
    }

    // your other configs here
]);
```

## Frequently-Disabled Rules

Some rules that catch mistakes in regular code are less helpful in documentation.
For example, `no-undef` would flag variables that are declared outside of a code snippet because they aren't relevant to the example.
The `markdown.configs.processor` config disables these rules in Markdown files:

- [`no-undef`](https://eslint.org/docs/latest/rules/no-undef)
- [`no-unused-expressions`](https://eslint.org/docs/latest/rules/no-unused-expressions)
- [`no-unused-vars`](https://eslint.org/docs/latest/rules/no-unused-vars)
- [`padded-blocks`](https://eslint.org/docs/latest/rules/padded-blocks)

Use glob patterns to disable more rules just for Markdown code blocks:

```js
// / eslint.config.js
import { defineConfig } from "eslint/config";
import markdown from "@eslint/markdown";

export default defineConfig([
    {
        plugins: {
            markdown
        }
    },
    {
        files: ["**/*.md"],
        processor: "markdown/markdown"
    },
    {
        // 1. Target ```js code blocks in .md files.
        files: ["**/*.md/*.js"],
        rules: {
            // 2. Disable other rules.
            "no-console": "off",
            "import/no-unresolved": "off"
        }
    }

    // your other configs here
]);
```

## Additional Notes

Here are some other things to keep in mind when linting code blocks.

### Strict Mode

`"use strict"` directives in every code block would be annoying.
The `markdown.configs.processor` config enables the [`impliedStrict` parser option](https://eslint.org/docs/latest/use/configure/parser#configure-parser-options) and disables the [`strict` rule](https://eslint.org/docs/rules/strict) in Markdown files.
This opts into strict mode parsing without repeated `"use strict"` directives.

### Unsatisfiable Rules

Markdown code blocks are not real files, so ESLint's file-format rules do not apply.
The `markdown.configs.processor` config disables these rules in Markdown files:

- [`eol-last`](https://eslint.org/docs/rules/eol-last): The Markdown parser trims trailing newlines from code blocks.
- [`unicode-bom`](https://eslint.org/docs/rules/unicode-bom): Markdown code blocks do not have Unicode Byte Order Marks.

### Autofixing

With this plugin, [ESLint's `--fix` option](https://eslint.org/docs/latest/use/command-line-interface#fix-problems) can automatically fix some issues in your Markdown fenced code blocks.
To enable this, pass the `--fix` flag when you run ESLint:

```bash
eslint --fix .
```

## Configuration Comments

The processor will convert HTML comments immediately preceding a code block into JavaScript block comments and insert them at the beginning of the source code that it passes to ESLint.
This permits configuring ESLint via configuration comments while keeping the configuration comments themselves hidden when the markdown is rendered.
Comment bodies are passed through unmodified, except that `*/` is written as `*\/` so it does not end the generated block comment. The plugin supports any [configuration comments](https://eslint.org/docs/latest/use/configure) supported by ESLint itself.

This example enables the `alert` global variable, disables the `no-alert` rule, and configures the `yoda` rule to require literals on the left side of comparisons:

<!-- eslint-skip -->

````markdown
<!-- global alert -->
<!-- eslint-disable no-alert -->
<!-- eslint yoda: ["error", "always"] -->

```js
const answer = 6 * 7;
alert(42 === answer);
```
````

Each code block in a file is linted separately, so configuration comments apply only to the code block that immediately follows.

<!-- eslint-skip -->

````markdown
Assuming `no-alert` is enabled in `eslint.config.js`, the first code block will have no error from `no-alert`:

<!-- global alert -->
<!-- eslint-disable no-alert -->

```js
alert("Hello, world!");
```

But the next code block will have an error from `no-alert`:

<!-- global alert -->

```js
alert("Hello, world!");
```
````

### Skipping Blocks

Sometimes it can be useful to have code blocks marked with `js` even though they don't contain valid JavaScript syntax, such as commented JSON blobs that need `js` syntax highlighting.
Standard `eslint-disable` comments only silence rule reporting, but ESLint still reports any syntax errors it finds.
In cases where a code block should not even be parsed, insert a non-standard `<!-- eslint-skip -->` comment before the block, and this plugin will hide the following block from ESLint.
Neither rule nor syntax errors will be reported.

````markdown
There are comments in this JSON, so we use `js` syntax for better
highlighting. Skip the block to prevent warnings about invalid syntax.

<!-- eslint-skip -->

```js
{
    // This code block is hidden from ESLint.
    "hello": "world"
}
```

```js
console.log("This code block is linted normally.");
```
````

## Linting Markdown Content and Code Blocks

To lint Markdown content and fenced code blocks, use two configuration files: `eslint.config.js` with the [`processor` configuration](#basic-configuration) for fenced code blocks and `eslint.config-content.js` with the [`recommended` configuration](../../README.md#configurations) for Markdown content.

Run ESLint once with each configuration:

```sh
eslint .                              # lints fenced code blocks
eslint -c eslint.config-content.js .  # lints Markdown content
```

This approach works well in CI and git hooks. Editor integrations may run only the default configuration, so they might not report Markdown content errors from `eslint.config-content.js` while you type. This repository uses the same two-configuration setup in its lint scripts and git hooks.

### Known Limitations

Each ESLint run uses its own rule configuration and checks for unused disable directives independently. If you place a disable comment for a Markdown rule immediately before a fenced code block, the processor treats it as a [configuration comment for that block](#configuration-comments). When linting the code block, ESLint may report the directive as unused and remove it with `--fix`, even if it is needed when linting the Markdown content.

For example, placing `<!-- eslint-disable markdown/no-multiple-h1 -->` before a fenced code block can suppress an error on a second H1 heading later in the document. If ESLint removes the comment with `--fix` while linting the code block, it will report the previously suppressed error the next time it lints the Markdown content.

To prevent the processor from copying an `eslint-disable` or `eslint-enable` comment into a code block, place a Markdown paragraph or heading between the comment and the code block. Blank lines alone are not enough to separate them. This workaround does not apply to `eslint-disable-next-line`, which must remain directly above the line it suppresses.

If the same comment disables both a Markdown rule and a rule for the code block, separating it from the fence also removes the suppression for the code-block rule. Keep the Markdown rule in the HTML comment and disable the code-block rule inside the fence using a comment such as `/* eslint-disable no-alert */` in a JavaScript block.
