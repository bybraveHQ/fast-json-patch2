'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const jp = require('../dist/index.js');

// Official JSON-Patch conformance suite (RFC-6902), vendored from the original
// repo's test/spec/json-patch-tests. Proves the fork's apply path stays
// byte-for-byte RFC-compliant — the spec core must not change.
async function loadFixtures() {
    const a = await import(pathToFileURL(path.join(__dirname, 'rfc-tests.mjs')).href);
    const b = await import(pathToFileURL(path.join(__dirname, 'rfc-spec-tests.mjs')).href);
    return [...a.default, ...b.default];
}

test('golden: RFC-6902 conformance suite', async () => {
    const fixtures = await loadFixtures();
    let checked = 0;
    let skipped = 0;

    for (const fixture of fixtures) {
        if (fixture.disabled) {
            skipped++;
            continue;
        }
        const label = fixture.comment || JSON.stringify(fixture.patch);

        if (fixture.hasOwnProperty('expected')) {
            const result = jp.applyPatch(
                jp.deepClone(fixture.doc),
                fixture.patch,
                false,
                false,
            ).newDocument;
            assert.deepStrictEqual(
                result,
                fixture.expected,
                `expected mismatch: ${label}`,
            );
            checked++;
        } else if (fixture.error) {
            assert.throws(
                () =>
                    jp.applyPatch(
                        jp.deepClone(fixture.doc),
                        fixture.patch,
                        true,
                        false,
                    ),
                `should have thrown: ${label} (${fixture.error})`,
            );
            checked++;
        }
    }

    assert.ok(checked > 80, `expected 80+ conformance checks, ran ${checked}`);
});
