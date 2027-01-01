# Changelog

## [9.1.1](https://github.com/eslint/markdown/compare/v9.1.0...v9.1.1) (2027-01-01)


### Bug Fixes

* update `mdast-util-from-markdown` to `2.1.0` ([#797](https://github.com/eslint/markdown/issues/797)) ([9e9ad7b](https://github.com/eslint/markdown/commit/9e9ad7bfcc438f51dda6bafdb456462a23f0f292))

## [9.1.0](https://github.com/eslint/markdown/compare/v9.0.0...v9.1.0) (2026-12-19)


### Features

* follow CommonMark tag name syntax in `no-html` ([#770](https://github.com/eslint/markdown/issues/770)) ([4ed9fde](https://github.com/eslint/markdown/commit/4ed9fdef2098ea75dd6acd30221353cb167a4e28))


### Bug Fixes

* compare inline image alt text and URLs in `no-duplicate-headings` ([#769](https://github.com/eslint/markdown/issues/769)) ([270e5bb](https://github.com/eslint/markdown/commit/270e5bb3677d4c4f212030ff66b8bb9d1fea9062))

## [9.0.0](https://github.com/eslint/markdown/compare/v8.0.3...v9.0.0) (2026-11-16)


### ⚠ BREAKING CHANGES

* remap locations for unused disable directives ([#669](https://github.com/eslint/markdown/issues/669))
* add `meta.languages` to rules and update `recommended` config ([#664](https://github.com/eslint/markdown/issues/664))

### Features

* add `meta.languages` to rules and update `recommended` config ([#664](https://github.com/eslint/markdown/issues/664)) ([9e4b429](https://github.com/eslint/markdown/commit/9e4b429d06cb2446a546c270fd0b2ab5783f11d7))
* export `MarkdownSyntaxElement` ([#698](https://github.com/eslint/markdown/issues/698)) ([ee9830a](https://github.com/eslint/markdown/commit/ee9830a0902b15317ed9c11c49b06121fa8f41c2))
* preserve HTML anchor values in `no-missing-link-fragments` ([#762](https://github.com/eslint/markdown/issues/762)) ([71c97a7](https://github.com/eslint/markdown/commit/71c97a77dee3949835dcb44b0e9f64d9f85c24d7))


### Bug Fixes

* add `mdast` type augmentation for TOML and JSON nodes ([#708](https://github.com/eslint/markdown/issues/708)) ([dd42f9e](https://github.com/eslint/markdown/commit/dd42f9e900581c5660d8a4f4794f11d8087c5827))
* correct optional parameter types in `MarkdownLanguage` ([#763](https://github.com/eslint/markdown/issues/763)) ([6d49cc3](https://github.com/eslint/markdown/commit/6d49cc3c90fcf55ef29ec6fe76778c8785713fcc))
* correct www autofix in `no-bare-urls` ([#720](https://github.com/eslint/markdown/issues/720)) ([b92e8b5](https://github.com/eslint/markdown/commit/b92e8b5a161cc574338d288920b3c54770bcac2c))
* escaped parentheses in labels in `no-reversed-media-syntax` ([#752](https://github.com/eslint/markdown/issues/752)) ([502ddd9](https://github.com/eslint/markdown/commit/502ddd93f0ce981bf317921af907b8a6ae0aa4b4))
* false positives after definitions in `no-missing-label-refs` ([#757](https://github.com/eslint/markdown/issues/757)) ([69d1a2c](https://github.com/eslint/markdown/commit/69d1a2cf921903fc55638168807bd98dc67a0939))
* handle `symbol` in `validateLanguageOptions` ([#722](https://github.com/eslint/markdown/issues/722)) ([8128f67](https://github.com/eslint/markdown/commit/8128f6733f7de51226e47f3808805253286c76dd))
* handle empty ATX headings in `no-missing-atx-heading-space` ([#726](https://github.com/eslint/markdown/issues/726)) ([b87c8fb](https://github.com/eslint/markdown/commit/b87c8fb94604b58822f2e00dea4406e1cbc79c14))
* ignore attribute values for alt in require-alt-text ([#745](https://github.com/eslint/markdown/issues/745)) ([ca38d8e](https://github.com/eslint/markdown/commit/ca38d8e7630e64a3694b99204913bce62ce1699f))
* mask footnote references in `no-reversed-media-syntax` ([#743](https://github.com/eslint/markdown/issues/743)) ([03bcec5](https://github.com/eslint/markdown/commit/03bcec5a1cec4648120126c061e51b7078fc45f5))
* prevent ReDoS in `no-reference-like-urls` ([#736](https://github.com/eslint/markdown/issues/736)) ([0b1bd6c](https://github.com/eslint/markdown/commit/0b1bd6c25085da12fa5cc989ecbc95c0eb62e4f6))
* prevent ReDoS in no-reversed-media-syntax ([#693](https://github.com/eslint/markdown/issues/693)) ([63542f5](https://github.com/eslint/markdown/commit/63542f53151ef6560d2f70bb0b5683542ff319bb))
* remap locations for unused disable directives ([#669](https://github.com/eslint/markdown/issues/669)) ([dae84f6](https://github.com/eslint/markdown/commit/dae84f62fcd4b17d69d64b48f135e658c44e43af))
* support unquoted aria-hidden value in require-alt-text ([#719](https://github.com/eslint/markdown/issues/719)) ([c4a148b](https://github.com/eslint/markdown/commit/c4a148bc3c9e6bc2a54a66d06e18a9e77feeca28))
* update dependency @eslint/plugin-kit to ^0.7.3 ([#730](https://github.com/eslint/markdown/issues/730)) ([186ad3e](https://github.com/eslint/markdown/commit/186ad3ee58982d006e63d3bbe046d69d8ee36e33))


### Performance Improvements

* cut no-missing-label-refs time complexity from quadratic to linear ([#758](https://github.com/eslint/markdown/issues/758)) ([d88d12c](https://github.com/eslint/markdown/commit/d88d12c6899c3e00c67d4e774962556860b486b5))

## [8.0.3](https://github.com/eslint/markdown/compare/v8.0.2...v8.0.3) (2026-07-01)


### Bug Fixes

* type compatibility issue between Markdown v8 and ESLint v9.39.x ([#648](https://github.com/eslint/markdown/issues/648)) ([3986839](https://github.com/eslint/markdown/commit/3986839466936d73f529ebfd6db6985a1e8c1e77))
* update dependency @eslint/plugin-kit to ^0.7.2 ([#665](https://github.com/eslint/markdown/issues/665)) ([645b0c3](https://github.com/eslint/markdown/commit/645b0c35b28841e5f37c2d4818a776a393519324))

## [8.0.2](https://github.com/eslint/markdown/compare/v8.0.1...v8.0.2) (2026-05-19)


### Bug Fixes

* allow `InlineConfigComment` node to be reported ([#652](https://github.com/eslint/markdown/issues/652)) ([65aaadf](https://github.com/eslint/markdown/commit/65aaadf1e87c6c07b43d591062cbf825be8ca018))
* update eslint ([#642](https://github.com/eslint/markdown/issues/642)) ([55dc070](https://github.com/eslint/markdown/commit/55dc07006e27adf9e96ae78ff77d13c722d65382))
* update eslint ([#644](https://github.com/eslint/markdown/issues/644)) ([d09ea4a](https://github.com/eslint/markdown/commit/d09ea4a3f4b84a654270baa85a70040bd3f4e6a9))
* update TypeScript to v6 and tighten the return type of `getParent` ([#637](https://github.com/eslint/markdown/issues/637)) ([2573a54](https://github.com/eslint/markdown/commit/2573a5494dc68bcc3c579fc905e0e1bde8ea2169))

## [8.0.1](https://github.com/eslint/markdown/compare/v8.0.0...v8.0.1) (2026-03-30)


### Bug Fixes

* align no-reversed-media-syntax masking with UTF-16 offsets ([#640](https://github.com/eslint/markdown/issues/640)) ([7111e25](https://github.com/eslint/markdown/commit/7111e25284d8f73b9a7de4d926fb670ea482b5e9))

## [8.0.0](https://github.com/eslint/markdown/compare/v7.5.1...v8.0.0) (2026-03-24)


### ⚠ BREAKING CHANGES

* Require Node.js ^20.19.0 || ^22.13.0 || >=24 ([#561](https://github.com/eslint/markdown/issues/561))
* remove `/types` export ([#564](https://github.com/eslint/markdown/issues/564))

### Features

* add fenced-code-meta rule ([#512](https://github.com/eslint/markdown/issues/512)) ([f30e1c9](https://github.com/eslint/markdown/commit/f30e1c992d12165d2c88f6eec042eea84e2ff948))
* add option to no-duplicate/unused-definitions rules ([#616](https://github.com/eslint/markdown/issues/616)) ([d189c5e](https://github.com/eslint/markdown/commit/d189c5e2c5ff8d03c3d7e16905a227d5c5e584ac))
* fix incorrect regex pattern in `no-multiple-h1` ([#624](https://github.com/eslint/markdown/issues/624)) ([e57e398](https://github.com/eslint/markdown/commit/e57e39835f50ec1198f7fadb5e5cd600383fbc6c))
* fix incorrect regex pattern in `require-alt-text` and `no-html` ([#604](https://github.com/eslint/markdown/issues/604)) ([cd264d0](https://github.com/eslint/markdown/commit/cd264d07d9b271608c6d59365c42a499a595a767))
* Require Node.js ^20.19.0 || ^22.13.0 || &gt;=24 ([#561](https://github.com/eslint/markdown/issues/561)) ([f6d2a22](https://github.com/eslint/markdown/commit/f6d2a22ae210bcdee9c6487c13bab11c5403eed2))
* support Math ([#617](https://github.com/eslint/markdown/issues/617)) ([cc03b5f](https://github.com/eslint/markdown/commit/cc03b5fae54337f5de012a41c5af438b281818a1))


### Bug Fixes

* false positive triggered by comments in `no-html` ([a2ccff8](https://github.com/eslint/markdown/commit/a2ccff86ba536894fddbcfc89cb8d56567a22ac4))
* false positive triggered by HTML inside comments in `no-html` ([#592](https://github.com/eslint/markdown/issues/592)) ([a2ccff8](https://github.com/eslint/markdown/commit/a2ccff86ba536894fddbcfc89cb8d56567a22ac4))
* false positives for inline elements in `no-reversed-media-syntax` ([#597](https://github.com/eslint/markdown/issues/597)) ([8538c10](https://github.com/eslint/markdown/commit/8538c109af89c1cb4e7131f1287fbb4e3267cc96))
* recognize `Definition` node in `no-missing-link-fragments` ([#603](https://github.com/eslint/markdown/issues/603)) ([9b58e36](https://github.com/eslint/markdown/commit/9b58e36ee78fb327392a8fd4dcb2af69bea518b3))
* recognize HTML heading in `no-missing-link-fragments` ([#583](https://github.com/eslint/markdown/issues/583)) ([bd9dfa3](https://github.com/eslint/markdown/commit/bd9dfa38fb5af611c018f5ae8d163ff28e936c56))
* remove `/types` export ([#564](https://github.com/eslint/markdown/issues/564)) ([28eecf6](https://github.com/eslint/markdown/commit/28eecf6f178ecb31e47cc67dbe32c6286aae4dec))
* update dependency @eslint/plugin-kit to ^0.6.0 ([#584](https://github.com/eslint/markdown/issues/584)) ([be16763](https://github.com/eslint/markdown/commit/be16763a550574febaba2dfa4f7c3ad197c3b83c))
* update eslint ([#629](https://github.com/eslint/markdown/issues/629)) ([4c75af0](https://github.com/eslint/markdown/commit/4c75af059f27afd4f94ab5e42882bfcead5e0ba4))
* use types from `@eslint/plugin-kit` and update `@eslint/core` ([#607](https://github.com/eslint/markdown/issues/607)) ([f5d4ce0](https://github.com/eslint/markdown/commit/f5d4ce075e7285019a0be274342dfff769a3aa34))

## [7.5.1](https://github.com/eslint/markdown/compare/v7.5.0...v7.5.1) (2025-11-04)


### Bug Fixes

* false positives in `no-reversed-media-syntax` ([#521](https://github.com/eslint/markdown/issues/521)) ([bee20dd](https://github.com/eslint/markdown/commit/bee20ddca67c9fa90645838c353f75168c0ba05c))
* wrong location reporting in `require-alt-text` ([#574](https://github.com/eslint/markdown/issues/574)) ([bd69254](https://github.com/eslint/markdown/commit/bd692540992241411ee865cf3044a83eee5d7c08))

## [7.5.0](https://github.com/eslint/markdown/compare/v7.4.1...v7.5.0) (2025-10-22)


### Features

* handle CR and CRLF in `no-missing-atx-heading-space` ([#555](https://github.com/eslint/markdown/issues/555)) ([a869d98](https://github.com/eslint/markdown/commit/a869d98ba85eecadd3b11c9fafaa07ee9b1f6a62))

## [7.4.1](https://github.com/eslint/markdown/compare/v7.4.0...v7.4.1) (2025-10-20)


### Bug Fixes

* handle CR in `MarkdownSourceCode` and Front Matter util ([#554](https://github.com/eslint/markdown/issues/554)) ([d1ad828](https://github.com/eslint/markdown/commit/d1ad8284736b2747c9be8d64c417da11ca0b3eca))
* handle CR in rules to follow CommonMark spec ([#493](https://github.com/eslint/markdown/issues/493)) ([20e88fe](https://github.com/eslint/markdown/commit/20e88fe739720fe42cf98a906e1da1c9cb5d8114))

## [7.4.0](https://github.com/eslint/markdown/compare/v7.3.0...v7.4.0) (2025-10-06)


### Features

* add support for `getLocFromIndex` and `getIndexFromLoc` ([#376](https://github.com/eslint/markdown/issues/376)) ([d634f82](https://github.com/eslint/markdown/commit/d634f820535d68579e62df46a0653ad67d912404))
* export `MarkdownLanguage` from `index.js` ([#538](https://github.com/eslint/markdown/issues/538)) ([a5d78d5](https://github.com/eslint/markdown/commit/a5d78d5f4f054bb783827ec9d62fd302518572ba))


### Bug Fixes

* add `null` check and use `getLocFromIndex` in `require-alt-text` ([#543](https://github.com/eslint/markdown/issues/543)) ([41ae6c8](https://github.com/eslint/markdown/commit/41ae6c850af3e51bde15eeab02ffc1c85a12e539))
* correct the return type of `applyInlineConfig` ([#548](https://github.com/eslint/markdown/issues/548)) ([d6621a7](https://github.com/eslint/markdown/commit/d6621a744ea601bcaef4a3b74354dca51b1745b7))
* report locations in `no-multiple-h1` and `require-alt-text` ([#551](https://github.com/eslint/markdown/issues/551)) ([ec30c7d](https://github.com/eslint/markdown/commit/ec30c7d3aed506c13d5a2ac277fbc079427fb0d3))
* wrong location reporting in `no-invalid-label-refs` ([#545](https://github.com/eslint/markdown/issues/545)) ([e0f7d23](https://github.com/eslint/markdown/commit/e0f7d23a485bc39624b330209c1cb6f904f781c5))

## [7.3.0](https://github.com/eslint/markdown/compare/v7.2.0...v7.3.0) (2025-09-22)


### Features

* add allowLabels option to no-missing-label-refs ([#513](https://github.com/eslint/markdown/issues/513)) ([f6d6b76](https://github.com/eslint/markdown/commit/f6d6b767a97f2b648164503b5de0f105a31935d6))
* add no-reference-like-urls rule ([#433](https://github.com/eslint/markdown/issues/433)) ([65251ec](https://github.com/eslint/markdown/commit/65251ec12b617f62357fe9239b60200973e5d2b7))
* export types from main entry point ([#520](https://github.com/eslint/markdown/issues/520)) ([915837c](https://github.com/eslint/markdown/commit/915837c6cf72c7ca0c7d7b2f1708698d65e8dc14))
* fix false positives and negatives for consecutive backslashes ([#490](https://github.com/eslint/markdown/issues/490)) ([3067607](https://github.com/eslint/markdown/commit/3067607753d4ed75b10ca394557c34e502dbacf9))


### Bug Fixes

* `exactOptionalPropertyTypes` causes type errors when using plugins ([#524](https://github.com/eslint/markdown/issues/524)) ([15014a4](https://github.com/eslint/markdown/commit/15014a4ad0ec5db1e24ae72a09c1e705c756f006))
* handle consecutive backslashes in `no-reference-like-urls` ([#523](https://github.com/eslint/markdown/issues/523)) ([762712d](https://github.com/eslint/markdown/commit/762712d699f7962cecadfd906486f681c175ba9a))
* no-*-definitions rules show original label and identifier ([#515](https://github.com/eslint/markdown/issues/515)) ([f80a9e1](https://github.com/eslint/markdown/commit/f80a9e1d6b505e42491f49fc6ac36eeacd3bdbab))
* report locations with &lt;CR&gt; linebreaks in `no-reference-like-urls` ([#525](https://github.com/eslint/markdown/issues/525)) ([28723c2](https://github.com/eslint/markdown/commit/28723c2904ccf1450e781dd15473d3ef82fa2502))
* wrong location reporting in `fenced-code-language` ([#518](https://github.com/eslint/markdown/issues/518)) ([c532194](https://github.com/eslint/markdown/commit/c532194e1c7e0fab4bb9fc9d683fc61d5a1a91c5))

## [7.2.0](https://github.com/eslint/markdown/compare/v7.1.0...v7.2.0) (2025-08-22)


### Features

* add allowedIgnoreCase option to no-html ([#500](https://github.com/eslint/markdown/issues/500)) ([06ac53d](https://github.com/eslint/markdown/commit/06ac53d050f0b4e0a407d427790d85db4a1f0462))
* add checkClosedHeadings option to no-missing-atx-heading-space ([#452](https://github.com/eslint/markdown/issues/452)) ([a9675aa](https://github.com/eslint/markdown/commit/a9675aa81e8bf79f2e865f433b961a201f82eac1))
* add frontmatterTitle option to heading-increment ([#454](https://github.com/eslint/markdown/issues/454)) ([614ef3e](https://github.com/eslint/markdown/commit/614ef3e0bf539655170f202467119fbbbf8963f6))
* add no-space-in-emphasis rule ([#403](https://github.com/eslint/markdown/issues/403)) ([e4b8de4](https://github.com/eslint/markdown/commit/e4b8de4494820b5a61beec6564cb4c5f9d72cede))
* Expose identifiers in messages for no-duplicate-definitions ([#506](https://github.com/eslint/markdown/issues/506)) ([9f54c1b](https://github.com/eslint/markdown/commit/9f54c1b65549b584cbad686f5d488d803a4e3540))
* expose identifiers in messages for no-empty-definitions ([#507](https://github.com/eslint/markdown/issues/507)) ([738f366](https://github.com/eslint/markdown/commit/738f3660e8f3df250028963547aad840a3145e20))
* verify identifier data in no-empty-definitions ([#499](https://github.com/eslint/markdown/issues/499)) ([738f366](https://github.com/eslint/markdown/commit/738f3660e8f3df250028963547aad840a3145e20))


### Bug Fixes

* allow any type for `meta.docs.recommended` in custom rules ([#502](https://github.com/eslint/markdown/issues/502)) ([604a4b9](https://github.com/eslint/markdown/commit/604a4b97771c3c1c4b45b9999c18dc52bcd8b332))
* detect errors after comments in no-multiple-h1 and require-alt-text ([#468](https://github.com/eslint/markdown/issues/468)) ([c9de444](https://github.com/eslint/markdown/commit/c9de44424f38d01ecc5a71e95558d2512f8a58ca))
* false negatives and positives in `no-reversed-media-syntax` ([#473](https://github.com/eslint/markdown/issues/473)) ([c7a4d64](https://github.com/eslint/markdown/commit/c7a4d648a0ae810a55acd4f0b78bd57e8145a513))
* fenced-code-language highlights only relevant parts ([#487](https://github.com/eslint/markdown/issues/487)) ([bb48ae2](https://github.com/eslint/markdown/commit/bb48ae2592240e53a35cd705691636b2ceeefd12))
* handle multiline setext headings in `no-duplicate-headings` ([#469](https://github.com/eslint/markdown/issues/469)) ([99beea6](https://github.com/eslint/markdown/commit/99beea674271a5a98ba889fd00d96c3ad282f7e3))
* improve HTML id/name regex for unquoted values and spaces ([#480](https://github.com/eslint/markdown/issues/480)) ([6c35261](https://github.com/eslint/markdown/commit/6c35261bb1ed925b43537a40909b04225668d5cf))
* improve no-html rule's tag location reporting ([#491](https://github.com/eslint/markdown/issues/491)) ([5e6e94e](https://github.com/eslint/markdown/commit/5e6e94e0fc030ca4987f0f8067e78a3ec93f65a9))
* make `meta` property optional in `Block` type ([#461](https://github.com/eslint/markdown/issues/461)) ([15c93a6](https://github.com/eslint/markdown/commit/15c93a69b970db3bac145ad0be80d32dfd9f4285))
* normalize definition identifiers in no-*-definitions rules ([#488](https://github.com/eslint/markdown/issues/488)) ([b248383](https://github.com/eslint/markdown/commit/b24838360407dd32ceacc9fa8af8a926ce9f7144))

## [7.1.0](https://github.com/eslint/markdown/compare/v7.0.0...v7.1.0) (2025-07-22)


### Features

* add checkMissingCells option to table-column-count ([#434](https://github.com/eslint/markdown/issues/434)) ([bf3f39b](https://github.com/eslint/markdown/commit/bf3f39be366f6dec6ad6a8d26751c06d04988e3f))


### Bug Fixes

* bump `plugin-kit` to latest to resolve security vulnerabilities ([#485](https://github.com/eslint/markdown/issues/485)) ([c5398ca](https://github.com/eslint/markdown/commit/c5398caac221daa147a2993cc945e42e374a6c5d))
* case-insensitive attribute checks in `no-missing-link-fragment` ([#465](https://github.com/eslint/markdown/issues/465)) ([094a59d](https://github.com/eslint/markdown/commit/094a59d13b294f62c45693f41e921e08d15f0ccb))
* case-insensitive checks for HTML attributes in `no-missing-link-fragment` ([094a59d](https://github.com/eslint/markdown/commit/094a59d13b294f62c45693f41e921e08d15f0ccb))
* no-reversed-media-syntax add missing offset for code spans ([#460](https://github.com/eslint/markdown/issues/460)) ([af7736c](https://github.com/eslint/markdown/commit/af7736c51d2ad6d065d12b5b92ff01aff8d58a4a))
* potential super-linear regular expressions ([#463](https://github.com/eslint/markdown/issues/463)) ([bc82567](https://github.com/eslint/markdown/commit/bc82567458f8fc41b36cbcb2c67aac746078e044))
* remove unused types from `types.ts` ([#462](https://github.com/eslint/markdown/issues/462)) ([466f80e](https://github.com/eslint/markdown/commit/466f80e1b66e4894853ed26e7475fdab944a33ce))

## [7.0.0](https://github.com/eslint/markdown/compare/v6.6.0...v7.0.0) (2025-07-11)


### ⚠ BREAKING CHANGES

* move certain types to import them from `@eslint/markdown/types` ([#446](https://github.com/eslint/markdown/issues/446))
* set no-missing-link-fragments default ignoreCase to true ([#447](https://github.com/eslint/markdown/issues/447))
* remove rollup and extraneous types ([#383](https://github.com/eslint/markdown/issues/383))

### Features

* add allowDefinitions & allowFootnoteDefinitions opts to no-empty-definitions ([#455](https://github.com/eslint/markdown/issues/455)) ([e09eba6](https://github.com/eslint/markdown/commit/e09eba6b0e89148af1dd2b9ae4706bbf8e5f6b0d))
* add checkFootnoteDefinitions option to no-empty-definitions ([#442](https://github.com/eslint/markdown/issues/442)) ([4d504e5](https://github.com/eslint/markdown/commit/4d504e523d7c63820aaaa7b4d2dd9de7edb50960))
* create `no-unused-definitions` rule ([#425](https://github.com/eslint/markdown/issues/425)) ([6b43333](https://github.com/eslint/markdown/commit/6b43333e54a7685211252ae994091a066520861b))
* set no-missing-link-fragments default ignoreCase to true ([#447](https://github.com/eslint/markdown/issues/447)) ([925191e](https://github.com/eslint/markdown/commit/925191e20282b53d95a6d54a9fea7a78df893242))


### Bug Fixes

* handle URL-encoded link fragments in no-missing-link-fragments rule ([#437](https://github.com/eslint/markdown/issues/437)) ([76685c5](https://github.com/eslint/markdown/commit/76685c58eab498bf4b4b2661d9fb303f37f18303))
* move certain types to import them from `@eslint/markdown/types` ([#446](https://github.com/eslint/markdown/issues/446)) ([0dc6220](https://github.com/eslint/markdown/commit/0dc62200fc476e7e6b94823326edd23c2e119c16))
* remove rollup and extraneous types ([#383](https://github.com/eslint/markdown/issues/383)) ([e7ccd2e](https://github.com/eslint/markdown/commit/e7ccd2e3e58757fa1a1d616fda285e957880c36d))
* skip HTML nodes in heading slugs for no-missing-link-fragments ([#445](https://github.com/eslint/markdown/issues/445)) ([e4dcf6a](https://github.com/eslint/markdown/commit/e4dcf6a27e6761964293258c37c925029fdfaf22))
* update `no-duplicate-headings` to align with CommonMark spec ([#438](https://github.com/eslint/markdown/issues/438)) ([2bc0a38](https://github.com/eslint/markdown/commit/2bc0a38a2e5558f06f2f015012901a1741d35338))

## [6.6.0](https://github.com/eslint/markdown/compare/v6.5.0...v6.6.0) (2025-06-20)


### Features

* add checkSiblingsOnly option to no-duplicate-headings rule ([#393](https://github.com/eslint/markdown/issues/393)) ([2512729](https://github.com/eslint/markdown/commit/25127297f0ee8f63b860a42538cec9612e154b0b))
* add JSON frontmatter support ([#411](https://github.com/eslint/markdown/issues/411)) ([8b77e69](https://github.com/eslint/markdown/commit/8b77e6993ed045482a966470d906d9636b1b4abc))
* add no-bare-urls rule ([#418](https://github.com/eslint/markdown/issues/418)) ([5149927](https://github.com/eslint/markdown/commit/514992754650499cf1c8d7e4f56a1e7666a3d384))
* add no-missing-link-fragments rule ([#380](https://github.com/eslint/markdown/issues/380)) ([70e7dac](https://github.com/eslint/markdown/commit/70e7dacab279579c57396589da798d7e2e3a0a50))
* add no-reversed-media-syntax rule ([#398](https://github.com/eslint/markdown/issues/398)) ([ae547ab](https://github.com/eslint/markdown/commit/ae547ab935307f5bea60ea3d0e1ccefdc8fc43f6))
* update `no-multiple-h1` rule to recognize JSON frontmatter ([#413](https://github.com/eslint/markdown/issues/413)) ([33dda18](https://github.com/eslint/markdown/commit/33dda184d2919ea33ba850a018b6972429aeb5c6))


### Bug Fixes

* ensure ATX headings follow spec for space after hash characters ([#421](https://github.com/eslint/markdown/issues/421)) ([bab9670](https://github.com/eslint/markdown/commit/bab96707428ee694888cfaa3f22ae8823a7880e0))

## [6.5.0](https://github.com/eslint/markdown/compare/v6.4.0...v6.5.0) (2025-06-04)


### Features

* add `no-missing-atx-heading-space` rule ([#371](https://github.com/eslint/markdown/issues/371)) ([84c87c4](https://github.com/eslint/markdown/commit/84c87c407bdfb64694581afb26066a5b233bd59c))
* add no-empty-definitions rule ([#364](https://github.com/eslint/markdown/issues/364)) ([cb5a956](https://github.com/eslint/markdown/commit/cb5a95666524e3c26650371bfdcd59e15cae4053))
* add no-multiple-h1 rule ([#377](https://github.com/eslint/markdown/issues/377)) ([d7c88e8](https://github.com/eslint/markdown/commit/d7c88e898b251cb1bf9eb3b19075b6b6c4a4d255))
* add require-alt-text rule ([#368](https://github.com/eslint/markdown/issues/368)) ([32d8cbd](https://github.com/eslint/markdown/commit/32d8cbd8b6d2d121225b5291c2f9a0ea6c2ccd00))
* added new rule `table-column-count` ([#392](https://github.com/eslint/markdown/issues/392)) ([c685139](https://github.com/eslint/markdown/commit/c68513942c0735fc7fbae7edbc95a36093a30ee0))
* create `no-duplicate-definitions` ([#360](https://github.com/eslint/markdown/issues/360)) ([18c7d77](https://github.com/eslint/markdown/commit/18c7d776c768b901a0049b6e9bd7cf9e060ae835))
* create `no-empty-images` ([#357](https://github.com/eslint/markdown/issues/357)) ([23e4ff0](https://github.com/eslint/markdown/commit/23e4ff0d7be9e10ce017357cb5f8e15276c6c404))


### Bug Fixes

* `no-invalid-label-refs` do not report correct position ([#366](https://github.com/eslint/markdown/issues/366)) ([ed01747](https://github.com/eslint/markdown/commit/ed01747d29eed0b1379211bb1d97d3dbff3389c8))
* `no-missing-label-refs` rule does not respect escaping ([#348](https://github.com/eslint/markdown/issues/348)) ([cb6b437](https://github.com/eslint/markdown/commit/cb6b4376e94f2f89a100352d01857ad08deff652))
* update `require-alt-text` rule to ignore commented images ([#385](https://github.com/eslint/markdown/issues/385)) ([b2fc801](https://github.com/eslint/markdown/commit/b2fc801727eb7ed554e74a9cf690c4777b66ff72))

## [6.4.0](https://github.com/eslint/markdown/compare/v6.3.0...v6.4.0) (2025-04-17)


### Features

* add missing `mdast` types to `MarkdownRuleVisitor` ([#334](https://github.com/eslint/markdown/issues/334)) ([fc8ba03](https://github.com/eslint/markdown/commit/fc8ba0314696c2f22233a9870360e2e9a5799ccc))
* Create type definitions for rules ([#324](https://github.com/eslint/markdown/issues/324)) ([5f11a3d](https://github.com/eslint/markdown/commit/5f11a3d071103f4103310fc6916508eb7cb76def))
* export `MarkdownRuleDefinition` type ([#333](https://github.com/eslint/markdown/issues/333)) ([13dfd5e](https://github.com/eslint/markdown/commit/13dfd5ec279d1db3cbd1ef2b6bf5d00799371090))
* support `eslint` config comments ([#332](https://github.com/eslint/markdown/issues/332)) ([f697540](https://github.com/eslint/markdown/commit/f6975405df4899002053988b2771066a3f2426bc))
* support front matter ([#328](https://github.com/eslint/markdown/issues/328)) ([35a979c](https://github.com/eslint/markdown/commit/35a979c16a0762024ba7150439a7628f56b76a51))


### Bug Fixes

* enhance fenced code language rule to support tilde as a delimiter ([#344](https://github.com/eslint/markdown/issues/344)) ([852645e](https://github.com/eslint/markdown/commit/852645ee070c5c85a45c740a0925fb70768cc840))
* replace `IMarkdownSourceCode` with `MarkdownSourceCode` ([#336](https://github.com/eslint/markdown/issues/336)) ([ec2846b](https://github.com/eslint/markdown/commit/ec2846be8d0e0a3c216ea471eda62a1ce1a990a7))

## [6.3.0](https://github.com/eslint/markdown/compare/v6.2.2...v6.3.0) (2025-03-04)


### Features

* allow specifying filename in block meta ([#318](https://github.com/eslint/markdown/issues/318)) ([7075f00](https://github.com/eslint/markdown/commit/7075f009d435e6d940deefe903ba9848964e001c))

## [6.2.2](https://github.com/eslint/markdown/compare/v6.2.1...v6.2.2) (2025-01-17)


### Bug Fixes

* add type tests ([#305](https://github.com/eslint/markdown/issues/305)) ([ea60127](https://github.com/eslint/markdown/commit/ea60127142ea335fe2ea7d70205ce6208df26bbc))
* adjust suggestion fix ranges in processor ([#309](https://github.com/eslint/markdown/issues/309)) ([f164e66](https://github.com/eslint/markdown/commit/f164e66016821f2d35a22851552d43f0c0c33a73))
* Update markdown-language.js ([#314](https://github.com/eslint/markdown/issues/314)) ([10e8535](https://github.com/eslint/markdown/commit/10e8535f4f58b2d08581505d6a6c1600d941cf96))

## [6.2.1](https://github.com/eslint/markdown/compare/v6.2.0...v6.2.1) (2024-10-16)


### Bug Fixes

* no-missing-label-refs should not crash on undefined labels ([#290](https://github.com/eslint/markdown/issues/290)) ([ac1bc1c](https://github.com/eslint/markdown/commit/ac1bc1c2615184128ecad07e44079213b4ecc7da))

## [6.2.0](https://github.com/eslint/markdown/compare/v6.1.1...v6.2.0) (2024-10-03)


### Features

* Add disable comment support ([#281](https://github.com/eslint/markdown/issues/281)) ([acdbd08](https://github.com/eslint/markdown/commit/acdbd08102a60d9521cb9c2c29917cf4b0a27e14))

## [6.1.1](https://github.com/eslint/markdown/compare/v6.1.0...v6.1.1) (2024-09-26)


### Bug Fixes

* Account for BOM in the processor ([#282](https://github.com/eslint/markdown/issues/282)) ([01bceae](https://github.com/eslint/markdown/commit/01bceae60fd229fbbaddf6bddffb9ec3933e8605))
* Remove peer dependency ([#284](https://github.com/eslint/markdown/issues/284)) ([2cf3c6b](https://github.com/eslint/markdown/commit/2cf3c6bb7a3572e868bbb271c56763cb0bc9172f))

## [6.1.0](https://github.com/eslint/markdown/compare/v6.0.0...v6.1.0) (2024-09-02)


### Features

* JSR package ([#271](https://github.com/eslint/markdown/issues/271)) ([7040a2e](https://github.com/eslint/markdown/commit/7040a2e3b9b4e1a49cf4b86dbe1ce6c52535d55e))


### Bug Fixes

* correct `exports` field in package.json ([#279](https://github.com/eslint/markdown/issues/279)) ([8e40d30](https://github.com/eslint/markdown/commit/8e40d308dba0fdcb445cbebf56a161db16bf5806))

## [6.0.0](https://github.com/eslint/markdown/compare/v5.1.0...v6.0.0) (2024-08-21)


### ⚠ BREAKING CHANGES

* Rename to @eslint/markdown ([#265](https://github.com/eslint/markdown/issues/265))
* Convert to ESM ([#259](https://github.com/eslint/markdown/issues/259))

### Features

* Add Markdown languages ([#268](https://github.com/eslint/markdown/issues/268)) ([d79c42b](https://github.com/eslint/markdown/commit/d79c42bcb1a8f495b21733c25c8b70e881a7ebf9))
* Add type checking and type definitions ([#266](https://github.com/eslint/markdown/issues/266)) ([0503748](https://github.com/eslint/markdown/commit/0503748497e623842b8c78b140b766a086ee2ce7))
* Convert to ESM ([#259](https://github.com/eslint/markdown/issues/259)) ([e0da221](https://github.com/eslint/markdown/commit/e0da2214cc06fd441def1844135f3c9fef74e940))
* Rename to @eslint/markdown ([#265](https://github.com/eslint/markdown/issues/265)) ([e0b5457](https://github.com/eslint/markdown/commit/e0b545708c051e605b438f9cddde8dad3ec24c6e))

## [5.1.0](https://github.com/eslint/eslint-plugin-markdown/compare/v5.0.0...v5.1.0) (2024-07-05)


### Features

* add name to flat configs ([#256](https://github.com/eslint/eslint-plugin-markdown/issues/256)) ([001d51e](https://github.com/eslint/eslint-plugin-markdown/commit/001d51e9a66bea80f0c971f05a9cf4e1126dfaa8))

## [5.0.0](https://github.com/eslint/eslint-plugin-markdown/compare/v4.0.1...v5.0.0) (2024-05-01)


### ⚠ BREAKING CHANGES

* map known code block languages to respective file extensions ([#246](https://github.com/eslint/eslint-plugin-markdown/issues/246))

### Features

* map known code block languages to respective file extensions ([#246](https://github.com/eslint/eslint-plugin-markdown/issues/246)) ([096cff4](https://github.com/eslint/eslint-plugin-markdown/commit/096cff4094dc9118a3538980ee56bfb8c5cb03d4))


### Bug Fixes

* check upper bounds of message line numbers for code blocks ([#247](https://github.com/eslint/eslint-plugin-markdown/issues/247)) ([00adccb](https://github.com/eslint/eslint-plugin-markdown/commit/00adccb49ed74e6b6ce43bc221a93d7c6782a83c))


### Chores

* run tests in Node.js 22, with ESLint 9 ([#250](https://github.com/eslint/eslint-plugin-markdown/issues/250)) ([085e6d5](https://github.com/eslint/eslint-plugin-markdown/commit/085e6d59737e22566d99ee1d09affdd1e2460112))
* switch to eslint v9, eslint-config-eslint v10 ([#251](https://github.com/eslint/eslint-plugin-markdown/issues/251)) ([a76cdf5](https://github.com/eslint/eslint-plugin-markdown/commit/a76cdf53cb9d4cb27f53cfec9da960aea3997724))

## [4.0.1](https://github.com/eslint/eslint-plugin-markdown/compare/v4.0.0...v4.0.1) (2024-03-06)


### Chores

* update changelog with note that v4.0.0 was not published to npm ([#241](https://github.com/eslint/eslint-plugin-markdown/issues/241)) ([e80139d](https://github.com/eslint/eslint-plugin-markdown/commit/e80139da3f8be9179469a015e8345b460537e958))

## [4.0.0](https://github.com/eslint/eslint-plugin-markdown/compare/v3.0.1...v4.0.0) (2024-03-01)

⚠️ This release was not published to npm due to technical problems.

### ⚠ BREAKING CHANGES

* drop eslint < 8 & Node.js < 18 ([#238](https://github.com/eslint/eslint-plugin-markdown/issues/238))
* Switch to flat config ([#232](https://github.com/eslint/eslint-plugin-markdown/issues/232))

### Features

* add `meta` property ([#233](https://github.com/eslint/eslint-plugin-markdown/issues/233)) ([eedda96](https://github.com/eslint/eslint-plugin-markdown/commit/eedda967069a665b800fcf95b985424e50c77df6))
* drop eslint &lt; 8 & Node.js < 18 ([#238](https://github.com/eslint/eslint-plugin-markdown/issues/238)) ([f14f6a5](https://github.com/eslint/eslint-plugin-markdown/commit/f14f6a58ffe65cee8c31beb6d8ff8bcc1ae81383))
* Switch to flat config ([#232](https://github.com/eslint/eslint-plugin-markdown/issues/232)) ([7a27eef](https://github.com/eslint/eslint-plugin-markdown/commit/7a27eef394dbc06f24b16d926946d60accb2d4c7))


### Documentation

* fix expected errors in react example ([#237](https://github.com/eslint/eslint-plugin-markdown/issues/237)) ([a758163](https://github.com/eslint/eslint-plugin-markdown/commit/a758163a05c8ff79fa6a67d907f6a6ae07f55b90))


### Chores

* add `.vscode` to `.gitignore` ([#236](https://github.com/eslint/eslint-plugin-markdown/issues/236)) ([cbb8e3a](https://github.com/eslint/eslint-plugin-markdown/commit/cbb8e3afc665d314570a9b087c7cef2e97d45860))
* bump setup-node and checkout actions to v4 in release workflow ([#239](https://github.com/eslint/eslint-plugin-markdown/issues/239)) ([3fd99ad](https://github.com/eslint/eslint-plugin-markdown/commit/3fd99ad0a3787f2ce28b5eb74f5fc197974b0ede))
* remove unused `@eslint/eslintrc` in test examples ([#234](https://github.com/eslint/eslint-plugin-markdown/issues/234)) ([4e2e160](https://github.com/eslint/eslint-plugin-markdown/commit/4e2e160e267b5bce91d2ec2795d6b0f13c7ea62c))
* run tests in Node.js 21 ([#225](https://github.com/eslint/eslint-plugin-markdown/issues/225)) ([4d9f36f](https://github.com/eslint/eslint-plugin-markdown/commit/4d9f36f5c5fd1b5d3b1957913118cd76a92750f2))
* standardize npm script names ([#223](https://github.com/eslint/eslint-plugin-markdown/issues/223)) ([6bdff60](https://github.com/eslint/eslint-plugin-markdown/commit/6bdff605b1d2793f9b20ec9cbadb5c55dbcb783a))
* use latest `typescript-eslint` in examples ([#235](https://github.com/eslint/eslint-plugin-markdown/issues/235)) ([313959b](https://github.com/eslint/eslint-plugin-markdown/commit/313959bcaf1613a60fc60a42c52b78146934eae2))

## [3.0.1](https://github.com/eslint/eslint-plugin-markdown/compare/v3.0.0...v3.0.1) (2023-07-15)


### Chores

* add Node v19 ([#212](https://github.com/eslint/eslint-plugin-markdown/issues/212)) ([81ff967](https://github.com/eslint/eslint-plugin-markdown/commit/81ff967a325608e44b7bb467f8359ab620528dac))
* add triage action ([#213](https://github.com/eslint/eslint-plugin-markdown/issues/213)) ([ef7dcdc](https://github.com/eslint/eslint-plugin-markdown/commit/ef7dcdccfb94ac7e657a6c66998ce8831f3e58fd))
* generate provenance statements when release ([#222](https://github.com/eslint/eslint-plugin-markdown/issues/222)) ([30ae649](https://github.com/eslint/eslint-plugin-markdown/commit/30ae6492e48328672c10da3a7a5bead850b03b52))
* run tests on Node.js v20 ([#215](https://github.com/eslint/eslint-plugin-markdown/issues/215)) ([f5ce090](https://github.com/eslint/eslint-plugin-markdown/commit/f5ce090010659cd55e38348083585ab116d9b19a))
* set up release-please ([#219](https://github.com/eslint/eslint-plugin-markdown/issues/219)) ([311c626](https://github.com/eslint/eslint-plugin-markdown/commit/311c626ac9f9ec05aa8bc6915e995f0a0c408891))

v3.0.0 - July 16, 2022

* [`558ae3c`](https://github.com/eslint/eslint-plugin-markdown/commit/558ae3ca2b2b35f7a389aa37389d322dc3d3630c) chore: add node v18 (#205) (Amaresh  S M)
* [`071fa66`](https://github.com/eslint/eslint-plugin-markdown/commit/071fa661875e4bd88a91dcd39eee9276bf3f2b0a) feat!: drop node v8 and v10 (#203) (Amaresh  S M)
* [`f186730`](https://github.com/eslint/eslint-plugin-markdown/commit/f186730bd7420e251da6469f07f3d873d9259abd) ci: update github actions (#207) (Deepshika S)
* [`6570c82`](https://github.com/eslint/eslint-plugin-markdown/commit/6570c829155a2ca802195c1efd3623e62ca18f4e) ci: Work around npm behavior changes to fix CI on main (#206) (Brandon Mills)
* [`87c2b53`](https://github.com/eslint/eslint-plugin-markdown/commit/87c2b536fd80b15e134766d92b90048ae45cbe1f) docs: update badges (#202) (Milos Djermanovic)
* [`2fd5b89`](https://github.com/eslint/eslint-plugin-markdown/commit/2fd5b89a589a5b25677983c0228bd2a27e60ba00) chore: add tests for ESLint 8 (#195) (Michaël De Boey)
* [`8db0978`](https://github.com/eslint/eslint-plugin-markdown/commit/8db097895222a8b0ac0e85b68728829dc508701f) chore: Check for package.json in examples (#200) (Brandon Mills)
* [`b695396`](https://github.com/eslint/eslint-plugin-markdown/commit/b69539679a2bd4f9dc1b0b52bae68fba85749187) test: test with `ESLint` instead of `CLIEngine` when available (#198) (Michaël De Boey)
* [`e1ddcc5`](https://github.com/eslint/eslint-plugin-markdown/commit/e1ddcc5a274bbb4902b8ac8029928a3b2aff5a51) ci: use node `v16` (#199) (Nitin Kumar)
* [`8f590fc`](https://github.com/eslint/eslint-plugin-markdown/commit/8f590fc3bc61df4e72a06da3e6bf3264df9eea54) chore: update `devDependencies` (#197) (Michaël De Boey)
* [`3667566`](https://github.com/eslint/eslint-plugin-markdown/commit/36675663b83bf02bcde5b7bd8895f7fd4d0b7451) chore: test all supported ESLint versions (#196) (Michaël De Boey)
* [`ecae4fe`](https://github.com/eslint/eslint-plugin-markdown/commit/ecae4fe7ee53afeefbb8a2627b6bde38a4e5d297) Chore: ignore pnpm-lock.yaml (#193) (Nitin Kumar)
* [`ffdb245`](https://github.com/eslint/eslint-plugin-markdown/commit/ffdb24573dff0728342e21c44013fa78882352d9) Chore: use `actions/setup-node@v2` in CI (#192) (Nitin Kumar)

v2.2.1 - September 11, 2021

* [`3a40160`](https://github.com/eslint/eslint-plugin-markdown/commit/3a401606cb2ac4dae6b95720799ed1c611af32d0) Fix: `message.line` could be `undefined` (#191) (JounQin)

v2.2.0 - May 26, 2021

* [`32203f6`](https://github.com/eslint/eslint-plugin-markdown/commit/32203f6ec86ec5e220d18099863d94408f334665) Update: Replace Markdown parser (fixes #125, fixes #186) (#188) (Brandon Mills)

v2.1.0 - April 25, 2021

* [`f1e153b`](https://github.com/eslint/eslint-plugin-markdown/commit/f1e153b8b634af7121e87b505c3c882536f4e3a5) Update: Upgrade remark-parse to v7 (fixes #77, fixes #78) (#175) (Brandon Mills)

v2.0.1 - April 5, 2021

* [`d23d5f7`](https://github.com/eslint/eslint-plugin-markdown/commit/d23d5f739943d136669aac945ef25528f31cd7db) Fix: use blocksCache instead of single blocks instance (fixes #181) (#183) (JounQin)
* [`a09a645`](https://github.com/eslint/eslint-plugin-markdown/commit/a09a6452c1031b029efb17fe606cc5f56cfa0d23) Chore: add yarn.lock and package-lock.json into .gitignore (#184) (JounQin)
* [`1280ac1`](https://github.com/eslint/eslint-plugin-markdown/commit/1280ac1f4998e8ab2030742fe510cc02d200aea2) Docs: improve jsdoc, better for typings (#182) (JounQin)
* [`79be776`](https://github.com/eslint/eslint-plugin-markdown/commit/79be776331cf2bb4db2f265ee6cf7260e90e3d5e) Fix: More reliable comment attachment (fixes #76) (#177) (Brandon Mills)

v2.0.0 - February 14, 2021

* [`53dc0e5`](https://github.com/eslint/eslint-plugin-markdown/commit/53dc0e56a86144a8b93b3e220116252058fa3144) Docs: Remove prerelease README notes (#173) (Brandon Mills)
* [`140adf4`](https://github.com/eslint/eslint-plugin-markdown/commit/140adf42a9e103c5fdce5338b737fa0a7c47d38c) 2.0.0-rc.2 (ESLint Jenkins)
* [`15d7aa6`](https://github.com/eslint/eslint-plugin-markdown/commit/15d7aa6cd830f769078b6eb6cf89ef3e6e04548f) Build: changelog update for 2.0.0-rc.2 (ESLint Jenkins)
* [`f6a3fad`](https://github.com/eslint/eslint-plugin-markdown/commit/f6a3fada43aaeb613aaf9168dfd06a53b9db0ab4) Fix: overrides pattern for virtual filenames in recommended config (#169) (Milos Djermanovic)
* [`390d508`](https://github.com/eslint/eslint-plugin-markdown/commit/390d508607aa6a5b1668633799d8e6b34a853d26) 2.0.0-rc.1 (ESLint Jenkins)
* [`e05d6eb`](https://github.com/eslint/eslint-plugin-markdown/commit/e05d6ebdbcd87d0ac57ff037fcfe82cd2b0cca37) Build: changelog update for 2.0.0-rc.1 (ESLint Jenkins)
* [`1dd7089`](https://github.com/eslint/eslint-plugin-markdown/commit/1dd70890b92827a5fbd3a86a62c3f2bc30389340) Fix: npm prepare script on Windows (refs #166) (#168) (Brandon Mills)
* [`23ac2b9`](https://github.com/eslint/eslint-plugin-markdown/commit/23ac2b95b1c2666baf422c24f5b73607d315a700) Fix: Ignore words in info string after syntax (fixes #166) (#167) (Brandon Mills)
* [`8f729d3`](https://github.com/eslint/eslint-plugin-markdown/commit/8f729d3f286820da8099aaf2708d54aa9edcc000) Chore: Switch to main for primary branch (fixes #161) (#165) (Brandon Mills)
* [`d30c50f`](https://github.com/eslint/eslint-plugin-markdown/commit/d30c50f46237af2fdef0a8a21fb547ed8e6c4d80) Chore: Automatically install example dependencies (#164) (Brandon Mills)
* [`2749b4d`](https://github.com/eslint/eslint-plugin-markdown/commit/2749b4deb8a8f8015721ecb5eb49bec8de2042c4) 2.0.0-rc.0 (ESLint Jenkins)
* [`922a00e`](https://github.com/eslint/eslint-plugin-markdown/commit/922a00e286f548f2810ebe5fb534418ae9ba83a3) Build: changelog update for 2.0.0-rc.0 (ESLint Jenkins)
* [`d94c22f`](https://github.com/eslint/eslint-plugin-markdown/commit/d94c22fa908c5ea93f5ca083438af3b108f440c2) Build: Install example test dependencies in Jenkins (#160) (Brandon Mills)
* [`7f26cb9`](https://github.com/eslint/eslint-plugin-markdown/commit/7f26cb9a9d1b3c169f532200d12aee80d41bb3e7) Docs: Reference recommended config disabled rules (#159) (Brandon Mills)
* [`bf7648f`](https://github.com/eslint/eslint-plugin-markdown/commit/bf7648f0ebdb5ac967059ee83708b46f389aa4a9) Docs: Add TypeScript example (#155) (Brandon Mills)
* [`d80be9e`](https://github.com/eslint/eslint-plugin-markdown/commit/d80be9e0b668c0bf3b2176f0f82b5852d4559b59) New: Add rules to recommended config (#157) (Nikolay Stoynov)
* [`fc4d7aa`](https://github.com/eslint/eslint-plugin-markdown/commit/fc4d7aa0612a3fdeeb26fbaf261e94547393ab48) Chore: run CI in Node 14.x (#158) (Kai Cataldo)
* [`f2d4923`](https://github.com/eslint/eslint-plugin-markdown/commit/f2d4923d3b974a201077574fd6e6e7535152db96) Docs: Add React example (#152) (Brandon Mills)
* [`eb66833`](https://github.com/eslint/eslint-plugin-markdown/commit/eb6683351f72735f52dad5018d4fa0c1b3f0f2a1) New: Add recommended config (fixes #151) (#153) (Brandon Mills)
* [`0311640`](https://github.com/eslint/eslint-plugin-markdown/commit/03116401ae7be0c86b5a48d22aacd94df387a5df) Fix: Don't require message end locations (fixes #112) (#154) (Brandon Mills)
* [`2bc9352`](https://github.com/eslint/eslint-plugin-markdown/commit/2bc93523e006b482a4c57a251c221e7b8711b66b) 2.0.0-alpha.0 (ESLint Jenkins)
* [`c0ba401`](https://github.com/eslint/eslint-plugin-markdown/commit/c0ba401315323890ce072507a83ab9b3207aeff7) Build: changelog update for 2.0.0-alpha.0 (ESLint Jenkins)
* [`51e48c6`](https://github.com/eslint/eslint-plugin-markdown/commit/51e48c68535964b1fe0f5c949d721baca4e6a1d6) Docs: Revamp documentation for v2 (#149) (Brandon Mills)
* [`b221391`](https://github.com/eslint/eslint-plugin-markdown/commit/b2213919e3973ebb3788295143c17e14f5fc3f3b) Docs: Dogfood plugin by linting readme (#145) (Brandon Mills)
* [`7423610`](https://github.com/eslint/eslint-plugin-markdown/commit/74236108b5c996b5f73046c2112270c7458cbae9) Docs: Explain use of --ext option in ESLint v7 (#146) (Brandon Mills)
* [`0d4dbe8`](https://github.com/eslint/eslint-plugin-markdown/commit/0d4dbe8a50852516e14f656007c60e9e7a180b0a) Breaking: Implement new processor API (fixes #138) (#144) (Brandon Mills)
* [`7eeafb8`](https://github.com/eslint/eslint-plugin-markdown/commit/7eeafb83e446f76bc4581381cd68dacc484b2249) Chore: Update ESLint config and plugins (#143) (Brandon Mills)
* [`f483343`](https://github.com/eslint/eslint-plugin-markdown/commit/f4833438fa2c06941f05e994eb1084321ce4cfb3) Breaking: Require ESLint v6 (#142) (Brandon Mills)
* [`9aa1fdc`](https://github.com/eslint/eslint-plugin-markdown/commit/9aa1fdca62733543d2c26a755ad14dbc02926f27) Chore: Use ES2018 object spread syntax (#141) (Brandon Mills)
* [`f584cc6`](https://github.com/eslint/eslint-plugin-markdown/commit/f584cc6f08f0eeac0e657ae45cbf561764fab696) Build: Remove Travis (#140) (Brandon Mills)
* [`35f9a11`](https://github.com/eslint/eslint-plugin-markdown/commit/35f9a11b407078774eef37295ba7ddb95c56f419) Breaking: Drop support for Node.js v6 (refs #138) (#137) (Brandon Mills)
* [`6f02ef5`](https://github.com/eslint/eslint-plugin-markdown/commit/6f02ef53abc08b5e35b56361f2bd7cbc7ea8e993) Chore: Add npm version and build status badges (#139) (Brandon Mills)

v2.0.0-rc.2 - January 30, 2021

* [`f6a3fad`](https://github.com/eslint/eslint-plugin-markdown/commit/f6a3fada43aaeb613aaf9168dfd06a53b9db0ab4) Fix: overrides pattern for virtual filenames in recommended config (#169) (Milos Djermanovic)

v2.0.0-rc.1 - December 20, 2020

* [`1dd7089`](https://github.com/eslint/eslint-plugin-markdown/commit/1dd70890b92827a5fbd3a86a62c3f2bc30389340) Fix: npm prepare script on Windows (refs #166) (#168) (Brandon Mills)
* [`23ac2b9`](https://github.com/eslint/eslint-plugin-markdown/commit/23ac2b95b1c2666baf422c24f5b73607d315a700) Fix: Ignore words in info string after syntax (fixes #166) (#167) (Brandon Mills)
* [`8f729d3`](https://github.com/eslint/eslint-plugin-markdown/commit/8f729d3f286820da8099aaf2708d54aa9edcc000) Chore: Switch to main for primary branch (fixes #161) (#165) (Brandon Mills)
* [`d30c50f`](https://github.com/eslint/eslint-plugin-markdown/commit/d30c50f46237af2fdef0a8a21fb547ed8e6c4d80) Chore: Automatically install example dependencies (#164) (Brandon Mills)

v2.0.0-rc.0 - August 19, 2020

* [`d94c22f`](https://github.com/eslint/eslint-plugin-markdown/commit/d94c22fa908c5ea93f5ca083438af3b108f440c2) Build: Install example test dependencies in Jenkins (#160) (Brandon Mills)
* [`7f26cb9`](https://github.com/eslint/eslint-plugin-markdown/commit/7f26cb9a9d1b3c169f532200d12aee80d41bb3e7) Docs: Reference recommended config disabled rules (#159) (Brandon Mills)
* [`bf7648f`](https://github.com/eslint/eslint-plugin-markdown/commit/bf7648f0ebdb5ac967059ee83708b46f389aa4a9) Docs: Add TypeScript example (#155) (Brandon Mills)
* [`d80be9e`](https://github.com/eslint/eslint-plugin-markdown/commit/d80be9e0b668c0bf3b2176f0f82b5852d4559b59) New: Add rules to recommended config (#157) (Nikolay Stoynov)
* [`fc4d7aa`](https://github.com/eslint/eslint-plugin-markdown/commit/fc4d7aa0612a3fdeeb26fbaf261e94547393ab48) Chore: run CI in Node 14.x (#158) (Kai Cataldo)
* [`f2d4923`](https://github.com/eslint/eslint-plugin-markdown/commit/f2d4923d3b974a201077574fd6e6e7535152db96) Docs: Add React example (#152) (Brandon Mills)
* [`eb66833`](https://github.com/eslint/eslint-plugin-markdown/commit/eb6683351f72735f52dad5018d4fa0c1b3f0f2a1) New: Add recommended config (fixes #151) (#153) (Brandon Mills)
* [`0311640`](https://github.com/eslint/eslint-plugin-markdown/commit/03116401ae7be0c86b5a48d22aacd94df387a5df) Fix: Don't require message end locations (fixes #112) (#154) (Brandon Mills)

v2.0.0-alpha.0 - April 12, 2020

* [`51e48c6`](https://github.com/eslint/eslint-plugin-markdown/commit/51e48c68535964b1fe0f5c949d721baca4e6a1d6) Docs: Revamp documentation for v2 (#149) (Brandon Mills)
* [`b221391`](https://github.com/eslint/eslint-plugin-markdown/commit/b2213919e3973ebb3788295143c17e14f5fc3f3b) Docs: Dogfood plugin by linting readme (#145) (Brandon Mills)
* [`7423610`](https://github.com/eslint/eslint-plugin-markdown/commit/74236108b5c996b5f73046c2112270c7458cbae9) Docs: Explain use of --ext option in ESLint v7 (#146) (Brandon Mills)
* [`0d4dbe8`](https://github.com/eslint/eslint-plugin-markdown/commit/0d4dbe8a50852516e14f656007c60e9e7a180b0a) Breaking: Implement new processor API (fixes #138) (#144) (Brandon Mills)
* [`7eeafb8`](https://github.com/eslint/eslint-plugin-markdown/commit/7eeafb83e446f76bc4581381cd68dacc484b2249) Chore: Update ESLint config and plugins (#143) (Brandon Mills)
* [`f483343`](https://github.com/eslint/eslint-plugin-markdown/commit/f4833438fa2c06941f05e994eb1084321ce4cfb3) Breaking: Require ESLint v6 (#142) (Brandon Mills)
* [`9aa1fdc`](https://github.com/eslint/eslint-plugin-markdown/commit/9aa1fdca62733543d2c26a755ad14dbc02926f27) Chore: Use ES2018 object spread syntax (#141) (Brandon Mills)
* [`f584cc6`](https://github.com/eslint/eslint-plugin-markdown/commit/f584cc6f08f0eeac0e657ae45cbf561764fab696) Build: Remove Travis (#140) (Brandon Mills)
* [`35f9a11`](https://github.com/eslint/eslint-plugin-markdown/commit/35f9a11b407078774eef37295ba7ddb95c56f419) Breaking: Drop support for Node.js v6 (refs #138) (#137) (Brandon Mills)
* [`6f02ef5`](https://github.com/eslint/eslint-plugin-markdown/commit/6f02ef53abc08b5e35b56361f2bd7cbc7ea8e993) Chore: Add npm version and build status badges (#139) (Brandon Mills)

v1.0.2 - February 24, 2020

* [`52e0984`](https://github.com/eslint/eslint-plugin-markdown/commit/52e098483fdf958a8dce96ab66c52b4337d522fe) Upgrade: Update devDeps and change istanbul -> nyc (#130) (Brett Zamir)
* [`d52988f`](https://github.com/eslint/eslint-plugin-markdown/commit/d52988f5efcacb16862c79c1857e9b912cf3ffb0) Chore: Remove call to lint absent `Makefile.js` (#129) (Brett Zamir)
* [`5640ea6`](https://github.com/eslint/eslint-plugin-markdown/commit/5640ea65730abab5c9c97d77b5708f3499ec62f3) Fix: Apply base indent to multiple line breaks (fixes #127) (#128) (Brett Zamir)

v1.0.1 - October 21, 2019

* [`fb0b5a3`](https://github.com/eslint/eslint-plugin-markdown/commit/fb0b5a3fc36ad362556cafc49929f49e3b4bc6b0) Fix: Indent multiline fixes (fixes #120) (#124) (Brandon Mills)
* [`07c9017`](https://github.com/eslint/eslint-plugin-markdown/commit/07c9017551d3a3382126882cf08bc162afcab734) Chore: Use GitHub Actions (#123) (Brandon Mills)
* [`b5bf014`](https://github.com/eslint/eslint-plugin-markdown/commit/b5bf01465252a5d5ae3e1849b99b7d37bcd5a030) Chore: Add Node 12 to Travis (#122) (Brandon Mills)
* [`dc90961`](https://github.com/eslint/eslint-plugin-markdown/commit/dc909618aa8f39e84279f5bdeb4a888d56d919b1) Fix: Support autofix at the very start of blocks (fixes #117) (#119) (Simon Lydell)
* [`2de2490`](https://github.com/eslint/eslint-plugin-markdown/commit/2de2490f6d9dd5073bd9662d7ec6d61ceb13a811) Docs: Syntax highlight Markdown (#116) (Brett Zamir)
* [`fdacf0c`](https://github.com/eslint/eslint-plugin-markdown/commit/fdacf0c29e4c9267816df0918f1b372fbd8eef32) Chore: Upgrade to eslint-config-eslint@5.0.1 (#110) (Brandon Mills)

v1.0.0 - January 2, 2019

* [`2a8482e`](https://github.com/eslint/eslint-plugin-markdown/commit/2a8482e8e39da2ab4a1d8aeb7459f26a8377905d) Fix: `overrides` general docs and Atom linter-eslint tips (fixes #109) (#111) (Brett Zamir)

v1.0.0-rc.1 - November 5, 2018

* a2f4492 Fix: Allowing eslint-plugin-prettier to work (fixes #101) (#107) (simlu)

v1.0.0-rc.0 - October 27, 2018

* 8fe9a0e New: Enable autofix with --fix (fixes #58) (#97) (Bohdan Khodakivskyi)
* a5d0cce Fix: Ignore anything after space in code fence's language (fixes #98) (#99) (Francisco Ryan Tolmasky I)
* 6fd340d Upgrade: eslint-release@1.0.0 (#100) (Teddy Katz)
* dff8e9c Fix: Emit correct endLine numbers (#88) (Paul Murray)
* 83f00d0 Docs: Suggest disabling strict in .md files (fixes #94) (#95) (Brandon Mills)
* 3b4ff95 Build: Test against Node v10 (#96) (Brandon Mills)
* 6777977 Breaking: required node version 6+ (#89) (薛定谔的猫)
* 5582fce Docs: Updating CLA link (#93) (Pablo Nevares)
* 24070e6 Build: Upgrade to eslint-release@0.11.1 (#92) (Brandon Mills)
* 6cfd1f0 Docs: Add unicode-bom to list of unsatisfiable rules (#91) (Brandon Mills)

v1.0.0-beta.8 - April 8, 2018

* a1544c2 Chore: Add .npmrc to disable creating package-lock.json (#90) (Brandon Mills)
* 47ad3f9 Chore: Replace global comment integration test with unit test (refs #81) (#85) (Brandon Mills)
* e34acc6 Fix: Add unicode-bom to unsatisfiable rules (refs #75) (#84) (Brandon Mills)
* 7c19f8b Fix: Support globals (fixes #79) (#81) (Anders D. Johnson)

v1.0.0-beta.7 - July 2, 2017

* f8ba18a New: Custom eslint-skip HTML comment skips blocks (fixes #69) (#73) (Brandon Mills)
* 249904f Chore: Add test for code fences without blank lines (#72) (Brandon Mills)
* 3abc569 Chore: Un-disable strict and eol-last in repository (#71) (Brandon Mills)
* 132ea5b Chore: Add test ensuring config comments do not fall through (#70) (Brandon Mills)

v1.0.0-beta.6 - April 29, 2017

* c5e9d67 Build: Explicitly specify package.json files (#67) (Brandon Mills)

v1.0.0-beta.5 - April 29, 2017

* 7bd0f6e Build: Install eslint-release (#66) (Brandon Mills)
* 48122eb Build: Dogfood plugin without npm link (#65) (Brandon Mills)
* cc7deea Chore: Increase code coverage (#64) (Brandon Mills)
* 29f2f05 Build: Use eslint-release (#63) (Brandon Mills)
* d2f2962 Upgrade: remark (#62) (Titus)
