# Code formatting

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Code Standards / Foundation.

Actual Prettier configuration: 2 spaces, no tabs, singleQuote true, semi true, trailingComma all, printWidth 100, LF. Width is a formatting heuristic, not a hard max length. Use root .editorconfig for editor policy; ESLint has zero-warning command. Do not introduce alternate owner formatter configs.

Actual commands:
- `npm run format:check` checks ts, mts, vue, mjs, js, json and html using the committed glob and ignore configuration. Markdown is not in this command's coverage.
- `npm run lint` invokes ESLint with max-warnings 0.
- `npm run format` writes matching files. Use only in an authorized change scope and inspect the resulting diff; never as a hidden nonmutating check.

Do not mass-format historical docs or unrelated user changes. No rule relaxation to obtain green output. Formatting does not validate architecture or semantics; see [verification](codeVerification.md).

## Source trace

- [ARCH-STYLE18–19](../../../stages/06-architecture/38-code-style-and-module-organization.md)
- [Actual Prettier config](../../../../prettier.config.mjs)
- [Actual ignore file](../../../../.prettierignore)
- [Editor settings](../../../../.editorconfig)
- [Actual lint config](../../../../eslint.config.mjs)
- [Actual scripts](../../../../package.json)
