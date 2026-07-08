# @bybrave/fast-json-patch2

[![CI](https://github.com/bybraveHQ/fast-json-patch2/actions/workflows/ci.yml/badge.svg)](https://github.com/bybraveHQ/fast-json-patch2/actions)
[![npm](https://img.shields.io/npm/v/%40bybrave%2Ffast-json-patch2)](https://www.npmjs.com/package/@bybrave/fast-json-patch2)

Maintained fork of [`fast-json-patch`](https://github.com/Starcounter-Jack/JSON-Patch) — a fast [RFC-6902](https://tools.ietf.org/html/rfc6902) JSON-Patch implementation with observe/compare (diff) support — with a **modern `exports` map**, **dual ESM+CJS**, **built-in TypeScript types**, a **`Date`/`toJSON` compare fix** and **0 dependencies**.

The original package has ~30M downloads/month and no release since 2022. Its `package.json` has no `exports` field (so named ESM imports and modern bundlers break) and `compare`/`observe` shred `Date` values into char-by-char patches. This fork keeps the RFC-6902 apply path byte-for-byte (verified against the official JSON-Patch conformance suite) and fixes the packaging and diff bugs.

```bash
npm install @bybrave/fast-json-patch2
```

```js
// CommonJS
const jsonpatch = require('@bybrave/fast-json-patch2');

// ESM — named imports now work
import { applyPatch, compare, observe, generate } from '@bybrave/fast-json-patch2';

// TypeScript types built in
```

## The Date bug, and how it is fixed

`compare` and `observe` clone the document through `JSON.stringify`, which turns a `Date` into an ISO string. The live object still holds the `Date`, so the diff walks a string against an object and emits one `add` per character:

```js
// original fast-json-patch@3.1.1
compare({ when: new Date('2024-01-01') }, { when: new Date('2024-06-15') });
// [ {op:'add', path:'/when/0', value:'2'}, {op:'add', path:'/when/1', value:'0'}, … ] 💥
```

**This fork** treats any value exposing `toJSON` (`Date`, luxon `DateTime`, Decimal.js, …) as an atomic leaf and diffs it by its serialized form:

```js
// @bybrave/fast-json-patch2
compare({ when: new Date('2024-01-01') }, { when: new Date('2024-06-15') });
// [ { op: 'replace', path: '/when', value: '2024-06-15T00:00:00.000Z' } ]

compare({ t: new Date('2024-01-01') }, { t: new Date('2024-01-01') });
// []  — equal dates, no spurious patch
```

The apply path is untouched, so this changes nothing about how patches are applied — only how `compare`/`observe` generate them.

## Fixes over `fast-json-patch@3.1.1`

| Fixed | Original issue |
|---|---|
| No `exports` map → named ESM imports and bundlers (parcel, webpack 5) fail | [#310](https://github.com/Starcounter-Jack/JSON-Patch/issues/310), [#317](https://github.com/Starcounter-Jack/JSON-Patch/issues/317), [#311](https://github.com/Starcounter-Jack/JSON-Patch/issues/311), [#129](https://github.com/Starcounter-Jack/JSON-Patch/issues/129), [#323](https://github.com/Starcounter-Jack/JSON-Patch/issues/323) |
| `compare`/`observe` shred `Date` / `toJSON` values into char-by-char patches | [#325](https://github.com/Starcounter-Jack/JSON-Patch/issues/325), [#272](https://github.com/Starcounter-Jack/JSON-Patch/issues/272), [#278](https://github.com/Starcounter-Jack/JSON-Patch/issues/278), [#318](https://github.com/Starcounter-Jack/JSON-Patch/issues/318), [#332](https://github.com/Starcounter-Jack/JSON-Patch/issues/332), [#183](https://github.com/Starcounter-Jack/JSON-Patch/issues/183) |
| ESM delivered via a `sed`-based build script | — (replaced with tsup) |
| Empty-string key (`""`) round-trip, `undefined`-source diff — regression-tested | [#260](https://github.com/Starcounter-Jack/JSON-Patch/issues/260), [#280](https://github.com/Starcounter-Jack/JSON-Patch/issues/280) |
| `escapePathComponent` / `unescapePathComponent` public and typed | [#173](https://github.com/Starcounter-Jack/JSON-Patch/issues/173) |

### By design (documented, not changed)

- `compare` is a **positional** array diff — inserting into an array can produce a cascade of `replace` ops. The patch is valid and applies correctly; minimal (LCS) array diffing is out of scope ([#215](https://github.com/Starcounter-Jack/JSON-Patch/issues/215), [#282](https://github.com/Starcounter-Jack/JSON-Patch/issues/282)).
- No `move` generation in `compare` ([#91](https://github.com/Starcounter-Jack/JSON-Patch/issues/91)); `observe` keeps dirty-checking, not Proxy ([#96](https://github.com/Starcounter-Jack/JSON-Patch/issues/96)).
- The RFC-6902 operation logic, JSON-Pointer handling and the `banPrototypeModifications` security guard are preserved exactly.

## Migrating from fast-json-patch

```diff
- const jsonpatch = require('fast-json-patch');
+ const jsonpatch = require('@bybrave/fast-json-patch2');
```

The API is identical. Named ESM imports that used to fail now work:

```js
import { applyPatch, compare } from '@bybrave/fast-json-patch2';
```

If you diff documents containing `Date` values, `compare`/`observe` now produce clean `replace` ops instead of char-by-char patches — no code change needed on your side.

## API

```js
// Apply
jsonpatch.applyPatch(document, patch);                 // returns { newDocument, … }
jsonpatch.applyOperation(document, operation);
jsonpatch.applyReducer(document, operation, index);    // reducer signature
jsonpatch.getValueByPointer(document, '/a/b');

// Validate
jsonpatch.validate(patch, document?);                  // returns JsonPatchError | undefined

// Diff & observe
jsonpatch.compare(objA, objB);                         // Operation[]
const observer = jsonpatch.observe(document);
jsonpatch.generate(observer);                          // Operation[] since last generate
jsonpatch.unobserve(document, observer);

// JSON-Pointer helpers
jsonpatch.escapePathComponent('a/b');                  // 'a~1b'
jsonpatch.unescapePathComponent('a~1b');               // 'a/b'
```

## Support

If this package saves you time, you can support maintenance:

[![Ko-fi](https://img.shields.io/badge/Ko--fi-buy%20me%20a%20coffee-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/bybrave)
[![Bitcoin](https://img.shields.io/badge/Bitcoin-BTC-F7931A?logo=bitcoin&logoColor=white)](#support)

Bitcoin (BTC): `bc1q37557q5jpeaxqydzwvf3jgj7zhnfpn2td3q40q`

## Credits & license

MIT. Based on [fast-json-patch](https://github.com/Starcounter-Jack/JSON-Patch) by Joachim Wester.
