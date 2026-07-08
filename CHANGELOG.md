# Changelog

All notable changes to this project are documented here.

## 4.0.0

Maintained fork of [`fast-json-patch`](https://www.npmjs.com/package/fast-json-patch)
(last released 2022). The RFC-6902 apply path is unchanged and verified against the
official JSON-Patch conformance suite; the changes below are packaging modernization
plus a compare/observe bug fix.

### Added

- **Modern `exports` map** with `import` / `require` / `types` conditions — fixes
  named ESM imports and bundler resolution. Fixes
  [#310](https://github.com/Starcounter-Jack/JSON-Patch/issues/310),
  [#317](https://github.com/Starcounter-Jack/JSON-Patch/issues/317),
  [#311](https://github.com/Starcounter-Jack/JSON-Patch/issues/311),
  [#129](https://github.com/Starcounter-Jack/JSON-Patch/issues/129),
  [#323](https://github.com/Starcounter-Jack/JSON-Patch/issues/323).
- **Dual ESM + CommonJS** built with a normal bundler (tsup) instead of the
  original `sed`-based `.mjs` post-processing.
- **Built-in TypeScript types** regenerated from source (no `@types/*` needed).

### Fixed

- **`compare` / `observe` mangled `Date` and other `toJSON` values** into
  char-by-char `add` operations. Values exposing `toJSON` (Date, luxon `DateTime`,
  Decimal.js, …) are now diffed atomically by their serialized form. Fixes
  [#325](https://github.com/Starcounter-Jack/JSON-Patch/issues/325),
  [#272](https://github.com/Starcounter-Jack/JSON-Patch/issues/272),
  [#278](https://github.com/Starcounter-Jack/JSON-Patch/issues/278),
  [#318](https://github.com/Starcounter-Jack/JSON-Patch/issues/318),
  [#332](https://github.com/Starcounter-Jack/JSON-Patch/issues/332),
  [#183](https://github.com/Starcounter-Jack/JSON-Patch/issues/183).

### Verified (regression-tested)

- Empty-string object key (`""`) round-trips through `compare` → `applyPatch`
  ([#260](https://github.com/Starcounter-Jack/JSON-Patch/issues/260)).
- `compare` of a source with an `undefined` field yields an applicable patch
  ([#280](https://github.com/Starcounter-Jack/JSON-Patch/issues/280)).
- `escapePathComponent` / `unescapePathComponent` are part of the public API and typed
  ([#173](https://github.com/Starcounter-Jack/JSON-Patch/issues/173)).

### Not changed (by design)

- The RFC-6902 operation logic, JSON-Pointer handling, `_areEquals` deep-equal and
  the `banPrototypeModifications` security guard are preserved exactly.
- `compare` remains a **positional** array diff, not an LCS/minimal diff — an array
  insertion may produce a cascade of `replace` ops. The patch is valid and applies
  correctly; minimal array diffing is out of scope
  ([#215](https://github.com/Starcounter-Jack/JSON-Patch/issues/215),
  [#282](https://github.com/Starcounter-Jack/JSON-Patch/issues/282)).
- No `move` generation in `compare`
  ([#91](https://github.com/Starcounter-Jack/JSON-Patch/issues/91)); `observe` keeps
  dirty-checking rather than Proxy
  ([#96](https://github.com/Starcounter-Jack/JSON-Patch/issues/96)).
- `deepClone` keeps its `JSON.stringify` semantics (drops `undefined`, serializes
  `Date`) so the apply path is unaffected; the Date fix lives only in `compare`/`observe`.
