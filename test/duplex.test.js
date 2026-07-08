'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const jp = require('../dist/index.js');

// --- Date / toJSON compare fix (#325, #272, #278, #318, #332, #183) ---

test('compare: Date field produces a single replace, not char-by-char adds', () => {
    const a = { when: new Date('2024-01-01T00:00:00Z') };
    const b = { when: new Date('2024-06-15T12:00:00Z') };
    assert.deepStrictEqual(jp.compare(a, b), [
        { op: 'replace', path: '/when', value: '2024-06-15T12:00:00.000Z' },
    ]);
});

test('compare: identical Dates produce no patch', () => {
    const a = { t: new Date('2024-01-01T00:00:00Z') };
    const b = { t: new Date('2024-01-01T00:00:00Z') };
    assert.deepStrictEqual(jp.compare(a, b), []);
});

test('compare: top-level Date diff is a single root replace', () => {
    assert.deepStrictEqual(
        jp.compare(new Date('2024-01-01T00:00:00Z'), new Date('2024-02-01T00:00:00Z')),
        [{ op: 'replace', path: '', value: '2024-02-01T00:00:00.000Z' }],
    );
});

test('compare: object with toJSON diffed atomically (mirror has toJSON, plain does not)', () => {
    const withToJSON = { point: { x: 1, toJSON() { return 'p1'; } } };
    const plain = { point: 'p2' };
    assert.deepStrictEqual(jp.compare(withToJSON, plain), [
        { op: 'replace', path: '/point', value: 'p2' },
    ]);
});

test('compare: nested non-Date objects still diff key-by-key', () => {
    const a = { user: { name: 'ann', age: 30 } };
    const b = { user: { name: 'ann', age: 31 } };
    assert.deepStrictEqual(jp.compare(a, b), [
        { op: 'replace', path: '/user/age', value: 31 },
    ]);
});

// --- observe / generate ---

test('observe + generate captures mutations', () => {
    const doc = { firstName: 'Albert', books: ['Relativity'] };
    const observer = jp.observe(doc);
    doc.firstName = 'Joachim';
    doc.books.push('Gravity');
    const patch = jp.generate(observer);
    jp.unobserve(doc, observer);
    const rebuilt = jp.applyPatch(
        { firstName: 'Albert', books: ['Relativity'] },
        patch,
        false,
        false,
    ).newDocument;
    assert.deepStrictEqual(rebuilt, { firstName: 'Joachim', books: ['Relativity', 'Gravity'] });
});

test('generate invertible produces test ops', () => {
    const doc = { count: 1 };
    const observer = jp.observe(doc);
    doc.count = 2;
    const patch = jp.generate(observer, true);
    jp.unobserve(doc, observer);
    assert.ok(patch.some((op) => op.op === 'test'));
    assert.ok(patch.some((op) => op.op === 'replace' && op.value === 2));
});

// --- regression: empty-string key (#260) and undefined source field (#280) ---

test('#260: compare/apply round-trips the empty-string key', () => {
    const patch = jp.compare({ '': 1 }, { '': 2 });
    const applied = jp.applyPatch({ '': 1 }, jp.deepClone(patch), false, false).newDocument;
    assert.strictEqual(applied[''], 2);
});

test('#280: compare of a source with an undefined field yields an applicable patch', () => {
    const from = { a: undefined, b: 1 };
    const to = { a: 5, b: 1 };
    const patch = jp.compare(from, to);
    const applied = jp.applyPatch(jp.deepClone(from), jp.deepClone(patch), false, false).newDocument;
    assert.strictEqual(applied.a, 5);
});

// --- array diff is positional (by design, documented) ---

test('compare: array insertion is positional (documented limitation)', () => {
    const patch = jp.compare([1, 2, 3], [1, 9, 2, 3]);
    // positional diff — a valid, applicable patch (not the minimal single add)
    const applied = jp.applyPatch([1, 2, 3], jp.deepClone(patch), false, false).newDocument;
    assert.deepStrictEqual(applied, [1, 9, 2, 3]);
});
